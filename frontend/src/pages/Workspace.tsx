import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft, PanelLeftOpen, PanelRightOpen, Sparkles } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { ChapterTree } from "@/components/workspace/ChapterTree";
import { EditorPane } from "@/components/workspace/EditorPane";
import { AiPanel, type AiMessage } from "@/components/workspace/AiPanel";
import { useManuscript } from "@/data/manuscript";
import { useWorks } from "@/data/works";

function uid(): string {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function Workspace() {
  const { t, locale } = useI18n();
  const { workId = "demo" } = useParams();
  const { works } = useWorks();
  const work = works.find((w) => w.id === workId);

  const {
    manuscript,
    chapters,
    totalWords,
    addVolume,
    addChapter,
    renameChapter,
    removeChapter,
    updateChapterContent,
  } = useManuscript(workId);

  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [outlineOpen, setOutlineOpen] = useState(true);
  const [aiOpen, setAiOpen] = useState(true);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectionText, setSelectionText] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!activeChapterId && chapters.length > 0) {
      setActiveChapterId(chapters[0].id);
    }
  }, [chapters, activeChapterId]);

  const activeChapter = useMemo(
    () => chapters.find((c) => c.id === activeChapterId) ?? null,
    [chapters, activeChapterId],
  );

  const handleContentChange = useCallback(
    (value: string) => {
      if (!activeChapterId) return;
      setSaving(true);
      updateChapterContent(activeChapterId, value);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setSaving(false);
        setSavedAt(
          new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date()),
        );
      }, 600);
    },
    [activeChapterId, updateChapterContent, locale],
  );

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const sendPrompt = useCallback(
    (prompt: string) => {
      setMessages((prev) => [...prev, { id: uid(), role: "user", text: prompt }]);
      setPending(true);
      window.setTimeout(() => {
        const excerpt = activeChapter?.content.trim().slice(0, 60) ?? "";
        const reply = t("workspace.aiDemoReply", {
          excerpt: excerpt || t("workspace.aiDemoNoExcerpt"),
        });
        setMessages((prev) => [...prev, { id: uid(), role: "assistant", text: reply }]);
        setPending(false);
      }, 900);
    },
    [activeChapter, t],
  );

  const insertIntoText = useCallback(
    (text: string) => {
      if (!activeChapter) return;
      const next = `${activeChapter.content}\n\n${text}`;
      handleContentChange(next);
    },
    [activeChapter, handleContentChange],
  );

  const replaceSelection = useCallback(
    (text: string) => {
      if (!activeChapter || !selectionText) return;
      const next = activeChapter.content.replace(selectionText, text);
      handleContentChange(next);
      setSelectionText(null);
    },
    [activeChapter, selectionText, handleContentChange],
  );

  const numberFormat = new Intl.NumberFormat(locale);

  return (
    <div className="flex h-[calc(100vh-2.75rem)] flex-col">
      <div className="flex items-center gap-2 border-b border-border/60 bg-background/70 px-3 py-1.5">
        <Button asChild variant="ghost" size="sm" className="h-7 gap-1 rounded-md px-2 text-xs">
          <Link to="/library">
            <ChevronLeft className="h-3.5 w-3.5" />
            {t("nav.backToLibrary")}
          </Link>
        </Button>
        <span className="text-border">·</span>
        <h1 className="truncate font-serif text-sm font-medium text-ink">
          {work?.title ?? t("workspace.title")}
        </h1>
        <span className="hidden text-[11px] text-muted-foreground sm:inline">
          {t("workspace.wordCount", { count: numberFormat.format(totalWords) })}
        </span>
        <div className="ml-auto flex items-center gap-1">
          {!outlineOpen && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-md"
              onClick={() => setOutlineOpen(true)}
              aria-label={t("workspace.toggleOutline")}
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
            </Button>
          )}
          {!aiOpen && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-md"
              onClick={() => setAiOpen(true)}
              aria-label={t("workspace.toggleAi")}
            >
              <PanelRightOpen className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button asChild variant="outline" size="sm" className="h-7 gap-1 rounded-md px-2 text-xs">
            <Link to={`/wizard?work=${workId}`}>
              <Sparkles className="h-3 w-3" />
              {t("nav.wizard")}
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {outlineOpen && (
          <ChapterTree
            manuscript={manuscript}
            activeChapterId={activeChapterId}
            onSelectChapter={setActiveChapterId}
            onAddVolume={addVolume}
            onAddChapter={addChapter}
            onRenameChapter={renameChapter}
            onRemoveChapter={removeChapter}
            onCollapse={() => setOutlineOpen(false)}
          />
        )}

        {activeChapter ? (
          <EditorPane
            title={activeChapter.title}
            content={activeChapter.content}
            onChange={handleContentChange}
            onRenameTitle={(title) => renameChapter(activeChapter.id, title)}
            outlineOpen={outlineOpen}
            aiOpen={aiOpen}
            onToggleOutline={() => setOutlineOpen((v) => !v)}
            onToggleAi={() => setAiOpen((v) => !v)}
            onAskAi={(text) => {
              setSelectionText(text);
              setAiOpen(true);
              sendPrompt(t("workspace.aiPrompt.askAbout", { text }));
            }}
            onQuote={(text) => setSelectionText(text)}
            savedAt={savedAt}
            saving={saving}
            workId={workId}
          />
        ) : (
          <section className="flex flex-1 flex-col items-center justify-center gap-3 bg-surface text-center">
            <p className="font-serif text-lg text-ink">{t("workspace.emptyChapter")}</p>
            <Button
              className="gap-1.5"
              onClick={() => {
                const first = manuscript.volumes[0];
                if (first) addChapter(first.id);
                else addVolume();
              }}
            >
              {t("workspace.newChapter")}
            </Button>
          </section>
        )}

        {aiOpen && (
          <AiPanel
            messages={messages}
            pending={pending}
            onSend={sendPrompt}
            onInsert={insertIntoText}
            onReplace={replaceSelection}
            onCollapse={() => setAiOpen(false)}
            selectionText={selectionText}
            configured
            workId={workId}
          />
        )}
      </div>
    </div>
  );
}
