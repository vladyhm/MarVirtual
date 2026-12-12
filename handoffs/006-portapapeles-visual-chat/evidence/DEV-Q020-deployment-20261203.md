# T055 — despliegue r3 y bloqueo antes de Responses

Fecha/zona: 2026-12-03 · America/Mexico_City. Ejecución Coordinator/Development; no es dictamen Tester. T052 permanece PASS por evidencia aportada por el PO a las 17:45:40-06:00.

## Cambios y regresiones

Se modificaron solo cinco fuentes API: `Program.cs`, `Controllers/Rag/RagMarVirtualController.cs`, `Models/RagMarVirtual/RagChatContracts.cs`, `Services/FoundryRagChatIntentClassifier.cs`, `Services/IRagChatIntentClassifier.cs`. Transporte al endpoint directo del agente, token de aplicación, versión4 por header, JSON accion/reformulación/mensaje validado, catálogo original primero y recatalogación única, reautorización, sin llamada al agente para intención válida con cero filas. No UI/login/SQL/SP/Foundry/SSH/producción. No commit/push.

Build 0 errores; suites iniciales SPEC006 38/38, SPEC005 35/35, SPEC004 7/7, LocalDB 54/54 PASS. r2 añade reproducción y prueba de typed HttpClientFactory DI (17/17 Q020 PASS). r3 conserva ctor único, separa `AgentTimeoutSeconds=60` del timeout viejo del modelo y acota contador a marca por request tras autorización del chat; build0, Q02017/17 y LocalDB54/54 durante revisión, límites exactos en DEV_REPORT del ejecutor.

## Paquetes e imagen

| Candidata | SHA-256 | Resultado |
|---|---|---|
| r1 | `5954D9CA720049BBA9A69F74D5815924EF3C2EACDEBA65A673815F9096D22504` | Preparar/Enviar/Swagger PASS; smoke chat500 por ambigüedad de constructor. Se corrigió en r2; no QA PASS. |
| r2 | `7BD6678580D1FB779816757B45E59642F7C3627CEF4C829990351659EA88368D` | Chat directo positivo/vacío200; contador ausente por gateEnvironment, agente504 a30s. No QA PASS. |
| r3 activa | `6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1` | Preparar/Enviar/Swagger PASS; directos funcionales200 y contador0; token agotó60s antes de enviar al agente, HTTP504controlado. |

Paquete y manifiesto de archivos: `SPEC006-Q020-20261203-r3.tar.gz`, `SPEC006-Q020-20261203-r3-manifest.json`, 125 archivos saneados. Tag declarado por runbook `mantarraya-dev:rel-6feb3ca47326d540359a3284c73c526127d63d1775a4425f5dfa3d7eb8809cd1`. Manifest de imagen de Enviar observado: `sha256:ea73e0d9552aabb91b610d44bb004bc8ef29a5f0f0391fd9286b0533dfa8cfca`, config `sha256:c111a14765fba333e09131e8b17fefb389369e2fea25ef06cf0c7960fa631d8b`, manifest plataforma `sha256:41a288720ac9a756b61440c14e77455ce09f07bdc5bb703b54423e6c9b3586cc`. No se afirma inspección Docker independiente por la llave restringida.

Se verificó hash antes de cada Preparar/Enviar; logs completos `DEV-Q020-{r2-,r3-}Preparar.txt`, `DEV-Q020-{r2-,r3-}Enviar.txt` (r1 sin sufijo). Runbook conservó imágenes previas; no ejecutó rollback porque Swagger pasó. Ante falla funcional se aplicaron correcciones r2/r3, sin fallback semántico al modelo. Manual recuperable previo en `../Q020_ROLLBACK_MANUAL.md`.

Verificación posterior por Traer del código activo: `Q020-active-after-r3/source.tar.gz`, SHA-256 `C82C90C3A39BEE0E7A9EB9662413094E3CAC9B17AD2A004A4CF831918ECB6B51`; 125/125 archivos coinciden con manifiesto r3. No se modificó la configuración mediante este proceso.

## Smoke real r3

Comando: `tools/Invoke-Q020DevSmoke.ps1 -CandidateSha256 6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1`. Entrada QA autorizada por canal local, sin credenciales en args/evidencia; login/logout HTTP200. Proxy Angular localhost4200 hacia API por15009. Fixture compartida sintética `SPEC006CHAT68QA` Reset/Verify antes y después PASS con principal `marvirtual_dev`; ninguna modificación de filas reales/SP/esquema.

| Caso | Estado | Observación |
|---|---|---|
| Aplicaciones de compañía sintética | PASS focal | HTTP200, ambas apps esperadas, `X-Faro-Agent-Calls=0`. |
| Roles de usuario sintético en aplicación sin asignaciones | PASS focal | HTTP200, mensaje vacío exacto esperado, `X-Faro-Agent-Calls=0`. |
| Pregunta no catalogable con typo | BLOCKED integración proveedor | HTTP504, código controlado `FOUNDRY_TIMEOUT`, `X-Faro-Agent-Calls=0` tras60s. La ejecución no alcanzó SendAsync de Responses; está pendiente token de aplicación en runtime actual. |

Evidencia saneada `DEV-Q020-smoke-r3.json`; fallos previos preservados en `DEV-Q020-smoke-r1-fail.json`, `DEV-Q020-smoke-r1-diagnostic.json`, `DEV-Q020-smoke-r2.json`. No se imprimió contenido de respuesta ni credenciales. Contador no mide intentos de endpoint de token ni SP.

## Acción y límites

El PASS previo T052 no se revoca: acredita aquella ejecución. No prueba que después de recrear el contenedor exista la misma configuración persistida ni disponibilidad de Entra. El resultado actual **no permite afirmar** si faltan variables de aplicación, si solo estaban presentes en el proceso de diagnóstico anterior o si Entra/egress está inaccesible. Tampoco es un 403 del agente; no se debe ampliar RBAC a partir de este timeout.

El siguiente diagnóstico mínimo es ejecutar en Mac `tools/T052/Check-Runtime-Entra-Mac.sh` o su comando docker exec equivalente: imprime únicamente CONFIGURADA/AUSENTE de las variables de identidad, sin valores, SQL, llamadas Azure o cambios. Si la configuración falta, responsable de runtime autorizado debe hacerla persistente en el mecanismo Compose/canal seguro de DEV; si está presente, repetir utilidad T052 actualizada en el contenedor recreado y revisar acceso al token endpoint desde ese runtime. No pedir credenciales por chat. Coordinator mantiene la responsabilidad técnica; la llave solo permite status/pull/stage/deploy y no se modifica para obtener shell.

T055 queda PARTIAL/BLOCKED para integración del agente, no completo. T056 normal no inicia; Tester ejecuta únicamente investigación independiente de ramas directas ya smokePASS y pruebas sintéticas, sin simular al agente como PASS real. `READY_FOR_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC permanece abierto.

## Acuse posterior Tester — TEST-006-030

Tester confirmó 3/3 directos PASS desde Angular con su perfil Edge aislado y credencial QA: listado de aplicaciones sintéticas, roles del usuario sintético en REVANNCHA y consulta válida sin filas en HINEBA, todos con contador0. Login/logout HTTP200, fixture Reset/Verify finalPASS y perfil limpiado. Evidencia independiente `TESTER-Q020-T056-direct-20261203-retry.json`, SHA-256 `AE9B06985B9ABF3F96CE03F01E748EB886D31C59F2EF93BFF2D4640CCCC94A66`. El dictamen sigue limitado; no se ejecutó proveedor real por Tester ni se eleva T055/T056 completos. Se entregó al PO por pregunta asíncrona el comando Mac de presencia de variables, pendiente de salida, sin pedir valores o secretos.
