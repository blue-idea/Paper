import { useRef, useState } from "react";
import { FileText, Globe, BookOpen, Trash2, Upload, Link2, Loader2 } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { cn } from "@/lib/utils";
import type { Source, SourceKind } from "@/data/sources";

const KIND_ICON: Record<SourceKind, typeof FileText> = {
  txt: FileText,
  epub: BookOpen,
  url: Globe,
};

type SourceListProps = {
  sources: Source[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onImport: (input: { kind: SourceKind; name: string; origin: string; content: string }) => void;
  onRemove: (id: string) => void;
};

export function SourceList({ sources, activeId, onSelect, onImport, onRemove }: SourceListProps) {
  const { t, locale } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingKind, setPendingKind] = useState<SourceKind>("txt");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });

  const openPicker = (kind: SourceKind) => {
    setPendingKind(kind);
    setError(null);
    fileInputRef.current?.click();
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const text = await file.text();
      const cleaned = text.replace(/\r\n/g, "\n").trim();
      if (!cleaned) {
        setError(t("sources.importError"));
        return;
      }
      onImport({
        kind: pendingKind,
        name: file.name,
        origin: file.name,
        content: cleaned,
      });
    } catch {
      setError(t("sources.importError"));
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleUrl = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    try {
      const host = (() => {
        try {
          return new URL(trimmed).hostname;
        } catch {
          return trimmed;
        }
      })();
      onImport({
        kind: "url",
        name: host,
        origin: trimmed,
        content: t("sources.urlStub", { url: trimmed }),
      });
      setUrl("");
    } catch {
      setError(t("sources.importError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border/60 p-3">
        <Tabs defaultValue="file">
          <TabsList className="mb-2 grid w-full grid-cols-2">
            <TabsTrigger value="file" className="gap-1.5 text-xs">
              <Upload className="h-3.5 w-3.5" />
              {t("sources.import")}
            </TabsTrigger>
            <TabsTrigger value="url" className="gap-1.5 text-xs">
              <Link2 className="h-3.5 w-3.5" />
              {t("sources.import.url")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="file" className="mt-0 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 justify-start gap-1.5 text-xs"
                disabled={busy}
                onClick={() => openPicker("txt")}
              >
                <FileText className="h-3.5 w-3.5" />
                {t("sources.import.txt")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 justify-start gap-1.5 text-xs"
                disabled={busy}
                onClick={() => openPicker("epub")}
              >
                <BookOpen className="h-3.5 w-3.5" />
                {t("sources.import.epub")}
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept={pendingKind === "epub" ? ".epub,.txt" : ".txt,.md,.text"}
              className="hidden"
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
          </TabsContent>

          <TabsContent value="url" className="mt-0 space-y-2">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleUrl();
              }}
              placeholder={t("sources.urlPlaceholder")}
              className="h-8 text-xs"
            />
            <Button
              size="sm"
              className="h-8 w-full gap-1.5 text-xs"
              disabled={busy || !url.trim()}
              onClick={handleUrl}
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
              {busy ? t("sources.importing") : t("sources.import")}
            </Button>
          </TabsContent>
        </Tabs>

        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {sources.length === 0 ? (
            <p className="px-2 py-8 text-center text-xs text-muted-foreground">{t("sources.empty")}</p>
          ) : (
            sources.map((source) => {
              const Icon = KIND_ICON[source.kind];
              const active = source.id === activeId;
              return (
                <div
                  key={source.id}
                  className={cn(
                    "group flex items-start gap-2 rounded-lg px-2 py-2 transition-colors",
                    active ? "bg-primary/10" : "hover:bg-accent",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(source.id)}
                    className="flex min-w-0 flex-1 items-start gap-2 text-left"
                  >
                    <Icon
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        active ? "text-primary" : "text-muted-foreground",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-sm",
                          active ? "font-medium text-primary" : "text-foreground",
                        )}
                      >
                        {source.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Badge variant="outline" className="h-4 px-1 text-[10px] font-normal">
                          {source.kind.toUpperCase()}
                        </Badge>
                        <span className="truncate">{dateFormat.format(new Date(source.importedAt))}</span>
                      </span>
                    </span>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                    aria-label={t("common.delete")}
                    onClick={() => setPendingDelete(source.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("sources.deleteConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>{t("sources.subtitle")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDelete) onRemove(pendingDelete);
                setPendingDelete(null);
              }}
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
