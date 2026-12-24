# docs/spec/README.md — 版本索引

> 文件路径：`docs/spec/README.md`
> 创建步骤：STEP 1（首次立规矩时生成）
> 本文件记录当前活跃 version，由 Agent 在每个 STEP 开始前读取；用户明确要求结束 version 且对齐通过后，自动创建并启用下一版

---

## 当前活跃 Version

```yaml
current_version: v1      # 首次明确开启 v1 后填写；明确结束 v1 且对齐通过后更新为 v2
contracts: docs/spec/contracts/
baseline: null          # 新版填写上一已结束版本的快照目录，首版无基线
```

---

## Version 清单

| Version | 状态 | 路径 | 说明 |
|---------|:----:|------|------|
| v1 | active | `docs/spec/versions/v1/` | 首个 version，正在执行 |
| v2 | planned | — | 明确结束 v1 且对齐通过后自动创建并启用 |

> TASK、测试或发布完成不自动结束版本。明确结束时按下方流程保存快照并切换版本。

---

## 目录结构

```
docs/spec/
├── README.md                     # 本文件
├── test_strategy.md              # 项目级测试策略
├── info.md                       # 项目级测试账号与数据（gitignore）
├── steering/                     # 项目级恒定规则（不随 version 变更）
│   ├── project-rules.md          # 协作 / Git / 测试门槛
│   ├── tech-stack.md             # 锁定技术栈
│   └── style-guide.md            # 命名 / 错误格式 / 日志
├── contracts/                 # 当前完整契约（按适用范围维护）
│   ├── data.md
│   └── api.md
└── versions/
    ├── v1/                       # 首个 version
    │   ├── constitution.md       # 项目宪法（vN+1 沿用 v1）
    │   ├── requirements.md       # 需求与 AC
    │   ├── design.md             # 技术设计
    │   ├── traceability.md       # 可追溯性矩阵
    │   ├── tasks.md              # 任务清单
    │   ├── analysis-report-{{DATE}}.md
    │   ├── ac/                   # AC 验收矩阵
    │   │   └── TASK-XXX-AC.md
    │   └── reports/              # 测试报告
    │       └── REPORT_ID-report.md
    └── v2/                       # 明确结束 v1 且对齐通过后自动创建
        └── ...
```

---

## 结束 Version 的步骤（仅在用户明确要求时）

```
1. 对照实现和测试证据核对本版需求、设计、任务、追溯矩阵、AC、报告与项目级 contracts/。
2. 对比 baseline 与当前契约，核实 design.md 中的变更、字段映射、迁移、兼容性与契约测试。未解决时保持 active。
3. 检查归档路径、索引及所需下一版无冲突。将适用的完整契约复制到 vN/contracts/ 并逐文件校验。冲突或失败时停止，禁止覆盖或切换。
4. 将 vN/ 改名为 vN-finished/，修复引用，归档设计指向本版只读快照。登记 finished 和实际路径，更新 baseline 为 docs/spec/versions/vN-finished/contracts/（无契约时为 null）。保留项目契约。
5. 创建 vN+1/ 并标记 active，设置 current_version 为新版。本版需求与任务待范围明确后编写。
6. 若用户明确要求只结束、不创建下一版，则跳过第 5 步，并设置 current_version: null。
```

## 单独开启 Version 的步骤（仅在用户明确要求时）

核对版本号和索引，已有其他 active 版本时报告冲突。核实项目契约与上一版快照一致后创建指定版本，标记 active 并更新 current_version 和 baseline。旧项目按技能的多版本规则先还原契约。
