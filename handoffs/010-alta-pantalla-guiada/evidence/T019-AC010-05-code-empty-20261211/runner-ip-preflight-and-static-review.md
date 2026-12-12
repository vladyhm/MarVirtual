# SPEC010 T019 — URL IP explícita y revisión estática del ejecutor

- Fecha: 2026-12-11, America/Mexico_City.
- Autorización: cambiar solo `DEV_LOGIN_URL` del runner QA a `http://127.0.0.1:4200/login` y realizar un preflight oficial.
- Cambio temporal: la constante `DEV_LOGIN_URL` y su aserción unitaria se cambiaron de `localhost` a `127.0.0.1`; después del resultado fallido se restauraron ambas a `http://localhost:4200/login`.
- Arranque Angular: `npm --prefix MarVirtualWeb start -- --host 127.0.0.1`; build/watch completados y el servidor anunció `http://127.0.0.1:4200/`.
- Preflight oficial, elevación aprobada: `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_TIMED_OUT`, exit 1.
- Limpieza: servidor Angular detenido; ambos archivos del runner restaurados a `localhost:4200`.
- Revisión estática: `local-executor.mjs` lanza Chromium headless sin proxy explícito; enruta solo GET del mismo origen fuera de `/api/`; navega con `page.goto(DEV_LOGIN_URL)` y timeout de 12 s. No se encontró un override documentado de URL.
- Conclusión: cambiar `localhost` por la IP que escuchaba no eliminó el timeout. El origen exacto de la falta de conexión no se puede atribuir a partir de esta evidencia.
- Sin login, fixture, Open, Cancel, postcheck, requests de negocio, SQL ni despliegue. No se ejecutaron pruebas unitarias.
- SHA-256 final tras restauración: `login-dev.mjs` y `login-dev.test.mjs` se registran en DEV_REPORT.
