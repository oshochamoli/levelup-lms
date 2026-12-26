# Field guide, iteration 1: how the product feels

## What the owner said
Chose design D, the field guide (`prototypes/d-guide.html`). But none of the prototypes intrigued them: they mostly asked questions with no context. They want a **learning journey with things to learn first**, a UI that is **very modern, fun to play with, with cool animations**, a **very simple UX**, and **no clutter: only what is relevant on screen**. This round is about feel. Which questions to ask gets worked on later.

## The idea: a guide you can touch
Every concept is taught by small figures you play with, a few words at a time. Nothing is asked before it has been taught.
From D we keep: one guide per role, numbered entries in level order, reading and returning, search, and the yellow ribbon. We drop: the long scroll, the side rail, percentages, everything on one page.

## The signature: one yellow ribbon
A single ribbon bookmark (#FFD21F) marks where the learner is, and it is the same object everywhere. On the journey it sits on the current entry. Open the entry and the ribbon travels to become the lesson's progress. Finish, and it flies back and lands on the next entry. One ribbon, always moving, never two. This is the moment people should remember, so spend the effort there.

## Screens
1. **Start.** One question per screen: which goal, then which level. Changeable later from one quiet place.
2. **Journey (home).** The guide's contents as a path. The current entry is large, with its promise and one button. Finished and coming entries are quiet lines. A level is a chapter. Hard skills are marked in the path and can be filtered to. One short sentence says why this entry is next.
3. **Lesson.** Full screen, no navigation except close. One beat at a time: a heading, a few words, a figure that fills the stage. Next, back, keyboard arrows. Checks come after the beats that teach them; a wrong answer explains itself and offers a jump back to that exact beat. It ends with a short recap of what the learner now knows, then the ribbon returns.
4. **Practice.** A short daily set, only from lessons already finished. With none finished, it says so and points to the current lesson. A miss links back to the beat that teaches it.
5. **Lab.** Step by step, with the thing being built always visible and growing. Bring over the weather lab (steps in `prototypes/data.js`, the strongest version is `prototypes/c-workbench.html`), ending in a real API call. It belongs to the developer journey, after "Call an API end to end"; let people open it early.
Search opens over any screen except a lesson. Navigation has at most three items.

## Rules for calm
- One main action per screen. If something does not help the learner's next move, leave it out.
- No percentages, streaks, points, badges, stat tiles, minutes everywhere, helper captions, or side panels.
- Interface words are plain, short, sentence case.

## Look
Bright and crisp: white page, near-black ink, big confident sans type, generous space. Figure stages are full fields of strong flat colour, one hue per level, so moving up a level visibly changes the world. Yellow belongs to the ribbon alone. Pick a typeface with character from next/font, but not Inter, Geist, Space Grotesk or a serif display face.
Avoid: cream paper with serif and terracotta, near-black with a neon accent, purple gradients, glass blur, emoji icons, grids of identical rounded cards, tiny uppercase labels above headings.

## Motion
Playful and physical: things are picked up, thrown, snap, and settle with springs. Motion explains (a request really travels to the server) or responds to a touch; nothing loops for decoration and nothing blocks a fast learner from moving on. With reduced-motion set, everything still works through simple fades.

## Tech
The repo root is the app: Next.js App Router, TypeScript, pnpm, the `motion` package. Port 3200. Progress in localStorage for now. Content is read through one module (`lib/course.ts`), because it will come from a database later and nothing else should have to change.
