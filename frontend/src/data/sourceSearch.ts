import type { Source } from "@/data/sources";

export type SearchHit = {
  id: string;
  sourceId: string;
  sourceName: string;
  sourceKind: Source["kind"];
  text: string;
  score: number;
  matchedTerms: string[];
};

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are",
  "was", "were", "be", "been", "it", "this", "that", "as", "at", "by", "from",
  "de", "la", "el", "los", "las", "un", "una", "y", "o", "en", "con", "por", "para",
  "的", "了", "是", "在", "和", "与", "或", "我", "你", "他", "她", "它", "们",
  "这", "那", "有", "也", "就", "都", "而", "及", "把", "被", "对", "从", "到",
]);

/** 将查询拆成检索词：中文按字/双字切分，拉丁按单词切分。 */
export function tokenize(query: string): string[] {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return [];

  const terms = new Set<string>();

  const latin = normalized.match(/[a-z0-9\u00c0-\u024f]+/g) ?? [];
  latin.forEach((word) => {
    if (word.length > 1 && !STOP_WORDS.has(word)) terms.add(word);
  });

  const cjkRuns = normalized.match(/[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff]+/g) ?? [];
  cjkRuns.forEach((run) => {
    if (run.length === 1) {
      terms.add(run);
      return;
    }
    for (let i = 0; i < run.length - 1; i += 1) {
      const bigram = run.slice(i, i + 2);
      if (!STOP_WORDS.has(bigram)) terms.add(bigram);
    }
  });

  return Array.from(terms);
}

function splitPassages(content: string): string[] {
  return content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

/**
 * 在全部资料中检索与查询相关的段落。
 * 打分规则：命中词数 × 3 + 词频 + 段落长度归一化，取每份资料中得分最高的若干段。
 */
export function searchSources(
  sources: Source[],
  query: string,
  options: { perSource?: number; minScore?: number } = {},
): SearchHit[] {
  const { perSource = 3, minScore = 1 } = options;
  const terms = tokenize(query);
  if (terms.length === 0) return [];

  const hits: SearchHit[] = [];

  sources.forEach((source) => {
    const passages = splitPassages(source.content);
    const scored = passages
      .map((text, index) => {
        const lower = text.toLowerCase();
        const matchedTerms: string[] = [];
        let frequency = 0;

        terms.forEach((term) => {
          const occurrences = countOccurrences(lower, term);
          if (occurrences > 0) {
            matchedTerms.push(term);
            frequency += occurrences;
          }
        });

        if (matchedTerms.length === 0) return null;

        const coverage = matchedTerms.length / terms.length;
        const lengthFactor = Math.min(1, 120 / Math.max(text.length, 1));
        const score = matchedTerms.length * 3 + frequency + coverage * 2 + lengthFactor;

        return {
          id: `${source.id}-p${index}`,
          sourceId: source.id,
          sourceName: source.name,
          sourceKind: source.kind,
          text,
          score,
          matchedTerms,
        } satisfies SearchHit;
      })
      .filter((hit): hit is SearchHit => hit !== null && hit.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, perSource);

    hits.push(...scored);
  });

  return hits.sort((a, b) => b.score - a.score);
}

/** 将命中词包裹为可高亮的分段，供渲染使用。 */
export function highlightSegments(
  text: string,
  terms: string[],
): { text: string; match: boolean }[] {
  if (terms.length === 0) return [{ text, match: false }];

  const escaped = terms
    .filter(Boolean)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length);

  if (escaped.length === 0) return [{ text, match: false }];

  const pattern = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(pattern);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      match: terms.some((term) => term.toLowerCase() === part.toLowerCase()),
    }));
}
