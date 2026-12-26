import "server-only";
import devContent from "@/content/dev.json";
import pmContent from "@/content/pm.json";
import peContent from "@/content/pe.json";
import devLessons from "@/lessons/dev.json";
import pmLessons from "@/lessons/pm.json";
import peLessons from "@/lessons/pe.json";
import { weatherLab } from "./weather-lab";
import { LEVELS, type Beat, type Course, type Entry, type Figure, type Lesson, type Level, type RoleId, type Teach } from "./types";

/**
 * The only place that knows where the course comes from. Today: JSON files built into the site, so
 * new content goes live with a deploy. Later: a database. Keep the signature of getCourse and
 * nothing else in the app has to change.
 */
const files: Record<RoleId, { content: unknown; lessons: unknown }> = {
  dev: { content: devContent, lessons: devLessons },
  pm: { content: pmContent, lessons: pmLessons },
  pe: { content: peContent, lessons: peLessons },
};

const roles: Course["roles"] = [
  { id: "dev", name: "Software developer", goal: "Build software that holds up when real people use it." },
  { id: "pm", name: "Product manager", goal: "Decide what is worth building, and get it shipped." },
  { id: "pe", name: "Product engineer", goal: "Find the problem, build the fix, see if it worked." },
];

type Section = { h: string; p?: string; code?: string };
type RawQuestion = { q: string; options: string[]; answer: number; why: string };
type RawConcept = { id: string; title: string; level: Level; kind: string; summary: string; needs?: string[]; sections?: Section[]; questions?: RawQuestion[] };
type RawLesson = Lesson & { id: string };

export async function getCourse(): Promise<Course> {
  return { roles, entries: roles.flatMap((r) => readRole(r.id)), lab: weatherLab };
}

function readRole(role: RoleId): Entry[] {
  const content = files[role].content as { concepts: RawConcept[] };
  const written = files[role].lessons as { lessons: RawLesson[] };
  const lessons = new Map(written.lessons.filter(isPlayable).map((l) => [l.id, l]));

  return content.concepts
    .filter((c) => LEVELS.includes(c.level))
    .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level))
    .map((c) => {
      const l = lessons.get(c.id);
      const lesson = l ? { promise: l.promise, beats: l.beats, recap: l.recap } : c.sections?.length ? plainLesson(c, c.sections) : undefined;
      return { id: c.id, role, level: c.level, kind: c.kind, title: c.title, summary: c.summary, needs: c.needs ?? [], lesson };
    });
}

/** Sections written as an article become one beat each, followed by the concept's own questions. */
function plainLesson(c: RawConcept, sections: Section[]): Lesson {
  const teach: Teach[] = sections.map((s, i) => ({ id: `s${i}`, heading: s.h, text: s.p ?? "", code: s.code }));
  const checks: Beat[] = (c.questions ?? []).map((q, i) => ({
    id: `q${i}`,
    check: { q: q.q, answer: q.answer, options: q.options.map((text) => ({ text, why: q.why })), teaches: closest(q, teach) },
  }));
  return { promise: c.summary, beats: [...teach, ...checks], recap: [] };
}

/** These questions do not say which section teaches them, so link the one that shares the most words. */
function closest(q: RawQuestion, beats: Teach[]): string {
  const words = (s: string) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) ?? []);
  const want = words(`${q.q} ${q.options[q.answer]} ${q.why}`);
  const score = (b: Teach) => [...words(`${b.heading} ${b.text} ${b.code ?? ""}`)].filter((w) => want.has(w)).length;
  return beats.reduce((best, b) => (score(b) > score(best) ? b : best)).id;
}

function isPlayable(l: RawLesson): boolean {
  try {
    const seen = new Set<string>();
    return (
      typeof l.id === "string" && typeof l.promise === "string" && l.recap.length > 0 && l.beats.length > 0 &&
      l.beats.every((b) => {
        if ("check" in b) return b.check.options.length > 1 && !!b.check.options[b.check.answer] && seen.has(b.check.teaches);
        seen.add(b.id);
        return !!b.heading && typeof b.text === "string" && (!b.figure || isFigure(b.figure));
      })
    );
  } catch {
    return false;
  }
}

function isFigure(f: Figure): boolean {
  switch (f.kind) {
    case "flow": {
      const ids = f.nodes.map((n) => n.id);
      return f.steps.length > 0 && f.steps.every((s) => ids.includes(s.from) && ids.includes(s.to));
    }
    case "sort": {
      const ids = f.buckets.map((b) => b.id);
      return f.items.length > 0 && f.items.every((i) => ids.includes(i.bucket));
    }
    case "dial":
      return f.stops.length > 1 && f.stops.every((s) => s.values.length === f.outputs.length);
    case "code":
      return f.lines.length > 0 && f.steps.length > 0;
    case "order":
      return f.items.length > 1;
    case "compose":
      return f.slots.length > 0 && f.slots.every((s) => f.template.includes(`{${s.id}}`) && s.options.some((o) => o.good));
    default:
      return false;
  }
}
