import { expect, test } from "@playwright/test";
import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

test("Windows 实包从独立用户目录启动并初始化书库", async ({}, info) => {
  test.skip(process.platform !== "win32", "Windows only");
  const profile = info.outputPath("profile");
  const executable = resolve("../build/bin/Paper.exe");
  const app = spawn(executable, [], {
    windowsHide: true,
    env: { ...process.env, APPDATA: profile },
  });
  try {
    // 当前原型挂载后写入书库。接入 SQLite 时改为验证新库初始化。
    const db = resolve(profile, "Paper.exe/EBWebView/Default/Local Storage/leveldb");
    await expect.poll(async () => {
      const files = await readdir(db).catch(() => []);
      for (const name of files.filter(name => name.endsWith(".log"))) {
        const data = await readFile(resolve(db, name));
        if (data.includes("wails.localhost") && data.includes("paper.works.v1")) return true;
      }
      return false;
    }, { timeout: 15000 }).toBe(true);
    expect(app.exitCode).toBeNull();
  } finally {
    if (app.exitCode === null) app.kill();
  }
});

test("离线浏览器仅从构建目录读取书库资源", async ({ page, context }, info) => {
  const origin = "https://wails.localhost";
  const requests = [];
  await context.setOffline(true);
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !/^\/(assets\/[\w.-]+)?$/.test(url.pathname)) {
      requests.push(url.href);
      return route.abort();
    }
    return route.fulfill({ path: resolve("dist", url.pathname.slice(1) || "index.html") });
  });
  await page.goto(origin);
  await expect(page.getByRole("heading", { level: 1, name: /^(Library|作品库|Biblioteca)$/ })).toBeVisible();
  expect(await page.evaluate(() => navigator.onLine)).toBe(false);
  expect(requests).toEqual([]);
  await page.screenshot({ path: info.outputPath("offline-library.png") });
});
