# TASK-044 检查与失败阻断

2026-12-24 · Windows amd64 · [验收矩阵](../ac/TASK-044-AC.md)

## 复验步骤与实际结果

1. 根目录运行 `node --test config/check.test.mjs`。实现前两例均因检查模块缺失失败，实现后两例通过。首个失败码 17 原样返回，第三步未执行。
2. 在 frontend 运行 `pnpm install --frozen-lockfile` 和 `pnpm run prepare`，核对 core.hooksPath 为 .husky/_。暂存仅含 debugger 语句的临时 TS 文件，根目录执行 `git hook run pre-commit` 与 `node config/check.mjs`，均报告 no-debugger 并返回 1。后者在 ESLint 后停止，未进入类型检查。已撤销临时文件。
3. 初次联调发现 Playwright 不支持截图命令行参数，改用配置文件。Vitest 默认仅统计导入模块，改为显式纳入 src 下 TS 和 TSX 源码。
4. frontend 运行 `pnpm check` 返回 0，约 25 秒。ESLint 零警告、TypeScript、Vite、Go vet、Wails 构建通过。Node 2 例、Vitest 1 例、Go 2 例、Playwright 2 例通过。实包在独立 APPDATA 初始化书库。浏览器离线加载无外部请求，[本轮截图](TASK-044-offline.png) 与 TASK-001 离线截图 SHA-256 一致。
5. 根目录运行 `go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.9 .github/workflows/check.yml` 返回 0。工作流在推送和拉取请求时调用同一入口，始终尝试上传覆盖率与测试截图。远程运行验证 BLOCKED，未推送，无法确认托管环境和上传结果。

## Go 断言与覆盖率

`go test -count=1 -v -coverprofile=coverage.out ./...` 实际输出节选

```text
--- PASS: TestEmbeddedLibrary (0.00s)
--- PASS: TestMissingEntrypoint (0.00s)
PASS
coverage: 45.5% of statements
```

分别验证本地 JS/CSS 非空及缺首页时拒绝启动。desktopOptions 语句覆盖 83.3%，main 为 0%。前端 V8 报告见 frontend/coverage/index.html，行 0/2100，分支 0/1110。现有 Vitest 只读取翻译 JSON。桌面测试未计入单测覆盖率。

## 风险与评分

本地评分 45/100。阻断与成功路径 20，速度 10，离线外部请求检查 3，文档 5，自动化 7（七例自动测试及人工故障注入）。覆盖率、线上逃逸和长期稳定性均计 0。现有 next-themes 和 vaul 声明的 React 兼容范围未含 19，Vite 提示大包。TASK-002 建议补充路由行为测试。
