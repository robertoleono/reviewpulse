// Vercel serverless function: GET /api/logs
// Agent execution trace (H0 deliverable #8). Note: serverless instances are
// ephemeral, so this returns the trace from the current warm instance; in
// production, logs would be persisted to Aurora DSQL or a log store.
import { executionLog } from '../src/agent.mjs';
import { BACKEND } from '../src/store.mjs';

export default async function handler(req, res) {
  res.status(200).json({ ok: true, backend: BACKEND, log: executionLog.slice(-50) });
}
