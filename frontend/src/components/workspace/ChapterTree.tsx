import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  Plus,
  MoreHorizontal,
  Trash2,
  Pencil,
  BookText,
  PanelLeftClose,
} from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Manuscript } from "@/data/manuscript";

type Props = {
  manuscript: Manuscript;
  activeChapterId: string | null;
  onSelectChapter: (id: string) => void;
  onAddVolume: () => void;
  onAddChapter: (volumeId: string) => void;
  onRenameChapter: (id: string, title: string) => void;
  onRemoveChapter: (id: string) => void;
  onCollapse: () => void;
};

export function ChapterTree({
  manuscript,
  activeChapterId,
  onSelectChapter,
  onAddVolume,
  onAddChapter,
  onRenameChapter,
  onRemoveChapter,
  onCollapse,
}: Props) {
  const { t } = useI18n();
  const [openVolumes, setOpenVolumes] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(manuscript.volumes.map((v) => [v.id, true])),
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const toggleVolume = (id: string) =>
    setOpenVolumes((prev) => ({ ...prev, [id]: !prev[id] }));

  const commitRename = () => {
    if (editingId && draft.trim()) onRenameChapter(editingId, draft.trim());
    setEditingId(null);
    setDraft("");
  };

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border/60 bg-card/40">
      <div className="flex items-center justify-between px-3 py-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {t("workspace.outline")}
        </p>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md"
            onClick={onAddVolume}
            aria-label={t("workspace.newVolume")}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md"
            onClick={onCollapse}
            aria-label={t("workspace.toggleOutline")}
          >
            <PanelLeftClose className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-2 pb-4">
          {manuscript.volumes.map((volume) => {
            const open = openVolumes[volume.id] ?? true;
            return (
              <div key={volume.id} className="mb-1">
                <div className="group flex items-center gap-1 rounded-md px-1.5 py-1.5 hover:bg-accent/60">
                  <button
                    type="button"
                    onClick={() => toggleVolume(volume.id)}
                    className="flex flex-1 items-center gap-1.5 text-left"
                    aria-expanded={open}
                  >
                    {open ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    )}
                    <span className="truncate font-serif text-[13px] font-medium text-ink">
                      {volume.title}
                    </span>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0 rounded opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => onAddChapter(volume.id)}
                    aria-label={t("workspace.newChapter")}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>

                {open && (
                  <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-border/50 pl-2">
                    {volume.chapters.length === 0 && (
                      <li className="px-2 py-1.5 text-xs text-muted-foreground">
                        {t("common.empty")}
                      </li>
                    )}
                    {volume.chapters.map((chapter) => {
                      const active = chapter.id === activeChapterId;
                      const editing = editingId === chapter.id;
                      return (
                        <li key={chapter.id}>
                          {editing ? (
                            <Input
                              autoFocus
                              value={draft}
                              onChange={(e) => setDraft(e.target.value)}
                              onBlur={commitRename}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitRename();
                                if (e.key === "Escape") setEditingId(null);
                              }}
                              className="h-7 text-[13px]"
                            />
                          ) : (
                            <div
                              className={cn(
                                "group flex items-center gap-1 rounded-md px-2 py-1.5 transition-colors",
                                active
                                  ? "bg-primary/10 text-primary"
                                  : "text-muted-foreground hover:bg-accent/60 hover:text-accent-foreground",
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => onSelectChapter(chapter.id)}
                                className="flex flex-1 items-center gap-1.5 overflow-hidden text-left"
                              >
                                <BookText className="h-3.5 w-3.5 shrink-0 opacity-70" />
                                <span
                                  className={cn(
                                    "truncate text-[13px]",
                                    active && "font-medium",
                                  )}
                                >
                                  {chapter.title || t("workspace.untitledChapter")}
                                </span>
                              </button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 shrink-0 rounded opacity-0 transition-opacity group-hover:opacity-100"
                                    aria-label={t("common.actions")}
                                  >
                                    <MoreHorizontal className="h-3.5 w-3.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-40">
                                  <DropdownMenuItem
                                    onClick={() => {
                                      setEditingId(chapter.id);
                                      setDraft(chapter.title);
                                    }}
                                  >
                                    <Pencil className="mr-2 h-3.5 w-3.5" />
                                    {t("workspace.renameChapter")}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="text-destructive focus:text-destructive"
                                    onClick={() => onRemoveChapter(chapter.id)}
                                  >
                                    <Trash2 className="mr-2 h-3.5 w-3.5" />
                                    {t("workspace.deleteChapter")}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </aside>
  );
}
