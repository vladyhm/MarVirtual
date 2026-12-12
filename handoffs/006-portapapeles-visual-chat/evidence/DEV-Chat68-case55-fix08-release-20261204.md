# DEV-006 Chat68 caso 55 — fix08 desplegado en Mantarraya DEV

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Ejecutor:** Development. **Destino:** `mantarraya-dev` en Mac `192.168.3.182` detectada por el runbook. **Alcance:** sólo API; sin SQL/SP, fixtures/DML, Foundry/Azure, permisos, configuración, Angular/diseño/login, producción ni otros servicios.

## Identidad de artefacto y runbook

- Paquete: `SPEC006-Chat68-case55-fix08-20261204.tar.gz`; SHA-256 comprobado antes de `Preparar`, otra vez antes de `Enviar` y después del despliegue: `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`.
- `Preparar`: exitó correctamente; salida: `Imagen preparada, API sin cambios: 4eee0ab7b7828bd90a9e5ae39d045528190f02057e9569d6d20c8b1ef7d04041`. Tag `mantarraya-dev:rel-4eee0ab7b7828bd90a9e5ae39d045528190f02057e9569d6d20c8b1ef7d04041`. Manifest list reportado por build: `sha256:4656961be62231ac54442e8623cfd4075a31bd7716cdd3c5a4a643abc469f66f`; manifest plataforma `sha256:4cc75995c50fcb188a3d8637b04097e482c86841a77ac80d5329fabee4447721`; config `sha256:9d242e861e38b58d7c7365e87b2c1aad1a477c9e013ef0711a624dde55272c86`.
- `Enviar`: ejecutado sobre el mismo paquete tras confirmar de nuevo el SHA. Build/tag reportó el mismo manifest de plataforma y config; el manifest list de esta compilación fue `sha256:bb831fbec3d20c1a1ebb0576fa4c2aa90b5f4dcb4883a351162a76b689194bc8` (la lista incorpora una attestation nueva). El runbook informó `Despliegue DEV validado por Swagger: 4eee0ab7b7828bd90a9e5ae39d045528190f02057e9569d6d20c8b1ef7d04041`.
- Durante el smoke interno del runbook, el primer `curl` devolvió `(52) Empty reply from server`; el runbook completó su validación y reportó Swagger válido. `Estado`, ejecutado después de `Enviar`, devolvió `Mantarraya DEV: Swagger responde en la Mac`.
- No se reportó rollback. El procedimiento conserva imagen anterior y rollback automático ante fallo de arranque/Swagger; no se activó.

## Resultado y límite

fix08 queda activo en DEV según SHA del runbook `Enviar` y comprobación posterior `Estado`. Esto acredita disponibilidad y artefacto reportado, **no QA funcional**. El caso 55 conserva FAIL de Tester TEST-006-046 hasta que Tester lo repita independientemente desde Angular y confirme aclaración con dos referencias USER seleccionables. No ejecuté pruebas Angular ni QA.

La evidencia funcional previa de Development para el código/paquete (build, 2 regresiones focales y 1 prueba de contrato) permanece en `DEV-Chat68-case55-fix08-20261204.md` y logs de pruebas locales.
