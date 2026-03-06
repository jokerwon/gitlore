# GitLore 项目概览

## 一、项目背景

随着软件系统规模不断扩大，团队在理解和维护代码方面面临越来越大的挑战。常见问题包括：

- 新成员难以快速理解项目结构
- 文档更新滞后或缺失
- 代码逻辑分散在多个模块中，难以快速定位
- 关键知识依赖少数资深开发者

传统工具（代码搜索、IDE、简单文档系统）只能解决“查找代码”的问题，但难以解决“理解项目”的问题。

近年来，大语言模型（LLM）与检索增强生成（RAG）技术的发展，使得“代码知识结构化”和“自然语言理解代码库”成为可能。

GitLore 的目标是构建一个 AI 驱动的团队代码知识库系统，让开发者能够通过自然语言快速理解项目结构、技术栈和核心逻辑。

GitLore 的核心理念是：

> 将代码仓库转换为可查询、可解释、可对话的知识系统。

---

## 二、项目目标

GitLore 的核心目标包括：

1. 自动生成项目级知识文档
2. 构建代码语义搜索能力
3. 提供对话式代码理解体验
4. 帮助团队沉淀项目技术知识

最终目标是将 GitLore 打造成团队的“代码知识导航系统”。

---

## 三、产品定位

GitLore 是一个 AI 驱动的代码知识库与项目理解平台。

主要应用场景包括：

- 新成员快速理解项目
- 查询代码实现逻辑
- 自动生成项目 Wiki
- 技术栈分析
- 项目结构解释

相比传统代码搜索工具，GitLore 更强调：

- 项目级知识理解
- 语义搜索能力
- AI 对话式交互

---

## 四、核心功能

### 1. 项目导入

用户可以通过 Git 仓库地址导入项目。

系统会自动：

- 克隆代码仓库
- 扫描代码结构
- 提取文件信息
- 识别项目技术栈

支持的代码平台包括：

- GitHub
- GitLab
- Gitea
- Bitbucket

---

### 2. 智能知识生成

系统通过 AI 自动生成项目相关文档，包括：

- 项目概览
- 技术栈分析
- 目录结构说明
- 文件级说明

这些内容将自动形成一个项目 Wiki，帮助开发者理解项目结构。

---

### 3. 代码问答

GitLore 提供基于 RAG 的代码问答系统。

用户可以通过自然语言提问，例如：

- 这个项目的认证逻辑在哪里？
- 用户注册流程是如何实现的？
- 某个 API 的处理流程是什么？

系统会执行以下步骤：

1. 检索相关代码片段
2. 构建上下文
3. 调用 LLM 生成解释

从而实现对话式代码理解。

---

## 五、系统技术架构

GitLore 采用现代 Web 与 AI 技术架构。

整体架构：

Client (Web App)
    |
    v
Next.js Application
    |
    v
API Layer
    |
    v
Application Services
    |        |        |
    |        |        |
 Chat Service  Project Service  Index Service
    |
    v
Data Layer
(PostgreSQL + Vector Search)

Worker Service
    |
    v
Code Index Pipeline


主要模块包括：

1. Web 应用层

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Zustand

2. AI 服务层

- LLM 接口
- RAG 检索系统
- Prompt 管理

3. 数据层

- PostgreSQL
- Prisma ORM
- 向量搜索

4. Worker 服务

- Git 仓库克隆
- 代码解析
- Chunk 切分
- Embedding 生成

---

## 六、核心技术选型

前端技术栈：

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Zustand

后端与 AI：

- Node.js
- LangChain.js
- Vercel AI SDK

数据存储：

- PostgreSQL
- Prisma

向量搜索：

- Milvus 或 pgvector

代码处理：

- simple-git

基础设施：

- Docker

---

## 七、系统数据结构（简化 ER）

核心实体包括：

User
  -> Project
       -> Repository
            -> File
                 -> Chunk

Project
  -> WikiPage

Project
  -> Conversation
        -> Message

其中 Chunk 表存储代码向量，用于语义检索。

---

## 八、项目实施计划

项目将分阶段实现 MVP。

### Phase 1：基础 AI Chat

目标：构建稳定的 AI 对话系统。

功能：

- Chat UI
- Streaming 回复
- Conversation 管理
- Message 历史记录

技术重点：

- AI SDK
- LLM 接口
- PostgreSQL 持久化

---

### Phase 2：项目管理

目标：支持项目录入和管理。

新增功能：

- 创建项目
- 录入 Git 仓库地址
- 项目页面

新增数据结构：

- Project
- Repository

---

### Phase 3：代码索引

目标：建立代码知识库。

新增功能：

- Git 仓库克隆
- 代码扫描
- Chunk 切分
- Embedding 生成

Worker 服务将执行索引任务。

---

### Phase 4：RAG 代码问答

目标：实现代码语义问答。

实现流程：

1. 用户问题生成向量
2. 向量数据库检索代码块
3. 构建上下文
4. 调用 LLM 生成回答

---

## 九、未来扩展方向

未来版本可以扩展以下能力：

- AST 级代码分析
- 函数调用关系图
- 增量代码索引
- Pull Request 分析
- 团队知识协作

长期目标是构建一个代码知识图谱系统，使项目知识能够被结构化、查询和持续积累。

---

## 十、项目愿景

GitLore 希望改变团队理解代码的方式。

代码不再只是文件集合，而是一套可以被理解、解释和探索的知识网络。

通过 AI 与知识组织技术的结合，GitLore 将帮助开发者更快理解复杂系统，并让团队知识得到长期沉淀。