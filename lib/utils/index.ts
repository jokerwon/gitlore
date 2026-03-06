/**
 * Utility functions for AI Chat feature
 * Feature: 001-ai-chat
 */

import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { ErrorResponse } from '@/lib/types'

// ============================================
// Class Name Utility (for shadcn/ui)
// ============================================

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ============================================
// Error Handling Utilities
// ============================================

/**
 * Create a standardized error response
 */
export function createErrorResponse(
  error: string,
  message: string,
  details?: any
): ErrorResponse {
  return {
    error,
    message,
    ...(details && { details }),
  }
}

/**
 * Common error responses
 */
export const ErrorResponses = {
  invalidInput: (message: string = '输入无效') =>
    createErrorResponse('INVALID_INPUT', message),

  conversationNotFound: () =>
    createErrorResponse('CONVERSATION_NOT_FOUND', '对话不存在或已被删除'),

  invalidTitle: () =>
    createErrorResponse(
      'INVALID_TITLE',
      '对话标题长度必须在 1-100 字符之间'
    ),

  messageTooLong: () =>
    createErrorResponse('INVALID_INPUT', '消息内容不能超过 10,000 字符'),

  messageEmpty: () =>
    createErrorResponse('INVALID_INPUT', '消息内容不能为空'),

  conversationLimitExceeded: () =>
    createErrorResponse(
      'CONVERSATION_LIMIT_EXCEEDED',
      '已达到对话数量上限(100),请删除部分对话后重试'
    ),

  aiServiceUnavailable: () =>
    createErrorResponse('AI_SERVICE_UNAVAILABLE', 'AI 服务暂时不可用,请稍后重试'),

  aiTimeout: () =>
    createErrorResponse('AI_TIMEOUT', 'AI 响应超时,请重试'),

  databaseError: (operation: string) =>
    createErrorResponse('DATABASE_ERROR', `${operation}失败`),
} as const

// ============================================
// Validation Utilities
// ============================================

/**
 * Validate message content
 */
export function validateMessage(content: string): { valid: boolean; error?: string } {
  if (!content || content.trim().length === 0) {
    return { valid: false, error: '消息内容不能为空' }
  }
  if (content.length > 10000) {
    return { valid: false, error: '消息内容不能超过 10,000 字符' }
  }
  return { valid: true }
}

/**
 * Validate conversation title
 */
export function validateTitle(title: string): { valid: boolean; error?: string } {
  if (!title || title.trim().length === 0) {
    return { valid: false, error: '标题不能为空' }
  }
  if (title.length > 100) {
    return { valid: false, error: '标题长度不能超过 100 字符' }
  }
  return { valid: true }
}

// ============================================
// Date Formatting Utilities
// ============================================

/**
 * Format date to ISO 8601 string
 */
export function formatDateISO(date: Date): string {
  return date.toISOString()
}

/**
 * Format date to human-readable string
 */
export function formatDateHuman(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  return date.toLocaleDateString('zh-CN')
}

// ============================================
// Title Generation Utilities
// ============================================

/**
 * Generate conversation title from first message
 */
export function generateConversationTitle(firstMessage: string): string {
  // Take first 50 characters as title
  const title = firstMessage.trim().slice(0, 50)
  return title.length < firstMessage.length ? `${title}...` : title
}
