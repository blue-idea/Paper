import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Sparkles,
  Loader2,
  Quote,
  Feather,
  CornerDownLeft,
  X,
  FolderInput,
  Plus,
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
import { useSourceStore } from "@/data/sources";
import { highlightSegments, searchSources, type SearchHit } from "@/data/sourceSearch";

type Props = {
  workId: string;
  onInsert: (text: string) => void;
  onUseAsStyle: (text: string) => void;
};

const SUGGESTION_KEYS = [
  "sources.search.suggest.1",
  "sources.search.suggest.2",
  "sources.search.suggest.3",
] as const;

export function ReferencesPanel({ workId, onInsert, onUseAsStyle }: Props) {
  const { t, locale } = useI18n();
  const { store, addExcerpt } = useSourceStore(workId);

  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [scope, setScope] = useState<string>("all");
  const [pending, setPending] = useState(false);
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const numberFormat = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const scopedSources = useMemo(
    () => (scope === "all" ? store.sources : store.sources.filter((s) => s.id === scope)),
    [store.sources, scope],
  );

  const runSearch = (raw: string) => {
    const value = raw.trim();
    if (!value) return;
    setQuery(value);
    setSubmitted(value);
    setPending(true);
    setHits(null);

    window.setTimeout(() => {
      setHits(searchSources(scopedSources, value, { perSource: 3 }));
      setPending(false);
    }, 420);
  };

  const reset = () => {
    setQuery("");
    setSubmitted("");
    setHits(null);
    setPending(false);
  };

  const saveExcerpt = (hit: SearchHit) => {
    addExcerpt(hit.text, hit.sourceId);
    setSavedId(hit.id);
    window.setTimeout(() => setSavedId((prev) => (prev === hit.id ? null : prev)), 1400);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-border/60 p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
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
                {t("sources.search.scopeAll", { count: store.sources.length })}
              </SelectItem>
              {store.sources.map((source) => (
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

      <ScrollArea className="flex-1">
        <div className="space-y-2 p-3">
          {store.sources.length === 0 && (
            <div className="rounded-xl border border-dashed border-border/70 px-3 py-6 text-center">
              <FolderInput className="mx-auto h-6 w-6 text-primary/40" />
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {t("sources.empty")}
              </p>
              <Button asChild variant="outline" size="sm" className="mt-3 h-7 gap-1 text-xs">
                <Link to={`/materials?work=${workId}`}>
                  <Plus className="h-3.5 w-3.5" />
                  {t("sources.import")}
                </Link>
              </Button>
            </div>
          )}

          {pending && (
            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-surface-raised px-3 py-3 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
              {t("sources.search.running")}
            </div>
          )}

          {!pending && hits === null && store.sources.length > 0 && (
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
                    {t("sources.search.score", {
                      score: numberFormat.format(Math.round(hit.score)),
                    })}
                  </span>
                </div>

                <p className="font-serif text-[13px] leading-relaxed text-ink">
                  {highlightSegments(hit.text, hit.matchedTerms).map((segment, index) =>
                    segment.match ? (
                      <mark key={index} className="rounded-sm bg-primary/15 px-0.5 text-primary">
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
                    className="h-6 gap-1 rounded-md px-2 text-[11px]"
                    onClick={() => onInsert(hit.text)}
                  >
                    <CornerDownLeft className="h-3 w-3" />
                    {t("sources.insertIntoText")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 gap-1 rounded-md px-2 text-[11px]"
                    onClick={() => saveExcerpt(hit)}
                  >
                    <Quote className="h-3 w-3" />
                    {savedId === hit.id ? t("common.saved") : t("sources.search.saveExcerpt")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 gap-1 rounded-md px-2 text-[11px]"
                    onClick={() => onUseAsStyle(hit.text)}
                  >
                    <Feather className="h-3 w-3" />
                    {t("sources.useAsStyle")}
                  </Button>
                </div>
              </article>
            ))}
        </div>
      </ScrollArea>
    </div>
  );
}
