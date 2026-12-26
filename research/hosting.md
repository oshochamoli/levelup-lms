# Free hosting and database (vendor pages read 2026-12-26)

## Recommendation

**Use Vercel Hobby with Neon Free. Fall back to Cloudflare Workers with D1.** Both cost $0 at this size.

- **Why Neon:** an idle database sleeps and [wakes by itself in a few hundred ms](https://neon.com/faqs/does-neon-pause-inactive-projects). Nothing to restore by hand, and [no card](https://neon.com/pricing.md).
- **Why not Supabase:** a free project [pauses after low activity over 7 days](https://supabase.com/docs/guides/platform/free-project-pausing) and needs a manual **Resume** click. A seed is database activity, but the docs say "typically a few user requests to the database each day" keeps a project awake. A burst every two days is less than that, so **do not count on seeding to keep it alive**.
- **Why Vercel:** it runs Next.js with no adapter, and the limits are far above this usage.
- **The Vercel trap:** the [Terms (updated 2026-10-19)](https://vercel.com/legal/terms) say Hobby is for "personal or non-commercial use" only. Before charging money or running ads, move to Pro ([$20/month platform fee](https://vercel.com/pricing.md)) or move to the fallback.
- **A second Vercel term:** on Hobby, Vercel [may use and share your content for AI model training](https://vercel.com/legal/terms). You can opt out in team settings.

**You outgrow it when any of these happens:**

| Trigger | What to do |
| --- | --- |
| You charge money or run ads | Vercel Pro, or Cloudflare |
| Database passes [1 GB](https://neon.com/docs/introduction/plans) (writes start failing) | Neon paid plan (usage-based, [no monthly minimum](https://neon.com/pricing.md)) |
| Database compute passes [100 CU-hours a month](https://neon.com/docs/introduction/plans), about 400 hours awake at 0.25 CU (compute suspends until next month) | Cache more, or pay. A pinger or cron that hits the DB more often than every 5 minutes would use this up |
| Database traffic out passes [5 GB a month](https://neon.com/docs/introduction/plans) (compute suspends) | Cache course pages, or pay |
| Vercel passes [100 GB transfer, 1M invocations or 4 CPU-hours](https://vercel.com/docs/plans/hobby) (the feature can stay paused [30 days](https://vercel.com/docs/limits/fair-use-guidelines)) | Vercel Pro |
| You need more than [6 hours of restore history](https://neon.com/docs/introduction/plans) | Scheduled `pg_dump`, or pay |

**Fallback: Cloudflare Workers with D1.** No pausing, [7 days of point-in-time restore](https://developers.cloudflare.com/d1/reference/time-travel/), [free static asset requests](https://developers.cloudflare.com/workers/platform/pricing/). The costs: [10 ms CPU per request](https://developers.cloudflare.com/workers/platform/limits/) is tight for server rendering, Cloudflare's recommended [Next.js path (vinext) is in beta](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/), D1 is SQLite (so switching from Postgres means rewriting queries), and there is no built-in login. If only the hosting has to move, keep Neon and move just the site.

## Hosting

| | Vercel Hobby | Cloudflare Workers Free | Netlify Free | Render Free |
| --- | --- | --- | --- | --- |
| Requests | [1M invocations, 1M CDN requests/month](https://vercel.com/pricing) | [100,000/day](https://developers.cloudflare.com/workers/platform/limits/); [static assets unlimited](https://developers.cloudflare.com/workers/platform/pricing/) | [2 credits per 10k](https://www.netlify.com/pricing/) | No request cap listed; [750 instance hours/month](https://render.com/docs/free) |
| Compute | [4 CPU-hours, 360 GB-hours/month](https://vercel.com/docs/plans/hobby) | [10 ms CPU/request, 128 MB](https://developers.cloudflare.com/workers/platform/limits/) | [10 credits per GB-hour](https://www.netlify.com/pricing/) | [750 hours/month](https://render.com/docs/free) |
| Bandwidth | [100 GB/month](https://vercel.com/docs/plans/hobby) | Not metered on the [pricing page](https://developers.cloudflare.com/workers/platform/pricing/) | [20 credits/GB](https://www.netlify.com/pricing/): 15 GB at most from [300 credits](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/); each production deploy costs 15 | [Monthly allowance](https://render.com/docs/free) |
| Cached pages (ISR) | [1M reads, 200K writes/month](https://vercel.com/pricing) | [Supported](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/), needs cache setup | Not checked | Runs as a Node server |
| Idle | Serverless; no manual wake-up | [No cold starts](https://www.cloudflare.com/plans/developer-platform/) (vendor claim) | Serverless | [Sleeps after 15 min, about 1 min to wake](https://render.com/docs/free) |
| At the limit | [Paused (503), usually 30 days](https://vercel.com/docs/functions/usage-and-pricing); [does not resume by itself](https://vercel.com/docs/limits/fair-use-guidelines) | [Errors until 00:00 UTC](https://developers.cloudflare.com/workers/platform/limits/) | [All sites paused until next cycle; never charged](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) | [Suspended; bandwidth overage is billed if a card is on file](https://render.com/docs/free) |
| Card | Not stated | Not stated | Not stated for Free | [Optional](https://render.com/docs/free) |
| Commercial use | [**Not allowed**](https://vercel.com/legal/terms) | No ban found | No ban found in [terms](https://www.netlify.com/pdf/self-serve-subscription-agreement.pdf) | No ban found; vendor says [not for production](https://render.com/docs/free) |
| Built-in auth | No end-user auth ([Vercel Authentication](https://vercel.com/docs/plans/hobby) only protects deployments) | No | Not checked | No |

Also looked at: [Firebase App Hosting](https://firebase.google.com/docs/app-hosting/costs) needs the pay-as-you-go plan, so it can charge.

## Databases

| | Neon Free | Supabase Free | Turso Free | Cloudflare D1 Free | Firestore (free quota) | MongoDB Atlas Free |
| --- | --- | --- | --- | --- | --- | --- |
| Type | Postgres | Postgres | SQLite | SQLite | Document | Document |
| Storage | [1 GB/project, 100 projects](https://neon.com/docs/introduction/plans) | [500 MB, 2 projects](https://supabase.com/pricing) | [5 GB, 100 databases](https://turso.tech/pricing) | [500 MB each, 10 databases, 5 GB total](https://developers.cloudflare.com/d1/platform/limits/) | [1 GiB, 1 database](https://firebase.google.com/docs/firestore/quotas) | [0.5 GB](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) |
| Compute / requests | [100 CU-hours/project/month, up to 2 CU](https://neon.com/docs/introduction/plans) | [Shared CPU, 500 MB RAM](https://supabase.com/pricing) | [500M rows read, 10M written/month](https://turso.tech/pricing) | [5M rows read, 100k written/day](https://developers.cloudflare.com/d1/platform/pricing/) | [50k reads, 20k writes/day](https://firebase.google.com/docs/firestore/quotas) | [Throughput caps](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) |
| Bandwidth | [5 GB/month](https://neon.com/docs/introduction/plans) | [5 GB + 5 GB cached](https://supabase.com/pricing) | [3 GB syncs](https://turso.tech/pricing) | No charge listed | [10 GiB/month](https://firebase.google.com/docs/firestore/quotas) | [Rolling cap](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) |
| Idle | [Sleeps after 5 min, wakes itself](https://neon.com/docs/introduction/plans); [no pausing](https://neon.com/faqs/does-neon-pause-inactive-projects) | [**Pauses**, manual resume within 1 year](https://supabase.com/docs/guides/platform/free-project-pausing) | [Archived after 10 days, manual unarchive](https://docs.turso.tech/cli/group/unarchive) | No pause documented | No pause documented | [Paused after 30 days with no connections](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) |
| At the limit | [Compute suspends or writes fail; no data deleted](https://neon.com/docs/introduction/plans) | [Grace period, then restricted (read-only, 402, pause)](https://supabase.com/docs/guides/platform/billing-faq) | [Overages billed only once enabled](https://turso.tech/pricing) | [Queries error until 00:00 UTC; full storage blocks inserts](https://developers.cloudflare.com/d1/platform/pricing/) | [Billing must be on to go over](https://firebase.google.com/docs/firestore/quotas) | [Throttled at the caps](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) |
| Card | [No](https://neon.com/pricing.md) | Not stated | [No](https://turso.tech/pricing.md) | Not stated | Not needed for [free quota](https://firebase.google.com/docs/firestore/quotas) | Not checked |
| Built-in auth | [Yes, 60k monthly users](https://neon.com/docs/auth/overview) | [Yes, 50k monthly users](https://supabase.com/pricing) | No | No | Separate Firebase Auth product (not checked) | Not checked |
| Backups | [6 h history, 1 manual snapshot](https://neon.com/docs/introduction/plans) | [**None automatic**](https://supabase.com/pricing); [export yourself](https://supabase.com/docs/guides/platform/backups) | [1 day restore](https://turso.tech/pricing) | [7 days restore](https://developers.cloudflare.com/d1/platform/limits/) | [Need billing](https://firebase.google.com/docs/firestore/quotas) | Not checked |

[Render's free Postgres](https://render.com/docs/free) is ruled out: it expires 30 days after creation.

## Refreshing the site after a seed

The simplest way is one protected route that the seed script calls last. [`revalidatePath('/', 'layout')`](https://nextjs.org/docs/app/api-reference/functions/revalidatePath) invalidates all cached data, so no cache tags are needed, and it works when pages read the database directly.

```ts
// app/api/revalidate/route.ts
import { revalidatePath } from 'next/cache'

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 })
  }
  revalidatePath('/', 'layout')
  return Response.json({ revalidated: true })
}
```

```bash
curl -fsS -X POST "$SITE_URL/api/revalidate" -H "Authorization: Bearer $REVALIDATE_SECRET"
```

- Pages regenerate [on the next visit](https://nextjs.org/docs/app/api-reference/functions/revalidatePath), not at the moment of the call.
- Add `export const revalidate = 86400` to course pages as a safety net if a call is missed ([ISR guide](https://nextjs.org/docs/app/guides/incremental-static-regeneration)).
- Keep learner answers and scores out of cached pages; render them per request.
- If you later want to refresh only some pages, use tags with [`revalidateTag(tag, { expire: 0 })`](https://nextjs.org/docs/app/api-reference/functions/revalidateTag). The one-argument form is deprecated.

## Go-live checklist

1. Create a Neon project (the owner does this) in the same region as the site's functions. Vercel's [default is `iad1`, US East](https://vercel.com/docs/regions); change both together if learners are elsewhere.
2. Put the pooled connection string in `.env.local` and in Vercel's environment variables, never in git. The build needs it too.
3. Create the tables, then run the seed from the laptop.
4. Add the revalidate route, set `REVALIDATE_SECRET` in both places, and make the seed script call it last.
5. Create the Vercel Hobby project and deploy. Set the AI training opt-out in team settings.
6. Test: seed one visible change, reload twice, and confirm it shows without a redeploy.
7. Leave the database idle for over 5 minutes and confirm the first learner write still succeeds.
8. Take a `pg_dump` before each seed (it [counts toward the 5 GB transfer](https://neon.com/docs/introduction/plans)).
9. When login is needed, try [Neon's managed auth](https://neon.com/docs/auth/overview).
10. Before any payment or ad goes live, leave Hobby.

## Not confirmed

- Whether Vercel Hobby, Cloudflare, Netlify or Supabase ask for a card at sign-up.
- Vercel's detailed list of what counts as commercial (payments, ads, donations): the current [fair use page](https://vercel.com/docs/limits/fair-use-guidelines) no longer contains it. Only the Terms sentence was read.
- Cloudflare's commercial-use terms: no ban was seen, but the self-serve agreement itself was not read.
- Whether Neon ever deletes long-dormant free projects: no policy found.
- Nothing here was tested by deploying. That includes Next.js fitting in Cloudflare's 10 ms CPU limit.
