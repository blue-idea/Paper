import { useI18n } from "@/i18n/runtime";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  PROVIDER_DEFAULTS,
  type AiProvider,
  type AiSettings,
} from "@/data/aiSettings";

const PROVIDERS: AiProvider[] = ["openai", "anthropic", "local", "custom"];

type ModelFormProps = {
  settings: AiSettings;
  onChange: (patch: Partial<AiSettings>) => void;
};

export function ModelForm({ settings, onChange }: ModelFormProps) {
  const { t, locale } = useI18n();
  const numberFormat = new Intl.NumberFormat(locale);

  const handleProvider = (provider: AiProvider) => {
    const defaults = PROVIDER_DEFAULTS[provider];
    onChange({
      provider,
      baseUrl: defaults.baseUrl || settings.baseUrl,
      model: defaults.model || settings.model,
    });
  };

  const needsKey = settings.provider !== "local";

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="ai-provider">{t("ai.provider")}</Label>
        <Select value={settings.provider} onValueChange={(v) => handleProvider(v as AiProvider)}>
          <SelectTrigger id="ai-provider" className="bg-surface-raised/70">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PROVIDERS.map((provider) => (
              <SelectItem key={provider} value={provider}>
                {t(`ai.provider.${provider}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ai-base-url">{t("ai.baseUrl")}</Label>
        <Input
          id="ai-base-url"
          value={settings.baseUrl}
          placeholder={t("ai.baseUrlPlaceholder")}
          onChange={(e) => onChange({ baseUrl: e.target.value })}
          className="bg-surface-raised/70 font-mono text-[13px]"
          spellCheck={false}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="ai-api-key" className={cn(!needsKey && "text-muted-foreground")}>
          {t("ai.apiKey")}
          {!needsKey && (
            <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">
              ({t("common.optional")})
            </span>
          )}
        </Label>
        <Input
          id="ai-api-key"
          type="password"
          autoComplete="off"
          value={settings.apiKey}
          placeholder={t("ai.apiKeyPlaceholder")}
          onChange={(e) => onChange({ apiKey: e.target.value })}
          className="bg-surface-raised/70 font-mono text-[13px]"
          spellCheck={false}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="ai-model">{t("ai.model")}</Label>
        <Input
          id="ai-model"
          value={settings.model}
          placeholder={t("ai.modelPlaceholder")}
          onChange={(e) => onChange({ model: e.target.value })}
          className="bg-surface-raised/70 font-mono text-[13px]"
          spellCheck={false}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="ai-temperature">{t("ai.temperature")}</Label>
          <span className="font-mono text-xs text-muted-foreground">
            {settings.temperature.toFixed(2)}
          </span>
        </div>
        <Slider
          id="ai-temperature"
          min={0}
          max={1.5}
          step={0.05}
          value={[settings.temperature]}
          onValueChange={([value]) => onChange({ temperature: value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="ai-max-tokens">{t("ai.maxTokens")}</Label>
        <Input
          id="ai-max-tokens"
          type="number"
          min={128}
          max={32768}
          step={128}
          value={settings.maxTokens}
          onChange={(e) =>
            onChange({ maxTokens: Math.max(128, Number(e.target.value) || 128) })
          }
          className="bg-surface-raised/70 font-mono text-[13px]"
        />
        <p className="text-[11px] text-muted-foreground">
          {t("ai.maxTokensHint", { count: numberFormat.format(settings.maxTokens) })}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ai-system-prompt">{t("ai.systemPrompt")}</Label>
        <Textarea
          id="ai-system-prompt"
          rows={4}
          value={settings.systemPrompt}
          placeholder={t("ai.systemPromptPlaceholder")}
          onChange={(e) => onChange({ systemPrompt: e.target.value })}
          className="resize-none bg-surface-raised/70 font-serif text-sm leading-relaxed"
        />
      </div>
    </div>
  );
}
