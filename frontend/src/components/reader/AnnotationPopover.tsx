import { useState } from "react";
import { MessageSquare, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

export type Annotation = {
  id: string;
  page: number;
  text: string;
  createdAt: string;
};

type AnnotationPopoverProps = {
  page: number;
  annotations: Annotation[];
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function AnnotationPopover({
  page,
  annotations,
  onAdd,
  onRemove,
  children,
  open,
  onOpenChange,
}: AnnotationPopoverProps) {
  const { t, locale } = useI18n();
  const [draft, setDraft] = useState("");

  const pageNotes = annotations.filter((a) => a.page === page);
  const timeFormat = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });

  const submit = () => {
    const value = draft.trim();
    if (!value) return;
    onAdd(value);
    setDraft("");
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
          <span className="flex items-center gap-1.5 text-sm font-medium">
            <MessageSquare className="h-3.5 w-3.5 text-primary" />
            {t("reading.notes")}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {t("reading.page", { current: page, total: page })}
          </span>
        </div>

        <div className="p-3">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t("reading.notePlaceholder")}
            rows={3}
            className="resize-none text-sm"
          />
          <div className="mt-2 flex justify-end">
            <Button size="sm" className="h-7 rounded-md px-3 text-xs" onClick={submit} disabled={!draft.trim()}>
              {t("reading.addNote")}
            </Button>
          </div>
        </div>

        <div className="border-t border-border/60">
          {pageNotes.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-muted-foreground">{t("reading.noNotes")}</p>
          ) : (
            <ScrollArea className="max-h-56">
              <ul className="divide-y divide-border/50">
                {pageNotes.map((note) => (
                  <li key={note.id} className="group flex items-start gap-2 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{note.text}</p>
                      <span className="mt-0.5 block text-[10px] text-muted-foreground">
                        {timeFormat.format(new Date(note.createdAt))}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0 rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() => onRemove(note.id)}
                      aria-label={t("reading.notes")}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
