---
description: 'Task list for AI Chat feature implementation'
---

# Tasks: AI Chat

**Input**: Design documents from `/specs/001-ai-chat/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), data-model.md, contracts/, research.md

**Tests**: Manual testing for MVP phase - no automated test tasks included

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Next.js App Router**: `app/` for routes and pages, `lib/` for utilities, `components/` for UI
- Database schema in `prisma/`
- API routes in `app/api/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, dependencies, and tooling configuration

- [x] T001 Initialize Next.js 14 project with TypeScript and App Router
- [x] T002 [P] Configure TypeScript strict mode in tsconfig.json
- [x] T003 [P] Configure ESLint and Prettier in .eslintrc.json and .prettierrc
- [x] T004 [P] Install Prisma CLI and client: prisma@5.x
- [x] T005 [P] Install Vercel AI SDK: ai@3.x @ai-sdk/openai
- [x] T006 [P] Install Tailwind CSS and shadcn/ui dependencies
- [x] T007 [P] Install Zustand for state management: zustand@4.x
- [x] T008 [P] Install Markdown rendering dependencies: react-markdown react-syntax-highlighter
- [x] T009 Create .env file with DATABASE_URL and OPENAI_API_KEY placeholders
- [x] T010 [P] Create Prisma client singleton in lib/db.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T011 Create Prisma schema with Conversation and Message models in prisma/schema.prisma
- [x] T012 Run initial Prisma migration: npx prisma migrate dev --name init_ai_chat
- [x] T013 [P] Create TypeScript types for API request/response in lib/types/index.ts
- [x] T014 [P] Create utility functions for error handling in lib/utils/index.ts
- [x] T015 [P] Initialize shadcn/ui components: button, input, scroll-area, card, dialog
- [x] T016 [P] Create root layout in app/layout.tsx with Tailwind CSS
- [x] T017 [P] Create global styles in app/globals.css

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Basic AI Conversation (Priority: P1) 🎯 MVP

**Goal**: 用户可以创建对话、发送消息、接收 AI 流式回复

**Independent Test**: 创建新对话、发送消息、验证 AI 流式回复和消息持久化

### Implementation for User Story 1

- [x] T018 [P] [US1] Create Conversation model methods in lib/models/conversation.ts
- [x] T019 [P] [US1] Create Message model methods in lib/models/message.ts
- [x] T020 [US1] Implement POST /api/chat streaming endpoint in app/api/chat/route.ts
- [x] T021 [US1] Implement chat state management hook in lib/hooks/use-chat.ts
- [x] T022 [P] [US1] Create ChatMessage component in components/chat-message.tsx
- [x] T023 [P] [US1] Create ChatInput component in components/chat-input.tsx
- [x] T024 [US1] Create main chat page with useChat hook in app/page.tsx
- [x] T025 [US1] Add markdown rendering with syntax highlighting in ChatMessage component
- [x] T026 [US1] Add loading indicators and error handling to chat interface
- [ ] T027 [US1] Test streaming response and message persistence (manual testing)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently - MVP READY!

---

## Phase 4: User Story 2 - Conversation History (Priority: P2)

**Goal**: 用户可以查看历史对话列表、打开历史对话、继续对话

**Independent Test**: 创建对话、发送消息、刷新页面、验证历史消息仍然存在

### Implementation for User Story 2

- [ ] T028 [P] [US2] Implement GET /api/conversations endpoint in app/api/conversations/route.ts
- [ ] T029 [P] [US2] Implement GET /api/conversations/[id] endpoint in app/api/conversations/[id]/route.ts
- [ ] T030 [US2] Create ConversationList component in components/conversation-list.tsx
- [ ] T031 [US2] Update app/page.tsx to include conversation list sidebar
- [ ] T032 [US2] Implement conversation switching logic in useChat hook
- [ ] T033 [US2] Add conversation list refresh on new message sent
- [ ] T034 [US2] Test conversation history persistence across page refresh (manual testing)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Conversation Management (Priority: P3)

**Goal**: 用户可以创建多个对话、重命名对话、删除对话

**Independent Test**: 创建多个对话、重命名对话标题、删除对话

### Implementation for User Story 3

- [ ] T035 [P] [US3] Implement POST /api/conversations endpoint in app/api/conversations/route.ts
- [ ] T036 [P] [US3] Implement DELETE /api/conversations/[id] endpoint in app/api/conversations/[id]/route.ts
- [ ] T037 [P] [US3] Implement PATCH /api/conversations/[id]/rename endpoint in app/api/conversations/[id]/rename/route.ts
- [ ] T038 [US3] Add "New Conversation" button to conversation list
- [ ] T039 [US3] Add rename conversation UI with dialog
- [ ] T040 [US3] Add delete conversation UI with confirmation dialog
- [ ] T041 [US3] Add conversation count limit validation (100 conversations max)
- [ ] T042 [US3] Test conversation management operations (manual testing)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T043 [P] Add input validation for message length (10,000 char limit)
- [ ] T044 [P] Add input validation for conversation title (1-100 char limit)
- [ ] T045 [P] Improve error messages for network failures and AI timeout
- [ ] T046 [P] Add retry button for failed AI responses
- [ ] T047 Optimize conversation list query performance with proper Prisma includes
- [ ] T048 [P] Add auto-scroll to bottom on new messages
- [ ] T049 [P] Add empty state UI for no conversations
- [ ] T050 [P] Make chat interface responsive for mobile devices
- [ ] T051 Performance validation: Test 50+ messages per conversation
- [ ] T052 Run quickstart.md validation scenarios

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Independent but enhances US1
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Independent but enhances US2

### Within Each User Story

- Models before API endpoints
- API endpoints before UI components
- UI components before integration
- Core implementation before polish
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tasks marked [P] within a user story can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all model methods for User Story 1 together:
Task: "Create Conversation model methods in lib/models/conversation.ts"
Task: "Create Message model methods in lib/models/message.ts"

# Launch all UI components for User Story 1 together (after T020, T021):
Task: "Create ChatMessage component in components/chat-message.tsx"
Task: "Create ChatInput component in components/chat-input.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready - THIS IS THE MVP!

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (MVP)
   - Developer B: User Story 2 (can start in parallel)
   - Developer C: User Story 3 (can start in parallel)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- Manual testing is acceptable for MVP phase per constitution
