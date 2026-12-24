import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Download,
  FileDown,
  Loader2,
  Package,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormatPicker, type ExportFormat } from "@/components/export/FormatPicker";
import { useWorks } from "@/data/works";
import { countWords, useManuscript } from "@/data/manuscript";
import { useToast } from "@/hooks/use-toast";

type RangeKey = "all" | "volume" | "chapter";

type Phase = "idle" | "running" | "done";

const FORMAT_EXT: Record<ExportFormat, string> = {
  md: "md",
  txt: "txt",
  pdf: "pdf",
  epub: "epub",
};

function slugify(title: string): string {
  const base = title.trim().replace(/\s+/g, "-").replace(/[\\/:*?"<>|]/g, "");
  return base || "manuscript";
}

export default function Export() {
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const { works } = useWorks();

  const [workId, setWorkId] = useState<string>(works[0]?.id ?? "demo");
  const [format, setFormat] = useState<ExportFormat>("md");
  const [range, setRange] = useState<RangeKey>("all");
  const [volumeId, setVolumeId] = useState<string>("");
  const [chapterId, setChapterId] = useState<string>("");
  const [includeCharacters, setIncludeCharacters] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(false);

  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const timerRef = useRef<number | null>(null);

  const work = useMemo(
    () => works.find((w) => w.id === workId) ?? works[0],
    [works, workId],
  );
  const { manuscript, chapters } = useManuscript(work?.id ?? "demo");

  useEffect(() => {
    if (!manuscript.volumes.some((v) => v.id === volumeId)) {
      setVolumeId(manuscript.volumes[0]?.id ?? "");
    }
  }, [manuscript, volumeId]);

  const activeVolume = manuscript.volumes.find((v) => v.id === volumeId) ?? manuscript.volumes[0];

  useEffect(() => {
    if (!activeVolume?.chapters.some((c) => c.id === chapterId)) {
      setChapterId(activeVolume?.chapters[0]?.id ?? "");
    }
  }, [activeVolume, chapterId]);

  const scopedChapters = useMemo(() => {
    if (range === "chapter") {
      return chapters.filter((c) => c.id === chapterId);
    }
    if (range === "volume") {
      return chapters.filter((c) => c.volumeId === volumeId);
    }
    return chapters;
  }, [range, chapters, chapterId, volumeId]);

  const scopedWords = useMemo(
    () => scopedChapters.reduce((sum, c) => sum + countWords(c.content), 0),
    [scopedChapters],
  );

  const numberFormat = new Intl.NumberFormat(locale);

  const previewText = useMemo(() => {
    const head = scopedChapters.slice(0, 2);
    if (head.length === 0) return "";
    return head
      .map((c) => {
        const body = c.content.trim().slice(0, 220);
        return `# ${c.title}\n\n${body}${c.content.length > 220 ? "…" : ""}`;
      })
      .join("\n\n");
  }, [scopedChapters]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const resetRun = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPhase("idle");
    setProgress(0);
  };

  const handleGenerate = () => {
    if (scopedChapters.length === 0) {
      toast({ title: t("export.emptyScope"), variant: "destructive" });
      return;
    }
    resetRun();
    setPhase("running");
    setProgress(0);

    const name = `${slugify(work?.title ?? t("common.untitled"))}.${FORMAT_EXT[format]}`;
    setFileName(name);

    timerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.random() * 16 + 6;
        if (next >= 100) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setPhase("done");
          toast({ title: t("export.success", { name }) });
          return 100;
        }
        return next;
      });
    }, 220);
  };

  const handleDownload = () => {
    const header = `# ${work?.title ?? t("common.untitled")}\n\n`;
    const body = scopedChapters
      .map((c) => `## ${c.title}\n\n${c.content}`)
      .join("\n\n");
    const blob = new Blob([header + body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || `${slugify(work?.title ?? "manuscript")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: t("export.downloaded") });
  };

  const running = phase === "running";
  const done = phase === "done";

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-6 sm:px-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Button asChild variant="ghost" size="sm" className="mt-0.5 h-7 gap-1 rounded-md px-2 text-xs">
            <Link to="/library">
              <ChevronLeft className="h-3.5 w-3.5" />
              {t("nav.backToLibrary")}
            </Link>
          </Button>
          <div>
            <h1 className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
              <Package className="h-4.5 w-4.5 text-primary" />
              {t("export.title")}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("export.subtitle")}</p>
          </div>
        </div>
        {work && (
          <Badge variant="outline" className="h-6 gap-1 px-2 text-[11px] font-normal">
            <Sparkles className="h-3 w-3 text-primary" />
            {work.title}
          </Badge>
        )}
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="card-paper animate-rise rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-serif text-base font-semibold text-ink">
              <FileDown className="h-4 w-4 text-primary" />
              {t("export.format")}
            </h2>
            <Select value={workId} onValueChange={setWorkId}>
              <SelectTrigger className="h-8 w-44 text-xs">
                <SelectValue placeholder={t("export.selectWork")} />
              </SelectTrigger>
              <SelectContent>
                {works.map((w) => (
                  <SelectItem key={w.id} value={w.id} className="text-xs">
                    {w.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <FormatPicker value={format} onChange={setFormat} />

          <Separator className="my-5" />

          <h2 className="mb-3 font-serif text-base font-semibold text-ink">{t("export.range")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">{t("export.range")}</Label>
              <Select value={range} onValueChange={(v) => setRange(v as RangeKey)}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("export.range.all")}</SelectItem>
                  <SelectItem value="volume">{t("export.range.volume")}</SelectItem>
                  <SelectItem value="chapter">{t("export.range.chapter")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {range !== "all" && (
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">{t("export.volume")}</Label>
                <Select value={volumeId} onValueChange={setVolumeId}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {manuscript.volumes.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {range === "chapter" && (
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">{t("export.chapter")}</Label>
                <Select value={chapterId} onValueChange={setChapterId}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(activeVolume?.chapters ?? []).map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <Separator className="my-5" />

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="include-characters" className="text-sm font-normal">
                {t("export.includeCharacters")}
              </Label>
              <Switch
                id="include-characters"
                checked={includeCharacters}
                onCheckedChange={setIncludeCharacters}
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="include-notes" className="text-sm font-normal">
                {t("export.includeNotes")}
              </Label>
              <Switch id="include-notes" checked={includeNotes} onCheckedChange={setIncludeNotes} />
            </div>
          </div>

          <Separator className="my-5" />

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              className="gap-1.5"
              onClick={handleGenerate}
              disabled={running}
            >
              {running ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {running ? t("export.generating") : t("export.generate")}
            </Button>
            {done && (
              <>
                <Button type="button" variant="outline" className="gap-1.5" onClick={handleDownload}>
                  <Download className="h-4 w-4" />
                  {t("export.download")}
                </Button>
                <Button type="button" variant="ghost" size="sm" className="gap-1.5" onClick={resetRun}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t("common.reset")}
                </Button>
              </>
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="card-paper animate-rise rounded-2xl p-5">
            <h2 className="mb-3 font-serif text-base font-semibold text-ink">
              {t("export.summary")}
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{t("export.summary.chapters")}</dt>
                <dd className="font-medium tabular-nums text-ink">
                  {numberFormat.format(scopedChapters.length)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{t("export.summary.words")}</dt>
                <dd className="font-medium tabular-nums text-ink">
                  {numberFormat.format(scopedWords)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{t("export.summary.file")}</dt>
                <dd className="max-w-[60%] truncate font-mono text-xs text-ink">
                  {fileName || `${slugify(work?.title ?? "manuscript")}.${FORMAT_EXT[format]}`}
                </dd>
              </div>
            </dl>

            <Separator className="my-4" />

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {done ? t("export.status.done") : running ? t("export.status.running") : t("export.status.idle")}
                </span>
                <span className="tabular-nums text-ink">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>

            {done && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-primary/30 bg-primary/[0.06] p-3 text-xs text-ink">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">{t("export.success", { name: fileName })}</p>
                  <p className="mt-0.5 text-muted-foreground">{t("export.successHint")}</p>
                </div>
              </div>
            )}
          </div>

          <div className="card-paper animate-rise rounded-2xl p-5">
            <h2 className="mb-2 font-serif text-base font-semibold text-ink">
              {t("export.preview")}
            </h2>
            {previewText ? (
              <ScrollArea className="h-40 rounded-lg border border-border/60 bg-surface/50 p-3">
                <pre className="whitespace-pre-wrap font-serif text-[12px] leading-relaxed text-ink-soft">
                  {previewText}
                </pre>
              </ScrollArea>
            ) : (
              <p className="text-xs text-muted-foreground">{t("export.previewEmpty")}</p>
            )}
            <Button asChild variant="ghost" size="sm" className="mt-3 h-7 gap-1 px-2 text-xs">
              <Link to={`/studio/${work?.id ?? "demo"}`}>
                {t("export.openStudio")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
