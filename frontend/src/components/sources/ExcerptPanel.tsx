import { useMemo, useState } from "react";
import { Quote, Plus, Trash2, Check, X, Pencil, FileInput, Feather } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Excerpt, Source } from "@/data/sources";

type ChapterOption = { id: string; title: string };

type ExcerptPanelProps = {
  excerpts: Excerpt[];
  sources: Source[];
  activeSourceId: string | null;
  chapters: ChapterOption[];
  onAdd: (text: string, sourceId: string | null) => void;
  onUpdate: (id: string, text: string) => void;
  onRemove: (id: string) => void;
  onInsert: (text: string, chapterId: string) => void;
  onUseAsStyle: (text: string) => void;
};

export function ExcerptPanel({
  excerpts,
  sources,
  activeSourceId,
  chapters,
  onAdd,
  onUpdate,
  onRemove,
  onInsert,
  onUseAsStyle,
}: ExcerptPanelProps) {
  const { t, locale } = useI18n();
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [targetChapter, setTargetChapter] = useState<string>(chapters[0]?.id ?? "");

  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });

  const sourceName = useMemo(() => {
    const map = new Map(sources.map((s) => [s.id, s.name]));
    return (id: string | null) => (id ? map.get(id) ?? t("common.none") : t("sources.freeExcerpt"));
  }, [sources, t]);

  const visible = activeSourceId
    ? excerpts.filter((e) => e.sourceId === activeSourceId)
    : excerpts;

  const submitDraft = () => {
    if (!draft.trim()) return;
    onAdd(draft, activeSourceId);
    setDraft("");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border/60 p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <Quote className="h-3.5 w-3.5" />
            {t("sources.newExcerpt")}
          </h3>
        </div>
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t("sources.excerptPlaceholder")}
          className="min-h-[72px] resize-none text-sm leading-relaxed"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="truncate text-[11px] text-muted-foreground">
            {sourceName(activeSourceId)}
          </span>
          <Button size="sm" className="h-7 gap-1 text-xs" disabled={!draft.trim()} onClick={submitDraft}>
            <Plus className="h-3.5 w-3.5" />
            {t("common.add")}
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {t("sources.excerpts")}
        </span>
        {chapters.length > 0 && (
          <Select value={targetChapter} onValueChange={setTargetChapter}>
            <SelectTrigger className="h-7 w-36 text-xs">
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
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-2 p-3">
          {visible.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">{t("sources.excerptEmpty")}</p>
          ) : (
            visible.map((excerpt) => {
              const editing = editingId === excerpt.id;
              return (
                <article
                  key={excerpt.id}
                  className="card-paper rounded-xl border border-border/60 bg-surface/70 p-3"
                >
                  {editing ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        className="min-h-[64px] resize-none text-sm leading-relaxed"
                      />
                      <div className="flex justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 gap-1 text-xs"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="h-3.5 w-3.5" />
                          {t("common.cancel")}
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 gap-1 text-xs"
                          onClick={() => {
                            onUpdate(excerpt.id, editDraft);
                            setEditingId(null);
                          }}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {t("common.save")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="font-serif text-sm leading-relaxed text-ink">{excerpt.text}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                        <span className="truncate">{sourceName(excerpt.sourceId)}</span>
                        <span className="text-border">·</span>
                        <span>{dateFormat.format(new Date(excerpt.createdAt))}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 gap-1 text-xs"
                          disabled={!targetChapter}
                          onClick={() => onInsert(excerpt.text, targetChapter)}
                        >
                          <FileInput className="h-3.5 w-3.5" />
                          {t("sources.insertIntoText")}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 gap-1 text-xs"
                          onClick={() => onUseAsStyle(excerpt.text)}
                        >
                          <Feather className="h-3.5 w-3.5" />
                          {t("sources.useAsStyle")}
                        </Button>
                        <span className="ml-auto flex items-center gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className={cn("h-6 w-6 text-muted-foreground")}
                            aria-label={t("common.edit")}
                            onClick={() => {
                              setEditingId(excerpt.id);
                              setEditDraft(excerpt.text);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground"
                            aria-label={t("common.delete")}
                            onClick={() => onRemove(excerpt.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </span>
                      </div>
                    </>
                  )}
                </article>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
