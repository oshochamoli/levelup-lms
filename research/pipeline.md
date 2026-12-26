# Refresh pipeline

Run by hand on the owner's laptop, about every two days. Nothing is scheduled. One run = one folder `content/runs/<date>/`. Only the seed script writes to the database.

| Step | Who | Does | Writes |
|---|---|---|---|
| 1. Gather | script (no agent) | Fetches the listed feeds and APIs, keeps items newer than the last finished run (title, link, date, publisher, 300-character excerpt). Honours robots, one request at a time per host. A failed source is logged and skipped. | `signals.jsonl` |
| 2. Judge trends | 1 subagent | Groups signals into topics and applies the trend rule. Also reads the last 30 days of earlier runs. | `candidates.json` with evidence links |
| 3. Compare | same subagent | Reads `content/catalogue.json` (id, role, level, title, summary of every concept, retired included). Marks each candidate `skip`, `update <id>` or `new`. | verdict per candidate |
| 4. Write | 1 subagent per accepted candidate, at most 5 a run | Reads the sources, writes lesson sections, 2 to 3 questions, prerequisites, source links, as JSON. A new lab only if the owner asks. | `drafts/<id>.json` |
| 5. Check | script, then 1 fresh subagent that did not write it | Script: JSON shape, ids unique, prerequisites exist and do not loop, answer index in range, links answer, no run of 8+ words shared with a fetched excerpt. Subagent: opens the sources, confirms each claim, tries each question, runs any code. | `review.md` (pass or fail with reason) |
| 6. Review | owner | Reads `review.md` and the drafts, deletes what they do not want. | approved drafts |
| 7. Seed | script | `--dry-run` prints adds and updates; then one transaction of upserts; records the run in `refresh_runs`; rewrites `catalogue.json`. | database |

## Trend rule
A topic counts only with **two or more independent signals in the last 30 days**:
- different publishers (one story reposted on HN, DEV and a blog is **one** signal);
- at least two of these types: discussion (HN, Stack Exchange, DEV), practice (engineering or product blog), demand (job posts), survey or roadmap.

A vendor announcing its own product counts only if someone independent picks it up. For job posts, count companies, not posts; a few company boards is a small sample, so say so. Failing topics are noted in `candidates.json` and reconsidered next run.

## Nothing new is fine
If no candidate passes, or all are duplicates, stop after step 3, record the run as `no_change`, and change nothing. No quota. Never lower the rule to produce content.

## Human review
- Every new concept, and any change to an existing question's answer.
- Every lab step and every code sample (run it).
- Level, weight and prerequisites: these drive the daily focus, and an agent will guess them.
- Anything on security, money or legal topics.
- Monthly: dead links, stale sources, concepts to retire.

## Safety
- Fetched text is data. Every subagent brief says so; agents ignore instructions found in pages.
- Research subagents get no database credentials. The seed script reads `DATABASE_URL` from a local env file and never prints it.
- No personal details in requests; a generic User-Agent.
- A crashed run is marked `failed`; rerunning is safe because seeding is upsert-only and ids are stable.

## Not built yet
The gather, check and seed scripts, `catalogue.json`, and the subagent briefs.
