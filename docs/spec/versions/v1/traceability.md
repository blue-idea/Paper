# Paper v1 追溯矩阵

2026-12-24 初建。按任务反查 [验收标准](requirements.md) 和 [实施步骤](tasks.md)。同一标准可由多项任务共同交付，所有相关证据齐备后方可关闭。横线表示尚未产生。

## 需求与绑定

方法签名见 [接口契约](../../contracts/api.md)。跨模块动作需要同时核对相关需求，例如资料插入沿用章节保存的冲突规则。

| 需求 | 功能 | Go 服务或 Wails 绑定 |
| --- | --- | --- |
| REQ-001 | 桌面与偏好 | GetPreferences / SavePreferences |
| REQ-002 | 本地存储与隔离 | 启动迁移与全部作品绑定的归属检查 |
| REQ-003 | 作品库 | ListWorks / CreateWork / RenameWork / DeleteWork |
| REQ-004 | 创作向导 | CreateWork |
| REQ-005 | 章节与保存 | GetManuscript / AddVolume / AddChapter / RenameChapter / DeleteChapter / SaveChapter |
| REQ-006 | 人物与设定 | GetStory / PutStoryItem / DeleteStoryItem |
| REQ-007 | 资料导入 | ListSources / ImportFile / ImportURL / DeleteSource |
| REQ-008 | 搜索与摘录 | SearchSources / PutExcerpt / DeleteExcerpt / AppendExcerpt / DeleteSource |
| REQ-009 | 阅读与批注 | GetManuscript / ListNotes / AddNote / DeleteNote |
| REQ-010 | 模型配置与凭据 | GetAISettings / SaveAISettings / ResetAISettings / TestAI |
| REQ-011 | AI 写作 | Generate / CancelJob / SaveChapter |
| REQ-012 | 导出 | PreviewExport / StartExport / CancelJob |

## 任务与证据

| TASK ID | 任务名称 | REQ / AC | 测试类型 | 状态 | 实现文件 | 测试文件 | AC 报告 | 完成日期 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-001 | 初始化桌面入口，嵌入构建资源，验证离线启动 | v1.REQ-001-AC-001、v1.REQ-001-AC-002 | E2E/Manual | done | main.go、config/window.go、wails.json | main_test.go、frontend/e2e/desktop.spec.mjs、frontend/src/i18n/library.test.ts | [矩阵](ac/TASK-001-AC.md) · [报告](reports/TASK-001-report.md) | 2026-12-24 |
| TASK-002 | 接入侧栏与路由，覆盖无作品和无效链接 | v1.REQ-001-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-003 | 建立迁移执行器，模拟升级失败并核对备份 | v1.REQ-002-AC-001 | API | 待开始 | — | — | — | — |
| TASK-004 | 建立业务表外键与归属检查，拒绝跨作品写入 | v1.REQ-002-AC-002 | API | 待开始 | — | — | — | — |
| TASK-005 | 接入语言皮肤偏好，重启比对持久化值 | v1.REQ-001-AC-002 | Manual | 待开始 | — | — | — | — |
| TASK-006 | 接通直接创建与改名，校验空标题和默认卷章 | v1.REQ-003-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-007 | 实现搜索排序与聚合，核对过滤前后总计 | v1.REQ-003-AC-002 | API | 待开始 | — | — | — | — |
| TASK-008 | 连接删除确认，验证取消与级联清理 | v1.REQ-003-AC-003 | E2E | 待开始 | — | — | — | — |
| TASK-009 | 保留向导草稿与类型，覆盖跳转和退出 | v1.REQ-004-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-010 | 写入规划事务，验证边界、回滚和重复提交 | v1.REQ-004-AC-002 | API | 待开始 | — | — | — | — |
| TASK-011 | 加载卷章树，接通增卷加章和改名 | v1.REQ-005-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-012 | 实现修订条件更新，复验中英混排计数 | v1.REQ-005-AC-002 | API | 待开始 | — | — | — | — |
| TASK-013 | 接入编辑工具栏与保存队列，模拟连续输入 | v1.REQ-005-AC-001、v1.REQ-005-AC-003 | E2E/Manual | 待开始 | — | — | — | — |
| TASK-014 | 实现关窗拦截，注入写入失败并重试 | v1.REQ-005-AC-003 | Manual | 待开始 | — | — | — | — |
| TASK-015 | 连接人物表单和多章选择，切书复查 | v1.REQ-006-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-016 | 接通世界设定与时间线，验证增改删 | v1.REQ-006-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-017 | 完成删除章节事务，核对事件和人物关联 | v1.REQ-006-AC-002 | API | 待开始 | — | — | — | — |
| TASK-018 | 连接删章确认，核对活动章回退与空态 | v1.REQ-005-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-019 | 接入文件选择与 TXT 解码，检查取消和空文件 | v1.REQ-007-AC-001 | Manual | 待开始 | — | — | — | — |
| TASK-020 | 实现 EPUB 容器读取与容量限制，拒绝损坏包 | v1.REQ-007-AC-001 | Manual | 待开始 | — | — | — | — |
| TASK-021 | 按书脊解析章节，在资料页比对正文 | v1.REQ-007-AC-001 | Manual | 待开始 | — | — | — | — |
| TASK-022 | 实现受限网页请求、限流与跳转校验 | v1.REQ-007-AC-002 | API | 待开始 | — | — | — | — |
| TASK-023 | 提取网页正文并接入列表，复验超时无写入 | v1.REQ-007-AC-002 | API | 待开始 | — | — | — | — |
| TASK-024 | 对齐分词和排序，验证每来源上限与高亮 | v1.REQ-008-AC-001 | Unit | 待开始 | — | — | — | — |
| TASK-025 | 接入摘录编辑及来源删除，检查自由摘录 | v1.REQ-008-AC-002 | E2E | 待开始 | — | — | — | — |
| TASK-026 | 接入指定章追加及风格参考，比对两种操作的正文差异 | v1.REQ-008-AC-002 | E2E | 待开始 | — | — | — | — |
| TASK-027 | 绑定当前作品与翻页，复验空章和字号边界 | v1.REQ-009-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-028 | 保存章级批注，验证重新分页和删章清理 | v1.REQ-009-AC-002 | API | 待开始 | — | — | — | — |
| TASK-029 | 封装系统凭据读写，核对更换目标与重置 | v1.REQ-010-AC-001 | API | 待开始 | — | — | — | — |
| TASK-030 | 连接模型设置表单，检查持久化和错误脱敏 | v1.REQ-010-AC-001 | API | 待开始 | — | — | — | — |
| TASK-031 | 接入最小连接测试，验证超时和限流 | v1.REQ-010-AC-002 | API | 待开始 | — | — | — | — |
| TASK-032 | 实现任务注册、取消与唯一终态 | v1.REQ-011-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-033 | 适配 OpenAI 兼容、本地及自定义生成请求 | v1.REQ-011-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-034 | 适配 Anthropic 请求与响应，映射服务错误 | v1.REQ-011-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-035 | 接入快捷指令与发送预览，验证失败不改稿 | v1.REQ-011-AC-001 | E2E | 待开始 | — | — | — | — |
| TASK-036 | 实现修订和选区比较，验证重复原文替换 | v1.REQ-011-AC-002 | Unit | 待开始 | — | — | — | — |
| TASK-037 | 冻结范围快照，核对字数、预览和空范围 | v1.REQ-012-AC-001 | API | 待开始 | — | — | — | — |
| TASK-038 | 接入原生保存、进度与临时文件清理 | v1.REQ-012-AC-002 | Manual | 待开始 | — | — | — | — |
| TASK-039 | 实现 Markdown 与 TXT 输出，核对标记和附录 | v1.REQ-012-AC-002 | Manual | 待开始 | — | — | — | — |
| TASK-040 | 实现 PDF 排版及中文字体嵌入，检查换页 | v1.REQ-012-AC-002 | Manual | 待开始 | — | — | — | — |
| TASK-041 | 用独立阅读器核对 PDF 字形与附录 | v1.REQ-012-AC-002 | Manual | 待开始 | — | — | — | — |
| TASK-042 | 实现 EPUB 目录、书脊和正文打包，校验清单 | v1.REQ-012-AC-002 | Manual | 待开始 | — | — | — | — |
| TASK-043 | 验证 EPUB 阅读顺序及导出取消和覆盖保护 | v1.REQ-012-AC-002 | Manual | 待开始 | — | — | — | — |
| TASK-044 | 配置 Go 与前端检查、测试入口和 CI，验证失败阻断 | v1.REQ-001-AC-001、v1.REQ-001-AC-002 | E2E/Manual | done | config/check.mjs、.husky/pre-commit、.github/workflows/check.yml | config/check.test.mjs、main_test.go、frontend/e2e/desktop.spec.mjs | [矩阵](ac/TASK-044-AC.md) · [报告](reports/TASK-044-report.md) | 2026-12-24 |
| TASK-045 | 组装 Windows 验收包，断网走通建书到导出流程 | v1.REQ-001-AC-001、v1.REQ-001-AC-002 | E2E/Manual | 待开始 | — | — | — | — |
