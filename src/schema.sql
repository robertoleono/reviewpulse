-- ReviewPulse — schema. Postgres-compatible (portable to Aurora DSQL).
-- DSQL is the hero: multi-region scrapers write concurrently here with strong
-- consistency. Schema avoids DSQL-unsupported features (no SERIAL/sequences,
-- no foreign keys enforced at write — DSQL constraints differ; we use UUID PKs).

CREATE TABLE IF NOT EXISTS businesses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  brand_voice   TEXT,                       -- tone guide for AI replies
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id   UUID NOT NULL,
  source        TEXT NOT NULL,              -- google | yelp | appstore | trustpilot
  author        TEXT,
  rating        SMALLINT NOT NULL,          -- 1..5
  body          TEXT NOT NULL,
  posted_at     TIMESTAMPTZ NOT NULL,
  ingested_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- AI-derived fields (filled by the agent):
  sentiment     TEXT,                       -- positive | neutral | negative
  urgency       SMALLINT,                   -- 0..100 (churn/escalation risk)
  topics        TEXT,                       -- comma list: wait_time, price, staff...
  suggested_reply TEXT,
  processed_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_reviews_business ON reviews (business_id);
CREATE INDEX IF NOT EXISTS idx_reviews_urgency  ON reviews (business_id, urgency DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_unprocessed ON reviews (business_id) WHERE processed_at IS NULL;
