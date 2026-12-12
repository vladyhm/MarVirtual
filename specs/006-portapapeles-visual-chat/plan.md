# Plan — SPEC 006 Portapapeles visual del chat

## Delta aprobado Q-021 — Catálogos generales de seis entidades

**Nivel:** L3. **Destino:** fuente API compartida `D:\Proyectos\API_dev`, migración SQL solo lectura en `MarVirtualDb_Dev`, despliegue `mantarraya-dev`, pruebas Angular DEV; sin UI/diseño, login, Foundry/Azure, producción ni cambios de otros productos. La instrucción PO «Adelante con las correcciones no solicites autorización corrige todo lo necesario» cubre este delta y su despliegue a DEV, dentro de esos límites.

**Decisión de diseño:** un diccionario central asocia seis tipos de entidad con alias normalizados; un parser común acepta patrones y fronteras completas de palabra. Se ejecuta antes del fallback contextual genérico, conservando los resolvers de consultas filtradas antes del catálogo general. El intent global se distingue de `ListEntityOnly` relacional, para no activar su consulta general durante seguimientos. `permisos` no es alias de `roles`. Plural aislado es global sólo si no aplica un seguimiento aprobado con contexto válido; una ficha azul de Angular nunca es contexto ni filtro.

**Acceso a datos:** migración aditiva crea un SP de sólo lectura para los catálogos generales (`MARVIRTUAL.Chat_ListEntities`, nombre sujeto a verificar contra esquema/convenciones existentes). El SP reusa `MARVIRTUAL.Chat_AssertFaroAdmin`, lee los catálogos por tipo sin joins a tablas de asociación y aplica sólo elegibilidad/estado de la propia entidad (puede consultar padre directo para elegibilidad, no exigir una relación de acceso). Devuelve proyección compatible con los IDs estructurados de selección existentes. `MARVIRTUAL.Chat_ExploreAccess` y sus relaciones/direcciones permanecen intactos. No se agrega grants.

**Compañía reportada:** lectura SQL DEV confirmó `GeneralCompanies.Code=MarV02`, `Name=TPRefacciones Refa`, activa y con cero vínculos activos en `CompanyApplications`. Se corrige el listado general para leer compañías activas directamente; no se insertará una compañía ni un vínculo duplicado.

**Fixture:** extender el loader reversible con una aplicación activa sintética sin fila `CompanyApplications`, usando identidad/clave reservada, guardas de colisión y Verify. Reset elimina/restaura únicamente esa fila sintética. Ninguna fila previa o real se modifica.

**Pruebas:** matriz automatizada de patrón común × seis tipos, variantes de alias, mayúsculas/acentos/puntuación, fronteras de palabra y negativos; precedencia de filtros explícitos y seguimiento válido; autorización, forma/IDs del SP, Foundry=0 y regresión a consultas relacionales. Angular DEV repite siete frases históricas de aplicaciones, al menos una por los otros tipos, igualdad de listados, ficha sin filtro, ambas direcciones relacionales, TPRefacciones y app huérfana. Evidencia de datos reales sólo por conteo/hash salvo los nombres de catálogo expresamente requeridos; sin exportar usuarios.

**Orden:** Coordinator confirma nombres, PK, criterios de elegibilidad, contrato, fixture, matriz y reversión; Development trae snapshot de la API activa y compara con `API_dev`; preflight SQL `marvirtual_dev`; SP DEV primero; parser/API y pruebas; fixture Load/Verify; empaquetado/despliegue permitido; Tester ejecuta instalación y Angular desde su entorno. Dependencias acíclicas: SP→Repository/API→candidato DEV→Angular QA; la matriz de parser puede avanzar en paralelo al SP. Reversión manual: conservar imagen previa, revertir API según runbook, después quitar sólo el SP aditivo con rollback revisado y finalmente resetear sólo fixture. Sin reversión semántica automática.

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3.  
**Estado:** `IN_DEVELOPMENT` reabierto por PO-006-REOPEN-001 el 2026-12-07; gates parciales/incompletos se conservan en `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md`. Alcance vigente congelado.  
**Delta T035:** API anterior desplegada; aclaración Q-009 requiere corrección aditiva. Todo nuevo `Enviar` requiere autorización del SHA exacto.  
**Rama:** `main`, sin cambio. **Entrada:** [SPEC](spec.md), Q-001..Q-009 aprobadas/registradas.

## Resumen

Añadir selección explícita desde resultados estructurados y un atajo temporal
por cada una de las seis entidades. Insertar su texto en el composer preservando
el borrador, sin envío ni llamadas. Conservar historial, mensajes, contexto,
login y permisos vigentes; sólo se limpian las selecciones al finalizar la
apertura del chat. Q-003 fija el Badge plano nativo `badge bg-secondary` de
plantilla Angular, no Primary ni valores forzados de Figma. El [mapa visual](visual-map.md)
identifica los recursos y preparación faltante.

### Delta de alcance de roles — Q-006..Q-009

La corrección solicitada añade tres comportamientos sin rediseño: (1) las
respuestas ROLE no emiten el rótulo genérico `Estado de los resultados` ni
atributos vacíos; (2) la referencia estructurada del rol usa
`ROL-APLICACION` como `displayLabel`/`insertionText`, calculado desde los campos
de rol y aplicación (por ejemplo, `ADMIN-TURNNO`), mientras el texto legible de
la respuesta conserva su presentación actual; (3) consultas ROLE_USER pasan
el filtro de aplicación aun con la forma “en REVANNCHA”; (4) inicialmente se
planteó que el encabezado USER de ROLE_USER/RIGHT_TO_LEFT fuera informativo/no
seleccionable, dejando sólo ROLE como selección en ese resultado. Esa decisión
quedó supersedida por Q-011: USER y ROLE son referencias seleccionables tipadas,
cada una actualiza sólo su caja y mantiene la respuesta visible sin envío.
Otras referencias USER conservan su selección. Angular conserva el Badge y
mecanismo de selección existentes; el
API no persiste selección ni modifica permisos/SP. Q-009 mantiene los destinos
aprobados: `MarVirtualWeb/` y API oficial
`D:\Proyectos\API_dev`; cualquier nuevo `Enviar` requiere autorización del
paquete exacto a DEV.

## Contexto técnico

| Área | Decisión |
|---|---|
| Cliente | Angular 22 standalone, TypeScript estricto, Signals/FormsModule/HttpClient existentes; `MarVirtualWeb/`. Sin nueva biblioteca ni framework. |
| API | .NET 8, Mantarraya compartida en `../API_dev/Mantarraya.Auth.Api`; proyección aditiva de RAG-MarVirtual. No API paralela. |
| Contrato | `presentation.selectionVersion/selectableContent` opcionales y strings compatibles. Request/endpoints actuales sin campos de selección. |
| Identidad | UUID opaco de resultado por identidad interna/ámbito de respuesta; seis tipos allowlisted desde la proyección de servidor. Nunca inferir texto o publicar PK de dispositivo. |
| Estado | Seis referencias en instancia de página; no singleton raíz ni storage. El historial puede conservar metadata del resultado, jamás selección. |
| Datos | SP existentes ya proyectan identidades. Sin migraciones, tablas ni consultas SQL nuevas; no se ejecuta SQL en este diseño. |
| Diseño | Badge plano nativo `badge bg-secondary` por Q-003; GAP-VIS-001 resuelta. Fuentes/layout existentes; GAP-FONT-001 y capturas/computed se preparan antes del bloque dependiente. |
| Pruebas | API contract/regresiones aisladas y Angular real en Chromium con perfil temporal, fixtures sintéticos, reset y contadores. Vitest/TestBed complementan, no reemplazan navegador. |
| Herramientas | PowerShell 7, Angular CLI, .NET y Chromium ya usados por el proyecto; servidor de harness con Python existente. Sin paquetes nuevos; controlar navegador mediante capacidades nativas/CDP. |
| Destinos propuestos | Windows local para fuentes/pruebas; sólo Mac DEV `mantarraya-dev` si PO aprueba integración/despliegue del paquete. Producción, secretos e infraestructura excluidos. |
| Escala/límites | Seis selecciones máximas; inserción literal, máximo vigente 2.000 caracteres, cero llamadas en selección/inserción. |

## Comprobación de Constitución, antes y después del diseño

| Regla | Evaluación documental |
|---|---|
| Rol/autoridad | Coordinator posee los documentos SDD; Development posee código y verificaciones técnicas; Tester posee QA independiente. El paquete fue aprobado después de SDD-006-002 por PO-006-DEV-001; ninguna evidencia de Development se presenta como QA. |
| Arquitectura | Reutiliza Angular/Mantarraya/RAG-MarVirtual. No SQL en navegador ni nueva lógica de permisos. |
| Negocio/SP | Sólo proyección de datos ya autorizados. Sin nuevas reglas de negocio ni duplicación de SQL en API. |
| Datos sensibles | Referencias opacas; sin PK/device tokens/contactos extra; autorización por solicitud preservada. |
| Fidelidad | Q-003 fija el Badge plano nativo de plantilla y resuelve GAP-VIS-001. No se fuerzan valores de Figma sobre ese Badge. Fuentes/capturas/computed siguen como preparación T002 antes de su consumidor. |
| Testabilidad | Matriz ejecutable prevista, tareas de preparación previas y condiciones verificables; no se declara ejecutable un script aún inexistente. |
| QA L3 | Tester autónomo, startup/reset antes de READY_FOR_QA, acuse separado de resultado; no Google ni navegador PO para la suite. |
| Historia | No se reabren/corrigen dictámenes previos de SPEC 002–005; pendientes de baseline no se convierten en PASS. |
| Cierre | Sólo orden expresa PO; sin commit/push ni despliegue implícitos. |

No se propone excepción a Constitution. Las brechas de recursos/preparación no
se presentan como cumplimiento ya ejecutado.

## Diseño por historia

- **US1/US3:** API genera contenido con fragmentos tipados desde filas ya
  autorizadas; renderizar una sola versión de la lista. Página recibe la
  referencia y la ubica en la posición del mismo tipo; subcomponente de cajas
  presenta datos y emite eventos, sin servicios/API. En selección USER con
  etiqueta correo + nombre parentético, la caja temporal usa sólo el correo
  para mostrar e insertar; conserva el mensaje original y su ID/type (Q-005).
- **US2:** página conserva cursor real antes de perder foco, inserta sin
  reemplazar rangos ni truncar y devuelve foco. Botón de caja y acción de
  resultado no son submit. No leer cajas en `sendMessage`.
- **US4:** estado ligado a la instancia de página, destrucción/retorno/logout
  limpian sólo clipboard. No se cargan selecciones desde respuestas, historial
  o storage. No se altera `listConversations/openConversation/clearContext` ni
  las reglas del chat al cambiar conversación dentro de la página.
- **US5:** reutilizar la pieza exacta de Badge y semántica accesible sin cambiar
  colores del resultado. T002 debe resolver fuentes/acción/foco/Badge desde
  originales; se usa el Badge nativo fijado por Q-003, sin crear otra pieza visual.
- **US6:** build/harness separado. Mocks sólo de identidad/respuestas sintéticas
  y una ruta de salida propia del harness. Producto conserva su bootstrap,
  guard y servicios. El runner conduce Angular en navegador real y detecta
  solicitudes/almacenamiento; el contrato API se prueba aparte, sin afirmar
  que el mock acredite el servidor.

## Estructura y propiedad futura

| Módulo/archivo | Cambio futuro permitido |
|---|---|
| `MarVirtualWeb/src/app/features/access-admin/models/access-admin-chat.models.ts` | DTOs aditivos tipados. |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts/.html/.scss` | Selección, renderizado, cursor y ciclo de vida; preservar estilos aprobados. |
| `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.ts/.html/.scss` | Entradas/salidas de las seis posiciones y Badge exacto; sin API ni CSS aproximado. |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` | Casos técnicos de selección/edición/lifecycle. |
| `../API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/RagChatContracts.cs` | Referencias y fragmentos opcionales, compatibilidad. |
| `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualPresentation.cs` | Metadata segura y distinción desde identidad. No cambiar clasificador, SQL ni permisos. |
| `../API_dev/Mantarraya.Auth.Api.Tests/` | Pruebas de proyección/serialización/autorización/compatibilidad según organización existente. |
| `MarVirtualWeb/src/test-harness/spec006/`, `MarVirtualWeb/angular.json` | Bootstrap, fixture, driver y estilos/fuentes locales sólo de pruebas. No bypass en producto. |
| `tests/Invoke-Spec006ClipboardSuite.ps1`, `tests/Serve-Spec006Harness.py` de este paquete | Runner/servidor futuros del candidato aislado. No existen ni se ejecutaron en esta etapa. |

No crear carpetas vacías ni mover módulos. No modificar código de SPEC 005 por
estar seleccionado como baseline; el cambio se limita a archivos comunes que
requiera esta SPEC cuando se autorice Development.

## Dependencias y secuencia

| Bloque | Resultado | Proveedor / condición |
|---|---|---|
| B-006-001 | Preparación verificable de referencias, fixture/harness y baseline | PO aprueba paquete/preparación; T001–T005 acreditan recursos/comandos. |
| B-006-002 | Proyección estructurada aditiva y segura | B-001; contratos y fixtures disponibles; comparar fuente activa API antes de editar. |
| B-006-003 | Seleccionar/reemplazar en seis cajas | B-001/B-002; Badge/referencias exactas resueltas para piezas visibles. |
| B-006-004 | Inserción en composer sin envío | B-003; cursor/eventos y escenarios de edición definidos. |
| B-006-005 | Limpieza temporal y regresión del chat actual | B-003; historial/fixtures de baseline disponibles. |
| B-006-006 | Fidelidad/accesibilidad de estados completos | B-001/B-003/B-004/B-005; sin brecha visual ni de fuentes. |
| B-006-007 | Candidato, prueba de arranque autónoma y QA L3 | B-002..006 verificados; evidencia DEV y acuse Tester antes de promoción. |
| B-006-008 | Presentación, selección y filtro de roles por aplicación | B-002 contrato/proyección y B-003 caja/metadata; T035 aprobado, pruebas sintéticas y fixture/canal QA para consulta real. La decisión inicial de que USER de agrupación ROLE_USER fuera informativo quedó supersedida por Q-011; actualmente USER y ROLE son referencias tipadas seleccionables en sus cajas respectivas. |
| B-006-009 | Regresión de consultas y selección de usuarios/roles | B-002 contrato/proyección; Q-010 histórico: usuarios por aplicación usan `APPLICATION_USER/LEFT_TO_RIGHT` según la fila Q023-07 de `q023-relation-matrix.md`; role lookup con usuario prefijo resuelve correo y alias EL FARO; header USER de ROLE_USER es seleccionable, email-only. T040 amplía las variantes de roles por correo. Pruebas sintéticas y retest del candidato actualizado; sin SQL/SP/permisos. |
| B-006-010 | Listados genéricos por entidad y consulta exacta de usuarios por rol | B-002 contrato/proyección y resolución determinista de intención: compañías/aplicaciones por `COMPANY_APPLICATION`, pantallas por `APPLICATION_SCREEN`, roles por `ROLE_DESCRIPTION`, usuarios por `APPLICATION_USER`, dispositivos por `USER_DEVICE`; asignaciones role-user por `ROLE_USER`. T038 cubre listados sin filtros para seis entidades y negativos con filtros explícitos; T039 cubre la pareja rol+aplicación exacta; T040 está en B-006-009 para roles por correo. Pruebas API sintéticas y retest independiente; sin cambios SQL/SP/permisos/Foundry/UI. |

Grafo proveedor→consumidor sin ciclos. La preparación de B-001 es trabajo futuro
que requiere autorización del PO; no queda READY_FOR_DEV automáticamente. Las
piezas consumidoras no se despachan con un proveedor faltante. La matriz de
decisiones, aceptación/riesgos y tareas por bloque vive en `tasks.md`.

## Testabilidad y preflight

`tests/test-plan.md` contiene los casos, capas, datos, reset, esperado/evidencia
y responsables por criterio. T001–T005 preparan lo no disponible; Tester no
debe descubrir cuentas/fixtures por su cuenta ni usar una sesión del PO.

**Antes de READY_FOR_DEV de consumidores:** aprobación PO, decisiones materiales
resueltas y recursos/casos ejecutables en el punto declarado. Faltan fuentes
aisladas, referencias computadas y runner/fixture: no hay promoción en este diseño.

**Antes de READY_FOR_QA:** Development entrega build/hash manifiesto/URL y versión
de navegador, fixtures/reset, referencias, comando reproducible y smoke del mismo
candidato. Tester ejecuta primero `-Mode Preflight` por su cuenta, abre el chat
real, demuestra identidad sintética, reset y lista→selección→caja→inserción sin
envío y registra acuse en CURRENT_TASK. Esta prueba inicial sólo acredita
preparación; después repite casos completos. Sin ese acuse no hay READY_FOR_QA
ni IN_QA. Un HTTP 200 o resultado TestBed no sustituye el recorrido.

## Flujo de API compartida en DEV

El PO autorizó el bloque de API y el destino DEV mediante `PO-006-DEV-001` y
autorizó el despliegue de esta candidata mediante `PO-006-DEV-002`. Development revalida Git/API,
trae la referencia Mac a carpeta aparte y compara sin sobrescribir API_dev;
valida mapping Auth/Utilerias/Hineba.AlphaInventory; compila y prueba contrato y
regresiones HINEBA/Faro. Empaqueta staging saneado con SHA-256 y `Preparar`.
Para esta ejecución `Enviar` está autorizado sólo con el mismo paquete saneado
de T025, SHA-256
`289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`, hacia
`mantarraya-dev` en la Mac `192.168.3.188`; conservar imagen anterior, validar
Swagger/versión y dejar que el runbook revierta si falla. Esta autorización no
incluye SQL, `.env.dev`, Azure, producción, commit/push ni otros paquetes o
destinos. Tester verifica el flujo Angular por proxy `/api` al túnel DEV
existente y coteja versión. Esto no sustituye la suite aislada solicitada.
No se ejecuta este flujo para redactar SDD, ni se modifica `.env.dev`, Azure o
SQL. Si se requiere consulta SQL DEV posterior, se actualiza alcance y se exige
el preflight independiente de WORKFLOW; no se reutiliza el acceso anterior.

## Riesgos y mitigación

| Riesgo | Mitigación / propietario |
|---|---|
| Contrato público hoy sólo texto | B-002, versión opcional/fallback, tests de contenido e historial; Development. |
| ID sensible o etiqueta homónima | UUID opaco, distinción API, whitelist de datos; B-002 y Tester. |
| Borrador borrado o submit por bubbling | Inserción no destructiva y eventos semánticos; B-004, CT-006-08..13. |
| Selecciones persistidas junto al mensaje | Estado sólo de instancia y aserciones request/storage/serialización; B-005. |
| Historial/contexto alterados por solicitud inicial | Q-001 prevalece; regresión explícita, sin modo efímero de API. |
| Fuentes/referencias no preparadas | Badge resuelto por Q-003; GAP-FONT-001 y captura/computed T002 pendientes, bloque dependiente detenido; Coordinator/Development. |
| Harness simula todo y oculta defecto API | Distinguir contrato LocalDB del recorrido Angular→T042→`MarVirtualDb_Dev`; sólo este último prueba integración DEV. |
| Fixture compartida podría alterar catálogo existente | Manifiesto con IDs deterministas y prefijo reservado; transacción; validar identidad de IDs/marcas; reset limitado a IDs manifiesto; verificar conteos/IDs sintéticos; abortar ante colisión; prohibidos `TRUNCATE` y cambios de filas preexistentes. |
| Baseline SPEC 005 con pendientes | Registrar límite y retests afectados sin reetiquetar sus reportes. |

## Artefactos de diseño

`research.md`, `data-model.md`, `contracts/clipboard-chat.md`, `visual-map.md` y
`quickstart.md`. Tasks y matriz se generan después de este diseño, antes de
Analyze. No se identifican nuevas tecnologías o violaciones a justificar.

## Reejecución formal — SDD-006-002 / paso 2: Plan

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Se ejecutó
`setup-plan.ps1 -Json` después de completar Clarify. El script confirmó raíz y
reutilizó `plan.md` sin sobrescribirlo con una plantilla vacía.

- Phase 0: research reexaminado; Q-001..003 y R-001..006 coherentes. No hay
  incógnita material ni tecnología nueva que requiera otra investigación. No
  se atribuye lectura de runtime a comprobaciones de fuente.
- Phase 1: modelo, contrato, mapa visual y quickstart revisados. Se precisa
  validación de versión/metadatos inválidos conservando texto legible, sin
  convertir fallback en selección ni truncar etiquetas.
- Constitution antes/después: sin excepción nueva ni cambio de autoridad;
  recursos/runner/candidato pendientes con dueño y tarea. Las puertas de
  producto no se dan por satisfechas por completar esta etapa.
- Sin hooks before_plan/after_plan instalados. Git permanece en `main`; sin
  cambio de producto, SQL, ambiente o dependencia tecnológica.

Salida: Plan y artefactos de diseño revisados; siguiente etapa Tasks.

## Addendum de plan Q-017 — acceso DEV de QA y aislamiento de Chat68

El delta permanece L3 porque introduce autenticación/autorización de prueba y consulta datos de catálogo. El PO cambió expresamente el destino de fixture de una DB aislada a la base DEV compartida `MarVirtualDb_Dev`: la API candidata T042 y Angular atraviesan el mismo proxy/API actual, sin instancia paralela. Proveedor→consumidor: identidad QA existente verificada HTTP 200 y roles preservados → Angular local en perfil temporal → API T042 DEV → `MarVirtualDb_Dev` → Development carga un fixture aditivo con IDs deterministas/claves naturales únicas y prefijo `SPEC006CHAT68QA` → Tester verifica/query/reset/query desde Angular y, si pasa, corre Chat68. No se crean DB/esquema/tablas ni se alteran SP/permisos/configuración. `Load` sólo inserta filas ausentes del manifiesto; `Reset` restaura en sitio sólo valores/relaciones canónicos de esas filas dentro de transacción y conserva IDs identity; `Verify` comprueba manifiesto y destino/principal. Cualquier colisión, fila sintética ambigua o modificación fuera de valores canónicos aborta antes de escribir. No se ejecuta `TRUNCATE` ni DML a filas preexistentes. Las listas amplias pueden devolver otros registros DEV; se validan sólo sus referencias sintéticas y no se copian valores ajenos a evidencia.

El login Google de producto permanece intacto. El endpoint existente `/auth/login` se usa desde el perfil Edge aislado de Tester con la identidad QA existente y sus roles actuales. No desplegar una UI QA, no reducir roles ni alterar `.env.dev`. Sólo DEV. El SQL fixture runner apunta a `127.0.0.1,11433` / `MarVirtualDb_Dev` como `marvirtual_dev`, lee la credencial de su almacén local autorizado de forma efímera, exige SSMS cerrado, confirma el destino antes de cada acción y limita escritura a IDs/valores sintéticos deterministas.

Decisión de conexión resuelta por el PO el 2026-12-03: usar `MarVirtualDb_Dev` compartida; no provisionar otra DB ni cambiar la conexión de T042. `marvirtual_dev` no puede crear DB (`CREATE ANY DATABASE=0`, `ALTER ANY DATABASE=0`) pero sí DML en tablas del catálogo. Las consultas amplias pueden devolver otros registros DEV; la fixture no actualiza ni elimina esos registros y QA no conserva su contenido en evidencia. El preflight de escritura se realiza por sqlcmd con SSMS cerrado.

## Reejecución formal — SDD-006-003 / delta T035

Se mantiene el stack/destino anterior: proyección .NET en la API compartida y
consumidor Angular existente, sin SQL, SP, permisos ni cambio visual. El bloque
B-006-008 agrupa los tres resultados relacionados y depende de contrato y caja
seleccionable. La etiqueta `ADMIN-TURNNO` se obtiene de rol y aplicación
estructurados; no se deduce aplicación del texto visible. El normalizador del
prompt extrae usuario y aplicación por separado, y la consulta conserva el
filtro al repositorio. El PO autorizó el delta como `PO-006-SDD-003`; la aclaración
Q-011 reemplaza Q-009: el encabezado USER en ROLE_USER/RIGHT_TO_LEFT tiene referencia explícita; seleccionar USER sólo afecta Usuarios, seleccionar ROLE sólo afecta Roles. T037 corrige además la dirección de listado de usuarios y el patrón con prefijo “El usuario…”.
el resto de referencias USER conserva su selección. Development
implementó el cambio local y obtuvo API SPEC006 15/15, regresión SPEC005 43/43 y
Angular 14/14 PASS con pruebas sintéticas. La consulta autenticada con
fixture/cuenta y reset acreditados aún debe demostrar datos DEV. Destinos de
código: `MarVirtualWeb/` y `D:\Proyectos\API_dev`. El paquete T035 no se ha
preparado ni enviado; cualquier `Enviar` requiere autorización del SHA exacto.

### Q-016 — “Todas” y contexto expirado

- **Proveedor:** API/controller debe aplicar relación y filtros del contexto vigente a “Todas”; ante un follow-up breve después de caducidad, pedir nueva selección. “Todas” sin contexto no inventa relación ni responde catálogo.
- **Consumidor:** aclaración existente del chat; se conservan historial, draft, cajas y componente visual.
- **Verificación:** LocalDB efímera con relaciones/filtros cruzados y operador/conversación aislados; probar “Todas” vigente, “Todas” sin contexto y “Roles” tras caducidad; validar datos, no sólo HTTP.
- **Límites:** API oficial `D:\Proyectos\API_dev`; sin cambios SQL/SP, permisos, visuales o datos reales. Integración C exige túnel y fixture QA sintético reiniciable.

### Q-019 — Fallback semántico con Foundry

El resolver determinista conserva prioridad y comportamiento para las preguntas que ya reconoce. Si no produce intención completa, Foundry interpreta la pregunta antes del primer intento de datos. Si la consulta determinista válida devuelve cero filas, Foundry recibe una vez la pregunta original y Mantarraya revalida y repite el mismo catálogo una vez con intención estructurada. La respuesta incluye `clarificationText` para intención irresuelta y `noMatchText` para presentar sólo cuando la consulta reintentada confirme cero filas. El prompt recibe la pregunta actual, contexto estático e-R y, sólo en seguimientos cortos, los filtros estructurados vigentes mínimos (relación, dirección, sujeto/aplicación/compañía); nunca recibe mensajes ni respuestas previas. Mantarraya valida esquema, relación/dirección y filtros contra pregunta y contexto; ningún filtro heredado puede perderse ni ensancharse a listado general. Salida incompleta, conflictiva o inválida no consulta SQL; una salida segura aclara. Los resultados deterministas con filas no llaman a Foundry. Máximo un llamado Foundry y un reintento semántico por turno; se conservan subconsultas internas existentes para búsqueda por tokens. No enviar historial, respuestas, filas, secretos ni datos de dispositivo. No cambiar SQL/SP, UI, permisos o almacenamiento; destino DEV únicamente.

**Bloque proveedor→consumidor:** contrato JSON y contexto del clasificador → fallback API condicionado a intento determinista nulo/incompleto → validación de intención → repositorio existente → salida conversacional segura. Pruebas unitarias con clasificador HTTP simulado verifican separación; prueba final Angular→API DEV→Foundry real es obligatoria antes de declarar integración.

**Excepción de alcance aprobada por el PO para T056 — 2026-12-04 · America/Mexico_City:** el PO autorizó «ajustar instrucciones del agente v4». Development puede editar únicamente las instrucciones guardadas de la versión existente `faro-control-accesos` v4 en Foundry DEV, para que una reformulación conserve valores literales de usuario/aplicación (nombres, códigos o correos) y los filtros explícitos de la pregunta actual, y aclare si no puede hacerlo. La API sigue fijando la versión 4 con `x-agent-version-override: 4`; mantiene el guard de identidad/filtros, una llamada y un reintento, y autorización/SP exclusivamente en Mantarraya. El agente no recibe filas/IDs internos, historial, secretos o permisos ni obtiene acceso a SQL. No se modifica `faro-chat`, deployments/modelos, herramientas, endpoint, identidad/RBAC, SQL/SP, datos/fixtures, API guard, Angular/diseño/login, infraestructura, producción ni otros productos. Antes de editar, Development confirma que el cambio actualiza las instrucciones de v4 en sitio sin crear otra versión/recurso. Si Foundry exige crear o desplegar v5 u otro agente/recurso, detenerse y solicitar decisión del PO; esta aprobación no cubre ese cambio. La aceptación exige smoke por API normal DEV de la consulta T056 con una invocación v4, filtro preservado, retry aceptado una sola vez, datos esperados del catálogo/SP y regresiones deterministas en cero llamadas; después Tester hace verificación independiente desde Angular.

### Q-020 — agente `faro-control-accesos` v4 en Responses

**Diagnóstico semántico de integración tras identidad corregida:** T055 ya recibe HTTP200/count1 del agente sin error de identidad, pero la API muestra aclaración para el caso que requiere roles sintéticos. Para distinguir `aclarar` de reformulación rechazada se permiten headers acotados al chat autorizado: `X-Faro-Agent-Action` con enum validado del contrato y `X-Faro-Catalog-Retry` con estados constantes de recatalogación (no solicitada/sin coincidencia/filtro rechazado/aceptada). No contienen texto de preguntas/reformulaciones, datos/IDs o secretos, no cambian permisos, UI ni ejecución SQL. Es diagnóstico técnico de T053–T056, no criterio que reemplace expected data. Si hace falta contexto estático mínimo para el agente, proponer/documentar su forma antes de cambiar el input; no modificar recursos Azure ni añadir excepciones de typo en el resolver.
**Definición coordinada del contexto estático mínimo para T056 (2026-12-04):** se autoriza que el backend adjunte al único request de fallback una instrucción fija y neutral, sin modificar la configuración ni los recursos de Azure/Foundry. El texto orienta la interpretación de las seis entidades de catálogo y sus relaciones/direcciones ya aprobadas; pide reconocer variaciones ortográficas comunes sólo por el contexto lingüístico; exige conservar literalmente códigos, nombres y correos de registros; y requiere aclarar cuando falte o sea ambiguo un filtro. La pregunta original se conserva intacta. Filtros dinámicos sólo pueden provenir de la pregunta actual o del mínimo filtro estructurado explícito ya reconocido; nunca de las seis cajas, historial o inferencias. No se agregan filas, IDs internos, respuestas anteriores, permisos, secretos, credenciales ni ejemplos de catálogo. El agente continúa sin autoridad sobre autorización/SQL y mantiene el contrato `reintentar|aclarar|fuera_de_alcance`; sólo `reintentar` vuelve una vez al mismo catálogo. Para el caso T056 (`usasario`), cualquier corrección debe emerger del intérprete de Foundry a partir de esa instrucción neutral; no se añade un patrón/caso específico de typo al parser API. El prompt exacto debe quedar registrado por hash/contenido estático saneado en DEV_REPORT antes de validar la llamada. Esta regla contextual incluye la relación: una consulta de roles de un usuario que contiene un valor explícito después de «en» interpreta ese valor como filtro de aplicación, lo conserva literalmente y no pide repetirlo; Mantarraya valida y autoriza el valor con el mismo catálogo. Si no hay valor o la sintaxis no identifica aplicación, el agente puede aclarar. Esto no es una excepción ortográfica, no agrega filtros no expresados y no entrega al agente nombres de aplicaciones desde SQL.

**Diagnóstico acotado de identidad durante T055:** después de confirmarse configuración persistente, el smoke normal API devuelve503 `FOUNDRY_IDENTITY_UNAVAILABLE` antes del envío al agente. Para resolver el bloqueo sin imprimir excepciones crudas ni inyectar credenciales manuales, se agrega `X-Faro-Identity-Error` exclusivamente en el chat autorizado: código público que coincida con `AADSTS[0-9]{5,10}` o categoría fija, nunca mensaje completo/valores/IDs. No cambia JSON, UI, login, autorización, Azure o configuración de credenciales. Tests obligatorios de saneamiento y ausencia fuera de marca autorizada; el error no se interpreta por sí solo como falta de RBAC del agente. Esta preparación técnica no otorga T055 PASS.

**Preparación persistente de identidad tras diagnóstico real:** el PO confirmó las tres variables Environment ausentes en el contenedor recreado. Dentro de la habilitación de identidad DEV ya autorizada, se prepara una utilidad Mac de aplicación manual para reutilizar la misma app de T052: archivo privado fuera del repo/paquetes (`~/.config/mantarraya-dev/faro-agent.env`) y override Compose automático local que agrega solo esas variables a `mantarraya-dev`. No se modifica `.env.dev`, SSH, modelos, agentes, SQL o producción; se declara recreación exclusiva de `mantarraya-dev`, misma imagen, sin build/pull/deps. Si hay override preexistente o Compose no compatible, se detiene antes de modificar/pedir credenciales. Estado real, fuentes y reversibilidad en `handoffs/006-portapapeles-visual-chat/evidence/Q020-runtime-identity-absent-20261203.md`; el script no se ejecuta desde Codex por falta de shell remota y no se envían secretos al chat. El éxito de configuración no equivale a T055/T056 PASS.

**Ajuste de medición tras smoke r2:** la entrega DEV devuelve consultas directas correctas pero no expone el contador condicionado por `IsDevelopment`. Para no cambiar el ambiente/configuración del servicio, se revisa esa condición técnica autoimpuesta: `X-Faro-Agent-Calls` se emite solo desde el endpoint chat autenticado, con valores `0|1`, independientemente del nombre de ambiente del proceso. El transporte pasa a 1 solo si el chat inicializó el header y justo antes de SendAsync. No se emite desde otros consumidores del clasificador, no contiene datos, no se renderiza y no habilita acceso. Esta precisión sustituye la condición IsDevelopment/ausencia fuera Development de los párrafos previos; el alcance de despliegue sigue únicamente `mantarraya-dev`, sin operaciones en producción. Tester valida header acotado al chat/contexto de request, no nombre del entorno. Se ajusta además el timeout predeterminado global token+HTTP a 60 s para igualarlo al diagnóstico T052 que pasó; el timeout sigue controlado y sin retry.

**Observabilidad técnica T055/T056:** instrumentar el header de respuesta HTTP `X-Faro-Agent-Calls` únicamente bajo `IHostEnvironment.IsDevelopment()`. Se inicializa a `0` al entrar al chat y pasa a `1` inmediatamente antes del `SendAsync` real del transporte al agente, una vez adquirido el token. No expone contenido, identificadores ni credenciales; no cambia JSON/UI ni añade endpoints. Las pruebas técnicas verificarán también su ausencia fuera de Development. Tester registra este contador de cada respuesta Angular→proxy→API como evidencia de llamadas al proveedor; no lo toma como contador de SP ni como prueba independiente de versión servida internamente por Foundry. El mecanismo es preparación técnica dentro de T053–T056, sin cambio funcional/material de alcance.

**Actualización operativa del PO, 2026-12-03:** para T052 y la adopción posterior se usa el endpoint directo `/api/projects/{project}/agents/faro-control-accesos/endpoint/protocols/openai/responses?api-version=v1`, con header `x-agent-version-override: 4`. Esto sustituye las menciones previas a la ruta compartida `/openai/v1/responses` con `agent_reference.version` de Q-020; conserva el agente/version fijos, Entra y todas las puertas. No cambia el selector del agente. Utilidad preparada `handoffs/006-portapapeles-visual-chat/tools/T052/T052-preflight-mac.sh`, instrucciones `tools/T052/LEEME.md`. La ejecución manual en Mac está autorizada por el PO; no requiere alterar SSH. Si la identidad no está disponible, se solicita una aplicación dedicada propuesta `mantarraya-dev-faro-agent` y configuración workload/certificado por canal autorizado; no se crea sin acreditar acceso administrativo Entra. El responsable técnico es Coordinator/Development; asignaciones de identidad/RBAC requieren un operador que ya posea las facultades descritas en LEEME.

- **Alcance aprobado por la instrucción PO del 2026-12-03:** backend de Mantarraya en `D:\Proyectos\API_dev` y despliegue/validación de ese API en `mantarraya-dev`. Angular, diseño, autenticación, SQL/SP, producción y recursos/despliegues Foundry quedan sin cambios.
- **Puerta de preparación previa al código:** Development ejecuta una llamada sintética real desde el contenedor API de la Mac a la Responses API del Foundry project endpoint, usando la identidad Entra de aplicación que ya autoriza el runtime y `agent_reference.version="4"`. La salida se sanea a status, versión, acción/esquema válido y hash o marcador de respuesta; nunca token, secreto, respuesta con datos o PII. No se inicia la modificación del flujo hasta éxito.
- **Identidad y RBAC:** no utilizar clave de modelo, login personal ni credencial interactiva. Para un agente endpoint directo, el rol de mínimo privilegio es `Foundry Agent Consumer` asignado por el custodio Entra/Foundry al scope del agente `faro-control-accesos` (permiso `Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action`). Si el recurso real es Agent Application y no agent endpoint directo, registrar y detener: no cambiar endpoint, RBAC o despliegue para acomodarlo sin decisión PO. Referencias primarias: Microsoft Learn, `https://learn.microsoft.com/en-us/rest/api/microsoft-foundry/aiproject` (Responses `agent_reference.version`) y `https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agent-endpoint-authorization` (scope/permiso mínimo).
- **Proveedor:** Responses `POST {project_endpoint}/openai/v1/responses`, con `agent_reference` explícito `{type:"agent_reference",name:"faro-control-accesos",version:"4"}` y sólo la pregunta actual/contexto mínimo permitido. No usar rutas de modelo `chat/completions`, deployment `faro-chat`, versión implícita ni `latest` desde Mantarraya.
- **Orden:** resolver la consulta original por las rutas actuales primero. Una intención determinista válida conserva el comportamiento y nunca invoca Foundry, incluso con cero filas. Sólo la falta de intención catalogable invoca una vez al agente. Validar `accion`, `consultaReformulada` y `mensajeAlUsuario` como entrada no confiable; para `reintentar`, un solo pase al resolver/catálogo existente y reautorización completa de Mantarraya antes del SP. `aclarar`, `fuera_de_alcance` o no-match después del único reintento muestran mensaje de agente validado. Error/JSON inválido producen aviso controlado; no segunda llamada ni fallback directo al modelo.
- **Fallo cerrado:** el agente sólo propone una reformulación/mensaje. No elige relación/SP, filtros autoritativos o permisos; no lee SQL. Mantarraya valida sujeto/filtros/relación y autorización por petición. Un operador no autorizado no obtiene datos aunque la propuesta sea catalogable.
- **Verificación:** pruebas API con handler Responses sustituible verifican contador de llamadas, contrato y errores; suites regresivas SPEC006/005/004 y fixture reiniciable. Tester, independientemente, recorre el candidato desplegado desde Angular con datos sintéticos hacia API real y Responses real. Playground, unit tests y Swagger no sustituyen ese recorrido.
- **Despliegue/reversión:** usar el flujo DEV ya aprobado para la API compartida, registrar SHA/imagen y conservar la anterior. Documentar el comando manual para restaurar la imagen previa; la reversión manual no se ejecuta como mecanismo de fallback semántico ni se cambia Azure/Foundry.


# Delta de Plan Q-022 — parser relacional determinista

**Nivel:** L3. **Estado:** propuesto para aprobación PO. **Sin cambio visual.**

## Enfoque técnico

1. Development primero trae la versión activa de Mantarraya conforme al runbook y la compara con `D:\Proyectos\API_dev`; no sobrescribe fuentes ni copia editables del contenedor. En el mismo preflight de implementación ejecuta el preflight SQL autenticado obligatorio contra DEV y confirma que las pruebas sólo usarán el contrato existente.
2. Extender `RagChatCatalogLanguage.cs` en la API unificada para construir una representación determinista de (a) listado global o entidad de salida, (b) relación/dirección y entidad/texto de origen, y (c) filtros explícitos. Se reusa el lexicón Q-021 y se preservan spans literales de valores de registro; normalización sólo afecta a palabras de intención.
3. Reusar el allowlist y los parámetros de `MARVIRTUAL.Chat_ExploreAccess`; no tocar SQL ni hacer que Angular o Foundry consulten datos. Las operaciones usan los endpoints/repositorios existentes y revalidan la autorización del operador. Como el SP aplica búsqueda parcial en varios campos, Mantarraya valida los candidatos contra el lado de origen y el tipo estructurado correctos; sólo acepta identidad inequívoca. Coincidencias parciales u homónimos generan aclaración con las etiquetas disponibles, y cero candidatos exactos genera no-match sin sustituir registro. Pares de filtros se pasan sólo donde el SP los admite.
4. Resolver precedencia explícito→seguimiento vigente aprobado→global sólo cuando la forma sea realmente global; los nombres de las seis fichas Q-021 no participan en este orden porque no se envían al API. Toda intención catalogable Q022 se resuelve localmente, sin Foundry, aunque el SP regrese cero filas o el parser pida una aclaración; esto prevalece sobre el fallback Q020 por cero filas. Patrones relacionales reconocidos fuera del allowlist se rechazan localmente. El fallback Q020 queda sólo para preguntas que no coinciden con una forma catalogable.
5. Development añade pruebas unitarias/LocalDB sintética para la matriz; Tester por separado recorre Angular DEV con la identidad QA y el fixture sintético ya verificado. El chat conserva su persistencia actual de mensajes/contexto. El recorrido sólo lee catálogo y fixture: no se permite Load/Reset ni DML directo o cambios de filas. Si un criterio exige modificar catálogos/fixture, se detiene y se consulta al PO.

## Matriz de operaciones permitidas

El contrato enumera 13 operaciones dirigidas: `COMPANY_APPLICATION` LTR/RTL,
`APPLICATION_SCREEN` LTR/RTL, `SCREEN_ROLE` LTR/RTL, `ROLE_USER` LTR/RTL,
`APPLICATION_USER` LTR/RTL, `USER_DEVICE` LTR/RTL y `USER_VISIBLE_SCREENS`
en `LEFT_TO_RIGHT` (usuario→pantallas visibles). Las combinaciones de dos filtros
se limitan a usuario+aplicación para `ROLE_USER` y aplicación para
`SCREEN_ROLE`, conforme a la operación existente. Las otras seis operaciones
de listado general conservan la ruta Q021. Cualquier otra ruta se rechaza
controladamente.

| Relación | Dirección | Ancla/origen → entidades listadas | Parámetros de filtro existentes |
|---|---|---|---|
| `COMPANY_APPLICATION` | `LEFT_TO_RIGHT` | compañía → aplicaciones | `CompanyQuery` |
| `COMPANY_APPLICATION` | `RIGHT_TO_LEFT` | aplicación → compañías | `ApplicationQuery` |
| `APPLICATION_SCREEN` | `LEFT_TO_RIGHT` | aplicación → pantallas | `ApplicationQuery` |
| `APPLICATION_SCREEN` | `RIGHT_TO_LEFT` | pantalla → aplicaciones | `SubjectQuery` |
| `SCREEN_ROLE` | `LEFT_TO_RIGHT` | pantalla → roles | `SubjectQuery`; aplicación cuando se expresa |
| `SCREEN_ROLE` | `RIGHT_TO_LEFT` | rol → pantallas | `SubjectQuery` y aplicación requerida cuando sea necesaria para distinguir el rol |
| `ROLE_USER` | `LEFT_TO_RIGHT` | rol → usuarios | `SubjectQuery` |
| `ROLE_USER` | `RIGHT_TO_LEFT` | usuario → roles | `SubjectQuery` + `ApplicationQuery` opcional/expreso |
| `APPLICATION_USER` | `LEFT_TO_RIGHT` | aplicación → usuarios | `ApplicationQuery` |
| `APPLICATION_USER` | `RIGHT_TO_LEFT` | usuario → aplicaciones | `SubjectQuery` |
| `USER_DEVICE` | `LEFT_TO_RIGHT` | usuario → registros de dispositivo | `SubjectQuery` |
| `USER_DEVICE` | `RIGHT_TO_LEFT` | dato de registro disponible (por ejemplo versión) → usuarios asociados | `SubjectQuery`; sólo el valor expuesto por el contrato, no PK/ID privado |
| `USER_VISIBLE_SCREENS` | `LEFT_TO_RIGHT` | usuario → pantallas efectivamente visibles | `SubjectQuery` + `ApplicationQuery` |

La API valida el ancla contra la columna/campo del lado fuente descrito arriba,
no contra cualquier columna que el `LIKE` del SP haya coincidido. No se agrega
una validación de esquema ni se cambia el SP.

## Secuencia y dependencias

`T062` confirma fuente activa, mapeo/preflight y parámetros existentes →
`T063` implementa el parser/precedencia y pruebas unitarias (bloquea ejecución
de consultas) → `T064` valida integración API, permisos y regresiones sin
Foundry ni DML directo al catálogo/fixture → `T065` prepara/despliega/verifica candidato DEV y smoke
read-only → `T066` realiza QA Angular independiente de la matriz. No hay tareas
paralelas sobre el mismo parser o sus pruebas. Cada transición conserva
evidencia propia; un resultado sintético/mock no sustituye la capa siguiente.

## Gates y riesgos

- Antes de `READY_FOR_DEV`: aprobación verificable PO de este delta y sus Tasks; versión activa traída/comparada; preflight SQL independiente PASS; contrato y matriz resueltos; candidato y acceso QA conforme a los gates L3 aplicables.
- Riesgo de invertir origen/salida: probar ambos sentidos y verificar código de relación/dirección y filtros.
- Riesgo de consumir parte del nombre como sintaxis o alterar correo/código: probar espacios, signos, acentos y mayúsculas en el span original, homónimos y nombres compuestos.
- Riesgo de que la búsqueda parcial del SP devuelva otro registro: validar el resultado en el lado ancla tipado antes de responder; pruebas con prefijo/subcadena no exacta, identidad exacta y homónimos.
- Riesgo de seguir contexto al pedido global o hacer filtro por ficha azul: casos separados; request sólo se forma a partir de texto/pregunta y contexto relacional ya aprobado.
- Riesgo de fuga por ruta o permiso: usar catálogo/guard existente; operador no autorizado no recibe filas; no elevar roles ni ampliar objetos SQL.
- Riesgo de falsa aceptación en DEV: Tester verifica desde su propio Angular/proxy el paquete exacto, respuestas esperadas y contador Foundry 0; el chat puede persistir sus mensajes/contexto como hoy, pero el fixture y catálogos deben permanecer sin cambios. Si el preflight/fixture de sólo lectura no está accesible, sólo se bloquean esos casos.

## Criterio de cierre del bloque

Development entrega cambio y matriz API completa con build, regresiones, candidato y smoke read-only; Tester acredita la ejecución independiente Angular para casos representativos de cada operación y completa la matriz de equivalencia. Fallos conservan dictamen y van a corrección/retest. Esto no cierra SPEC 006 ni cambia QA anterior.

# Delta de Plan Q-023 — relaciones completas y rechazos explícitos

**Clasificación:** L3. **Destino:** `D:\Proyectos\API_dev` → Mantarraya `mantarraya-dev`; las operaciones SQL y fixtures están limitados a `MarVirtualDb_Dev`. **Sin cambio visual, Angular de producto ni login.** Este delta supersede sólo las prohibiciones SQL/SP/fixture de Q-021/Q-022 conforme a FR-069; no autoriza producción ni cambios de permisos/grants.

## Arquitectura y reglas

1. T067 trae/compara la fuente activa y ejecuta el preflight SQL autenticado e independiente exigido por `handoffs/WORKFLOW.md` antes de `READY_FOR_DEV`. Confirma DB `MarVirtualDb_Dev`, principal `marvirtual_dev`, autorización `Chat_AssertFaroAdmin`, SP/allowlist exactos y marcador/estado del fixture. No edita si el preflight falla; bloquea sólo lo que depende de ese dato.
2. Mantarraya conserva el único diccionario Q021/Q022 y emite intent tipado `target/source/relation/direction/filters`. `RagChatCatalogLanguage` identifica cada uno de los 30 sentidos de `q023-relation-matrix.md`; no se agregan reglas por frase o verbo. Alias de entidades se limitan a palabras completas; los spans de código/nombre/correo se conservan literales.
3. Extender `MARVIRTUAL.Chat_ExploreAccess` sólo para operaciones faltantes y los filtros origen/destino necesarios, sin tablas ni grants: `APPLICATION_ROLE` LTR/RTL; `COMPANY_SCREEN` LTR/RTL; `COMPANY_ROLE` LTR/RTL; `COMPANY_APPLICATION_USER` LTR (respuesta de alternativa agrupada, nunca membresía); y `USER_VISIBLE_SCREENS` RTL usando el mismo join/reglas de elegibilidad actuales. Hacer `USER_DEVICE` sólo LTR: su inversa no se autoriza por `AppVersion` ni PK. Mantener `Chat_AssertFaroAdmin`, parámetros, contrato de salida y filtrado de las filas reales. Una migración sólo se aplica después del segundo check destino/usuario y permisos mínimos.
4. `APPLICATION_ROLE` consulta `Roles.ApplicationId` sin join a `UserRoles`; compañía→roles/pantallas se calcula sólo a través de aplicaciones activas enlazadas por `CompanyApplications`, con `AppName` para agrupar. `APPLICATION_USER` conserva significado de habilitación. `COMPANY_APPLICATION_USER` lista esas habilitaciones agrupadas y presenta la advertencia no-membership. `ROLE_USER` y `USER_VISIBLE_SCREENS` requieren app explícita. `USER_VISIBLE_SCREENS` replica el predicate de habilitación, estado y relación efectiva actuales sin simplificarlo.
5. Antes de limpiar reglas de búsqueda, Development prueba cada reemplazo sintético, construye un inventario de condiciones activas y clasifica `MANTENER`, `REEMPLAZAR/RETIRAR` o `FUERA_DE_ALCANCE`. Sólo retira una regla competidora cuando su nuevo sustituto ya pasa pruebas técnicas/regresiones y la regla no sostiene función vigente. Cada retiro enumera archivo/método/patrón, reemplazo, pruebas, hash/diff y regresiones. No borra todo el resolver ni modifica rutas ajenas.
6. Los filtros explícitos dominan contexto, global explícito domina seguimiento, seguimiento aprobado conserva filtros, y la caja azul nunca filtra. Ambigüedad sólo produce aclaración del dato requerido. Rutas de límite no ejecutan SQL y usan mensajes de matriz. Toda forma catalogable o negativa definida tiene `X-Faro-Agent-Calls=0`.
7. Fixtures: sólo filas sintéticas con manifest determinista y `Load/Reset/Verify`; deben incluir un rol de app sin usuario asignado y un usuario habilitado sin relación de pertenencia a GeneralCompanies. No se actualizan/eliminan filas preexistentes ni se hace seed por fuera del script aprobado. Si se detecta colisión, abortar y registrar.
8. Development corre pruebas API/LocalDB y regresiones SPEC006/005/004, migra/dev package/build si T067 está PASS, conserva versión previa y documenta rollback manual. Smoke autenticado cubre todas las operaciones nuevas/direcciones y rechazos. Tester luego verifica el candidato exacto desde Angular DEV; nunca producción ni mocks como evidencia final.

## Código de operación y grupos

| Código | Direcciones permitidas | Fuente/filtros | Nota |
|---|---|---|---|
| `APPLICATION_ROLE` | LTR App→roles; RTL rol→apps | `Roles.ApplicationId`; filtro app o rol tipado | Incluye roles sin asignación; homónimos aclaran |
| `COMPANY_SCREEN` | LTR compañía→pantallas; RTL pantalla→compañías | `GeneralCompanies`→`CompanyApplications`→Apps→Screens | AppName conserva agrupación; no acceso de usuarios |
| `COMPANY_ROLE` | LTR compañía→roles; RTL rol→compañías | `GeneralCompanies`→`CompanyApplications`→Apps→Roles | Sin `UserRoles`; incluye no asignados |
| `COMPANY_APPLICATION_USER` | LTR compañía→usuarios habilitados | CompanyApplications→Apps→ApplicationUsers→Users | Sólo alternativa; salida indica «agrupado por app, no pertenencia» |
| `USER_VISIBLE_SCREENS` | LTR usuario→pantallas; RTL pantalla→usuarios | Joins y elegibilidad actuales, app obligatoria | Acceso efectivo, misma app, no rol solamente |
| `USER_DEVICE` | LTR usuario→registros | DeviceRegistrations.UserId | RTL rechazado: no hay ID aprobado |

## Dependencias y puertas

T067 fuente/preflight/fixture (sin edición) → T068 operaciones SQL+fixture manifiesto → T069 parser y guards → T070 pruebas y regresiones locales → T071 auditoría/limpieza sólo con reemplazo probado → T072 paquete y DEV smoke → T073 QA independiente post-limpieza. Sin ciclos; T068 bloquea la proyección API que lo consume. Las rutas de rechazo/copy pueden implementarse/testearse sin el nuevo acceso SQL, pero no se reportan como reemplazo completo hasta que T071 verifica el inventario.

## Gates

- `READY_FOR_DEV`: Q023 formalizado y alcance de DEV aprobado por instrucción PO vigente; T067 `PASS`; proveedor→consumidor resuelto; matriz, fixture y rollback definidos; cambios declarados por tarea y tests ejecutables. SQL falla → no se toca SP ni se toma fila DEV.
- `READY_FOR_QA`: build/test/local suites, migración aplicada sólo a DEV, candidato SHA/imagen inmutable, Swagger y smoke read-only sin FAIL/BLOCKED crítico; credencial de Tester/Angular disponible; fixture Verify y rollback manual documentados.
- QA `PASS`: matriz final 30 sentidos × al menos dos formulaciones, incluyendo 19 direcciones con respuesta de datos y 11 sentidos de explicación/límite, roles huérfanos, usuario habilitado no perteneciente, filtros por app, homónimos, seguimientos, reversas, reglas post-cleanup y Foundry 0.
- No cerrar SPEC006: este delta acepta Q023 solamente; Q020, Chat68, comparación visual y cualquier otro CT siguen separados.



## Q-020 — ampliación de T056 aprobada por PO (PO-006-Q020-003)

Foundry confirmó que las versiones guardadas son inmutables; actualizar instrucciones exige una versión nueva. El PO autorizó crear/publicar `faro-control-accesos` v5 únicamente en Foundry DEV y cambiar el pin de la API Mantarraya DEV de versión 4 a 5. Esta decisión sustituye la condición anterior de detenerse ante v5. No autoriza cambiar/eliminar v4, el modelo/deployment `faro-chat`, agente/recurso, endpoint, tools, identidad/RBAC, SQL/SP, datos/fixtures, API guard, UI/login, infraestructura o producción. Se mantienen el mismo agente/recurso y endpoint, la autorización y ejecución SQL en Mantarraya, máximo una llamada y un retry, conservación literal de identificadores/filtros explícitos o aclaración. Requerir smoke de API normal DEV y regresiones antes del handoff a Tester; T056 conserva FAIL hasta QA independiente.

## Delta de entorno QA aislado — casos Chat68 16–17 (PO-006-CHAT68-016-017-002)

Fecha/zona: 2026-12-07 · America/Mexico_City. El PO amplió explícitamente la autorización PO-006-CHAT68-016-017-001 para habilitar estos dos casos mediante una instancia temporal HTTP de la API Mantarraya existente y una aplicación Angular de prueba, conectadas exclusivamente a una base DEV aislada. Esta es una excepción de entorno limitada a QA de 16–17; no cambia la arquitectura de producto ni autoriza un API paralelo persistente.

Preparación Development: usar código/candidata identificados por SHA/manifest. Aislar API, Angular y base en ejecución; verificar los destinos/conexiones efectivos antes de escribir. Usar una base aislada con ELFARO y una aplicación alternativa ya preexistente, sin crear aplicaciones ni copiar filas reales. Las únicas escrituras de catálogo permitidas son dos roles sintéticos con nombre exacto User y descripciones distintas documentadas antes de QA. Mantener permisos y configuración de negocio existentes; no modificar SQL/SP compartidos, MarVirtualDb_Dev, mantarraya-dev compartido, Foundry, producción ni datos/fixture compartido.

Gates antes de Tester: Development entrega URL de Angular y URL de API; evidencia de que Angular apunta solo a esa API y la API solo a la base aislada; identidad/configuración de destino sin secretos; SHA/manifest de candidata; nombre de segunda app preexistente; descripciones exactas/expected; prueba de Foundry=0 para consultas; procedimiento probado de limpieza y apagado. Tester confirma el preflight de esa misma candidata, luego ejecuta caso16 sin app y caso17 con «en EL FARO» y «en ELFARO». Si no puede demostrarse aislamiento, no escribir roles ni ejecutar consultas y reportar componente/owner/acción necesaria.

QA: caso16 pasa si se muestran ambos User claramente asociados a app/descripción o Faro pide elegir la app; caso17 pasa solo si ambas formas devuelven exclusivamente la descripción aprobada del User ELFARO. Dictamen por caso, candidata y SHA; harness in-process no reemplaza Angular HTTP. Scope temporal, sin cambio de UI/diseño ni release del producto.

### Nota de ejecución T076 — navegador autorizado

Por instrucción PO del 2026-12-07, Tester ejecutará T076 con @Browser en Codex Desktop, en el entorno donde se levante la instancia aislada. Esta preferencia solo aplica tras T075 PASS; no habilita el navegador contra DEV compartido ni sustituye la verificación de URLs/SHA/base.

### Sustitución del destino T075/T076 — DEV existente

Fecha/zona: 2026-12-07 · America/Mexico_City. PO-006-CHAT68-016-017-003 sustituye para estos casos la instancia y base aisladas planeadas arriba. Development no levanta otra base ni runtime: confirma de forma read-only las URLs efectivas Angular→Mantarraya y la conexión de Mantarraya a la base DEV existente, candidata/SHA y catálogo de roles llamados exactamente `User` con aplicación y descripción. Usa el canal de preflight aprobado; si no está disponible, entrega el impedimento exacto. La evidencia no incluye secretos ni datos personales.

Si falta `User` en `ELFARO`, Development redacta antes de cualquier escritura el dato mínimo propuesto, descripción exacta, expected de 16/17 y reversión; espera aprobación expresa del PO para modificar DEV. Tampoco crea un segundo rol por hipótesis: documenta si el caso16 tiene otra aplicación/rol `User` verificable y, si falta una precondición, presenta el dato concreto a aprobar. No asigna roles a usuarios ni cambia permisos o producción.

Con destinos, SHA y expected confirmados, Coordinator habilita a Tester en `@Browser` sobre DEV existente. Tester ejecuta 16 sin app y 17 con «EL FARO» y «ELFARO», dictamina por separado y conserva el antecedente manual/local sin promoverlo a PASS.

## Aclaración aprobada — Chat68 casos66–68 (PO-006-CHAT68-066-067-001)

**Nivel/destino:** L3, corrección delimitada del resolver API dentro de SPEC006; fuente en `D:\Proyectos\API_dev`. Sin cambios visuales ni datos reales.

**Comportamiento:** `¿Qué accesos tiene <usuario>?` y `¿Qué accesos tiene el usuario <usuario> en HINEBA?` son ambiguas y deben detenerse en una aclaración concreta que permita elegir el tipo de acceso antes de explorar datos. La segunda conserva `HINEBA` en el contexto pendiente y nunca amplía el filtro. Una consulta de membresía explícita continúa funcionando como `APPLICATION_USER/LEFT_TO_RIGHT` con `ApplicationQuery=HINEBA`. La pregunta del caso68 sobre por qué alguien no ve Inventario sigue `out_of_scope`; no restaurar diagnóstico ni acceso a datos.

**Validación Development:** regresiones sintéticas separadas para caso66, caso67, membership explícita y guard del caso68. Las aclaraciones deben producir 0 llamadas repository/SQL y 0 Foundry; verificar el estado/filter antes de que una aclaración posterior ejecute consulta. No usar datos reales ni repetir los transcripts manuales.

**Exclusiones:** sin SQL/SP, fixtures, permisos, cuentas, UI, Foundry, producción, despliegue ni commit/push en esta tarea. Solo tras entrega DEV el Coordinator evalúa candidaturas y autoriza gates posteriores.
## B-006-027 — búsqueda robusta de usuarios en Faro (T078)

- **Nivel/destino:** L3, API Mantarraya compartida en `D:\Proyectos\API_dev`, prueba/despliegue únicamente Mantarraya DEV con paquete congelado y rollback.
- **Origen:** PO-006-CHAT68-user-lookup-001; usuario autoriza corrección DEV, uso solo sintético y retest Angular Tester.
- **Capas:** parser/resolver, llamada v5 para errata no reconocida, orquestación del retry de catálogo, mapeo HTTP y salida visible Angular. Sin cambio de contrato del agente.
- **Criterios:** términos directos usan búsqueda equivalente; el plural sin término conserva conducta. Buscar nombre o username en el scope permitido y con filtros, deduplicar una persona que coincide en ambos, mostrar única coincidencia, preguntar dato mínimo ante distintas personas, no-match solo tras consulta exitosa, error técnico distinto de lista vacía. Erratas delegadas al v5 actual corrigen solo la palabra; preservar término/filtro y máximo un retry de catálogo. Directo Foundry=0. Nunca finalizar en placeholder de validación. 
- **Datos de prueba:** harness/fixtures sintéticos aprobados; solo en DEV los registros sintéticos ya autorizados y sin DML al fixture compartido. Matriz positiva/negativa incluye nombre-only, username-only, identidad duplicada, dos usuarios distintos, cero, nombre completo, apellido y filtro explícito; listado global solo con el set sintético.
- **Puertas:** Development primero trae/compara API activa, preflight aplicable, regresiones y build; confirma versión de agente en una llamada controlada para typo sin cambiar pin. Smoke DEV prueba ruta directa/errata, respuesta HTTP, número Foundry y reintento; conserva paquete previo/rollback. Tras PASS, Coordinator asigna Tester para retest Angular independiente por caso/SHA.
- **Límites:** no producción, datos personales/consulta global real, SQL/SP, fixture compartido, permisos, contrato del agente, vision-model, `faro-chat`, reconfiguración de Foundry/pin o Chat68-68 retirado. No commit/push.
- **Bloqueo parcial:** si una prueba no puede ejecutarse con synthetic aprobado, reportar el dataset/campo/host exacto que falta; no sustituirlo por datos reales ni detener escenarios independientes.

## B-006-028 — cobertura común de sinónimos en todas las búsquedas aplicables (T079)

- **Nivel/destino:** L3; parser/resolver de API Mantarraya y QA independiente de Angular en Mantarraya DEV, con la misma candidata/SHA que cierre T078.
- **Propósito:** completar la matriz aprobada Q-021/Q-022, no añadir operaciones al catálogo. Un sinónimo común debe funcionar en cada tipo de búsqueda donde preserve el significado: Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos; listados globales/filtrados, búsqueda directa y cada relación/dirección ya admitida. No se limita a una entidad ni se fuerza una frase en sentidos donde cambie la semántica.
- **Diseño:** comparar cada frase con su canónica y comprobar entidad de salida, operación, dirección, término/ancla, identificador y filtros. Alias por token completo; variaciones de mayúscula, acento y puntuación. Una búsqueda con término nunca deriva a listado global. Los límites de Q-023 y las aclaraciones conservan su resultado y cero Foundry.
- **Regresión TURNNO:** las tres frases PO se ejecutan en conversaciones nuevas sobre la misma candidata/sesión y se verifican contra catálogo independiente. Todas deben mapear Application→Screens, filtro TURNNO y Foundry=0. Un control sintético positivo con pantallas acredita que la consulta fue ejecutada correctamente incluso si TURNNO está vacío.
- **Evidencia/gates:** Developer entrega matriz automatizada sintética, build/suites, smoke API, SHA/manifest y rollback; Tester, solo tras gates, registra matriz Angular completa y totales por caja sobre la misma candidata. Aplicables no ejecutadas son BLOCKED; `NO APLICA` requiere justificación. Sin datos personales, cambios SQL/SP, permisos, fixture compartido, producción o flujos retirados.
- **Dependencia:** T078 mantiene su FAIL typo fix63 y su rollback fix62; no transferir el PASS focal directo. T078 y T079 se integran en una candidata final identificada; la validación de cada rama queda separada por evidencia, pero comparte SHA para el gate de cobertura.
