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
| CT-006-27 | Integración DEV; B-007 | BLOCKED / no ejecutado | Coordinator; matriz E-DEV; Swagger disponible en `E-006-DEV-06` | Forward Swagger respondió 200, pero no se verificó la versión con código SPEC006 desplegado, autenticación, cuenta/canal QA ni fixture del proveedor; Swagger no demuestra flujo funcional. |

Conteos de casos únicos: PASS 0, FAIL 0, PARTIAL 13, BLOCKED 14. Ejecuciones
Tester: 5 intentos del comando hasta este corte (un FAIL de limpieza, un timeout
por socket restringido antes de llegar al flujo, tres retests exit code 0). No
se registra FAIL de requisito funcional; el runner inicial sí falló.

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
