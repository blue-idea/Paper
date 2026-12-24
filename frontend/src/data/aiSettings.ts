import { useCallback, useEffect, useState } from "react";

export type AiProvider = "openai" | "anthropic" | "local" | "custom";
export type AiTone = "literary" | "concise" | "dramatic";

export type AiSettings = {
  provider: AiProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  tone: AiTone;
  outputLanguage: string;
};

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: "openai",
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
  temperature: 0.7,
  maxTokens: 2048,
  systemPrompt: "",
  tone: "literary",
  outputLanguage: "zh",
};

const STORAGE_KEY = "paper.ai.settings.v1";

export const PROVIDER_DEFAULTS: Record<AiProvider, { baseUrl: string; model: string }> = {
  openai: { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  anthropic: { baseUrl: "https://api.anthropic.com/v1", model: "claude-3-5-sonnet-latest" },
  local: { baseUrl: "http://localhost:11434/v1", model: "llama3.1" },
  custom: { baseUrl: "", model: "" },
};

function readSettings(): AiSettings {
  if (typeof window === "undefined") return DEFAULT_AI_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_AI_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AiSettings>;
    return { ...DEFAULT_AI_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_AI_SETTINGS;
  }
}

export function useAiSettings() {
  const [settings, setSettings] = useState<AiSettings>(readSettings);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* 存储不可用时静默降级 */
    }
  }, [settings]);

  const update = useCallback((patch: Partial<AiSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const save = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* 忽略写入失败 */
    }
    setSavedAt(new Date().toISOString());
  }, [settings]);

  const reset = useCallback(() => {
    setSettings(DEFAULT_AI_SETTINGS);
    setSavedAt(null);
  }, []);

  return { settings, update, save, reset, savedAt };
}

export type TestResult = { ok: boolean; latencyMs: number };

/**
 * 轻量连接测试：向配置的接口发起一次最小请求。
 * 网络不可达或返回非 2xx 时判定为失败，并返回耗时。
 */
export async function testConnection(settings: AiSettings): Promise<TestResult> {
  const started = performance.now();
  const base = settings.baseUrl.trim().replace(/\/+$/, "");

  if (!base) {
    return { ok: false, latencyMs: 0 };
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (settings.apiKey.trim()) {
    headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
  }

  const endpoint =
    settings.provider === "anthropic" ? `${base}/messages` : `${base}/chat/completions`;

  const body =
    settings.provider === "anthropic"
      ? {
          model: settings.model,
          max_tokens: 8,
          messages: [{ role: "user", content: "ping" }],
        }
      : {
          model: settings.model,
          max_tokens: 8,
          messages: [{ role: "user", content: "ping" }],
        };

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    return { ok: response.ok, latencyMs: Math.round(performance.now() - started) };
  } catch {
    return { ok: false, latencyMs: Math.round(performance.now() - started) };
  }
}
