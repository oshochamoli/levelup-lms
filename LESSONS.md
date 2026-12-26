# Lesson format

A lesson is data, so refresh agents can write one and the app can play it without new code.
Files: `lessons/dev.json`, `lessons/pm.json`, `lessons/pe.json`, each `{ "role", "lessons": [Lesson] }`. Example: `lessons/example.json`. Check with `node lessons/validate.mjs lessons/<file>.json`.

```ts
type Lesson = {
  id: string            // the concept id in content/<role>.json
  promise: string       // what you can do afterwards, max 14 words
  beats: Beat[]         // 5 to 8, of which at least 3 have a figure and 2 are checks
  recap: string[]       // exactly 3 short sentences the learner could now say themselves
}
type Beat = Teach | Check
type Teach = { id: string; heading: string /* max 8 words */; text: string /* max 45 words */; figure?: Figure }
type Check = { id: string; check: { q: string; options: { text: string; why: string }[] /* 3 */; answer: number; teaches: string /* id of an EARLIER teach beat */ } }

type Figure =
  // Messages travel between places. The learner sends each one.
  | { kind: 'flow'; nodes: { id: string; label: string }[] /* 2-4 */; steps: { from: string; to: string; label: string; note: string }[] /* 2-6 */ }
  // Put each item where it belongs.
  | { kind: 'sort'; prompt: string; buckets: { id: string; label: string }[] /* 2-3 */; items: { label: string; bucket: string; why: string }[] /* 4-6 */ }
  // Turn one thing, watch others change. values line up with outputs, each 0..max.
  | { kind: 'dial'; prompt: string; input: string; outputs: { label: string; unit: string; max: number }[] /* 1-3 */; stops: { label: string; values: number[]; note: string }[] /* 3-6 */ }
  // Step through code or text. lines are 1-based.
  | { kind: 'code'; lang: string; lines: string[] /* max 12, 60 chars each */; steps: { lines: number[]; note: string; output?: string }[] /* 2-6 */ }
  // Drag into the right order. items are stored in the correct order.
  | { kind: 'order'; prompt: string; items: string[] /* 3-6 */; why: string }
  // Build a sentence from choices and see it get better or worse. {slotId} marks a slot in template.
  | { kind: 'compose'; prompt: string; template: string; slots: { id: string; options: { text: string; good: boolean; note: string }[] /* 2-3, one good */ }[] /* 2-3 */ }
```

## Writing
- Teach first. A check may only ask about something an earlier beat taught, and `teaches` names it.
- Start with a situation the learner can picture, not a definition. One idea per beat.
- The figure does the teaching: if the learner gets the idea by playing, the text can be one sentence. Pick the kind that fits; don't use all of them for variety.
- Notes, whys and feedback say what happened and why, in one short sentence (max 25 words).
- Plain English for a reader whose first language may be another one. Explain a term the first time. No jokes that need culture, no hype.
- Facts must be right. Invented numbers belong to a clearly imagined situation, never presented as research.
