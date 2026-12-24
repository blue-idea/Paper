# Paper 数据契约

v1 首次设计 · 待统一评审 · 对应 [需求](../versions/v1/requirements.md)

## SQLite 约定

Windows 当前用户应用数据目录下 Paper/paper.db。每个连接启用外键。按 schema_migrations(version INTEGER 主键, applied_at) 记录有序迁移，升级前备份，事务失败回滚，遇到更新版本拒绝写入。备份不含系统凭据。

下表使用绑定层 camelCase，列名转 snake_case。除单例和关联表外，各表隐含 id TEXT 主键，由 Go 生成。时间为 UTC RFC3339 字符串。缺省 TEXT 非空，? 表示可空，int 为 INTEGER，real 为 REAL。子表 workId 引用 works.id 并随作品删除。跨表引用检查同一 workId，父表增加 (workId,id) 唯一约束供复合外键使用。

| 表 | 字段 | 约束与用途 |
| --- | --- | --- |
| works | title, genre, accent, premise, createdAt, updatedAt, requestId, requestHash | 标题去空白后非空。requestId 唯一，创建负载摘要仅用于重试去重。索引 updatedAt |
| volumes | workId, title, position int | 作品内序号唯一，从 1 起 |
| chapters | workId, volumeId, title, content, position int, revision int, updatedAt | 卷内序号唯一，卷删除级联，修订号从 1 起，每次标题或正文更新递增 |
| characters | workId, name, role, age, traits, goal, conflict, arc, notes | role 为 protagonist、antagonist、mentor、supporting 之一 |
| character_chapters | workId, characterId, chapterId | 三列联合主键，删除人物或章节级联删除关联 |
| world_settings | workId, title, place, rules, notes | 每书可有多条 |
| timeline_events | workId, title, when, place, impact, chapterId?, position int | when 存文本，库列 event_time。先解除事件章节引用再删章，保留事件 |
| sources | workId, kind, name, origin, content, importedAt | kind 为 txt、epub、url。origin 存文件名或网址 |
| excerpts | workId, sourceId?, text, createdAt | 来源为空表示自由摘录，删除来源级联其摘录 |
| notes | workId, chapterId, text, createdAt | 索引 (workId,chapterId,createdAt)，删章前告知数量，确认后级联 |
| preferences | id int 固定 1, locale, skin, mode | zh/en/es，皮肤沿用 ThemeProvider 八个 ID，light/dark |
| ai_settings | id int 固定 1, provider, baseUrl, model, temperature real, maxTokens int, systemPrompt, tone, outputLanguage, credentialRef? | provider 为 openai/anthropic/local/custom，tone 为 literary/concise/dramatic。仅存凭据引用 |

## 读写映射

- Work 返回 id、title、genre、accent、premise、createdAt、updatedAt，加查询聚合的 chapters 和 words。正文按原型 countWords 统计，U+3400–4DBF、U+4E00–9FFF、U+3040–30FF 每字符计一，其余连续非空白片段各计一。标题不计。作品变更同事务推进 updatedAt。
- Manuscript 返回 workId 和按 position 排序的 volumes，卷内嵌 chapters。Character 增加由关联表投影的 chapterIds。事件按 position 排列。页码、选区、搜索结果、对话和任务进度仅在会话内有效。
- 向导把 premise 写作品，按 volumes × chaptersPerVolume 建空章，人物名映射 name 并默认 supporting，世界文本映射首条世界设定的 notes，时间线文本按顺序写事件 title。无输入的可选集合为空，未填文本存空串。直接创建默认一卷一章。
- AISettings 对外去掉 id、credentialRef，增加 hasKey 布尔值。温度 0–1.5 步进 0.05，最大输出 128–32768 步进 128。初始化沿用 data/aiSettings.ts 的非敏感默认值。切换服务地址或供应方不得复用旧目标的密钥。
- 原型 localStorage 无桌面库版本号，首启不自动导入。保留旧环境，禁止复制明文 apiKey 或猜测全局页码批注归属。
