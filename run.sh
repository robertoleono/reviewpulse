#!/bin/bash
# ReviewPulse — local launcher. Loads the two free LLM keys (isolated, gitignored)
# and starts the server. Both keys are this venture's own, not from any other project.
cd "$(dirname "$0")"
export GROQ_API_KEY=$(cat .groq_key.local 2>/dev/null)
export CEREBRAS_API_KEY=$(cat .cerebras_key.local 2>/dev/null)
# DATABASE_URL unset -> SQLite local. Set it to switch to Aurora DSQL (production).
exec node src/server.mjs
