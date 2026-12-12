# Reporte Development — SPEC 005 / B-005-006

- SPEC / bloque / Tasks / ejecución: `specs/005-explorador-accesos`; B-005-006;
  T027–T028; 2026-12-01 · America/Mexico_City.
- Nivel: L3 general; esta ejecución cubre únicamente el bloque visual aprobado.
- Autorización, alcance y destino: aprobación expresa del PO para agregar
  «Entidades y sus relaciones» conforme a Figma `18:336`, en `MarVirtualWeb/`.
  No se cambió chat funcional, API, SQL, Foundry, despliegue ni producción.
- HMS: detalle y límites en
  `handoffs/005-explorador-accesos/CURRENT_TASK.md`.
- Archivos modificados:
  - `src/app/features/access-admin/components/entity-relationships/`:
    componente standalone, HTML y SCSS.
  - `src/app/features/access-admin/pages/access-admin-page.ts` y `.html`:
    importación y colocación antes de tarjetas/chat.
  - `src/assets/template/tabler-icons.css`: glifos de la fuente Tabler incluida
    en la plantilla.
  - `src/styles.scss`: registro de las familias tipográficas del diseño Figma.
- API compartida: `NA`; sin cambios. Paquete DEV: `NO_DESPLEGADO`.

## Verificaciones

| Verificación | Resultado | Evidencia y límite |
|---|---|---|
| Build Angular `npm run build -- --output-path=dist/spec005-final-build` | PASS | Sin errores; advertencias de presupuesto: bundle inicial 509.39 kB (9.39 kB sobre 500) y SCSS de administración 5.35 kB (1.35 kB sobre 4). No hubo cambios visuales. |
| Navegación protegida en navegador local | PASS | Sesión Faro ya abierta; se observó `http://localhost:4200/administracion-accesos` y el nuevo bloque antes de las tarjetas y el chat. No se interactuó con funciones del chat. |
| Desktop, viewport DevTools 1440×900 | PARTIAL | Comparación visual en la misma sesión/navegador con el nodo Figma `18:336`. Se vieron encabezado, bracket, etiqueta, orden y cinco primeras tarjetas; la sexta requiere recorrido horizontal en la ventana física disponible. La captura de navegador fue observada en la sesión, pero no quedó guardada como archivo enlazable. |
| Mobile, viewport DevTools 390×844 | PARTIAL | Captura visual observada. El área del bloque mide 364 px y su diagrama 920 px; la fila conserva una sola línea y el `diagram-viewport` ofrece desplazamiento horizontal. El área exterior no amplía su `scrollWidth` (364 px). La captura tampoco quedó persistida como archivo. Figma no aportó un frame móvil específico para cotejo. |
| Computed color y tipografía | PASS | En `Computed`, viewport 1440×900: título de sección `rgb(75,85,99)` / Instrument Sans 12 px 500; etiqueta `rgb(30,64,175)` / Instrument Sans 12 px 500; títulos de tarjetas `rgb(26,27,34)` / Wix Madefor Display 15 px 600; subtítulos `rgb(75,85,99)` / Instrument Sans 12 px 500. `document.fonts.check`: ambas familias `true`. Los íconos computan `font-family: tabler-icons`, glifos correctos. Valores esperados según Figma: #4b5563, #1e40af, #1a1b22, 12/15 px y pesos 500/600. Observados: valores RGB equivalentes y tamaños/pesos indicados. |
| Pruebas unitarias/funcionales de relaciones | NA | B-005-006 es informativo y no llama a API; no forma parte del bloque visual autorizado. No se añadieron pruebas para el explorador funcional. |

## Dictamen del bloque visual

- **T027: implementada.** El componente presenta las seis entidades, los
  subtítulos autorizados, los conectores y la relación superior
  Aplicaciones↔Usuarios. Usa los glifos disponibles de Tabler de la plantilla;
  no añade librerías, assets ni funciones.
- **T028: PARTIAL.** La ruta se verificó y los valores computados de texto,
  fuentes e íconos coinciden con la referencia consultada. La fila es
  desplazable en viewports estrechos. La evidencia de capturas desktop/móvil no
  quedó persistida como archivos y no existe frame móvil de Figma; por tanto no
  se declara PASS al cotejo visual completo.
- El bloque no está `DEV_VERIFIED` ni `READY_FOR_QA` con evidencia visual
  completa. El estado general de SPEC 005 continúa `DRAFT`; el resto de su
  alcance funcional sigue sin autorización de implementación.

| Siguiente paso | Responsable | Estado / condición |
|---|---|---|
| Conservar o adjuntar capturas de comparación y resolver frame móvil de referencia si se requiere PASS completo | Coordinator/Development | Pendiente; no implica rediseño ni autoriza modificar la pieza aprobada. |
| Aprobar SPEC 005 funcional y completar preflight | Product Owner/Coordinator | Pendiente; independiente del bloque visual. |

## Actualización funcional Development — 2026-12-01 19:30:46 -06:00

Esta sección actualiza el alcance funcional, API y datos de DEV. El dictamen del bloque visual T027/T028 anterior permanece separado; T028 continúa PARTIAL.

- **Estado:** implementación de Development compilada y desplegada en DEV; **no READY_FOR_QA ni aprobada**.
- **Código API:** D:\Proyectos\API_dev; Git NO_DISPONIBLE.
- **Candidato activo en Mac:** contenedor `mantarraya-dev`, tag `rel-c34b39f9f6d5207c223d1008fe56030695482892623b0a0bebf543a51bbe03c9`.
- **Paquete desplegado:** D:\Proyectos\API_dev\staging\SPEC-005-20261201-v5.tar.gz.
  SHA-256 C34B39F9F6D5207C223D1008FE56030695482892623B0A0BEBF543A51BBE03C9.
  El mismo hash se verificó después de Preparar y antes de Enviar.
- Preparar compiló la imagen candidata. Enviar reinició únicamente mantarraya-dev y reportó validación Swagger para el tag. La comprobación independiente Estado confirmó que Swagger responde. No se tocaron producción, Azure, TPRefacciones ni .env.dev.
- La migración `DataBase/RAG-MarVirtual/003_RAGMarVirtual_Explorer.sql` ya fue aplicada en `MarVirtualDb_Dev`; creó la tabla de contexto y los SP del explorador. Su reversión está en `DataBase/RAG-MarVirtual/003_Rollback_RAGMarVirtual_Explorer.sql` y no se ejecutó.
- Rutas nuevas documentadas en Swagger de RAG-MarVirtual: POST /api/RAG-MarVirtual/chat, POST /api/RAG-MarVirtual/context/clear, POST /api/RAG-MarVirtual/conversations/list, POST /api/RAG-MarVirtual/conversations/open. El controlador revalida permiso Faro en cada solicitud y el SP de datos vuelve a aplicar su defensa; las respuestas del modelo no contienen filas SQL.
- Se corrigió la normalización de listados: cuando la consulta pide todos los elementos de una entidad, se limpia sólo el filtro genérico generado para esa misma entidad; un filtro explícito como el código de una aplicación se conserva. La respuesta de continuación pluraliza el tipo relacionado.

### Verificaciones Development

| Comprobación | Resultado | Evidencia / límite |
|---|---|---|
| Build dotnet build Mantarraya.sln --no-restore | PASS | 0 errores. Persisten advertencias existentes de SixLabors.ImageSharp y nulabilidad; no se cambiaron como parte de esta SPEC. |
| Batería seleccionada por --filter SPEC005 | PASS, 35 pruebas | Incluye pruebas del explorador y pruebas existentes cuyo nombre también contiene SPEC005; no equivale a 35 pruebas de las seis relaciones. |
| Regresión aislada Foundry/SQL SPEC 004 (--filter SPEC004) | PASS, 7 pruebas | Admin/no admin, JSON inválido, HTTP 429, timeout, 5xx y error SQL aislado. No toca el servicio Foundry compartido. |
| Build Angular `npm run build -- --output-path=dist/spec005-final-build` | PASS | Sin errores; advertencias de presupuesto: bundle inicial 509.39 kB (9.39 kB sobre 500) y SCSS de administración 5.35 kB (1.35 kB sobre 4). No hubo cambios visuales. |
| Smoke real desde Faro en http://localhost:4200/administracion-accesos | PARTIAL | En la sesión Chrome ya abierta, el paquete v5 respondió a «Lista todas las aplicaciones activas» con seis códigos/nombres activos y propuso «¿De cuál quieres consultar usuarios?». Se usó únicamente el catálogo de aplicaciones, sin consultar usuarios/personas. La transcripción se observó en el árbol accesible de Chrome; no se persistió captura. Esto acredita una llamada real del flujo Foundry→Mantarraya→SQL en esta pregunta, no las seis relaciones ni QA independiente. |
| Harness SQL sintético de las seis relaciones | BLOCKED | 900_SPEC005_IntegrationHarness.sql crea datos sintéticos dentro de una transacción y hace ROLLBACK. La ejecución se detuvo en el primer INSERT security.Applications por SQL 229 (permiso de INSERT denegado); no completó ningún caso. La consulta posterior verificó FixtureRowsAfterRollback=0. El script no cambió datos. |
| T028 comparación visual | PARTIAL | Conserva el dictamen y evidencia anterior; sin capturas persistidas no se declara PASS. |

### Pendientes para QA / límites

- Con el permiso SQL actual no se puede sembrar/reiniciar el grafo sintético. El permiso mínimo a preparar debe cubrir INSERT/DELETE de los objetos usados por 900_SPEC005_IntegrationHarness.sql dentro de DEV, o una ejecución controlada del harness por un principal autorizado; no se solicitó ni aplicó un GRANT.
- Falta ejecutar el harness sintético en ambos sentidos y cotejar los resultados de cada relación, homónimos, membresías inactivas, deduplicación y el payload de dispositivos.
- No hay acuse independiente de Tester en CURRENT_TASK.md; las pruebas de Development y la sesión del Product Owner no lo sustituyen. No se confirma acceso de Tester a una cuenta autorizada ni al proxy local /api durante toda la ventana; una comprobación posterior de 127.0.0.1:15009 desde shell no tuvo listener.
- Las pruebas de autorización por dos compañías, revocación en seguimiento, aislamiento entre administradores, historial 0/1/3/4, cierres/expiración, errores SQL/Foundry end-to-end y T005-20/21/22/24/25 permanecen sin un resultado independiente de QA.
- No se modificaron HTML/SCSS ni se sustituyeron componentes de la plantilla. SPEC 005 no está cerrada.

## Retest de fixtures SQL — 2026-12-02 · America/Mexico_City

El bloqueo de permisos reportado previamente quedó resuelto por la configuración
DEV existente. Con la conexión local segura se verificó `DB_NAME() =
MarVirtualDb_Dev`, el principal `marvirtual_dev` y permiso efectivo de `INSERT`
en las diez tablas `security` usadas por el fixture. No se concedieron ni
revocaron permisos durante esta ejecución.

El primer retest detectó que el SP escapaba `%` y `_` y después volvía a
escapar los corchetes introducidos por esas sustituciones. Los códigos
sintéticos con guion bajo no coincidían en filtros de búsqueda. Se corrigió el
orden de escape para procesar primero `[` y después `%` y `_`; la migración
`DataBase/RAG-MarVirtual/004_SPEC005_LikePatternEscaping.sql` actualizó
`MARVIRTUAL.Chat_ExploreAccess` sólo en `MarVirtualDb_Dev`. La reversión está en
`DataBase/RAG-MarVirtual/004_Rollback_SPEC005_LikePatternEscaping.sql`; no se
ejecutó. Ambos scripts usan `ALTER PROCEDURE`, compatible con SQL Server
12.0.2000.8, la versión observada en DEV.

También se ajustó el harness para que la búsqueda inversa Dispositivo→Usuario
identifique el registro por `AppVersion` (sin usar `InstallationId` ni token), y
para que `ROLE_A` no coincidiera parcialmente con `ROLE_A2`. La expectativa de
Roles→Pantallas ahora cuenta la única pantalla activa concedida por ese rol.

| Verificación | Resultado | Evidencia |
|---|---|---|
| Aplicación de migración 004 | PASS | `MarVirtualDb_Dev`, principal `marvirtual_dev`; `OBJECT_DEFINITION` confirma ambos patrones escapados en el nuevo orden. |
| Harness `900_SPEC005_IntegrationHarness.sql` | PASS | Ejecutado completo sin excepción: 14 aserciones de conteo/seguridad y 13 casos PASS para las seis relaciones en ambos sentidos y pantallas efectivas deduplicadas. |
| Aislamiento y rollback | PASS | Verificación posterior: `FixtureRowsAfterRollback = 0` en aplicaciones, compañías, relaciones, pantallas, usuarios, membresías, roles, concesiones y registros de dispositivo. |
| Reversión 004 | PREPARADA / NO EJECUTADA | Se verificó que restaura el orden de escape anterior y usa `ALTER PROCEDURE`; el SP de DEV permanece en la versión corregida. |

Hashes SHA-256 de los artefactos actuales:

- Migración: `4B57F2983D4FAC2AE9DCB55E33C05513BA60B1906BD6F20573F148ECA4AA5040`.
- Reversión: `5AFA0F9464403A69AA6C7B8D6DE70543A1B1A0A7AD70E34D5608A984543475AB`.
- Harness: `52528AAF700B3769E5A888B8F808A2B2035C96E9F1722A37BC582E97F4968471`.

Este retest cubre el contrato SQL directo con fixtures transaccionales; no es
prueba independiente desde Angular. La API desplegada no requirió cambio de
binario para esta corrección, pues el controlador ya consume el SP actualizado.
No cambia el estado de T028 (`PARTIAL`) ni habilita `READY_FOR_QA`: siguen
pendientes el candidato accesible/acuse de Tester y las pruebas funcionales
end-to-end restantes indicadas arriba.

## Verificación local adicional de Development — 2026-12-02 · America/Mexico_City

A petición del PO se completaron verificaciones locales del código de API y de Angular, sin usar datos personales ni exponer secretos.

| Comprobación | Resultado | Evidencia / límite |
|---|---|---|
| `dotnet build D:\Proyectos\API_dev\Mantarraya.sln --no-restore` | PASS | Compiló Mantarraya.Auth.Api, las pruebas y Hineba.AlphaInventory: 0 errores. Persisten 6 advertencias NU1902/NU1903 conocidas de ImageSharp; no relacionadas con SPEC 005. |
| Pruebas API `--filter SPEC005` | PASS, 35 tests | Incluye 16 pruebas ajenas de validación/OCR y 19 del chat/explorador; cubre las seis relaciones del clasificador, seguimientos, contexto expirado, y normalización de listados. No demuestra por sí solo persistencia/aislamiento SQL de conversaciones ni E2E. |
| Regresión API aislada `--filter SPEC004` | PASS, 7 tests | Administrador/no administrador y harness simulado para JSON malformado, 429, timeout, 5xx y SQL no disponible. No alteró la clave ni el servicio Foundry compartido. |
| Build Angular | PASS | `npm run build -- --output-path=dist/spec005-terminal-build`; inicial 509.39 kB (9.39 kB sobre presupuesto 500); SCSS de acceso 5.35 kB (1.35 kB sobre presupuesto 4). Sin errores. |
| Disponibilidad del túnel/candidato local | BLOCKED | En esta sesión no hay listener en `127.0.0.1:11433` (SQL DEV) ni `127.0.0.1:15009` (proxy de API); por eso no se reejecutó SQL ni se hizo smoke con el candidato actual. El reporte anterior conserva los resultados SQL y el candidato v5 que sí se verificaron. |

La compilación y pruebas locales no cierran T021/T022, no sustituyen el acuse independiente de Tester y no cambian T028 (`PARTIAL`). El SPEC no se considera terminado ni listo para QA mientras falte la evidencia de persistencia/aislamiento y el candidato accesible al Tester.

## Retiro del SP legado y estado final de Development — 2026-12-02 · America/Mexico_City

La inspección del código activo confirmó cero consumidores de `Chat_QueryUserAccess` y cero referencias a `diagnosticar_acceso` en `Mantarraya.Auth.Api`. El endpoint actual usa `MARVIRTUAL.Chat_ExploreAccess`. Para cumplir T014 sin editar ni reabrir el script histórico de SPEC 004, se prepararon en el paquete API:

- `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\005_SPEC005_RemoveLegacyUserAccess.sql` — elimina el SP legado sólo si la base es `MarVirtualDb_Dev`.
- `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\005_Rollback_SPEC005_RemoveLegacyUserAccess.sql` — restaura la definición anterior únicamente si falta y sólo en DEV.

SHA-256: migración `C08E453CCF2B8F5DF27AD1FC6684CA8869A04E1327949081EAD4E583ACDF3133`; rollback `1EAEEB27961337E55499FAFA89724E4F1EB7C81846ADBD8DE98D8F3607E59DF9`. La migración **no se ejecutó**: el túnel no escucha en `127.0.0.1:11433`. Por tanto, la fuente de API no contiene la rama exclusiva, pero el SP aún puede existir en la base DEV hasta aplicar 005; T014 sigue sin PASS de punta a punta.

### Dictamen de cierre de Development

- **PASS local:** compilación API, 35 pruebas seleccionadas por el filtro `SPEC005`, 7 regresiones `SPEC004`, build Angular y harness de seis relaciones con rollback reportado arriba.
- **PARTIAL/BLOCKED:** contextos e historiales SQL aislados por operador (T005-19), migración 005 aplicada/verificada y candidato DEV alcanzable desde Angular. Los listeners locales 11433 y 15009 no estaban disponibles en la última comprobación.
- **Pendiente para QA L3:** fixtures/cuentas reiniciables accesibles al Tester, comprobación por Tester desde su entorno y acuse en `CURRENT_TASK.md`. No hay evidencia suficiente para declarar T021/T022/T025/T026, `READY_FOR_QA` ni cierre del SPEC como completados.
- **T028:** conserva `PARTIAL`; esta ejecución no generó ni reemplazó la evidencia visual aprobada.

## Retest Development con túnel vigente — 2026-12-02 09:16 · America/Mexico_City

Se corrigió la IP del runbook al invocarlo con `-MacIP 192.168.3.182`; el valor predeterminado sigue apuntando a `192.168.3.152`, que ya no responde. Se levantó el túnel SSH con la llave privada preconfigurada por el runbook; quedaron disponibles los forwards locales 11433 (SQL) y 15009 (API). No se cambió `.env.dev` ni se reinició el contenedor.

| Caso | Resultado | Evidencia |
|---|---|---|
| `900_SPEC005_IntegrationHarness.sql` corregido | PASS, 14 aserciones | Se ejecutó con SQL DEV como `marvirtual_dev`, `FireInfoMessageEventOnUserErrors` desactivado. Compañías↔Aplicaciones, Aplicaciones↔Pantallas, Pantallas↔Roles, Roles↔Usuarios, Aplicaciones↔Usuarios, Usuarios↔Dispositivos en ambos sentidos y deduplicación de pantallas efectivas. Las filas inactivas se excluyeron y tokens/InstallationId no aparecen. Todas las fixtures se revirtieron; query posterior confirmó cero filas. |
| `901_SPEC005_ContextHistoryHarness.sql` | PASS, 15 aserciones | Dos administradores sintéticos ligados temporalmente a la aplicación ELFARO y al rol `FARO_ADMIN` vigente, dentro de una sola transacción; historiales 0/1/3/4 para cada admin, máximo tres recientes, contexto aislado por operador y conversación, lookup cruzado vacío, expiración, limpieza de logout, y sustitución Vladimir→Ana. Todos los usuarios/conversaciones/contextos de prueba quedaron en cero tras rollback. |
| Migración 005 `Chat_QueryUserAccess` | PASS | Ejecutada en `MarVirtualDb_Dev`, con guarda de base y como `marvirtual_dev`; verificación por `OBJECT_ID` confirma que el SP legado ya no existe. API no tiene referencias a `Chat_QueryUserAccess` ni a `diagnosticar_acceso`. Reversión 005 preparada y no ejecutada. |
| API candidate Swagger | PASS limitado | Swagger del proxy Mac `http://127.0.0.1:15009` expone las cuatro rutas RAG-MarVirtual bajo OpenAPI v1. El código API no cambió en este retest SQL, por lo que el contenedor conserva el candidato v5 y digest registrados arriba. Swagger no acredita flujo Angular. |

La primera ejecución de 901 había fallado (no pasa); se corrigió el uso de `DATEADD` como variable SP y el rol sintético para que cumpla `Chat_AssertFaroAdmin`. La ejecución reportada PASS es la repetición posterior, con errores SQL fatales y 15 filas de aserción devueltas.

### Pendientes de Developer / límite de handoff

- T021 sólo tiene harnesses transaccionales; todavía no se ha dejado un conjunto persistente de fixtures QA reiniciables. Los datos de pruebas de esta sesión se borraron vía rollback y no sirven para Tester.
- T022/T025: el candidato responde por proxy, pero falta entregar una identidad de QA autorizada por canal seguro y el acuse de Tester desde su propio entorno. No se usó la sesión del PO ni identidades reales.
- No se ejecutó el recorrido Angular como Tester ni la comparación visual independiente. T028 permanece `PARTIAL`; la llamada funcional anterior desde el chat sigue acreditando únicamente el caso que ya figura en este reporte.
- Por ello T026/`READY_FOR_QA` siguen pendientes; los resultados de Development no equivalen a QA ni cierran SPEC 005.

## Corrección de búsqueda nominal y desplazamiento del chat — 2026-12-02 · America/Mexico_City

La búsqueda «Busca al usuario vladyhm» se clasificaba como listado general porque Foundry omitía el filtro `SubjectQuery`; la normalización de la API tampoco reconocía la contracción española «al usuario». La API ahora conserva el sujeto explícito y consulta la relación Usuario↔Aplicaciones en sentido inverso. La respuesta de homónimos entrega únicamente las cuentas coincidentes para que el administrador elija; no lista el catálogo completo ni muestra accesos antes de la selección.

Se implementó T030 para desplazar el viewport del chat al final al enviar una pregunta, recibir una respuesta y abrir una conversación del historial. Reutiliza el contenedor existente; no modifica HTML visual, CSS, colores, tipografías ni controles.

| Verificación | Resultado | Evidencia / límite |
|---|---|---|
| API dirigida: búsqueda nominal y respuesta de homónimos | PASS | El caso `SPEC005 named user search preserves filter and asks to resolve homonyms` valida `SubjectQuery`, relación/dirección, ausencia de listado y texto de desambiguación. |
| Regresión API filtrada SPEC005 | PASS, 36 tests | Incluye clasificador de seis relaciones, seguimientos/contexto, listados y la nueva regresión. Persisten advertencias conocidas NU1902/NU1903 de ImageSharp. |
| Build Angular | PASS | `npm run build -- --output-path=.codex-build-check`; compilación finalizada. Avisos de presupuesto: paquete inicial 509.39 kB vs. 500 kB; SCSS del chat 5.35 kB vs. 4 kB. El directorio temporal de salida fue retirado. |
| Preparar imagen candidata | PASS | El paquete `SPEC-005-20261202-user-search.tar.gz` se compiló en la Mac DEV sin cambiar la API activa. |
| Despliegue DEV | PASS | Mismo SHA-256 `4036C9471773C389914FA01BD2E7C14F6E9385E3E279147771ADFAE0E0350304`; digest Docker `sha256:6448ae2591ecb750cef7c69ea10c9732da4d03066fddcb9684c6e3d4dbfea16d`. `mantarraya-dev` se recreó con la candidata y el script verificó Swagger; `Estado` confirmó que Swagger responde. IP actual usada: `192.168.3.182`. |
| Smoke funcional desde Faro con cuenta de Tester | BLOCKED | La herramienta de navegador rechazó inspeccionar `localhost:4200` porque era una sesión autenticada del PO y QA requiere el entorno/cuenta de Tester. No se usó esa sesión ni se intentó eludir el bloqueo. Falta comprobación independiente del autodesplazamiento y del recorrido real de homónimos desde Angular. |

No se tocó SQL, `.env.dev`, Azure ni producción. `T028` permanece `PARTIAL`; este cambio no genera evidencia visual ni permite promover `READY_FOR_QA`. El despliegue y Swagger no sustituyen el preflight ni QA independiente del Tester.

## Aclaración de usuario para pantallas de ELFARO — 2026-12-02 · America/Mexico_City

El endpoint POST /api/RAG-MarVirtual/chat pide el usuario cuando se solicitan sus pantallas visibles sin identificarlo. Para las variantes ELFARO, El Faro y E FARO del caso reportado, conserva ELFARO en el contexto de la conversación y acepta un nombre de cuenta o correo en el siguiente mensaje. La consulta de catálogo sin referencia a accesos conserva su recorrido Aplicación → Pantallas.

- El filtro de pruebas SPEC005 pasó 37 de 37. La regresión nueva cubre las tres variantes, la pregunta de aclaración, la continuación con un correo sintético y el listado de catálogo.
- Snapshot activo previo SHA-256 F600C8E2FE7FDE39745D3097A70DCCB682890F2FB94DE1FD81A83BCECA941ABD. El staging tomó esa base y sustituyó únicamente el controlador y el clasificador revisados desde API_dev.
- Preparar y Enviar usaron el paquete SHA-256 431887E3401AD5BDFB462D10E786162482782ECB110B053161EC2448F85B5650. Swagger respondió tras el despliegue en la Mac DEV. Digest de la lista de manifiestos sha256:a6d5fa8c95e1561fb36cb5accc5861c6d304ebe93bdee9350fe182b51f08c791.
- Pendiente el recorrido autenticado desde Angular con cuenta de pruebas. Swagger acredita disponibilidad y la regresión acredita la resolución del contexto en código.

### Búsqueda con «usuario de» en DEV — 2026-12-02 · America/Mexico_City

El controlador elimina el conector «de» antes del nombre y conserva las preposiciones dentro del nombre. Regresión SPEC005 38/38. La prueba del controlador confirma que dos cuentas distintas producen una solicitud para elegir. El SP en MarVirtualDb_Dev devolvió 0 cuentas con el filtro anterior, 1 con «Carlos Delgado» y 4 con «Delgado». La consulta fue de solo lectura y el registro conserva únicamente conteos.

Snapshot previo SHA-256 4173BA19FB803FD10B8ADFA8319CFAE022F3049AB6E98D357792261124A94F19. Preparar y Enviar usaron el paquete SHA-256 00FDD8BAFBB8C5A37F6983FEFAF9A0E78ABC786EEA33E2A3EBB0002024916C9C. Swagger confirmó el despliegue. Pendiente el recorrido autenticado de QA desde Angular.

### Catálogo de pantallas de REVANNCHA — 2026-12-02 · America/Mexico_City

El API reconoce «qué pantallas tiene revancha» y «qué pantallas tiene revanncha» como consultas al catálogo activo del código REVANNCHA. La regresión cubre ambas variantes, una consulta de catálogo con «de» y la separación de una pregunta que sí identifica a un usuario. Pasaron 38 pruebas del filtro SPEC005. El SP existente devolvió siete pantallas activas en SQL DEV. Queda pendiente la verificación autenticada desde Angular.

Snapshot activo 924A483A565C167F672CB089C48E46C89A11205D91518B8CDE4D9A101B66231D. Preparar y Enviar usaron el paquete SHA-256 37EE398FD777A4C1F3C28E8345BC707A1F8574789ECDEF226581A1DC3BAA59FC. Swagger confirmó el despliegue en mantarraya-dev.

### B-005-007 — Presentación común de respuestas — 2026-12-02 · America/Mexico_City

Mantarraya entrega una proyección para catálogo, relación, aclaración, respuesta
vacía y mensajes. Los IDs de agrupación permanecen internos. Angular usa
la misma burbuja y sus clases existentes y conserva el texto de mensajes previos.
Foundry sigue recibiendo la pregunta para clasificar. Los filtros, el alcance y
las validaciones de acceso siguen en el flujo existente.

- API: filtro SPEC005, 39 PASS. Angular: build PASS con avisos de presupuesto previos.
- SQL DEV: migración 006 y reversión compiladas con rollback de la transacción.
  Se aplicó 006 en DEV. Se verificaron dos homónimos con IDs distintos en ambos
  sentidos y persistencia con operador sintético transaccional. El harness de
  historial devolvió 15 aserciones; sus datos se revirtieron.
- Fixtures persistentes: 902_SPEC005_PresentationReset.sql seguido por
  902_SPEC005_PresentationSeed.sql bajo DataBase/RAG-MarVirtual en API_dev.
  Se repitió el reset/seed en DEV y quedó disponible el prefijo SPEC005PQA.
  Ejemplo: consultar usuarios de SPEC005PQA_APP_A y comprobar dos homónimos.
  Las cuentas del fixture son sujetos de consulta, sin acceso interactivo.
- Snapshot de referencia SHA-256 3FCA8C33004D5DB3858F099FA595BA23DDF661DECAE14F9E3CF1A64E0A0EC25C.
  Paquete activo 697C75D6EFCB9848FB1524FE12E46FE20545BA660DEED313EF2017EF7C97BE17;
  Preparar/Enviar correctos, Swagger expone presentation, proxy Angular
  devuelve 401 sin sesión como se espera. Digest de manifiestos desplegado
  sha256:29a76d29f7fcb5d47ac99931e654c203c846c41936880c9b58222af15609b728.
- QA autenticada desde Angular y cotejo visual independiente: BLOCKED.
  El PO designó su cuenta personal para el smoke. La revisión automática del
  navegador había rechazado el acceso a esa pestaña autenticada. No hay una
  sesión QA alternativa disponible ni acuse de Tester. No se modificaron
  permisos de cuentas existentes.

## B-005-008 — Ejecución aislada de la suite — 2026-12-02 · America/Mexico_City

Ejecuté el comando de la matriz sin Chrome, sesión Google, secretos ni servicios
DEV. LocalDB importó los SP de la candidata, ejecutó dos ciclos de preparación y
reinicio de SPEC005PQA y eliminó la base temporal al terminar. El runner de
Angular compiló y ejercitó el componente real con TestBed, un DOM aislado y
respuestas sintéticas. No incorpora un login ni cambios de autenticación al
producto.

| Ejecución | Resultado | Evidencia |
|---|---|---|
| Búsqueda ambigua antes de corregir | FAIL T005-09. El seguimiento volvía a pedir elegir tras enviar una cuenta concreta. | evidence/suite-20261202-retetst/cases.csv |
| Mantarraya con LocalDB tras la corrección | 30 PASS, incluidos seis pares en ambos sentidos en consulta directa y en seguimiento. Incluye desambiguación, permisos, vacío, detalle y reapertura. | evidence/suite-20261202-selection/cases.csv |
| Regresiones existentes | 39 PASS del filtro SPEC005 y 7 PASS de SPEC004. El filtro SPEC005 incluye casos ajenos al chat. | evidence/suite-20261202-selection/cases.csv |
| Angular con respuestas controladas | 3 PASS: un encabezado y dos homónimos en SPEC005PQA_APP_A, estados variables y respuesta vacía. | evidence/suite-20261202-selection/angular.json |

La selección exacta utiliza las opciones autorizadas del turno previo y conserva
la consulta de aplicaciones. La prueba confirma que no añade una llamada a
Foundry. No se modificó SQL DEV para esta corrección; los fixtures de la suite
corrieron en LocalDB. El manifiesto version.csv identifica la fuente probada.

Pendientes de cobertura y preparación: Development debe completar y explicitar
en el comando las comprobaciones restantes de catálogo/paráfrasis,
limpieza/incompatibilidad y revocación durante la conversación, aislamiento
entre operadores y adaptaciones visuales con navegador aislado. Coordinator
asigna ese trabajo en T037. Tester debe repetir la suite en su entorno y dejar
acuse en CURRENT_TASK. Aún no hay acuse ni resultado de QA independiente.
Google real conserva su registro separado.

### Última repetición B-005-008

La [última ejecución por caso](evidence/suite-20261202-final/cases.csv)
terminó con 84 PASS y sin fallos en los casos ejecutados: 35 LocalDB,
3 Angular, 39 del filtro SPEC005 y 7 del filtro SPEC004. LocalDB también
pasó la revocación durante la conversación, historial de máximo tres
con aislamiento, dos compañías, limpieza/caducidad y proyección segura de
dispositivos. La incompatibilidad de una selección al cambiar de contexto,
algunas paráfrasis con Foundry y el cotejo visual computado siguen sin
evidencia directa completa. El replay de Tester permanece pendiente.

Corrección de T005-09 activa en DEV. Snapshot previo SHA-256
0C53438635D8A14DFA17B86647B3A16E67BB1650D8EA18924DD2650ECEDD292F.
Paquete SHA-256 C1AD48437E261F70D5D984A1D57A225C88307EE471368DE6912C78C79A7EE010.
Preparar y Enviar confirmados con el mismo paquete. Swagger respondió en la Mac.
Manifiesto publicado sha256:13ed787b852096ad684d3bb95d6f04ec608e9e61309742e73dde5309870a718b.
El paquete no contiene dobles ni el ejecutor de pruebas.

## Corrección de consulta exacta por nombre de usuario — 2026-12-02 · America/Mexico_City

El PO reportó que «¿a qué aplicaciones tiene acceso vladyhm?» devolvía dos cuentas. La consulta SQL busca por nombre visible, `UserName` o email; por eso también encuentra coincidencias parciales en el correo. Mantarraya ahora prioriza filas cuyo `UserName` coincide exactamente con `SubjectQuery` para `APPLICATION_USER/RIGHT_TO_LEFT`. Si no hay coincidencia exacta, conserva la desambiguación de homónimos. La regla se limita a las filas ya autorizadas que devolvió el SP; no cambia permisos, SQL, diseño ni Angular.

| Validación | Resultado | Evidencia |
|---|---|---|
| Compilación API y harness | PASS; 0 errores. Permanecen advertencias conocidas de paquetes y nulabilidad ajenas a este cambio. | `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj` |
| LocalDB aislado: `vladyhm` con dos aplicaciones sintéticas y otra cuenta cuyo email contiene `vladyhm` | PASS; lista las aplicaciones de la coincidencia exacta y excluye la otra cuenta. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --spec005-local D:\Proyectos\API_dev`; T005-31 |
| Suite de relaciones y seguimientos SPEC005 | PASS, 39 casos. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC005` |
| Regresión SPEC004 | PASS, 7 casos. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC004` |
| Snapshot previo Mac vs. fuente local | El controlador previo coincidía: SHA-256 `0C618448C273755938728EAE27CFCEA0916E7A1A3941E18C580A25EBFA921463`. Snapshot: `D:\Proyectos\API_dev\comparaciones\20261202-112407`; tar SHA-256 `74FBF767C12054FA76FB5511EE16F7A70798203A577354F6C00D3CCCF2D8C65D`. Staging validado: Auth 117 archivos empaquetables, Utilerias 6/6, AlphaInventory 2/2. Git `NO_DISPONIBLE`. | Comparaciones de hash/inventario. |
| Preparar/Enviar en Mac DEV | PASS; paquete SHA-256 `D4711469271A66E849216102C68143332E014D895F60D6AAE3FFF617AFE9923D`; imagen `mantarraya-dev:rel-d4711469271a66e849216102c68143332e014d895f60d6aae3fff617afe9923d`. Swagger responde. No se tocó SQL, `.env.dev` ni producción. | `Mantarraya-Dev.ps1`; `Estado` PASS posterior al despliegue. |
| Confirmación de versión activa | PASS; el controlador extraído después de `Enviar` coincide con `API_dev`, SHA-256 `DEE2491F59B287F469F1277D8EFBA09ABF7C79883AF1A1AABC7DE16B0400F86C`. Snapshot: `D:\Proyectos\API_dev\comparaciones\20261202-121500-postdeploy`; tar SHA-256 `0E82E9A22C4B36A27E2B28BAE154D870B0EC0110ED365109BDFA467BBA5E7F02`. | Comparación de hash del controlador activo. |

La consulta se validó con el SP real importado y datos sintéticos en LocalDB, y se confirmó el runtime desplegado mediante snapshot y Swagger. No se ejecutó un turno autenticado en Chrome; por tanto no se atribuye una comprobación manual de Angular ni una aceptación QA independiente. El usuario puede volver a preguntar en Faro con la misma frase tras actualizar la pestaña.

## Presentación sin rótulo redundante «Activa» — 2026-12-02 · America/Mexico_City

Se omitieron los estados genéricos `Activa`, `Activo` y `Active` en encabezados, atributos comunes y elementos, ya que las consultas del chat excluyen datos inactivos. Las etiquetas de estados distintos se conservan si el SP las devuelve. La relación de dispositivos conserva `Registro activo` y su significado de registro; no se representa como sesión.

| Validación | Estado | Evidencia |
|---|---|---|
| Build de API y harness | PASS, 0 errores. Persisten advertencias existentes de dependencias/nulabilidad. | `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj` |
| Harness LocalDB SPEC005 | PASS; incluye activos omitidos, `Inactiva` preservado y estado de dispositivo conservado. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --spec005-local D:\Proyectos\API_dev` |
| Filtro SPEC005 | PASS, 39 casos. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC005` |
| Regresión SPEC004 | PASS, 7 casos. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC004` |
| Snapshot Mac antes del cambio | Tar SHA-256 `AB87E4FF8A31C16F039DE6CFFC39267A6E0D9CA46B3017DAE6685F930BF3B496`; el controlador coincidía con `API_dev` antes de editar. | `D:\Proyectos\API_dev\comparaciones\20261202-remove-active-label` |
| Staging/package | Auth 117, Utilerias 6, AlphaInventory 2 archivos empaquetables, con hashes validados. Paquete SHA-256 `2F68984E196ABB2F3A4C804AAC1E5DED03CBF240DC7641A54E1AFEC7294FD58D`. Git `NO_DISPONIBLE`. | `D:\Proyectos\API_dev\staging\SPEC-005-20261202-active-label`; `D:\Proyectos\API_dev\packages\SPEC-005-20261202-active-label\SPEC-005-candidate.tar.gz` |
| Preparar/Enviar | PASS; imagen `mantarraya-dev:rel-2f68984e196abb2f3a4c804aac1e5ded03cbf240dc7641a54e1afec7294fd58d`; Swagger responde. Sin cambios a SQL, `.env.dev` o producción. | `Mantarraya-Dev.ps1`; acción `Estado` PASS. |
| Snapshot posterior | PASS; controlador local y Mac idénticos, SHA-256 `AB97EFB486FB4A61DF066563BBBCD1423C966F5FB4EC847860DE8DCBE89535EE`. Tar SHA-256 `1FFF908A9589A4FC79FCE0EFCFC0573039A93C2FF515C2A5BEC664BE3E6C7E0F`. | `D:\Proyectos\API_dev\comparaciones\20261202-active-label-postdeploy` |

No se alteró Angular ni el diseño. La salida se verificó con el proyector de respuestas y SP bajo datos sintéticos; no se ejecutó una sesión autenticada en navegador ni se declara QA independiente.

## Presentación de usuarios como `UserName (Name)` — 2026-12-02 · America/Mexico_City

El PO pidió que toda entidad Usuario aparezca con el `UserName` como identificador visible y el campo `Name` entre paréntesis, por ejemplo `gerencia@hineba.com (Humberto)`. Se aplicó en el formateador común para listas, relaciones, contexto de grupo y pantallas visibles; la selección de homónimos usa el mismo orden. Si el nombre coincide o falta, se presenta solo el `UserName`. No cambian consultas, permisos, datos, componentes, estilos ni tipografía.

| Validación | Resultado | Evidencia |
|---|---|---|
| Build de `Mantarraya.sln` | PASS; 0 errores, 58 advertencias existentes de dependencias/nulabilidad. | `dotnet build D:\Proyectos\API_dev\Mantarraya.sln --no-restore` |
| Pruebas de proyección y homónimos | PASS, 3 casos específicos. | Filtros `presentation groups`, `named user search` y `named lookup ignores connector` del runner `Mantarraya.Auth.Api.Tests`. |
| Harness LocalDB SPEC005 aislado | PASS, 36 casos; incluye `UserName (Name)`, seis relaciones en ambos sentidos, homónimos, usuario exacto vs. coincidencia parcial, estados, seguimiento y permisos. BD temporal eliminada al finalizar. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --spec005-local .` |
| Regresión de filtros | PASS: 39 casos del filtro SPEC005 y 7 casos SPEC004. | Runner de `Mantarraya.Auth.Api.Tests`, filtros `SPEC005` y `SPEC004`. |
| Preparación/despliegue en Mac DEV | PASS. Paquete SHA-256 `D2E991470A7D5BA03A93448B0C0BE8ECE4068887FAC5DEDC829235823A9B7D04`; imagen `mantarraya-dev:rel-d2e991470a7d5ba03a93448b0c0be8ece4068887fac5dedc829235823a9b7d04`. `Estado` confirma Swagger en `192.168.3.182`. | `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1`; acciones `Preparar`, `Enviar` y `Estado`. |
| Confirmación del código activo | PASS. SHA-256 de `RagMarVirtualPresentation.cs` en `API_dev` y Mac: `5472C578A83A6536AEDC80DB05FF2D3CE923A208513D4400F89D23DB2C7A124F`. El controlador activo conserva el código revisado. | Snapshot `D:\Proyectos\API_dev\comparaciones\20261202-username-display-postdeploy`; tar SHA-256 `E83CD00B22277DE16C3415F627D54A8CC01532361256C8C0A9084ED875146D97`. |
| Prueba autenticada en Angular | NO EJECUTADA por Development en esta actualización; no se atribuye como PASS ni como QA independiente. | Se requiere retest independiente conforme a la puerta L3. |

El script de despliegue ahora obtiene por defecto la IP de destino desde el túnel SSH activo que contiene ambos forwards DEV. La prueba sin `-MacIP` detectó `192.168.3.182` y Swagger respondió. Si no detecta un túnel único, exige una IP explícita en vez de recurrir a una IP anterior. `HostKeyAlias=192.168.3.152` se conserva como alias de la huella conocida; el destino SSH es la IP detectada. No se cambió SQL, `.env.dev`, Azure ni producción.

## Consulta de roles por correo dentro de una aplicación — 2026-12-02 · America/Mexico_City

El PO mostró que «Del usuario vladyhm@gmail.com qué roles tiene en la aplicación EL FARO» devolvía vacío, aunque la misma consulta sin aplicación sí encontraba roles en varias aplicaciones. La intención de `ROLE_USER` no normalizaba el correo del sujeto ni el filtro escrito como `EL FARO` al código de catálogo `ELFARO`. Mantarraya ahora extrae el sujeto para las dos formas directas de la pregunta, conserva el filtro de aplicación y canoniza las variantes de Faro al código `ELFARO`; la consulta continúa pasando por el SP autorizado y devuelve solo los roles de esa aplicación. Sin cambios SQL, permisos o UI.

| Validación | Resultado | Evidencia |
|---|---|---|
| Build `Mantarraya.sln` | PASS; 0 errores, advertencias preexistentes de paquetes/nulabilidad. | `dotnet build D:\Proyectos\API_dev\Mantarraya.sln --no-restore` |
| Normalización de pregunta | PASS; correo preservado y `EL FARO` normalizado a `ELFARO`; también cubre «¿Qué roles tiene el usuario Ana en la aplicación El Faro?». | Filtro `role lookup keeps email` en `RagMarVirtualExplorerTests`. |
| Harness LocalDB aislado | PASS, 37 casos; la consulta sintética por correo devolvió `FARO_ROLE_QA` y excluyó `OTHER_APP_ROLE_QA`, asignado a otra aplicación. BD temporal eliminada al final. El primer intento se detuvo antes de la consulta por una variable no declarada en la fixture; fixture corregida y repetición completa PASS. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --spec005-local .` |
| Regresiones | PASS: 40 casos del filtro SPEC005 y 7 casos SPEC004. | Runner `Mantarraya.Auth.Api.Tests`, filtros `SPEC005` y `SPEC004`. |
| Comparación previa | El controlador de Mac coincidía con API_dev: SHA-256 `68B4D9266A6838D8B2E57100ECE800F08AB0A7B8E5C1B4D5D057A20A4C8AC20C`. Tar SHA-256 `9B025D21237788E95763D0BBA6016E721EEA276DC9FE4B46F3FFEDE8E9FEEEF1`. | `D:\Proyectos\API_dev\comparaciones\20261202-roles-email-app-before` |
| Candidato y despliegue DEV | PASS; paquete SHA-256 `7B57005EAAD2D3FE8BFD3FECF0FC86365EBD2D9487B1A7124FD3558634301E8B`; imagen `mantarraya-dev:rel-7b57005eaad2d3fe8bfd3fecf0fc86365ebd2d9487b1a7124fd3558634301e8b`. `Estado` confirma Swagger en la Mac. | Acciones `Preparar`, `Enviar` y `Estado` del script Mantarraya-Dev. |
| Confirmación posterior | PASS; SHA-256 del controlador de Mac y API_dev `91CBEE29F2594FC00A6AFFB7B912084187AA19BEC892FCC48D2054ECE844745E`. Tar SHA-256 `7E0112E462D04B3B0F76DC2D7EE3F740CB281445444B9557CE3DD71693E2F54B`. | `D:\Proyectos\API_dev\comparaciones\20261202-roles-email-app-postdeploy` |

La prueba autenticada por navegador en Angular no se ejecutó por Development; se acredita el flujo del controlador/SP con fixture aislada, el despliegue en Mac y la identidad del código activo, pero no QA independiente. Faro debe refrescar la aplicación para enviar la pregunta al API actualizado.

## Descripción de roles en consultas directas y relaciones — 2026-12-02 · America/Mexico_City

El PO indicó que las consultas de roles deben presentar también `security.Roles.Description`. Mantarraya reconoce de forma determinista preguntas como «Dame la descripción del ROL User» y consulta el catálogo de roles sin clasificar `User` como nombre de usuario ni llamar a Foundry. Cuando se indica una aplicación, conserva ese filtro. Las respuestas existentes de roles incluyen la descripción; los roles con el mismo nombre se distinguen por aplicación e identidad. El SP no inventa un estado para `Roles` (la tabla no tiene columna de estado) y conserva el filtro de aplicaciones activas. No cambia permisos, reglas de autorización, interfaz ni estilos.

| Validación | Resultado | Evidencia |
|---|---|---|
| Compilación de `Mantarraya.sln` | PASS; 0 errores. Persisten advertencias ya existentes de paquetes vulnerables/nulabilidad. | `dotnet build D:\Proyectos\API_dev\Mantarraya.sln --no-restore` |
| Resolver y proyector de descripciones | PASS; la pregunta sin aplicación se resuelve como rol; la forma `EL FARO` filtra a `ELFARO`; el detalle se agrupa por identidad/aplicación. | Filtro `--filter "role description"`; 1 caso PASS. |
| Harness SQL aislado | PASS; scripts base + `007` aplicados en LocalDB desechable; las seis relaciones directas/seguimientos y la consulta «Dame la descripción del ROL User en la aplicación EL FARO» pasaron. Esta consulta generó cero llamadas a Foundry y devolvió solo la descripción del rol sintético de ELFARO. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --spec005-local D:\Proyectos\API_dev` |
| Migración SQL en DEV | PASS. `007_SPEC005_RoleDescriptions.sql` se ejecutó desde SSMS conectado a `127.0.0.1,11433` y `MarVirtualDb_Dev`; el panel Mensajes confirmó «Los comandos se han completado correctamente». El script valida el nombre de base antes del `ALTER PROCEDURE`. Reversión disponible, no ejecutada. | Migración SHA-256 `B51CBB67FC70187D8CF590B8BB3A6D393839C8BE2F005873D0CB6550D9B54AD0`; reversión SHA-256 `E7748152A2A656CE301AD52D59E9D33007293A73B0B6B5001A59B550642FD1BC`. `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\007_SPEC005_RoleDescriptions.sql` y `_Rollback.sql`. |
| Preparación de candidata Mac DEV | PASS; compiló la imagen candidata sin sustituir `mantarraya-dev`. Identificador `8aa127a957b618efcbdfd550e9aaacc488617938c7e6a1cbfdbe5941af023cc8`; paquete SHA-256 `8AA127A957B618EFCBDFD550E9AAACC488617938C7E6A1CBFDBE5941AF023CC8`. `Estado` confirmó Swagger antes de preparar. | `D:\Proyectos\API_dev\packages\SPEC-005-20261202-role-description-r1.tar.gz`; script `Mantarraya-Dev.ps1`. |
| Enviar API a DEV | PASS. El script activó únicamente `mantarraya-dev` con la candidata preparada; tag `mantarraya-dev:rel-8aa127a957b618efcbdfd550e9aaacc488617938c7e6a1cbfdbe5941af023cc8`. Paquete SHA-256 `8AA127A957B618EFCBDFD550E9AAACC488617938C7E6A1CBFDBE5941AF023CC8`, idéntico al preparado. | `Mantarraya-Dev.ps1 -Accion Enviar`; manifiesto publicado `9671837229608D00BA4DFB0F36A6E849C1B3430FC921A68A93986ED1EC9FF806`. |
| Swagger y código activo | PASS. `Estado` respondió que Swagger de Mantarraya DEV responde. Snapshot posterior traído por SSH, tar SHA-256 `B209DE9498ACF715357AB38C4CA6C2B7043B27B1F2E364172A2186537418C0B8`; `RagMarVirtualController.cs` y `RagMarVirtualPresentation.cs` coinciden byte a byte con `API_dev`. | `D:\Proyectos\API_dev\comparaciones\20261202-role-description-postdeploy\reference-mac`; SHA-256 locales/activos: controlador `B57017386E1C005DD19DF78A18F2B1D3A0D441E09613A1BB3709C19BCBAFBAEE`, presentación `7AC509C6EF47247C61F20B8C183F3C9CCF5085CE2C2D7B0EF5C3693223D0BFCA`. |
| Angular TestBed/jsdom existente | PASS de Development: 3 aserciones del chat sintético (encabezado con dos homónimos, estados variables, vacío). Comando repetible desde PowerShell 7, raíz del repo: `$report = Join-Path $env:TEMP ("Faro-SPEC005-Tester-" + (Get-Date -Format "yyyyMMdd-HHmmss")); pwsh -NoProfile -File specs/005-explorador-accesos/tests/Invoke-Spec005Suite.ps1 -ApiSource D:\Proyectos\API_dev -ReportDirectory $report`. Esto prueba DOM aislado; no abre navegador y no cubre las nuevas consultas de descripción. | Evidencia previa `handoffs/005-explorador-accesos/evidence/suite-20261202-selection/angular.json`; no es ejecución de Tester ni reemplaza navegador limpio. |
| Regresión Angular de descripción en navegador limpio | BLOCKED / PREPARACIÓN ASIGNADA: T038 a Development debe crear harness local de navegador limpio con respuestas controladas y añadir T005-32/T005-33. No usar sesión del PO, Google, servicios de DEV ni SQL real. | T039 Tester ejecutará el script/candidato que entregue T038 y registrará versión, comando, resultado y captura en TEST_REPORT. Hasta entonces no hay resultado Angular independiente. |
| Recorrido Angular autenticado con Google real | Separado y no ejecutado por esta regresión. No usar sesión del PO ni mezclarlo con respuestas sintéticas. | La prueba real de Google conserva su criterio, responsable y evidencia independientes. |

El cambio ya está aplicado en SQL DEV y activo en `mantarraya-dev`; no se tocó producción, Azure ni `.env.dev`. La autoverificación del resolver y el SP sintético acreditan por separado que «Dame la descripción del ROL User en la aplicación EL FARO» evita Foundry y conserva el filtro `ELFARO`. El cotejo postdeploy confirma los dos archivos del endpoint contra `API_dev`. La suite Angular existente ejecuta tres casos TestBed/jsdom, no un navegador limpio ni las dos consultas nuevas. La revisión automática rechazó observar la pestaña personal del PO. Development asigna T038 para el harness de navegador aislado; después T039 corresponde a Tester independiente. La prueba Angular queda pendiente hasta que Tester registre la evidencia; Google real permanece separado.

## Diagnóstico de la respuesta incorrecta para «dame la descripción del ROL User» — 2026-12-02 · America/Mexico_City

La captura recibida muestra que Faro respondió con coincidencias de cuentas, aunque la intención esperada es `ROLE_DESCRIPTION`. La fuente actual de `API_dev` intercepta la frase antes de Foundry y el método `FindHomonyms` no trata `ROLE_DESCRIPTION` como búsqueda de usuarios. La prueba filtrada del binario local confirma esa resolución; esto no acredita qué proceso/API atendió la petición de Chrome.

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Regresión determinista del resolver/proyector | PASS, 2 pruebas filtradas; incluye resolución como descripción de rol y separación por aplicación. | `dotnet Mantarraya.Auth.Api.Tests.dll --filter description`; binario `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll`. |
| Harness LocalDB completo SPEC005 | BLOCKED; LocalDB no pudo crear instancia automática (error 50). | `dotnet Mantarraya.Auth.Api.Tests.dll --spec005-local D:\Proyectos\API_dev`; no se atribuye PASS al SP en esta repetición. |
| Versión/API a la que llegó la captura | NO VERIFICABLE desde esta ejecución; el puerto del túnel `127.0.0.1:15009` no estaba accesible y `Mantarraya-Dev.ps1 -Accion Estado` falló al consultar CIM (`Get-CimInstance`, acceso al recurso denegado). | Captura aportada por PO; error de Estado en la sesión actual. |
| Recorrido nuevo desde Angular/Chrome | FAIL observado en la captura; no es ejecución independiente ni confirma que la solicitud fuera nueva o qué backend la atendió. | Captura `codex-clipboard-a5793374-f628-4ee8-b275-349e427643f9.png`. |

Conclusión: no hay un defecto demostrado en el resolver de `API_dev`; el síntoma apunta a una ruta o proceso de API distinto al candidato con dicho resolver, pero la causa concreta sigue sin verificarse. No se reenvió el paquete ni se cambió Angular, SQL, el contenedor DEV o producción. Para cerrar el diagnóstico hace falta una ejecución nueva tras iniciar el proxy de Angular contra `127.0.0.1:15009` con el túnel disponible, identificando en la respuesta/telemetría segura la versión atendida; no se debe reutilizar la respuesta guardada en el historial como prueba. La verificación independiente en navegador limpio conserva su estado pendiente en T038/T039.

## Seguimiento del diagnóstico tras reiniciar Angular — 2026-12-02 · America/Mexico_City

La captura de PowerShell confirma que `npm start` levantó Angular en `http://localhost:4200`. La captura de Faro sigue mostrando el turno previamente guardado (pregunta y respuesta de homónimos) y el compositor vacío; no muestra que se haya enviado un turno nuevo. Recargar/reiniciar la SPA conserva el historial persistido y no vuelve a ejecutar una pregunta ni actualiza una respuesta histórica.

| Evidencia | Estado | Alcance |
|---|---|---|
| Angular reiniciado | Confirmado por captura del terminal. | Acredita `ng serve`; no acredita una petición al chat posterior al reinicio. |
| Respuesta actual del rol | Todavía no verificable. La respuesta visible es un turno guardado, no una respuesta nueva demostrada. | No inferir éxito ni fallo del resolver a partir de este historial. |
| Próximo chequeo funcional | Pendiente: enviar nuevamente la frase en el compositor y verificar el nuevo turno. | No hace falta borrar el historial. Si vuelve a generar la lista de cuentas, se confirma el fallo en la ruta API/runtime y debe identificarse qué proceso atendió esa petición. |

## Extensión de contacto de usuario — estado inicial previo a la migración y despliegue

Esta subsección conserva el estado previo; la tabla de verificación y despliegue
añadida al final de este reporte la sustituye. El PO pidió que el chat devuelva
Email o Phone de una cuenta concreta. El snapshot activo se trajo antes del cambio a
`D:\Proyectos\API_dev\comparaciones\20261202-140548-user-contact`: tar
SHA-256 `78022357E0C65E44306C0CE9DEB9F4ED080D2092F554C7D733A7EA64C9CDBB1F`.
El controlador activo de Mac y el local coincidían antes de editar,
SHA-256 `B57017386E1C005DD19DF78A18F2B1D3A0D441E09613A1BB3709C19BCBAFBAEE`.

La API reconoce de forma determinista «Dame el teléfono de …» y «Dame el email
de …», consulta por el SP existente en `MARVIRTUAL`, filtra cuentas activas,
no bloqueadas y no eliminadas, y proyecta sólo el campo solicitado. La
desambiguación conserva el tipo de campo en el contexto por conversación.
Phone nulo/vacío se presenta como «Teléfono no registrado». No cambia el
endpoint, la UI, el login ni los permisos.

| Validación/entrega | Estado | Evidencia |
|---|---|---|
| Compilación API | PASS; 0 errores y 54 advertencias del proyecto (paquetes/nulabilidad); ninguna señalada en los archivos cambiados. | `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj --no-restore`. |
| Controlador API | Modificado; SHA-256 `CCA7B3632767978E2E1F3326791636FEECAAD001F201241D8F3A5268C0AEB7AF`. | `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs`. |
| Presentación API | Modificada; SHA-256 `2BAA1EADCC06EBB4DBC219BC5F4027F6A9405617FAC29E89AE827071C904D46A`. | `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualPresentation.cs`. |
| Migración 008 y rollback | Preparados, no aplicados. SHA-256: 008 `CBF2B70057F7B0A35C0583F0983B2DA1F5F0DB2E400054DAE9B633547CDFBEC1`; rollback `1D47CA92A37545C313A4E4E9BE0CC14ADA4F0C046B55ED0F5548E0C772475475`. | `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\008_SPEC005_UserContactDetails.sql` y `008_Rollback_SPEC005_UserContactDetails.sql`. |
| Pruebas de resolver, SP y regresión | No ejecutadas. | El harness LocalDB no está verificado como disponible en este entorno; no se afirma PASS. |
| Metadata viva de SQL DEV | Pendiente de confirmar en `MarVirtualDb_Dev`; el archivo fuente define `Email` y `Phone`, pero esta ejecución no consultó la metadata del servidor. | T040 pendiente de completar preflight SQL. |
| Paquete/despliegue DEV | No preparado ni desplegado. | No se aplicó 008 ni se cambió `mantarraya-dev`; producción intacta. |
| QA independiente | Pendiente. | T043 requiere candidato DEV y fixtures reiniciables; no se modifica TEST_REPORT. |

El preflight de API se completó con snapshot y comparación. La compilación
acredita sintaxis C#, no el comportamiento del SP ni Angular. T040 conserva
estado parcial hasta verificar metadata/ejecución aislada; después T041 debe
completar suite sintética antes de migrar/desplegar y Tester ejecuta T043 con
evidencia independiente.

## Extensión Email/Teléfono de usuario — verificación y despliegue DEV — 2026-12-02 · America/Mexico_City

Development completó el bloque autorizado para que el chat responda el correo o teléfono solicitado de una cuenta específica. No se agregó endpoint: se extendió el resolver de Mantarraya y el SP `MARVIRTUAL.Chat_ExploreAccess` del flujo actual. La respuesta contiene `UserName (Name)` para distinguir cuentas y solo el campo solicitado; usuarios inactivos, bloqueados o eliminados se excluyen. No se consulta ni se registra valor de contacto real durante estas pruebas.

| Validación | Resultado | Evidencia |
|---|---|---|
| Compilación del proyecto de pruebas/API | PASS; 0 errores; advertencias preexistentes NU1902/NU1903 de ImageSharp y nulabilidad. | `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore --nologo -v:q -p:WarningLevel=0`. |
| Suite integrada aislada SPEC005 | PASS, 39 casos reportados, incluidos T005-34 Email/Teléfono, selección de homónimo, cero llamadas a Foundry en la continuación y regresiones de seis relaciones, permisos, historial, expiración y revocación. Usa LocalDB/fixtures sintéticos; no accede a datos reales. | `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --spec005-local D:\Proyectos\API_dev`; salida de esta ejecución: todos los casos listados como PASS. |
| Migración SQL | PASS. SQL Manager ejecutó `008_SPEC005_UserContactDetails.sql` conectado a `127.0.0.1,11433` en `MarVirtualDb_Dev`; Mensajes confirmó “Los comandos se han completado correctamente”. | SHA-256 `CBF2B70057F7B0A35C0583F0983B2DA1F5F0DB2E400054DAE9B633547CDFBEC1`. |
| Verificación de metadata y SP en DEV | PASS. `DB_NAME()=MarVirtualDb_Dev`; definición contiene `USER_EMAIL` y `USER_PHONE`; columnas `security.Users.Email` y `.Phone` existen. Se consultó solo metadata, sin filas de usuarios. | Consulta segura ejecutada en la pestaña SQL nueva de SQL Manager; resultado 1/1/1/1. |
| Staging y candidato | PASS. Mapeo: `API_dev/Mantarraya.Auth.Api` + `API_dev/Utilerias` + `Hineba.AlphaInventory` de snapshot Mac activo. `Utilerias` tuvo 6 archivos y coincidió byte a byte con el snapshot. Staging nuevo `D:\Proyectos\API_dev\staging\SPEC-005-20261202-user-contact-details-r2`; excluye `Properties` y perfiles de entorno. | Paquete `D:\Proyectos\API_dev\staging\SPEC-005-20261202-user-contact-details-r2-candidate.tar.gz`; SHA-256 `DF8694DA823B72C40564D984871BC0FFDF7763A36D24D01D2076C59B78CFE026`. Git: `NO_DISPONIBLE` (`API_dev` no tiene repositorio Git verificable). |
| Preparar imagen Mac | PASS. El mismo paquete compiló; imagen candidata `rel-df8694da823b72c40564d984871bc0ffdf7763a36d24d01d2076c59b78cfe026`. | `Mantarraya-Dev.ps1 -Accion Preparar`; SHA verificado antes de preparar y antes de enviar. |
| Despliegue a DEV | PASS. Se actualizó solamente `mantarraya-dev`; el script reportó que Swagger respondió. | `Mantarraya-Dev.ps1 -Accion Enviar` + `-Accion Estado`; tag activo `mantarraya-dev:rel-df8694da823b72c40564d984871bc0ffdf7763a36d24d01d2076c59b78cfe026`. Mac detectada desde el túnel activo como `192.168.3.182`. |
| Swagger por túnel | PASS. `GET http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` devolvió HTTP 200 y publica `POST /api/RAG-MarVirtual/chat`, más las tres rutas existentes de contexto/conversación. | Solicitud HTTP por el túnel SSH activo. |
| Smoke de autorización | PASS. `POST /api/RAG-MarVirtual/chat` sin bearer devolvió HTTP 401, como requiere la política. No se usó token de usuario ni se llamó la consulta con datos reales. | Solicitud vacía por el túnel, respuesta `401`. |
| Prueba funcional Angular/Tester | PENDIENTE; no se ejecutó ni se marca PASS. | Tester debe repetir el caso en entorno propio según T043/preflight. No se usó Chrome personal ni se cambió login. |

La implementación, migración, suite sintética, publicación Swagger y protección HTTP quedaron verificadas en Development. La prueba desde Angular autenticado con una cuenta independiente sigue pendiente de Tester y mantiene `READY_FOR_QA` sin promover. Los resultados de Development no sustituyen QA L2/L3; `T028` conserva su estado anterior `PARTIAL`. No se tocó producción, Foundry/Azure, `vision-model` ni `.env.dev`.

Nota de empaque: un primer paquete fue rechazado por la Mac por incluir rutas `Properties` con perfiles de entorno; no se desplegó. Se creó un staging y SHA nuevos sin esos archivos, y solo el paquete `r2` arriba indicado se preparó y desplegó.

## T038 — Harness aislado para regresión de roles — 2026-12-02

Development preparó un build Angular de pruebas separado y un servidor HTTP
limitado a loopback. El build reemplaza el bootstrap sólo en la configuración
`spec005-harness`, instala un proveedor de identidad sintético para la ruta
protegida y sustituye el servicio del chat por respuestas deterministas. No
modifica el login normal ni realiza llamadas a Mantarraya DEV, Google, Foundry o
SQL. La prueba del guard y las preguntas «Dame la descripción del ROL User» y
«Dame la descripción del ROL User en EL FARO» pasaron en el smoke de
Development; Tester repitió las mismas consultas en una pestaña IAB nueva, como
evidencia independiente en TEST_REPORT.

| Entrega/validación | Resultado | Evidencia |
|---|---|---|
| Build aislado | PASS | `cd MarVirtualWeb; npm run build -- --configuration spec005-harness`. Salida en `dist/spec005-harness/browser`. `index.html` SHA-256 `15D837F6C062425DFA3FBD9EBA969E8A91F118B34CDFFA4510148F0B772EB90E`; `main.js` `4D221BC6DF79FA7CE0ADFD4C1575A03E3B35055A34BDE54637E994464BFA07FF`; `styles.css` `C5F62BFA26EE6117CE4A4E58CAF80254A1635491B8A7F5F37AF722C5C93667CB`; chunk de administración `D2C106AAD0F283206AE9CCA09FB4124A0B695CB6223DB07625DC6450A961CD25`. |
| Comando reproducible/URL/reset | PASS | `pwsh -NoProfile -File specs/005-explorador-accesos/tests/Start-Spec005AngularHarness.ps1 -Accion Iniciar`; `http://127.0.0.1:4305/administracion-accesos`; pestaña nueva o recarga reinicia conversación/selección. El Python server escucha sólo en 127.0.0.1 y se detiene con Ctrl+C. |
| Smoke Development | PASS | El guard permitió la ruta usando sólo identidad sintética; consulta general mostró `SPEC005PQA_APP_A`; la consulta con `EL FARO` mostró solamente `ELFARO`. Transcripción en TEST_REPORT.md. |
| Perfil temporal gestionado por script | PENDIENTE | El launcher compila e inicia el servidor, pero no crea/elimina un perfil Chromium. |
| Capturas de pantalla por caso | PENDIENTE | Las transcripciones quedaron registradas; no hay capturas persistidas en el reporte. |

Por esos dos últimos entregables, **T038 sigue parcial y sin marcar como
completada**. La suite independiente T005-32/33 sí tiene sus resultados en
`TEST_REPORT.md`; esto no convierte T028 en PASS ni demuestra integración del
chat con el API DEV. No cambia la imagen activa ni requiere migración.

## Retest y estado de dependencias — 2026-12-02 · America/Mexico_City

Development comprobó el destino DEV actualizado. La IP del túnel es `192.168.3.188`; el SSH preexistente mantiene los forwards `127.0.0.1:11433 → 127.0.0.1:1433` y `127.0.0.1:15009 → 127.0.0.1:15008`. `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.188` confirmó que Swagger responde. `GET http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` respondió con título `RAG-MarVirtual` y sus rutas de chat/contexto/conversaciones. Esto verifica conectividad y Swagger, no login ni acceso SQL. El proceso SSH duplicado iniciado durante el diagnóstico se retiró; quedó el túnel preexistente.

| Caso | Resultado Development | Evidencia / límite |
|---|---|---|
| T038 | `PARTIAL` | Candidato Angular aislado construido con `npm run build -- --configuration spec005-harness`, artefactos de `2026-12-02 15:58:11` hora local. SHA-256: `index.html` `15D837F6C062425DFA3FBD9EBA969E8A91F118B34CDFFA4510148F0B772EB90E`; `main.js` `0489763D0B9E3F057EC573BC6D46FAFEC42C6AFE46BF424FC07E0C487B94146E`; `styles.css` `C5F62BFA26EE6117CE4A4E58CAF80254A1635491B8A7F5F37AF722C5C93667CB`. URL `http://127.0.0.1:4305/administracion-accesos`; comando `pwsh -NoProfile -File specs/005-explorador-accesos/tests/Start-Spec005AngularHarness.ps1 -Accion Iniciar`. El smoke sintético T005-32/33 permanece PASS. Aún falta administrar un perfil Chromium desechable y persistir capturas por caso. |
| T028 | `PARTIAL` | Retest 1440×900 y viewport estrecho 390×844 documentado en `evidence/retest-20261202-t038-t028-t043-t034.md`. No hay overflow horizontal de página; el diagrama estrecho usa scroll interno. Colores observados coinciden con los tokens anotados. Las fuentes web esperadas no cargaron (`document.fonts.check=false`) y faltan capturas persistidas; no se afirma fidelidad tipográfica completa. |
| T034 | `PARTIAL` | Suite sintética Tester: SPEC005 43 PASS y regresión SPEC004 7 PASS; Angular TestBed/jsdom 3 PASS en evidencia separada. No cubre cada recorrido en candidato Angular integrado con API DEV ni satisface el cotejo visual. |
| T043 | `BLOCKED` | Tests sintéticos cubren Email/Phone, pero no se usó contacto real. Falta usuario/campo de contacto sintético reiniciable en DEV y cuenta QA independiente para Angular autenticado. Development prepara fixture y acceso de prueba; Tester verifica ambos campos y homónimos. |
| SQL `marvirtual_dev` | `BLOCKED` | El forward 11433 escucha. No se obtuvo la contraseña del almacén autorizado; no se ejecutó `sqlcmd` ni se confirmó `DB_NAME()`, `USER_NAME()` o permisos de migración. Sin `sa`, autenticación integrada ni SSMS como sustituto. |

La evidencia consolidada y los responsables por bloqueo están en `evidence/retest-20261202-t038-t028-t043-t034.md`. No se despliega imagen ni se modifica la base en esta ejecución. T038/T028/T034/T043 mantienen sus estados; Swagger no los promueve.

## Retest ejecutable aislado de Angular — T038/T028/T034 — 2026-12-02

Esta adenda reemplaza únicamente las afirmaciones anteriores de que faltaba
perfil temporal y captura por caso; conserva todos los dictámenes previos que no
se volvieron a ejecutar. No se ejecutó Analyze ni se cambió el SDD, el selector
de SPEC o el estado `IN_DEVELOPMENT`.

Development ejecutó el runner y smoke con datos/respuestas sintéticos, Chrome
158.0.8127.38, perfil único bajo `%TEMP%`, servidor loopback y sin Google,
Foundry, Mantarraya DEV, SQL DEV ni la sesión del PO. El runner selecciona
puertos disponibles, automatiza los casos por CDP, escribe `report.json` y una
captura por caso; cierra los procesos y elimina el perfil al terminar. El
comando reproducible es:

```powershell
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1 -Role Development -EvidenceDirectory 'handoffs/005-explorador-accesos/evidence/angular-browser-development-20261202-run1'
```

Build: `npm run build -- --configuration spec005-harness`. URL observada:
`http://127.0.0.1:13014/administracion-accesos` (puerto efímero). Huellas del
candidato: `index.html` `F9040A98B5F5F76DA0286930F9210F47F82F37E3B149842479E82BE5AEF142B8`,
`main.js` `B1C4B112C67BD48526AAD016C8EC4E89B4A865FCCA75572DED1C92710A866EC4`,
`styles.css` `C5F62BFA26EE6117CE4A4E58CAF80254A1635491B8A7F5F37AF722C5C93667CB`.
El reporte y las capturas están en
`handoffs/005-explorador-accesos/evidence/angular-browser-development-20261202-run1/`.

| Caso / comprobación | Resultado Development | Evidencia y límite |
|---|---|---|
| T005-33 «Dame la descripción del ROL User en EL FARO» | PASS aislado | Respuesta sintética limitada a ELFARO y a la descripción del rol; no lista usuarios. `T005-33.png` y `report.json`. |
| T005-32 «Dame la descripción del ROL User» | PASS aislado | Respuesta sintética conserva SPEC005PQA_APP_A; `T005-32.png` y `report.json`. |
| T028 escritorio 1440×900 / estrecho 390×844 | CAPTURADO; criterio visual PARTIAL | Sin overflow horizontal de página. En estrecho, el diagrama es desplazable internamente (317 px visibles, 920 px de contenido). Título `rgb(75,85,99)`, Instrument Sans 12/500; relación `rgb(30,64,175)`, Instrument Sans 12/500; título de entidad `rgb(26,27,34)`, Wix Madefor Display 15/600; detalle `rgb(75,85,99)`, Instrument Sans 12/500. `document.fonts.check` fue `false` para ambas familias; no se declara fidelidad tipográfica PASS. Capturas `T028-desktop.png`, `T028-narrow.png`; JSON registra estilos. |
| T034 Angular TestBed | PASS de cuatro pruebas unitarias | Ejecutado por Development. Salida conservada en `evidence/angular-browser-tester-20261202-run2/angular-unit-development.log`; no equivale al recorrido completo Angular/API DEV. |
| T038 runner/harness | PASS de las capacidades solicitadas | Build aislado, perfil limpio y desechable, URL loopback, respuestas controladas, reset por proceso, hashes, reporte y capturas por caso comprobados. El estado general T038 aún requiere consolidación independiente según el alcance completo de T039/T034; no se modifica el checkbox del SDD en esta ronda. |

La primera invocación independiente del runner había fallado sin ejecutar casos
porque `127.0.0.1:4305` estaba ocupado. Se conserva en
`evidence/angular-browser-tester-20261202-run1/failure.json`; no se detuvo ni
reemplazó el servidor desconocido. Development corrigió el runner para elegir
puerto dinámico, volvió a ejecutar con éxito y mantuvo ese fallo como evidencia
histórica.

## Reconciliación dirigida para cierre — Development — 2026-12-02

Sin Analyze ni ejecución de la suite completa. Se cotejaron las evidencias de
run4, el retest visual de T028 y el requisito de reproducibilidad de T038.

| Caso | Resultado Development | Evidencia / límite |
|---|---|---|
| T038 / T005-32 y T005-33 | `PASS` Development; Tester independiente | Desde copia de fuente sin `node_modules`, `npm ci --no-audit --no-fund` instaló 311 paquetes bloqueados y compiló `spec005-harness`. Development y Tester repitieron el runner con perfiles temporales separados: reportes `evidence/angular-browser-development-20261202-clean1/report.json` y `evidence/angular-browser-tester-20261202-clean1/report.json`; SHA común de `main.js` `ABBFE2A4BA1BEFC49F6FEADC7E51B6B6FF72043592E663BFD02F34CBDB22084C`. Ambos casos T005-32/33 PASS y capturas guardadas. Los primeros intentos DNS/offline se conservan en `evidence/t038-clean-install-20261202/clean-install-result.json`; el primer fallo de puerto 4305 en `evidence/angular-browser-tester-20261202-run1/failure.json`. |
| T028 / T005-22 y T005-31 | `PASS` | Development run8 y Tester independiente run2 documentan valores y capturas. El falso negativo previo se debió a la resolución de red bloqueada y a comprobar el peso por defecto en vez de los pesos del Plan. El retest comprueba Instrument Sans 500/12 px y Wix Madefor Display 600/15 px; ambas familias cargan. No faltan familias en `styles.scss`; no se cambió CSS, familia ni diseño. |
| T034 / SC-013 | `PARTIAL` | El Plan exige Angular→Mantarraya DEV para las doce direcciones y seguimientos. TestBed 4/4 y LocalDB validan capas separadas; no demuestran ese E2E. Development entrega candidato y fixture/reset; el custodio habilita identidad QA sintética por canal autorizado; Tester ejecuta los recorridos. |
| T043 | `BLOCKED` | Suite sintética/API cubre el contrato de Email/Phone; falta fixture de contacto reiniciable y cuenta QA independiente. Development/custodio prepara fixture y acceso QA; Tester valida email, teléfono y homónimos. |
| Preflight SQL | `BLOCKED`, subrequisito de T034 y preparación T043 | SSMS estaba cerrado y `sqlcmd.exe` presente. `Test-NetConnection 127.0.0.1 -Port 11433` devolvió `False`; `Get-Secret` no está disponible en este entorno. No se ejecutó autenticación ni consulta. Responsable: custodio restablece el forward y lector autorizado del secreto; Development confirma DB/usuario y permisos por SQL auth. El Plan/T034 exige preflight antes del E2E DEV; también se requiere para seed/reset SQL de T043. |

No se modificó API/SQL ni el selector de SPEC 006. T034/T043 siguen pendientes;
Development no recomienda `READY_TO_CLOSE`.


## Verificación de Secrets y preflight SQL — 2026-12-02

La credencial existente estaba disponible al proceso PowerShell que ejecuta
`sqlcmd`: vinculación leída desde `.secrets/Credenciales.env` (usuario
`marvirtual_dev`, base `MarVirtualDb_Dev`, destino `127.0.0.1,11433`). La
contraseña se mantuvo en `SQLCMDPASSWORD` solo durante el proceso y se limpió;
no apareció en argumentos, salida ni reporte. Con SSMS cerrado, el túnel fue
alcanzable y la consulta de solo lectura confirmó `DB_NAME()`, login y usuario
de base como `MarVirtualDb_Dev`, `marvirtual_dev`, `marvirtual_dev` (exit 0).
No se aplicó migración ni se evaluaron permisos para migrar.

El 2026-12-02 se compiló y ejecutó el harness `--spec005-local` desde el proyecto
de pruebas de `D:\Proyectos\API_dev`. Resultado de consola: 39 PASS, cero
fallos; incluye las seis relaciones directa/inversa, seguimientos, contexto,
permisos, historial y el contrato sintético de Email/Teléfono. Su fuente es el
controlador/repositorio y SP real contra una base LocalDB efímera, con
clasificador controlado. **No** levanta HTTP, Angular ni JWT middleware y no
reemplaza SC-013/T034 ni T043 integrados. Evidencia y limitaciones:
`evidence/sql-preflight-20261202.md`.

El preflight cambia a PASS. T034 sigue PARTIAL y T043 BLOCKED; no se recomienda
`READY_TO_CLOSE`.

## Cierre formal por excepción PO — 2026-12-02T17:43:20-06:00

Transición autorizada: `IN_DEVELOPMENT` → `CLOSED` por excepción PO
(`PO-005-CLOSE-001`). El PO informó que realizó T034/SC-013 y T043 y ordenó
«ya adelante con el CIERRE». No entregó artefacto de resultados/capturas en el
handoff; por eso se conserva T034 `PARTIAL` y T043 `BLOCKED` en los dictámenes
de Tester. Su declaración queda registrada y no se transforma en `PASS` ni
`QA_PASSED`. El cierre acepta expresamente ese riesgo residual. No se afirma
`READY_TO_CLOSE` ni se eliminan criterios o tareas.

T028 y T038 conservan los resultados `PASS` documentados previamente. El
preflight SQL de conexión conserva `PASS` de la verificación read-only del
2026-12-02. No se repitieron pruebas ni Analyze. El selector permanece en
`specs/006-portapapeles-visual-chat`; producción no se tocó.

Registro append-only: `handoffs/005-explorador-accesos/AUTHORIZATIONS.md`.
