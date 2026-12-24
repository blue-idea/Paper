export type WizardStepId =
  | "premise"
  | "volumes"
  | "chapters"
  | "characters"
  | "world"
  | "timeline"
  | "review";

export type WizardDraft = {
  title: string;
  premise: string;
  volumes: number;
  chaptersPerVolume: number;
  characters: string[];
  world: string;
  timeline: string[];
};

export type WizardStep = {
  id: WizardStepId;
  labelKey: string;
  questionKey: string;
  hintKey?: string;
  placeholderKey?: string;
  kind: "text" | "number" | "list" | "review";
};

export const WIZARD_STEPS: WizardStep[] = [
  {
    id: "premise",
    labelKey: "wizard.step.premise",
    questionKey: "wizard.premise.question",
    placeholderKey: "wizard.premise.placeholder",
    kind: "text",
  },
  {
    id: "volumes",
    labelKey: "wizard.step.volumes",
    questionKey: "wizard.volumes.question",
    hintKey: "wizard.volumes.hint",
    kind: "number",
  },
  {
    id: "chapters",
    labelKey: "wizard.step.chapters",
    questionKey: "wizard.chapters.question",
    hintKey: "wizard.chapters.hint",
    kind: "number",
  },
  {
    id: "characters",
    labelKey: "wizard.step.characters",
    questionKey: "wizard.characters.question",
    placeholderKey: "wizard.characters.placeholder",
    kind: "list",
  },
  {
    id: "world",
    labelKey: "wizard.step.world",
    questionKey: "wizard.world.question",
    placeholderKey: "wizard.world.placeholder",
    kind: "text",
  },
  {
    id: "timeline",
    labelKey: "wizard.step.timeline",
    questionKey: "wizard.timeline.question",
    placeholderKey: "wizard.timeline.placeholder",
    kind: "list",
  },
  {
    id: "review",
    labelKey: "wizard.step.review",
    questionKey: "wizard.review.title",
    kind: "review",
  },
];

export const EMPTY_DRAFT: WizardDraft = {
  title: "",
  premise: "",
  volumes: 3,
  chaptersPerVolume: 8,
  characters: [],
  world: "",
  timeline: [],
};

export function isStepComplete(step: WizardStep, draft: WizardDraft): boolean {
  switch (step.id) {
    case "premise":
      return draft.premise.trim().length > 0;
    case "volumes":
      return draft.volumes >= 1 && draft.volumes <= 20;
    case "chapters":
      return draft.chaptersPerVolume >= 1 && draft.chaptersPerVolume <= 60;
    case "characters":
      return draft.characters.length > 0;
    case "world":
      return draft.world.trim().length > 0;
    case "timeline":
      return draft.timeline.length > 0;
    case "review":
      return true;
    default:
      return false;
  }
}
