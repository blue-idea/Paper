# 协作与测试门槛

使用中文沟通、写注释与测试描述。界面文案沿用原型多语言资源。先查现有模块，再提取共用逻辑。集中管理配置，开发环境私有变量不入库。

## 工作流

本地 Git 主分支为 main。按任务从主分支建分支，提交说明附任务编号，验收通过再合并。实现遵守先写失败测试、做最小实现、再重构的顺序。

## 检查

前端在 frontend 下执行 `pnpm install --frozen-lockfile`、`pnpm exec eslint src --max-warnings=0`、`pnpm exec tsc --noEmit`、`pnpm test --run` 和 `pnpm build`。随后在根目录执行 `go test ./...`、`go vet ./...` 与 `wails build`。桌面验证在 frontend 运行 `pnpm test:desktop`，需先安装 Playwright 对应的 Chromium。

提交前本地检查，CI 重跑并保存失败信息和端到端截图。桌面系统对话框和实际落盘另做原生验证。未运行不得标通过，受阻记录 BLOCKED 和原因。测试数据来自本机 info.md，禁止提交凭据。
