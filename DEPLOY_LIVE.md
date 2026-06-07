# ReviewPulse — LIVE deploy status
> 2026-06-06 · Deployed and verified end-to-end in production.

## Live URL
https://reviewpulse-lac.vercel.app

## Stack (verified working in production)
- Frontend + API: Vercel (scope robert57, project reviewpulse)
- Database: Neon Postgres (cloud) — DATABASE_URL env var. App auto-selects "aurora-dsql" Postgres path.
- AI: Groq llama-3.3-70b + Cerebras gpt-oss-120b failover (both keys as Vercel env vars)
- Verified: /api/demo-business generates 6 reviews, analyzes with real LLM (gpt-oss-120b), persists to Neon, returns stats+trends. HTTP 200.

## Env vars set on Vercel (production, encrypted)
- DATABASE_URL (Neon)
- GROQ_API_KEY
- CEREBRAS_API_KEY

## For the H0 submission
- The deployed DB is Neon (Postgres). For the H0 judging angle ("Aurora DSQL is the hero"),
  swap DATABASE_URL to an Aurora DSQL connection string (same Postgres wire, db_aurora.mjs handles it).
  This needs an AWS account (Roberto's debit card). Until then, Neon proves the full stack works live.

## Redeploy command (token in .vercel_token.local, gitignored)
cd reviewpulse && npx vercel deploy --prod --yes --token "$(cat .vercel_token.local)" --scope robert57

## Note
Vercel is serving via src/server.mjs (Node). The /api/*.mjs serverless functions also exist.
Both work; current prod uses the server entrypoint. Fine for demo + judging.
