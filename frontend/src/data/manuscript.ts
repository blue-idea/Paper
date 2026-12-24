import { useCallback, useEffect, useMemo, useState } from "react";

export type Chapter = {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
};

export type Volume = {
  id: string;
  title: string;
  chapters: Chapter[];
};

export type Manuscript = {
  workId: string;
  volumes: Volume[];
};

const STORAGE_PREFIX = "paper.manuscript.v1.";

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const DEMO_BODY = `灯芯第三次熄灭的时候，守灯人终于停下了脚步。

他蹲下身，把铜罩轻轻掀开。风从巷口灌进来，火苗像一只受惊的鸟，扑了两下，缩成一点暗红。他伸手护住，掌心被烫得发麻，却没有松开。

“又是你。”他低声说。

没有人回答。这条街在夜里总是很安静，安静得能听见远处钟楼的齿轮咬合。守灯人从怀里摸出火镰，一下，两下，火星落在灯芯上，亮起来，又暗下去。

他忽然想起师父说过的话：灯不是点给活人看的，是点给那些还记得路的人。

于是他重新站起来，把灯举高了些。`;

function seedManuscript(workId: string): Manuscript {
  return {
    workId,
    volumes: [
      {
        id: uid("vol"),
        title: "第一卷 · 灯下",
        chapters: [
          {
            id: uid("ch"),
            title: "第一章 熄灯的人",
            content: DEMO_BODY,
            updatedAt: new Date().toISOString(),
          },
          {
            id: uid("ch"),
            title: "第二章 铜罩与火镰",
            content: "他把铜罩擦得发亮，像擦一面镜子。\n\n镜子里没有他的脸，只有一盏灯。",
            updatedAt: new Date().toISOString(),
          },
          {
            id: uid("ch"),
            title: "第三章 钟楼的齿轮",
            content: "",
            updatedAt: new Date().toISOString(),
          },
        ],
      },
      {
        id: uid("vol"),
        title: "第二卷 · 长夜",
        chapters: [
          {
            id: uid("ch"),
            title: "第四章 无灯之城",
            content: "",
            updatedAt: new Date().toISOString(),
          },
        ],
      },
    ],
  };
}

function readManuscript(workId: string): Manuscript {
  if (typeof window === "undefined") return seedManuscript(workId);
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + workId);
    if (!raw) return seedManuscript(workId);
    const parsed = JSON.parse(raw) as Manuscript;
    if (!parsed || !Array.isArray(parsed.volumes)) return seedManuscript(workId);
    return parsed;
  } catch {
    return seedManuscript(workId);
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const cjk = trimmed.match(/[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff]/g)?.length ?? 0;
  const latin = trimmed
    .replace(/[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return cjk + latin;
}

export function useManuscript(workId: string) {
  const [manuscript, setManuscript] = useState<Manuscript>(() => readManuscript(workId));

  useEffect(() => {
    setManuscript(readManuscript(workId));
  }, [workId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_PREFIX + workId, JSON.stringify(manuscript));
    } catch {
      /* 存储不可用时保持内存态 */
    }
  }, [workId, manuscript]);

  const addVolume = useCallback(() => {
    setManuscript((prev) => ({
      ...prev,
      volumes: [
        ...prev.volumes,
        {
          id: uid("vol"),
          title: `第${prev.volumes.length + 1}卷 · 未命名`,
          chapters: [],
        },
      ],
    }));
  }, []);

  const renameVolume = useCallback((volumeId: string, title: string) => {
    setManuscript((prev) => ({
      ...prev,
      volumes: prev.volumes.map((v) => (v.id === volumeId ? { ...v, title } : v)),
    }));
  }, []);

  const removeVolume = useCallback((volumeId: string) => {
    setManuscript((prev) => ({
      ...prev,
      volumes: prev.volumes.filter((v) => v.id !== volumeId),
    }));
  }, []);

  const addChapter = useCallback((volumeId: string) => {
    setManuscript((prev) => ({
      ...prev,
      volumes: prev.volumes.map((v) =>
        v.id === volumeId
          ? {
              ...v,
              chapters: [
                ...v.chapters,
                {
                  id: uid("ch"),
                  title: `第${v.chapters.length + 1}章 未命名`,
                  content: "",
                  updatedAt: new Date().toISOString(),
                },
              ],
            }
          : v,
      ),
    }));
  }, []);

  const renameChapter = useCallback((chapterId: string, title: string) => {
    setManuscript((prev) => ({
      ...prev,
      volumes: prev.volumes.map((v) => ({
        ...v,
        chapters: v.chapters.map((c) =>
          c.id === chapterId ? { ...c, title, updatedAt: new Date().toISOString() } : c,
        ),
      })),
    }));
  }, []);

  const removeChapter = useCallback((chapterId: string) => {
    setManuscript((prev) => ({
      ...prev,
      volumes: prev.volumes.map((v) => ({
        ...v,
        chapters: v.chapters.filter((c) => c.id !== chapterId),
      })),
    }));
  }, []);

  const updateChapterContent = useCallback((chapterId: string, content: string) => {
    setManuscript((prev) => ({
      ...prev,
      volumes: prev.volumes.map((v) => ({
        ...v,
        chapters: v.chapters.map((c) =>
          c.id === chapterId ? { ...c, content, updatedAt: new Date().toISOString() } : c,
        ),
      })),
    }));
  }, []);

  const chapters = useMemo(
    () => manuscript.volumes.flatMap((v) => v.chapters.map((c) => ({ ...c, volumeId: v.id }))),
    [manuscript],
  );

  const totalWords = useMemo(
    () => chapters.reduce((sum, c) => sum + countWords(c.content), 0),
    [chapters],
  );

  return {
    manuscript,
    chapters,
    totalWords,
    addVolume,
    renameVolume,
    removeVolume,
    addChapter,
    renameChapter,
    removeChapter,
    updateChapterContent,
  };
}
