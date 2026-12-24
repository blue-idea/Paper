import { useCallback, useEffect, useState } from "react";

export type CharacterRole = "protagonist" | "antagonist" | "mentor" | "supporting";

export type Character = {
  id: string;
  name: string;
  role: CharacterRole;
  age: string;
  traits: string;
  goal: string;
  conflict: string;
  arc: string;
  notes: string;
  chapterIds: string[];
};

export type WorldSetting = {
  id: string;
  title: string;
  place: string;
  rules: string;
  notes: string;
};

export type TimelineEvent = {
  id: string;
  title: string;
  when: string;
  place: string;
  impact: string;
  chapterId: string | null;
};

export type CharacterStore = {
  characters: Character[];
  settings: WorldSetting[];
  events: TimelineEvent[];
};

const STORAGE_PREFIX = "paper.characters.v1.";

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function seed(): CharacterStore {
  return {
    characters: [
      {
        id: uid("char"),
        name: "沈砚",
        role: "protagonist",
        age: "三十四",
        traits: "沉默、固执、手上有旧烫伤",
        goal: "让城里每一盏灯都重新亮起来",
        conflict: "他记得的往事与官方记载互相矛盾",
        arc: "从守灯到敢于熄灭最后一盏灯",
        notes: "习惯在说话前先擦一遍铜罩。",
        chapterIds: [],
      },
      {
        id: uid("char"),
        name: "阿蘅",
        role: "supporting",
        age: "十九",
        traits: "好奇、嘴快、会修齿轮",
        goal: "找到失踪的哥哥",
        conflict: "她信任的人正是毁掉钟楼的人",
        arc: "从追随者成长为独立的匠人",
        notes: "随身带一把小锉刀。",
        chapterIds: [],
      },
      {
        id: uid("char"),
        name: "钟监",
        role: "antagonist",
        age: "不详",
        traits: "温和、精确、从不提高声音",
        goal: "维持城市的秩序，哪怕以遗忘为代价",
        conflict: "他真心相信自己在保护所有人",
        arc: "从秩序的化身到被自己的规则吞没",
        notes: "只在整点出现。",
        chapterIds: [],
      },
    ],
    settings: [
      {
        id: uid("set"),
        title: "灯与记忆",
        place: "临港城",
        rules: "每盏街灯封存一段市民的记忆，灯灭则记忆消散。",
        notes: "守灯人世代相传，不得私自点灯。",
      },
      {
        id: uid("set"),
        title: "钟楼",
        place: "城心广场",
        rules: "钟楼的齿轮由全城灯火驱动，停摆即全城入夜。",
        notes: "齿轮间藏有一间没有门的房间。",
      },
    ],
    events: [
      {
        id: uid("evt"),
        title: "第一次熄灯",
        when: "第一幕 · 雨夜",
        place: "西巷",
        impact: "沈砚发现灯芯里的记忆碎片",
        chapterId: null,
      },
      {
        id: uid("evt"),
        title: "钟楼停摆",
        when: "第二幕 · 冬至",
        place: "城心广场",
        impact: "全城陷入长夜，秩序开始崩解",
        chapterId: null,
      },
    ],
  };
}

function readStore(workId: string): CharacterStore {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + workId);
    if (!raw) return seed();
    const parsed = JSON.parse(raw) as CharacterStore;
    if (!parsed || !Array.isArray(parsed.characters)) return seed();
    return {
      characters: parsed.characters,
      settings: Array.isArray(parsed.settings) ? parsed.settings : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
    };
  } catch {
    return seed();
  }
}

export function useCharacterStore(workId: string) {
  const [store, setStore] = useState<CharacterStore>(() => readStore(workId));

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

  const addCharacter = useCallback(() => {
    const next: Character = {
      id: uid("char"),
      name: "",
      role: "supporting",
      age: "",
      traits: "",
      goal: "",
      conflict: "",
      arc: "",
      notes: "",
      chapterIds: [],
    };
    setStore((prev) => ({ ...prev, characters: [...prev.characters, next] }));
    return next.id;
  }, []);

  const updateCharacter = useCallback((id: string, patch: Partial<Character>) => {
    setStore((prev) => ({
      ...prev,
      characters: prev.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const removeCharacter = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      characters: prev.characters.filter((c) => c.id !== id),
    }));
  }, []);

  const addSetting = useCallback(() => {
    const next: WorldSetting = { id: uid("set"), title: "", place: "", rules: "", notes: "" };
    setStore((prev) => ({ ...prev, settings: [...prev.settings, next] }));
    return next.id;
  }, []);

  const updateSetting = useCallback((id: string, patch: Partial<WorldSetting>) => {
    setStore((prev) => ({
      ...prev,
      settings: prev.settings.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const removeSetting = useCallback((id: string) => {
    setStore((prev) => ({ ...prev, settings: prev.settings.filter((s) => s.id !== id) }));
  }, []);

  const addEvent = useCallback(() => {
    const next: TimelineEvent = {
      id: uid("evt"),
      title: "",
      when: "",
      place: "",
      impact: "",
      chapterId: null,
    };
    setStore((prev) => ({ ...prev, events: [...prev.events, next] }));
    return next.id;
  }, []);

  const updateEvent = useCallback((id: string, patch: Partial<TimelineEvent>) => {
    setStore((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const removeEvent = useCallback((id: string) => {
    setStore((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
  }, []);

  return {
    store,
    addCharacter,
    updateCharacter,
    removeCharacter,
    addSetting,
    updateSetting,
    removeSetting,
    addEvent,
    updateEvent,
    removeEvent,
  };
}
