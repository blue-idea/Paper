# Paper 文档协作入口

遵循 [仓库协作规范](../AGENTS.md)。先读 [版本索引](spec/README.md) 的 `current_version`，再读 [工程规则](spec/steering/project-rules.md)、[技术栈](spec/steering/tech-stack.md)、[风格](spec/steering/style-guide.md) 和 [首版宪法](spec/versions/v1/constitution.md)。按项目内 [hns-sdd](../.agents/.skills/hns-sdd/SKILL.md) 加载相应阶段。

## 开始任务前

1. 通过索引进入当前版本，核对需求、设计、审查报告与任务依赖。确认 [数据契约](spec/contracts/data.md) 和 [接口契约](spec/contracts/api.md) 与本次修改一致。若冲突，记录影响和涉及的 REQ、AC、TASK，按规格回退协议处理。
2. 对照 [测试策略](spec/test_strategy.md) 和本机 `spec/info.md` 明确验证环境。真实凭据不写入文档。当前版本与历史快照分开维护。
3. 进入实现时遵循 [执行阶段](../.agents/.skills/hns-sdd/phases/06_execution.md) 与 [TDD](../.agents/.skills/hns-sdd/phases/tdd.md)。在任务分支先复现预期失败，再实现和重构。文档修订不计入实现进度。

## 交付前

- 同时核对任务名称、编号、依赖、验收编号和测试类型。更新任务清单时同步追溯矩阵。
- 区分浏览器预览与桌面实包验证。涉及界面变更时保存 Playwright 截图及视觉回归证据。缺少运行环境要写明受阻项。
- 任务验收后回填实现、测试与报告路径。版本切换遵循版本索引，不由任务完成状态触发。
