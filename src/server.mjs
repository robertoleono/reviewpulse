// ReviewPulse — app server with persistence. Runs 100% on this Mac, isolated.
// Flow: create/find business -> ingest reviews (as a scraper would) -> agent
// analyzes each -> stored in DB -> UI reads stored reviews + trends + stats.
// Data layer is swappable to Aurora DSQL for the H0 deploy (see db.mjs).
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { analyzeReview } from './agent.mjs';
import * as db from './db.mjs';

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
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(ui);
    }

    // Analyze + persist a batch of reviews for a business. The core demo action.
    if (req.method === 'POST' && req.url === '/api/analyze-business') {
      const { businessName, brandVoice, reviews } = await readBody(req);
      const bid = db.upsertBusiness({ name: businessName || 'My Business', brandVoice });
      const items = (reviews && reviews.length ? reviews : sample);
      const out = [];
      for (const r of items) {
        const rid = db.insertReview(bid, r);
        const a = await analyzeReview(r, brandVoice || `professional, ${businessName}`);
        db.saveAnalysis(rid, a);
        out.push({ ...r, analysis: a });
      }
      return json(res, {
        ok: true,
        businessId: bid,
        reviews: out,
        stats: db.stats(bid),
        trends: db.trends(bid)
      });
    }

    // Re-read a business's stored state (proves persistence to the judge).
    if (req.method === 'GET' && req.url.startsWith('/api/business/')) {
      const id = req.url.split('/').pop();
      const biz = db.getBusiness(id);
      if (!biz) return json(res, { ok: false, error: 'not found' }, 404);
      return json(res, { ok: true, business: biz, reviews: db.listReviews(id), stats: db.stats(id), trends: db.trends(id) });
    }

    if (req.method === 'GET' && req.url === '/api/sample') {
      return json(res, sample);
    }

    res.writeHead(404);
    res.end('not found');
  } catch (e) {
    json(res, { ok: false, error: String(e) }, 500);
  }
});

server.listen(PORT, () => console.log(`ReviewPulse on http://localhost:${PORT}`));
