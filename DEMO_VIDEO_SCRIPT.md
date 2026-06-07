# ReviewPulse — demo video script (target: under 3 min)
> Screencast + voice narration (AI voice OK, English). Pre-recorded and edited so
> nothing fails live. Show the product working against real review data.

## Shot list / timing

**0:00-0:20 — The hook (problem)**
[Screen: the ReviewPulse landing, clean dark UI]
VO: "Every business lives or dies by its reviews. One angry review left unanswered, and the next customer walks. But no owner can watch Google, Yelp, and the App Store all day. ReviewPulse does it for them — in real time."

**0:20-0:50 — The 30-second wow**
[Type "Sunrise Dental", click "Pull and analyze reviews". Reviews stream in, cards appear.]
VO: "Watch. We pull this business's reviews. In seconds, the agent scores every one for urgency. This 1-star — 'I waited 45 minutes, the receptionist was rude, I want a refund' — jumps to the top, flagged red: reply now, urgency 80."

**0:50-1:20 — Respond, on-brand, any language**
[Expand the María card; highlight the suggested reply in Spanish.]
VO: "And it already wrote the reply — warm, specific, on-brand, and in Spanish, because the review was in Spanish. The owner reads it, clicks, done. The 5-star praise? Marked green, low urgency. No noise."

**1:20-1:45 — Surface the trend**
[Point at the Trends bar.]
VO: "It doesn't just handle one review. It surfaces the pattern — three wait-time complaints this week. Now the owner fixes the cause, not just the symptom."

**1:45-2:20 — Aurora DSQL is the hero**
[Cut to architecture diagram; then terminal showing reviews persisted + re-read.]
VO: "Under the hood, reviews stream from many platforms, many regions, all at once. They land in Amazon Aurora DSQL — active-active, multi-region, strongly consistent, serverless. That concurrent write workload is exactly what DSQL is built for. The data persists, the trends compound. This is the spine of the product."

**2:20-2:45 — Business + close**
[Show pricing: Free / $39 Pro / $99 Agency.]
VO: "ReviewPulse is self-serve: a business types its name and sees its own un-answered reviews in 30 seconds. Free to start, 39 dollars a month for unlimited. Built on Vercel and Aurora DSQL. ReviewPulse — turn every review into action, in real time."

## Production notes
- Record the real local app (looks identical to deployed). No mockups.
- AI voice: edge-tts or ElevenLabs, English, calm confident pace.
- Keep cuts tight; the "reviews streaming in" moment is the emotional peak — let it breathe 2-3 sec.
- Captions burned in (judges often watch muted).
- Export 1080p, under 3 min, upload unlisted YouTube.
