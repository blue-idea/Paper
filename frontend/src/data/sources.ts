import { useCallback, useEffect, useState } from "react";

export type SourceKind = "txt" | "epub" | "url";

export type Source = {
  id: string;
  kind: SourceKind;
  name: string;
  origin: string;
  content: string;
  importedAt: string;
};

export type Excerpt = {
  id: string;
  sourceId: string | null;
  text: string;
  createdAt: string;
};

export type SourceStore = {
  sources: Source[];
  excerpts: Excerpt[];
};

const STORAGE_PREFIX = "paper.sources.v1.";

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function seed(): SourceStore {
  const now = new Date().toISOString();
  const first: Source = {
    id: uid("src"),
    kind: "txt",
    name: "《城与灯》读书笔记.txt",
    origin: "本地文件",
    content:
      "灯是城市写给夜的信。\n\n写信的人从不署名，收信的人也从不回信。可每到黄昏，总有人准时把信点亮，像完成一个无人要求的仪式。\n\n守灯人记得每一盏灯的位置，却记不清自己是从哪一年开始做这件事的。",
    importedAt: now,
  };
  const second: Source = {
    id: uid("src"),
    kind: "url",
    name: "论记忆的物质性",
    origin: "https://example.com/memory-and-matter",
    content:
      "记忆并非储存在头脑中的档案，它更像是一种持续被重写的场所。每一次回想，都是对原初经验的轻微篡改。\n\n因此，任何试图完整保存过去的努力，本质上都是一种创造。",
    importedAt: now,
  };
  return {
    sources: [first, second],
    excerpts: [
      {
        id: uid("exc"),
        sourceId: first.id,
        text: "灯是城市写给夜的信。写信的人从不署名，收信的人也从不回信。",
        createdAt: now,
      },
      {
        id: uid("exc"),
        sourceId: second.id,
        text: "任何试图完整保存过去的努力，本质上都是一种创造。",
        createdAt: now,
      },
    ],
  };
}

function readStore(workId: string): SourceStore {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + workId);
    if (!raw) return seed();
    const parsed = JSON.parse(raw) as SourceStore;
    if (!parsed || !Array.isArray(parsed.sources)) return seed();
    return {
      sources: parsed.sources,
      excerpts: Array.isArray(parsed.excerpts) ? parsed.excerpts : [],
    };
  } catch {
    return seed();
  }
}

export function useSourceStore(workId: string) {
  const [store, setStore] = useState<SourceStore>(() => readStore(workId));

  useEffect(() => {
    setStore(readStore(workId));
  }, [workId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_PREFIX + workId, JSON.stringify(store));
    } catch {
      /* 存储不可用时保持内存态 */
    }
  }, [workId, store]);

  const addSource = useCallback((input: Omit<Source, "id" | "importedAt">) => {
    const next: Source = {
      ...input,
      id: uid("src"),
      importedAt: new Date().toISOString(),
    };
    setStore((prev) => ({ ...prev, sources: [next, ...prev.sources] }));
    return next.id;
  }, []);

  const removeSource = useCallback((id: string) => {
    setStore((prev) => ({
      sources: prev.sources.filter((s) => s.id !== id),
      excerpts: prev.excerpts.filter((e) => e.sourceId !== id),
    }));
  }, []);

  const addExcerpt = useCallback((text: string, sourceId: string | null) => {
    const trimmed = text.trim();
    if (!trimmed) return null;
    const next: Excerpt = {
      id: uid("exc"),
      sourceId,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    setStore((prev) => ({ ...prev, excerpts: [next, ...prev.excerpts] }));
    return next.id;
  }, []);

  const updateExcerpt = useCallback((id: string, text: string) => {
    setStore((prev) => ({
      ...prev,
      excerpts: prev.excerpts.map((e) => (e.id === id ? { ...e, text } : e)),
    }));
  }, []);

  const removeExcerpt = useCallback((id: string) => {
    setStore((prev) => ({ ...prev, excerpts: prev.excerpts.filter((e) => e.id !== id) }));
  }, []);

  return { store, addSource, removeSource, addExcerpt, updateExcerpt, removeExcerpt };
}
