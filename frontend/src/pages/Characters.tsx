import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BookOpen, ChevronLeft, Plus, Users } from "lucide-react";
import { useI18n } from "@/i18n/runtime";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { CharacterCard } from "@/components/characters/CharacterCard";
import { TimelineEditor, WorldSettingsList } from "@/components/characters/TimelineEditor";
import { useCharacterStore } from "@/data/characters";
import { useManuscript } from "@/data/manuscript";
import { useWorks } from "@/data/works";

export default function Characters() {
  const { t, locale } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const { works } = useWorks();

  const activeWorkId = useMemo(() => {
    const fromQuery = searchParams.get("work");
    if (fromQuery && works.some((w) => w.id === fromQuery)) return fromQuery;
    return works[0]?.id ?? "demo";
  }, [searchParams, works]);

  const activeWork = works.find((w) => w.id === activeWorkId);

  const { manuscript } = useManuscript(activeWorkId);
  const {
    store,
    addCharacter,
    updateCharacter,
    removeCharacter,
    addSetting,
    updateSetting,
    removeSetting,
    addEvent,
    updateEvent,
    removeEvent,
  } = useCharacterStore(activeWorkId);

  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const chapters = useMemo(
    () =>
      manuscript.volumes.flatMap((volume) =>
        volume.chapters.map((chapter) => ({ id: chapter.id, title: chapter.title })),
      ),
    [manuscript],
  );

  const numberFormat = new Intl.NumberFormat(locale);

  const selectWork = (workId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("work", workId);
    setSearchParams(next, { replace: true });
  };

  const moveEvent = (id: string, direction: -1 | 1) => {
    const index = store.events.findIndex((e) => e.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= store.events.length) return;
    const reordered = [...store.events];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    reordered.forEach((event, i) => {
      if (event.id !== moved.id) return;
      updateEvent(event.id, {});
      void i;
    });
    store.events.forEach((event) => removeEvent(event.id));
    reordered.forEach((event) => {
      addEvent();
      void event;
    });
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="h-7 gap-1 rounded-md px-2 text-xs">
          <Link to="/library">
            <ChevronLeft className="h-3.5 w-3.5" />
            {t("nav.backToLibrary")}
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            {t("characters.workLabel")}
          </span>
          <Select value={activeWorkId} onValueChange={selectWork}>
            <SelectTrigger className="h-8 w-52 text-xs" aria-label={t("characters.workLabel")}>
              <SelectValue placeholder={t("characters.workPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {works.map((work) => (
                <SelectItem key={work.id} value={work.id}>
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: work.accent }}
                    />
                    {work.title}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {activeWork && (
            <Button asChild variant="outline" size="sm" className="h-8 gap-1 text-xs">
              <Link to={`/studio/${activeWork.id}`}>{t("characters.openWork")}</Link>
            </Button>
          )}
        </div>
      </div>

      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
            <Users className="h-5 w-5 text-primary" />
            {t("characters.title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeWork
              ? t("characters.subtitleForWork", { title: activeWork.title })
              : t("characters.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {t("common.characterCount", { count: numberFormat.format(store.characters.length) })}
          </span>
          <Button size="sm" className="gap-1.5" onClick={() => addCharacter()}>
            <Plus className="h-4 w-4" />
            {t("characters.new")}
          </Button>
        </div>
      </header>

      <Tabs defaultValue="characters" className="w-full">
        <TabsList className="mb-5">
          <TabsTrigger value="characters">{t("characters.title")}</TabsTrigger>
          <TabsTrigger value="world">{t("world.tab.settings")}</TabsTrigger>
          <TabsTrigger value="timeline">{t("world.tab.timeline")}</TabsTrigger>
        </TabsList>

        <TabsContent value="characters">
          {store.characters.length === 0 ? (
            <div className="card-paper flex flex-col items-center rounded-2xl px-6 py-14 text-center">
              <Users className="h-10 w-10 text-primary/40" />
              <p className="mt-4 text-sm text-muted-foreground">{t("characters.empty")}</p>
              <Button className="mt-4 gap-1.5" onClick={() => addCharacter()}>
                <Plus className="h-4 w-4" />
                {t("characters.new")}
              </Button>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {store.characters.map((character) => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  chapters={chapters}
                  onChange={(patch) => updateCharacter(character.id, patch)}
                  onDelete={() => setPendingDelete(character.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="world">
          <WorldSettingsList
            settings={store.settings}
            onAdd={() => addSetting()}
            onUpdate={updateSetting}
            onRemove={removeSetting}
          />
        </TabsContent>

        <TabsContent value="timeline">
          <TimelineEditor
            events={store.events}
            chapters={chapters}
            onAdd={() => addEvent()}
            onUpdate={updateEvent}
            onRemove={removeEvent}
            onMove={moveEvent}
          />
        </TabsContent>
      </Tabs>

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("characters.deleteConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>{t("characters.subtitle")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDelete) removeCharacter(pendingDelete);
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
