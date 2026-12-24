import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Send,
  PanelRightClose,
  Settings2,
  CornerDownLeft,
  Quote,
  Wand2,
  Scissors,
  MessageSquareQuote,
  FolderInput,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/runtime";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReferencesPanel } from "@/components/workspace/ReferencesPanel";

export type AiMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

type Props = {
  messages: AiMessage[];
  pending: boolean;
  onSend: (prompt: string) => void;
  onInsert: (text: string) => void;
  onReplace: (text: string) => void;
  onCollapse: () => void;
  selectionText: string | null;
  configured: boolean;
  workId: string;
};

const QUICK_ACTIONS = [
  { id: "continue", icon: Wand2, labelKey: "workspace.ai.quick.continue", promptKey: "workspace.ai.prompt.continue" },
  { id: "polish", icon: Sparkles, labelKey: "workspace.ai.quick.polish", promptKey: "workspace.ai.prompt.polish" },
  { id: "shorten", icon: Scissors, labelKey: "workspace.ai.quick.shorten", promptKey: "workspace.ai.prompt.shorten" },
  { id: "critique", icon: MessageSquareQuote, labelKey: "workspace.ai.quick.critique", promptKey: "workspace.ai.prompt.critique" },
] as const;

export function AiPanel({
  messages,
  pending,
  onSend,
  onInsert,
  onReplace,
  onCollapse,
  selectionText,
  configured,
  workId,
}: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending]);

  const submit = () => {
    const value = draft.trim();
    if (!value || pending) return;
    onSend(value);
    setDraft("");
  };

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border/60 bg-card/40">
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {t("workspace.aiPanel")}
          </p>
        </div>
        <div className="flex items-center gap-0.5">
          <Button asChild variant="ghost" size="icon" className="h-7 w-7 rounded-md">
            <Link to="/settings" aria-label={t("workspace.aiOpenSettings")}>
              <Settings2 className="h-3.5 w-3.5" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md"
            onClick={onCollapse}
            aria-label={t("workspace.toggleAi")}
          >
            <PanelRightClose className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="assistant" className="flex min-h-0 flex-1 flex-col">
        <div className="px-3 pb-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="assistant" className="gap-1.5 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              {t("workspace.ai.tab.assistant")}
            </TabsTrigger>
            <TabsTrigger value="references" className="gap-1.5 text-xs">
              <FolderInput className="h-3.5 w-3.5" />
              {t("workspace.ai.tab.references")}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="assistant" className="mt-0 flex min-h-0 flex-1 flex-col">
          {!configured && (
            <div className="mx-3 mb-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-xs leading-relaxed text-ink-soft">
              {t("workspace.aiNotConfigured")}
              <Link
                to="/settings"
                className="mt-1 block font-medium text-primary underline-offset-2 hover:underline"
              >
                {t("workspace.aiOpenSettings")}
              </Link>
            </div>
          )}

          <ScrollArea className="flex-1">
            <div className="space-y-3 px-3 pb-3">
              {messages.length === 0 && !pending && (
                <p className="rounded-lg border border-dashed border-border/70 px-3 py-6 text-center text-xs leading-relaxed text-muted-foreground">
                  {t("workspace.aiEmpty")}
                </p>
              )}

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "rounded-xl px-3 py-2 text-[13px] leading-relaxed",
                    message.role === "user"
                      ? "ml-6 bg-primary/10 text-ink"
                      : "mr-2 border border-border/60 bg-surface-raised text-ink",
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  {message.role === "assistant" && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 gap-1 rounded-md px-2 text-[11px]"
                        onClick={() => onInsert(message.text)}
                      >
                        <CornerDownLeft className="h-3 w-3" />
                        {t("workspace.aiInsert")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 gap-1 rounded-md px-2 text-[11px]"
                        onClick={() => onReplace(message.text)}
                        disabled={!selectionText}
                      >
                        <Quote className="h-3 w-3" />
                        {t("workspace.aiReplace")}
                      </Button>
                    </div>
                  )}
                </div>
              ))}

              {pending && (
                <div className="mr-2 flex items-center gap-2 rounded-xl border border-border/60 bg-surface-raised px-3 py-2 text-[13px] text-muted-foreground">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                  </span>
                  {t("workspace.aiThinking")}
                </div>
              )}
              <div ref={endRef} />
            </div>
          </ScrollArea>

          <Separator />

          <div className="px-3 py-2">
            {selectionText && (
              <div className="mb-2 rounded-md border border-border/60 bg-accent-soft/60 px-2 py-1.5 text-[11px] leading-snug text-ink-soft">
                <span className="font-medium text-primary">{t("workspace.aiSelection")}</span>{" "}
                <span className="line-clamp-2">{selectionText}</span>
              </div>
            )}

            <div className="mb-2 flex flex-wrap gap-1">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={action.id}
                    variant="outline"
                    size="sm"
                    className="h-6 gap-1 rounded-full px-2 text-[11px]"
                    onClick={() => onSend(t(action.promptKey))}
                    disabled={pending}
                  >
                    <Icon className="h-3 w-3" />
                    {t(action.labelKey)}
                  </Button>
                );
              })}
            </div>

            <div className="relative">
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submit();
                  }
                }}
                placeholder={t("workspace.aiPlaceholder")}
                rows={3}
                className="resize-none pr-10 text-[13px]"
              />
              <Button
                size="icon"
                className="absolute bottom-2 right-2 h-7 w-7 rounded-md"
                onClick={submit}
                disabled={pending || !draft.trim()}
                aria-label={t("workspace.aiSend")}
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="references" className="mt-0 min-h-0 flex-1">
          <ReferencesPanel workId={workId} onInsert={onInsert} onUseAsStyle={onInsert} />
        </TabsContent>
      </Tabs>
    </aside>
  );
}
