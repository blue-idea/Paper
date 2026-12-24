import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ChevronLeft,
  FolderInput,
  FileText,
  Globe,
  BookOpen,
  Quote,
  Sparkles,
} from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { SourceList } from "@/components/sources/SourceList";
import { ExcerptPanel } from "@/components/sources/ExcerptPanel";
import { SourceSearchPanel } from "@/components/sources/SourceSearchPanel";
import { useSourceStore } from "@/data/sources";
import { useManuscript } from "@/data/manuscript";
import { useWorks } from "@/data/works";

const KIND_ICON = { txt: FileText, epub: BookOpen, url: Globe } as const;

export default function Sources() {
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const { works } = useWorks();

  const activeWorkId = useMemo(() => {
    const fromQuery = searchParams.get("work");
    if (fromQuery && works.some((w) => w.id === fromQuery)) return fromQuery;
    return works[0]?.id ?? "demo";
  }, [searchParams, works]);

  const activeWork = works.find((w) => w.id === activeWorkId);

  const { store, addSource, removeSource, addExcerpt, updateExcerpt, removeExcerpt } =
    useSourceStore(activeWorkId);
  const { chapters, updateChapterContent } = useManuscript(activeWorkId);

  const [activeId, setActiveId] = useState<string | null>(store.sources[0]?.id ?? null);

  useEffect(() => {
    setActiveId(store.sources[0]?.id ?? null);
  }, [activeWorkId, store.sources]);

  const active = useMemo(
    () => store.sources.find((s) => s.id === activeId) ?? null,
    [store.sources, activeId],
  );

  const chapterOptions = useMemo(
    () => chapters.map((c) => ({ id: c.id, title: c.title })),
    [chapters],
  );

  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });

  const selectWork = (workId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("work", workId);
    setSearchParams(next, { replace: true });
  };

  const handleImport = (input: {
    kind: "txt" | "epub" | "url";
    name: string;
    origin: string;
    content: string;
  }) => {
    const id = addSource(input);
    setActiveId(id);
    toast({ title: t("sources.importSuccess", { name: input.name }) });
  };

  const handleInsert = (text: string, chapterId: string) => {
    const chapter = chapters.find((c) => c.id === chapterId);
    if (!chapter) return;
    const next = chapter.content ? `${chapter.content}\n\n${text}` : text;
    updateChapterContent(chapterId, next);
    toast({ title: t("sources.insertedToast", { chapter: chapter.title }) });
  };

  const handleUseAsStyle = (text: string) => {
    void addExcerpt(text, activeId);
    toast({ title: t("sources.styleToast") });
  };

  const handleSaveExcerpt = (text: string, sourceId: string | null) => {
    addExcerpt(text, sourceId);
    toast({ title: t("sources.search.savedToast") });
  };

  return (
    <div className="flex h-[calc(100vh-2.75rem)] flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm" className="h-7 gap-1 rounded-md px-2 text-xs">
            <Link to="/library">
              <ChevronLeft className="h-3.5 w-3.5" />
              {t("nav.backToLibrary")}
            </Link>
          </Button>
          <div>
            <h1 className="flex items-center gap-2 font-serif text-lg font-semibold text-ink">
              <FolderInput className="h-4 w-4 text-primary" />
              {t("sources.title")}
            </h1>
            <p className="text-xs text-muted-foreground">
              {activeWork
                ? t("sources.subtitleForWork", { title: activeWork.title })
                : t("sources.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            {t("sources.workLabel")}
          </span>
          <Select value={activeWorkId} onValueChange={selectWork}>
            <SelectTrigger className="h-8 w-48 text-xs" aria-label={t("sources.workLabel")}>
              <SelectValue placeholder={t("sources.workPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {works.map((work) => (
                <SelectItem key={work.id} value={work.id}>
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: work.accent }}
                    />
                    {work.title}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {activeWork && (
            <Button asChild variant="outline" size="sm" className="h-8 gap-1 text-xs">
              <Link to={`/studio/${activeWork.id}`}>{t("sources.openWork")}</Link>
            </Button>
          )}
          <span className="text-xs text-muted-foreground">
            {t("common.count", { count: store.sources.length })}
          </span>
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[280px_minmax(0,1fr)_360px]">
        <aside className="hidden min-h-0 flex-col border-r border-border/60 bg-card/30 lg:flex">
          <SourceList
            sources={store.sources}
            activeId={activeId}
            onSelect={setActiveId}
            onImport={handleImport}
            onRemove={(id) => {
              removeSource(id);
              if (activeId === id) setActiveId(null);
            }}
          />
        </aside>

        <section className="flex min-h-0 flex-col">
          {active ? (
            <>
              <div className="flex flex-wrap items-center gap-2 border-b border-border/60 px-5 py-2.5">
                {(() => {
                  const Icon = KIND_ICON[active.kind];
                  return <Icon className="h-4 w-4 text-primary" />;
                })()}
                <h2 className="font-serif text-sm font-medium text-ink">{active.name}</h2>
                <Badge variant="outline" className="h-5 px-1.5 text-[10px] font-normal">
                  {active.kind.toUpperCase()}
                </Badge>
                <span className="truncate text-[11px] text-muted-foreground">{active.origin}</span>
                <span className="ml-auto text-[11px] text-muted-foreground">
                  {dateFormat.format(new Date(active.importedAt))}
                </span>
              </div>
              <ScrollArea className="flex-1">
                <div className="mx-auto max-w-2xl px-6 py-6">
                  {active.content.split(/\n{2,}/).map((paragraph, index) => (
                    <p
                      key={index}
                      className="mb-4 font-serif text-[15px] leading-[1.9] text-ink/90"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </ScrollArea>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <FolderInput className="h-10 w-10 text-primary/40" />
              <p className="mt-4 text-sm text-muted-foreground">{t("sources.empty")}</p>
            </div>
          )}
        </section>

        <aside className="hidden min-h-0 flex-col border-l border-border/60 bg-card/30 lg:flex">
          <Tabs defaultValue="search" className="flex h-full min-h-0 flex-col">
            <div className="border-b border-border/60 px-3 py-2">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="search" className="gap-1.5 text-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t("sources.search.tab")}
                </TabsTrigger>
                <TabsTrigger value="excerpts" className="gap-1.5 text-xs">
                  <Quote className="h-3.5 w-3.5" />
                  {t("sources.excerpts")}
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="search" className="mt-0 min-h-0 flex-1">
              <SourceSearchPanel
                sources={store.sources}
                chapters={chapterOptions}
                onSaveExcerpt={handleSaveExcerpt}
                onInsert={handleInsert}
                onUseAsStyle={handleUseAsStyle}
              />
            </TabsContent>

            <TabsContent value="excerpts" className="mt-0 min-h-0 flex-1">
              <ExcerptPanel
                excerpts={store.excerpts}
                sources={store.sources}
                activeSourceId={activeId}
                chapters={chapterOptions}
                onAdd={(text, sourceId) => {
                  addExcerpt(text, sourceId);
                }}
                onUpdate={updateExcerpt}
                onRemove={removeExcerpt}
                onInsert={handleInsert}
                onUseAsStyle={handleUseAsStyle}
              />
            </TabsContent>
          </Tabs>
        </aside>
      </div>

      <div className="border-t border-border/60 p-3 lg:hidden">
        <SourceList
          sources={store.sources}
          activeId={activeId}
          onSelect={setActiveId}
          onImport={handleImport}
          onRemove={(id) => {
            removeSource(id);
            if (activeId === id) setActiveId(null);
          }}
        />
      </div>
    </div>
  );
}
