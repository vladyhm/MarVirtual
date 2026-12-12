# Coordinación — fix23 listo para QA focal T056

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

Development desplegó fix23 solo en `mantarraya-dev`, paquete SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`; manifest `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`. Causa confirmada: `FORMAT_CONSTRAINT` exigía forma `No…?`, rechazando la respuesta natural de Foundry. Se eliminó solo esa exigencia y se conservaron los demás guardas. Q020 26/26, Release 0 errores; smoke API PASS en evidencia `evidence/DEV-Q020-T056-fix23-api-smoke-20261205.json` SHA `B02863930A1091BB453B8C22E981A23E5DE7C9E8BA411F3267663D5FADA88B06`: catálogo directo HTTP200/Foundry0/2 ítems; trigger canónico HTTP200/Foundry1/reintentar/ACCEPTED/ROLE_USER/0 ítems/mensaje natural seguro/no genérico. DEV_REPORT hash `B688128894B04CCB9B5C4EA13408D2D8D969A5B7B17DD0594BBB784900596E61`.

Tester está asignado al retest Angular focal T056 sobre fix23 después del bloque independiente ya iniciado. Debe confirmar candidato/ruta y el mensaje visible, llamada única, retry aceptado y cero resultados; no emitir PASS global por un único caso. El guard HTTP de operador no autorizado sigue BLOCKED hasta harness TestServer auth-in-memory + repo/SP spy. T056 permanece PARTIAL; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

Rollback manual disponible: desplegar paquete fix21 SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115` en mantarraya-dev, luego comprobar `Estado`/Swagger.