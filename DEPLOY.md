# ReviewPulse — Deploy checklist (H0 submission)
> The only steps that need Roberto (his accounts/credentials). Everything else is done.
> Done at the end, all at once. ~45-60 min.

## Prereqs (Roberto, one-time)
- [ ] AWS account — needs any personal Colombian debit card (Visa/MC) for signup verification ($1 hold, refunded). NOT an LLC, NOT a company card. Bancolombia/Nequi/Nubank debit works.
- [ ] Claim the H0 participant credits: register on h01.devpost.com → resources page → fill the $100 AWS credits form (deadline Jun 26, 12pm PT).
- [ ] Vercel account (free, GitHub login).
- [ ] Devpost account (free) to submit.

## Step 1 — Aurora DSQL cluster (AWS console, ~10 min)
- [ ] AWS console → Aurora DSQL → Create cluster (single-region is fine for the demo; mention multi-region as the production design).
- [ ] Note the endpoint. Build the `DATABASE_URL` (Postgres connection string with the DSQL endpoint + IAM auth token as password).
- [ ] DSQL free tier (100K DPUs/mo) + $100 credits cover the whole hackathon at ~$0 real cost.

## Step 2 — point the app at DSQL (me, 5 min)
- [ ] `npm i pg` (already in plan; adapter `db_aurora.mjs` is written and waiting).
- [ ] Set `DATABASE_URL` → `store.mjs` auto-selects Aurora. Run once locally against DSQL to create tables + smoke test.

## Step 3 — frontend on Vercel (DONE structurally; just needs Roberto login)
- [x] Serverless structure built: `/api/*.mjs` functions (demo-business, analyze-business, logs) + `/public/index.html` + `vercel.json`. Verified: all functions load, handlers resolve deps.
- [x] `pg` dependency in package.json for Aurora. Backend selector verified both ways.
- [ ] Roberto: `npx vercel login` (GitHub), then `npx vercel deploy --prod` from the project dir.
- [ ] On Vercel dashboard, set env vars: `DATABASE_URL` (Aurora DSQL), `GROQ_API_KEY`, `CEREBRAS_API_KEY`.
- [ ] Confirm the live URL loads + the demo runs end-to-end against DSQL.
- NOTE: in serverless, SQLite won't persist (ephemeral disk) — `DATABASE_URL` (Aurora DSQL) is REQUIRED for the deployed version. Local dev keeps using SQLite automatically.

## Step 4 — the 8 deliverables (me, mostly done)
- [x] Code repo (public, MIT) — ready to push to GitHub.
- [ ] Demo video <3 min — script ready (DEMO_VIDEO_SCRIPT.md); record against the live deploy.
- [x] Architecture diagram — ARCHITECTURE.md.
- [x] Written project description — README.md (maps to Devpost story format).
- [x] Dataset documentation — DATASET_AND_ACCURACY.md.
- [x] Accuracy report — DATASET_AND_ACCURACY.md.
- [ ] Try-it-out instructions — the live Vercel URL + README run steps.
- [x] Required AWS DB use — Aurora DSQL is the core (ARCHITECTURE.md documents it).

## Step 5 — the score accelerator (optional but high-leverage)
- [ ] Get 1 real business using it (free trial). 1 testimonial = the strongest line in the submission.
- [ ] Add pricing + TAM + "real user" evidence to the Devpost writeup (GO_TO_MARKET.md has it).

## Step 6 — submit (Roberto, 5 min)
- [ ] Devpost → submit project → paste repo, video, live URL, writeup. Select track (B2B monetizable). Click submit before Jun 29 5pm PDT.

## Honest note
Winning is ~1-3% even executed well (it's a competition). The artifact is a real, working product either way — that's the point. Multi-shot: the same core can re-submit to Qwen Cloud ($45K, Jul 9) and DeveloperWeek with minor reskin, raising combined odds.
