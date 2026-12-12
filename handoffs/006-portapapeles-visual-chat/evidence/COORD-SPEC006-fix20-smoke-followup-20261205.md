# Coordinación SPEC006: fix20 API smoke y pendientes de QA

**Fecha/zona:** 2026-12-05 10:25 · America/Mexico_City.

## Resultado verificado

Development completó la corrección T056 `RestoreExplicitRoleUserFilters` desde la base fix13/pin4. Las regresiones locales reportadas son 63 PASS / 0 FAIL; la nueva regresión falla en fix13 (62 PASS / 1 FAIL), aislando el cambio. Build Release: 0 errores y 58 advertencias preexistentes.

La candidata API activa en Mantarraya DEV es fix20, con pin v5: paquete SHA-256 `7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D`, 146 entradas, tag `mantarraya-dev:rel-7f820d6c8fee39dab55e15484f60dcc0aab8b45cebcf91747df6b899c5dc3a3d`, manifest OCI `sha256:8aa082fbe7906b260145063193a8e8b1ff816e2dc671e26f337a365a5c888b3e`. Preparar y Enviar usaron el mismo SHA; Estado confirmó Swagger.

El smoke por la API normal quedó `PASS_SMOKE_ONLY`: login/logout 200/200; consulta determinista COMPANY_APPLICATION 200 con dos marcadores sintéticos y Foundry=0; consulta T056 ROLE_USER 200 con Foundry=1, acción `reintentar`, retry `ACCEPTED`, un grupo/un resultado y marcadores sintéticos de usuario/rol/REVANNCHA. Evidencia saneada `DEV-Q020-T056-fix20-api-smoke-20261205.json`, SHA-256 `BFA3DBB6A29C3006352EE282C622B45E0386A7D2F3815ECA71E06DE66AF57758`. El reporte integral de Development `DEV-Q020-T056-fix20-20261205.json` tiene SHA `0D634B1C75A3F9A72DA80E27CB03CC6DB58B366F06E2FA1AE6B97DCF0D8244DD`.

No hubo QA Angular independiente, cambio SQL/SP, alteración de datos compartidos ni cambio a `faro-chat`, `vision-model`, selector global, permisos, UI o producción. Tester continúa pausado por instrucción del PO; por ello T056 no es PASS de QA y `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. La reversión manual a fix13/pin4 está documentada y no se ejecutó porque ambos smokes pasaron.

## Bloqueos que permanecen

- Chat68 caso51: el PO ejecutó el filtro solicitado de logs para 2026-12-05 01:46:04–01:46:27 UTC y devolvió `SIN_COINCIDENCIAS`. No se conoce excepción ni código; Developer no debe parchear por hipótesis.
- Caso52 sigue dependiendo de una referencia DEVICE sintética seleccionable del caso51.
- T072 no tiene dictamen Tester en la candidata fix20; T073 sigue PARTIAL sobre una candidata histórica. No se suman resultados entre SHA.

La tabla operativa única quedó actualizada en `CURRENT_TASK.md`. Snapshot previo: `snapshots/CURRENT_TASK-v143.md`, SHA-256 `7BF7546586509EE00EF9DA29FA03905905CA1FCBC5C6800BB10084E131603E4D`.
