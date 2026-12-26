export const LEVELS = ["rookie", "beginner", "intermediate", "advanced"] as const;
export type Level = (typeof LEVELS)[number];
export type RoleId = "dev" | "pm" | "pe";

export type FlowFigure = { kind: "flow"; nodes: { id: string; label: string }[]; steps: { from: string; to: string; label: string; note: string }[] };
export type SortFigure = { kind: "sort"; prompt: string; buckets: { id: string; label: string }[]; items: { label: string; bucket: string; why: string }[] };
export type DialFigure = { kind: "dial"; prompt: string; input: string; outputs: { label: string; unit: string; max: number }[]; stops: { label: string; values: number[]; note: string }[] };
export type CodeFigure = { kind: "code"; lang: string; lines: string[]; steps: { lines: number[]; note: string; output?: string }[] };
export type OrderFigure = { kind: "order"; prompt: string; items: string[]; why: string };
export type ComposeFigure = { kind: "compose"; prompt: string; template: string; slots: { id: string; options: { text: string; good: boolean; note: string }[] }[] };
export type Figure = FlowFigure | SortFigure | DialFigure | CodeFigure | OrderFigure | ComposeFigure;

export type Question = { q: string; options: { text: string; why: string }[]; answer: number; teaches: string };
export type Teach = { id: string; heading: string; text: string; code?: string; figure?: Figure };
export type CheckBeat = { id: string; check: Question };
export type Beat = Teach | CheckBeat;
export const isCheck = (b: Beat): b is CheckBeat => "check" in b;

export type Lesson = { promise: string; beats: Beat[]; recap: string[] };

/** One numbered line in the guide. No `lesson` means it is still being written. */
export type Entry = {
  id: string;
  role: RoleId;
  level: Level;
  kind: string;
  title: string;
  summary: string;
  needs: string[];
  lesson?: Lesson;
};

export type LabStep = { title: string; text: string; code?: string; action: string; reply?: string; choices?: { text: string; why: string }[]; answer?: number };
export type Lab = { role: RoleId; after: string; title: string; steps: LabStep[] };

export type Role = { id: RoleId; name: string; goal: string };
export type Course = { roles: Role[]; entries: Entry[]; lab: Lab };
