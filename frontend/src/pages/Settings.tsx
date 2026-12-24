import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  Cpu,
  Loader2,
  Palette,
  PlugZap,
  RotateCcw,
  Save,
  Settings as SettingsIcon,
  Sparkles,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ModelForm } from "@/components/settings/ModelForm";
import { SkinGallery } from "@/components/theme/SkinGallery";
import {
  testConnection,
  useAiSettings,
  type AiTone,
} from "@/data/aiSettings";
import { cn } from "@/lib/utils";

const TONES: AiTone[] = ["literary", "concise", "dramatic"];
const OUTPUT_LANGUAGES = ["zh", "en", "es"] as const;

type TestState =
  | { status: "idle" }
  | { status: "testing" }
  | { status: "ok"; latencyMs: number }
  | { status: "error"; latencyMs: number };

export default function Settings() {
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const { settings, update, save, reset, savedAt } = useAiSettings();
  const [test, setTest] = useState<TestState>({ status: "idle" });

  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const numberFormat = new Intl.NumberFormat(locale);

  const handleTest = async () => {
    setTest({ status: "testing" });
    const result = await testConnection(settings);
    if (result.ok) {
      setTest({ status: "ok", latencyMs: result.latencyMs });
      toast({ title: t("ai.testSuccess") });
    } else {
      setTest({ status: "error", latencyMs: result.latencyMs });
      toast({ title: t("ai.testError"), variant: "destructive" });
    }
  };

  const handleSave = () => {
    save();
    toast({ title: t("ai.savedToast") });
  };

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
              <SettingsIcon className="h-4.5 w-4.5 text-primary" />
              {t("ai.title")}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("ai.subtitle")}</p>
          </div>
        </div>
        {savedAt && (
          <Badge variant="outline" className="h-6 gap-1 px-2 text-[11px] font-normal">
            <CheckCircle2 className="h-3 w-3 text-primary" />
            {t("ai.lastSaved", { date: dateFormat.format(new Date(savedAt)) })}
          </Badge>
        )}
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="card-paper animate-rise rounded-2xl p-5 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 font-serif text-base font-semibold text-ink">
              <Cpu className="h-4 w-4 text-primary" />
              {t("ai.modelSection")}
            </h2>
            <ModelForm settings={settings} onChange={update} />

            <Separator className="my-5" />

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={handleTest}
                disabled={test.status === "testing"}
              >
                {test.status === "testing" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <PlugZap className="h-3.5 w-3.5" />
                )}
                {test.status === "testing" ? t("common.testing") : t("ai.testConnection")}
              </Button>

              {test.status === "ok" && (
                <span className="flex items-center gap-1.5 text-xs text-primary">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t("ai.testSuccessLatency", { ms: numberFormat.format(test.latencyMs) })}
                </span>
              )}
              {test.status === "error" && (
                <span className="flex items-center gap-1.5 text-xs text-destructive">
                  <XCircle className="h-3.5 w-3.5" />
                  {t("ai.testErrorLatency", { ms: numberFormat.format(test.latencyMs) })}
                </span>
              )}
            </div>
          </section>

          <section className="card-paper animate-rise rounded-2xl p-5 sm:p-6">
            <h2 className="mb-1 flex items-center gap-2 font-serif text-base font-semibold text-ink">
              <Palette className="h-4 w-4 text-primary" />
              {t("theme.skin")}
            </h2>
            <p className="mb-4 text-xs text-muted-foreground">{t("theme.skinHint")}</p>
            <SkinGallery />
          </section>
        </div>

        <aside className="space-y-5">
          <section className="card-paper animate-rise rounded-2xl p-5">
            <h2 className="mb-4 flex items-center gap-2 font-serif text-base font-semibold text-ink">
              <Sparkles className="h-4 w-4 text-primary" />
              {t("ai.prefs")}
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ai-tone">{t("ai.prefs.tone")}</Label>
                <Select
                  value={settings.tone}
                  onValueChange={(v) => update({ tone: v as AiTone })}
                >
                  <SelectTrigger id="ai-tone" className="bg-surface-raised/70">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TONES.map((tone) => (
                      <SelectItem key={tone} value={tone}>
                        {t(`ai.prefs.tone.${tone}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ai-output-language">{t("ai.prefs.language")}</Label>
                <Select
                  value={settings.outputLanguage}
                  onValueChange={(v) => update({ outputLanguage: v })}
                >
                  <SelectTrigger id="ai-output-language" className="bg-surface-raised/70">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OUTPUT_LANGUAGES.map((code) => (
                      <SelectItem key={code} value={code}>
                        {t(`ai.lang.${code}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          <section className="card-paper animate-rise rounded-2xl p-5">
            <div className="flex flex-col gap-2">
              <Button type="button" className="gap-1.5" onClick={handleSave}>
                <Save className="h-3.5 w-3.5" />
                {t("ai.saveSettings")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={cn("gap-1.5 text-muted-foreground")}
                onClick={() => {
                  reset();
                  setTest({ status: "idle" });
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t("ai.resetSettings")}
              </Button>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              {t("ai.privacyNote")}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
