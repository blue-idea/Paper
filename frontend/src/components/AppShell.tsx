import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  BookOpen,
  Library,
  Sparkles,
  Users,
  FolderInput,
  BookMarked,
  Settings,
  Download,
  Sun,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Minus,
  Square,
  X,
} from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { LanguagePicker } from "@/i18n/web";
import { useTheme } from "@/components/ThemeProvider";
import { SkinGallery } from "@/components/theme/SkinGallery";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type NavItem = {
  to: string;
  labelKey: string;
  icon: typeof Library;
  end?: boolean;
  /** macOS 风格彩色图标渐变（from → to） */
  gradient: string;
  /** 图标投影色 */
  glow: string;
};

const NAV_ITEMS: NavItem[] = [
  {
    to: "/library",
    labelKey: "nav.library",
    icon: Library,
    gradient: "from-[#F2A65A] to-[#D9772F]",
    glow: "rgba(217,119,47,0.45)",
  },
  {
    to: "/studio/demo",
    labelKey: "nav.studio",
    icon: BookOpen,
    gradient: "from-[#E2705F] to-[#B5473A]",
    glow: "rgba(181,71,58,0.45)",
  },
  {
    to: "/wizard",
    labelKey: "nav.wizard",
    icon: Sparkles,
    gradient: "from-[#B98BE8] to-[#7C5BC4]",
    glow: "rgba(124,91,196,0.45)",
  },
  {
    to: "/characters",
    labelKey: "nav.characters",
    icon: Users,
    gradient: "from-[#6FC3A8] to-[#2F8F72]",
    glow: "rgba(47,143,114,0.45)",
  },
  {
    to: "/materials",
    labelKey: "nav.materials",
    icon: FolderInput,
    gradient: "from-[#7FB3E8] to-[#3A6FB0]",
    glow: "rgba(58,111,176,0.45)",
  },
  {
    to: "/read",
    labelKey: "nav.read",
    icon: BookMarked,
    gradient: "from-[#F0C46A] to-[#C08A2E]",
    glow: "rgba(192,138,46,0.45)",
  },
  {
    to: "/export",
    labelKey: "nav.export",
    icon: Download,
    gradient: "from-[#8FA6C4] to-[#4E6484]",
    glow: "rgba(78,100,132,0.45)",
  },
  {
    to: "/settings",
    labelKey: "nav.settings",
    icon: Settings,
    gradient: "from-[#A8AEB8] to-[#6B7280]",
    glow: "rgba(107,114,128,0.45)",
  },
];

function WindowControls() {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        aria-label={t("window.minimize")}
        className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#F5BF4F] ring-1 ring-black/10"
      >
        <Minus className="h-2 w-2 text-black/40 opacity-0 group-hover:opacity-100" />
      </button>
      <button
        type="button"
        aria-label={t("window.maximize")}
        className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#61C554] ring-1 ring-black/10"
      >
        <Square className="h-1.5 w-1.5 text-black/40 opacity-0 group-hover:opacity-100" />
      </button>
      <button
        type="button"
        aria-label={t("window.close")}
        className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#EC6A5E] ring-1 ring-black/10"
      >
        <X className="h-2 w-2 text-black/40 opacity-0 group-hover:opacity-100" />
      </button>
    </div>
  );
}

function SkinMenu() {
  const { t } = useI18n();
  const { mode, toggleMode } = useTheme();

  return (
    <div className="flex items-center gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={toggleMode}
            aria-label={mode === "light" ? t("theme.toDark") : t("theme.toLight")}
          >
            {mode === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{mode === "light" ? t("theme.toDark") : t("theme.toLight")}</TooltipContent>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" aria-label={t("theme.skin")}>
            <Palette className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[22rem] p-3">
          <DropdownMenuLabel className="px-0 pb-2 pt-0">{t("theme.skin")}</DropdownMenuLabel>
          <DropdownMenuSeparator className="mb-3" />
          <SkinGallery compact />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** macOS 风格彩色渐变图标磁贴 */
function NavIcon({
  icon: Icon,
  gradient,
  glow,
  active,
  collapsed,
}: {
  icon: typeof Library;
  gradient: string;
  glow: string;
  active: boolean;
  collapsed: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-[0.55rem] bg-gradient-to-br ring-1 ring-inset ring-white/25 transition-all duration-200",
        gradient,
        collapsed ? "h-8 w-8" : "h-7 w-7",
        active ? "scale-105" : "opacity-90 group-hover/nav:opacity-100",
      )}
      style={{
        boxShadow: active
          ? `0 2px 6px -1px ${glow}, inset 0 1px 0 rgba(255,255,255,0.45)`
          : `0 1px 2px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.35)`,
      }}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent" />
      <Icon
        className={cn(
          "relative text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]",
          collapsed ? "h-[1.05rem] w-[1.05rem]" : "h-4 w-4",
        )}
        strokeWidth={2.1}
      />
    </span>
  );
}

export function AppShell() {
  const { t } = useI18n();
  const location = useLocation();
  const isImmersive = location.pathname.startsWith("/read");
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 select-none border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="flex h-11 items-center gap-3 px-4">
          <WindowControls />
          <div className="mx-auto flex items-center gap-2 text-[13px] font-medium tracking-wide text-muted-foreground">
            <span className="font-serif text-sm text-foreground">Paper</span>
            <span className="text-border">·</span>
            <span>{t("app.tagline")}</span>
          </div>
          <div className="flex items-center gap-2">
            <LanguagePicker />
            <SkinMenu />
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {!isImmersive && (
          <nav
            aria-label={t("nav.section")}
            className={cn(
              "hidden shrink-0 flex-col gap-2 border-r border-border/60 bg-card/40 p-3 transition-[width] duration-300 ease-out md:flex",
              collapsed ? "w-[4.5rem] items-center" : "w-60",
            )}
          >
            {collapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="mb-2 h-10 w-10 rounded-xl text-muted-foreground"
                    aria-label={t("nav.expandHint")}
                    aria-expanded={false}
                    onClick={() => setCollapsed(false)}
                  >
                    <PanelLeftOpen className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">{t("nav.expandHint")}</TooltipContent>
              </Tooltip>
            ) : (
              <p className="px-2.5 pb-2.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {t("nav.section")}
              </p>
            )}

            {NAV_ITEMS.map(({ to, labelKey, icon, end, gradient, glow }) => {
              const link = (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  aria-label={t(labelKey)}
                  className={({ isActive }) =>
                    cn(
                      "group/nav flex items-center rounded-xl text-sm transition-colors",
                      collapsed ? "h-11 w-11 justify-center" : "gap-3 px-2.5 py-2",
                      isActive
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <NavIcon
                        icon={icon}
                        gradient={gradient}
                        glow={glow}
                        active={isActive}
                        collapsed={collapsed}
                      />
                      {!collapsed && <span className="truncate">{t(labelKey)}</span>}
                    </>
                  )}
                </NavLink>
              );

              return collapsed ? (
                <Tooltip key={to}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{t(labelKey)}</TooltipContent>
                </Tooltip>
              ) : (
                link
              );
            })}

            <div className={cn("mt-auto", collapsed ? "flex flex-col items-center" : "w-full")}>
              {collapsed ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 rounded-xl text-muted-foreground"
                      aria-label={t("nav.expandHint")}
                      aria-expanded={false}
                      onClick={() => setCollapsed(false)}
                    >
                      <PanelLeftOpen className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">{t("nav.expandHint")}</TooltipContent>
                </Tooltip>
              ) : (
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label={t("nav.collapseHint")}
                  aria-expanded
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <span>{t("nav.collapseHint")}</span>
                  <PanelLeftClose className="h-4 w-4" />
                </button>
              )}
            </div>
          </nav>
        )}

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {!isImmersive && (
        <nav className="flex items-center justify-around border-t border-border/60 bg-background/90 px-2 py-1.5 md:hidden">
          {NAV_ITEMS.slice(0, 5).map(({ to, labelKey, icon, gradient, glow }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 rounded-md px-2 py-1 text-[10px]",
                  isActive ? "text-primary" : "text-muted-foreground",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <NavIcon
                    icon={icon}
                    gradient={gradient}
                    glow={glow}
                    active={isActive}
                    collapsed
                  />
                  <span>{t(labelKey)}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
