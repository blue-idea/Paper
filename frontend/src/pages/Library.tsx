import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Clock, Plus, Search, Sparkles, ArrowRight, Feather } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WorkCard } from "@/components/library/WorkCard";
import { createWork, sortWorks, useWorks, type Work } from "@/data/works";

type SortKey = "recent" | "title" | "created";

function EmptyIllustration() {
  return (
    <svg
      viewBox="0 0 240 180"
      role="img"
      aria-hidden="true"
      className="mx-auto h-40 w-auto text-primary"
    >
      <defs>
        <radialGradient id="inkWash" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="92" rx="104" ry="72" fill="url(#inkWash)" />
      <path
        d="M62 44h84l32 30v62a6 6 0 0 1-6 6H62a6 6 0 0 1-6-6V50a6 6 0 0 1 6-6z"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.6"
      />
      <path
        d="M146 44v24a6 6 0 0 0 6 6h26"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.6"
      />
      <g stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.4" strokeLinecap="round">
        <line x1="76" y1="96" x2="150" y2="96" />
        <line x1="76" y1="110" x2="160" y2="110" />
        <line x1="76" y1="124" x2="132" y2="124" />
      </g>
      <rect x="150" y="118" width="30" height="30" rx="4" fill="currentColor" fillOpacity="0.85" />
      <text
        x="165"
        y="139"
        textAnchor="middle"
        fontSize="16"
        fontFamily="serif"
        fill="hsl(var(--primary-foreground))"
      >
        纸
      </text>
    </svg>
  );
}

export default function Library() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const { works, addWork, removeWork, renameWork } = useWorks();

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("recent");
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Work | null>(null);
  const [pendingRename, setPendingRename] = useState<Work | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const numberFormat = new Intl.NumberFormat(locale);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? works.filter(
          (w) => w.title.toLowerCase().includes(q) || w.genre.toLowerCase().includes(q),
        )
      : works;
    return sortWorks(base, sort);
  }, [works, query, sort]);

  const recent = useMemo(() => sortWorks(works, "recent").slice(0, 2), [works]);

  const totals = useMemo(
    () => ({
      works: works.length,
      words: works.reduce((sum, w) => sum + w.words, 0),
      chapters: works.reduce((sum, w) => sum + w.chapters, 0),
    }),
    [works],
  );

  const handleCreate = (guided: boolean) => {
    const work = createWork({ title, genre });
    addWork(work);
    setCreateOpen(false);
    setTitle("");
    setGenre("");
    navigate(guided ? `/wizard?work=${work.id}` : `/studio/${work.id}`);
  };

  const handleRename = () => {
    if (pendingRename && renameValue.trim()) {
      renameWork(pendingRename.id, renameValue.trim());
    }
    setPendingRename(null);
    setRenameValue("");
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            {t("app.name")}
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">{t("library.title")}</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {t("library.subtitle")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="gap-2">
            <Link to="/wizard">
              <Sparkles className="h-4 w-4" />
              {t("library.create.guided")}
            </Link>
          </Button>
          <Button className="gap-2" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            {t("library.newWork")}
          </Button>
        </div>
      </header>

      <section className="mb-8 grid gap-3 sm:grid-cols-3">
        {[
          { label: t("library.stats.works"), value: numberFormat.format(totals.works) },
          { label: t("library.stats.chapters"), value: numberFormat.format(totals.chapters) },
          { label: t("library.stats.words"), value: numberFormat.format(totals.words) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="panel-soft rounded-xl border border-border/60 px-4 py-3"
          >
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-ink">{stat.value}</p>
          </div>
        ))}
      </section>

      {works.length === 0 ? (
        <section className="card-paper animate-rise flex flex-col items-center rounded-2xl px-6 py-14 text-center">
          <EmptyIllustration />
          <h2 className="mt-6 font-serif text-xl font-semibold">{t("library.empty.title")}</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("library.empty.description")}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button className="gap-2" onClick={() => setCreateOpen(true)}>
              <Feather className="h-4 w-4" />
              {t("library.empty.cta")}
            </Button>
            <Button asChild variant="outline" className="gap-2">
              <Link to="/wizard">
                <Sparkles className="h-4 w-4" />
                {t("library.create.guided")}
              </Link>
            </Button>
          </div>
        </section>
      ) : (
        <>
          {recent.length > 0 && (
            <section className="mb-10">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Clock className="h-4 w-4" />
                {t("library.recent")}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {recent.map((work) => (
                  <Link
                    key={work.id}
                    to={`/studio/${work.id}`}
                    className="group flex items-center gap-4 rounded-xl border border-border/60 bg-card/60 p-4 transition-colors hover:border-primary/40 hover:bg-card"
                  >
                    <span
                      className="flex h-12 w-9 shrink-0 items-center justify-center rounded-sm font-serif text-sm text-white shadow-sm"
                      style={{ backgroundColor: work.accent }}
                    >
                      {work.title.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-base font-medium">
                        {work.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {t("common.updatedAt", {
                          date: new Intl.DateTimeFormat(locale, {
                            month: "short",
                            day: "numeric",
                          }).format(new Date(work.updatedAt)),
                        })}{" "}
                        · {t("common.chapters", { count: numberFormat.format(work.chapters) })}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <BookOpen className="h-4 w-4" />
                {t("library.allWorks")}
              </h2>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("library.searchPlaceholder")}
                    className="h-8 w-48 pl-8 text-xs"
                  />
                </div>
                <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                  <SelectTrigger className="h-8 w-40 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">{t("library.sort.recent")}</SelectItem>
                    <SelectItem value="title">{t("library.sort.title")}</SelectItem>
                    <SelectItem value="created">{t("library.sort.created")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
                {t("common.empty")}
              </p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filtered.map((work) => (
                  <WorkCard
                    key={work.id}
                    work={work}
                    onDelete={setPendingDelete}
                    onRename={(w) => {
                      setPendingRename(w);
                      setRenameValue(w.title);
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">{t("library.create.title")}</DialogTitle>
            <DialogDescription>{t("library.create.description")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="work-title">{t("library.create.titleLabel")}</Label>
              <Input
                id="work-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("library.create.titlePlaceholder")}
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="work-genre">{t("library.create.genreLabel")}</Label>
              <Input
                id="work-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder={t("library.create.genrePlaceholder")}
              />
            </div>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button
              variant="outline"
              className="gap-2 sm:mr-auto"
              onClick={() => handleCreate(true)}
            >
              <Sparkles className="h-4 w-4" />
              {t("library.create.guided")}
            </Button>
            <Button onClick={() => handleCreate(false)} disabled={!title.trim()}>
              {t("library.create.blank")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("library.deleteConfirm.title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("library.deleteConfirm.description", { title: pendingDelete?.title ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (pendingDelete) removeWork(pendingDelete.id);
                setPendingDelete(null);
              }}
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={pendingRename !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingRename(null);
            setRenameValue("");
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif">{t("common.rename")}</DialogTitle>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            aria-label={t("common.title")}
            autoFocus
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPendingRename(null)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={handleRename} disabled={!renameValue.trim()}>
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
