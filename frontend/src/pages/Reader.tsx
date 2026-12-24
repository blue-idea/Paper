import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, MessageSquarePlus } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { ReaderToolbar } from "@/components/reader/ReaderToolbar";
import { AnnotationPopover, type Annotation } from "@/components/reader/AnnotationPopover";
import { useManuscript } from "@/data/manuscript";
import { useWorks } from "@/data/works";
import { cn } from "@/lib/utils";

const NOTES_KEY = "paper.reader.notes.v1";

function readNotes(): Annotation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Annotation[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function splitParagraphs(content: string): string[] {
  return content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default function Reader() {
  const { t } = useI18n();
  const { works } = useWorks();
  const work = works[0];
  const { chapters } = useManuscript(work?.id ?? "demo");

  const [page, setPage] = useState(1);
  const [fontSize, setFontSize] = useState(18);
  const [toolbarVisible, setToolbarVisible] = useState(true);
  const [notes, setNotes] = useState<Annotation[]>(readNotes);
  const [noteOpen, setNoteOpen] = useState(false);
  const hideTimer = useRef<number | null>(null);

  const pages = useMemo(() => {
    const filled = chapters.filter((c) => c.content.trim().length > 0);
    const source = filled.length > 0 ? filled : chapters;
    return source.map((c) => ({
      id: c.id,
      title: c.title,
      paragraphs: splitParagraphs(c.content),
    }));
  }, [chapters]);

  const total = Math.max(pages.length, 1);
  const current = pages[Math.min(page, total) - 1];

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      /* 存储不可用时保持内存态 */
    }
  }, [notes]);

  const revealToolbar = useCallback(() => {
    setToolbarVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setToolbarVisible(false), 3200);
  }, []);

  useEffect(() => {
    revealToolbar();
    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [revealToolbar]);

  const goPrev = useCallback(() => setPage((p) => Math.max(1, p - 1)), []);
  const goNext = useCallback(() => setPage((p) => Math.min(total, p + 1)), [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext]);

  const addNote = (text: string) => {
    setNotes((prev) => [
      ...prev,
      { id: `n-${Date.now().toString(36)}`, page, text, createdAt: new Date().toISOString() },
    ]);
  };

  const removeNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const pageNoteCount = notes.filter((n) => n.page === page).length;

  return (
    <div
      className="paper-grain relative min-h-[calc(100vh-2.75rem)] bg-background"
      onMouseMove={revealToolbar}
    >
      <ReaderToolbar
        title={work?.title ?? t("reading.title")}
        current={Math.min(page, total)}
        total={total}
        fontSize={fontSize}
        onPrev={goPrev}
        onNext={goNext}
        onFontSize={setFontSize}
        onAddNote={() => setNoteOpen(true)}
        noteCount={pageNoteCount}
        visible={toolbarVisible}
      />

      <div className="mx-auto flex min-h-[calc(100vh-2.75rem)] max-w-3xl flex-col px-6 pb-24 pt-32 sm:px-10">
        <article key={current?.id ?? "empty"} className="animate-fade-in flex-1">
          <header className="mb-10 text-center">
            <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
              {work?.title ?? t("reading.title")}
            </p>
            <h1 className="mt-3 font-serif text-2xl text-ink sm:text-3xl">{current?.title}</h1>
            <div className="mx-auto mt-5 h-px w-16 bg-primary/40" />
          </header>

          {current && current.paragraphs.length > 0 ? (
            <div
              className="prose-paper mx-auto"
              style={{ fontSize: `${fontSize}px`, lineHeight: 1.95 }}
            >
              {current.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-muted-foreground">{t("workspace.emptyChapter")}</p>
          )}

          {page >= total && (
            <p className="mt-16 text-center font-serif text-sm tracking-[0.3em] text-muted-foreground">
              {t("reading.end")}
            </p>
          )}
        </article>

        <div className="mt-12 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 rounded-full text-xs"
            onClick={goPrev}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            {t("reading.previous")}
          </Button>

          <AnnotationPopover
            page={page}
            annotations={notes}
            onAdd={addNote}
            onRemove={removeNote}
            open={noteOpen}
            onOpenChange={setNoteOpen}
          >
            <Button variant="outline" size="sm" className="gap-1.5 rounded-full text-xs">
              <MessageSquarePlus className="h-3.5 w-3.5" />
              {t("reading.addNote")}
              {pageNoteCount > 0 && (
                <span className="rounded-full bg-primary/15 px-1.5 text-[10px] font-medium text-primary">
                  {pageNoteCount}
                </span>
              )}
            </Button>
          </AnnotationPopover>

          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 rounded-full text-xs"
            onClick={goNext}
            disabled={page >= total}
          >
            {t("reading.next")}
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="mt-8 flex items-center justify-center gap-1.5">
          {pages.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPage(i + 1)}
              aria-label={t("reading.page", { current: i + 1, total })}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i + 1 === page ? "w-6 bg-primary" : "w-1.5 bg-border hover:bg-muted-foreground/50",
              )}
            />
          ))}
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/library"
            className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
          >
            {t("reading.exit")}
          </Link>
        </div>
      </div>
    </div>
  );
}
