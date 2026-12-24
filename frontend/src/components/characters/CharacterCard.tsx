import { useState } from "react";
import { Check, Pencil, Trash2, UserRound, X } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Character, CharacterRole } from "@/data/characters";

const ROLES: CharacterRole[] = ["protagonist", "antagonist", "mentor", "supporting"];

const ROLE_TONE: Record<CharacterRole, string> = {
  protagonist: "bg-primary/12 text-primary border-primary/30",
  antagonist: "bg-destructive/10 text-destructive border-destructive/30",
  mentor: "bg-accent-soft text-ink-soft border-border",
  supporting: "bg-muted text-muted-foreground border-border",
};

type ChapterOption = { id: string; title: string };

type CharacterCardProps = {
  character: Character;
  chapters: ChapterOption[];
  onChange: (patch: Partial<Character>) => void;
  onDelete: () => void;
};

export function CharacterCard({ character, chapters, onChange, onDelete }: CharacterCardProps) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Character>(character);

  const startEdit = () => {
    setDraft(character);
    setEditing(true);
  };

  const commit = () => {
    onChange({
      name: draft.name,
      role: draft.role,
      age: draft.age,
      traits: draft.traits,
      goal: draft.goal,
      conflict: draft.conflict,
      arc: draft.arc,
      notes: draft.notes,
      chapterIds: draft.chapterIds,
    });
    setEditing(false);
  };

  const toggleChapter = (chapterId: string) => {
    const has = draft.chapterIds.includes(chapterId);
    setDraft({
      ...draft,
      chapterIds: has
        ? draft.chapterIds.filter((id) => id !== chapterId)
        : [...draft.chapterIds, chapterId],
    });
  };

  const displayName = character.name.trim() || t("common.untitled");

  return (
    <article className="card-paper animate-rise flex flex-col rounded-xl p-4">
      <header className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft font-serif text-base text-primary">
          {displayName.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-serif text-base font-semibold text-ink">{displayName}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className={cn("rounded-full text-[10px]", ROLE_TONE[character.role])}>
              {t(`characters.role.${character.role}`)}
            </Badge>
            {character.age.trim() && (
              <span className="text-[11px] text-muted-foreground">
                {t("characters.field.age")} · {character.age}
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {editing ? (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-primary"
                aria-label={t("common.save")}
                onClick={commit}
              >
                <Check className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground"
                aria-label={t("common.cancel")}
                onClick={() => setEditing(false)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground"
                aria-label={t("common.edit")}
                onClick={startEdit}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                aria-label={t("common.delete")}
                onClick={onDelete}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      </header>

      {editing ? (
        <div className="mt-3 space-y-2.5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-[11px] text-muted-foreground">{t("characters.field.name")}</Label>
              <Input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-muted-foreground">{t("characters.field.role")}</Label>
              <Select
                value={draft.role}
                onValueChange={(v) => setDraft({ ...draft, role: v as CharacterRole })}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {t(`characters.role.${role}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-muted-foreground">{t("characters.field.age")}</Label>
              <Input
                value={draft.age}
                onChange={(e) => setDraft({ ...draft, age: e.target.value })}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-muted-foreground">{t("characters.field.traits")}</Label>
              <Input
                value={draft.traits}
                onChange={(e) => setDraft({ ...draft, traits: e.target.value })}
                className="h-8 text-sm"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">{t("characters.field.goal")}</Label>
            <Input
              value={draft.goal}
              onChange={(e) => setDraft({ ...draft, goal: e.target.value })}
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">{t("characters.field.conflict")}</Label>
            <Input
              value={draft.conflict}
              onChange={(e) => setDraft({ ...draft, conflict: e.target.value })}
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">{t("characters.field.arc")}</Label>
            <Input
              value={draft.arc}
              onChange={(e) => setDraft({ ...draft, arc: e.target.value })}
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">{t("characters.field.notes")}</Label>
            <Textarea
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              rows={2}
              className="resize-none text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] text-muted-foreground">{t("characters.linkChapter")}</Label>
            <div className="flex flex-wrap gap-1.5">
              {chapters.length === 0 && (
                <span className="text-[11px] text-muted-foreground">{t("common.empty")}</span>
              )}
              {chapters.map((chapter) => {
                const active = draft.chapterIds.includes(chapter.id);
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => toggleChapter(chapter.id)}
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[11px] transition-colors",
                      active
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground",
                    )}
                  >
                    {chapter.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-2 text-sm">
          {character.traits.trim() && (
            <p className="text-ink-soft">
              <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {t("characters.field.traits")}
              </span>
              <br />
              {character.traits}
            </p>
          )}
          {character.goal.trim() && (
            <p className="text-ink-soft">
              <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {t("characters.field.goal")}
              </span>
              <br />
              {character.goal}
            </p>
          )}
          {character.conflict.trim() && (
            <p className="text-ink-soft">
              <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {t("characters.field.conflict")}
              </span>
              <br />
              {character.conflict}
            </p>
          )}
          {character.arc.trim() && (
            <p className="text-ink-soft">
              <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {t("characters.field.arc")}
              </span>
              <br />
              {character.arc}
            </p>
          )}
          {character.notes.trim() && (
            <p className="rounded-md bg-muted/50 px-2.5 py-1.5 text-xs italic text-muted-foreground">
              {character.notes}
            </p>
          )}
          {character.chapterIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <UserRound className="h-3 w-3" />
                {t("characters.field.appearsIn")}
              </span>
              {character.chapterIds.map((id) => {
                const chapter = chapters.find((c) => c.id === id);
                if (!chapter) return null;
                return (
                  <span
                    key={id}
                    className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground"
                  >
                    {chapter.title}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
