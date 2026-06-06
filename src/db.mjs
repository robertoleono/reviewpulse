// ReviewPulse — data layer. ONE interface, two backends:
//   - local dev: SQLite (node:sqlite, zero deps) — for building/demo on this Mac.
//   - production: Aurora DSQL (Postgres wire) — swap by setting DATABASE_URL.
// The rest of the app only calls these functions, never SQL directly, so moving
// to Aurora DSQL for the H0 submission is a one-file change. DSQL is the hero:
// concurrent multi-region writes from scrapers land here with strong consistency.

import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(process.env.RP_DB_PATH || 'reviewpulse.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS businesses (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand_voice TEXT,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,
    source TEXT NOT NULL,
    author TEXT,
    rating INTEGER NOT NULL,
    body TEXT NOT NULL,
    posted_at TEXT NOT NULL,
    ingested_at TEXT NOT NULL,
    sentiment TEXT,
    urgency INTEGER,
    topics TEXT,
    suggested_reply TEXT,
    processed_at TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_reviews_business ON reviews(business_id);
  CREATE INDEX IF NOT EXISTS idx_reviews_urgency ON reviews(business_id, urgency DESC);
`);

// Tiny UUID (no deps). Fine for demo; Aurora uses gen_random_uuid() server-side.
function uid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.floor(performance.now() * 1000) + Math.floor(globalThis.crypto?.getRandomValues?.(new Uint8Array(1))[0] ?? 0)) % 16;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function nowISO() {
  return new Date().toISOString();
}

export function upsertBusiness({ id, name, brandVoice }) {
  const bid = id || uid();
  const existing = db.prepare('SELECT id FROM businesses WHERE id = ?').get(bid);
  if (existing) {
    db.prepare('UPDATE businesses SET name = ?, brand_voice = ? WHERE id = ?').run(name, brandVoice || '', bid);
  } else {
    db.prepare('INSERT INTO businesses (id, name, brand_voice, created_at) VALUES (?, ?, ?, ?)').run(bid, name, brandVoice || '', nowISO());
  }
  return bid;
}

export function getBusiness(id) {
  return db.prepare('SELECT * FROM businesses WHERE id = ?').get(id);
}

// Insert a raw review (as a scraper would). Returns the new id.
export function insertReview(businessId, r) {
  const id = uid();
  db.prepare(`INSERT INTO reviews (id, business_id, source, author, rating, body, posted_at, ingested_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(id, businessId, r.source, r.author || '', r.rating, r.body, r.posted_at || nowISO(), nowISO());
  return id;
}

// Attach the agent's analysis to a stored review.
export function saveAnalysis(reviewId, a) {
  db.prepare(`UPDATE reviews SET sentiment=?, urgency=?, topics=?, suggested_reply=?, processed_at=? WHERE id=?`)
    .run(a.sentiment, a.urgency, (a.topics || []).join(','), a.reply || '', nowISO(), reviewId);
}

export function listReviews(businessId) {
  return db.prepare('SELECT * FROM reviews WHERE business_id = ? ORDER BY urgency DESC, posted_at DESC').all(businessId);
}

// Trend rollup — the "surface the pattern" feature. Top topics among negative reviews.
export function trends(businessId) {
  const rows = db.prepare("SELECT topics FROM reviews WHERE business_id = ? AND sentiment = 'negative' AND topics IS NOT NULL").all(businessId);
  const counts = {};
  for (const row of rows) {
    for (const t of (row.topics || '').split(',').filter(Boolean)) counts[t] = (counts[t] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([topic, n]) => ({ topic, count: n }));
}

export function stats(businessId) {
  const all = listReviews(businessId);
  const urgent = all.filter((r) => (r.urgency || 0) >= 70).length;
  const score = all.reduce((s, r) => s + (r.sentiment === 'positive' ? 1 : r.sentiment === 'negative' ? -1 : 0), 0);
  return { total: all.length, urgent, sentiment: score > 0 ? 'Positive' : score < 0 ? 'Negative' : 'Mixed' };
}
