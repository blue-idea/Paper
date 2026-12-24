import assert from "node:assert/strict";
import test from "node:test";

test("TASK-044 首个失败保留退出码并阻断后续检查", async () => {
  const { check } = await import("./check.mjs");
  const calls = [];
  const status = check(command => {
    calls.push(command);
    return calls.length === 2 ? 17 : 0;
  });
  assert.equal(status, 17);
  assert.equal(calls.length, 2);
});

test("TASK-044 前端资源先于 Go 测试生成，实包构建后才启动桌面验收", async () => {
  const { check } = await import("./check.mjs");
  const calls = [];
  assert.equal(check(command => {
    calls.push(command);
    return 0;
  }), 0);
  assert.deepEqual(calls.map(command => command.split(" ").slice(0, 2).join(" ")), [
    "node --test", "pnpm exec", "pnpm exec", "pnpm test", "pnpm build",
    "go test", "go vet", "wails build", "pnpm test:desktop",
  ]);
});
