// ReviewPulse — the AI agent. The core "wow": given a raw review, it returns
// sentiment, an urgency score (churn/escalation risk), topics, and a ready-to-post
// on-brand reply. Uses a resilient free-LLM chain (Groq/Cerebras/Mistral) with a
// deterministic fallback so the demo NEVER shows an empty result in front of a judge.
//
// Zero-cost: free-tier LLM keys. Falls back to heuristic if all providers fail.

const PROVIDERS = [
  // Each: {url, model, keyEnv}. OpenAI-compatible chat completions.
  { url: 'https://api.groq.com/openai/v1/chat/completions', model: 'llama-3.3-70b-versatile', keyEnv: 'GROQ_API_KEY' },
  { url: 'https://api.cerebras.ai/v1/chat/completions', model: 'llama-3.3-70b', keyEnv: 'CEREBRAS_API_KEY' },
  { url: 'https://api.mistral.ai/v1/chat/completions', model: 'mistral-small-latest', keyEnv: 'MISTRAL_API_KEY' }
];

const SYSTEM = `You are a review-intelligence agent for businesses. Given ONE customer review, return STRICT JSON:
{"sentiment":"positive|neutral|negative","urgency":0-100,"topics":["..."],"reply":"..."}
- urgency: how urgently the business must respond (churn risk, public damage, legal/safety words = high).
- topics: 1-4 short snake_case tags (e.g. wait_time, price, staff_rudeness, food_quality).
- reply: a warm, specific, on-brand reply the business can post as-is. Match the brand voice if given. Never robotic. Never admit legal fault.
Return ONLY the JSON, no prose.`;

function heuristic(review) {
  // Deterministic fallback — guarantees the demo always produces a result.
  const r = review.rating ?? 3;
  const neg = r <= 2;
  const text = (review.body || '').toLowerCase();
  const churnWords = ['never', 'worst', 'refund', 'lawyer', 'sue', 'disgusting', 'rude', 'nunca', 'pésimo', 'horrible', 'demanda', 'asco'];
  const hit = churnWords.some((w) => text.includes(w));
  const urgency = neg ? (hit ? 92 : 70) : r === 3 ? 40 : 10;
  const sentiment = r <= 2 ? 'negative' : r === 3 ? 'neutral' : 'positive';
  const topics = [];
  if (text.match(/wait|slow|espera|demor/)) topics.push('wait_time');
  if (text.match(/price|expensive|caro|precio/)) topics.push('price');
  if (text.match(/rude|staff|service|atenci|grosero/)) topics.push('staff');
  if (!topics.length) topics.push('general');
  const reply = neg
    ? `Thank you for the honest feedback, ${review.author || 'and we are sorry'}. This is not the experience we want you to have. We would love to make it right — please reach out so we can resolve this directly.`
    : `Thank you so much for the kind words, ${review.author || 'we appreciate it'}! We are thrilled you had a great experience and hope to see you again soon.`;
  return { sentiment, urgency, topics, reply, _engine: 'heuristic' };
}

async function callProvider(p, review, brandVoice) {
  const key = process.env[p.keyEnv];
  if (!key) throw new Error(`no key ${p.keyEnv}`);
  const user = `Brand voice: ${brandVoice || 'friendly, professional'}\nReview (${review.rating}/5, source ${review.source}): "${review.body}"\nAuthor: ${review.author || 'anonymous'}`;
  const res = await fetch(p.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, 'User-Agent': 'Mozilla/5.0' },
    body: JSON.stringify({
      model: p.model,
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }],
      temperature: 0.4,
      max_tokens: 400
    })
  });
  if (!res.ok) throw new Error(`${p.model} HTTP ${res.status}`);
  const data = await res.json();
  const txt = data.choices?.[0]?.message?.content || '';
  const json = JSON.parse(txt.replace(/```json|```/g, '').trim());
  return {
    sentiment: json.sentiment,
    urgency: Math.max(0, Math.min(100, Number(json.urgency) || 0)),
    topics: Array.isArray(json.topics) ? json.topics : [json.topics].filter(Boolean),
    reply: json.reply,
    _engine: p.model
  };
}

export async function analyzeReview(review, brandVoice) {
  for (const p of PROVIDERS) {
    try {
      return await callProvider(p, review, brandVoice);
    } catch (_) {
      continue; // try next provider
    }
  }
  return heuristic(review); // never fail in front of a judge
}
