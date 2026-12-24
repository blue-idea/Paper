import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Heading2,
  Quote,
  List,
  Minus,
  PanelLeftOpen,
  PanelRightOpen,
  BookMarked,
  Check,
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/runtime";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SelectionToolbar, type SelectionState } from "@/components/workspace/SelectionToolbar";
import { countWords } from "@/data/manuscript";

type Props = {
  title: string;
  content: string;
  onChange: (value: string) => void;
  onRenameTitle: (title: string) => void;
  outlineOpen: boolean;
  aiOpen: boolean;
  onToggleOutline: () => void;
  onToggleAi: () => void;
  onAskAi: (text: string) => void;
  onQuote: (text: string) => void;
  savedAt: string | null;
  saving: boolean;
  workId: string;
};

const TOOLS = [
  { id: "bold", icon: Bold, wrap: "**", labelKey: "workspace.md.bold" },
  { id: "italic", icon: Italic, wrap: "_", labelKey: "workspace.md.italic" },
  { id: "h2", icon: Heading2, prefix: "## ", labelKey: "workspace.md.heading" },
  { id: "quote", icon: Quote, prefix: "> ", labelKey: "workspace.md.quote" },
  { id: "list", icon: List, prefix: "- ", labelKey: "workspace.md.list" },
  { id: "hr", icon: Minus, insert: "\n---\n", labelKey: "workspace.md.divider" },
] as const;

export function EditorPane({
  title,
  content,
  onChange,
  onRenameTitle,
  outlineOpen,
  aiOpen,
  onToggleOutline,
  onToggleAi,
  onAskAi,
  onQuote,
  savedAt,
  saving,
  workId,
}: Props) {
  const { t, locale } = useI18n();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [titleDraft, setTitleDraft] = useState(title);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTitleDraft(title);
  }, [title]);

  const words = countWords(content);
  const numberFormat = new Intl.NumberFormat(locale);

  const clearSelection = useCallback(() => setSelection(null), []);

  const handleSelect = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart, selectionEnd } = el;
    if (selectionStart === selectionEnd) {
      setSelection(null);
      return;
    }
    const text = el.value.slice(selectionStart, selectionEnd);
    if (!text.trim()) {
      setSelection(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    const lineHeight = 30;
    const before = el.value.slice(0, selectionStart);
    const lineIndex = before.split("\n").length - 1;
    const scrollTop = el.scrollTop;
    const top = rect.top + 16 + lineIndex * lineHeight - scrollTop;
    const left = rect.left + rect.width / 2;
    setSelection({ text, top: Math.max(top, rect.top + 24), left });
  }, []);

  useEffect(() => {
    const onScroll = () => setSelection(null);
    const el = textareaRef.current;
    el?.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onScroll);
    return () => {
      el?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const applyTool = (tool: (typeof TOOLS)[number]) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);

    let next = content;
    let caret = end;

    if ("wrap" in tool && tool.wrap) {
      next = `${content.slice(0, start)}${tool.wrap}${selected}${tool.wrap}${content.slice(end)}`;
      caret = end + tool.wrap.length * 2;
    } else if ("prefix" in tool && tool.prefix) {
      const lineStart = content.lastIndexOf("\n", start - 1) + 1;
      next = `${content.slice(0, lineStart)}${tool.prefix}${content.slice(lineStart)}`;
      caret = end + tool.prefix.length;
    } else if ("insert" in tool && tool.insert) {
      next = `${content.slice(0, end)}${tool.insert}${content.slice(end)}`;
      caret = end + tool.insert.length;
    }

    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* 剪贴板不可用时忽略 */
    }
    setSelection(null);
  };

  const handleHighlight = (text: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = `${content.slice(0, start)}==${text}==${content.slice(end)}`;
    onChange(next);
    setSelection(null);
  };

  const handleQuote = (text: string) => {
    const quoted = text
      .split("\n")
      .map((line) => `> ${line}`)
      .join("\n");
    const el = textareaRef.current;
    const end = el ? el.selectionEnd : content.length;
    onChange(`${content.slice(0, end)}\n\n${quoted}\n\n${content.slice(end)}`);
    setSelection(null);
    onQuote(text);
  };

  return (
    <section className="relative flex h-full min-w-0 flex-1 flex-col bg-surface">
      <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2">
        {!outlineOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md"
            onClick={onToggleOutline}
            aria-label={t("workspace.toggleOutline")}
          >
            <PanelLeftOpen className="h-3.5 w-3.5" />
          </Button>
        )}
        <input
          value={titleDraft}
          onChange={(e) => setTitleDraft(e.target.value)}
          onBlur={() => {
            if (titleDraft.trim() && titleDraft !== title) onRenameTitle(titleDraft.trim());
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          aria-label={t("workspace.chapterTitle")}
          className="min-w-0 flex-1 truncate bg-transparent font-serif text-[15px] font-medium text-ink outline-none placeholder:text-muted-foreground"
          placeholder={t("workspace.untitledChapter")}
        />
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          {saving ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              {t("workspace.saving")}
            </>
          ) : savedAt ? (
            <>
              <Check className="h-3 w-3 text-primary" />
              {t("workspace.savedAt", { time: savedAt })}
            </>
          ) : null}
        </div>
        <Separator orientation="vertical" className="mx-1 h-4" />
        <Button asChild variant="ghost" size="icon" className="h-7 w-7 rounded-md">
          <Link to={`/read?work=${workId}`} aria-label={t("workspace.readMode")}>
            <BookMarked className="h-3.5 w-3.5" />
          </Link>
        </Button>
        {!aiOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md"
            onClick={onToggleAi}
            aria-label={t("workspace.toggleAi")}
          >
            <PanelRightOpen className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-0.5 border-b border-border/50 px-3 py-1">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Button
              key={tool.id}
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground"
              onClick={() => applyTool(tool)}
              aria-label={t(tool.labelKey)}
            >
              <Icon className="h-3.5 w-3.5" />
            </Button>
          );
        })}
        <span className="ml-auto text-[11px] tabular-nums text-muted-foreground">
          {t("workspace.wordCount", { count: numberFormat.format(words) })}
        </span>
      </div>

      <div className="paper-grain relative flex-1 overflow-hidden">
        <div className="mx-auto h-full w-full max-w-3xl px-8 py-8">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => onChange(e.target.value)}
            onSelect={handleSelect}
            onMouseUp={handleSelect}
            onKeyUp={handleSelect}
            onBlur={() => window.setTimeout(clearSelection, 120)}
            placeholder={t("workspace.editorPlaceholder")}
            spellCheck={false}
            className={cn(
              "prose-paper h-full w-full resize-none bg-transparent outline-none",
              "placeholder:text-muted-foreground/70",
            )}
          />
        </div>

        {selection && (
          <SelectionToolbar
            selection={selection}
            onAskAi={(text) => {
              onAskAi(text);
              setSelection(null);
            }}
            onQuote={handleQuote}
            onCopy={handleCopy}
            onHighlight={handleHighlight}
          />
        )}

        {copied && (
          <div className="animate-fade-in absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink px-3 py-1 text-xs text-background shadow-window">
            {t("common.copied")}
          </div>
        )}
      </div>
    </section>
  );
}
