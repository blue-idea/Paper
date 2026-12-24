import { Check, Moon, Sun } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { SKINS, useTheme, type SkinId } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";

type SkinGalleryProps = {
  /** 紧凑模式：用于标题栏下拉菜单 */
  compact?: boolean;
  className?: string;
};

export function SkinGallery({ compact = false, className }: SkinGalleryProps) {
  const { t } = useI18n();
  const { skin, mode, setSkin, setMode } = useTheme();

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {t("theme.mode")}
        </span>
        <div className="flex items-center gap-1 rounded-full border border-border/70 bg-surface-raised/70 p-0.5">
          <button
            type="button"
            onClick={() => setMode("light")}
            aria-pressed={mode === "light"}
            className={cn(
              "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition-colors",
              mode === "light"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Sun className="h-3 w-3" />
            {t("theme.light")}
          </button>
          <button
            type="button"
            onClick={() => setMode("dark")}
            aria-pressed={mode === "dark"}
            className={cn(
              "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition-colors",
              mode === "dark"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Moon className="h-3 w-3" />
            {t("theme.dark")}
          </button>
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label={t("theme.skin")}
        className={cn("grid gap-2", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4")}
      >
        {SKINS.map((s) => {
          const active = s.id === skin;
          const paperBg = mode === "dark" ? s.night : s.paper;
          const accent = mode === "dark" ? s.nightAccent : s.swatch;
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSkin(s.id as SkinId)}
              className={cn(
                "group relative overflow-hidden rounded-xl border p-2 text-left transition-all",
                active
                  ? "border-primary/70 ring-1 ring-primary/40"
                  : "border-border/70 hover:border-primary/40",
              )}
            >
              <span
                className="relative flex h-12 w-full items-end justify-between overflow-hidden rounded-lg px-2 pb-1.5 ring-1 ring-inset ring-black/5"
                style={{ backgroundColor: paperBg }}
              >
                <span className="flex flex-col gap-1">
                  <span
                    className="block h-1 w-8 rounded-full opacity-70"
                    style={{ backgroundColor: accent }}
                  />
                  <span
                    className="block h-1 w-5 rounded-full opacity-40"
                    style={{ backgroundColor: accent }}
                  />
                </span>
                <span
                  className="flex h-4 w-4 items-center justify-center rounded-[0.25rem] text-[8px] font-medium"
                  style={{ backgroundColor: accent, color: paperBg }}
                >
                  纸
                </span>
              </span>
              <span className="mt-1.5 flex items-center justify-between gap-1">
                <span className="truncate text-[11px] font-medium text-ink">{t(s.labelKey)}</span>
                {active && <Check className="h-3 w-3 shrink-0 text-primary" />}
              </span>
              {!compact && (
                <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                  {t(s.descKey)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
