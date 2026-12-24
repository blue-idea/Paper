import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Check, Sparkles } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WizardStep } from "@/components/wizard/WizardStep";
import {
  EMPTY_DRAFT,
  WIZARD_STEPS,
  isStepComplete,
  type WizardDraft,
} from "@/data/wizardSteps";
import { createWork, useWorks } from "@/data/works";
import { cn } from "@/lib/utils";

export default function Wizard() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addWork } = useWorks();

  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<WizardDraft>(() => ({
    ...EMPTY_DRAFT,
    title: searchParams.get("title") ?? "",
  }));

  const step = WIZARD_STEPS[index];
  const isLast = index === WIZARD_STEPS.length - 1;
  const numberFormat = new Intl.NumberFormat(locale);

  const completed = useMemo(
    () => WIZARD_STEPS.map((s) => isStepComplete(s, draft)),
    [draft],
  );

  const patch = (next: Partial<WizardDraft>) => setDraft((prev) => ({ ...prev, ...next }));

  const handleCreate = () => {
    const work = createWork({
      title: draft.title || draft.premise.slice(0, 24) || t("wizard.untitled"),
    });
    addWork(work);
    navigate(`/studio/${work.id}`);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10">
      <header className="mb-8">
        <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          {t("wizard.title")}
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          {t("wizard.subtitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("wizard.step", {
            current: numberFormat.format(index + 1),
            total: numberFormat.format(WIZARD_STEPS.length),
          })}
        </p>
      </header>

      <div className="mb-6 space-y-3">
        <div className="flex items-center gap-1.5">
          {WIZARD_STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={t(s.labelKey)}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                i === index
                  ? "bg-primary"
                  : completed[i]
                    ? "bg-primary/40"
                    : "bg-border",
              )}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {WIZARD_STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              className={cn(
                "flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors",
                i === index
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border/60 text-muted-foreground hover:text-foreground",
              )}
            >
              {completed[i] && i !== index && <Check className="h-3 w-3" />}
              {t(s.labelKey)}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <Label htmlFor="wizard-title" className="text-xs text-muted-foreground">
          {t("wizard.workTitle")}
        </Label>
        <Input
          id="wizard-title"
          value={draft.title}
          placeholder={t("wizard.workTitlePlaceholder")}
          onChange={(e) => patch({ title: e.target.value })}
          className="mt-1 bg-surface-raised/70 font-serif text-base"
        />
      </div>

      <WizardStep
        step={step}
        draft={draft}
        onChange={patch}
        onNext={() => setIndex((i) => Math.min(i + 1, WIZARD_STEPS.length - 1))}
        onBack={() => setIndex((i) => Math.max(i - 1, 0))}
        canBack={index > 0}
        isLast={isLast}
        onCreate={handleCreate}
      />

      <div className="mt-6 flex justify-end">
        <Button variant="ghost" size="sm" onClick={() => navigate("/library")}>
          {t("wizard.skip")}
        </Button>
      </div>
    </div>
  );
}
