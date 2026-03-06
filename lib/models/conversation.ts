/**
 * Conversation model methods
 * Feature: 001-ai-chat
 * User Story: US1 - Basic AI Conversation
 */

import { prisma } from '@/lib/db'

/**
 * Create a new conversation with optional title
 */
export async function createConversation(title: string = '新对话') {
  return await prisma.conversation.create({
    data: { title },
  })
}

/**
 * Get conversation by ID with messages
 */
export async function getConversationWithMessages(conversationId: string) {
  return await prisma.conversation.findFirst({
    where: {
      id: conversationId,
    },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  })
}

/**
 * Get all conversations, sorted by most recent activity
 */
export async function getAllConversations() {
  return await prisma.conversation.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  })
}

/**
 * Get conversations with last message preview
 */
export async function getConversationsWithPreview() {
  return await prisma.conversation.findMany({
    orderBy: {
      createdAt: 'desc',
    },
    select: {
      id: true,
      title: true,
      createdAt: true,
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: {
          role: true,
          content: true,
          createdAt: true,
        },
      },
    },
  })
}

/**
 * Rename conversation title
 */
export async function renameConversation(conversationId: string, title: string) {
  return await prisma.conversation.update({
    where: { id: conversationId },
    data: { title },
  })
}

/**
 * Delete conversation (hard delete for MVP)
 */
export async function deleteConversation(conversationId: string) {
  return await prisma.conversation.delete({
    where: { id: conversationId },
  })
}

/**
 * Count total conversations
 */
export async function countConversations() {
  return await prisma.conversation.count()
}

/**
 * Update conversation timestamp
 * Note: Prisma's @updatedAt automatically manages this field
 */
export async function touchConversation(conversationId: string) {
  // Just fetch the conversation to trigger @updatedAt
  return await prisma.conversation.findUnique({
    where: { id: conversationId },
  })
}
