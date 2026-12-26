# LMS brief (shared by every agent)

## Product
A hands-on learning app for three career goals: **software developer**, **product manager**, **product engineer** (a mix of the two).
A learner picks a goal and a level, then goes from zero to high-level skill.

- Levels, low to high: `rookie`, `beginner`, `intermediate`, `advanced`. (The owner said "beginner, medium, intermediate and rookie"; this order is our reading of it.)
- Content kinds: `concept`, `strategy`, `framework`, `skill`. Each role also has a separate **hard skills** section (`hard-skill`): the technical, do-it-yourself part.
- **Labs**: clickable, step-by-step builds. Example: an end-to-end API integration where each step is done one by one and the last step really integrates the API. This is the heart of the product: learning by doing, not reading.
- **Practice**: questions after every concept, plus a daily practice set.
- **Focus**: from the answers and the career goal, the app says which concepts to work on today, and why.

## How content gets in
Claude Code subagents run on the owner's laptop, about every two days. They research what is trending and being asked for (case studies, engineering blogs, job posts), write structured content, and seed a database. The website (Next.js, probably Vercel) only reads the course from that database, so seeding updates the site.

## Constraints
Solo owner, still prototyping, everything must be free. Cheap and dirty beats polished.

## Folder
- `prototypes/` throwaway HTML design options, all driven by `prototypes/data.js`
- `research/` findings
- `content/` researched course content as JSON, to be seeded later
