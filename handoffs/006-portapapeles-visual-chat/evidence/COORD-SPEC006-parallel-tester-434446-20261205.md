# Coordinación — retest paralelo de Chat68 en fix23

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

Tester confirmó preflight propio de Angular `/login` y Swagger HTTP 200/200 y comenzó el runner focal de casos43/44/46 contra Mantarraya DEV fix23, API SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, OCI `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`. Expected: pantalla→aplicación; pantalla→rol; aplicación+rol→pantalla; conservar draft/filtros y que la selección no envíe; Foundry=0. No se permite mezclar resultados si runtime cambia.

Development recibió indicación de continuar localmente con el ajuste contextual T056 y avisar antes de Enviar. Espera la señal de Tester antes del despliegue para que la ventana QA quede atribuida a fix23.

Retests focales existentes en fix23: casos47/57 PASS (TEST-006-066), fuera-de-alcance 070 PASS; aclaración 073 PARTIAL. Resultados y hashes detallados en TEST_REPORT/QA_COVERAGE. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.
