import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  MessageSquarePlus,
  X,
  BookOpen,
} from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ReaderToolbarProps = {
  title: string;
  current: number;
  total: number;
  fontSize: number;
  onPrev: () => void;
  onNext: () => void;
  onFontSize: (next: number) => void;
  onAddNote: () => void;
  noteCount: number;
  visible: boolean;
};

export function ReaderToolbar({
  title,
  current,
  total,
  fontSize,
  onPrev,
  onNext,
  onFontSize,
  onAddNote,
  noteCount,
  visible,
}: ReaderToolbarProps) {
  const { t } = useI18n();
  const progress = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 top-11 z-30 flex justify-center px-4 pt-3 transition-all duration-300",
        visible ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0",
      )}
    >
      <div className="pointer-events-auto flex w-full max-w-3xl items-center gap-2 rounded-2xl border border-border/60 bg-surface/85 px-3 py-2 shadow-window backdrop-blur-xl">
        <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full">
          <Link to="/library" aria-label={t("reading.exit")}>
            <X className="h-4 w-4" />
          </Link>
        </Button>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate font-serif text-sm text-ink">{title}</span>
        </div>

        <div className="hidden items-center gap-1.5 sm:flex">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => onFontSize(Math.max(14, fontSize - 1))}
            aria-label={t("reading.fontSize")}
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="w-8 text-center text-xs tabular-nums text-muted-foreground">{fontSize}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => onFontSize(Math.min(26, fontSize + 1))}
            aria-label={t("reading.fontSize")}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="mx-1 hidden h-5 w-px bg-border/70 sm:block" />

        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 rounded-full px-2.5 text-xs"
          onClick={onAddNote}
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t("reading.addNote")}</span>
          {noteCount > 0 && (
            <span className="rounded-full bg-primary/15 px-1.5 text-[10px] font-medium text-primary">
              {noteCount}
            </span>
          )}
        </Button>

        <div className="mx-1 h-5 w-px bg-border/70" />

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={onPrev}
            disabled={current <= 1}
            aria-label={t("reading.previous")}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[4.5rem] text-center text-xs tabular-nums text-muted-foreground">
            {t("reading.page", { current, total })}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={onNext}
            disabled={current >= total}
            aria-label={t("reading.next")}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="ml-1 hidden h-1 w-16 overflow-hidden rounded-full bg-muted md:block">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
