# STEP 3 · 技术方案（Design）

> **前置**：`docs/spec/versions/{{VERSION}}/requirements.md` 已定稿
> **输出文件**：
> - `docs/spec/versions/{{VERSION}}/design.md`（主文件）
> - `docs/spec/contracts/data.md`（数据库设计，按需）
> - `docs/spec/contracts/api.md`（接口设计，按需）
> **路径变量**：`{{VERSION}}` 取自 `docs/spec/README.md` 的 `current_version` 字段
> 读取项目契约和索引中的上一版基线（如有）。没有变化时保留原文件。

---

## 目标

根据已定稿的需求文档和现有技术架构，完成技术方案设计，覆盖：项目结构、架构图、技术栈选型、安全性说明。

> 完整定义仅保存在项目契约中。`design.md` 引用契约并记录本版差异。

---

## 执行步骤

1. 通读 `docs/spec/versions/{{VERSION}}/requirements.md`，识别核心数据实体和主要接口边界。
2. 使用 **Mermaid 图表**描述整体架构（必须包含）：
   - 系统架构图（组件关系）
   - 核心数据流图
3. 使用**表格**呈现技术选型决策，说明选型理由。
4. 在 `docs/spec/contracts/` 更新适用的完整 data.md 和 api.md，保留未变定义，移除已废弃且确认删除的定义。无需在活动版本目录创建副本。
5. 对照基线逐项检查字段与请求、响应的映射。在 design.md 的“契约变更”中记录基线、变更前后、原因、迁移与兼容方案、相关 REQ/AC 和验证方式。仅一侧变化时解释另一侧为何不受影响（例如内部字段不对外公开）。
6. 与用户确认后定稿，进入 STEP 4。

---

## design.md 必含章节

| 章节 | 内容说明 | 范围边界 |
|------|---------|---------|
| 项目结构 | 目录树（关键路径） | — |
| 架构概览 | Mermaid 系统架构图 | — |
| 技术选型 | 框架、ORM、状态管理等的选型表，含选型理由 | — |
| 测试工具选型 | 单元/集成/E2E 使用的测试框架（**仅框架名称**）| ⚠️ 只列框架，不写覆盖率目标和测试策略细节 |
| 安全性 | 认证方案、权限模型、密钥管理方式 | — |
| 数据库设计 | 引用 `docs/spec/contracts/data.md` | 如适用 |
| 接口设计 | 引用 `docs/spec/contracts/api.md` | 如适用 |
| 契约变更 | 按步骤 5 记录差异，无变更时注明 | 不重复完整定义 |

> **测试工具选型 vs 测试策略的边界**：
> - `design.md` 只写"使用什么框架"——例如"单元测试：Vitest；E2E：Playwright"。
> - 覆盖率目标、测试金字塔比例、风险等级决策、测试数据策略，全部留给 STEP 5 的 `test_strategy.md`。
> - 两份文档不得重复定义同一内容。如发现冲突，以 `test_strategy.md` 为准。

---

## 完成判定

- [ ] `docs/spec/versions/{{VERSION}}/design.md` 已创建，含 Mermaid 架构图
- [ ] `docs/spec/contracts/data.md` 已创建（如有数据库）
- [ ] `docs/spec/contracts/api.md` 已创建（如有 HTTP 接口）
- [ ] 已核对基线、当前完整契约、字段映射及迁移与兼容方案
- [ ] design.md 中的测试工具选型仅列框架名，未写覆盖率或策略细节
- [ ] 用户已确认定稿
