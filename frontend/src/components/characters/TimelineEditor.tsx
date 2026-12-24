import { ArrowDown, ArrowUp, CalendarClock, MapPin, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TimelineEvent, WorldSetting } from "@/data/characters";

type ChapterOption = { id: string; title: string };

type TimelineEditorProps = {
  events: TimelineEvent[];
  chapters: ChapterOption[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<TimelineEvent>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
};

export function TimelineEditor({
  events,
  chapters,
  onAdd,
  onUpdate,
  onRemove,
  onMove,
}: TimelineEditorProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-serif text-base font-semibold text-ink">
          <CalendarClock className="h-4 w-4 text-primary" />
          {t("world.tab.timeline")}
        </h2>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={onAdd}>
          <Plus className="h-3.5 w-3.5" />
          {t("world.newEvent")}
        </Button>
      </div>

      {events.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {t("world.empty.timeline")}
        </p>
      ) : (
        <ol className="relative space-y-3 border-l border-border/70 pl-5">
          {events.map((event, index) => (
            <li key={event.id} className="relative">
              <span className="absolute -left-[26px] top-3 flex h-3 w-3 items-center justify-center rounded-full border-2 border-primary bg-background" />
              <div className="card-paper rounded-xl p-3.5">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1 space-y-2">
                    <Input
                      value={event.title}
                      onChange={(e) => onUpdate(event.id, { title: e.target.value })}
                      placeholder={t("world.field.event")}
                      className="h-8 border-transparent bg-transparent px-1 font-serif text-sm font-medium focus-visible:border-border focus-visible:bg-surface-raised"
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">{t("world.field.when")}</Label>
                        <Input
                          value={event.when}
                          onChange={(e) => onUpdate(event.id, { when: e.target.value })}
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">{t("world.field.place")}</Label>
                        <Input
                          value={event.place}
                          onChange={(e) => onUpdate(event.id, { place: e.target.value })}
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">{t("world.field.impact")}</Label>
                      <Textarea
                        value={event.impact}
                        onChange={(e) => onUpdate(event.id, { impact: e.target.value })}
                        rows={2}
                        className="resize-none text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">
                        {t("world.field.linkedChapter")}
                      </Label>
                      <Select
                        value={event.chapterId ?? "none"}
                        onValueChange={(v) => onUpdate(event.id, { chapterId: v === "none" ? null : v })}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">{t("common.none")}</SelectItem>
                          {chapters.map((chapter) => (
                            <SelectItem key={chapter.id} value={chapter.id}>
                              {chapter.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground"
                      aria-label={t("common.previous")}
                      disabled={index === 0}
                      onClick={() => onMove(event.id, -1)}
                    >
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground"
                      aria-label={t("common.next")}
                      disabled={index === events.length - 1}
                      onClick={() => onMove(event.id, 1)}
                    >
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      aria-label={t("common.delete")}
                      onClick={() => onRemove(event.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

type WorldSettingsProps = {
  settings: WorldSetting[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<WorldSetting>) => void;
  onRemove: (id: string) => void;
};

export function WorldSettingsList({ settings, onAdd, onUpdate, onRemove }: WorldSettingsProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-serif text-base font-semibold text-ink">
          <MapPin className="h-4 w-4 text-primary" />
          {t("world.tab.settings")}
        </h2>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={onAdd}>
          <Plus className="h-3.5 w-3.5" />
          {t("world.newSetting")}
        </Button>
      </div>

      {settings.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {t("world.empty.settings")}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {settings.map((setting) => (
            <div key={setting.id} className="card-paper rounded-xl p-3.5">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1 space-y-2">
                  <Input
                    value={setting.title}
                    onChange={(e) => onUpdate(setting.id, { title: e.target.value })}
                    placeholder={t("common.title")}
                    className="h-8 border-transparent bg-transparent px-1 font-serif text-sm font-medium focus-visible:border-border focus-visible:bg-surface-raised"
                  />
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t("world.field.place")}</Label>
                    <Input
                      value={setting.place}
                      onChange={(e) => onUpdate(setting.id, { place: e.target.value })}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t("world.field.rules")}</Label>
                    <Textarea
                      value={setting.rules}
                      onChange={(e) => onUpdate(setting.id, { rules: e.target.value })}
                      rows={2}
                      className="resize-none text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t("common.notes")}</Label>
                    <Textarea
                      value={setting.notes}
                      onChange={(e) => onUpdate(setting.id, { notes: e.target.value })}
                      rows={2}
                      className="resize-none text-sm"
                    />
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label={t("common.delete")}
                  onClick={() => onRemove(setting.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
