// ReviewPulse — local demo server. Pure Node (no deps), serves the UI and a
// /api/analyze endpoint backed by the agent. Runs 100% on this Mac, isolated from
// any production infra. The agent uses local free-LLM keys if present, else the
// deterministic fallback — so the demo always works.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { analyzeReview } from './agent.mjs';

const PORT = 8123;
const sample = JSON.parse(readFileSync(new URL('./sample_reviews.json', import.meta.url)));
const ui = readFileSync(new URL('./index.html', import.meta.url), 'utf8');

const server = createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(ui);
    return;
  }
  if (req.method === 'GET' && req.url === '/api/sample') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(sample));
    return;
  }
  if (req.method === 'POST' && req.url === '/api/analyze') {
    let body = '';
    for await (const chunk of req) body += chunk;
    try {
      const { review, brandVoice } = JSON.parse(body || '{}');
      const analysis = await analyzeReview(review, brandVoice);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, analysis }));
    } catch (e) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: String(e) }));
    }
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

server.listen(PORT, () => console.log(`ReviewPulse demo on http://localhost:${PORT}`));
