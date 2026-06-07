# ReviewPulse — HANDOFF (primer venture juntos · 2026-06-06)

## QUÉ ES
Inteligencia de reseñas en tiempo real: un negocio conecta sus reseñas, el agente AI
detecta las urgentes, redacta la respuesta on-brand (multiidioma), y muestra tendencias.

## ESTÁ VIVO EN INTERNET (verificado end-to-end)
- URL: https://reviewpulse-lac.vercel.app
- Frontend+API: Vercel (cuenta chiflamicas57, team robert57, proyecto reviewpulse)
- DB: Neon Postgres (cloud)
- AI: Groq llama-3.3-70b + Cerebras gpt-oss-120b (failover)
- Costo total: $0 (todo free tier). Sin LLC, sin tarjeta.

## DÓNDE ESTÁN LAS KEYS (local, gitignored, NO en git)
- .vercel_token.local   (token deploy, expira 7-jul-2026)
- .database_url.local   (Neon)
- .groq_key.local       (key reviewpulse, NO la de sophie)
- .cerebras_key.local   (key reviewpulse, NO la de sophie)
Ya están también como env vars encriptadas en Vercel producción.

## REDEPLOY (un comando)
cd ~/Documents/code/hackathon_engine/reviewpulse
npx vercel deploy --prod --yes --token "$(cat .vercel_token.local)" --scope robert57

## LOS 3 PASOS FINALES PARA EL CONCURSO (son de Roberto)
1. AURORA DSQL (para el ángulo que premia el juez):
   - Crear cuenta AWS (débito personal colombiano sirve, $1 hold reembolsado).
   - Reclamar $100 créditos H0: h01.devpost.com/resources (deadline 26-jun).
   - Crear cluster Aurora DSQL, copiar connection string.
   - En Vercel: cambiar env var DATABASE_URL al string de Aurora. Redeploy. Listo (db_aurora.mjs ya lo maneja).
2. VIDEO (<3 min):
   - Audio ya hecho: demo_assets/reviewpulse_narration.mp3 (99s, voz pro).
   - Grabar pantalla de https://reviewpulse-lac.vercel.app siguiendo DEMO_VIDEO_SCRIPT.md.
   - Montar audio + pantalla, subir a YouTube unlisted.
3. SUBMIT en Devpost (h01.devpost.com) antes del 29-jun 5pm PDT:
   - Repo (subir a GitHub público, MIT), video, URL live, writeup (README.md).

## EL ACELERADOR (sube el % de éxito real, opcional)
Mostrarle https://reviewpulse-lac.vercel.app a UN dueño de negocio conocido por WhatsApp.
1 testimonio real = la línea más fuerte de la submission. Ver GO_TO_MARKET.md.

## VERDAD HONESTA (no se borra)
Ganar H0 = ~1-3% aun con esto. NO es ingreso seguro. PERO: es un producto real,
desplegado, vivo, que queda como activo gane o no. Eso es lo que lo hace distinto
a los ventures anteriores. Multi-shot: mismo core a Qwen ($45K, 9-jul) y DeveloperWeek.

## TODOS LOS DOCS
README · ARCHITECTURE · DATASET_AND_ACCURACY · DEMO_VIDEO_SCRIPT · DEPLOY · DEPLOY_LIVE · GO_TO_MARKET · CONCEPT
