# Research: AI Chat Implementation

**Date**: 2026-03-06
**Feature**: 001-ai-chat

## Overview

本文档记录 AI Chat 功能实现的技术研究和决策过程。

## Research Areas

### 1. Prisma Schema Design

**Decision**: 使用 Prisma 定义 Conversation 和 Message 模型,支持软删除和时间戳

**Schema Structure**:
```prisma
model Conversation {
  id          String     @id @default(cuid())
  title       String
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  deleted     Boolean    @default(false)
  messages    Message[]
}

model Message {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  role          String       // "user" or "assistant"
  content       String
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  @@index([conversationId, createdAt])
}
```

**Rationale**:
- Conversation 表存储对话会话,包含标题和软删除标记
- Message 表存储每条消息,关联到 Conversation,支持级联删除
- createdAt 和 updatedAt 满足知识持久化原则
- 软删除避免用户误删对话后无法恢复
- 索引优化按对话查询消息列表的性能

**Alternatives Considered**:
- 不使用软删除: 简单但用户误删无法恢复,体验差
- 嵌入式消息存储: 查询性能差,无法分页
- UUID vs CUID: CUID 更短且足够唯一,性能更好

### 2. Vercel AI SDK Integration

**Decision**: 使用 Vercel AI SDK 3.x 的 `useChat` hook 和 `streamText` 函数实现流式 AI 对话

**Implementation Pattern**:
```typescript
// Frontend: useChat hook
const { messages, input, handleSubmit } = useChat({
  api: '/api/chat',
  body: { conversationId }
})

// Backend: streamText function
import { streamText } from 'ai'

export async function POST(req: Request) {
  const { messages } = await req.json()

  const result = await streamText({
    model: openai('gpt-4'),
    messages,
  })

  return result.toAIStreamResponse()
}
```

**Rationale**:
- Vercel AI SDK 提供开箱即用的流式响应处理
- `useChat` hook 自动管理消息状态和流式更新
- 与 Next.js App Router 无缝集成
- 支持多种 LLM 提供商,便于后期切换

**Alternatives Considered**:
- 原生 fetch + SSE: 需要手动处理流式解析,复杂度高
- LangChain.js: 功能强大但对于简单对话过重
- 自建流式处理: 重复造轮子,易出错

### 3. Next.js App Router API Routes

**Decision**: 使用 Next.js App Router 的 Route Handlers 实现所有 API 端点

**Route Structure**:
```
POST   /api/chat                      # AI 对话(流式响应)
GET    /api/conversations             # 列出所有对话
POST   /api/conversations             # 创建新对话
GET    /api/conversations/[id]        # 获取单个对话及消息
DELETE /api/conversations/[id]        # 删除对话
PATCH  /api/conversations/[id]/rename # 重命名对话
```

**Implementation Pattern**:
```typescript
// app/api/conversations/route.ts
export async function GET(request: Request) {
  const conversations = await prisma.conversation.findMany({
    where: { deleted: false },
    orderBy: { updatedAt: 'desc' }
  })
  return NextResponse.json(conversations)
}

export async function POST(request: Request) {
  const body = await request.json()
  const conversation = await prisma.conversation.create({
    data: { title: body.title || '新对话' }
  })
  return NextResponse.json(conversation)
}
```

**Rationale**:
- App Router 提供现代化的路由系统
- Route Handlers 支持 async/await 和流式响应
- 与 Next.js 深度集成,性能优秀
- 符合宪法规定的 `app/api/` 目录结构

**Alternatives Considered**:
- Pages Router: 旧版 API Routes,不符合现代技术栈原则
- tRPC: 对单用户模式过重,增加复杂度
- 外部 API 服务: 违反 monorepo 原则

### 4. shadcn/ui Components

**Decision**: 使用 shadcn/ui 作为 UI 组件库,配合 Tailwind CSS

**Key Components**:
- `Button`: 发送按钮、操作按钮
- `Input`: 消息输入框
- `ScrollArea`: 聊天消息滚动区域
- `Card`: 对话列表项
- `Dialog`: 删除确认对话框

**Installation**:
```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add scroll-area
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dialog
```

**Rationale**:
- shadcn/ui 基于 Radix UI,可访问性优秀
- 组件代码直接复制到项目中,完全可定制
- 与 Tailwind CSS 无缝集成
- 符合现代技术栈原则

**Alternatives Considered**:
- Material-UI: 设计风格固定,难以定制
- Chakra UI: 需要额外配置,增加包大小
- Ant Design: 企业级风格,不适合现代简约设计

### 5. Streaming Response Implementation

**Decision**: 使用 Vercel AI SDK 的 `toAIStreamResponse()` 实现流式响应

**Pattern**:
```typescript
// Backend: /api/chat/route.ts
import { streamText } from 'ai'
import { openai } from '@ai-sdk/openai'

export async function POST(req: Request) {
  const { messages, conversationId } = await req.json()

  // Save user message to database
  await prisma.message.create({
    data: {
      conversationId,
      role: 'user',
      content: messages[messages.length - 1].content
    }
  })

  const result = await streamText({
    model: openai('gpt-4-turbo'),
    messages,
  })

  // Return streaming response
  return result.toAIStreamResponse({
    async onCompletion(completion) {
      // Save assistant message to database
      await prisma.message.create({
        data: {
          conversationId,
          role: 'assistant',
          content: completion
        }
      })
    }
  })
}
```

**Rationale**:
- 流式响应用户体验更好,符合 3 秒首 token 目标
- Vercel AI SDK 自动处理流式解析
- `onCompletion` 回调在流完成后保存消息
- 避免等待完整响应才显示内容

**Alternatives Considered**:
- 等待完整响应再显示: 用户体验差,违反 3 秒目标
- 手动 SSE 实现: 复杂且容易出错
- WebSocket: 对于单向流式数据过重

### 6. State Management

**Decision**: 使用 Zustand 管理客户端状态(当前对话 ID、对话列表)

**Store Structure**:
```typescript
// lib/stores/chat-store.ts
import { create } from 'zustand'

interface ChatState {
  currentConversationId: string | null
  conversations: Conversation[]
  setCurrentConversation: (id: string) => void
  addConversation: (conversation: Conversation) => void
  refreshConversations: () => Promise<void>
}

export const useChatStore = create<ChatState>((set, get) => ({
  currentConversationId: null,
  conversations: [],
  setCurrentConversation: (id) => set({ currentConversationId: id }),
  addConversation: (conversation) =>
    set((state) => ({
      conversations: [conversation, ...state.conversations]
    })),
  refreshConversations: async () => {
    const res = await fetch('/api/conversations')
    const conversations = await res.json()
    set({ conversations })
  }
}))
```

**Rationale**:
- Zustand 轻量且 API 简洁
- 无需 Provider 包裹,使用方便
- TypeScript 支持优秀
- 符合现代技术栈原则

**Alternatives Considered**:
- Redux: 对简单状态管理过重
- React Context: 性能问题,需要手动优化
- Jotai: 原子化状态管理,学习曲线陡峭

### 7. Code Formatting in Messages

**Decision**: 使用 `react-markdown` 和 `react-syntax-highlighter` 渲染 Markdown 和代码高亮

**Implementation**:
```typescript
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'

function ChatMessage({ content, role }: { content: string; role: string }) {
  return (
    <ReactMarkdown
      components={{
        code({ node, inline, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '')
          return !inline && match ? (
            <SyntaxHighlighter
              language={match[1]}
              PreTag="div"
              {...props}
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          ) : (
            <code className={className} {...props}>
              {children}
            </code>
          )
        }
      }}
    >
      {content}
    </ReactMarkdown>
  )
}
```

**Rationale**:
- Markdown 渲染让 AI 回复更易读
- 代码高亮提升代码可读性
- 符合用户体验原则

**Alternatives Considered**:
- 纯文本显示: 无法格式化,体验差
- 自建 Markdown 解析器: 重复造轮子,易出错
- 其他 Markdown 库: react-markdown 生态最成熟

## LLM Provider Selection

**Decision**: 初期使用 OpenAI GPT-4 Turbo 作为默认 LLM 提供商

**Rationale**:
- OpenAI API 稳定性和可用性最高
- GPT-4 Turbo 性价比优秀
- Vercel AI SDK 原生支持
- 易于后期切换到其他提供商(Anthropic Claude,本地模型等)

**Alternatives Considered**:
- Anthropic Claude: 质量相当,但 Vercel AI SDK 支持稍弱
- 本地模型: 需要额外基础设施,Phase 1 不必要
- 多提供商支持: 增加复杂度,MVP 阶段不需要

## Error Handling Strategy

**Decision**: 使用统一的错误响应格式和用户友好的错误提示

**Pattern**:
```typescript
// API 错误响应格式
interface ErrorResponse {
  error: string
  message: string
}

// 示例: /api/chat/route.ts
export async function POST(req: Request) {
  try {
    // ... 处理逻辑
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      return NextResponse.json(
        { error: 'AI_ERROR', message: 'AI 服务暂时不可用,请稍后重试' },
        { status: 503 }
      )
    }
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: '发生未知错误' },
      { status: 500 }
    )
  }
}
```

**Rationale**:
- 统一错误格式便于前端处理
- 用户友好的错误提示提升体验
- 区分错误类型便于调试

## Performance Optimization

**Database Query Optimization**:
- 为 `conversationId` 和 `createdAt` 创建复合索引
- 使用 Prisma 的 `include` 预加载关联数据
- 软删除查询使用 `where: { deleted: false }` 索引

**Frontend Optimization**:
- 使用 `useChat` hook 的流式更新避免重新渲染整个列表
- 对话列表使用虚拟滚动(react-window)处理大量对话
- 消息列表懒加载(超过 100 条消息时)

**Caching Strategy** (Phase 2+):
- 对话列表客户端缓存(Stale-While-Revalidate)
- 消息列表分页加载,避免一次性加载所有消息

## Security Considerations

**Input Validation**:
- 消息长度限制 10,000 字符
- 对话标题长度限制 100 字符
- 使用 Zod 或 Yup 进行 schema 验证

**Rate Limiting** (Future):
- API 端点速率限制(如每分钟 60 次请求)
- 对话创建速率限制(如每小时 20 个新对话)

**Authentication** (Phase 2+):
- 当前单用户模式,认证可选
- 未来可集成 NextAuth.js 或 Clerk

## Summary

本研究确定了 AI Chat 功能的技术选型和实现模式:

1. **数据库**: Prisma + PostgreSQL,支持软删除和级联删除
2. **AI 集成**: Vercel AI SDK,流式响应,OpenAI GPT-4 Turbo
3. **API 设计**: Next.js App Router Route Handlers,RESTful 端点
4. **UI 组件**: shadcn/ui + Tailwind CSS
5. **状态管理**: Zustand
6. **Markdown 渲染**: react-markdown + react-syntax-highlighter
7. **错误处理**: 统一格式,用户友好提示

所有决策符合 GitLore 宪法原则,技术栈符合现代标准,为 Phase 1 实施提供了清晰的技术路径。
