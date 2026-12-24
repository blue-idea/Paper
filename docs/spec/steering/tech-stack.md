# 技术与依赖基线

| 层 | 锁定值 | 核对来源 |
| --- | --- | --- |
| 桌面 | Wails 2.13.0、Go 1.26.0 | 本机 CLI，后续 Go 模块与 CLI 对齐 |
| 前端工具 | Node 26.15.0、pnpm 11.25.0 | 本机环境 |
| 界面 | React 19.3.1、React Router DOM 6.30.6、Tailwind CSS 3.4.19 | frontend/pnpm-lock.yaml |
| 编译 | TypeScript 5.9.3、Vite 8.4.1 | 同上，tsconfig 保持 strict |
| 测试 | Go testing、Vitest、Testing Library、Playwright | 拟接入，具体版本待引入时锁定 |

保留 frontend 目录、现有组件和路径别名。提交 pnpm-lock.yaml，冻结安装。新增 Go 模块时提交 go.mod 和 go.sum。升级须单独说明兼容性和复验结果。用户已确定 SQLite 本地存储，Windows 首验。本机为 Windows amd64，其他平台支持范围尚待确认。
