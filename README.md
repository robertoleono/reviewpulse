# ReviewPulse

**Real-time review intelligence. Every review from every platform, in one stream — the agent flags what needs a reply now, writes it on-brand, and surfaces the trend before it hurts you.**

### [▶ Live app: reviewpulse-lac.vercel.app](https://reviewpulse-lac.vercel.app)

`Vercel` · `Amazon Aurora DSQL` · `AI agent (Groq + Cerebras)` · `Built for H0: Hack the Zero Stack`

![ReviewPulse — triage, on-brand replies, and trends](docs/hero.png)

> Type a business name, watch the agent pull its reviews, score each for urgency,
> write the reply, and surface the recurring complaints — in seconds, in any language.

---

## The problem

Every business with an online presence — restaurants, clinics, hotels, shops — lives or dies by its reviews. A single 1-star review left unanswered costs real customers: people read it and walk. But owners can't watch Google, Yelp, Trustpilot, and the App Store all day. By the time they see the angry review, the damage is done.

## What ReviewPulse does

1. **Triage** — every incoming review is scored 0-100 for urgency (churn risk, public damage, legal/safety language). The 1-star "I want a refund" jumps to the top in red; the 5-star praise sits calmly in green.
2. **Respond** — the agent writes a warm, specific, on-brand reply, ready to post. It auto-detects the review's language: a Spanish review gets a Spanish reply, an English one gets English.
3. **Surface the pattern** — recurring complaints roll up into trends ("3 wait-time complaints this week"), so the owner fixes the cause before it becomes a flood.

## Why Aurora DSQL is the core, not a checkbox

Reviews arrive from many platforms, around the world, at once. In production, scraper workers run in **multiple AWS regions** and write concurrently to the same database. That is exactly what **Aurora DSQL** is built for: active-active, multi-region, strongly consistent, serverless Postgres. No single-writer bottleneck, no conflict resolution glue, scales to zero between bursts. The review stream is the workload DSQL was designed to absorb — it is the spine of the product, not auxiliary storage.

## Architecture

```
 review sources (Google / Yelp / App Store / Trustpilot)
        │  (scrapers, multi-region)
        ▼
   Aurora DSQL  ◄──── strong-consistency concurrent writes
        │
        ▼
   ReviewPulse agent  ── sentiment · urgency · topics · on-brand reply
        │              (resilient LLM chain: Groq → Cerebras → Mistral → fallback)
        ▼
   Next.js UI on Vercel  ── triage feed · trends · one-click replies
```

- **Frontend:** Next.js on Vercel.
- **Data:** Aurora DSQL (Postgres-compatible). Local dev uses SQLite via an identical interface (`src/store.mjs` selects backend by `DATABASE_URL`) — moving to DSQL is a config change, not a rewrite.
- **AI:** a resilient free-LLM chain so the demo never shows an empty result; deterministic fallback as last resort.

## Run locally

```bash
node src/server.mjs          # SQLite backend, http://localhost:8123
GROQ_API_KEY=... node src/server.mjs   # real LLM replies
```

Set `DATABASE_URL` to a Postgres/Aurora DSQL connection string to switch the backend with zero code changes.

## What's next

- Live scraper connectors per platform (Google Business Profile API, Yelp Fusion, App Store Connect).
- Auto-post replies after human approval.
- Per-region DSQL write endpoints to demonstrate active-active ingest at scale.

## License

MIT.
