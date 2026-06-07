// ReviewPulse — backend selector. The app imports from here, never from a
// specific DB file. If DATABASE_URL is set -> Aurora DSQL (production / H0 deploy).
// Otherwise -> SQLite (local dev). Both expose the same functions; this wrapper
// normalizes everything to async so server.mjs is identical for both.
const useAurora = !!process.env.DATABASE_URL;

const impl = useAurora
  ? await import('./db_aurora.mjs')
  : await import('./db.mjs');

export const BACKEND = useAurora ? 'aurora-dsql' : 'sqlite-local';

export const upsertBusiness = async (b) => impl.upsertBusiness(b);
export const getBusiness = async (id) => impl.getBusiness(id);
export const insertReview = async (bid, r) => impl.insertReview(bid, r);
export const saveAnalysis = async (rid, a) => impl.saveAnalysis(rid, a);
export const listReviews = async (bid) => impl.listReviews(bid);
export const trends = async (bid) => impl.trends(bid);
export const stats = async (bid) => impl.stats(bid);
