// Verify the agent core works on real sample data BEFORE building UI or deploy.
// This is the "wow" engine — if it doesn't produce sharp output, nothing else matters.
import { analyzeReview } from './agent.mjs';
import { readFileSync } from 'node:fs';

const reviews = JSON.parse(readFileSync(new URL('./sample_reviews.json', import.meta.url)));
const brandVoice = 'warm, professional, concise — a modern dental clinic';

let ok = 0;
for (const r of reviews) {
  const a = await analyzeReview(r, brandVoice);
  const flag = a.urgency >= 70 ? 'URGENT' : a.urgency >= 40 ? 'watch ' : 'ok    ';
  console.log(`\n[${flag}] ${r.rating}star ${r.source} — ${r.author}  (engine: ${a._engine})`);
  console.log(`  sentiment=${a.sentiment} urgency=${a.urgency} topics=${(a.topics || []).join(',')}`);
  console.log(`  reply: ${(a.reply || '').slice(0, 140)}`);
  // sanity checks
  const valid = a.sentiment && Number.isFinite(a.urgency) && a.reply && a.reply.length > 20;
  if (valid) ok++;
}
console.log(`\nAUDIT: ${ok}/${reviews.length} reviews produced valid analysis + reply.`);
console.log(ok === reviews.length ? 'RESULT: PASS — agent core works.' : 'RESULT: FAIL.');
