import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const frontend = resolve(root, "frontend");
const steps = [
  [root, "node --test config/check.test.mjs"],
  [frontend, "pnpm exec eslint src --max-warnings=0"],
  [frontend, "pnpm exec tsc --noEmit"],
  [frontend, "pnpm test --run --coverage --coverage.include=src/**/*.{ts,tsx} --coverage.exclude=src/**/*.test.*"],
  // Go 编译时嵌入 dist，干净检出也要先生成前端资源。
  [frontend, "pnpm build"],
  [root, "go test -count=1 -v -coverprofile=coverage.out ./..."],
  [root, "go vet ./..."],
  [root, "wails build"],
  [frontend, "pnpm test:desktop"],
];

function run(command, cwd) {
  console.log(`> ${command}`);
  // 只执行上方固定命令，Windows 通过外壳解析 pnpm.cmd。
  const result = spawnSync(command, { cwd, shell: true, stdio: "inherit" });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

export function check(execute = run) {
  for (const [cwd, command] of steps) {
    const status = execute(command, cwd);
    if (status !== 0) return status;
  }
  return 0;
}

if (import.meta.main) process.exitCode = check();
