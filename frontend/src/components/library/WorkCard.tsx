import { Link } from "react-router-dom";
import { MoreHorizontal, Trash2, Pencil, BookOpen } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Work } from "@/data/works";

type WorkCardProps = {
  work: Work;
  onDelete: (work: Work) => void;
  onRename: (work: Work) => void;
};

export function WorkCard({ work, onDelete, onRename }: WorkCardProps) {
  const { t, locale } = useI18n();
  const numberFormat = new Intl.NumberFormat(locale);
  const dateFormat = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });

  return (
    <div className="group relative">
      <Link to={`/studio/${work.id}`} className="block focus:outline-none">
        <Card className="overflow-hidden border-border/60 bg-card/60 transition-all group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-md">
          <div
            className="paper-grain relative flex aspect-[3/4] flex-col justify-between p-4 text-white"
            style={{ backgroundColor: work.accent }}
          >
            <span className="text-[10px] uppercase tracking-[0.2em] opacity-80">{work.genre}</span>
            <span className="font-serif text-lg leading-snug drop-shadow-sm">{work.title}</span>
            <span className="flex items-center justify-between text-[10px] opacity-70">
              <span>Paper</span>
              <span className="seal-mark h-5 w-5 text-[10px] opacity-90">
                {work.title.slice(0, 1)}
              </span>
            </span>
          </div>
          <div className="space-y-1 p-3">
            <p className="truncate font-serif text-sm font-medium">{work.title}</p>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{t("common.chapters", { count: numberFormat.format(work.chapters) })}</span>
              <Badge variant="secondary" className="h-5 px-1.5 text-[10px] font-normal">
                {t("common.words", { count: numberFormat.format(work.words) })}
              </Badge>
            </div>
            <p className="text-[10px] text-muted-foreground/80">
              {t("common.updatedAt", { date: dateFormat.format(new Date(work.updatedAt)) })}
            </p>
          </div>
        </Card>
      </Link>

      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="h-7 w-7 rounded-full bg-background/80 backdrop-blur"
              aria-label={t("common.actions")}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem asChild>
              <Link to={`/studio/${work.id}`} className="gap-2">
                <BookOpen className="h-4 w-4" />
                {t("library.open")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2" onSelect={() => onRename(work)}>
              <Pencil className="h-4 w-4" />
              {t("common.rename")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="gap-2 text-destructive focus:text-destructive"
              onSelect={() => onDelete(work)}
            >
              <Trash2 className="h-4 w-4" />
              {t("common.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
