# API Contracts: AI Chat

**Date**: 2026-03-06
**Feature**: 001-ai-chat
**Base URL**: `/api`

## Overview

本文档定义 AI Chat 功能的所有 API 端点契约,遵循 RESTful 设计原则。

## Authentication

**Current Phase**: 无认证(单用户模式)
**Future**: 集成用户认证后,所有端点需要 Authorization header

---

## Endpoints

### 1. AI Chat Completion (Streaming)

**Purpose**: 用户发送消息并接收 AI 流式回复

**Endpoint**: `POST /api/chat`

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```typescript
{
  conversationId: string      // 对话 ID
  messages: Array<{
    role: "user" | "assistant"
    content: string
  }>
}
```

**Response Headers**:
```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

**Response Body** (Streaming):
```
data: {"text": "你好"}
data: {"text": "!我是"}
data: {"text": "AI助手"}
data: [DONE]
```

**Error Responses**:
- `400 Bad Request`: 消息为空或超过 10,000 字符
  ```json
  {
    "error": "INVALID_INPUT",
    "message": "消息内容不能为空"
  }
  ```
- `404 Not Found`: 对话不存在
  ```json
  {
    "error": "CONVERSATION_NOT_FOUND",
    "message": "对话不存在或已被删除"
  }
  ```
- `503 Service Unavailable`: AI 服务不可用
  ```json
  {
    "error": "AI_SERVICE_UNAVAILABLE",
    "message": "AI 服务暂时不可用,请稍后重试"
  }
  ```
- `504 Gateway Timeout`: AI 响应超时(60秒)
  ```json
  {
    "error": "AI_TIMEOUT",
    "message": "AI 响应超时,请重试"
  }
  ```

**Side Effects**:
- 用户消息自动保存到数据库
- AI 回复完成后自动保存到数据库
- 对话的 `updatedAt` 自动更新

**User Story**: US1 - Basic AI Conversation

---

### 2. List Conversations

**Purpose**: 获取用户的所有对话列表

**Endpoint**: `GET /api/conversations`

**Request Headers**:
```
Content-Type: application/json
```

**Query Parameters**:
- `limit` (optional): 返回数量限制,默认 50
- `offset` (optional): 分页偏移量,默认 0

**Response Body**:
```typescript
{
  conversations: Array<{
    id: string
    title: string
    createdAt: string        // ISO 8601
    updatedAt: string        // ISO 8601
    messages: Array<{        // 只返回最后一条消息用于预览
      role: string
      content: string
      createdAt: string
    }>
  }>
  total: number             // 总对话数
}
```

**Success Response**: `200 OK`

**Error Responses**:
- `500 Internal Server Error`: 数据库错误
  ```json
  {
    "error": "DATABASE_ERROR",
    "message": "获取对话列表失败"
  }
  ```

**User Story**: US2 - Conversation History

---

### 3. Create Conversation

**Purpose**: 创建新的对话会话

**Endpoint**: `POST /api/conversations`

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```typescript
{
  title?: string            // 可选,默认 "新对话"
}
```

**Response Body**:
```typescript
{
  id: string
  title: string
  createdAt: string         // ISO 8601
  updatedAt: string         // ISO 8601
  messages: []              // 空消息数组
}
```

**Success Response**: `201 Created`

**Error Responses**:
- `400 Bad Request`: 标题无效
  ```json
  {
    "error": "INVALID_TITLE",
    "message": "对话标题长度必须在 1-100 字符之间"
  }
  ```
- `429 Too Many Requests`: 超过对话数量限制(100个)
  ```json
  {
    "error": "CONVERSATION_LIMIT_EXCEEDED",
    "message": "已达到对话数量上限(100),请删除部分对话后重试"
  }
  ```

**User Story**: US3 - Conversation Management

---

### 4. Get Conversation

**Purpose**: 获取单个对话的详情及所有消息

**Endpoint**: `GET /api/conversations/:id`

**Request Headers**:
```
Content-Type: application/json
```

**Path Parameters**:
- `id`: 对话 ID

**Query Parameters**:
- `messageLimit` (optional): 消息数量限制,默认 100
- `messageOffset` (optional): 消息分页偏移量,默认 0

**Response Body**:
```typescript
{
  id: string
  title: string
  createdAt: string         // ISO 8601
  updatedAt: string         // ISO 8601
  messages: Array<{
    id: string
    role: "user" | "assistant"
    content: string
    createdAt: string       // ISO 8601
  }>
}
```

**Success Response**: `200 OK`

**Error Responses**:
- `404 Not Found`: 对话不存在
  ```json
  {
    "error": "CONVERSATION_NOT_FOUND",
    "message": "对话不存在或已被删除"
  }
  ```

**User Story**: US2 - Conversation History

---

### 5. Delete Conversation

**Purpose**: 软删除对话及其所有消息

**Endpoint**: `DELETE /api/conversations/:id`

**Request Headers**:
```
Content-Type: application/json
```

**Path Parameters**:
- `id`: 对话 ID

**Response Body**:
```typescript
{
  success: true
  message: "对话已删除"
}
```

**Success Response**: `200 OK`

**Error Responses**:
- `404 Not Found`: 对话不存在
  ```json
  {
    "error": "CONVERSATION_NOT_FOUND",
    "message": "对话不存在或已被删除"
  }
  ```

**Side Effects**:
- 对话标记为 `deleted: true`
- 消息保留但无法通过 API 访问
- 对话从列表中移除

**User Story**: US3 - Conversation Management

---

### 6. Rename Conversation

**Purpose**: 重命名对话标题

**Endpoint**: `PATCH /api/conversations/:id/rename`

**Request Headers**:
```
Content-Type: application/json
```

**Path Parameters**:
- `id`: 对话 ID

**Request Body**:
```typescript
{
  title: string             // 新标题,1-100 字符
}
```

**Response Body**:
```typescript
{
  id: string
  title: string             // 更新后的标题
  updatedAt: string         // ISO 8601
}
```

**Success Response**: `200 OK`

**Error Responses**:
- `400 Bad Request`: 标题无效
  ```json
  {
    "error": "INVALID_TITLE",
    "message": "对话标题长度必须在 1-100 字符之间"
  }
  ```
- `404 Not Found`: 对话不存在
  ```json
  {
    "error": "CONVERSATION_NOT_FOUND",
    "message": "对话不存在或已被删除"
  }
  ```

**User Story**: US3 - Conversation Management

---

## Error Response Format

所有错误响应使用统一格式:

```typescript
{
  error: string          // 错误代码(大写下划线)
  message: string        // 用户友好的错误描述
  details?: any          // 可选的额外调试信息
}
```

## Rate Limiting (Future)

**Current Phase**: 无速率限制
**Future Implementation**:
- 60 requests/minute per endpoint
- 20 conversations/hour creation limit

## API Versioning

**Current Phase**: 无版本前缀
**Future**: URL 路径版本控制 (`/api/v1/...`)

## Testing Checklist

- [ ] 所有端点返回正确的 HTTP 状态码
- [ ] 流式响应正确处理连接中断
- [ ] 错误响应格式一致
- [ ] 软删除对话无法访问
- [ ] 消息级联删除正确
- [ ] 对话数量限制生效
- [ ] 标题验证正确
- [ ] 时间戳格式正确(ISO 8601)
