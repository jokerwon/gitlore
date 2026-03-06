/**
 * Message model methods
 * Feature: 001-ai-chat
 * User Story: US1 - Basic AI Conversation
 */

import { prisma } from '@/lib/db'

/**
 * Create a new message
 */
export async function createMessage(
  conversationId: string,
  role: 'user' | 'assistant',
  content: string
) {
  return await prisma.message.create({
    data: {
      conversationId,
      role,
      content,
    },
  })
}

/**
 * Get all messages for a conversation
 */
export async function getMessagesByConversation(conversationId: string) {
  return await prisma.message.findMany({
    where: {
      conversationId,
    },
    orderBy: {
      createdAt: 'asc',
    },
  })
}

/**
 * Get messages with pagination
 */
export async function getMessagesPaginated(
  conversationId: string,
  limit: number = 100,
  offset: number = 0
) {
  return await prisma.message.findMany({
    where: {
      conversationId,
    },
    orderBy: {
      createdAt: 'asc',
    },
    take: limit,
    skip: offset,
  })
}

/**
 * Get message count for a conversation
 */
export async function countMessages(conversationId: string) {
  return await prisma.message.count({
    where: { conversationId },
  })
}

/**
 * Get the last message in a conversation
 */
export async function getLastMessage(conversationId: string) {
  return await prisma.message.findFirst({
    where: { conversationId },
    orderBy: { createdAt: 'desc' },
  })
}

/**
 * Get messages formatted for AI API (role + content only)
 */
export async function getMessagesForAI(conversationId: string) {
  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    select: {
      role: true,
      content: true,
    },
  })

  return messages.map((msg) => ({
    role: msg.role as 'user' | 'assistant',
    content: msg.content,
  }))
}
