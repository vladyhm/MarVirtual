# Cobertura de coordinación — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Fuente: Coordinator; se actualiza con el preflight sintético independiente de Tester.

La matriz canónica es `specs/006-portapapeles-visual-chat/tests/test-plan.md`.
Tester ejecutó una preprueba independiente de 9 checks sintéticos, con primer
intento `EBUSY` y retest completo del comando PASS. Los casos oficiales no se
marcan PASS por esa preprueba; las partes observadas se mantienen PARTIAL y sus
requisitos restantes quedan bloqueados.



| Casos | Requisito / bloque | Resultado actual | Fuente / evidencia | Limitación |
|---|---|---|---|---|
| CT-006-01..03, 05..06 | Cajas/lista/tipos/reemplazo/homónimos; B-003 | PARTIAL | Tester, retest `evidence/TESTER-angular-smoke-retest-02.json` | Smoke cubrió vacías, lista de aplicaciones, selección, seis tipos y cuentas homónimas; faltan historial F6/H6, todas las repeticiones/reemplazos, ubicaciones de grupo/histórico, requests/metadata exactos por caso. |
| CT-006-04, 07 | Selección de cada ubicación/repetición | BLOCKED | Plan de pruebas | No se cubrió selección desde encabezados/grupos/historial ni repetición idempotente por tipo. |
| CT-006-08, 12..13 | Inserción/no envío/recorrido | PARTIAL | Tester, retest | Se insertó en cursor final conservando prefijo y sin nuevo mensaje; faltan cursor inicio/medio, rango, requests/teclado y recorrido hasta roles/envío explícito. |
| CT-006-09..11, 14 | Cursor fallback/límites/payload | BLOCKED | Plan de pruebas | Sin cursor ausente/desactualizado, longitudes 2.000/2.001 ni inspección de payload/network. |
| CT-006-15..16, 25 | Limpieza al salir/recargar y errores | PARTIAL | Tester, retest 02 | Salida/reentrada y reload comprobados; faltan respuestas tardías, bfcache, vacío/error y preservación de historial/contexto. |
| CT-006-17 | Limpieza al logout | PARTIAL | Tester, retest 02 | Logout, navegación a login, nuevo acceso sintético y seis cajas vacías comprobados; falta baseline H6/historial del chat. |
| CT-006-18..20 | Historial/almacenamiento/rechazo de metadata | BLOCKED | Plan de pruebas | No se probó H6, storage/request, legacy ni payloads inválidos. |
| CT-006-21/22 | Contrato/seguridad; B-002 | BLOCKED / no ejecutados | Coordinator; matriz de diseño | Esperan candidata API y pruebas aisladas. |
| CT-006-23/24 | Visual/accesibilidad; B-006 | BLOCKED | Coordinator; matriz/mapa visual | Decisión de fuente Inter resuelta por Q-004 y aplicada; faltan candidato/referencia visual completa, computed/capturas desktop/mobile y navegación teclado propia. |
| CT-006-26 | Startup autónomo; B-007 | PARTIAL (arranque sintético PASS; acuse contractual BLOCKED) | Tester; retest de comando PASS | Tester demostró inicio propio del arnés; faltan candidato inmutable/hash/URL, identidad/fixture formal, reset, referencias y evidencia contractual del test-plan. No autoriza READY_FOR_QA. |
| CT-006-27 | Integración DEV; B-007 | BLOCKED / no ejecutado | Development desplegó versión SPEC006; `E-006-DEV-14` | Runbook/T026 y Swagger confirman versión desplegada/campos del contrato; no se ejecutó consulta autenticada ni hay cuenta/canal QA o fixture reiniciable del proveedor. Swagger no demuestra recorrido funcional. |

Conteos de casos únicos: PASS 0, FAIL 0, PARTIAL 13, BLOCKED 14. Ejecuciones
Tester: 6 intentos del comando hasta este corte (un FAIL de limpieza, un timeout
por socket restringido antes de llegar al flujo, cuatro retests exit code 0). No
se registra FAIL de requisito funcional; el runner inicial sí falló.

Actualización de despliegue: T025/T026 ya PASS con aprobación PO-006-DEV-002;
API DEV responde por `Estado` y RAG Swagger 200 contiene los campos SPEC006.
CT-006-27 continúa BLOCKED sólo para la integración funcional autenticada por
falta de cuenta/fixture QA. Los demás estados de la matriz no se promocionan.

## Retest del candidato tipográfico vigente

Tras PO-006-VIS-003 y el cambio a la familia Inter de la plantilla, Tester
ejecutó de nuevo por separado `node scripts/spec006-clipboard-smoke.mjs` en
Edge headless, con Google Fonts bloqueado. El intento inicial dentro del
sandbox no pudo alcanzar el loopback; la ejecución con permiso de loopback
terminó exit code 0, 9/9 checks, evidencia
`evidence/TESTER-angular-smoke-fonts-retest.json`. Confirma el recorrido
funcional sobre el workspace vigente, pero no mide familia/render computado ni
compara capturas. Conteo formal sigue 0 PASS, 13 PARTIAL, 14 BLOCKED; no se
declara `READY_FOR_QA`.

## Preprueba pedida por el PO (fuera de IN_QA)

Los nueve checks solicitados por el PO pasan en el último retest Tester: seis
cajas vacías, lista→selección→caja, reemplazo, seis entidades, homónimos, texto
conservado al insertar sin enviar, limpieza al salir, recargar y cerrar sesión
con nueva entrada y cajas vacías.
La evidencia Developer se mantiene separada. Primer intento Tester y EBUSY:
`TEST_REPORT.md` + `evidence/TESTER-angular-smoke.json`. Retest Tester:
`evidence/TESTER-angular-smoke-retest.json`; verificación ampliada más reciente:
`evidence/TESTER-angular-smoke-retest-02.json`. Este resultado no promociona
ningún CT formal a PASS ni abre QA del candidato.

Retest final de stack Inter exacta (TEST-006-005): Tester confirmó 9/9 PASS
con el workspace tras el último cambio de fuente, Edge aislado y Google Fonts
bloqueado. Evidencia `evidence/TESTER-angular-smoke-fonts-retest-02.json`.
La cobertura visual/computed sigue sin ejecutarse; el conteo formal de casos no
cambia y tampoco la puerta `READY_FOR_QA=NO`.

## Cobertura técnica Development — no promociona CT

El 2026-12-02 se extendieron unitarios Angular a 13/13 PASS y se repitió la
build Development en salida temporal con 23 archivos generados. Los checks
añadidos cubren seis ranuras/reemplazo, cursor inicial y borrador obsoleto,
teclado, no escritura a Storage y respuesta tardía tras destruir el chat.
Esto no altera el conteo formal de Tester: 0 PASS, 13 PARTIAL, 14 BLOCKED.
El nuevo intento smoke Development arrancó harness pero no completó CDP y no
produjo JSON; el retest Tester PASS 9/9 conserva su propio productor/evidencia.

Corrección: Development reintentó con la ruta Edge explícita y loopback local
habilitado; su smoke terminó PASS 9/9 y dejó `evidence/DEV-006-angular-smoke-final.json`.
Ambos productores tienen ejecución satisfactoria independiente del otro. El
conteo formal de QA no cambia: la evidencia aún no equivale al candidato,
manifiesto/reset, suite funcional/visual ni acuse CT-006-26.

T024 Development queda PASS con build/contrato/regresiones y revisión
request/storage; T025 sólo PARTIAL: paquete local validado
`evidence/SPEC006-candidate-local.tar.gz` (SHA-256
`289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`). Auto-review
rechazó enviar el tar a Mac DEV para compilar la candidata. CT-006-26/27 siguen
BLOCKED y no hay `READY_FOR_QA` ni `IN_QA`.
