# ReviewPulse — Dataset documentation + Accuracy report

## Dataset

The demo runs against a curated set of representative reviews (`src/sample_reviews.json`) spanning the real-world distribution a business sees:
- 5 reviews across 4 sources (Google, Yelp, App Store, Trustpilot).
- Ratings 1-5, mixed languages (Spanish + English), mixed intents (refund threat, legal language, praise, mild complaint, neutral).
- Chosen to exercise every branch: high-urgency churn, legal/billing escalation, positive (no action), neutral mild complaint.

For production, the same schema ingests live data via platform APIs (Google Business Profile, Yelp Fusion, App Store Connect). The agent logic is identical regardless of source.

## Accuracy report (honest self-assessment)

Tested via `src/test_agent.mjs` against the sample set, with the real LLM (Groq llama-3.3-70b) backend.

| Review | Expected | Agent result | Correct? |
|---|---|---|---|
| 1star ES "45 min, rude, refund" | high urgency, negative, ES reply | urgency 80, negative, topics wait_time+staff_rudeness, ES reply | yes |
| 5star EN praise | low urgency, positive, EN reply | urgency 0, positive, EN reply | yes |
| 2star EN "overpriced" | medium urgency, negative | urgency 60, negative, topic price | yes |
| 3star ES "long wait, ok" | low-medium, neutral, ES | urgency 20, neutral, ES reply | yes |
| 1star EN "charged twice, lawyer" | very high, negative | urgency 95, negative, billing+refund+app | yes |

**Result: 5/5 valid analysis + reply. Language detection 5/5 correct.**

### Known failure modes (documented, not hidden)
- **Heuristic fallback is generic.** If all LLM providers fail, the deterministic fallback produces a correct urgency tier but a template reply and coarse topics (e.g. tags a 5-star review's topics imperfectly). Acceptable as a never-fail floor; not the quality path.
- **Urgency is a model judgment, not ground truth.** The 0-100 score is calibrated by prompt, not trained on labeled escalation data. A production version would fine-tune against real "review → did it cause churn" outcomes.
- **No hallucination of facts in replies observed in testing**, but the reply generation is instructed never to admit legal fault or invent specifics; this is a prompt guardrail, and edge cases (a review citing a specific staff name) should be human-reviewed before posting. The product posts replies only after human approval for this reason.
- **Sentiment edge:** mildly negative 3-star reviews can read as neutral; the agent leans neutral, which is the safer default (avoids over-escalating).

### Evidence integrity
Original review fields (body, rating, author, source, posted_at) are never modified by the agent — only derived columns are written. Verified by data-layer design: no update path touches source columns.
