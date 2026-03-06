/**
 * Chat State Management Hook
 * Feature: 001-ai-chat
 * User Story: US1 - Basic AI Conversation
 *
 * Wraps @ai-sdk/react useChat with custom conversation management
 */

import { useChat as useAIChat } from '@ai-sdk/react'
import { useState, useCallback, useEffect } from 'react'
import type { Message } from '@/lib/types'

export interface UseChatOptions {
  conversationId?: string | null
  initialMessages?: Message[]
}

export function useChat(options: UseChatOptions = {}) {
  const { conversationId: initialConversationId, initialMessages = [] } = options
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(initialConversationId || null)
  const [error, setError] = useState<string | null>(null)

  // Use AI SDK's useChat hook
  const { messages: aiMessages, status, error: aiError, sendMessage, setMessages, regenerate, stop } = useAIChat()
  console.log(status)
  console.log(aiMessages)

  // Initialize messages if provided
  useEffect(() => {
    if (initialMessages.length > 0) {
      // Convert our Message format to AI SDK's UIMessage format
      setMessages(
        initialMessages.map((msg) => ({
          id: msg.id,
          role: msg.role,
          parts: [{ type: 'text' as const, text: msg.content }],
        })),
      )
    }
  }, []) // Only run once on mount

  // Sync conversation ID to messages when loading a conversation
  useEffect(() => {
    if (initialConversationId && initialMessages.length > 0) {
      setCurrentConversationId(initialConversationId)
      // Convert our Message format to AI SDK's UIMessage format
      setMessages(
        initialMessages.map((msg) => ({
          id: msg.id,
          role: msg.role,
          parts: [{ type: 'text' as const, text: msg.content }],
        })),
      )
    }
  }, [initialConversationId, initialMessages, setMessages])

  // Send message function
  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) {
        setError('消息不能为空')
        return
      }

      if (content.length > 10000) {
        setError('消息长度不能超过 10,000 字符')
        return
      }

      setError(null)

      try {
        await sendMessage(
          { text: content },
          {
            body: { conversationId: currentConversationId },
          },
        )
      } catch (err: any) {
        console.error('Send message error:', err)
        setError(err.message || '发送消息失败')
      }
    },
    [sendMessage, currentConversationId],
  )

  // Load conversation messages
  const loadConversation = useCallback(
    async (conversationId: string) => {
      try {
        setError(null)
        const response = await fetch(`/api/conversations/${conversationId}`)

        if (!response.ok) {
          throw new Error('加载对话失败')
        }

        const data = await response.json()

        setCurrentConversationId(conversationId)

        // Update AI SDK messages
        setMessages(
          (data.messages || []).map((msg: Message) => ({
            id: msg.id,
            role: msg.role,
            content: msg.content,
          })),
        )
      } catch (err: any) {
        console.error('Load conversation error:', err)
        setError(err.message || '加载对话失败')
      }
    },
    [setMessages],
  )

  // Start new conversation
  const startNewConversation = useCallback(() => {
    setCurrentConversationId(null)
    setMessages([])
    setError(null)
  }, [setMessages])

  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Handle input change
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    // For future use if we want to track input
    console.log('Input changed:', e.target.value)
  }, [])

  return {
    // State
    currentConversationId,
    messages: aiMessages,
    input: '', // Not managed by AI SDK v5+, return empty string
    isLoading: status === 'submitted' || status === 'streaming',
    error: error || aiError?.message || null,

    // Actions
    sendMessage: handleSendMessage,
    loadConversation,
    startNewConversation,
    handleInputChange,
    setInput: () => {}, // No-op since we don't manage input
    clearError,
    regenerate,
    stop,
  }
}
