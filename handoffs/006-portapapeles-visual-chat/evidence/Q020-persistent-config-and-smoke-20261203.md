# T055 — configuración persistente confirmada y primer smoke

Fecha/zona: 2026-12-03 · America/Mexico_City. Source r3 y paquete `6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1` sin modificación al iniciar este pase.

## Confirmación externa recibida

El PO informó desde Mac `T052_CONFIG=PERSISTENT_RUNTIME_CONFIGURED_IMAGE_UNCHANGED`, tres variables Entra cargadas en `mantarraya-dev`, misma imagen y sin SQL. Se registra como evidencia aportada por el PO, no inspección Docker independiente de Codex. No se recibieron valores de credenciales. Se conserva el PASS previo T052 y se da por resuelto el bloqueo de presencia/configuración persistente comunicado anteriormente; esto no sustituye smoke/API.

## Ejecución propia Development de integración normal

Comando `tools/Invoke-Q020DevSmoke.ps1 -CandidateSha256 6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1`. Cuenta QA desde canal local aprobado; token de sesión API únicamente en memoria, logout al terminar. No `docker exec -e`, inyección de secretos Foundry ni lectura de los valores Entra del contenedor. Entrada de Foundry proviene de la configuración normal del backend. Preflight fixture `Verify` PASS: `MarVirtualDb_Dev`, `marvirtual_dev`, mismos conteos sintéticos. Ejecución 2026-12-03T18:36:16–18:36:17-06:00.

| Caso | Resultado observado |
|---|---|
| Aplicaciones de compañía sintética | PASS focal: HTTP200, apps esperadas, header `X-Faro-Agent-Calls=0`. |
| Roles de usuario sintético en aplicación sin asignaciones | PASS focal: HTTP200, mensaje vacío exacto, header0. |
| Respaldo con typo en usuario sintético | FAIL/BLOCKED integración: HTTP503, `FOUNDRY_IDENTITY_UNAVAILABLE`, header0. No se alcanzó SendAsync Responses. |

Login/logout200. Evidencia saneada `DEV-Q020-smoke-persistent.json`. El cambio de timeout a error de autenticación inmediato **no permite inferir** un 403 del agente, secreto concreto inválido u otra causa específica sin diagnóstico. No ampliar RBAC por este resultado.

## Acción siguiente

Development prepara diagnóstico mínimo saneado del rechazo de credencial en el backend: header `X-Faro-Identity-Error`, solo en el chat ya autorizado y con código público AADSTS extraído por patrón, o categoría fija si no lo hay. Nunca texto completo de excepción, credenciales, tokens, tenant/client IDs o respuestas de datos. Esta instrumentación permite a Coordinator verificar la configuración normal del proceso sin nuevas inyecciones manuales ni otro endpoint. Se exigirá test que descarte secreto sintético de la salida y ausencia del header fuera del contexto autorizado. No se modifica el mecanismo de autorización, endpoint/v4, SQL o Azure.

T055 continúa incompleta; T056 normal no inicia con preflight crítico fallido. Tester mantiene preparada la rama completa y no acepta un200 de aclaración como prueba de reformulación con resultado del SP. SDD abierto; no QA_PASSED ni cierre.
