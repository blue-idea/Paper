# Paper 桌面写作软件 · 规格索引

```yaml
current_version: v1
contracts: docs/spec/contracts/
baseline: null
```

| 版本 | 状态 | 开启日期 | 范围 |
| --- | --- | --- | --- |
| [v1](versions/v1/constitution.md) | active | 2026-12-24 | 从 React 原型规划 Wails 桌面应用 |

已完成 [TASK-001 桌面入口](versions/v1/reports/TASK-001-report.md) 和 [TASK-044 工程检查](versions/v1/reports/TASK-044-report.md)。Windows 实包能加载前端原型，业务数据仍为浏览器本地数据，未接入 SQLite 或 Go 业务服务。首版没有历史契约。

## 本地启动

首次检出先在 frontend 依次运行 `pnpm install --frozen-lockfile`、`pnpm run prepare`（启用 Husky）、`pnpm exec playwright install chromium` 和 `pnpm check`。检查会生成 Go 嵌入所需的 dist/index.html 和 build/bin/Paper.exe。回到根目录执行 `wails dev`。Windows 需要 WebView2 运行时。提交前先检查暂存文件，再运行完整检查。

## 阅读顺序

1. [项目宪法](versions/v1/constitution.md) 和 [工程规则](steering/project-rules.md) 约束开发方式。
2. [需求与原型差异](versions/v1/requirements.md) 定义 12 组需求和 26 条验收标准。[技术设计](versions/v1/design.md) 说明架构，配套 [SQLite 数据契约](contracts/data.md) 和 [Wails 接口契约](contracts/api.md)。
3. [审查报告](versions/v1/analysis-report-2026-12-24.md) 列出统一评审事项。[任务计划](versions/v1/tasks.md) 拆分 45 项工作，[追溯矩阵](versions/v1/traceability.md) 关联验收与测试。[测试策略](test_strategy.md) 说明取证方法，info.md 保存本机测试资料。
4. 执行阶段才写 ac 和 reports 下的验收证据。

仅按用户明确指令结束版本。核对实现、测试和契约，校验完整快照后归档为 v1-finished，更新引用和基线。默认随后开启下一版，若明确只归档则清空当前版本。
