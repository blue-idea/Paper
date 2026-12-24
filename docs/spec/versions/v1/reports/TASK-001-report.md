# TASK-001 测试报告

2026-12-24 · Windows amd64 · Wails 2.13.0 · Go 1.26.0 · WebView2 154.0.4258.62

## 实际结果

先运行 Go 测试，因 desktopOptions 未实现而失败。实现后增加缺失首页用例并复验。构建资源与窗口配置见根目录 main.go、config/window.go 和 wails.json。数据与 API 契约无变更。

| 命令或检查 | 结果 |
| --- | --- |
| pnpm install --frozen-lockfile | 通过。项目明确跳过 @swc/core 安装脚本 |
| pnpm exec tsc --noEmit、pnpm exec eslint src --max-warnings=0 | 通过。ESLint 9 不识别技能示例的 --max-errors，改用零警告门槛 |
| pnpm test --run、pnpm build | 1 个三语测试通过，构建成功。主 JS 829.74 kB，有分块提醒 |
| go test -cover ./...、go vet ./... | 2 个测试通过，静态检查通过，单元测试语句覆盖率 45.5% |
| wails dev | Vite 本机 8080 返回 200，Paper-dev 原生窗口显示书库，验证后停止 |
| wails build | 生成 build/bin/Paper.exe，关闭开发服务后独立运行并正常退出 |
| pnpm test:desktop | 两次完整运行各通过 2 项，最后一次耗时 7 秒 |

## 证据边界

WebView2 加载器会清空外部调试环境变量，首次 CDP 连接超时。后续将测试分为两项。第一项启动实包，在隔离 APPDATA 下核对 wails.localhost 与原型书库初始化记录，另人工检查 [原生截图](TASK-001-windows.png)。第二项在 Chromium 离线模式下只允许 dist 资源，断言书库标题可见、浏览器离线、未请求外部资源，见 [浏览器截图](TASK-001-offline.png)。未进行系统级断网或完整八页验收。

## 覆盖率与评分

使用 go test 的 -test.gocoverdir 和 go build -cover（desktop、production 标签）采集同一份 Go 代码的单测、启动退出和缺失首页结果。独立临时副本仅在 frontend/dist 放置占位文件，启动返回退出码 1 并报告缺少 index.html。go tool covdata percent 合并后为 81.8%（9/11），见 [语句记录](TASK-001-coverage.txt)。未覆盖 fs.Sub 失败与 wails.Run 返回错误。未测前端整体覆盖率。

本任务自评 70/100。Go 综合语句覆盖 15，启动关键路径 20，无线上逃逸数据 0，速度 10，最终两轮一致 10，基础外部请求检查 3，文档 5，自动化 7（两项 Go、一项 Vitest、两项 Playwright、一次人工窗口检查）。样本仅涉及桌面入口。其余需求按各自任务验收。
