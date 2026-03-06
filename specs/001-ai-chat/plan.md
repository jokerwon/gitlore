# Implementation Plan: AI Chat

**Branch**: `001-ai-chat` | **Date**: 2026-03-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-ai-chat/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

实现基础的 AI 对话系统,支持用户创建对话、发送消息、接收流式 AI 回复,以及对话历史记录和管理功能。使用 Next.js App Router 作为全栈框架,Prisma ORM 管理 PostgreSQL 数据库,Vercel AI SDK 实现 AI 对话能力。采用单一代码库结构,前后端代码在同一个 Next.js 应用中。

## Technical Context

**Language/Version**: TypeScript 5.x with Node.js 20.x
**Primary Dependencies**:
- Next.js 14.x (App Router)
- Prisma 5.x (ORM)
- Vercel AI SDK 3.x (AI integration)
- PostgreSQL 15.x (Database)
- Tailwind CSS 3.x (Styling)
- shadcn/ui (UI components)
- Zustand 4.x (State management)

**Storage**: PostgreSQL with Prisma ORM
**Testing**: Manual testing for MVP (Phase 1-2), integration tests for API endpoints
**Target Platform**: Web application (browser-based)
**Project Type**: Web service (Next.js full-stack application)
**Performance Goals**:
- AI streaming: First token within 3 seconds
- Conversation history load: < 2 seconds
- API response: < 200ms for non-AI endpoints
- Support 50+ messages per conversation

**Constraints**:
- Single LLM provider (to be decided in implementation)
- 10,000 character message limit
- 60 second AI response timeout
- 100 conversation limit per user

**Scale/Scope**:
- Single user mode initially (authentication optional for Phase 1)
- Support 100 conversations per user
- Support 50+ messages per conversation

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: AI-First Understanding ✅
- Feature directly implements AI-powered conversational interface
- Natural language as primary interaction paradigm
- Streaming responses for real-time AI interaction

### Principle II: Code Knowledge Persistence ✅
- All conversations and messages will be persisted to PostgreSQL via Prisma
- Structured schema with proper relationships (Conversation → Message)
- Timestamps on all entities (createdAt, updatedAt)

### Principle III: Modern Technology Stack ✅
- TypeScript for all code (strict mode)
- Next.js App Router for routing
- Prisma ORM for database access
- Vercel AI SDK for AI capabilities
- shadcn/ui for UI components

### Principle IV: User-Centric Conversation ✅
- Conversational interface for all interactions
- Streaming responses supported
- Clear error messages planned
- Code formatting and syntax highlighting included

### Principle V: Incremental Value Delivery ✅
- Phase 1 (Basic AI Chat) delivers standalone MVP value
- User stories prioritized (P1, P2, P3) for incremental delivery
- Each user story can be implemented and tested independently

### Technical Constraints Compliance ✅
- Monorepo structure (single Next.js application)
- API routes in `app/api/` directory
- TypeScript types for all request/response
- Consistent error handling planned
- Soft deletes for user data (conversations)

### Quality Standards ✅
- TypeScript strict mode will be enabled
- ESLint/Prettier configuration required
- Manual testing acceptable for Phase 1-2
- Performance targets defined and measurable

## Project Structure

### Documentation (this feature)

```text
specs/001-ai-chat/
├── plan.md              # This file (/speckit.plan command output)
├── spec.md              # Feature specification
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
└── contracts/           # Phase 1 output (/speckit.plan command)
```

### Source Code (repository root)

```text
# Next.js App Router structure
app/
├── api/
│   ├── chat/
│   │   └── route.ts           # POST - AI chat completion with streaming
│   ├── conversations/
│   │   ├── route.ts           # GET - List conversations, POST - Create conversation
│   │   └── [id]/
│   │       ├── route.ts       # GET - Get conversation, DELETE - Delete conversation
│   │       └── messages/
│   │           └── route.ts   # GET - Get messages for conversation
│   └── conversations/
│       └── [id]/
│           └── rename/
│               └── route.ts   # PATCH - Rename conversation
├── page.tsx                 # Home page with chat interface
├── layout.tsx               # Root layout
└── globals.css              # Global styles

lib/
├── db.ts                    # Prisma client instance
├── types/
│   └── index.ts             # TypeScript type definitions
├── utils/
│   └── index.ts             # Utility functions
└── hooks/
    └── use-chat.ts          # Chat state management hook

prisma/
├── schema.prisma            # Database schema
└── migrations/              # Database migrations

components/
├── ui/                      # shadcn/ui components
│   ├── button.tsx
│   ├── input.tsx
│   └── ...
├── chat-message.tsx         # Individual chat message component
├── chat-input.tsx           # Chat input component
└── conversation-list.tsx    # Conversation list sidebar
```

**Structure Decision**: Using Next.js App Router structure with `app/` directory for routes and pages, `lib/` for shared utilities and types, `components/` for UI components, and `prisma/` for database schema and migrations. This follows the Modern Technology Stack principle and keeps all code in a single monorepo.

## Complexity Tracking

> **No violations** - This feature follows all constitutional principles without requiring justification for complexity.
