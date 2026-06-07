# ReviewPulse — Architecture

## System diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│  REVIEW SOURCES                                                      │
│  Google Business · Yelp Fusion · App Store Connect · Trustpilot     │
└───────────────┬─────────────────────────────────────────────────────┘
                │  scraper workers (multi-region: us-east, eu-west, sa-east)
                │  concurrent writes
                ▼
┌─────────────────────────────────────────────────────────────────────┐
│  AMAZON AURORA DSQL  (the hero)                                      │
│  active-active · multi-region · strongly consistent · serverless    │
│  tables: businesses, reviews                                        │
│  handles concurrent multi-region ingest with no single-writer lock  │
└───────────────┬─────────────────────────────────────────────────────┘
                │  read unprocessed / write analysis
                ▼
┌─────────────────────────────────────────────────────────────────────┐
│  REVIEWPULSE AGENT  (Node)                                          │
│  per review → sentiment · urgency(0-100) · topics · on-brand reply  │
│  language auto-detect (ES/EN) · resilient LLM chain:               │
│      Groq llama-3.3-70b → Cerebras → Mistral → deterministic        │
└───────────────┬─────────────────────────────────────────────────────┘
                │  JSON over HTTP
                ▼
┌─────────────────────────────────────────────────────────────────────┐
│  NEXT.JS UI on VERCEL                                               │
│  triage feed (red/amber/green) · trends rollup · one-click replies  │
└─────────────────────────────────────────────────────────────────────┘
```

## Trust / security boundaries

- **Data integrity:** review rows are append-only on ingest; the agent only UPDATEs the AI-derived columns (sentiment/urgency/topics/reply), never the original review body, rating, or author. Original review text is immutable after ingest.
- **Architectural vs prompt guardrails:** the agent has no tool to delete or rewrite source reviews — the data layer (`store.mjs`) exposes only `insertReview` (append) and `saveAnalysis` (update of derived columns). This is an architectural guarantee, not a prompt instruction.
- **Secrets:** LLM API keys are environment variables, never in code or the repo (verified: key file is git-ignored). DSQL auth uses short-lived IAM tokens in production.
- **No PII leaves the system:** review text is public data; the agent runs analysis and stores results in the customer's own DSQL instance. No third-party AI training on customer data (free-tier inference, no data-retention contract assumed — documented as a production hardening item).

## Backend selection (the swap)

`src/store.mjs` picks the backend at boot:
- `DATABASE_URL` unset → SQLite (`db.mjs`), local dev.
- `DATABASE_URL` set → Aurora DSQL (`db_aurora.mjs`), production.

Identical function signatures across both, so `server.mjs` is backend-agnostic. Moving from local to DSQL is a deploy-config change, not a rewrite.
