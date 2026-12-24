import { FileText, FileType2, BookOpen, FileCode2, Check } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { cn } from "@/lib/utils";

export type ExportFormat = "md" | "txt" | "pdf" | "epub";

type FormatMeta = {
  id: ExportFormat;
  labelKey: string;
  hintKey: string;
  icon: typeof FileText;
  ext: string;
};

const FORMATS: FormatMeta[] = [
  { id: "md", labelKey: "export.format.md", hintKey: "export.format.md.hint", icon: FileCode2, ext: ".md" },
  { id: "txt", labelKey: "export.format.txt", hintKey: "export.format.txt.hint", icon: FileText, ext: ".txt" },
  { id: "pdf", labelKey: "export.format.pdf", hintKey: "export.format.pdf.hint", icon: FileType2, ext: ".pdf" },
  { id: "epub", labelKey: "export.format.epub", hintKey: "export.format.epub.hint", icon: BookOpen, ext: ".epub" },
];

type FormatPickerProps = {
  value: ExportFormat;
  onChange: (format: ExportFormat) => void;
};

export function FormatPicker({ value, onChange }: FormatPickerProps) {
  const { t } = useI18n();

  return (
    <div
      role="radiogroup"
      aria-label={t("export.format")}
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      {FORMATS.map(({ id, labelKey, hintKey, icon: Icon, ext }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={cn(
              "group relative flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-all",
              active
                ? "border-primary/60 bg-primary/[0.07] shadow-[0_1px_0_hsl(var(--primary)/0.15)]"
                : "border-border/70 bg-surface/60 hover:border-primary/35 hover:bg-accent/40",
            )}
          >
            <span className="flex w-full items-center justify-between">
              <Icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  active ? "text-primary" : "text-muted-foreground group-hover:text-primary/80",
                )}
              />
              {active && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
              )}
            </span>
            <span
              className={cn(
                "text-[13px] font-medium leading-tight",
                active ? "text-primary" : "text-ink",
              )}
            >
              {t(labelKey)}
            </span>
            <span className="text-[11px] leading-snug text-muted-foreground">{t(hintKey)}</span>
            <span className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
              {ext}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export const EXPORT_FORMATS = FORMATS.map((f) => f.id);
