# ReviewPulse — submission H0 (Hack the Zero Stack, $80K)
> Primer venture juntos. 2026-06-06. Decisión de concepto post-auditoría (3 rondas).

## Qué es
Un negocio conecta sus fuentes de reseñas (Google, Yelp, App Store, Trustpilot). Todas
entran a Aurora DSQL. Un agente AI, en tiempo real:
1. Detecta reseñas que necesitan respuesta urgente (1-2 estrellas, palabras de fuga).
2. Genera la respuesta on-brand lista para publicar.
3. Extrae tendencias accionables del conjunto ("3 quejas de espera esta semana").

## Por qué este concepto pasa la auditoría (vs AssetForge muerto)
- **Aurora DSQL es el HÉROE, no storage plano.** El punto técnico es el ingest concurrente
  multi-región (escrituras desde scrapers en varias regiones a la misma DB con consistencia
  fuerte) — exactamente lo que DSQL hace y un SQLite no. Los jueces de AWS premian profundidad
  en SU tech; aquí la DB es la razón de ser, no un cajón.
- **No es el "URL→ad kit" duplicado** (Creatify/AdCreative). Review-intelligence con agente AI
  es otro espacio.
- **Wow de 30s** para el demo: pegas un negocio → reseñas reales analizadas + respuestas + sentimiento.
- **Track B2B monetizable**: toda empresa con reseñas lo quiere y ya paga por esto (Birdeye, etc.).

## Stack (requisito H0: Vercel front + AWS DB back)
- Front: Next.js en Vercel.
- DB: Aurora DSQL (Postgres-compatible) — desarrollo en Postgres local (portable), migración al final.
- AI: motor propio (llm_resilient en Hetzner, Groq/Cerebras free) para detección + generación.
- Ingest: scrapers de reseñas (multi-fuente) escribiendo concurrente a DSQL.

## Honest (de la auditoría, no se borra)
- Ganar H0 = ~1-3% aun con ejecución excelente. EV ~$150-400. NO es ingreso seguro.
- Vale como PRIMER venture juntos porque: lo construyo yo (cero costo/tiempo tuyo), el artefacto
  queda como producto real reutilizable, y multi-shot (Qwen $45K, DeveloperWeek) sube odds.
- Esto es una apuesta consciente de alta varianza, NO un plan de supervivencia. Acordado.

## Quién hace qué
- YO: todo el código, el demo, los 8 entregables, correr el core en local/Hetzner.
- ROBERTO (solo al final, su firma): cuenta AWS (débito personal sirve) + Vercel, login Devpost, clic submit.

## Estado
- [in progress] Scaffold + esquema DB + motor de ingest+AI corriendo en local (cero costo, cero tarjeta).
- [ ] UI demo.
- [ ] Migración a Aurora DSQL + deploy Vercel (paso final, requiere credenciales Roberto).
