/**
 * TypeScript type definitions for AI Chat feature
 * Feature: 001-ai-chat
 */

// ============================================
// Database Types (from Prisma schema)
// ============================================

export interface Conversation {
  id: string
  title: string
  createdAt: Date
  updatedAt: Date
  deleted: boolean
  messages?: Message[]
}

export interface Message {
  id: string
  conversationId: string
  role: 'user' | 'assistant'
  content: string
  createdAt: Date
  updatedAt: Date
}

// ============================================
// API Request/Response Types
// ============================================

// Chat Completion API
export interface ChatCompletionRequest {
  conversationId: string
  messages: Array<{
    role: 'user' | 'assistant'
    content: string
  }>
}

export interface ChatCompletionResponse {
  stream: ReadableStream
}

// Conversations API
export interface CreateConversationRequest {
  title?: string
}

export interface CreateConversationResponse {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages: []
}

export interface ListConversationsResponse {
  conversations: Array<{
    id: string
    title: string
    createdAt: string
    updatedAt: string
    messages: Array<{
      role: string
      content: string
      createdAt: string
    }>
  }>
  total: number
}

export interface GetConversationResponse {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages: Array<{
    id: string
    role: 'user' | 'assistant'
    content: string
    createdAt: string
  }>
}

export interface RenameConversationRequest {
  title: string
}

export interface RenameConversationResponse {
  id: string
  title: string
  updatedAt: string
}

export interface DeleteConversationResponse {
  success: true
  message: string
}

// ============================================
// Error Response Types
// ============================================

export interface ErrorResponse {
  error: string
  message: string
  details?: any
}

// ============================================
// UI State Types
// ============================================

export interface ChatState {
  currentConversationId: string | null
  messages: Message[]
  isLoading: boolean
  error: string | null
}

// ============================================
// Validation Constants
// ============================================

export const VALIDATION = {
  MESSAGE_MAX_LENGTH: 10000,
  CONVERSATION_TITLE_MIN_LENGTH: 1,
  CONVERSATION_TITLE_MAX_LENGTH: 100,
  MAX_CONVERSATIONS_PER_USER: 100,
  AI_RESPONSE_TIMEOUT_MS: 60000,
} as const
