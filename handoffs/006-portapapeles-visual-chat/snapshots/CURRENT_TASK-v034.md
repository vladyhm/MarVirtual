# HMS vigente — SPEC 006 Portapapeles visual del chat

## Handoff vigente — Coordinator → Tester, CT-006-26 retest preflight T034

- **Fecha/zona:** 2026-12-02T19:22-06:00 · America/Mexico_City.
- **Alcance confirmado:** compañía GeneralCompanies para “Dame las aplicaciones de HINEBA”; roles disponibles de HINEBA y catálogo de roles de TURNNO; relación pantalla→roles para “Los roles de ConsultaCatalogo”; aclaración de homónimos como referencias USER seleccionables. El PO retiró el último alcance rol→pantallas/etiqueta ADMIN completa, y se eliminó antes de la corrida final.
- **Referencia DEV:** `Traer` y comparación documentados arriba; sin SQL incluido ni cambio de SQL.
- **Resultados DEV:** API SPEC006 15/15; regresiones chat SPEC005 43/43; Angular unitarios 14/14; smoke Functional 17/17 en Edge aislado. Evidencia y comandos en `DEV_REPORT.md`, `evidence/T034-api-SPEC006.txt`, `evidence/T034-api-SPEC005.txt` y `evidence/suite-Functional-20261202-190550/`.
- **Candidato Angular sintético:** `spec006-angular-20261202-190550`, manifiesto SHA-256 `848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`.
- **API DEV:** PO-006-DEV-003 autorizó el tar SHA-256 `E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4`. Enviar PASS; release `e920737966a7d08a197ea0e5337729baaebe4a8783e21df31c7bf49d46eca7f4`; manifest digest posterior al envío `sha256:18275507032d44c9e5b4f782a90045e72fb551272745be22782a2431907c57f4`. No hubo rollback.
- **Límite de evidencia:** pruebas sintéticas verifican clasificación/filtros; no se consultó Mantarraya/SQL DEV ni se demostró la respuesta con roles reales TURNNO. El smoke no valida datos del catálogo.
- **Verificación:** runbook/Estado PASS; Auth Swagger y RAG Swagger HTTP 200; RAG v1 incluye `selectionVersion` y `selectableContent`. El primer health check devolvió respuesta vacía al iniciar; el reintento interno del runbook pasó. No se hizo consulta autenticada de roles reales TURNNO.
- **Residual:** primer tar rechazado por rutas con espacios pudo dejar carga `carga.*` en Mac DEV; no contenía credenciales, pero el wrapper no ofrece limpieza. Detalles en DEV_REPORT.md.
- **Asignación Tester:** ejecutar por cuenta propia el retest CT-006-26 Preflight del candidato `spec006-angular-20261202-190550`; verificar manifest, fixtures/reset y recorrido inicial sintético. Comando desde raíz:
  `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-Functional-20261202-190550\candidate.json'`
- **Límite de la asignación:** usar procesos/perfil Edge propios, Google Fonts bloqueado, sin navegador del PO. Este preflight sólo demuestra arranque/preparación; no es PASS funcional completo ni demuestra resultados reales de TURNNO. CT-006-27 queda bloqueado por identidad/fixture de QA no acreditados.
- **Estado:** `IN_DEVELOPMENT`; `READY_FOR_QA=NO`, `IN_QA=NO` para T034 hasta el acuse del candidato nuevo. No marcar READY_FOR_QA por Swagger ni por el smoke de Development.
# HMS vigente — SPEC 006 Portapapeles visual del chat

## Handoff completado — Coordinator recibe Tester T029 / QA en curso

- **Fecha/zona:** 2026-12-02T18:30-06:00 · America/Mexico_City.
- **Candidato exacto:** `spec006-angular-20261202-182207`; hash SHA-256 del manifiesto `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`.
- **Evidencia:** `handoffs/006-portapapeles-visual-chat/evidence/suite-All-20261202-182207/` (All 17/17); Functional con `-CandidatePath` sin rebuild: `handoffs/006-portapapeles-visual-chat/evidence/retest-Functional-20261202-182724/` (16/16). Unitarios Development 14/14.
- **Comando Tester (desde raíz del workspace):** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-182207\candidate.json'`.
- **Requisitos del preflight:** Edge aislado, servidor sólo `127.0.0.1:4306`, integridad del manifiesto, fixtures/rol/reset sintéticos y recorrido inicial lista→selección→caja→inserción sin envío. Registrar su propio reporte/evidencia como Tester.
- **Estado de tareas:** T002 PARTIAL por renderer Arial (Inter no cargó con Google Fonts bloqueado); T003/T004 PASS técnico; T005 PARTIAL porque no hay consulta autenticada ni acceso/canal/fixture QA acreditado. T026 sólo desplegó API conforme a la autorización previa; Angular permanece local.
- **Gates:** `READY_FOR_QA=YES`, `IN_QA=YES` desde 2026-12-02T18:32-06:00, tras acuse independiente T029. CT-006-26 PASS; los demás casos conservan sus resultados reales.
# HMS vigente — SPEC 006 Portapapeles visual del chat

## Asignación anterior — completar preparación local (cerrada por DEV-006-017)

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **Handoff:** Coordinator → Development, mismo chat.
- **Alcance:** continuar T002, T003 y T004 según `specs/006-portapapeles-visual-chat/tasks.md`; para T005 ejecutar sólo el smoke independiente que no requiera acceso/cuenta real y registrar proveedor/acción faltante de integración.
- **Destino:** workspace local `MarVirtualWeb/`; evidencia en el handoff SPEC006. Sin nuevo despliegue, SQL, producción ni cambios API fuera del paquete API ya autorizado.
- **Insumos:** Figma nodo 1:40 ya leído; badge existente `badge bg-secondary`; selector Inter de plantilla; fixtures sintéticos existentes y Angular harness.
- **Entrega esperada:** mediciones/computed y capturas disponibles; reset/fixtures ampliados; runner reproducible Preflight/Functional/All que genere manifest, resultado por caso y limpie únicamente procesos/perfiles propios. Si una medición depende de red de fuentes o de referencia no disponible, conservar PARTIAL con evidencia y causa.
- **Gates:** no `READY_FOR_QA` ni `IN_QA` hasta candidato, recursos QA y acuse Tester definidos en el plan vigente.

## Actualización vigente — cierre T033

- **Fecha/zona:** 2026-12-02T18:02-06:00 · America/Mexico_City.
- **Handoff:** Development → Coordinator, mismo chat.
- **Resultado:** T033 PASS en Development. En la caja Usuarios y al insertar
  queda sólo el correo; la respuesta original conserva el nombre entre
  paréntesis. Se mantienen el tipo/ID y no cambia el request ni el perfil.
- **Verificación Development:** Angular unitarios 14/14 PASS; smoke sintético
  Edge headless 10/10 PASS, sin Google Fonts. Comando desde
  `MarVirtualWeb/`: `node scripts/spec006-clipboard-smoke.mjs`. Evidencia:
  `evidence/DEV-006-angular-smoke-user-email-box-final.json`.
- **Retest Tester:** ejecución independiente del runner actualizado, 10/10 PASS;
  caja e inserción sólo correo y respuesta original intacta. Evidencia:
  `evidence/TESTER-angular-smoke-user-email-box-retest.json`; dictamen registrado
  en `TEST_REPORT.md` y conciliado en `QA_COVERAGE.md`.
- **Estado de SPEC:** `IN_DEVELOPMENT`. El cambio de interfaz está en el
  workspace; no se desplegó Angular. API Mantarraya correspondiente a SPEC006
  sí fue desplegada previamente a DEV bajo PO-006-DEV-002.
- **Puertas:** no se declara `READY_FOR_QA` ni `IN_QA`. La verificación
  reportada por Development no sustituye Tester ni cubre el candidato Angular
  contractual, integración autenticada, comparación visual/computed ni el
  preflight independiente requerido por L3.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar candidato Angular, preflight contractual y cobertura L3 independiente; resolver visuales/computed | Coordinator coordina; Development prepara los insumos faltantes; Tester ejecuta tras asignación | T033 PASS; gates formales continúan 0 PASS, 13 PARTIAL, 14 BLOCKED; `READY_FOR_QA=NO`, `IN_QA=NO` | No se requiere para las tareas ya autorizadas; sólo si cambia alcance/destino o para ordenar el cierre formal |

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **SPEC/nivel:** `specs/006-portapapeles-visual-chat/`, L3.
- **Origen/destino actual:** Development → Coordinator, mismo chat; T025/T026 desplegados a DEV y verificados, con gates de QA independientes pendientes.
- **Estado:** `IN_DEVELOPMENT`. B-006-001 conserva tareas parciales de recursos/fixture/runner/integración; hay implementación local aprobada en API/Angular. No se declara bloque consumidor listo para QA.
- **Último ciclo:** PO aprobó el paquete e inicio el 2026-12-02T16:04:20-06:00 · America/Mexico_City; aprobación `PO-006-DEV-001`. B-006-001 entra a `READY_FOR_DEV` y luego `IN_DEVELOPMENT`; estado y autorización registrados en `EXECUTIONS.md`.
- **Autorización:** `PO-006-DEV-001` para SPEC/Plan/Tasks y `PO-006-DEV-002` para T026 `Enviar` únicamente del paquete con SHA registrado a `mantarraya-dev`; SQL, producción, `.env.dev`/Azure, commit/push y otros destinos excluidos.
- **Referencias:** SPEC/Clarify/Plan/Tasks, `contracts/clipboard-chat.md`, `data-model.md`, `research.md`, `visual-map.md`, `quickstart.md`, `tests/test-plan.md`, `analysis.md` en el paquete.
- **Criterios:** FR-001..024 y SC-001..009; 27 casos CT-006-01..27. Checklist documental 16/16.
- **Decisiones:** sólo selecciones temporales; historial/contexto/borrador/chat actual conservados. Badge plano nativo `badge bg-secondary` de plantilla por Q-003; no Primary ni estilos inventados.
- **Evidencia actual:** lecturas/comparación Mac y reportes de Development en `DEV_REPORT.md`; Tester ejecutó el flujo, registró fallo inicial `EBUSY` y retest corregido 9/9 PASS en `TEST_REPORT.md`; ambos JSON en `evidence/`. Tester ejecutó independientemente el arranque sintético, sin acuse de candidato exacto.
- **Bloque en curso:** B-006-007/QA preflight tras T025/T026 PASS. `Preparar` creó candidata y `Enviar` activó la mejora en DEV con rollback disponible; `Estado` y Swagger Auth responden. Swagger RAG en `127.0.0.1:15009` devuelve HTTP 200 y expone `selectionVersion`/`selectableContent`. Integración funcional autenticada y QA independiente sobre candidato todavía no ejecutadas.
- **Avance por bloque (sin elevar a QA):** B-006-001 PARTIAL (suite runner formal/manifiesto, reset y visuales pendientes); B-006-002 PARTIAL (contrato compilado/desplegado, pruebas sintéticas 13/13, CT QA 21/22 no ejecutados por Tester); B-006-003/004/005 PARTIAL (smoke Tester 9/9 y unitarios 13/13; matriz formal/browser/historial completa pendiente); B-006-006 PARTIAL (Badge/fuente integrados, computed/capturas y teclado visual pendientes); B-006-007 PARTIAL/BLOCKED (API desplegada, pero preflight contractual/candidato Angular/fixture y QA de integración faltan). No se promueve ningún bloque como QA_ACCEPTED.
- **Siguiente responsable:** Coordinator debe encargar a Tester la suite de arranque independiente sobre el candidato accesible y registrar las dependencias faltantes de fixture/cuenta y visuales; no `READY_FOR_QA` hasta satisfacer el preflight declarado.

## Asignación Tester — preflight sintético solicitado por PO

- **Asignación/alcance:** `PO-006-DEV-001` también pide demostración Tester del flujo completo Angular sintético sin Google ni navegador del PO. Coordinator asigna a Tester en el mismo chat una comprobación independiente del runner de preparación, anterior a la puerta formal, limitada al arranque y CT-006-01..20 aplicables al recorrido descrito. No autoriza cambiar código ni probar el forward HTTP/API/DEV.
- **Comando desde `MarVirtualWeb/`:**

```powershell
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-angular-smoke.json'
node scripts/spec006-clipboard-smoke.mjs
```

- **HMS/referencias:** `DEV_REPORT.md`, `specs/006-portapapeles-visual-chat/tests/test-plan.md`, `TEST_REPORT.md`. El runner abre Edge headless con perfil temporal, usa fixtures sintéticos, bloquea Google Fonts, y cierra sus propios procesos. Evidencia Developer es sólo referencia, no ejecución Tester.
- **Límite de puerta:** es una preprueba puntual del arranque por instrucción PO, no `READY_FOR_QA`, no `IN_QA`, no acuse contractual CT-006-26 (falta candidato inmutable/manifiesto/hash, referencia visual completa y reset/cuentas conforme al test-plan), y no PASS de CT-006-01..25 como suite completa. Tester registra sólo lo que ejecute y las limitaciones.

### Retest final del caso de logout

Development agregó la verificación de que, tras cerrar sesión y reabrir el chat,
las cajas están vacías. Development smoke PASS 9/9. Tester repitió el comando
de manera independiente con `SPEC006_EVIDENCE_PATH` en
`evidence/TESTER-angular-smoke-retest-02.json`; exit code 0, 9/9 PASS y limpieza
completa. Las dos ejecuciones previas permanecen como historial. TEST_REPORT y
QA_COVERAGE recibieron la actualización. La puerta formal sigue cerrada.

### Retest después de corrección del runner

Development corrigió el cierre del árbol Edge/Angular y la eliminación del perfil;
el retest Developer pasó (DEV_REPORT/evidence Developer). Tester repitió por su
cuenta el comando, con `SPEC006_EVIDENCE_PATH` en
`evidence/TESTER-angular-smoke-retest.json`; exit code 0 y 9/9 checks PASS. El
primer intento `EBUSY` y su JSON quedan conservados. Esta demostración satisface
que Tester puede arrancar el arnés local autónomamente, pero no los insumos de
CT-006-26: candidato inmutable/manifiesto/hash, referencias/computed, identidad
QA/canal y reset formal. `READY_FOR_QA=NO` e `IN_QA=NO`. Tester entregó
`TEST_REPORT.md`; Coordinator recibió el resultado y conserva la asignación QA
formal para después de resolver esas dependencias.
- **Snapshots:** `snapshots/` conserva SPEC/Clarify previos a correcciones, Plan/Research/Tasks/mapa visual previos a Q-003, selector previo y estado general previo. No se sobrescribió evidencia ajena.
- **Snapshots del ciclo SDD-006-002:** SPEC-v003, CLARIFY-v003, PLAN-v002, RESEARCH-v002, TASKS-v002, TEST_PLAN-v001, CONTRACT-v001, ANALYSIS-v001 y registros previos, todos en `snapshots/`. Los cambios de contrato de esta revisión son documentales, no código.
- **Git observado:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol previo con cambios; no commit/push/rama nueva.

## Preflight y acuse antes de QA

| Insumo | Estado / dueño |
|---|---|
| Peer SSH para referencia Mac | PASS: `Traer` por `192.168.3.188`, identidad fijada, copia válida y comparación registrada en DEV_REPORT. |
| Forward local de API Mantarraya DEV | Disponibilidad PASS: Swagger `RAG-MarVirtual` HTTP 200 en `127.0.0.1:15009`; proxy continúa a Mac `127.0.0.1:15008`. Eso no prueba que SPEC006 esté desplegado (campos no observados) ni integración con candidato. |
| Candidato exacto / manifiesto / build / SHA / imagen / URL | BLOCKED: todavía no implementado/entregado. Development. |
| Identidad sintética de pruebas | Diseñada para harness; no disponible. Development prepara, Tester comprueba. |
| Cuenta/canal propio de integración DEV | No entregado; Development/proveedor autorizado, sin secretos en repositorio. |
| Fixture/reset | F6/H6 definidos en matriz, runner por implementar T003/T004. |
| Referencias | Figma y capturas PO disponibles; Badge nativo localizado; Inter de plantilla aprobado y aplicado por Q-004. Capturas/computed de referencia y comparación siguen pendientes T002/T023. |
| Smoke Development sintético | PASS: `node scripts/spec006-clipboard-smoke.mjs`; 9 checks, Edge headless y Google Fonts bloqueado. Evidencia Development en `evidence/DEV-angular-smoke.json`. |
| HTTP/API contra DEV Mac | Forward disponible (Swagger 200); integración funcional/código SPEC006 no verificados. `192.168.3.188` identifica al peer SSH; forward local permanece `127.0.0.1:15009` → Mac `127.0.0.1:15008`. |
| Asignación/acuses Tester | Preprueba sintética completada; no existe acuse contractual del candidato para IN_QA. |
| Preparación / smoke funcional local | Smoke Development PASS y preprueba sintética independiente Tester PASS 9/9; preflight formal del candidato/API/visuales BLOCKED; no READY_FOR_QA. |

## Comando contractual para el futuro preflight

Runner disponible para arranque y recorrido sintético Angular en Edge headless:

```powershell
node scripts/spec006-clipboard-smoke.mjs
```

Development y Tester ejecutaron el comando cada uno en perfil aislado; los
resultados propios están separados en `DEV_REPORT.md` y `TEST_REPORT.md`. Tester
demostró que puede iniciar el arnés sin Google ni sesión PO. El comando no
identifica un candidato inmutable ni prueba el forward API DEV/comparación
tipográfica, que siguen bloqueando la puerta formal.

## API / SQL

Development implementó extensión aditiva de proyección RAG en `../API_dev/`,
manteniendo request/endpoints/autorización; 10 pruebas sintéticas API pasan. No
se hizo SQL nuevo ni lectura SQL DEV. T025 validará mapping/paquete SHA/Preparar;
T026 Enviar sólo con alcance DEV aprobado; T031 comprueba integración Angular y
conserva límites de integración.
El preflight SQL permanente se exige si un alcance posterior lo necesita; no
se toma como satisfecho por reportes anteriores.

## Addendum de coordinación — decisión de fuentes y avance vigente

**2026-12-02 · America/Mexico_City.** El PO emitió PO-006-VIS-003: seguir las
fuentes de la plantilla. Coordinator integró Q-004 en SPEC/Clarify/mapa/Tasks;
Development aplicó Inter a los cuatro selectores del componente, quitó los
imports exclusivos de Instrument Sans/Wix y obtuvo `npm run build --
--configuration development` PASS. No se cambiaron otros valores visuales.
Al momento de esta nota, T009 había llegado a 12 pruebas API (incluye serialización/reapertura y legacy);
En ese corte T006 seguía PARTIAL; la actualización posterior DEV-006-008 lo elevó a PASS. CT-006-23/24 permanece BLOCKED por
candidato/referencia, mediciones/capturas desktop/mobile y teclado; no se exige
descargar tres familias anteriores. T006/T009 quedan PASS para Development con
13/13 pruebas de contrato; T010 queda PASS: 12 catálogo/compatibilidad en su corrida inicial,
43 SPEC005, 7 SPEC004 y 5 multi-app. Las corridas de Tester anteriores al
cambio de fuente siguen siendo sólo evidencia funcional sintética y no cubren
fidelidad visual del nuevo candidato. `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Coordinar cierre de preparación, gates de integración y eventual handoff QA L3 | Coordinator | `IN_DEVELOPMENT`; preprueba Tester 9/9 PASS; Swagger disponible; API funcional y fuentes/computed visuales pendientes | Ninguna para verificación local; no T026 `Enviar` ni ampliar destino. |

## Actualización Development — 2026-12-02 17:17-06:00

T011 PASS. Angular unitarios 8/8: referencias/versión inválida legibles sin
acción, etiqueta discordante, ID/tipo/textos inválidos, estructura inválida,
caret/rango conservando texto, inserción al final, reemplazo por tipo, límite y
cero llamada a sendMessage. T014/T015 siguen PARTIAL: falta cursor inicial y
obsoleto, además de inspección formal de requests/storage. La suite API actual
queda 13/13 para T006/T009; T010 PASS con regresiones locales declaradas.
Resultados en DEV_REPORT addenda DEV-006-008/009. CT formales no se elevan por
estos checks de Development; READY_FOR_QA=NO e IN_QA=NO.

## Actualización final de fuente y retest — 2026-12-02 17:25-06:00

La pila del componente coincide literalmente con la plantilla: `Inter, sans-serif`.
Build con salida temporal única y unitarios Angular 8/8 PASS. Tester repitió el
arranque/flujo sobre el workspace actual: 9/9 PASS con Google Fonts bloqueado;
evidencia `TESTER-angular-smoke-fonts-retest-02.json`. El intento previo de
copiar a `dist` acabó EPERM y no se registra como PASS; no afectó build temporal,
pruebas ni smoke. T002 sigue PARTIAL por falta de computed/capturas comparativas;
`READY_FOR_QA=NO`, `IN_QA=NO`.

## Continuación solicitada por PO — 2026-12-02 17:31-06:00

HMS: Coordinator → Development para completar los casos unitarios locales;
retorno a Coordinator para sincronizar esta guía. Tareas T014/T015 ampliaron
los unitarios Angular a 13/13: seis tipos/reemplazo independiente, cursor
inicial, caret obsoleto al final, rango/texto conservado, límite, activación
por teclado sin submit, cero escritura a Storage y respuesta tardía ignorada
al destruir el chat. Build Development en salida temporal única PASS.

El smoke Development lanzado desde `MarVirtualWeb/scripts/spec006-clipboard-smoke.mjs`
sirvió el harness, pero Edge no estableció CDP dentro de esta sesión; se detuvo
sin JSON ni PASS. No afecta el resultado independiente Tester 9/9 en
`evidence/TESTER-angular-smoke-fonts-retest-02.json`. La guía quickstart ahora
apunta al comando actualmente ejecutable y separa sus límites del preflight
contractual. T002–T005 continúan PARTIAL; T014/T015/T017/T019/T020 quedan
PARTIAL hasta completar la suite formal navegador; CT-006-23/24/26/27 siguen
pendientes. `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Preparar runner/candidato inmutable, manifiesto/reset/referencias y completar la cobertura browser; luego reintentar preflight independiente | Development / proveedor de candidato; Tester tras asignación Coordinator | `IN_DEVELOPMENT`; build y 13 unitarios PASS; smoke de Development no completó CDP; Tester previo PASS 9/9 sintético | Ninguna para reparar runner/cubrir localmente. No ejecutar `Enviar`, usar SQL/producción ni ampliar destino. |

## Corrección del smoke de Development — 2026-12-02 17:35-06:00

El primer intento descrito arriba no completó CDP; al reintentarlo con la ruta
explícita de Edge y loopback local habilitado, Development obtuvo PASS 9/9 y
guardó su propio JSON `evidence/DEV-006-angular-smoke-final.json`. Esta evidencia
es separada de Tester y sólo demuestra el recorrido sintético. Build + unitarios
13/13 + smoke propio 9/9 pasan. `T002–T005` conservan pendientes formales;
T014/T015/T017/T019/T020 siguen parciales por cobertura no completa. CT formal
QA permanece 0 PASS / 13 PARTIAL / 14 BLOCKED; `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Entregar candidato inmutable, matriz/reset contractual, referencias/computed y preparar integración; después asignar preflight | Development / proveedor; Coordinator y Tester en sus pasos | Smoke Developer 9/9 y smoke Tester 9/9 independientes; no candidato formal, no comparación visual ni CT-006-26/27 | Ninguna para terminar preparación local. No `Enviar`, SQL, producción ni ampliación de destino. |

## Despliegue DEV autorizado y verificado — 2026-12-02

El PO autorizó T026 por `PO-006-DEV-002`; Plan, Tasks y `AUTHORIZATIONS.md`
quedaron actualizados antes de invocar el runbook. T025 `Preparar` y T026
`Enviar` completaron con el mismo paquete local
`evidence/SPEC006-candidate-local.tar.gz`, SHA-256
`289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`.
La candidata preparada fue `rel-289e88badc3c8de8512386642243564626aaff168007afee78ed6251c53215b5`;
`Enviar` reportó despliegue validado por Swagger. El runbook conservó la imagen
anterior y su health check pasó tras un primer curl vacío durante el arranque;
rollback no requerido.

Verificación posterior: `Estado` respondió “Mantarraya DEV: Swagger responde en
la Mac”; GET `/swagger/RAG-MarVirtual/swagger.json` por `127.0.0.1:15009` dio
HTTP 200, 11.586 bytes, versión `v1`, con `selectionVersion` y
`selectableContent`. SHA del tar permanece igual. No se hizo consulta autenticada
ni prueba funcional contra cuentas/datos DEV. No SQL, Azure, `.env.dev`,
producción, commit o push.

`READY_FOR_QA=NO`, `IN_QA=NO`: falta el runner/preflight contractual T029,
referencias/computed visuales y fixture/cuenta autorizada para la integración
CT-006-27; Tester debe ejecutar por su cuenta en la versión exacta y reportar.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar preflight y suite L3 independiente; preparar datos/canal QA y cotejo visual | Coordinator asigna; Tester ejecuta; proveedor habilita fixture/cuenta y Development aporta candidato/manifest | T025/T026 PASS; API DEV activa y Swagger validado; QA formal sigue 0 PASS, 13 PARTIAL, 14 BLOCKED | La autorización T026 ya registrada sólo cubre este paquete y `mantarraya-dev`. No requiere nueva aprobación para las pruebas locales declaradas; cualquier cambio de alcance/destino requerirá registro propio. |

## Estado de T024/T025 y límite de aprobación — 2026-12-02 17:45-06:00

T024 quedó PASS para build Angular/API, regresiones locales y revisión de
requests/storage; detalles en DEV-006-013. T025 validó localmente el staging
saneado y creó `evidence/SPEC006-candidate-local.tar.gz` (146 archivos,
SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`).
Tres archivos difieren del snapshot Mac, exactamente DTO y proyecciones SPEC006;
los componentes Utilerias y AlphaInventory coinciden. Los perfiles de
publicación, ServiceDependencies, launchSettings y artefactos sensibles se
excluyeron.

El intento que iba a ejecutar `Preparar` (enviar paquete a `192.168.3.188` para
compilar candidata, sin activarla) fue rechazado por auto-review por falta de
confirmación explícita visible del payload/destino. No se repitió por otro medio.
T025 queda PARTIAL; T026 `Enviar` sigue fuera del alcance. Hace falta la
aprobación explícita del PO sólo para la operación `Preparar` del tar y SHA
registrados. `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Autorizar o rechazar `Preparar` para el paquete saneado; después completar visual/candidato y preflight formal de Tester | Product Owner para autorización; Development para preparar; Coordinator/Tester según handoff | T025 PARTIAL; tar local validado; candidato remoto no compilado; QA formal 0 PASS / 13 PARTIAL / 14 BLOCKED | Confirmar específicamente envío de `SPEC006-candidate-local.tar.gz` SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5` a Mac `192.168.3.188` para `Preparar`; esto no incluye `Enviar`. |


## Acuse Tester — T029 / inicio QA independiente

- **Fecha/zona:** 2026-12-02T18:31-06:00 · America/Mexico_City.
- **Candidato:** `spec006-angular-20261202-182207`, URL loopback `http://127.0.0.1:4306/administracion-accesos`, manifest SHA-256 `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`.
- **Comprobación propia:** Preflight 3/3 PASS; All 17/17 PASS en Edge 158.0.4370.45, perfil temporal y Google Fonts bloqueado. Evidencia: `evidence/retest-Preflight-20261202-183014/` y `evidence/retest-All-20261202-183050/`; dictamen completo en `TEST_REPORT.md`, TEST-006-007.
- **Acuse:** puedo iniciar las comprobaciones del candidato local con fixtures sintéticos y reset; CT-006-26 PASS como acuse de preparación. CT-006-27 de integración autenticada sigue BLOCKED por insumos QA proveedor no acreditados; la fuente tipográfica renderizada fue Arial, por lo que la fidelidad Inter sigue PARTIAL. No promuevo el resto de casos.

## Estado vigente de fase — Coordinator

`READY_FOR_QA=YES`, `IN_QA=YES` desde 2026-12-02T18:32-06:00. Tester acreditó
el arranque autónomo y recorrido sintético del candidato exacto. CT-006-26 PASS
sólo como preparación; CT-006-23 PARTIAL, CT-006-24 y CT-006-27 BLOCKED.
Cobertura formal actual: 1 PASS / 16 PARTIAL / 10 BLOCKED. No `QA_PASSED` ni
cierre de SPEC.


