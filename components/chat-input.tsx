/**
 * ChatInput Component
 * Feature: 001-ai-chat
 * User Story: US1 - Basic AI Conversation
 *
 * Input field for sending chat messages
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Send, Loader2 } from 'lucide-react'
import { VALIDATION } from '@/lib/types'

interface ChatInputProps {
  onSend: (message: string) => Promise<void>
  isLoading?: boolean
  disabled?: boolean
  placeholder?: string
}

export function ChatInput({
  onSend,
  isLoading = false,
  disabled = false,
  placeholder = '输入消息...',
}: ChatInputProps) {
  const [input, setInput] = useState('')
  const [charCount, setCharCount] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Update character count
  useEffect(() => {
    setCharCount(input.length)
  }, [input])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedInput = input.trim()

    // Validate input
    if (!trimmedInput) {
      setError('消息不能为空')
      return
    }

    if (trimmedInput.length > VALIDATION.MESSAGE_MAX_LENGTH) {
      setError(`消息长度不能超过 ${VALIDATION.MESSAGE_MAX_LENGTH} 字符`)
      return
    }

    setError(null)

    try {
      await onSend(trimmedInput)
      setInput('')
      inputRef.current?.focus()
    } catch (err: any) {
      setError(err.message || '发送消息失败')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Submit on Enter (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const isOverLimit = charCount > VALIDATION.MESSAGE_MAX_LENGTH
  const isNearLimit = charCount > VALIDATION.MESSAGE_MAX_LENGTH * 0.9

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col gap-2">
        {/* Input row */}
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                setError(null)
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled || isLoading}
              className={cn(
                'pr-16',
                isOverLimit && 'border-destructive',
                isNearLimit && !isOverLimit && 'border-yellow-500'
              )}
              autoFocus
            />

            {/* Character count */}
            <div
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2 text-xs',
                isOverLimit
                  ? 'text-destructive'
                  : isNearLimit
                    ? 'text-yellow-500'
                    : 'text-muted-foreground'
              )}
            >
              {charCount}/{VALIDATION.MESSAGE_MAX_LENGTH}
            </div>
          </div>

          {/* Send button */}
          <Button
            type="submit"
            disabled={disabled || isLoading || !input.trim() || isOverLimit}
            size="icon"
            className="flex-shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Error message */}
        {error && (
          <p className="text-sm text-destructive animate-shake">{error}</p>
        )}

        {/* Hint text */}
        <p className="text-xs text-muted-foreground">
          按 Enter 发送消息,支持 Markdown 格式
        </p>
      </div>
    </form>
  )
}

// Helper function for class names
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
