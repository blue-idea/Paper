import { useMemo, useState } from "react";
import {
  Search,
  Sparkles,
  Loader2,
  FileInput,
  Quote,
  Feather,
  CornerDownLeft,
  X,
} from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Source } from "@/data/sources";
import { highlightSegments, searchSources, type SearchHit } from "@/data/sourceSearch";

type ChapterOption = { id: string; title: string };

type SourceSearchPanelProps = {
  sources: Source[];
  chapters: ChapterOption[];
  onSaveExcerpt: (text: string, sourceId: string | null) => void;
  onInsert: (text: string, chapterId: string) => void;
  onUseAsStyle: (text: string) => void;
};

const SUGGESTION_KEYS = [
  "sources.search.suggest.1",
  "sources.search.suggest.2",
  "sources.search.suggest.3",
] as const;

export function SourceSearchPanel({
  sources,
  chapters,
  onSaveExcerpt,
  onInsert,
  onUseAsStyle,
}: SourceSearchPanelProps) {
  const { t, locale } = useI18n();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [scope, setScope] = useState<string>("all");
  const [targetChapter, setTargetChapter] = useState<string>(chapters[0]?.id ?? "");
  const [pending, setPending] = useState(false);
  const [hits, setHits] = useState<SearchHit[] | null>(null);

  const numberFormat = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const scopedSources = useMemo(
    () => (scope === "all" ? sources : sources.filter((s) => s.id === scope)),
    [sources, scope],
  );

  const runSearch = (raw: string) => {
    const value = raw.trim();
    if (!value) return;
    setQuery(value);
    setSubmitted(value);
    setPending(true);
    setHits(null);

    window.setTimeout(() => {
      const results = searchSources(scopedSources, value, { perSource: 3 });
      setHits(results);
      setPending(false);
    }, 420);
  };

  const reset = () => {
    setQuery("");
    setSubmitted("");
    setHits(null);
    setPending(false);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border/60 p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            {t("sources.search.title")}
          </h3>
          {(submitted || hits) && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground"
              aria-label={t("sources.search.clear")}
              onClick={reset}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") runSearch(query);
            }}
            placeholder={t("sources.search.placeholder")}
            className="h-8 pl-8 pr-8 text-xs"
          />
          {query && (
            <button
              type="button"
              aria-label={t("sources.search.clear")}
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-2 flex items-center gap-2">
          <Select value={scope} onValueChange={setScope}>
            <SelectTrigger className="h-7 flex-1 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">
                {t("sources.search.scopeAll", { count: sources.length })}
              </SelectItem>
              {sources.map((source) => (
                <SelectItem key={source.id} value={source.id} className="text-xs">
                  {source.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="sm"
            className="h-7 shrink-0 gap-1 text-xs"
            disabled={pending || !query.trim() || scopedSources.length === 0}
            onClick={() => runSearch(query)}
          >
            {pending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {pending ? t("sources.search.running") : t("sources.search.run")}
          </Button>
        </div>

        {!submitted && (
          <div className="mt-2 flex flex-wrap gap-1">
            {SUGGESTION_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => runSearch(t(key))}
                className="rounded-full border border-border/60 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                {t(key)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {t("sources.search.results")}
        </span>
        {hits && (
          <span className="text-[11px] text-muted-foreground">
            {t("sources.search.hitCount", { count: numberFormat.format(hits.length) })}
          </span>
        )}
      </div>

      {chapters.length > 0 && (
        <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2">
          <span className="shrink-0 text-[11px] text-muted-foreground">
            {t("sources.search.target")}
          </span>
          <Select value={targetChapter} onValueChange={setTargetChapter}>
            <SelectTrigger className="h-7 flex-1 text-xs">
              <SelectValue placeholder={t("common.chapters", { count: chapters.length })} />
            </SelectTrigger>
            <SelectContent>
              {chapters.map((chapter) => (
                <SelectItem key={chapter.id} value={chapter.id} className="text-xs">
                  {chapter.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <ScrollArea className="flex-1">
        <div className="space-y-2 p-3">
          {pending && (
            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-surface-raised px-3 py-3 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
              {t("sources.search.running")}
            </div>
          )}

          {!pending && hits === null && (
            <p className="py-8 text-center text-xs leading-relaxed text-muted-foreground">
              {t("sources.search.hint")}
            </p>
          )}

          {!pending && hits !== null && hits.length === 0 && (
            <p className="py-8 text-center text-xs leading-relaxed text-muted-foreground">
              {t("sources.search.noResults", { query: submitted })}
            </p>
          )}

          {!pending &&
            hits?.map((hit) => (
              <article
                key={hit.id}
                className="card-paper rounded-xl border border-border/60 bg-surface/70 p-3"
              >
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Badge variant="outline" className="h-4 px-1 text-[10px] font-normal">
                    {hit.sourceKind.toUpperCase()}
                  </Badge>
                  <span className="truncate font-medium text-ink-soft">{hit.sourceName}</span>
                  <span className="ml-auto shrink-0 tabular-nums">
                    {t("sources.search.score", { score: numberFormat.format(Math.round(hit.score)) })}
                  </span>
                </div>

                <p className="font-serif text-sm leading-relaxed text-ink">
                  {highlightSegments(hit.text, hit.matchedTerms).map((segment, index) =>
                    segment.match ? (
                      <mark
                        key={index}
                        className="rounded-sm bg-primary/15 px-0.5 text-primary"
                      >
                        {segment.text}
                      </mark>
                    ) : (
                      <span key={index}>{segment.text}</span>
                    ),
                  )}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    disabled={!targetChapter}
                    onClick={() => onInsert(hit.text, targetChapter)}
                  >
                    <FileInput className="h-3.5 w-3.5" />
                    {t("sources.insertIntoText")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    onClick={() => onSaveExcerpt(hit.text, hit.sourceId)}
                  >
                    <Quote className="h-3.5 w-3.5" />
                    {t("sources.search.saveExcerpt")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    onClick={() => onUseAsStyle(hit.text)}
                  >
                    <Feather className="h-3.5 w-3.5" />
                    {t("sources.useAsStyle")}
                  </Button>
                  <CornerDownLeft className="ml-auto h-3 w-3 text-border" />
                </div>
              </article>
            ))}
        </div>
      </ScrollArea>
    </div>
  );
}
