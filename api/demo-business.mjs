// Vercel serverless function: POST /api/demo-business
// Generate plausible reviews for a business, analyze each, persist, return.
// Reuses the same agent + store + generator as the local server (single source of truth).
import { analyzeReview } from '../src/agent.mjs';
import { generateReviews } from '../src/generate_reviews.mjs';
import * as db from '../src/store.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
  try {
    const { businessName, businessType } = req.body || {};
    const gen = await generateReviews(businessName || 'My Business', businessType);
    const brandVoice = `professional, on-brand for ${businessName}`;
    const bid = await db.upsertBusiness({ name: businessName || 'My Business', brandVoice });
    const out = [];
    for (const r of gen.reviews) {
      const rid = await db.insertReview(bid, r);
      const a = await analyzeReview(r, brandVoice);
      await db.saveAnalysis(rid, a);
      out.push({ ...r, analysis: a });
    }
    res.status(200).json({ ok: true, businessId: bid, reviews: out, stats: await db.stats(bid), trends: await db.trends(bid), sampleData: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
}
