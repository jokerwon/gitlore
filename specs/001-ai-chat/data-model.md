# Data Model: AI Chat

**Date**: 2026-03-06
**Feature**: 001-ai-chat

## Overview

本文档定义 AI Chat 功能的数据模型,包括 Conversation 和 Message 两个核心实体。

## Entities

### Conversation

**Description**: 对话会话实体,代表用户与 AI 的一次对话会话

**Fields**:

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| id | String | Yes | cuid() | 唯一标识符 |
| title | String | Yes | - | 对话标题 |
| createdAt | DateTime | Yes | now() | 创建时间 |
| updatedAt | DateTime | Yes | updatedAt | 更新时间 |
| deleted | Boolean | Yes | false | 软删除标记 |

**Relationships**:
- `messages`: Message[] - 对话包含的所有消息(一对多)

**Indexes**:
- `@@index([deleted, updatedAt])` - 优化未删除对话列表查询

**Validation Rules**:
- `title`: 1-100 字符,不能仅包含空格
- `deleted`: 默认 false,删除时设为 true

**State Transitions**:
- 创建: 新 Conversation → title 设置
- 重命名: title 字段更新
- 软删除: deleted 从 false → true
- (可选)恢复: deleted 从 true → false

### Message

**Description**: 消息实体,代表对话中的单条消息(用户或 AI)

**Fields**:

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| id | String | Yes | cuid() | 唯一标识符 |
| conversationId | String | Yes | - | 所属对话 ID |
| role | String | Yes | - | 角色: "user" 或 "assistant" |
| content | String | Yes | - | 消息内容 |
| createdAt | DateTime | Yes | now() | 创建时间 |
| updatedAt | DateTime | Yes | updatedAt | 更新时间 |

**Relationships**:
- `conversation`: Conversation - 所属对话(多对一)
  - OnDelete: Cascade - 删除对话时级联删除所有消息

**Indexes**:
- `@@index([conversationId, createdAt])` - 优化按对话查询消息列表

**Validation Rules**:
- `role`: 必须是 "user" 或 "assistant"
- `content`: 1-10,000 字符,不能仅包含空格
- `conversationId`: 必须引用有效的 Conversation

**State Transitions**:
- 用户消息: role="user", content 设置
- AI 消息: role="assistant", content 通过 AI 生成

## Entity Relationship Diagram

```
Conversation 1 ──── * Message
    |                      |
    ├─ id (PK)            ├─ id (PK)
    ├─ title              ├─ conversationId (FK)
    ├─ createdAt          ├─ role
    ├─ updatedAt          ├─ content
    └─ deleted            ├─ createdAt
                         └─ updatedAt

Cascade Delete: Conversation 删除 → 所有 Messages 删除
```

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Conversation {
  id        String     @id @default(cuid())
  title     String
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
  deleted   Boolean    @default(false)
  messages  Message[]

  @@index([deleted, updatedAt])
  @@map("conversations")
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
  @@map("messages")
}
```

## Database Migrations

**Initial Migration**:
```bash
# 创建初始迁移
npx prisma migrate dev --name init_ai_chat

# 这将创建:
# - conversations 表
# - messages 表
# - 索引和外键约束
```

**Schema Evolution** (Future):
- 添加 `User` 模型并建立关系
- 添加向量嵌入字段(Phase 3)
- 添加对话元数据(如标签、分类)

## Query Patterns

### List Conversations
```typescript
// 获取所有未删除的对话,按更新时间倒序
prisma.conversation.findMany({
  where: { deleted: false },
  orderBy: { updatedAt: 'desc' },
  include: {
    messages: {
      orderBy: { createdAt: 'desc' },
      take: 1 // 只取最后一条消息用于预览
    }
  }
})
```

### Get Conversation with Messages
```typescript
// 获取对话及其所有消息
prisma.conversation.findUnique({
  where: { id },
  include: {
    messages: {
      orderBy: { createdAt: 'asc' }
    }
  }
})
```

### Create Message
```typescript
// 创建新消息
prisma.message.create({
  data: {
    conversationId,
    role: 'user',
    content: userInput
  }
})
```

### Soft Delete Conversation
```typescript
// 软删除对话(保留数据)
prisma.conversation.update({
  where: { id },
  data: { deleted: true }
})
```

### Hard Delete Conversation
```typescript
// 硬删除对话(永久删除,级联删除消息)
prisma.conversation.delete({
  where: { id }
})
```

## Performance Considerations

**Indexing Strategy**:
- `(deleted, updatedAt)` 复合索引优化对话列表查询
- `(conversationId, createdAt)` 复合索引优化消息列表查询
- 外键自动索引

**Query Optimization**:
- 使用 `include` 预加载关联数据,避免 N+1 查询
- 消息列表分页加载(>100 条消息时)
- 软删除查询始终过滤 `deleted: false`

**Connection Pooling**:
- Prisma 连接池管理数据库连接
- 避免每次请求创建新连接

## Data Retention Policy

**Current Phase (Phase 1)**:
- 对话长期保存,无自动删除
- 用户可手动删除对话

**Future Considerations**:
- 实施对话保留策略(如 90 天)
- 自动归档不活跃对话
- 数据导出功能
