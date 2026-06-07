// ReviewPulse — sample review generator for the self-serve sales demo.
// When a business owner types their name + type, we generate plausible reviews so
// they instantly SEE the product working on something that feels like THEIRS.
// This powers the "show, don't tell" sales motion (GO_TO_MARKET.md).
//
// HONEST: these are AI-generated illustrative reviews, clearly labeled as such in
// the UI — never presented as the owner's real scraped reviews. The production
// path scrapes real reviews via platform APIs (Google Business, Yelp). This is the
// demo/sales bridge, not a substitute for real data, and we say so.

const PROVIDERS = [
  { url: 'https://api.groq.com/openai/v1/chat/completions', model: 'llama-3.3-70b-versatile', keyEnv: 'GROQ_API_KEY' },
  { url: 'https://api.cerebras.ai/v1/chat/completions', model: 'gpt-oss-120b', keyEnv: 'CEREBRAS_API_KEY' }
];

const SYS = `You generate realistic, varied customer reviews for a business, for a product demo.
Return STRICT JSON: {"reviews":[{"source":"google|yelp|trustpilot|appstore","author":"first name + initial","rating":1-5,"body":"...","posted_at":"2026-06-0XT..Z"}]}
Rules: exactly 6 reviews. Mix ratings: include at least two 1-2 star (one with churn/refund/legal language), two 4-5 star, and the rest middle. Vary sources. Vary language: some in Spanish, some in English, matching a realistic clientele. Bodies 1-3 sentences, specific to the business type. Return ONLY JSON.`;

function extractJSON(txt) {
  const c = txt.replace(/```json|```/g, '').trim();
  try { return JSON.parse(c); } catch (_) {}
  const m = c.match(/\{[\s\S]*\}/);
  if (m) return JSON.parse(m[0]);
  throw new Error('no JSON');
}

async function call(p, businessName, businessType) {
  const key = process.env[p.keyEnv];
  if (!key) throw new Error('no key');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(p.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, 'User-Agent': 'Mozilla/5.0' },
      body: JSON.stringify({
        model: p.model,
        messages: [{ role: 'system', content: SYS }, { role: 'user', content: `Business: "${businessName}" (type: ${businessType || 'local service business'}). Generate the 6 reviews.` }],
        temperature: 0.8,
        max_tokens: 900
      }),
      signal: ctrl.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const json = extractJSON(data.choices?.[0]?.message?.content || '');
    const reviews = (json.reviews || []).filter((r) => r.body && r.rating).slice(0, 6);
    if (reviews.length < 3) throw new Error('too few');
    return reviews;
  } finally {
    clearTimeout(timer);
  }
}

// Fallback: a fixed realistic set (so the demo never breaks), business-name-injected.
function fallback(businessName) {
  const n = businessName || 'this business';
  return [
    { source: 'google', author: 'María G.', rating: 1, body: `Esperé mucho más de lo prometido en ${n} y nadie me dio explicación. Quiero un reembolso.`, posted_at: '2026-06-01T14:00:00Z' },
    { source: 'yelp', author: 'James T.', rating: 5, body: `Best experience at ${n}. Staff was friendly and everything was quick. Highly recommend.`, posted_at: '2026-06-02T09:30:00Z' },
    { source: 'google', author: 'Anon', rating: 2, body: `Service at ${n} was okay but felt overpriced for what I got.`, posted_at: '2026-06-03T16:10:00Z' },
    { source: 'trustpilot', author: 'Carlos R.', rating: 3, body: `Experiencia normal en ${n}. Nada mal, pero la espera fue larga.`, posted_at: '2026-06-04T11:00:00Z' },
    { source: 'appstore', author: 'Dana', rating: 1, body: `Booking with ${n} failed and I was charged twice. This is unacceptable, I want a refund.`, posted_at: '2026-06-05T08:45:00Z' },
    { source: 'yelp', author: 'Sofía L.', rating: 4, body: `Muy buena atención en ${n}, volvería. Solo mejoraría los tiempos.`, posted_at: '2026-06-05T18:20:00Z' }
  ];
}

export async function generateReviews(businessName, businessType) {
  for (const p of PROVIDERS) {
    try { return { reviews: await call(p, businessName, businessType), generated: true }; } catch (_) { continue; }
  }
  return { reviews: fallback(businessName), generated: true };
}
