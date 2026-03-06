/**
 * Main Chat Page
 * Feature: 001-ai-chat
 * User Story: US1 - Basic AI Conversation (MVP)
 */

'use client'

import { useChat } from '@/lib/hooks/use-chat'
import { ChatMessage } from '@/components/chat-message'
import { ChatInput } from '@/components/chat-input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AlertCircle, RefreshCw, Plus } from 'lucide-react'
import { useEffect, useRef } from 'react'

export default function HomePage() {
  const { currentConversationId, messages, isLoading, error, sendMessage, startNewConversation, clearError } = useChat()

  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = async (content: string) => {
    await sendMessage(content)
  }

  const handleNewConversation = () => {
    if (messages.length > 0 && !confirm('确定要开始新对话吗?当前对话将被保存到历史��录。')) {
      return
    }
    startNewConversation()
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">GitLore AI Chat</h1>
          {currentConversationId && <span className="text-xs text-muted-foreground">对话 ID: {currentConversationId.slice(0, 8)}...</span>}
        </div>
        <Button onClick={handleNewConversation} variant="outline" size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          新对话
        </Button>
      </header>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Error Banner */}
        {error && (
          <div className="flex items-center gap-3 px-6 py-3 bg-destructive/10 border-b border-destructive/20">
            <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
            <p className="flex-1 text-sm text-destructive">{error}</p>
            <Button onClick={clearError} variant="ghost" size="sm">
              关闭
            </Button>
          </div>
        )}

        {/* Messages Area */}
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold">欢迎使用 GitLore AI Chat</h2>
              <p className="text-muted-foreground max-w-md">这是一个 AI 驱动的对话系统,可以帮助你理解代码库、回答技术问题、 并提供编程建议。</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl">
              <ExampleCard title="代码解释" description="解释这段代码的功能..." onClick={() => handleSendMessage('请解释一下 React Hooks 是什么')} />
              <ExampleCard title="Bug 调试" description="帮我找出这个错误..." onClick={() => handleSendMessage('如何调试 JavaScript 异步问题?')} />
              <ExampleCard title="最佳实践" description="推荐编程最佳实践..." onClick={() => handleSendMessage('TypeScript 有哪些最佳实践?')} />
            </div>
          </div>
        ) : (
          <ScrollArea ref={scrollRef} className="flex-1 px-6">
            <div className="py-6 space-y-6">
              {messages.map((message, index) => (
                <ChatMessage key={message.id} message={message} isStreaming={isLoading && index === messages.length - 1 && message.role === 'assistant'} />
              ))}

              {/* Loading indicator for new AI response */}
              {isLoading && messages[messages.length - 1]?.role === 'user' && (
                <div className="flex gap-4 p-6 rounded-lg bg-background">
                  <div className="shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-sm">AI Assistant</span>
                    </div>
                    <p className="text-muted-foreground animate-pulse">正在思考中...</p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        )}

        {/* Input Area */}
        <div className="border-t p-6 bg-background">
          <ChatInput onSend={handleSendMessage} isLoading={isLoading} placeholder="输入你的问题..." />
        </div>
      </div>
    </div>
  )
}

// Example card component for empty state
function ExampleCard({ title, description, onClick }: { title: string; description: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col gap-2 p-6 text-left rounded-lg border bg-card hover:bg-accent transition-colors">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </button>
  )
}
