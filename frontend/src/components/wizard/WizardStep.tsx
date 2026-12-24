import { Plus, X } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { WizardDraft, WizardStep as WizardStepModel } from "@/data/wizardSteps";

type WizardStepProps = {
  step: WizardStepModel;
  draft: WizardDraft;
  onChange: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
  onBack: () => void;
  canBack: boolean;
  isLast: boolean;
  onCreate: () => void;
};

function ListEditor({
  items,
  addLabel,
  onChange,
}: {
  items: string[];
  addLabel: string;
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={`${index}-${item}`} className="flex items-center gap-2">
          <span className="w-6 shrink-0 text-right font-serif text-sm text-muted-foreground">
            {index + 1}.
          </span>
          <Input
            value={item}
            onChange={(e) => {
              const next = [...items];
              next[index] = e.target.value;
              onChange(next);
            }}
            className="bg-surface-raised/70"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-muted-foreground"
            aria-label={addLabel}
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5"
        onClick={() => onChange([...items, ""])}
      >
        <Plus className="h-3.5 w-3.5" />
        {addLabel}
      </Button>
    </div>
  );
}

export function WizardStep({
  step,
  draft,
  onChange,
  onNext,
  onBack,
  canBack,
  isLast,
  onCreate,
}: WizardStepProps) {
  const { t, locale } = useI18n();
  const numberFormat = new Intl.NumberFormat(locale);

  return (
    <div className="card-paper animate-rise rounded-2xl border border-border/60 p-6 sm:p-8">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
        {t(step.labelKey)}
      </p>
      <h2 className="font-serif text-2xl font-semibold leading-snug tracking-tight">
        {t(step.questionKey)}
      </h2>
      {step.hintKey && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(step.hintKey)}</p>
      )}

      <div className="mt-6">
        {step.kind === "text" && (
          <div className="space-y-2">
            <Label htmlFor={`wizard-${step.id}`} className="sr-only">
              {t(step.labelKey)}
            </Label>
            <Textarea
              id={`wizard-${step.id}`}
              value={step.id === "premise" ? draft.premise : draft.world}
              placeholder={step.placeholderKey ? t(step.placeholderKey) : undefined}
              onChange={(e) =>
                onChange(
                  step.id === "premise"
                    ? { premise: e.target.value }
                    : { world: e.target.value },
                )
              }
              rows={step.id === "premise" ? 5 : 4}
              className="resize-none bg-surface-raised/70 font-serif text-base leading-relaxed"
            />
          </div>
        )}

        {step.kind === "number" && (
          <div className="flex flex-wrap items-center gap-3">
            {[1, 3, 5, 8, 12].map((preset) => {
              const active =
                step.id === "volumes"
                  ? draft.volumes === preset
                  : draft.chaptersPerVolume === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    onChange(
                      step.id === "volumes"
                        ? { volumes: preset }
                        : { chaptersPerVolume: preset },
                    )
                  }
                  className={cn(
                    "h-11 w-14 rounded-xl border font-serif text-lg transition-colors",
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/70 bg-surface-raised/60 text-ink hover:border-primary/50",
                  )}
                >
                  {numberFormat.format(preset)}
                </button>
              );
            })}
            <Input
              type="number"
              min={1}
              max={step.id === "volumes" ? 20 : 60}
              value={step.id === "volumes" ? draft.volumes : draft.chaptersPerVolume}
              onChange={(e) => {
                const value = Math.max(1, Number(e.target.value) || 1);
                onChange(
                  step.id === "volumes" ? { volumes: value } : { chaptersPerVolume: value },
                );
              }}
              className="h-11 w-24 bg-surface-raised/70 text-center font-serif text-lg"
            />
          </div>
        )}

        {step.kind === "list" && (
          <ListEditor
            items={step.id === "characters" ? draft.characters : draft.timeline}
            addLabel={
              step.id === "characters" ? t("wizard.characters.add") : t("wizard.timeline.add")
            }
            onChange={(next) =>
              onChange(step.id === "characters" ? { characters: next } : { timeline: next })
            }
          />
        )}

        {step.kind === "review" && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("wizard.review.description", {
                volumes: numberFormat.format(draft.volumes),
                chapters: numberFormat.format(draft.volumes * draft.chaptersPerVolume),
                characters: numberFormat.format(draft.characters.filter((c) => c.trim()).length),
              })}
            </p>
            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                { label: t("wizard.step.premise"), value: draft.premise },
                { label: t("wizard.step.world"), value: draft.world },
                {
                  label: t("wizard.step.characters"),
                  value: draft.characters.filter((c) => c.trim()).join(" · "),
                },
                {
                  label: t("wizard.step.timeline"),
                  value: draft.timeline.filter((c) => c.trim()).join(" · "),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl border border-border/60 bg-surface-raised/50 px-4 py-3"
                >
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    {row.label}
                  </dt>
                  <dd className="mt-1 font-serif text-sm leading-relaxed text-ink">
                    {row.value || "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack} disabled={!canBack} className="gap-1.5">
          {t("wizard.back")}
        </Button>
        {isLast ? (
          <Button onClick={onCreate} className="gap-1.5">
            {t("wizard.review.create")}
          </Button>
        ) : (
          <Button onClick={onNext} className="gap-1.5">
            {t("wizard.next")}
          </Button>
        )}
      </div>
    </div>
  );
}
