# Paper 桌面接口契约

v1 首次设计 · 待统一评审。React 经适配层调用 Wails 绑定，Go 内部服务不开放 HTTP 端口。实体见 [数据契约](data.md)。

每个方法接收一个对象。表内按字段列出，空输入为 {}，? 可省略。W 代表必填 workId，ID 为字符串，时间和字段类型沿用数据契约。成功为 {ok:true,data:T}，Done 表示 {done:true}。失败为 {ok:false,error:{code,message,retryable}}。无副作用的用户取消返回 CANCELLED。所有子资源均核对 W，跨书与不存在统一 NOT_FOUND。

## 方法

| 方法 | 请求字段 | 成功 data |
| --- | --- | --- |
| GetPreferences / SavePreferences | 空 / locale, skin, mode | 不含 id 的 Preferences |
| ListWorks | query, sort(recent/title/created) | {items:Work[],recent:Work[],totals:{works,chapters,words}} |
| CreateWork | requestId, title, genre?, plan? | Work，同请求同内容返回已有作品，不同内容冲突 |
| RenameWork / DeleteWork | W, title / W, confirmed | Work / Done |
| GetManuscript | W | Manuscript |
| AddVolume / AddChapter | W, title / W, volumeId, title | Volume / Chapter |
| RenameChapter / SaveChapter | W, chapterId, revision, title / W, chapterId, revision, content | {chapter:Chapter,words:number,work:Work}，words 为本章计数 |
| DeleteChapter | W, chapterId, revision, confirmed | Done |
| GetStory | W | {characters:Character[],settings:WorldSetting[],events:TimelineEvent[]} |
| PutStoryItem / DeleteStoryItem | W, kind, item / W, kind, id, confirmed | 对应实体 / Done |
| ListSources | W | {sources:Source[],excerpts:Excerpt[]} |
| ImportFile / ImportURL | W, kind(txt/epub) / W, url | Source，由 Go 选择文件或抓取网页 |
| DeleteSource | W, sourceId, confirmed, expectedExcerptCount | Done，数量改变返回 CONFLICT |
| SearchSources | W, query, perSource? | SearchHit[]，默认每来源 3 条 |
| PutExcerpt / DeleteExcerpt | W, id?, sourceId?, text / W, id | Excerpt / Done |
| AppendExcerpt | W, chapterId, revision, text, sourceId? | 同 SaveChapter，非空旧稿后增加两个换行再拼接 |
| ListNotes / AddNote / DeleteNote | W, chapterId / W, chapterId, text / W, chapterId, id | Note[] / Note / Done |
| GetAISettings / ResetAISettings | 空 / 空 | AISettings |
| SaveAISettings / TestAI | settings, secretAction, apiKey? | AISettings / {latencyMs:number}，测试不保存 |
| Generate | jobId, W, chapterId, revision, prompt, selection?, references[] | {jobId} |
| PreviewExport | W, scope, format, includeCharacters, includeNotes | {snapshotId,chapterCount,words,preview,suggestedName} |
| StartExport | jobId, snapshotId | {jobId}，先打开原生另存为对话框 |
| CancelJob | jobId | Done，重复取消已取消任务仍成功 |

## 复合类型与约束

- plan 为 {premise,volumes,chaptersPerVolume,characters:string[],world,timeline:string[]}，卷数和章数为整数。缺少 plan 直接创建。向导无标题时前端取构思前 24 字或本地化未命名。
- kind 对应 character、world、event。item 采用相应实体可写字段，省略 id 新增，携带 id 全量更新，workId 取外层。confirmed 必须为 true。批注和摘录去空白后不可为空。
- SearchHit 为 {id,sourceId,sourceName,sourceKind,text,score:number,matchedTerms:string[]}。settings 为 AISettings 去掉 hasKey。secretAction 取 keep、replace、clear，只有 replace 接受新 apiKey。切换目标时禁用 keep 复用旧凭据。
- selection 为 {start,end,text}，用 UTF-16 偏移，左闭右开。references 为经用户确认的文本数组。仅发送提示、系统设置与明示选中的片段，作品标识和修订号仅供本地校验。
- scope 为 {range:all}、{range:volume,volumeId} 或 {range:chapter,volumeId,chapterId}。format 取 md、txt、pdf、epub。开关默认人物开、批注关。snapshotId 绑定当前窗口和不可变导出内容，修改选项重新预览，失效返回 CONFLICT。

## 任务与错误

前端先订阅 paper:job，再传唯一 jobId。事件含 jobId、递增 seq、state、progress（0–100）。running 后只允许一次终态 succeeded、failed 或 cancelled。成功附 result，AI 为 {text}，导出为 {fileName}。失败附统一 error。接单前失败直接返回错误，不发事件。按 jobId 和 seq 丢弃旧消息，取消后不回填。

| code | 处理 |
| --- | --- |
| INVALID_ARGUMENT、INVALID_SOURCE、EMPTY_SCOPE | 修正输入后重提 |
| NOT_FOUND、CONFLICT | 刷新上下文，保留未保存稿件，禁止自动覆盖 |
| FORBIDDEN、CREDENTIAL_ERROR | 提示目标受限或检查系统凭据，禁止明文降级 |
| RATE_LIMITED、TIMEOUT、PROVIDER_ERROR | 限流或超时可手动重试，供应方错误仅暂时不可用时可重试 |
| STORAGE_ERROR、IO_ERROR | 提示检查磁盘、权限与备份，恢复后手动重试 |
| CANCELLED | 正常退出当前操作，不显示成功 |

retryable 仅在同一输入可安全重试时为 true。禁止自动重发计费请求。
