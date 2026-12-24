import { useCallback, useEffect, useState } from "react";

export type Work = {
  id: string;
  title: string;
  genre: string;
  chapters: number;
  words: number;
  accent: string;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "paper.works.v1";

const ACCENTS = ["#B5473A", "#3F5B57", "#6B5B4A", "#4A4A46", "#8A6A3B", "#5A6B7A"];

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

const SEED: Work[] = [
  {
    id: "demo",
    title: "守灯人",
    genre: "文学小说",
    chapters: 24,
    words: 86420,
    accent: "#B5473A",
    createdAt: isoDaysAgo(120),
    updatedAt: isoDaysAgo(1),
  },
  {
    id: "w2",
    title: "青瓷记",
    genre: "历史传奇",
    chapters: 12,
    words: 41200,
    accent: "#3F5B57",
    createdAt: isoDaysAgo(64),
    updatedAt: isoDaysAgo(3),
  },
  {
    id: "w3",
    title: "长夜将尽",
    genre: "悬疑",
    chapters: 38,
    words: 132800,
    accent: "#6B5B4A",
    createdAt: isoDaysAgo(210),
    updatedAt: isoDaysAgo(9),
  },
  {
    id: "w4",
    title: "纸上雪",
    genre: "散文集",
    chapters: 7,
    words: 19800,
    accent: "#4A4A46",
    createdAt: isoDaysAgo(30),
    updatedAt: isoDaysAgo(14),
  },
];

function readWorks(): Work[] {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED;
    const parsed = JSON.parse(raw) as Work[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED;
    return parsed.filter((w) => w && typeof w.id === "string" && typeof w.title === "string");
  } catch {
    return SEED;
  }
}

function writeWorks(works: Work[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(works));
  } catch {
    /* 存储不可用时静默降级为内存态 */
  }
}

export function createWork(input: { title: string; genre?: string }): Work {
  const index = Math.floor(Math.random() * ACCENTS.length);
  return {
    id: `w-${Date.now().toString(36)}`,
    title: input.title.trim() || "未命名",
    genre: input.genre?.trim() || "文学小说",
    chapters: 0,
    words: 0,
    accent: ACCENTS[index],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function useWorks() {
  const [works, setWorks] = useState<Work[]>(readWorks);

  useEffect(() => {
    writeWorks(works);
  }, [works]);

  const addWork = useCallback((work: Work) => {
    setWorks((prev) => [work, ...prev]);
  }, []);

  const removeWork = useCallback((id: string) => {
    setWorks((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const renameWork = useCallback((id: string, title: string) => {
    setWorks((prev) =>
      prev.map((w) => (w.id === id ? { ...w, title, updatedAt: new Date().toISOString() } : w)),
    );
  }, []);

  return { works, addWork, removeWork, renameWork };
}

export function sortWorks(works: Work[], sort: "recent" | "title" | "created"): Work[] {
  const copy = [...works];
  if (sort === "title") {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  if (sort === "created") {
    return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  return copy.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}
