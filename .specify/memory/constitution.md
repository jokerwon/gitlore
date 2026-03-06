<!--
Sync Impact Report:
- Version change: 0.0.0 → 1.0.0 (Initial constitution)
- Added principles:
  * I. AI-First Understanding
  * II. Code Knowledge Persistence
  * III. Modern Technology Stack
  * IV. User-Centric Conversation
  * V. Incremental Value Delivery
- Added sections:
  * Technical Constraints
  * Quality Standards
- Removed sections: None (initial creation)
- Templates status:
  * ✅ plan-template.md - Constitution Check section compatible
  * ✅ spec-template.md - Requirements structure compatible
  * ✅ tasks-template.md - Phase structure compatible
- Follow-up TODOs: None
-->

# GitLore Constitution

## Core Principles

### I. AI-First Understanding

GitLore MUST leverage AI capabilities to transform code repositories into queryable, explainable knowledge systems.

**Rules**:
- Every feature MUST consider AI integration possibilities
- Code analysis MUST be semantic, not just syntactic
- Knowledge representation MUST support AI-driven query and explanation
- Natural language MUST be the primary interaction paradigm

**Rationale**: GitLore's core value proposition is AI-powered code understanding, not just code search. This differentiates it from traditional development tools.

### II. Code Knowledge Persistence

All extracted knowledge MUST be structured, persisted, and queryable.

**Rules**:
- Knowledge MUST be stored in a structured format (database schemas, not just files)
- Every code entity MUST have corresponding metadata and relationships
- Historical knowledge MUST be retained and versioned
- Knowledge schema MUST support evolution without breaking changes

**Rationale**: Persistent knowledge enables cumulative understanding and prevents loss of team insights when members leave or code changes.

### III. Modern Technology Stack

GitLore MUST use modern, maintainable technologies aligned with current best practices.

**Mandatory Stack**:
- **Frontend**: Next.js, TypeScript, Tailwind CSS, shadcn/ui, Zustand
- **Backend**: Node.js, LangChain.js, Vercel AI SDK
- **Database**: PostgreSQL, Prisma ORM
- **Vector Search**: Milvus or pgvector
- **Code Processing**: simple-git

**Rules**:
- TypeScript MUST be used for all new code (no JavaScript)
- Prisma MUST be used for database access (no raw SQL except for vector operations)
- Next.js App Router MUST be used for routing
- shadcn/ui components MUST be used for UI consistency

**Rationale**: A unified, modern stack reduces cognitive load, improves maintainability, and ensures team members can work across the entire codebase efficiently.

### IV. User-Centric Conversation

Users MUST interact with GitLore through natural language, receiving clear, contextual explanations.

**Rules**:
- Every feature MUST be accessible via conversational interface
- Responses MUST include code references and context
- Streaming responses MUST be supported for AI-generated content
- Error messages MUST be actionable and user-friendly

**Rationale**: Natural language interaction democratizes code understanding, making it accessible to team members regardless of their familiarity with the codebase.

### V. Incremental Value Delivery

Each development phase MUST deliver independent, usable value.

**Rules**:
- Phase 1 (Basic AI Chat) MUST be fully functional before Phase 2 begins
- Phase 2 (Project Management) MUST work independently of Phase 3
- Phase 3 (Code Indexing) MUST not break Phase 1-2 functionality
- Phase 4 (RAG Q&A) MUST enhance, not replace, existing features

**Rationale**: Incremental delivery ensures early feedback, reduces risk, and allows course correction without massive rework.

## Technical Constraints

### Architecture

- **Monorepo Structure**: Single Next.js application with API routes (not microservices)
- **Data Flow**: Client → Next.js API → Services → Database
- **Worker Service**: Separate Node.js process for code indexing (background jobs)

### Database Design

**Core Entities**:
```
User → Project → Repository → File → Chunk
Project → WikiPage
Project → Conversation → Message
```

**Rules**:
- Every table MUST have `createdAt` and `updatedAt` timestamps
- Soft deletes MUST be used for user data (conversations, projects)
- Vector embeddings MUST be stored in dedicated chunk table
- Foreign keys MUST have proper cascade rules defined

### API Design

- **REST for CRUD**: Project, Repository, Conversation management
- **Streaming for AI**: Chat completions via Vercel AI SDK
- **Background Jobs**: Code indexing via worker service

**Rules**:
- All API routes MUST be in `app/api/` directory
- Request/response types MUST be defined in TypeScript
- Error handling MUST use consistent error response format
- API versioning via URL path (e.g., `/api/v1/projects`)

## Quality Standards

### Code Quality

- **TypeScript strict mode** MUST be enabled
- **ESLint and Prettier** MUST be configured and followed
- **No `any` types** without explicit justification in comments
- **Component colocation**: Components, hooks, and utilities MUST be in `lib/` directory

### Testing Strategy

**Phase 1-2**: Manual testing acceptable for MVP
**Phase 3+**:
- Integration tests for code parsing and chunking
- Contract tests for API endpoints
- E2E tests for critical user journeys

### Documentation

- **Code comments**: Only for complex logic, not obvious operations
- **API documentation**: OpenAPI/Swagger for public endpoints
- **User documentation**: Each feature MUST have user-facing docs in `docs/`

### Performance

- **API response time**: < 200ms for non-AI endpoints
- **Chat streaming**: First token within 1 second
- **Code indexing**: Progress indication required for repositories > 1000 files

## Governance

### Amendment Procedure

1. Propose amendment via pull request to `.specify/memory/constitution.md`
2. Document rationale in PR description
3. Require approval from at least one project maintainer
4. Update `LAST_AMENDED_DATE` and increment version
5. Run consistency check on dependent templates (plan, spec, tasks)
6. Update affected documentation if principles change

### Versioning Policy

- **MAJOR**: Breaking changes to principles or technology stack
- **MINOR**: New principles added or sections expanded
- **PATCH**: Clarifications, typo fixes, non-semantic refinements

### Compliance Review

- All feature specifications MUST reference relevant constitutional principles
- Implementation plans MUST include "Constitution Check" section
- Pull requests violating principles MUST be rejected or explicitly justified in Complexity Tracking table
- Quarterly constitution review to ensure alignment with project evolution

### Runtime Guidance

For day-to-day development guidance beyond constitutional rules, refer to:
- `docs/project_overview.md` - Project background and goals
- `README.md` - Setup and development instructions
- `.specify/templates/` - Feature planning and implementation workflows

**Version**: 1.0.0 | **Ratified**: 2026-03-06 | **Last Amended**: 2026-03-06
