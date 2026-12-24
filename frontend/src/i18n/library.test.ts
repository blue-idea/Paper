import { expect, test } from "vitest";
import messages from "./messages.json";

test("离线书库包含三种语言的标题和新建入口", () => {
  for (const locale of [messages.en, messages.zh, messages.es]) {
    expect(locale["library.title"].trim()).not.toBe("");
    expect(locale["library.newWork"].trim()).not.toBe("");
  }
});
