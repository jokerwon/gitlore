# Quickstart: AI Chat Testing

**Date**: 2026-03-06
**Feature**: 001-ai-chat

## Overview

本文档提供 AI Chat 功能的手动测试场景,用于验证 MVP 实现是否符合规范要求。

## Prerequisites

**Environment Setup**:
1. PostgreSQL 数据库运行
2. 环境变量配置:
   ```bash
   DATABASE_URL="postgresql://user:password@localhost:5432/gitlore"
   OPENAI_API_KEY="sk-..."  # 或其他 LLM 提供商密钥
   ```
3. 运行数据库迁移:
   ```bash
   npx prisma migrate dev
   ```
4. 启动开发服务器:
   ```bash
   npm run dev
   ```
5. 访问 `http://localhost:3000`

---

## Test Scenario 1: Basic AI Conversation (US1 - P1) 🎯 MVP

**Goal**: 验证用户可以创建对话、发送消息、接收 AI 流式回复

### Test Case 1.1: Create New Conversation

**Steps**:
1. 打开应用首页
2. 点击"新建对话"按钮
3. 观察新对话创建

**Expected Results**:
- ✅ 新对话出现在对话列表顶部
- ✅ 默认标题为"新对话"
- ✅ 消息区域为空
- ✅ 输入框获得焦点

**Success Criteria**:
- 操作完成时间 < 1 秒
- 对话立即显示,无延迟

### Test Case 1.2: Send First Message

**Steps**:
1. 在输入框输入:"你好,请介绍一下 TypeScript"
2. 点击发送按钮或按 Enter 键
3. 观察 AI 响应

**Expected Results**:
- ✅ 用户消息立即显示在聊天区域
- ✅ 输入框清空
- ✅ 3 秒内 AI 开始流式响应
- ✅ 文字逐字出现,流畅无卡顿
- ✅ AI 响应包含代码块时,语法高亮正确
- ✅ AI 响应包含 Markdown 格式(标题、列表等)正确渲染
- ✅ 响应完成后,滚动条自动滚动到底部

**Success Criteria**:
- 首个 token 在 3 秒内出现
- 流式更新流畅(> 30 fps)
- 消息成功保存到数据库(刷新页面后仍存在)

### Test Case 1.3: Continue Conversation

**Steps**:
1. 在同一对话中输入:"请给我一个 TypeScript 函数示例"
2. 发送消息
3. 观察 AI 是否保持上下文

**Expected Results**:
- ✅ AI 回复引用了之前的对话上下文
- ✅ 消息按时间顺序显示
- ✅ 用户和 AI 消息样式区分明显
- ✅ 流式响应正常工作

**Success Criteria**:
- AI 正确理解上下文
- 对话连续性保持

### Test Case 1.4: Code Formatting

**Steps**:
1. 输入:"请写一个 React Hook 的示例代码"
2. 观察 AI 响应中的代码格式

**Expected Results**:
- ✅ 代码块有语法高亮
- ✅ 代码块有语言标识(如 ```typescript)
- ✅ 代码可复制
- ✅ 代码格式化正确(缩进、换行)

**Success Criteria**:
- 代码高亮正确
- 可读性良好

### Test Case 1.5: Long Message Handling

**Steps**:
1. 尝试输入超过 10,000 字符的消息
2. 观察系统行为

**Expected Results**:
- ✅ 输入时显示字符计数
- ✅ 超过 10,000 字符时显示警告
- ✅ 发送按钮禁用或显示错误提示

**Success Criteria**:
- 正确限制消息长度
- 用户友好的提示

### Test Case 1.6: Network Error Handling

**Steps**:
1. 断开网络连接
2. 尝试发送消息
3. 观察错误处理

**Expected Results**:
- ✅ 显示友好的错误提示
- ✅ 提供"重试"按钮
- ✅ 用户消息保留在界面上
- ✅ 恢复网络后可以重试

**Success Criteria**:
- 错误提示清晰
- 重试功能正常

---

## Test Scenario 2: Conversation History (US2 - P2)

**Goal**: 验证对话历史记录和持久化

### Test Case 2.1: Persist Conversation Across Refresh

**Steps**:
1. 创建新对话并发送几条消息
2. 刷新浏览器页面
3. 检查对话和消息是否保留

**Expected Results**:
- ✅ 对话列表显示之前的所有对话
- ✅ 当前对话自动选中
- ✅ 所有历史消息按顺序显示
- ✅ 消息内容完整无损

**Success Criteria**:
- 对话历史在 2 秒内加载完成
- 95% 的消息成功持久化

### Test Case 2.2: Switch Between Conversations

**Steps**:
1. 创建多个对话(至少 3 个)
2. 在不同对话间切换
3. 观察消息加载

**Expected Results**:
- ✅ 点击对话列表项切换对话
- ✅ 每个对话的消息独立显示
- ✅ 切换速度 < 2 秒
- ✅ 当前对话高亮显示

**Success Criteria**:
- 对话切换流畅
- 消息不混淆

### Test Case 2.3: Continue Historical Conversation

**Steps**:
1. 打开一个历史对话
2. 发送新消息
3. 观察上下文连续性

**Expected Results**:
- ✅ 新消息添加到对话末尾
- ✅ AI 正确引用历史上下文
- ✅ 对话更新时间更新
- ✅ 对话在列表中移到顶部

**Success Criteria**:
- 上下文连续性保持
- 对话排序正确

### Test Case 2.4: Large Conversation History

**Steps**:
1. 创建包含 50+ 条消息的对话
2. 滚动查看历史消息
3. 观察性能

**Expected Results**:
- ✅ 消息列表滚动流畅
- ✅ 分页或懒加载正常工作
- ✅ 无明显性能下降
- ✅ 滚动位置记忆(刷新后)

**Success Criteria**:
- 支持至少 50 条消息
- 性能无明显下降

---

## Test Scenario 3: Conversation Management (US3 - P3)

**Goal**: 验证对话管理功能(创建、重命名、删除)

### Test Case 3.1: Create Multiple Conversations

**Steps**:
1. 连续创建 5 个新对话
2. 观察对话列表

**Expected Results**:
- ✅ 所有对话成功创建
- ✅ 对话按更新时间倒序排列
- ✅ 默认标题递增("新对话", "新对话 2", ...)
- ✅ 创建操作无延迟

**Success Criteria**:
- 创建成功率 100%
- 列表排序正确

### Test Case 3.2: Rename Conversation

**Steps**:
1. 点击对话的"重命名"按钮
2. 输入新标题:"TypeScript 学习笔记"
3. 保存

**Expected Results**:
- ✅ 对话标题立即更新
- ✅ 新标题在列表和标题栏都显示
- ✅ 更新时间更新
- ✅ 对话在列表中移到顶部

**Success Criteria**:
- 标题保存成功
- 更新即时可见

### Test Case 3.3: Rename with Invalid Title

**Steps**:
1. 尝试重命名对话为空标题
2. 尝试重命名对话为超过 100 字符的标题

**Expected Results**:
- ✅ 空标题被拒绝,显示错误提示
- ✅ 过长标题被拒绝,显示字符计数
- ✅ 原标题保持不变

**Success Criteria**:
- 验证正确工作
- 错误提示友好

### Test Case 3.4: Delete Conversation

**Steps**:
1. 点击对话的"删除"按钮
2. 确认删除操作
3. 观察对话列表

**Expected Results**:
- ✅ 显示确认对话框
- ✅ 确认后对话从列表移除
- ✅ 所有消息被删除
- ✅ 如果删除当前对话,自动切换到第一个对话

**Success Criteria**:
- 删除成功
- 消息级联删除
- UI 状态正确

### Test Case 3.5: Conversation Limit

**Steps**:
1. 创建对话直到达到 100 个上限
2. 尝试创建第 101 个对话

**Expected Results**:
- ✅ 显示友好的限制提示
- ✅ "达到对话数量上限(100),请删除部分对话后重试"
- ✅ 创建按钮禁用或显示提示

**Success Criteria**:
- 限制正确执行
- 用户引导友好

---

## Edge Case Testing

### Test Case E.1: Empty Message Submission

**Steps**:
1. 留空输入框
2. 尝试发送消息

**Expected Results**:
- ✅ 发送按钮禁用
- ✅ 或显示"消息不能为空"提示
- ✅ 无法提交空消息

### Test Case E.2: Concurrent Tab Operations

**Steps**:
1. 在两个浏览器标签页打开同一对话
2. 在标签页 A 发送消息
3. 切换到标签页 B

**Expected Results**:
- ✅ 标签页 B 显示新消息(自动刷新或轮询)
- ✅ 或提示"有新消息,点击刷新"
- ✅ 数据一致性保持

### Test Case E.3: AI Response Timeout

**Steps**:
1. 发送一个复杂的请求
2. 等待超过 60 秒

**Expected Results**:
- ✅ 显示超时提示
- ✅ 提供"重试"按钮
- ✅ 用户消息保留

### Test Case E.4: Special Characters in Title

**Steps**:
1. 重命名对话为包含特殊字符的标题(如 "TypeScript & React <学习>")
2. 保存

**Expected Results**:
- ✅ 特殊字符正确转义
- ✅ 标题正确显示
- ✅ 无 XSS 漏洞

---

## Performance Validation

### Load Time Targets

- [ ] 首次对话加载 < 1 秒
- [ ] 对话列表加载 < 2 秒
- [ ] 历史对话打开 < 2 秒
- [ ] AI 首个 token < 3 秒

### Concurrency Targets

- [ ] 支持 10+ 条消息的对话流畅滚动
- [ ] 支持 50+ 条消息无性能下降
- [ ] 支持 100 个对话列表流畅滚动

---

## User Experience Checklist

### UI Responsiveness

- [ ] 所有按钮有 hover 和 active 状态
- [ ] 加载状态清晰显示
- [ ] 错误提示友好且可操作
- [ ] 响应式设计(移动端适配)

### Accessibility

- [ ] 所有交互元素可通过键盘访问
- [ ] 颜色对比度符合 WCAG AA 标准
- [ ] 屏幕阅读器友好

### Feedback

- [ ] 操作成功有视觉反馈
- [ ] 长时间操作显示进度
- [ ] 错误恢复路径清晰

---

## Sign-off Checklist

完成所有测试后,确认以下内容:

- [ ] US1 (Basic AI Conversation) 所有测试通过
- [ ] US2 (Conversation History) 所有测试通过
- [ ] US3 (Conversation Management) 所有测试通过
- [ ] Edge cases 所有测试通过
- [ ] 性能目标达成
- [ ] 用户体验检查通过
- [ ] 无关键 Bug
- [ ] 代码符合质量标准(TypeScript strict mode, ESLint)

**MVP Ready**: US1 测试全部通过即可发布 MVP 版本
