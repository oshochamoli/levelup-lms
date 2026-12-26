# Sources (checked 2026-12-26)

**T** = trend signal (what is being talked about or asked for). **M** = teaching material (read it, then explain in our own words). "Answered" means the URL returned HTTP 200 today to a plain script. Terms marked *not read* are unverified: treat as all rights reserved.

## Rights rule
1. Write every explanation, example, question and lab ourselves. Link to the source. Never copy text, images, diagrams or question banks.
2. A trend signal gives us a topic, not wording. Store title, link and date, not article bodies.
3. Open licences below allow more, with credit and a link: **CC BY** (reuse and adapt), **CC BY-SA** (adapted text must carry the same licence), **NC** (no commercial use), **ND** (no adapted versions). Even then, default to rule 1, so no page inherits a licence by accident.
4. Obey robots.txt and API limits. If a site blocks bots or forbids reuse, do not fetch it.

This is a working rule, not legal advice.

## Use these

| # | Source (page) | Feed / API | Answered | Newest item | Role | Good for | Reuse / robots limit |
|---|---|---|---|---|---|---|---|
| 1 | [web.dev](https://web.dev/case-studies) (Google case studies) | [blog feed](https://web.dev/static/blog/feed.xml); [case-study index](https://web.dev/case-studies/llms.txt) | yes | blog 12-14; case studies: date unknown, many old | dev, pe | M | CC BY 4.0 on articles, Apache 2.0 code ([Google site policies](https://developers.google.com/terms/site-policies)) |
| 2 | [Google Cloud customer stories](https://cloud.google.com/customers) | [RSS](https://cloudblog.withgoogle.com/topics/customers/rss/) | yes | 12-18 | pe, pm | M, T | All rights reserved assumed; vendor marketing |
| 3 | [DORA](https://dora.dev/research/) | [RSS](https://dora.dev/index.xml) (stale) | yes | feed 2024; page current year unverified | all | M | CC BY 4.0 |
| 4 | [Google Engineering Practices](https://google.github.io/eng-practices/) | [GitHub commits](https://api.github.com/repos/google/eng-practices/commits) | yes | 2024-09 | dev | M (code review) | CC BY 3.0 |
| 5 | [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/) | [GitHub commits](https://api.github.com/repos/OWASP/CheatSheetSeries/commits) | yes | 12-26 | dev, pe | M (security) | CC BY-SA 4.0 |
| 6 | [MDN](https://developer.mozilla.org/) | [commits](https://api.github.com/repos/mdn/content/commits); [blog RSS](https://developer.mozilla.org/en-US/blog/rss.xml) | yes | commits 12-24; blog 06-15 | dev, pe | M | Prose CC BY-SA 2.5; robots blocks site `/api/` |
| 7 | [Cloudflare docs](https://developers.cloudflare.com/) and [blog](https://blog.cloudflare.com/) | [docs commits](https://api.github.com/repos/cloudflare/cloudflare-docs/commits); [blog RSS](https://blog.cloudflare.com/rss/) | yes | 12-25 / 12-23 | dev, pe | M, T | Docs CC BY 4.0; blog not read |
| 8 | [System Design Primer](https://github.com/donnemartin/system-design-primer) | [commits](https://api.github.com/repos/donnemartin/system-design-primer/commits) | yes | 2026-03 | dev | M | CC BY 4.0 |
| 9 | [GitLab Handbook, Product](https://handbook.gitlab.com/handbook/product/) | page; [company blog feed](https://about.gitlab.com/atom.xml) | yes | page 12-15; blog 12-22 | pm, pe | M (real PM process) | Handbook CC BY-SA 4.0 |
| 10 | [PostHog](https://posthog.com/) handbook, docs, blog | [RSS](https://posthog.com/rss.xml); [commits](https://api.github.com/repos/PostHog/posthog.com/commits) | yes | 12-25 | pe, pm | M, T | Repo `/contents/` is MIT; the rest of the site says do not copy |
| 11 | [Stack Overflow Developer Survey 2026](https://survey.stackoverflow.co/2026) | page and data download | yes | 2026 edition | dev, pe | T (yearly) | Data ODbL 1.0 |
| 12 | [Stack Exchange API](https://api.stackexchange.com/docs): Stack Overflow, pm.stackexchange | [hot questions](https://api.stackexchange.com/2.3/questions?order=desc&sort=hot&site=stackoverflow) | yes | 12-26 / 12-23 | dev, pm | T (what people ask) | CC BY-SA; per-IP daily quota without a key |
| 13 | [Hacker News](https://news.ycombinator.com/) | [Algolia API](https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points%3E100); [official API](https://github.com/HackerNews/API) | yes | 12-26 | all | T | Links and titles only; comments belong to authors |
| 14 | HN "Who is hiring" | [Algolia API](https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring) | yes | 12-26 | all | T (job asks) | As above |
| 15 | [GitHub trending](https://github.com/trending) | no official feed; use [search API](https://api.github.com/search/repositories?q=created:%3E2026-12-12&sort=stars) | yes | 12-26 | dev, pe | T | 60 requests/hour unauthenticated (search is lower); use the API, not the page |
| 16 | [GitHub public roadmap](https://github.com/github/roadmap) | [issues API](https://api.github.com/repos/github/roadmap/issues?sort=updated) | yes | 12-15 | pm | T, M (real roadmap) | Link only |
| 17 | Job boards on Greenhouse ([Stripe](https://boards-api.greenhouse.io/v1/boards/stripe/jobs), [GitLab](https://boards-api.greenhouse.io/v1/boards/gitlab/jobs)) | public JSON ([docs](https://developers.greenhouse.io/job-board.html)) | yes | 12-24 | all | T (skills asked for) | Count skills; do not republish posts. Swap in any company |
| 18 | Job board on Ashby ([PostHog](https://api.ashbyhq.com/posting-api/job-board/posthog)) | public JSON ([docs](https://developers.ashbyhq.com/docs/public-job-posting-api)) | yes | 12-21 | pe | T ("product engineer" posts) | As above |
| 19 | [Arbeitnow jobs](https://www.arbeitnow.com/) | [API](https://www.arbeitnow.com/api/job-board-api) | yes | 12-26 | all | T | API terms: link back; commercial use needs agreement; mostly Europe |
| 20 | [DEV](https://dev.to/) | [API](https://dev.to/api/articles?top=7) | yes | 12-22 | dev, pe | T | Authors keep copyright; quality varies |
| 21 | [AWS Architecture Blog](https://aws.amazon.com/blogs/architecture/) | [RSS](https://aws.amazon.com/blogs/architecture/feed/) | yes | 12-23 | dev | M, T | Site terms forbid data-mining tools and copying: feed titles and links only |
| 22 | [GitHub Engineering](https://github.blog/engineering/) | [RSS](https://github.blog/engineering/feed/) | yes | 12-22 | dev | M, T | Not read |
| 23 | [Netflix TechBlog](https://netflixtechblog.com/), [Meta](https://engineering.fb.com/), [Slack](https://slack.engineering/), [Dropbox](https://dropbox.tech/), [Stripe](https://stripe.com/blog) | [Netflix](https://netflixtechblog.com/feed), [Meta](https://engineering.fb.com/feed/), [Slack](https://slack.engineering/feed/), [Dropbox](https://dropbox.tech/feed), [Stripe](https://stripe.com/blog/feed.rss) | all yes | 12-21, 12-21, 12-09, 12-23, 12-18 | dev | M, T | All rights reserved or not read |
| 24 | [Martin Fowler](https://martinfowler.com/) | [Atom](https://martinfowler.com/feed.atom) | yes | 12-21 | dev, pe | M | Copyright; link only |
| 25 | [Product Talk](https://www.producttalk.org/) | [RSS](https://www.producttalk.org/rss/) | yes | 12-16 | pm, pe | M, T (discovery) | Terms not found |
| 26 | [SVPG](https://www.svpg.com/articles/) | [RSS](https://www.svpg.com/feed/) | yes | 11-06 | pm | M | All rights reserved |
| 27 | [Lenny's Newsletter](https://www.lennysnewsletter.com/), [PostHog newsletter](https://newsletter.posthog.com/) | [RSS](https://www.lennysnewsletter.com/feed), [RSS](https://newsletter.posthog.com/feed) | yes | 12-23, 12-21 | pm, pe | T (titles only) | Substack terms forbid crawling and copying. Owner to decide whether reading the RSS is acceptable; partly paywalled |
| 28 | [InfoQ](https://www.infoq.com/), [Pragmatic Engineer blog](https://blog.pragmaticengineer.com/) | [RSS](https://www.infoq.com/feed/), [RSS](https://blog.pragmaticengineer.com/rss/) | yes | 12-26, 12-17 | dev | T | Copyright; titles and links |

Also answered and usable as extras: [Google Research blog](https://research.google/blog/rss/) (12-23), [Google Testing blog](https://testing.googleblog.com/feeds/posts/default) (10-05), [Google Developers blog](https://developers.googleblog.com/feeds/posts/default/) (feed has no item dates), [Spotify Engineering](https://engineering.atspotify.com/feed) (11-27), [Intercom](https://www.intercom.com/blog/feed) (10-07), [Scrum Guide](https://scrumguides.org/) (CC BY-SA 4.0, 2020 text), [Google SRE book](https://sre.google/sre-book/table-of-contents/) (CC BY-NC-ND: link, never adapt).

Dates without a year are 2026.

## Avoid

| Source | Why |
|---|---|
| LinkedIn (jobs and posts) | robots disallows all bots, naming Claude's; user agreement bans scraping |
| Indeed | 403 to scripts |
| Glassdoor (interview questions) | terms page 403; do not scrape or reuse |
| LeetCode | discuss 403; terms ban crawling and scraping |
| Reddit | feed 404 today; robots disallows all |
| roadmap.sh | licence forbids reuse; terms ban any automated access. Do not copy its roadmaps |
| Nielsen Norman Group | copyright page forbids copying; a human may read and link |
| Pragmatic Engineer newsletter (Substack) | robots blocks ClaudeBot (the free blog in row 28 does not) |
| Lobsters | robots disallows unlisted bots and says `ai-input=no` |
| Mind the Product | feed redirects into `/api/`, which robots disallows; terms forbid redistribution |
| RemoteOK | robots blocks ClaudeBot |
| Remotive | robots disallows `/api/*`; feed terms limit reuse |
| Basecamp Shape Up, books, paid courses | all rights reserved: link only, never fetch in bulk |
| Medium tag feeds | feed answers, but terms page 403 (not read) and quality is low |

Note: the research probe made one request each to LinkedIn, Indeed, Glassdoor, LeetCode, Lobsters, Mind the Product, RemoteOK, Remotive and the Pragmatic newsletter before their rules were read. The refresh must not.

## Gaps
- Product engineering has few dedicated sources: rows 1, 2, 10, 18, 25 carry it.
- "Interview questions being asked" has no clean open source. Infer from job posts and Stack Exchange; write our own questions.
- `prototypes/data.js` cites Stripe, Evan Miller ([feed](https://www.evanmiller.org/news.xml) newest 2024-08) and Shape Up. Links are fine; those three lesson texts should be confirmed as our own wording.
