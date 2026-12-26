import { LEVELS, isCheck, type Entry, type Level, type Question } from "./types";
import type { Progress } from "./progress";

const rank = (l: Level) => LEVELS.indexOf(l);

/** What must be finished first: only entries that can be played, looking through the ones that cannot yet. */
function playableNeeds(e: Entry, byId: Map<string, Entry>, seen = new Set<string>()): Entry[] {
  return e.needs.flatMap((id) => {
    const n = byId.get(id);
    if (!n || seen.has(id)) return [];
    seen.add(id);
    return n.lesson ? [n] : playableNeeds(n, byId, seen);
  });
}

/** The first unfinished lesson from the learner's level up. Anything below that level counts as known. */
export function nextEntry(entries: Entry[], level: Level, done: Progress["done"]): Entry | undefined {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const open = entries.filter((e) => e.lesson && !done[e.id] && rank(e.level) >= rank(level));
  const ready = (e: Entry) => playableNeeds(e, byId).every((n) => done[n.id] || rank(n.level) < rank(level));
  return open.find(ready) ?? open[0];
}

export function whyNext(entry: Entry, entries: Entry[], done: Progress["done"]): string {
  const last = entries.filter((e) => done[e.id]).sort((a, b) => done[b.id] - done[a.id])[0];
  if (last && entry.needs.includes(last.id)) return `It builds on “${last.title}”, which you just finished.`;
  const later = entries.filter((e) => e.needs.includes(entry.id));
  if (later.length > 1) return `“${later[0].title}” and ${later.length === 2 ? "one more entry" : `${later.length - 1} more entries`} build on this.`;
  if (later.length) return `You need it for “${later[0].title}”.`;
  return last ? "It is the next one at your level." : "It needs nothing before it, so it is a good place to start.";
}

export type PracticeItem = { key: string; entry: Entry; question: Question; heading: string };
const PER_DAY = 5;
export const today = () => new Date().toLocaleDateString("en-CA");

/** Up to five questions a day from finished lessons: missed ones first, then the longest unseen. */
export function practiceSet(entries: Entry[], p: Progress, day: string): { items: PracticeItem[]; finished: boolean } {
  const all: PracticeItem[] = entries
    .filter((e) => e.lesson && p.done[e.id])
    .flatMap((entry) => {
      const beats = entry.lesson!.beats;
      return beats.filter(isCheck).map((b) => {
        const taught = beats.find((t) => t.id === b.check.teaches);
        return { key: `${entry.id}/${b.id}`, entry, question: b.check, heading: taught && !isCheck(taught) ? taught.heading : entry.title };
      });
    });
  const seenToday = all.filter((i) => p.practice[i.key]?.day === day).length;
  const score = (i: PracticeItem) => (p.practice[i.key]?.right === false ? "0" : "1") + (p.practice[i.key]?.day ?? "");
  const items = all
    .filter((i) => p.practice[i.key]?.day !== day)
    .sort((a, b) => score(a).localeCompare(score(b)))
    .slice(0, Math.max(0, PER_DAY - seenToday));
  return { items, finished: seenToday > 0 && !items.length };
}
