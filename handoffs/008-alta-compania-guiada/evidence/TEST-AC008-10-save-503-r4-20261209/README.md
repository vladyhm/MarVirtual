# AC-008-10 — runner r4, clave allowlist normalizada

r4 conserva r1, r2 y r3 intactos. Corrige el comparador de pass-through: el conjunto normaliza `METHOD ruta` a minúsculas, así que la consulta también normaliza el método (`POST`→`post`) y la ruta. La allowlist no cambió: conserva exactamente chat, view, capture, status, reject, conversation-open, logout y context-clear. `confirm` sigue fuera del pass-through y se atiende primero por el intercept local 503; no puede alcanzar Mantarraya.

La causa en r3 es determinista en código: `allowedPassThrough` se construía con `value.toLowerCase()`, pero la comprobación usaba `${method} ${path}` donde `method` se convierte antes a mayúsculas. Por tanto ninguna entrada `POST` podía coincidir y todas las solicitudes listadas eran abortadas localmente. Esto explica por qué el runner no observó respuestas; no atribuye HTTP al API. El reporte Tester anterior solo dice cuatro bloqueos y no conservó rutas, por lo que no se afirma cuáles cuatro eran.

Regresión offline `request-allowlist.test.mjs`: comprueba las ocho rutas previamente autorizadas, que `POST confirm` siga excluido y que otro método no pase. Sintaxis `node --check run-qa.mjs` PASS; suite sintética combinada (allowlist, sanitizador de bloqueos y waiter) **8/8 PASS**. No se ejecutó Playwright/browser, login, requests, DEV ni backend; r4 queda para handoff, no para afirmar QA.

El logger de rutas abortadas de r3 se conserva sin cambios y sigue registrando solo método/ruta de catálogo/causa; la lista de pass-through no se amplió.
