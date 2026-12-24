import { Sparkles, Quote, Copy, Highlighter } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export type SelectionState = {
  text: string;
  top: number;
  left: number;
};

type Props = {
  selection: SelectionState;
  onAskAi: (text: string) => void;
  onQuote: (text: string) => void;
  onCopy: (text: string) => void;
  onHighlight: (text: string) => void;
};

export function SelectionToolbar({ selection, onAskAi, onQuote, onCopy, onHighlight }: Props) {
  const { t } = useI18n();

  return (
    <div
      className="animate-fade-in absolute z-30 -translate-x-1/2 -translate-y-full"
      style={{ top: selection.top - 8, left: selection.left }}
      role="toolbar"
      aria-label={t("workspace.selection.toolbar")}
    >
      <div className="flex items-center gap-0.5 rounded-lg border border-border/70 bg-surface-raised/95 px-1 py-1 shadow-window backdrop-blur">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1.5 rounded-md px-2 text-xs"
          onClick={() => onAskAi(selection.text)}
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          {t("workspace.selection.askAi")}
        </Button>
        <Separator orientation="vertical" className="mx-0.5 h-4" />
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-md"
          onClick={() => onQuote(selection.text)}
          aria-label={t("workspace.selection.quote")}
        >
          <Quote className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-md"
          onClick={() => onHighlight(selection.text)}
          aria-label={t("workspace.selection.highlight")}
        >
          <Highlighter className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-md"
          onClick={() => onCopy(selection.text)}
          aria-label={t("common.copy")}
        >
          <Copy className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
