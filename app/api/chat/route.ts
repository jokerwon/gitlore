/**
 * AI Chat Completion API Endpoint
 * Feature: 001-ai-chat
 * User Story: US1 - Basic AI Conversation
 *
 * POST /api/chat - Streaming AI chat completion
 *
 * Architecture Notes:
 * - AI SDK client sends full message history by default (for client-side state management)
 * - We ONLY use the last message (user's new input) from the request
 * - Full conversation history is loaded from DATABASE (server-authoritative)
 * - This ensures data integrity, security, and reduces client-server data transfer needs
 */

import { createAlibaba } from '@ai-sdk/alibaba'
import { streamText } from 'ai'
import { NextRequest } from 'next/server'
import { createMessage, getMessagesForAI } from '@/lib/models/message'
import { createConversation } from '@/lib/models/conversation'
import { validateMessage, ErrorResponses } from '@/lib/utils/index'

const alibaba = createAlibaba({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
})

export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // AI SDK 5.0+ sends messages in body, but we only use the last message (user's new message)
    // We ignore the rest and load history from database for security and data authority
    const { messages, conversationId } = body

    // Validate input - we only care about the last message (the new user message)
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return Response.json(ErrorResponses.messageEmpty(), { status: 400 })
    }

    const userMessage = messages[messages.length - 1]

    // Extract text from AI SDK's UIMessage format (has parts array)
    let userText = ''
    if (userMessage.parts && Array.isArray(userMessage.parts)) {
      userText = userMessage.parts
        .filter((part: any) => part.type === 'text')
        .map((part: any) => part.text)
        .join('')
    } else if (userMessage.content) {
      // Fallback for simple format
      userText = userMessage.content
    }

    const validation = validateMessage(userText)
    if (!validation.valid) {
      return Response.json({ error: 'INVALID_INPUT', message: validation.error }, { status: 400 })
    }

    // Create or get conversation
    let currentConversationId = conversationId
    if (!currentConversationId) {
      // Create new conversation with title from first message
      const title = userText.slice(0, 50) + (userText.length > 50 ? '...' : '')
      const conversation = await createConversation(title)
      currentConversationId = conversation.id
    }

    // Save user message to database
    await createMessage(currentConversationId, 'user', userText)

    // Get conversation history from database (server-authoritative)
    const conversationHistory = await getMessagesForAI(currentConversationId)

    // Stream AI response
    const result = streamText({
      model: alibaba(process.env.MODEL_NAME || 'qwen-coder-turbo'),
      messages: conversationHistory,
      temperature: 0.7,
    })

    // Return streaming response with conversation ID
    return result.toUIMessageStreamResponse({
      headers: {
        'X-Conversation-Id': currentConversationId,
      },
    })
  } catch (error: any) {
    console.error('AI Chat API Error:', error)

    // Handle specific error types
    if (error?.code === 'ENOTFOUND' || error?.code === 'ECONNREFUSED') {
      return Response.json(ErrorResponses.aiServiceUnavailable(), {
        status: 503,
      })
    }

    if (error?.message?.includes('timeout')) {
      return Response.json(ErrorResponses.aiTimeout(), { status: 504 })
    }

    // Generic error
    return Response.json(
      {
        error: 'INTERNAL_ERROR',
        message: '处理请求时发生错误,请重试',
        ...(process.env.NODE_ENV === 'development' && {
          details: error?.message,
        }),
      },
      { status: 500 },
    )
  }
}
