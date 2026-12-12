# Evidencia PO_MANUAL — Chat68 casos16–17 — 2026-12-06

El PO reporta haber enviado:
1. «Dame la descripción del ROL User»
2. «Dame la descripción del ROL User en EL FARO»
3. «Dame la descripción del ROL User en ELFARO»

La respuesta observada fue «No encontré registros activos que coincidan con esa consulta». El PO clasifica el intento como Fail. No se reportaron HTTP status, X-Faro-Agent-Calls, versión/SHA ni identidad del candidato. Esta es evidencia manual del síntoma, no dictamen independiente ni atribución de root cause.

CURRENT_TASK indica que el rol User no existe en el fixture sintético aprobado. No sustituirlo por otro rol ni cambiar fixture/datos. Developer inicia diagnóstico read-only del parser/resolver; solo corrige si demuestra defecto reproducible de clasificación. Si el resultado depende de la ausencia de datos/expected, conservar QA formal BLOCKED y señalar la decisión exacta.