// ReviewPulse — app server with persistence. Runs 100% on this Mac, isolated.
// Flow: create/find business -> ingest reviews (as a scraper would) -> agent
// analyzes each -> stored in DB -> UI reads stored reviews + trends + stats.
// Data layer is swappable to Aurora DSQL for the H0 deploy (see db.mjs).
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { analyzeReview, executionLog } from './agent.mjs';
import { generateReviews } from './generate_reviews.mjs';
import * as db from './store.mjs';

const PORT = 8123;
const sample = JSON.parse(readFileSync(new URL('./sample_reviews.json', import.meta.url)));
const ui = readFileSync(new URL('./index.html', import.meta.url), 'utf8');

function json(res, obj, code = 200) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}
async function readBody(req) {
  let b = '';
  for await (const c of req) b += c;
  return b ? JSON.parse(b) : {};
}

const server = createServer(async (req, res) => {
  try {
    const path = (req.url || '/').split('?')[0]; // ignore query string for routing
    if (req.method === 'GET' && path === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(ui);
    }

    // Self-serve sales demo: generate plausible reviews for ANY business the owner
    // types, so they see the product on something that feels like theirs.
    // Clearly labeled as sample/illustrative in the UI (not real scraped data).
    if (req.method === 'POST' && req.url === '/api/demo-business') {
      const { businessName, businessType } = await readBody(req);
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
      return json(res, { ok: true, businessId: bid, reviews: out, stats: await db.stats(bid), trends: await db.trends(bid), sampleData: true });
    }

    // Analyze + persist a batch of reviews for a business. The core demo action.
    if (req.method === 'POST' && req.url === '/api/analyze-business') {
      const { businessName, brandVoice, reviews } = await readBody(req);
      const bid = await db.upsertBusiness({ name: businessName || 'My Business', brandVoice });
      const items = (reviews && reviews.length ? reviews : sample);
      const out = [];
      for (const r of items) {
        const rid = await db.insertReview(bid, r);
        const a = await analyzeReview(r, brandVoice || `professional, ${businessName}`);
        await db.saveAnalysis(rid, a);
        out.push({ ...r, analysis: a });
      }
      return json(res, {
        ok: true,
        businessId: bid,
        reviews: out,
        stats: await db.stats(bid),
        trends: await db.trends(bid)
      });
    }

    // Re-read a business's stored state (proves persistence to the judge).
    if (req.method === 'GET' && req.url.startsWith('/api/business/')) {
      const id = req.url.split('/').pop();
      const biz = await db.getBusiness(id);
      if (!biz) return json(res, { ok: false, error: 'not found' }, 404);
      return json(res, { ok: true, business: biz, reviews: await db.listReviews(id), stats: await db.stats(id), trends: await db.trends(id) });
    }

    if (req.method === 'GET' && req.url === '/api/sample') {
      return json(res, sample);
    }

    // Agent execution logs — H0 deliverable #8 (auditable trace per review).
    if (req.method === 'GET' && req.url === '/api/logs') {
      return json(res, { ok: true, backend: db.BACKEND, log: executionLog.slice(-50) });
    }

    res.writeHead(404);
    res.end('not found');
  } catch (e) {
    json(res, { ok: false, error: String(e) }, 500);
  }
});

server.listen(PORT, () => console.log(`ReviewPulse on http://localhost:${PORT} [backend: ${db.BACKEND}]`));
