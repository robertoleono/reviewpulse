// Vercel serverless function: POST /api/analyze-business
// Analyze + persist a provided batch of reviews (or the sample set) for a business.
import { analyzeReview } from '../src/agent.mjs';
import * as db from '../src/store.mjs';
import { readFileSync } from 'node:fs';

const sample = JSON.parse(readFileSync(new URL('../src/sample_reviews.json', import.meta.url)));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
  try {
    const { businessName, brandVoice, reviews } = req.body || {};
    const bid = await db.upsertBusiness({ name: businessName || 'My Business', brandVoice });
    const items = reviews && reviews.length ? reviews : sample;
    const out = [];
    for (const r of items) {
      const rid = await db.insertReview(bid, r);
      const a = await analyzeReview(r, brandVoice || `professional, ${businessName}`);
      await db.saveAnalysis(rid, a);
      out.push({ ...r, analysis: a });
    }
    res.status(200).json({ ok: true, businessId: bid, reviews: out, stats: await db.stats(bid), trends: await db.trends(bid) });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
}
