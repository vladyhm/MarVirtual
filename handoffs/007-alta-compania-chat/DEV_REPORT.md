# Reporte Development — SPEC 007, B-007-001

- **SPEC / bloque / Tasks / ejecución:** 007-alta-compania-chat / B-007-001 / T001,T003,T004 / DEV-007-001; actualización estática DEV-007-002 para T004 y DEV-007-003 para T003.
- **Nivel:** L3.
- **Autor/fecha/zona:** Developer, 2026-12-07, America/Mexico_City (UTC−06:00).
- **Autorización:** PO-007-DEV-011 en AUTHORIZATIONS.md; HMS SDD-007-006 y asignación en el chat. Este reporte no modifica SPEC/Plan/Tasks ni reportes Tester.
- **Alcance ejecutado:** preparación de fuentes, canal/cuentas y preflight SQL de lectura. Sin edición de API/Angular, migración, DML, ejecución SP, cuentas/permisos nuevos, servicios, deploy, commit o push.
- **HMS de retorno:** Developer → Coordinator, DEV-007-001; evidencia recuperable abajo. T001 completada; T003 BLOCKED y T004 PARTIAL. No READY_FOR_QA ni dictamen funcional.

## Resultado por tarea

| Tarea | Resultado real | Evidencia |
|---|---|---|
| T001 — fuente/mapeo/baseline | COMPLETADA preparación | [DEV-source-manifest.md](evidence/DEV-source-manifest.md): Traer independiente, tar SHA, cotejo126 archivos, cuatro diferencias conservadas, mapeo tres componentes y baseline006 por SHA/casos |
| T003 — cuentas/fixture | BLOCKED en autenticación/permiso | [DEV-fixture-manifest.md](evidence/DEV-fixture-manifest.md): ambos bloques QA localizados por encabezados exactos; pendiente intento Google/DEV propio de Tester; no login o fixture ejecutado por Developer |
| T004 — SQL | PARTIAL | [DEV-sql-preflight.md](evidence/DEV-sql-preflight.md): preflight salida0, permisos mínimos1,21FK y colisiones0; revisión estática17:03:04 precisa lectores, fixture escritor y configuración encapsulable, sin acreditar aún todos los escritores/indexabilidad |

## Archivos e historial

Primer reporte007: no existía versión anterior al crearlo. Antes de normalizar el nombre público del responsable se conservaron `snapshots/DEV_REPORT-v001.md` y `snapshots/DEV-fixture-manifest-v001.md`; los resultados no cambiaron. Se crearon este reporte y los tres manifiestos de evidencia; además, una carpeta nueva de comparación bajo `../API_dev/comparaciones/spec007-20261207-165339/`, sin sobrescribir fuentes oficiales. Las evidencias previas de planificación permanecen intactas.

Antes de DEV-007-002 se conservaron `snapshots/DEV_REPORT-v002.md` y `snapshots/DEV-sql-preflight-v001.md`. Esta actualización solo añade inventario estático de copia Mac/plataforma/Shared Hineba y documentación SET; no abrió otra conexión SQL ni cambió producto. No se editaron SDD ni fixtures anteriores.

Antes de DEV-007-003 se conservaron `snapshots/DEV_REPORT-v003.md` y `snapshots/DEV-fixture-manifest-v002.md`. Se corrigió el límite del lector inicial de credenciales mediante los encabezados indicados por el PO; ambos bloques existen con los campos requeridos. No se expusieron valores ni se atribuye un cambio al archivo privado. No se ejecutó login ni se preparó/implementó fallback; falta el intento Google normal y el resultado propio de Tester.

Git plataforma: `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol preexistente conservado. API Git: NO_DISPONIBLE. Tar Mac `142AD21BA37ECD853401E4E13C32B73AAE921E72374DF405BD40DC16FA1845EF`;126 archivos cotejados,122 iguales y4 diferencias Auth registradas. Auth/Utilerias/AlphaInventory tienen correspondencia de rutas verificada; no homologación de las cuatro diferencias.

Paquete/imagen de SPEC007: **NO_DESPLEGADO**. Solo se trajo referencia; no se ejecutaron Empacar/Preparar/Enviar. Baseline006 reportado: fix62 y pendientes conservados en el manifiesto; no se re-inspeccionó la imagen ni se heredan sus PASS históricos. Telemetría funcional nueva: NO_DISPONIBLE; no hubo candidato ni ejecución de producto007.

## Handoff de candidato y preflight

- Candidato007 exacto: inexistente todavía; bloque proveedor pendiente de sus gates.
- Canal de cuentas: fuente privada local disponible; bindings A-CHAT/A-SIN-CHAT localizados por encabezados exactos. Faltan autenticación Google normal y acreditación de permisos actuales, no ubicación de los bloques. No se exponen valores ni se usa sesión del PO.
- Datos/reset: manifiesto de preparación escrito; Load/Verify/Reset y fallos reales son tareas posteriores, no ejecutadas.
- Referencias visuales: tarea T002 separada; este reporte no afirma su cumplimiento.
- Smoke de candidata: no realizado; no existe candidata007.
- Bloqueos: autenticación Google normal/permiso efectivo de cuentas QA (T003) y compatibilidad SET/indexabilidad/consumidores (T004). Impiden sus consumidores, sin bloquear otras preparaciones independientes autorizadas.

| Verificación | Resultado | Evidencia y productor |
|---|---|---|
| Build | NA | No se cambió código ni se preparó candidata en estas tareas |
| Unit tests | NA | Preparación de lectura, sin cambio que verificar |
| Integration tests | BLOCKED | Cuentas, proveedor y candidata pendientes; no atribuir preflight a prueba funcional |
| SQL contract | PARTIAL | Metadata real actual; objetos007 inexistentes y SET/indexabilidad por demostrar |
| Smoke test | BLOCKED | No existe candidata007 |
| Regresión HINEBA/Faro | NA en esta ejecución | Baseline006 preservado por SHA/caso; regresión de futura candidata aún pendiente |
| Imagen/paquete DEV007 | BLOCKED | NO_DESPLEGADO; Traer no equivale a Preparar/Enviar |
| Fixture/rollback | BLOCKED | Manifiesto de guardas, sin cuentas/acceso de prueba acreditados ni fixture ejecutable |

No se cerró ningún AC-007 funcional. El tiempo activo por rol no se midió: NO_MEDIBLE. No se detectaron ni corrigieron defectos de implementación007 porque todavía no se implementó en esta ejecución.

DEV-007-002 identifica dos referencias de lectura GeneralCompanies en HinebaCatalogRepository, SqlClient6.1.3 y aperturas sin política SET explícita; RAG invoca SP lectores/historial. Shared Hineba no aporta un escritor SQL localizado. En plataforma hay un escritor de prueba directo en Chat68.SharedDev.sql, conservado sin ejecutar/modificar. El SP007 puede capturar ANSI_NULLS/QUOTED_IDENTIFIER ON al crearse y fijar el resto de opciones runtime antes del DML, con alcance local y prueba pendiente; esto no acredita consumidores externos ni elimina el límite DMV. T004 conserva PARTIAL; no cambia el estado de T001/T003 ni habilita migración.

**Estado propuesto:** preparación B001 con bloqueos acotados; T001 completada, T003 BLOCKED, T004 PARTIAL. Mantener pendientes sus consumidores; Coordinator conserva control de transiciones y asignaciones. No se inicia Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Registrar T001 y continuar preparación independiente | Coordinator | Evidencia completa de fuente/mapeo/baseline; sin homologar | Actualizar su seguimiento y despachar solo trabajo que no dependa del bloqueo |
| Acreditar A-CHAT/A-SIN-CHAT mediante Google normal | Tester | Bloques privados localizados; resultado propio pendiente | Registrar intento en @Browser y autorización DEV sin exponer secretos; no habilitar fallback antes de acreditar bloqueo |
| Completar gate SET/escritores/indexabilidad | Developer | PARTIAL, sin migración permitida con este resultado | Reunir evidencia de consumidores y pruebas representativas aisladas autorizadas |

## T012 — marcos verdes y acción integrada de Compañías

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Responsable:** Developer.
**Resultado:** implementación técnica completada; no es aprobación visual ni QA.

- El marco existente de Compañías se representa como un botón nativo type=button integrado al recuadro, clase entity-icon green, nombre accesible «Dar de alta una compañía» y emisión startCompanyRegistration. No se agregó un botón separado.
- Los cinco marcos Compañías, Aplicaciones, Pantallas, Roles y Usuarios reutilizan el token/clase verde existente. Cada uno muestra ti ti-plus fs-12 lh-1 debajo del icono y dentro del marco; cuatro más son decorativos aria-hidden sin acción. Dispositivos mantiene su tono e icono originales y no tiene plus.
- Se retiró la excepción de tamaño company-icon para que Compañías adopte el marco 32×32 de entity-icon. No se agregó CSS, no se tocaron badges/conectores ni el flujo de insertar referencias.
- Archivos finales:
  - MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html — SHA-256 760806BBEF62CD1FB0970903FE4776AD545DF6ED50E40EF524C8C74EDCD7729E.
  - MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.ts — SHA-256 CCDC5DDEEA463288BFF07FE59CE28CC41BC98F3214FE60129123D11F7D651180.
  - MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.scss — SHA-256 85978ED5DB96A93258B3D092E9FD51B4F295E7BEB4CD1EA185BB4928BE99882D.
- Build Angular ejecutado dos veces después de editar: PASS en 3.878 s y PASS final en 2.663 s. Advertencias observadas en ambas compilaciones: bundle inicial 509.50 kB supera presupuesto 500.00 kB en 9.50 kB; access-admin-page.scss 5.54 kB supera presupuesto de componente de 4.00 kB en 1.54 kB. No se evaluó si las advertencias precedían esta modificación.
- No se ejecutaron pruebas de componente ni QA funcional. La acción aún requiere integración de T013; build no verifica envío/foco/teclado.
- T002 mantiene PARTIAL/BLOCKED: no se pudieron obtener capturas 1440×900/390×844 ni estilos computados/foco/fuente Inter. La evidencia estática se encuentra en evidence/DEV-visual-baseline/T002-visual-baseline.md. No declarar conformidad visual. Tester debe usar @Browser para QA cuando esté disponible.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Integrar el evento startCompanyRegistration | Developer | Pendiente; T013 asignada a otro Developer | Conectar el output con preparación del comando sin envío ni pérdida de borrador |
| Completar pruebas del disparador | Developer | Pendiente; T011 aún no ejecutada | Cubrir comando, borrador, teclado y cero HTTP/escrituras |
| Cotejar visualmente los cinco marcos | Tester | Pendiente de candidata exacta y @Browser; T002 sin captura | Medir tamaños, estados, foco y fuente; no sustituir @Browser por CDP/CLI |


## DEV-007-004 — T011/T013 comando desde Compañías

**Fecha/zona:** 2026-12-07T17:13-06:00, America/Mexico_City. **Responsable:** Developer.
**HMS:** READY_FOR_DEV acotado a T011/T013 dentro de B003; no implica readiness de SQL/API, visual ni QA.

### Implementación técnica

- access-admin-page.ts escucha el output startCompanyRegistration y prepara únicamente el texto exacto «Dar de alta una compañía»; no llama a sendMessage ni agrega solicitud HTTP.
- Con campo vacío inserta el comando y devuelve foco al input. Si ya está el comando, no lo duplica. Con cualquier borrador distinto conserva el texto y muestra la advertencia funcional exacta; editar el campo limpia esa advertencia.
- La página conserva la separación de insertSelection y el estado de referencias existentes. Cambió el encabezado del chat a «Consultas y alta de compañías · Sin cambios automáticos»; el detail de Compañías ahora dice «Alta desde el chat» (literal coordinado con el dueño de T012).
- La prueba utiliza el botón integrado accesible que T012 añadió. Los otros iconos se mantienen sin botón ni acción en el componente; el disparador es type=button.

### Verificación propia

Comando ejecutado desde MarVirtualWeb el 2026-12-07T17:16:09-06:00: npm test -- --watch=false. PASS: 1 archivo de pruebas, 24/24 tests; Angular generó el bundle de pruebas y Vitest 4.1.12 completó en 3.19 s después de incorporar la microcopia Q-004. Incluye T011: texto exacto, foco, sin sendMessage/openConversation ni incremento de historial por activación, repetición sin duplicado, borrador intacto/aviso y limpieza al editar, selección preservada y un solo botón de acción entre entidades. T013 también coteja las dos microcopias exactas. No se añadieron dependencias.

Componente compartido final entity-relationships.component.ts — SHA-256 795AE2D7AA913FF133A276DE8AA5EDEC5D5B515097EA05ED7584D8B28D6D7ADF. T012 conserva como historia su hash anterior; este es el valor final tras la microcopia Q-004 coordinada.

Archivos editados y SHA-256:

- MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts — F7B85B377BE28DA62D83263E5F865A904962ADE1A4C434A491289A249A8A50B2
- MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html — 5A421425E283E33295C95B2A999F9A03D703D0CF42308EFE3C465423CBA692B9
- MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts — 371179E02A2CE146331F08225FC34953306762CB0E403AAB4B603340EF9DD072

### Limitaciones

- T011 queda PARTIAL respecto a activación real con Enter/Espacio: el entorno Vitest/JSDOM no genera la activación nativa del botón por teclado. El control sí se expone como botón nativo type=button con nombre accesible exacto y click probado. Tester verificará Enter/Espacio en @Browser.
- Las llamadas del servicio se verificaron con dobles unitarios; no se inició candidata/API y no se midieron solicitudes de red reales.
- No se cotejó geometría, color computado, foco visual ni Inter en navegador; T002/T014 permanecen PARTIAL/BLOCKED. No es prueba Tester ni PASS visual.
- Sin cambios de SQL, API, datos, identidad, permisos, despliegue, commit o push. No se alteró el flujo normal de insertar referencias.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar T011/T013 y conservar el bloqueo de teclado real | Coordinator | Unit suite PASS; interacción Enter/Espacio queda por Browser QA | Reconciliar evidencia en HMS; no marcar T011 completo hasta cubrir la condición pendiente |
| Homologación del componente | Developer auxiliar | T012 completada; clase/output y literal Q-004 coordinados | Mantener el SHA final del componente y dejar comparación visual pendiente de T002/Tester |
| Teclado, visual y recorrido WEB | Tester | @Browser y candidata no disponibles; QA no iniciado | Cuando haya candidata y @Browser, probar Enter/Espacio, borrador, foco visual y flujo en las dos resoluciones |
| Integración API/guardado | Developer principal | Bloqueada por T003/T004 y dependencias B002/B004 | No iniciar auth/persistencia hasta liberar los gates del bloque correspondiente |


## T012 — microcopia coordinada Q-004

Coordinator indicó que la entidad Compañías muestre «Alta desde el chat», texto
aprobado en Q-004. Se cambió únicamente el literal COMPANY.detail en
MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.ts.
SHA-256 final: 795AE2D7AA913FF133A276DE8AA5EDEC5D5B515097EA05ED7584D8B28D6D7ADF.
Build posterior: PASS en 2.669 s; se repitieron las mismas advertencias de
presupuesto indicadas arriba. No se tocaron los archivos del integrador T013.
La verificación visual/foco T002 permanece PARTIAL/BLOCKED; esto no es QA.


## DEV-007-005 — T005 scaffold aislado y diagnóstico de SQL1934

- **Responsable:** Developer, segmento T005 de B-007-002 expresamente asignado por Coordinator, en paralelo a los bloqueos T003/T004.
- **Fecha/zona:** 2026-12-07, America/Mexico_City (UTC−06:00). Sondas r1 17:13:41–17:13:43; r2 17:16:06–17:16:07. No es una medición del esfuerzo activo del rol.
- **Historial:** antes de añadir esta sección se conservó `snapshots/DEV_REPORT-v008.md`, SHA `EAFE571F548247A61132EF33DA8838ED4872E46B49C9568E41B197A9748C320C`; las secciones T011/T012/T013 de los otros Developers permanecen intactas.
- **Resultado T005:** **PARTIAL**, con scaffold/sondas de preparación ejecutados y siete escenarios finales BLOCKED por T006/T008/T023/fixture. No se cierra un AC funcional ni se declara PASS de SQL final.

### Fuente y ejecución reales

Se añadió únicamente `../API_dev/Mantarraya.Auth.Api.Tests/Spec007CompanyRegistrationTests.cs`, SHA `86465118DF075D3F4473D0BE06945A0D3502C167074700A6DF7713324F77F712`. Build del proyecto de pruebas y launcher auxiliar: PASS, cero errores. Fuente v001 del primer fallo conservada en `snapshots/Spec007CompanyRegistrationTests-v001.cs`.

No se modificaron `Program.cs` (SHA `DD35002015CF4FECFC3745E2085C65F2C4875B497B0CA7A792276EAA6A0154B9`) ni el csproj de pruebas (SHA `36F0F2099906100387BC8ED1D7816645E4B3A1A401B28474F7EACB109DD98B87`). No se integró producto/API, identidad real o SQL DEV. El launcher `.scratch/spec007-t005-20261207-171329/` invoca solo la clase nueva por referencia al proyecto existente, sin paquetes nuevos ni ejecución del Program general. Comparación de las123 fuentes API/Utilerias/Shared protegidas de T001: cero cambios; se mantienen las cuatro diferencias Windows/Mac ya documentadas.

Evidencia detallada y comandos: [DEV-T005-localdb-preparation.md](evidence/DEV-T005-localdb-preparation.md), SHA `7940DCAF9D505FB1B74A716193B29974390C98937B38076FEDC68F83B9928B22`.

| Ejecución | Resultado real | Evidencia |
|---|---|---|
| r1 | 9 sondas PASS, **1 FAIL SQL1934**, 7 finales BLOCKED; salida1; limpieza propia PASS | [JSON r1](evidence/DEV-T005-localdb-20261207-171329.json), SHA `62375CF8A2CEC6207CE6F9EB838EC51A334055A6D7E752D96BB00A854B7DC226` |
| r2 | 10 sondas de preparación PASS, 7 finales BLOCKED; estado PARTIAL/exit2; limpieza propia PASS | [JSON r2](evidence/DEV-T005-localdb-20261207-r2.json), SHA `AABDC9B8CE28BD5148A426873DC9F061652DF28D9033DFB91ED4CAFA6CCB983F` |

Las sondas prueban el núcleo físico real de GeneralCompanies, expresiones/índices sonda canónicos, determinismo/precisión/indexabilidad/PERSISTED, colisiones Code/Name CI_AS contra inactivos, acentos, rollback de una escritura realmente ejecutada y guardas de limpieza. No son la migración T006 ni prueban estados/vistas/revisión, compañía+COMMITTED atómicos, autenticación, concurrencia del proveedor final o las21 FK reales. Sus escenarios se conservan como catálogo pendiente, sin una máquina de estados fake que fabrique PASS.

### Incompatibilidad material conservada y corrección aislada

El primer ensayo de suficiencia de SET internos **falló**. R2 precisó el error: RPC `security.T005_ProbeInsertCompany` → INSERT de `security.GeneralCompanies`, línea6, con módulo capturado ANSI_NULLS/QUOTED_IDENTIFIER ON y SET internos previos al DML. Un llamador con **NUMERIC_ROUNDABORT ON** produjo SQL1934 por esa opción; **ANSI_WARNINGS OFF** también produjo1934. La combinación incompatible reportó ANSI_WARNINGS/CONCAT_NULL_YIELDS_NULL/NUMERIC_ROUNDABORT. Se acreditaron cero filas en las acciones rechazadas; el JSON conserva opciones antes/dentro/después, número/objeto/línea sin valores sensibles.

La corrección demostrada en la base propia consiste en **inicializar las siete opciones requeridas en la conexión antes del RPC**, además de conservar las opciones capturadas del SP. Ese control escribió correctamente. ARITHABORT OFF y QUOTED_IDENTIFIER OFF aislados sí fueron admitidos por el SP sonda y se restauraron en el llamador; no se extrapola a otras combinaciones. DML directo incompatible fue rechazado, y tras inicializar la conexión su reintento dejó exactamente una fila. No se corrigió el error cambiando un cliente externo o suponiendo que los SET internos siempre bastan.

[DEV-sql-preflight.md](evidence/DEV-sql-preflight.md) incorpora esta precisión y mantiene **T004 PARTIAL**, con snapshot previo `snapshots/DEV-sql-preflight-v002.md`. La ruta final T006/T007 y otros escritores aún deben acreditar compatibilidad; no se libera T010.

### Aislamiento y salida del tramo

Solo se usó `(localdb)\MSSQLLocalDB`, versión `17.0.1155.3`, con bases GUID propias y marcador de RunId. Ambas se verificaron y eliminaron sin prefijos amplios ni ROLLBACK IMMEDIATE. Consulta independiente posterior sobre LocalDB master: IsLocalDB=1, cero bases restantes para los dos nombres exactos. El runner no lee SECRET/configuración de API ni conecta a DEV; el destino DEV usado como ejemplo negativo se rechazó en memoria antes de abrirlo.

**Estado:** T005 PARTIAL; los FAIL previos se conservan, los escenarios finales siguen BLOCKED y no hay QA ni candidata007. Esta sección no cambia el estado de los trabajos UI de otros Developers ni acredita T003.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Registrar T005 PARTIAL y el fallo material de r1 | Coordinator | Scaffold y sondas reales disponibles; SQL final inexistente | Conservar fuente/JSON/historial y no aceptar casos finales por las sondas |
| Verificar el escritor final antes de migrar | Developer | T004 PARTIAL; ruta inicializada solo demostrada en sonda LocalDB | Probar T006/T007 reales con inicialización antes del RPC y acreditar los otros escritores relevantes |
| Integrar la entrada y escenarios completos | Developer | Program.cs preservado; T008 no ejecutada | Registrar el ejecutor solo al asignar T008 y ejecutar los siete escenarios pendientes con fixture final |

## DEV-007-006 — T014 runner UI aislado preparado

**Responsable:** Developer. **Fecha/zona:** 2026-12-07, America/Mexico_City (UTC−06:00); check final17:37:56−06:00. **Resultado:** T014 PARTIAL, sin ejecución de navegador. Se atendió el encargo limitado de Coordinator dentro de B-007-003. Antes de este append se conservó `snapshots/DEV_REPORT-v009.md`, SHA `A4951F6A904C3C48103D71448E37FF61A04D9D1E1B00D5ADF34F7ECB912F5F62`; las secciones ajenas permanecen intactas.

Se añadió únicamente el runner `MarVirtualWeb/scripts/spec007-company-registration.mjs`, SHA `C8316E177C28E967D40E37B4BF6CC75FB9D9970F17ECFE869D38937820306EA8`. Prepara AC01/03/04 y AC05-UI en iframe1440×900 y390×844, con proveedores sintéticos del harness006 existente, contadores y observaciones computed/DOM. No se modificaron harness006, runner006 ni angular.json; sus hashes antes/después se conservan en la evidencia. No se repitió la suite006 ni se declara una regresión PASS por conservar fuentes.

Sintaxis Node y build final del harness: PASS, este último en1.963s. La autocomprobación HTTP del servidor estático propio dio runner200/harness200/ruta de negocio bloqueada403 y CSP self-only; el helper se detuvo. `--prepare` generó manifiesto PARTIAL sin navegador. No hubo API, SQL, cuentas, SECRET, perfil personal, paquetes nuevos o cambios de producto.

El runner no abre navegador y no certifica el canal @Browser. Las fuentes externas están bloqueadas: computed Inter no demuestra fuente renderizada. Se preparan controles nativos con `isTrusted` y observación de foco, sin aceptar teclado programático como Enter/Espacio real. No se ejecutó ningún caso en navegador ni se obtuvieron capturas: **T002 visual, T014 y los AC de UI no son PASS**, AC05-API no fue probado y no existe dictamen QA de Tester.

Evidencia, comandos, hashes finales e historial: [T014-runner-preparation.md](evidence/DEV-ui/T014-runner-preparation.md). Los JSON finales están en `evidence/DEV-ui/T014-preparation-20261207-r4/` y `evidence/DEV-ui/T014-server-check-20261207-r4/`. Se conservan intentos anteriores y la fuente v001. El lector HTTP inicial interpretó mal la colección CSP; r2 corrigió la lectura y documenta el falso negativo, sin ocultar r1. La revisión automática rechazó eliminar dos builds generados («blocked by policy»); se conservaron, sin reintento, y los builds finales usan `.angular` ignorada.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Registrar T014 preparada | Coordinator | PARTIAL; sintaxis/build/HTTP acreditados | Mantener pendientes ejecución UI y aceptación visual |
| Observar ambos tamaños y teclado real | Developer | @Browser aislado y baselineT002 pendientes | Ejecutar runner nuevo y publicar render/computed/foco/capturas sin cuentas |
| Ejecutar QA T033 | Tester | Requiere candidata y gates aplicables | Emitir evidencia y dictamen propios, sin convertir preparación DEV en QA |

## DEV-007-007 — T004 lectura de escritores e inicialización previa al RPC

**Responsable:** Developer. **Fecha/zona:** 2026-12-07T17:47:23-06:00, America/Mexico_City. **Asignación:** continuación T004 según SDD-007-018. **Resultado:** PARTIAL. Se conservó `snapshots/DEV_REPORT-v010.md`, SHA `72560C055012969083600821145812E64D7BF5A3BC3D44ED0D4E92D9CB227D95`, y `snapshots/DEV-sql-preflight-v003.md` antes de sus append; secciones ajenas intactas.

Solo búsquedas/lecturas de fuentes y evidencia previa, hashes y documentación oficial. Cero conexiones SQL, DDL/DML/SP, SECRET, cambios API/SQL o ejecución de sondas. No se repitió T014. Candidata007 **NO_DISPONIBLE**; T006 final no existe y T007 no se implementó.

El inventario se amplió a scripts locales DataBase/RAG-MarVirtual:17 archivos/33 líneas referencian GeneralCompanies. Tres escritores históricos adicionales al fixture006 carecen de SET explícitos completos: `900_SPEC005_IntegrationHarness.sql:24` INSERT, `902_SPEC005_PresentationSeed.sql:17` INSERT y `902_SPEC005_PresentationReset.sql:25` DELETE. No se ejecutaron ni modificaron y no se presumen activos. RAG/Hineba conservan SHA de entrada; RAG no inicializa explícitamente SET y sus métodos abren conexiones distintas. No se acredita SQL dinámico o sistemas externos por este inventario textual.

La [evidencia T004 ampliada](evidence/DEV-sql-preflight.md) concreta la ruta recomendada: `OpenAsync` → siete SET y verificación `SESSIONPROPERTY` → cerrar reader → RPC tipado en la misma conexión; repetir en cada apertura/reconexión, abortar antes del RPC ante fallo/NULL/discrepancia y preservar idempotencia en reintentos. Los flags capturados del SP y sus SET internos siguen siendo necesarios, sin sustituir esa inicialización. No se modificó el proveedor. La ruta se sustenta en T005 r2 `CALLER_INITIALIZED`, no en una ejecución nueva; el SQL1934 anterior permanece FAIL histórico. La indexabilidad/PERSISTED acreditada corresponde a columnas sonda LocalDB; T006/T007 finales y consumidores relevantes siguen pendientes.

Inventario y hashes de insumos: [DEV-T004-set-route-20261207.json](evidence/DEV-T004-set-route-20261207.json), SHA `C36A1852758D9DBCE50DD6E5830F84DF155EA0CAD9F8DD4945CCC805685F78BD`. No hay paquete007 ni SHA de candidata de producto; el JSON identifica únicamente la base analítica. Los permisos DMV0 y flags observados del preflight anterior no se revalidaron ni ampliaron; se mantiene la alternativa de evidencia propia de cada responsable sin elevación. API Git continúa NO_DISPONIBLE/salida128, plataforma main/HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, trabajo preexistente conservado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Registrar precisión T004 | Coordinator | PARTIAL; alcance de análisis completado, migración no habilitada | Conservar ruta previa al RPC y escritores adicionales como condiciones de salida |
| Verificar implementación final | Developer | T006/T007 y sus pruebas finales pendientes de liberación/asignación | Implementar y probar inicialización por conexión contra objetos finales en entorno autorizado |
| Acreditar otros escritores | Coordinator | Invocadores de fixtures y externos no verificados | Recabar inventario/acuse y opciones de sus responsables, sin elevación ni correcciones ajenas |

## DEV-007-008 — T040 preflight de acceso autenticado DEV-QA

**Responsable:** Developer. **Fecha/zona:** 2026-12-07, America/Mexico_City. **Origen:** asignación T040 en este hilo bajo PO-007-DEV-013. **Resultado:** BLOCKED antes de implementar autenticación o abrir Tester. Se conservó `snapshots/DEV_REPORT-v011.md`, SHA `27C97A4755F9332B85DBEB7170BDC5C803D85CFE77E6CA7084B018078C110293`, antes de este append.

Se ejecutó el preflight prescrito `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Traer`. El archivo nuevo `.scratch/mantarraya-devqa-preflight-20261207.tar.gz` tiene SHA-256 `B73A13CCEAEA0BC7CECF32380A681232119B803FB2079F53DA90C0E9F8F2C3B5`; extracción en directorio nuevo `.scratch/mantarraya-devqa-preflight/`, sin sobrescribir API_dev ni fuentes oficiales. El `Program.cs` activo descargado y el de `D:/Proyectos/API_dev/Mantarraya.Auth.Api` son idénticos por hash `$api`. API_dev no tiene repositorio Git verificable; estado `NO_DISPONIBLE`.

La ruta de autenticación actual es `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Program.cs`: JWT bearer global y `Jwt:Key` obligatoria. CHAT está en `Controllers/Rag/RagMarVirtualController.cs`, con `[Authorize(Policy = RagMarVirtualAccessPolicy.Name)` y comprobación `AssertFaroAdminAsync`; deniega no autorizado con SQL 51601/HTTP 403. `rg` no encontró endpoint/handler DevQA preexistente. Omitir esa política para emitir identidad de prueba sería un bypass, así que no agregué endpoint, código de auth, rol, permiso ni configuración.

En el entorno Developer no están disponibles `Get-Secret`, `Get-SecretInfo` ni `Get-SecretVault`, y las herramientas actuales no exponen un lector alterno autorizado de SECRET. No leí ni copié credenciales. La ruta de runtime aislado, una clave JWT protegida para DEV-QA y fixture/base sintética compatible con el principal existente no están demostradas. No accedí a `MarVirtualDb_Dev`, SQL, red de producto ni navegador. No se ejecutaron builds o despliegues; no hay URL DEV-QA que pueda entregarse a Tester con seguridad.

La evidencia saneada está en [DEV-T040-preflight-20261207.json](evidence/DEV-T040-preflight-20261207.json), SHA `3802E746932F7FA1C86CD96B82E0E81FB26E8D94D4031305D06E43DA89339A11`. **Acción requerida:** PO/custodio habilita lector autorizado de SECRET a Developer sin mostrar los valores y provisiona/autoriza runtime local privado más fixture sintético que asocie A-CHAT/A-SIN-CHAT a identidades ya evaluables por la política CHAT vigente. Con esos guardas, Developer continúa T040; T003 Google permanece por separado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Proveer lector y mapa de principal QA sin revelar valores | PO / custodio SECRET | BLOCKED; no hay lector aprobado disponible para Developer | Habilitar acceso de lectura autorizado a las dos entradas sintéticas y acreditar cómo se resuelven a identidad/claims existentes, sin publicar secretos |
| Autorizar runtime DEV-QA y fixture privado sintético | PO / responsable de DEV | BLOCKED; API requiere JWT y política CHAT; no hay URL/fixture aislados demostrados | Proveer configuración de entorno local privada y fixture sintético compatible; excluir `MarVirtualDb_Dev` |
| Implementar y validar T040 | Developer | A la espera de los dos prerrequisitos anteriores | Crear handler/endpoint solo DevQA, default-off, allowlist exacta, autorización server-side normal y excluirlo del Release; validar sesiones y apagado final |
| QA funcional de T040 | Tester | No iniciado; todavía no existe URL DEV-QA | Tras entrega saneada de Developer, probar por separado A-CHAT positivo y A-SIN-CHAT autenticado/denegado, sin escrituras |


## DEV-007-009 — T040 inspección de build y autorización

**Responsable:** Developer. **Fecha/zona:** 2026-12-07, America/Mexico_City. **Resultado:** análisis estático PARTIAL; T040 permanece BLOCKED. Se preservó `snapshots/DEV_REPORT-v012.md`, SHA `97A2E1FDE490B571E7D76845267898EC746653FA9A5AD65B4379A7727F674072`.

`Mantarraya.Auth.Api.csproj` fija net8.0, no define grupos por `Configuration`, `DefineConstants` ni reglas de exclusión de publish. No se encontró Dockerfile/compose/manifest de pipeline de publicación en el árbol `D:/Proyectos/API_dev`. Por tanto, agregar un controlador normal lo incluiría tanto en Debug como Release. La implementación autorizada requiere una selección compilada explícitamente solo para `DevQA` y comprobar su ausencia en el ensamblado/publicación `Release`; un flag de ejecución o esconder la opción de UI no basta. No se añadió código ni build config.

Recorrido verificado: `Program.cs` valida JWT issuer, audience, firma y lifetime; requiere `Jwt:Key`. `AuthController.GenerateJwtToken` emite `sub`, `unique_name`, `email`, `applicationId`, `applicationCode` y roles que recibe de la identidad autenticada actual. `RagMarVirtualController` declara `[Authorize(Policy = RagMarVirtualAccessPolicy.Name)]`; la policy exige identidad autenticada, no `GUEST`, exactamente un `applicationId` igual al ELFARO vigente, exactamente un `applicationCode=ELFARO` y rol `FARO_ADMIN`. El controlador deriva `sub`/`applicationId` y `RagMarVirtualRepository.AssertFaroAdminAsync` ejecuta `MARVIRTUAL.Chat_AssertFaroAdmin`. El SQL 51601 vuelve HTTP 403 en el camino de Chat. No se debe emitir sesión de prueba con claims inventados ni desactivar policy/SP.

Existe un test estático `RagMarVirtualAuthorizationTests` que crea `ClaimsPrincipal` sintéticos para permitir y denegar variantes; puede probarse sin credenciales ni DB, pero no acredita autenticación JWT, correspondencia de A-CHAT/A-SIN-CHAT, HTTP real, SP, ni ausencia de escrituras. Por eso es útil como test unitario complementario, no desbloquea la prueba de identidades. La provisión de runtime DEV-QA y fixture privado con datos sintéticos pertenece al PO/custodio de DEV conforme a la autorización del bloque; Developer puede implementar después de disponer del acceso/fixture, pero no debe inventar cómo resuelven las entradas SECRET a sus principals existentes.

[DEV-T040-build-auth-20261207.json](evidence/DEV-T040-build-auth-20261207.json), SHA `828A766736C4E050B06DB4CA0032C8C2E9F9AD01B588E809B29FF1C5691FD86C`, contiene SHA-256 de las ocho fuentes de API/test consultadas. El preflight previo sigue en [DEV-T040-preflight-20261207.json](evidence/DEV-T040-preflight-20261207.json). No hubo conexión a SQL, login, lectura de SECRET, build/publish, URL de DEV-QA, cambio de código, despliegue, commit o push.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar lector SECRET seguro y fixture/runtime sintético privado | PO / custodio SECRET y responsable DEV | BLOCKED; sin lector, sin mapeo probado a claims existentes y sin runtime/base aislados | Habilitar reader autorizado sin exponer valores; provisionar URL loopback/red privada y fixture sintético que aplique la policy CHAT normal; nunca usar MarVirtualDb_Dev |
| Implementar guardas T040 | Developer | Espera los prerequisitos anteriores | Compilar endpoint solo para `DevQA`, dejarlo apagado por default, allowlist exacta y autenticar con claims/handler que respete policy/SP; demostrar ausencia en Release |
| Verificación independiente de T040 | Tester | No iniciado; no hay endpoint/URL de QA | Con acceso saneado, probar A-CHAT permitida y A-SIN-CHAT autenticada pero denegada, cero cambios; verificar apagado final |
| Validar login Google T003 | Tester / Coordinator según tabla vigente | Pendiente separado y no afectado | Mantener comprobación normal de Google separada de este mecanismo sintético |


## DEV-007-010 — T040 harness sintético y límites del SP actual

**Responsable:** Developer. **Fecha/zona:** 2026-12-07, America/Mexico_City. **Resultado:** prueba unitaria aislada PASS; ejecución local integral del SP BLOCKED. Se conservó `snapshots/DEV_REPORT-v013.md`, SHA `6D62EA8388E18017A9958FA6023E770061EEA5171DDE6C618F8CCCAE5F04CEC7`.

Ejecuté exclusivamente: `dotnet run --no-restore --project D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --filter "SPEC004 RAG-MarVirtual"`. Resultado: **2/2 PASS**, permite el principal sintético ELFARO/FARO_ADMIN y deniega principal no autenticado, otra app, sin FARO_ADMIN, GUEST o claims ambiguos. Esta suite ejercita `RagMarVirtualAccessPolicy.Allows` con `ClaimsPrincipal` en memoria; no emite token ni llama HTTP, DB o la identidad QA. Salida del comando 0; no ejecuté el resto del runner.

La factibilidad para ejecutar el SP real en almacén completamente sintético no pasa el guard actual: `DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql` aborta con error 51600 salvo `DB_NAME() = N'MarVirtualDb_Dev'`. Ese nombre y base están fuera de autorización. La prueba T005 (`Spec007CompanyRegistrationTests`) usa LocalDB y bases temporales GUID, pero prueba sondas genéricas; su comentario y límites excluyen el SP final y autorización de chat. Cambiar la guard o ejecutar una copia lógica renombrada ya no probaría el SP vigente; no lo hice. `LocalDB` existe, pero ninguna instancia/base se abrió en esta asignación.

Respecto de SECRET, Coordinator confirmó que en `LAPTOP-IB8A5DHH` faltan los cmdlets `Get-Secret`, `Get-SecretInfo`, `Get-SecretVault`, los módulos `Microsoft.PowerShell.SecretManagement`/`SecretStore` y cualquier herramienta equivalente en `ALL_TOOLS`. No está documentado aquí el producto/canal que almacena las entradas SECRET, por eso no adivino el lector ni instalo uno. No se leyó ningún valor. **Requisito exacto:** `PO (Vladimir)` debe habilitar o identificar el lector autorizado en el entorno que contiene las entradas QA, y autorizar una estrategia de fixture local aislado que no toque `MarVirtualDb_Dev`; antes de leer un secreto, Developer solicitará a Coordinator el mecanismo/acuse indicado por PO.

El endpoint DevQA aún no existe: bind privado, default-off y exclusión Release no son verificables hasta implementar endpoint. Escaneo de fuente no detecta handler DevQA actual. No inicié servicio, no conecté SQL, no usé MarVirtualDb_Dev, no cambié código ni policy. La evidencia y SHA de fuentes están en [DEV-T040-synthetic-harness-20261207.json](evidence/DEV-T040-synthetic-harness-20261207.json), SHA `FD2D6B8499D697A6C1ECEB3AB704D135216E8E4A513067E4FFDFAB0FEC972444`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Identificar lector autorizado de SECRET y preparar identidad/fixture de prueba | PO (Vladimir) | BLOCKED; no se identifica el producto/lector, y el SP real rechaza una base local cuyo nombre no sea MarVirtualDb_Dev | Habilitar lector en el entorno que contiene las entradas aprobadas y autorizar un fixture aislado conforme a la política CHAT; no enviar valores por chat ni cambiar permisos |
| Implementar entorno/endpoints DEV-QA | Developer | Espera mecanismo autorizado y fixture seguro; hoy no hay endpoint, bind o default-off que probar | Proponer build-time DevQA excluido de Release y runtime loopback/default-off solo después de recibir mecanismo/acuse de Coordinator |
| Ejecutar QA de T040 | Tester | No hay endpoint/URL ni identidades autenticables verificadas | Tras desbloqueo, validar A-CHAT y A-SIN-CHAT con autorización normal, sin escrituras para la negativa, comprobar producción y apagado final |
| Validar login Google T003 | Tester / Coordinator | Sigue separado de T040 y pendiente | Mantener el flujo Google normal independiente; no atribuir PASS por el harness sintético |


## Aclaración de bloqueos y HMS vigente T040 — 2026-12-07

Se explicita que T040 tiene **avance parcial de investigación**, pero **BLOCKED para implementación y verificación integral**. El resultado 2/2 es exclusivamente una unidad de `RagMarVirtualAccessPolicy` con claims sintéticos en memoria; no comprueba login/token, cuentas A-CHAT/A-SIN-CHAT, endpoint, API real, SP, ni autorización end-to-end. Se conservan los resultados y límites en DEV-007-009/010.

El artefacto SQL vigente contiene una condición exacta `IF DB_NAME() <> N'MarVirtualDb_Dev' THROW 51600`. La orden de esta tarea prohíbe usar `MarVirtualDb_Dev`; por ello no existe una base cuyo nombre permitido permita ejecutar el SP inalterado. No se cambia el SP ni la policy. Se requiere decisión del PO sobre una forma aceptable de acreditar el SP sin esa base; si no existe vía compatible, registrar la verificación SQL como bloqueada y no presentarla como PASS.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Proveer lector de SECRET en laptop de desarrollo | PO (Vladimir) | BLOCKED; en `LAPTOP-IB8A5DHH` no están `Get-Secret`/`Get-SecretInfo`/`Get-SecretVault`, módulos SecretManagement/SecretStore, ni lector en `ALL_TOOLS`; el producto/canal de SECRET no está identificado en este chat | El PO/custodio indica el nombre exacto del producto/canal y habilita en `LAPTOP-IB8A5DHH` un lector aprobado con permiso **read-only limitado exclusivamente** a las dos entradas autorizadas A-CHAT y A-SIN-CHAT. No enviar valores al chat. Antes de leer, Developer pide a Coordinator el mecanismo y acuse autorizado. |
| Determinar evidencia para el SP inalterado | PO (Vladimir) | BLOCKED; `DB_NAME()` exige `MarVirtualDb_Dev` (error 51600), prohibida en esta tarea | Decidir una estrategia de validación aceptable que mantenga el SP y la policy intactos y no use `MarVirtualDb_Dev`; si no la hay, aceptar el bloqueo explícito del criterio SQL sin convertir la prueba estática en PASS. |
| Implementar el login DevQA y probar el recorrido | Developer | BLOCKED por reader y ruta de validación/fixture; no existe runtime ni URL | Tras las dos decisiones anteriores, proponer compilación DevQA excluida de Release, bind privado y apagado por defecto; conservar autorización normal y ejecutar verificaciones permitidas. |
| Dictamen de QA funcional | Tester | NO_INICIADO; 2/2 unit tests no son QA ni auth end-to-end | Esperar endpoint DEV-QA y URL; validar cuentas y negativa sin filas, aparte del login Google T003. |


## DEV-007-011 — Revalidación lector y estado separado de identidades QA

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Resultado:** T040 continúa PARTIAL/BLOCKED; no se usó una cuenta ni se inició sesión. Se conservó `snapshots/DEV_REPORT-v015.md`, SHA `EB4FC55BCC84220F0938C25190A546F8EB199F63B4403F02112220009DA4C6D0`.

En el runtime Developer `LAPTOP-IB8A5DHH` confirmé de nuevo que `Get-Secret`, `Get-SecretInfo`, `Get-SecretVault` no están disponibles y que no están instalados `Microsoft.PowerShell.SecretManagement`/`Microsoft.PowerShell.SecretStore`. `ALL_TOOLS` no ofrece un lector autorizado. No está identificado en este chat el producto/canal que materializa SECRET; no instalaré módulos ni adivinaré su ubicación.

| Alias / entrada exacta | Lector autorizado disponible | Autenticación | Acceso efectivo a CHAT |
|---|---|---|---|
| A-CHAT / `# Usuario ADMIN portal FARO (QA)` | No | No intentada | No comprobado |
| A-SIN-CHAT / `# Usuario SIN ACCEOS portal FARO (QA)` | No | No intentada | No comprobado |

**Acción manual exacta:** `PO (Vladimir)` o custodio identifica el producto/canal SECRET y habilita en `LAPTOP-IB8A5DHH` un lector aprobado limitado a **read-only de esas dos entradas solamente**. No se deben compartir valores por chat. Antes de consultar, Development solicitará al Coordinator el mecanismo/acuse autorizado. Se reutilizan esas dos entradas únicamente; no se crean cuentas ni se usan cuentas personales.

El filtro unitario 2/2 anterior sigue siendo solo validación estática de `RagMarVirtualAccessPolicy` con `ClaimsPrincipal` sintéticos; no se presenta como autenticación, acceso real o QA del alta. `Chat_AssertFaroAdmin` conserva su guard de DB_NAME y no se ejecuta mientras la base permitida esté prohibida. No se modificó SQL/policy/código, no se accedió a DB, no se inició servicio, ni se generó URL DEV-QA.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Identificar producto SECRET y habilitar lector aprobado | PO (Vladimir) | BLOCKED en `LAPTOP-IB8A5DHH`; cmdlets/módulos ausentes; producto/canal no identificado | Habilitar el mecanismo oficial con read-only limitado a las entradas A-CHAT y A-SIN-CHAT; luego proporcionar a Coordinator el acuse/mecanismo, nunca los valores |
| Resolver estrategia de prueba del SP intacto | PO (Vladimir) | BLOCKED; guard `DB_NAME()` requiere `MarVirtualDb_Dev`, expresamente prohibida | Decidir evidencia aceptable sin cambiar SP/policy y sin usar esa DB; si no hay ruta, dejar la comprobación del SP bloqueada |
| Implementar/ejecutar T040 | Developer | PARTIAL investigación, BLOCKED implementación/integración | Esperar el lector y la decisión de fixture; mantener autenticación normal/autorización CHAT, default-off, bind local y exclusión Release |
| Validar las dos identidades | Tester | No iniciado; autenticación no intentada para ambas; acceso CHAT no comprobado | Tras mecanismo autorizado y endpoint verificable, probar por separado y no crear filas para la identidad denegada |


## DEV-007-012 — T040 parada por escrituras del pipeline de login

**Responsable:** Developer. **Fecha/zona:** 2026-12-07, America/Mexico_City. **Origen:** aclaración PO-007-DEV-015/016 y asignación actual de Coordinator. **Resultado:** T040 PARTIAL/BLOCKED; investigación de efectos secundarios completa para la ruta visible y parada antes de credenciales. Se conservó `snapshots/DEV_REPORT-v016.md`, SHA `9326E39122B97DA4A6020341EF016EE40D1A7CFDE46C216832D982DA48628F1B`.

Antes de leer `.secrets/Credenciales.env`, inspeccioné el pipeline. No leí el archivo aunque su ruta existe. El endpoint Google actual `AuthController.LoginWithGoogle` obtiene la sesión/roles vía `_repo.CompleteGoogleLoginAsync`, emite access token y refresh token, luego llama `_repo.SaveRefreshTokenAsync` y `_repo.LogLoginAsync`. Verifiqué los procedimientos actuales: `security.Auth_SaveRefreshToken` inserta en `security.RefreshTokens`; `security.Auth_LogLogin` actualiza `security.Users.LastLoginAt`. Estas son escrituras confirmadas, así que la ruta no cumple la condición PO de cero DDL/DML. `CompleteGoogleLoginAsync` llama `security.Auth_Google_CompleteLogin`; el script SQL de ese SP no está en el inventario `DataBase` disponible, por lo que no afirmo sus efectos. No intenté login, no llamé Google, API, Chat ni SQL; no validé `Chat_AssertFaroAdmin` durante esta asignación.

| Alias / entrada autorizada | Lector aprobado disponible | Autenticación | Acceso CHAT |
|---|---|---|---|
| A-CHAT / `# Usuario ADMIN portal FARO (QA)` | No; no se consultó archivo | No intentada; detener antes de credenciales por escrituras de sesión/login | No comprobado |
| A-SIN-CHAT / `# Usuario SIN ACCEOS portal FARO (QA)` | No; no se consultó y no se usó | No intentada (fuera de la autorización actual, reservada) | No comprobado |

No implementé handler alterno. El pipeline actual efectúa INSERT de refresh token y UPDATE de LastLoginAt; evitar esos efectos y mantener la sesión/roles vigentes requeriría otro mecanismo aprobado, el cual no está definido. La instrucción actual manda detener ante cualquier escritura. Tampoco se tocó `Chat_AssertFaroAdmin`, la policy o el SP de registro de compañías. El resultado previo de 2/2 corresponde exclusivamente a unit tests en memoria de policy estática; no es autenticación ni autorización end-to-end. Sin sesión no hay bind local, estado default-off verificable, URL ni ausencia de endpoint DevQA en un artefacto Release que se haya construido.

Hashes fuente (SHA-256): `AuthController.cs` `48887B5D87709217A6691508639F04712BB9D2AE7ACD8F3C67639FF700AB1E09`; `AuthRepository.cs` `95D146BDD301E4D734D2C4815A28E40D8A55B933FB61E493ED36113B85420C4B`; `security.Auth_SaveRefreshToken.StoredProcedure.sql` `2D7E0DDBAE5DA345B66EC85D5BE1181ADE326557E3AEB56B88E16C9817A6042B`; `security.Auth_LogLogin.StoredProcedure.sql` `E75D6BB7CB52ACE29E4FDC1DA395FEA40DDE40D6DB65D9ABEC07F15575B31978`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Definir método autorizado de login DEV-QA sin tocar DEV | PO (Vladimir) / Coordinator | BLOCKED; pipeline real inserta RefreshTokens y actualiza LastLoginAt; orden actual prohíbe escrituras | Decidir si la sesión puede probarse con un runtime/fixture sintético completamente aislado y desechable sin conectar DEV, o si esta verificación se posterga. La autorización tendría que ser explícita sobre el destino y efectos; Developer no inferirá excepción |
| Aclarar efectos de `Auth_Google_CompleteLogin` si se reabre el flujo | PO / custodio API | Body SQL no está presente en DataBase local; no se consultó SQL | Proveer fuente oficial verificable por canal autorizado, antes de cualquier ejecución; no cambiar el SP |
| A-CHAT | Developer | Autenticación no intentada; acceso CHAT no comprobado; no se leyó su sección SECRET | No proceder mientras el login autorizado tenga escritura bajo la regla actual |
| A-SIN-CHAT | PO / Coordinator | Fuera de la autorización actual y reservada para una fase posterior | Mantener sin uso hasta instrucción expresa posterior; no leer su sección |
| Retomar implementación T040 | Developer | PARTIAL/BLOCKED por condición cero escrituras | Esperar decisión/documentación y no evadir el pipeline ni emitir claims alternos |
| QA formal | Tester | No iniciado; sin endpoint o sesión de prueba | Esperar nuevo HMS, runtime aislado y evidencia técnica autorizada; mantener QA de alta separado |


## Pre-registro de fuentes para T040 ELFARO y limpieza del parser anterior

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Autorización:** PO-007-DEV-017/018; `READY_FOR_DEV` SDD-007-046/047. **Antes de modificar código:** se documentan las fuentes/clases revisadas y tipo de reutilización; snapshot previo `snapshots/DEV_REPORT-v017.md`, SHA `D7A65ECA62E6DC2DAB70FF118EDE15FD40955861BE6BC08BAF74F63CC7402379`.

**Referencia HINEBA (no modificar):**

- `D:/Proyectos/Hineba/PlataformaWeb/src/app/features/login/pages/login-page/login-page.component.ts` — `LoginPageComponent`: inicia autenticación, llama servicio login, establece sesión y carga `myScreens`/`resolveAllowedScreens`. SHA `85F680E6E30A613C88E99F9E6DB7FC9D9F2FAF4BA1DE610531D585C742F51346`.
- `.../login-page.component.html` / `.css`: layout `.login-shell`, `.site-header`, `.login-card`, `.brand-panel`, `.form-panel`; SHA HTML `E16AFBDD85BB2D663FBD08B4BC23F5FB48C2AEDF49407329C24C95B4550AAD86`, CSS `5F070293C422D41417F2B1D1130C551CCC86EF725C49C8E2E8B74CE50C006C84`.
- `D:/Proyectos/Hineba/PlataformaWeb/src/app/features/login/components/login-form/login-form.component.{ts,html,css}` — `LoginFormComponent`, clases `.login-form-content`, `.form-heading-row`, `.visual-fields`, `.field-group`, `.input-visual`, `.eye-button`, `.submit-button`, `.support-note`; SHA TS `227D618E3B8CDA6D93743CE67F8A91B088B431C11AAE689A253CAB296A68F40A`, HTML `26DE6622303333438961EDE42A8C5D4D24FFC97990DCAEA45B30E7FB839D9C7F`, CSS `B012A960484E8AB0D88B2CD9CA896FB5344C21E3DB9AD5B1F4D4B3D6344807AD`.
- `.../services/login-api.service.ts` — contrato del servicio HINEBA; `.../core/auth/auth.models.ts`, `session.service.ts`, `.../features/login/models/login.models.ts`, `.../core/config/api-config.ts` — contratos/modelo/sesión/branding. Login service SHA `2094961CD57F297CB344F1807D099B84B070B662E5C125E5C7A94423E762EA33`, API config SHA `00E1B182A782B910618698031A8D662F3B3B1DBC9558434AAF18F69D114250CA`.

**Destino Faro a adaptar:** `MarVirtualWeb/src/app/features/login/pages/login-page.{ts,html,scss}` (`LoginPage`, hoy Google/invitación) y `MarVirtualWeb/src/app/core/auth/auth-session.service.ts` (`AuthSessionService`, ya gestiona tokens, refresh, logout y myScreens). SHA inicial página TS `F8003BA9AB10A5D159A71C6D941630DA482D5AEAD2B92F260E6A72B2166EA1FF`, HTML `BA73BF781C30602A9F0ED34C729AF455AE4387E996628674C0BC21188A238929`, SCSS `E8D2F217D4C36181C43BE8D69452D17B5DAF4F519324797FE3EE605AF87B09E2`, sesión `701288E2CD9DEBAA0EC3C09AFBD82CB21DA54B7616EFEB0162D0A37894BCA1FA`. Development usa `environment.development.ts` (`/api`) y `proxy.mantarraya-dev.json` (`127.0.0.1:15009`). Tipo de reutilización: adaptar la pantalla actual de Faro con el patrón/formulario y clases de HINEBA, mantener branding ELFARO y estado de sesión existente; el servicio Faro llamará el contrato común, no se crea endpoint/proveedor/policy ni se modifica HINEBA/API. La superficie se limita a Dev; Release conservará Google.

**Contrato verificado sin login:** GET `http://127.0.0.1:15009/swagger/Auth/swagger.json` respondió 200; `POST /api/Auth/login`, schema `LoginRequest`, campos `userName`, `password`, `applicationCode`, respuestas 200/400/401/500. GET `/api/Auth/login` respondió 405. No se hizo POST ni se leyó SECRET.

**Limpieza de propuesta Guest anterior:** `DevQaCredentialSectionReader.cs` SHA `67F079BDBDE5392620F4883520AA6284ED19DACF175B9F5945B96A7352884D07` y `DevQaCredentialSectionReaderTests.cs` SHA `61CCD44699C74D1D096F0D2762BB827416CE671209B4D3052DE74A511B8F610C` fueron creados exclusivamente bajo la propuesta Guest que PO-017 sustituyó; la única referencia adicional está en `Mantarraya.Auth.Api.Tests/Program.cs` línea 297 (prelimpieza SHA `023CEA474F18056F71BF8E67C45F17749BCE659D8EA9D0E543715964167AB8CA`). Se confirma la retirada de esos dos archivos y de esa única referencia, sin tocar API de producción, policy, SP, HINEBA o archivos ajenos.

**Límites de fase:** leer A-CHAT en memoria y verificar que `applicationCode` sea ELFARO antes del POST; A-SIN-CHAT no se usa. Login y acceso CHAT se registran por separado. Solo las escrituras estándar de login aprobadas en almacén DEV; sin otras escrituras, altas de compañías, SP de alta, cambios permisos o despliegue. Sin resultado de Tester ni PASS de los 24 AC.


## DEV-007-013 — T040 login ELFARO y comprobación separada de acceso CHAT

**Fecha/zona:** 2026-12-07, America/Mexico_City (comandos de build en UTC del 8 de diciembre). **Autorización:** PO-007-DEV-017/018; `READY_FOR_DEV` SDD-007-046/047. **Snapshot previo:** `snapshots/DEV_REPORT-v018.md` conserva el informe antes de este cierre.

**Implementación en MarVirtualWeb:** se adaptó el login Dev con el patrón y las clases visuales HINEBA ya identificados en DEV-007-012; el branding continúa como ELFARO. El login de QA usa el contrato común `POST /api/Auth/login`, `applicationCode=ELFARO`. Se reutiliza `AuthSessionService` para guardar la respuesta en el mismo estado de sesión, refresh y token que utiliza Faro. `DevLoginSessionService` solo envía la solicitud y devuelve la respuesta; no duplica almacenamiento, refresh, logout ni autorización. No hubo cambios en HINEBA ni en API.

Para Release se sustituyó la ruta de login por `app.routes.production.ts` y una plantilla/componente Google dedicados, preservando el flujo Google vigente. En el artefacto Release se buscaron literalmente el texto del formulario Dev, los identificadores `signInDev`, `login-user`, `login-password`, `DevLoginSessionService`, `completePasswordLogin` y `/auth/login`: todos ausentes. La cadena/flujo Google sigue presente. Se separó la solicitud de contraseña en un servicio que Release no importa; el artefacto final ya no contiene esa ruta ni control Dev.

**Verificación de build:** `npm run build -- --configuration production` y `npm run build -- --configuration development` terminaron con exit 0 después del ajuste de separación. El scan del bundle Development encontró el formulario y `/auth/login`; el scan de Release encontró Google y ninguna de las cadenas/control Dev listados arriba. Release conservó warnings Angular: bundle inicial 509.54 kB excede el límite 500 kB por 9.54 kB; `login-page.scss` 6.12 kB excede el límite 4 kB por 2.12 kB; `access-admin-page.scss` 5.54 kB excede el límite 4 kB por 1.54 kB. No se desplegó. La verificación de bundle Release está archivada en `.scratch/t040-release-build-20261208/release-final`.

**A-CHAT, resultados separados:** se leyó únicamente la sección exacta `# Usuario ADMIN portal FARO (QA)` en memoria. Su `applicationCode` coincidió con ELFARO antes del POST; el informe no conserva ningún valor de la entrada. Login normal al API DEV: HTTP 200. Consulta `GET /api/Auth/my-screens`: HTTP 200 y pantalla `ACCESOS_SISTEMAS` presente. Después, POST normal `RAG-MarVirtual/conversations/list`: HTTP 200. El endpoint está protegido por `RagMarVirtualAccessPolicy`; usa `AssertFaroAdminAsync` y el SP `Chat_ListConversations`, que se revisó como consulta SELECT; el acceso CHAT queda comprobado por esa respuesta con la sesión normal. Se realizaron dos intentos normales A-CHAT porque la primera respuesta de la consulta CHAT no pudo observarse; ambos login exitosos tuvieron únicamente los efectos estándar de LastLoginAt/refresh token autorizados por PO. No se invocó el SP de alta, no se crearon compañías, no se alteraron roles/permisos. A-SIN-CHAT no se leyó ni probó. No se guardó ni imprimió contraseña, token, correo completo ni cuerpo de autenticación.

Esto es verificación técnica de Development para T040, no PASS independiente de Tester, no validación del SP de alta y no QA integral/24 criterios. La comprobación visual en @Browser y la matriz de aceptación siguen siendo responsabilidad de Tester.

**Hashes SHA-256 de fuentes resultantes:**

| Archivo | SHA-256 |
|---|---|
| `MarVirtualWeb/angular.json` | `8ACBEE2078984022E9E07BCA85DF781630EDE2D6649BCF2631997341ADD0947A` |
| `MarVirtualWeb/src/app/app.routes.production.ts` | `AE088BE9F444DC94AFE0AE43E7ABF810CB3817FCD3C143DD3A12C341AA401F9F` |
| `MarVirtualWeb/src/app/core/auth/auth-session.service.ts` | `5D94F152F2E55E0CE1865F163562C8DCC40FE8795070D4261E57F7065FED883D` |
| `MarVirtualWeb/src/app/features/login/pages/login-page.ts` | `D51A95946F7CE0C3F8E8344AF936B7979C122F6828D31CF27C0B9C09FBA1785A` |
| `MarVirtualWeb/src/app/features/login/pages/login-page.html` | `365DAFCF2FDE0429816415154E5D9518FDD898031A8EE1F71C57FC2CE2FDBCAB` |
| `MarVirtualWeb/src/app/features/login/pages/login-page.scss` | `12A0EB1FD82FC94F5132ED636AF215B0D3D8BA988D703B77BEA8CB598A19E97A` |
| `MarVirtualWeb/src/app/features/login/pages/login-page.production.ts` | `33EF8082343D234AC6FDD89B9AA8F374693AEAF8C6BD237A704EA7DF7F781FDE` |
| `MarVirtualWeb/src/app/features/login/pages/login-page.production.html` | `21399963D28429A21B43BA2605FE4D79400C23DD19F7811EEE90AD95A76FDE79` |
| `MarVirtualWeb/src/app/features/login/services/dev-login-session.service.ts` | `19F9FD65B8E5220E3FDB02CCD1A6219B6B72ECF48879C3153128C42B360191B2` |

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisión independiente T040 y comparación visual en navegador | Tester | Pendiente; Development verificó builds/login/acceso, no sustituye dictamen Tester | En el @Browser disponible, probar la interfaz Dev autorizada; no divulgar ni volver a ingresar credenciales, y registrar autenticación/acceso por separado |
| Completar casos del flujo de alta y regresión SPEC006 | Tester | QA funcional integral pendiente; T040 no creó compañías | Ejecutar escenarios con datos sintéticos según test-plan y gates vigentes; no cambiar estado a PASS sin evidencia de Tester |
| Resolver restricciones restantes de QA T003/T040 si continúan en CURRENT_TASK | Coordinator / PO (Vladimir) | No resueltas por este reporte | Conciliar esta evidencia con la tabla canónica y mantener bloqueados los casos que requieren A-SIN-CHAT o escritura del alta hasta sus gates | 


## DEV-007-014 — Traspaso seguro de A-CHAT al @Browser de Tester

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Asignación:** T040, traspaso desde una sesión nueva de @Browser/IAB, sin compartir credenciales ni sesión autenticada. **Resultado:** BLOCKED antes de transmitir credenciales; no hubo cambios de producto, llamadas de login, sesiones compartidas ni altas.

**Integración revisada:** la única ruta aprobada identificada en este hilo es la sección exacta A-CHAT de `.secrets/Credenciales.env`, leída localmente en memoria. No está documentado un conector de SECRET hacia @Browser/IAB. En el runtime actual `Get-Secret`, `Get-SecretInfo` y `Get-SecretVault` no están disponibles; el inventario `ALL_TOOLS` no ofrece lector/bridge SECRET ni función de transferencia segura a IAB. El acceso al archivo local por sí solo no entrega el valor al runtime aislado del navegador.

La skill Computer Use documenta automatización Windows con `@oai/sky`, pero prohíbe automatizar diálogos de autenticación. Además, la política de esa skill clasifica introducir credenciales en un formulario como transmisión de datos sensibles. La entrada directa en llamadas `type_text`/`fill` pondría el valor en argumentos o actividad de herramienta, prohibido por esta asignación. No se intentó esa vía. El reporte previo de Tester `TEST_REPORT.md` (2026-12-07, bloque “Retest de acceso A-CHAT en @Browser”) conserva el resultado exacto de los otros intentos: `Browser Use virtual clipboard has no data to paste` y `TypeError: fetch is not a function`; ese listener quedó detenido y no transmitió credenciales. No se repitieron esos intentos ni se leyó SECRET en esta asignación.

**URL/pasos saneados preparados para el handoff:** `http://localhost:4200/login` responde HTTP 200 al GET de la shell local. La pantalla dinámica y la entrada de A-CHAT no se validaron desde Development en este turno; el reporte Tester previo sí documentó que la pestaña IAB aislada mostró login DEV con campos usuario/contraseña. En una sesión nueva, Tester puede abrir esa URL y usar el login normal de ELFARO, pero el ingreso de A-CHAT requiere que su propio runtime exponga primero un mecanismo SECRET→IAB autorizado que no incorpore los valores a entradas/salidas del agente. Si su runtime carece de dicho mecanismo, debe reportar el error y dejar la autenticación bloqueada; no copiar desde portapapeles de Windows, no usar sesión personal, no automatizar otro diálogo de autenticación y no crear alternativa.

No se modificaron login, política, roles, permisos ni servidor. Esta entrega no acredita autenticación ni acceso CHAT; tampoco sustituye la prueba formal de Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Confirmar mecanismo SECRET→IAB en un @Browser nuevo | Tester | BLOCKED en Developer: no hay lector/bridge disponible y la alternativa de entrada por herramienta expone el secreto en argumentos | Revisar en su runtime únicamente capacidades ya autorizadas; usar `http://localhost:4200/login` cuando pueda ingresar A-CHAT sin revelar valores; reportar error exacto si sigue faltando el bridge |
| Registrar el acceso de A-CHAT | Tester | No intentado en esta asignación; autenticación y acceso CHAT permanecen no comprobados por Tester | Tras acceso seguro, registrar autenticación y autorización CHAT por separado; no ejecutar altas en esta tarea |
| Proveer soporte de lector/bridge si el runtime Tester tampoco lo incluye | Administrador de entorno / custodio del almacén (no identificado en el chat) | Dependencia técnica sin herramienta documentada; no se asigna una plataforma o persona por conjetura | Habilitar una integración de secreto de un solo uso y scope limitado al IAB de Tester, sin copiar valor a mensajes, tool args, logs o capturas; después retomar con Tester | 


## DEV-007-015 — Ayudante de portapapeles efímero para login A-CHAT en IAB

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Autorización vigente:** aclaración PO-007-DEV-019 / SDD-007-051 (misma IAB de este chat; ingreso de A-CHAT al login normal ELFARO DEV). Esta decisión sustituye el bloqueo de integración registrado en DEV-007-014. La cuenta/contraseña no se introdujeron en este evento.

**Helper:** `handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1`. Lee en streaming solo la sección exacta `# Usuario ADMIN portal FARO (QA)` de `.secrets/Credenciales.env`, recoge únicamente `userName`, `password` y `applicationCode` en memoria, y aborta si falta campo o el código no es ELFARO. No emite ni persiste valores. La acción solicitada pone solo un campo en el portapapeles nativo de Windows y marca exclusión de historial/sincronización con los tres formatos registrados `ExcludeClipboardContentFromMonitorProcessing`, `CanIncludeInClipboardHistory=0` y `CanUploadToCloudClipboard=0`. `Clear` vacía el clipboard. `Probe` usa un marcador sintético fijo y nunca lee SECRET.

**Smoke sintético Developer:**

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1" -Action SyntheticSelfTest
```

Resultado: round-trip local del marcador sintético PASS; formatos de exclusión de historial/nube presentes; clipboard vacío tras la prueba. No se abrió navegador, no se leyó SECRET, no se inició autenticación, no se generó sesión, no se guardó captura y no se invocó API/SQL. Evidencia saneada en `evidence/DEV-T040-clipboard-selftest.json`, SHA-256 `F0C68DC5B0B8128EB99B11075BF02A4AD192530F34DC7CFDDF8EB4CF15A91265`.

**Procedimiento reproducible para Tester, desde una sesión limpia del IAB de este chat:**

1. Abrir `http://localhost:4200/login` en el tab IAB de este chat; verificar que es el login DEV normal y que el formulario muestra `#login-user` y `#login-password`. No reutilizar una sesión ya autenticada.
2. Ejecutar `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1" -Action Probe`. En el mismo IAB, enfocar el campo usuario y con la ventana Codex/IAB confirmada usar pegado nativo `Control+V` (no `tab.pressKey`, que usa el clipboard virtual); verificar solo que el campo contiene el marcador fijo `SPEC007-CLIPBOARD-PROBE`, limpiarlo y ejecutar inmediatamente la acción `-Action Clear`. No capturar/guardar el campo.
3. Para el valor real, volver a enfocar `#login-user` y ejecutar `... -Action Username`; pegar una vez mediante `codexWindow.pressKey('Control+V')`; confirmar presencia por booleano sin leer ni mostrar el valor; luego ejecutar `... -Action Clear`. Repetir en `#login-password` con `... -Action Password`, paste nativo, verificación booleana y `... -Action Clear`. Cada proceso termina tras staging; ningún valor va en la línea de comandos.
4. Enviar el formulario normal con el botón `Iniciar sesión`. No interceptar ni modificar la solicitud; la app usa `AuthSessionService`, `/api/Auth/login`, proxy normal y permiso server-side. Tester registra solo status HTTP y booleanos saneados de autenticación/acceso, sin cuerpo/token/email, y consulta el endpoint de lista CHAT de solo lectura desde la app para comprobar el permiso real. No abrir alta de compañía ni crear compañías.
5. Al terminar, volver a ejecutar `-Action Clear`, confirmar clipboard vacío y cerrar el tab de prueba. La expiración/refresh de la sesión se conserva bajo el comportamiento normal; no emitir logout fuera de la comprobación asignada.

**Estado de entrega:** el helper está preparado y su smoke local sintético es PASS. El cruce del clipboard nativo al campo IAB todavía requiere la verificación sintética dirigida de Tester con `Probe`; el login real A-CHAT no se ejecutó en este evento y permanece pendiente de QA propio de Tester. El trabajo no depende de otro navegador ni del PO una vez confirmado el Probe en la ventana IAB ya vinculada; no se llama a un browser externo.

**Hashes SHA-256:** helper `7FC0DBCD2FECC311B492A4A2F0AEFD5DD2A3D253099FF549439C375E99DE4DB1`; evidencia sintética `F0C68DC5B0B8128EB99B11075BF02A4AD192530F34DC7CFDDF8EB4CF15A91265`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Probar pegado nativo en el IAB vinculado | Tester (Coordinator en runtime raíz) | Helper Developer PASS local; cruce host clipboard→campo IAB aún no verificado | Ejecutar `-Action Probe`, pegar por `codexWindow.pressKey('Control+V')`, confirmar únicamente marcador, limpiar input y luego `-Action Clear`; registrar evidencia booleana sin captura con valores |
| Autenticar A-CHAT con login normal | Tester | Pendiente del Probe; A-CHAT no fue leída/pegada en esta ejecución | Usar las acciones separadas `Username`, `Password`, `Clear` y el formulario `/login`; registrar autenticación independiente del permiso CHAT |
| Verificar acceso efectivo a CHAT | Tester | Pendiente de autenticación propia | Dejar que el login redirija a administración y observar el status HTTP del `POST /api/RAG-MarVirtual/conversations/list` iniciado por la app; no leer cuerpo ni invocar alta de compañía |

## DEV-007-016 — Mapeo read-only de denegación del asistente tras acceso CHAT

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Alcance:** inspección estática de fuentes oficiales y registro saneado de la observación comunicada por Coordinator desde Tester raíz. No se usó navegador/CUA, no se inició login, no se leyó SECRET, no hubo acceso SQL, despliegue ni cambio de código de producto. La sesión A-CHAT fue cerrada por Tester mediante logout normal según Coordinator; no se repitió el ingreso.

**Observación recibida, atribuida correctamente:** Tester completó el login A-CHAT y Faro redirigió a `/administracion-accesos`; la lista real de conversaciones se cargó sin error visible. Al consultar `dime las pantallas de TURNNO`, la UI mostró exactamente `El asistente no está disponible en este momento.` No se reportó ni se capturó un status HTTP ni código del proveedor, así que no se asigna ninguno. Tester también indicó que el primer paste sintético llegó al composer de Codex porque un click DOM no movió el foco nativo; limpió el composer antes de los secretos. Tras un clic de mouse nativo sobre cada campo IAB, los dos campos quedaron poblados (solo booleanos), se limpió el clipboard después de cada paste y el login funcionó. El reporte formal sigue bajo propiedad de Tester; esta sección documenta la lectura de Development de la observación, no reclama PASS independiente.

**Conclusión sobre permiso:** sí, la carga satisfactoria del historial por la aplicación es evidencia de que el flujo `conversations/list` pudo operar con la identidad y el permiso CHAT en ese momento. El controlador tiene `[Authorize(Policy = RagMarVirtualAccessPolicy.Name)` a nivel de clase; `ListConversations` vuelve a resolver operador, llama `AssertFaroAdminAsync` (SP `MARVIRTUAL.Chat_AssertFaroAdmin`) y solo entonces lista historial mediante `MARVIRTUAL.Chat_ListConversations`. Por tanto, historial real cargado no puede explicarse solo porque el formulario permitió entrar: pasó el gate server-side normal de CHAT. No se observó el status HTTP exacto, así que no se escribe `200` en evidencia.

**Causa posible del error de consulta:** `AccessAdminPage.getErrorMessage` muestra `HttpErrorResponse.error.message` directamente. El string observado coincide exactamente con el catch `RagChatProviderException` de `RagMarVirtualController.Chat`, que responde con estado configurado por el catch (para este catch, 503) y el mensaje genérico. La llamada `Chat` verifica de nuevo `AssertFaroAdminAsync` antes de clasificar la intención. Si la autorización falla con SQL 51601, el controlador devuelve un mensaje de denegación distinto. La lista y la query comparten policy y assertion, pero son rutas posteriores separadas: listar conversaciones no llama al clasificador de Foundry.

En `FoundryRagChatIntentClassifier`, candidatos de origen para ese catch son `FOUNDRY_IDENTITY_UNAVAILABLE` (credencial de workload no disponible/fallida), `FOUNDRY_UNAVAILABLE` (error de transporte o respuesta upstream 5xx) y `FOUNDRY_REQUEST_REJECTED` (respuesta upstream no exitosa <500 distinta de 429). El código interno de proveedor no se observó, por lo que son causas posibles únicamente. Configuración ausente, rate limit, timeout, SQL de acceso e intención/modelo inválidos siguen mapeos/mensajes distintos en la fuente; no se atribuyen al incidente. No leí logs ni configuration/secret para discriminar.

**Corrección del procedimiento de paste:** acción `Probe` demuestra formatos y clipboard local, pero su pegado debe ocurrir con foco nativo. Antes de cada `Control+V`, Tester debe hacer clic de mouse nativo directamente sobre el input visible de IAB; un click/`.click()` en DOM no acredita ni mueve el foco Windows de Codex. Luego paste con `codexWindow.pressKey('Control+V')`, comprobar solo presencia booleana, limpiar el campo de prueba/valor de clipboard inmediatamente con `-Action Clear`, y solo entonces pasar al próximo campo. No tomar screenshot cuando exista un valor real. Smoke sintético previo permanece PASS local (no prueba el puente IAB por sí mismo).

**Fuentes verificadas (solo lectura, SHA-256):**

| Fuente | SHA-256 |
|---|---|
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs` | `331EFB3ADC063A919621CCC1FE6C2374169B246E216D0BFA69DC53C95C4F7391` |
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/FoundryRagChatIntentClassifier.cs` | `5F9421F8DF2FEF190CEA49E31E34B6786CF34848F7DBC8FBBC8EF8272261A3F5` |
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/IRagChatIntentClassifier.cs` | `2F67CFC2BB1E0540891F44323DEB617382E12D92A74AC2058779C8666964F364` |
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/RagMarVirtualAccessPolicy.cs` | `E97554B846158D48D89425267974A63491C4190CBC9E6F172BF69EBE0773767B` |
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/RagMarVirtualRepository.cs` | `370BCAAE82C5EDDFC358C94330EEF253E6AA14E7D2805859AC8AC14273CB7B6B` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` | `F7B85B377BE28DA62D83263E5F865A904962ADE1A4C434A491289A249A8A50B2` |
| `MarVirtualWeb/src/app/features/access-admin/services/access-admin-chat.service.ts` | `3A3771884CC3A6A43F2C3BEC4A1D17582D9CBB69AD137E3F1973CADC2396CFB0` |

Evidencia saneada de observación y mapeo: `evidence/DEV-T040-source-mapping-chat-availability.json`, SHA-256 `E108224310C9225B6DC8F024930C41ED023510CAAE4AD679A1B461F680E3AFA1`. La evidencia no guarda status de red, código upstream, texto de consulta/respuesta del agente, tokens, correo ni campos de login.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Registrar resultados propios del login y cruce IAB | Tester | Observación del Tester comunicada por Coordinator; falta su reporte/handoff formal; login y query result no se adjudican a Development | Registrar login completado, lista/historial real cargado, primer Probe al composer y corrección con click nativo; autenticación y acceso CHAT separados. No incluir valores/capturas sensibles |
| Diagnosticar disponibilidad del clasificador Foundry | Custodio de API/runtime DEV | PARTIAL: mensaje genérico y rama de fuente mapeados; code/status upstream no observado; no se leyeron logs/config/secrets | Revisar el error code allowlist ya previsto por logs/header en el runtime de API autorizado y reportar solo el código saneado; distinguir identidad, transporte o respuesta upstream. No cambiar policy/login/API ni reintentar consulta desde este agente |
| Retomar consulta funcional de chat | Tester / Coordinator | Bloqueada por disponibilidad del asistente; la autorización de historial sí tiene evidencia end-to-end reportada | Cuando runtime confirme disponibilidad, retest de consulta y preservar QA independiente; no atribuir el fallo de motor a permiso CHAT ni cerrar QA integral | 

## DEV-007-018 — Migración T010 y envío T029 del candidato B002

**Fecha/zona:** 2026-12-07 23:07, America/Mexico_City. **Responsable:** Developer. **Alcance:** migración autorizada a `MarVirtualDb_Dev` y despliegue DEV del paquete de API aprobado; sin alta de compañía, sin grant, sin cambios a Azure/producción.

- Gate Coordinator: autorización operativa T010/T029 bajo PO-011 y Plan/Tasks; paquete y regresiones revisados. SHA SQL recalculado inmediatamente antes: `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`. Tar confirmado: `751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294`.
- Preflight autenticado por reader existente `.secrets/Credenciales.env`/encabezado exacto `#DB development`, en memoria; password solo como `SQLCMDPASSWORD` para hijo sqlcmd. Destino/login/user comprobados: `127.0.0.1,11433 / MarVirtualDb_Dev / marvirtual_dev`; duplicados Code/Name canónicos=0. Conteos previos GeneralCompanies/CompanyApplications=5/10.
- `001_CompanyRegistration.sql` aplicado con sqlcmd exit 0; postflight firma/version v1 exacta, objetos/Tables/SP existentes, claves calculadas persisted, índices únicos enabled/no-hypothetical; SP flags ANSI_NULLS/QUOTED_IDENTIFIER=1; 6 checks y 2 FK de operaciones habilitados/confiables; 21 FK originales de GeneralCompanies conservadas más una nueva FK operativa. Conteos posteriores 5/10, cero duplicados. La verificación completa y la corrección del postflight `COLUMNPROPERTY` sin SET están en `evidence/DEV-sql-preflight.md`.
- `COLUMNPROPERTY(IsIndexable)` inicialmente devolvió 0 al ejecutar una sesión nueva sin SET. Se repitió en la misma conexión después de inicializar los siete SET de la ruta RPC; SESSIONPROPERTY=1,1,1,1,1,1,0 y ambos computed keys persisted/deterministic/precise/indexable/systemverified=1, índices sobre columnas exactas 6/7. No hubo DML de datos, grant ni rollback DEV.
- `Enviar` con el mismo SHA de paquete terminó exitosamente. Durante el restart, el primer `curl` informó `Empty reply from server`; el script después informó despliegue validado por Swagger. Se verificó de nuevo con `Mantarraya-Dev.ps1 -Accion Estado` (Swagger responde) y `GET http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json`: HTTP exitoso, RAG-MarVirtual v1; OpenAPI enumera las cuatro rutas `company-registration/v1/{view,status,confirm,reject}` y `/api/RAG-MarVirtual/chat`. Ningún endpoint de escritura se invocó.
- Tag activo: `mantarraya-dev:rel-751b9776193909cb4b8f447ee368dbb9c295187c0c4b4ef63f8a26bc9fed0294`; digest manifest list posterior al envío `sha256:15522d5fe160cfd08ace1266f66e41c1bc2e5c96132ed62b3f0f2935650af911`. Manifiesto completo en `evidence/DEV-candidate-manifest.md`.
- T027 regresiones Developer: 155 PASS, reporte `evidence/DEV-shared-regressions-20261207.md`, SHA `779B30F5A51FB9BF941B096541631C135D730A19AD17714665B4D1766FC68265`. B002 LocalDB/testhost y QA-independent de Tester se mantienen distinguidos. Build release y warnings ImageSharp están en manifiesto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| QA funcional independiente SPEC007 | Tester | Candidato activo y Swagger/routes disponibles; aún no se creó compañía en DEV | Ejecutar plan aprobado con @Browser y datos sintéticos; registrar autenticación, permiso, guardado y regresiones en TEST_REPORT |
| Desbloquear caso negativo A-SIN-CHAT | PO (Vladimir) | Identidad puede autenticarse, pero no tiene membresía activa ApplicationUsers para ELFARO; el login normal da `401 ACCOUNT_NOT_RESOLVED_FOR_APPLICATION`; no es denegación de alta autenticada | Decidir la preparación autorizada de membership exclusivamente para QA y documentar el límite; no ampliar roles/permisos de producto |

## DEV-007-019 — Smoke de proveedor y negativo A-SIN por proxy

**Fecha/zona:** 2026-12-07 23:39, America/Mexico_City. **Rol:** Developer. **Destino:** candidato activo `mantarraya-dev:rel-751b9776193909cb4b8f447ee368dbb9c295187c0c4b4ef63f8a26bc9fed0294`, API vía `http://localhost:4200/api`. **Resultado:** PASS focal de API/SP y aislamiento; **PARTIAL** para integración WEB/QA.

- A-CHAT login normal HTTP 200; `applicationCode` coincidió con ELFARO en memoria. Se inició flujo con respuesta `CAPTURING` HTTP 200 y se observó `X-Faro-Agent-Calls=0` en esa respuesta BEGIN únicamente.
- Captura del Nombre faltante: 422 y Código preservado. Código duplicado: 409/CODE_EXISTS conservó Nombre. Nombre duplicado: 409/NAME_EXISTS conservó Código. Resumen READY correcto; edición aumentó revisión; confirmar revisión anterior fue 409/SUMMARY_STALE.
- Rechazo antes de guardar: HTTP 200 CANCELLED; status confirmó CANCELLED y Verify fixture confirmó candidata 0. Segunda propuesta: resumen READY; aceptar HTTP 200 COMMITTED con Código/Nombre exactos y mensaje “No se asignaron aplicaciones ni accesos”; retry de la misma confirmación HTTP 200, `replayed=true`; status COMMITTED; rechazar después del commit HTTP 409/ALREADY_COMMITTED.
- El fixture de DEV T009 se cargó y verificó con actor/propiedad exactos. A-SIN-CHAT, tras la membresía ELFARO temporal autorizada PO-021, inició sesión HTTP 200; una solicitud directa autenticada `POST /company-registration/v1/view` sin pasar por UI devolvió 403. Esto acredita solo la denegación de API observada por Developer.
- `Invoke-Spec007DevFixture.ps1 -Mode Reset` devolvió PASS/RESET. Consulta SQL independiente, solo lectura y con SET7 confirmó destino `MarVirtualDb_Dev`, GeneralCompanies=5, CompanyApplications=10, 0 filas de semillas RunId/candidata, 0 asignaciones a candidata y 0 vistas/operaciones propias restantes.
- Logout estándar final en memoria para cada identidad: A-CHAT 200/200 y A-SIN-CHAT 200/200. Los tokens de refresh de logins anteriores no se conservaron para revocarlos; no se hizo DML manual ni se afirma revocación total. Los tokens restantes siguen el ciclo normal del servidor.
- Handoff y JSON de pasos/evidencia: `evidence/DEV-B002-integrated-smoke-20261207.md`, `evidence/DEV-B002-integrated-smoke-20261207.json` SHA `F174F7F280CA57EF3F4EB8DA16B9E5C046CE7CC7F128F986EDF40E3FC8B58A39`. Script para Tester, aún no ejecutado: `specs/007-alta-compania-chat/tests/Invoke-Spec007NegativeAccountPostSetup.ps1`, SHA-256 `4A4CB47CC12822C07A93ABA3C07569E686493E1083AEABAD60A0E42295F3080F`, parser PowerShell sin errores. Consume solo A-SIN-CHAT desde encabezado exacto en SECRET, login/logout normal en try/finally, 0 pantallas/403 historial/403 vista directa/401 sin sesión y conteos de catálogo antes/después; OutputPath debe ser nuevo bajo evidence.

La API de registro no se probó desde navegador Angular y no hubo alta fuera de la compañía sintética temporal, posteriormente reseteada. FoundryCalls no se atribuye a cada captura: la observación del header `X-Faro-Agent-Calls` se hizo solo para BEGIN. T018/T022/T026/T031 quedan **PARTIAL** hasta que Tester complete el flujo WEB y las comprobaciones visuales en @Browser; este smoke no es QA Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Ejecutar el helper negativo API | Tester | Script listo y parseado; no ejecutado | Lanzarlo en su turno con `-Producer Tester` y OutputPath nuevo; registrar su propio resultado sin exponer secretos |
| Completar QA del flujo WEB | Tester | Candidato activo; baseline DEV 5/10 restaurado; evidencias Developer no son dictamen QA | Usar @Browser para UI y casos aprobados; verificar visual, alta, accesos, rechazo, duplicados, retry y consultas |
| Mantener el alta temporal A-SIN-CHAT | PO (Vladimir) | Solo para QA autorizado; acceso directo a vista de registro dio 403; baseline sin cambios | Mantener la asignación hasta que Coordinator determine que el caso dependiente quedó cubierto; no cambiar policy/roles |


## DEV-007-020 — retest canónico de consulta y diagnóstico de clasificación

**Fecha/zona:** 2026-12-08, America/Mexico_City. Una consulta única lista las pantallas de TURNNO contra candidata mantarraya-dev:rel-751b9776193909cb4b8f447ee368dbb9c295187c0c4b4ef63f8a26bc9fed0294, por el proxy localhost, con A-CHAT normal. Login 200, consulta 200/APPLICATION_SCREEN, header observado X-Faro-Agent-Calls=0, logout 200; no hubo error allowlisted ni header de acción/reintento Foundry. El filtro TURNNO se acredita por texto enviado y parser determinista; el response no lo expone separadamente. No se guardó el cuerpo de respuesta.

La frase histórica con dime no está entre los prefijos de la regla determinista, que sí admite muestrame/muestra/dame/lista/listame/trae/traeme; por fuente, pasa al clasificador. El resultado anterior en UI no conservó HTTP ni código upstream, por lo que no permite atribuir el mensaje genérico a configuración, identidad, transporte o respuesta de servicio. No se modificó API, login, permisos ni infraestructura y no se preparó otra candidata. QUERY-007-001 queda abierto para comparación independiente Tester.

Evidencia: vidence/DEV-query-diagnostic-20261208.md; JSON saneado vidence/DEV-query-canonical-20261208-000607.json, SHA $jsonHash.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Reproducir el par de consultas de QUERY-007-001 | Tester | Una sola consulta canónica Developer 200; la frase histórica no se reintentó | Ejecutar par en @Browser con conversación nueva y guardar HTTP, headers/error allowlist e intención/filtro |
| Resolver causa de indisponibilidad si se reproduce | Developer / custodio API | Código real del error anterior no observado | Revisar observabilidad autorizada y corregir dentro del alcance si la evidencia lo atribuye a código; no alterar Azure/env por inferencia |
| Conciliar defecto antes del cierre | Coordinator | Abierto hasta evidencia Tester del par | Mantener el retest Developer como evidencia focal, no como cierre de QUERY-007-001 |

## DEV-007-021 — diagnóstico exacto y alias local determinista

**Fecha/zona:** 2026-12-08, America/Mexico_City. Coordinator autorizó una segunda consulta, exacta, en conversación nueva con A-CHAT normal y misma candidata 751. Login=200; dime las pantallas de TURNNO devolvió HTTP=200/Intent=clarify, header real X-Faro-Agent-Calls=1, X-Faro-Agent-Action=aclarar, sin código de error allowlist; logout=200. Esto no reprodujo error HTTP, pero sí resultado funcional de aclaración: la frase pasó por el clasificador y no produjo catálogo. El texto/cuerpo del agente no se guardó. JSON saneado vidence/DEV-query-exact-20261208-000900.json.

El test fuente muestra que dime no era prefijo del resolver determinista de pantallas, aunque lista sí. Developer añadió ese alias solo a la regla de pantallas, junto con un test que exige el mismo filtro/intent para ambas formulaciones. También agregó prueba local de pares históricos/canónicos que preserva literalmente bbusca las compañias y bbusca los ususarios; son resoluciones en memoria, sin catálogo, Foundry, usuarios reales ni SQL. 2 pruebas focalizadas pasaron (1/1 y 1/1). Reporte: eevidence/DEV-query-alias-local-tests-20261208.md.

La candidata/tag activa 751 permanece sin cambios; el alias existe solo en fuente API local. Sin paquete/despliegue o nueva consulta remota. Defecto abierto hasta revisión Coordinator y retest Tester en candidata corregida.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar source diff / autorizar candidata | Coordinator | Fix local mínimo; pruebas deterministas focales 2/2 | Revisar el alias y el reporte antes de un empaquetado |
| Ejecutar pares desde UI | Tester | El fix no está en la candidata activa | Tras el gate, usar @Browser en conversación nueva para frase exacta/canónica y registrar resultado |
| Cerrar QUERY-007-001 | Coordinator | Sigue abierto hasta retest funcional independiente | Conservar 751/clarify como baseline y no declarar PASS por el unit test |

## DEV-007-022 — regresiones Release y candidata inactiva de alias

**Fecha/zona:** 2026-12-08, America/Mexico_City. Build Release del testproject/API PASS, cero errores y 68 warnings. Regresiones focales: SPEC006 consultas/selección 91/91 PASS; policy RAG-MarVirtual SPEC004 2/2 PASS; alias local histórico/canónico 1/1 PASS; regla de pantallas con filtro y negativos 1/1 PASS. Las unitarias focales son locales y no usan SQL, Foundry, API activa o usuarios reales.

Se preparó mapa nuevo de 125 fuentes, Auth117/Utilerias6/AlphaInventory2. Único delta frente a candidata751: Controllers/Rag/RagMarVirtualController.cs, F90AAB9D… → 8200EFA5… (añade “dime” al resolver determinista de consulta de pantallas). Los negativos mantienen APPLICATION_SCREEN y filtro TURNNO, no interpretan “dime dar de alta una compañía” como consulta, y conservan aclaración/filtro si falta usuario para pantallas visibles. No se modificó escritura/login/policy.

Paquete nuevo: D:/Proyectos/API_dev/staging/SPEC007-20261208-query-alias-candidate.tar.gz, SHA 75BE34D3C4F0FC3735F5D2CDDBF30A4BA72BBC71DF63A4A46C7C03FE4DEA56D3, 143 entradas de tar. Preparar PASS, mismo paquete; tag inactivo mantarraya-dev:rel-75be34d3c4f0fc3735f5d2cddbf30a4ba72bbc71df63a4a46c7c03fe4dea56d3, digest manifest-list sha256:cb28d77421a22ff2d45d05fa830157fa9427068652cb13a68726ab66e2d48fc0. Runbook devolvió “Imagen preparada, API sin cambios”; Estado posterior informó Swagger responde. No se ejecutó Enviar; API activa 751 no reiniciada. Manifiesto/125 hashes: evidence/DEV-query-alias-candidate-manifest-20261208.json. Informe: evidence/DEV-query-alias-candidate-20261208.md.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar delta y candidato inactivo | Coordinator | T027 focal PASS y T028 Preparar PASS; no Enviar | Cotejar SHA y mapa antes de liberar la activación |
| Retestar en UI en candidata corregida | Tester | El root mantiene QA mutante en 751; no afectar su ejecución | Tras terminar QA en 751 y liberar el envío, validar consulta exacta/canónica en @Browser |
| Conservar API activa | Developer / Coordinator | 751 sigue activa; preparado nuevo tag inactivo | No ejecutar Enviar hasta acuse de Coordinator tras QA mutante |
| Cerrar defecto QUERY-007-001 | Coordinator | Pendiente de retest funcional independiente | Mantener PARTIAL hasta evidencia Tester sobre la nueva candidata |
## DEV-FRONTEND-RECONCILIACION-20261208 — entrega técnica integrada vigente

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Productor:** Developer frontend, revisión documental sin nueva ejecución. La sección DEV-007-019 permanece como historial del smoke API de 2026-12-07; este anexo precisa el avance posterior acreditado por Tester. R4/código sin cambios, sin pruebas/build/Browser/API/SQL/login nuevos. Snapshot previo de este reporte preservado en `evidence/DEV-technical-reconciliation-20261208/DEV_REPORT-before-reconciliation.md`.

| Tarea | Estado técnico entregado | Pendiente existente / referencia |
|---|---|---|
| T018 | Captura integrada, dato válido, límites/Unicode/duplicados y resumen AC02/07..10 acreditados; A-CHAT positivo real y API negativa PASS | **PARTIAL de la tarea literal solo por AC06 WEB negativo A-SIN/sesión inválida**. No permanece pendiente el control positivo ni el recorrido de captura ya ejecutado. |
| T026 | **Objetivo técnico y capas exigidas alcanzados**: AC13/15..18/20/24 y AC05-API por los ejecutores/capas de la matriz | Método IAB + proveedores PS autorizado por HMS064/068; Coordinator concilia su casilla/referencia histórica a MJS. MJS continúa solo mock E-UI, sin CDP ni modo DEV; no se propone otro runner. |
| T031 | **Entrega técnica del smoke Angular→API→SP→DEV alcanzada**, con visual original cotejada, cuentas/fixtures/fallos/recuperación/reset y manifiestos | QA integral y casos pendientes continúan en sus filas propias; no se añade AC14/Google como gate del smoke ya observado. |
| T022 | **PARTIAL** | AC14 exige transición real después de READY y UX; las comprobaciones aisladas, otro usuario o logout no la sustituyen. |

**Ejecuciones que permiten esta conciliación (autoría Tester):** LIVE001 captura/validación/cancelación y LIVE002 doble clic/guardado real pertenecen a Tester raíz en el IAB del chat, API751/SQLF906; `TEST-owned-api-20261208.md` aporta stale/payload/replay/foreign por su Tester API. LIVE004 `TEST-live-recovery-20261208/TEST-postcommit-response-loss.md` pertenece a Tester raíz: B0FE/R4, confirm200COMMITTED nuevo→cliente0→Status200→éxito, Verify1 y Reset/lector final5/10/owned0. `TEST-AC17-dev-20261208.md` pertenece a Tester provider: carrerasCode/Name reales200/409, Verify/Reset normal y lectura final01:38 de5/10/owned0/históricos conservados. E-ISO y su precisión AC18 pertenecen al Tester de `TEST-provider-20261207.md`; AC18 solo exige E-ISO, sin otro fallo WEB añadido. AC20/24 se conservan como alternativas servidor según revisión de matriz HMS068.

**Versiones:** API actual atribuida al despliegue/handoff `B0FE986A9F31A88E0F5581C1121486CCB8D2D3C480903EF76004B3721CFD9B8C`; runtimeImageDigest NO_VERIFICABLE en esos reportes, sin inferirlo del build. SQL `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`. Proveedor R4 congelado, manifest `F1150714F2BD66AA3753A6EA5B6D78B4C92E79DEEFB182E86C44F048BA93D55C`, siete fuentes coinciden en lectura. Flow corregido `D90D5FD24E7932ABD0A1C4EF61FA3A60ABE03D11F98A1F51D5235CDC8A12DC46`; UI visual/Test-UI-004 y exclusión Production están acreditados por Tester por separado. No se atribuyen sus observaciones a una ejecución Developer.

**Handoff detallado:** `evidence/DEV-technical-reconciliation-20261208.md`; receipt `evidence/DEV-technical-reconciliation-20261208/reconciliation.json`, SHA `6C5D3996A74FC23ECBD5CA401FC2AD36269B595C5C2C3B96D6DD432AF5E69B77`. Contienen rutas/SHA/productor/capa y procedimiento reproducible, sin cambiar Tasks, HMS, matriz o reportes Tester. Esta entrega no declara 24/24 QA, QA_PASSED ni cierre del SPEC.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar T026/T031 y método real | Coordinator | Objetivos técnicos integrados acreditados | Actualizar SDD/Tasks por su autoridad, manteniendo IAB/PS y MJS solo mock |
| Completar remanente T018/AC06 | Tester raíz | Captura/control positivo/API negativa acreditados; WEB negativo pendiente | Ejecutar solo A-SIN/sesión inválida por el medio normal autorizado |
| Completar T022/AC14 | Developer / Tester | Caso real tras READY pendiente | Usar el proveedor preparado sin cambiar auth, reloj, roles o configuración |
| Continuar QA y consolidación | Tester / Coordinator | Sin pase global de esta entrega | Conservar estados reales, productores y límites; no repetir comprobaciones satisfechas |

## DEV-UI-SESSION-DENIED-ACUSE-20261208 — QA raíz y cierre del mock r10

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Responsable del registro:** Developer frontend. **Ejecutor de la UI:** Tester raíz en el mismo IAB del chat; acuse recibido en este chat. No es ejecución WEB de Developer.

Fuente de preparación `evidence/DEV-session-denied-ui-prep-20261208.md` SHA3035D74C31D82C372D93DB4A07697456E4A67DC1F4B54FB01DF2138C0E7804D9. Solo main del harness mock cambió, SHA892849D30A2656AD758A16212B8B820C64C6B43064D2429B04399A0C51545D9A; R9 preservada. Manifiesto del build B885F9937E89363B0F276399D0C293573BF07A32E496839F496DE36A90FB2E95 y Release/DEV838AC115F626073525294FB96A7243DB51305ADA63F08DD987F7186FBEDD2D22. Developer acreditó21tests existentes PASS y builds0; DEVnormal/Production byte a byte idénticos a R4. La revisión independiente de esos artefactos pertenece a Tester y no se presupone por este registro.

**Acuse propio de Tester raíz:** historial sintético→plus→Enviar→READY QA007→Aceptar; aviso exacto «La sesión de prueba ha vencido. No se confirmó el alta.». Ambos botones enabled=false; confirm1/status0/writes0/success0. Pestaña9 cerrada por Tester. Es reacción UI E-UI a401 stub: no acredita JWT realmente vencido, sesión API, mismo token o recorrido E-DEV. La prueba del broker real y su propuesta distinta conservan evidencia separada. Los metadatos del runner estático por sí solos no certifican la ejecución IAB; esta observación procede del mensaje/registro propio de Tester.

**Cierre autorizado:** Coordinator permitió detener exclusivamente sesión65399/PID21004/puerto4222. Developer envió Ctrl-C a esa sesión, comprobó listener4222=0 y listener4200 con PID18948 intacto. Activos y evidencia conservados. Sin más tests/builds ni cambio de producto/auth/API/SQL/R4; sin Browser, API real, SQL, login o SECRET por Developer.

Recibo de acuse/cierre: `evidence/DEV-ui/T014-flow-20261208-session-denied-r10/qa-ack-and-shutdown.json`, SHA811BB596100D34914DC9D37BCFF87CD780095687AAC245111BE0E48F40A712FB. Snapshot previo de DEV_REPORT en la misma carpeta, `DEV_REPORT-before-r10-ack.md`. No se modificaron SDD ni reportes Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar capa real de caducidad | Tester raíz / broker autorizado | E-UI401 observada, broker separado en curso | Registrar denegación real e invariantes de su propuesta propia, sin equiparar tokens |
| Revisar delta/exclusión de r10 | Tester | Builds Developer disponibles e idénticos al baselineR4 | Revisar fuentes/artefactos y registrar dictamen independiente |
| Conciliar AC14 por capas | Coordinator / Tester | Acuse E-UI separado del caso real | Mantener autoría, versiones y límites; no sumar el mock como E-DEV |
| Conservar fuentes congeladas | Developer frontend | Mock cerrado,4200 intacto | No repetir tests/builds ni editar sin hallazgo material/despacho |

## DEV-D005-T036-20261208 — refinación por código exacto de aplicación

2026-12-08, America/Mexico_City (UTC−06:00). Developer frontend, nuevo despacho de Coordinator después de la decisión PO D-005. Se implementó la propuesta aceptada D4F7A16…: «roles de X» implícito usa APPLICATION oficial por código exacto antes de pantalla parcial; colisión exacta App/Screen aclara sin relación elegida; sin AppCode exacto conserva la resolución de pantalla. Formas explícitas, autenticación/autorización, DTO/ruta/SP/SQL, permisos, SPEC006, Angular/R4 y correcciones005/006/007 quedan sin cambios. No hardcode de catálogos.

**Base y autoría:** Developer backend informó Traer DF37 fresco previo al cambio y cotejo125/125 idénticos; tarDF077C8E… en `../API_dev/comparaciones/20261208-064242-spec007-d005-before-change/`. La ejecución de ese transporte/cotejo es suya. Este Developer implementó y probó únicamente código local; no usó login, SECRET, API/SQL reales ni navegador. No invocó Tester ni ejecutó QA independiente, Empacar, Preparar o Enviar.

**Pruebas propias:** etapa TDD con hook/refinador local temporal sin efecto:5FAIL/1PASS esperados, preservada como `RagMarVirtualController.cs.red-noop` y separada del baseline3A484E; no se atribuye a API activa. Implementación final:6/6 focales D005,23/23 SPEC007 y91/91 SPEC006 PASS; Release0errores/68advertencias existentes. Datos sintéticos en memoria y callback privado de catálogos, sin explorar SQL. Se validaron código completo/case/acentos/puntuación interna, alias busca/lista, colisión código/título, rechazo de nombres/subcadenas como códigos, ConsultaCatálogo, marcos explícitos/usuario/captura, códigos duplicados y fallos/cancelación sin fallback. La prueba fuente vigente de Swagger utilizó copia idéntica de Program como recurso del árbol aislado; sin editar Program ni la prueba.

**Freeze:** único runtime Controller `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7` desde3A484E. LocalAPI.dll Release `0FA8D923BD6F0F5D710F1252CE0944C60724E63A273D49CBE12CE0F7DDE8E7E0`; no confundirlo con SHA de paquete/despliegue. Selectable172E729…/Presentation701A5E…/DTOF94E8E…/Repo225AC2…/CatalogA99ED…/Program8CB921… intactos. Manifest `evidence/DEV-d005-20261208/manifest.json`, SHA `F5D08DD3114A016BD28FDEF300DD5829C5165956E8F65BA3A73E574179C95EB0`. Incluye snapshots, logs, fuentes, DLL y diff. GitWeb main/HEAD469a8b19274cc729180b4f3e11f6936b812d645d; GitAPI NO_DISPONIBLE; sin commit/push.

Informe completo y procedimiento para Tester: [DEV-d005-application-role-20261208.md](evidence/DEV-d005-application-role-20261208.md), SHA `B23BF9D68E7D8C7299100D5BA9F4493397F4E70C262587BA19D29BE093DD357C`. Snapshot de este reporte previo a la entrada en `evidence/DEV-d005-20261208/DEV_REPORT.md.before`. Fallos y reportes previos de Tester conservados. Se entregó freeze a Developer backend para candidata **inactiva**; su SHA/recibo de preparación irá por separado. Coordinator debe revisar el paquete exacto y emitir GO antes de Enviar. Esta entrega es implementación técnica para revisión, sin READY_FOR_QA ni nuevo PASS funcional T036.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Cotejar y preparar candidata D-005 | Developer backend | Freeze7064C8D8 recibido; sin Enviar | Conservar fuentes ajenas y preparar paquete exacto inactivo con SHA |
| Revisar y emitir GO del paquete | Coordinator | Después del recibo de preparación y revisión del delta | Revisar fuentes/pruebas/SHA antes de permitir activación DEV |
| Retest T036 independiente | Tester raíz | Solo tras GO y candidata activa identificada | Comparar literal y aplicación explícita, referencias y regresiones focales en el IAB de este chat |
| Conciliar cobertura final | Coordinator | Implementación técnica entregada; QA nuevo pendiente | Registrar la ejecución propia de Tester, manteniendo separados los pendientes ajenos |

## DEV-D005-ENVIO-20261208 — acuse de activación en DEV

2026-12-08, America/Mexico_City. Addendum factual de Developer al recibo del envío autorizado por PO-007-DEV-011 y GO de Coordinator. Se conserva el informe anterior en `evidence/DEV-d005-candidate-20261208/DEV_REPORT-before-send.md`.

Se ejecutó una sola vez `Enviar` con el paquete preparado `D:\Proyectos\API_dev\comparaciones\20261208-064242-spec007-d005-before-change\SPEC007-D005-candidate.tar.gz`, SHA-256 `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE` (193404 bytes). SHA justo antes y después: idéntico. El runbook se ejecutó como proceso externo `pwsh.exe -NoProfile`; código nativo de `Enviar`: 0. Texto exacto: `Despliegue DEV validado por Swagger: f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe`.

`Estado` ejecutado en proceso externo devolvió código nativo 0 y el texto exacto `Mantarraya DEV: Swagger responde en la Mac`. La salida previa indicó `mantarraya-dev` recreado/iniciado. El runbook mostró `curl: (52) Empty reply from server` durante su chequeo y luego confirmó despliegue validado por Swagger; `Estado` confirmó Swagger. No se reportó ni ejecutó rollback real.

Docker build reportó durante el envío: tag `mantarraya-dev:rel-f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe`, manifest list `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`, config `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be`, manifest de plataforma `sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e` y attestation `sha256:3732fe2c196601f379f85ef39fb79a29b664b4838863f50e49be65cf0540bbd2`. Estos son digests de salida de Docker build; no se inspeccionó el runtime digest/image ID del contenedor activo. No se ejecutaron SQL, login, reset de fixture ni pruebas QA en este envío.

Recibo completo y hash de archivo: `evidence/DEV-d005-candidate-20261208/send-completion.json`; conservar el recibo de preparación y esta sección como etapas distintas. D-005 queda desplegado en DEV con Swagger disponible; el envío no sustituye QA independiente.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest funcional D-005 | Tester | Paquete enviado y Swagger disponible; QA independiente pendiente | Ejecutar las consultas aprobadas desde IAB y registrar el dictamen propio de Tester. |
| Conciliar resultado de D-005 | Coordinator | Debe esperar la evidencia de Tester | Actualizar la tabla vigente conservando cualquier QA pendiente. |

## DEV-AC06-LOGIN-WAIT-20261208 — addendum técnico de solo lectura

2026-12-08, America/Mexico_City (UTC−06:00). Developer frontend, revisión independiente de las fuentes actuales de login/proxy por encargo de Coordinator. Se confirma el mecanismo de espera descrito, con un límite adicional: **`isSubmitting` cubre tanto la promesa del POST como la navegación posterior; «Validando…» por sí solo no distingue en cuál está esperando**.

1. `MarVirtualWeb/src/app/features/login/pages/login-page.ts:61–76`: `signInDev` evita otro envío mientras `isSubmitting` está activo, lo fija en true, espera `devLoginSession.login`, acepta la respuesta y después espera `router.navigateByUrl('/administracion-accesos')`. Solo el `finally` lo devuelve a false. Una promesa pendiente no entra todavía en catch/finally. El error visible del catch aparece si la promesa termina con rechazo; no hay temporizador local que fuerce esa transición.
2. `MarVirtualWeb/src/app/features/login/services/dev-login-session.service.ts:9–20`: el login DEV normal utiliza `firstValueFrom(HttpClient.post(...))` a `${environment.apiBaseUrl}/auth/login`, con applicationCode ELFARO. No configura timeout, cancelación o reintento en esa llamada. La configuración development declara apiBaseUrl `/api`.
3. `login-page.html:63–64` enlaza disabled/aria-busy y el texto «Validando…» con esa bandera. La persistencia de ese texto es consistente con la espera anterior; no acredita una respuesta del servidor ni una autenticación fallida.
4. `faro-access.guard.ts:9–12` espera restaurar sesión y obtener `my-screens` durante la navegación. `AuthSessionService.getMyScreens` (`auth-session.service.ts:103–104`) también usa `firstValueFrom` sin timeout explícito. Por ello el estado visual puede continuar durante esa comprobación incluso después de resolverse el POST de login.
5. `MarVirtualWeb/angular.json:144–147` declara `proxy.mantarraya-dev.json`; este archivo solo define `/api/**` hacia `http://127.0.0.1:15009`, sin timeout/proxyTimeout declarados. `app.config.ts:11` registra únicamente el interceptor normal de token; ese interceptor no introduce timeout ni retry. Esto describe la configuración fuente, no afirma ausencia de límites propios de red/navegador/proxy ni verifica los argumentos efectivos del proceso ya iniciado.

**Límite causal:** Coordinator informó que GET `/api/Auth/login` respondió405/0bytes tanto por proxy como por API y que no tenía estado observado del POST original. Esta revisión **no repitió esas solicitudes**. `../API_dev/Mantarraya.Auth.Api/Controllers/AuthController.cs:141` declara el login como POST: un GET405 es compatible con esa restricción de método y no demuestra ejecución/terminación del POST ni de su lógica de autenticación. No se inspeccionaron la solicitud pendiente, credenciales, tokens, cuerpo HTTP, sesión de navegador, red ni ejecución backend. No se identifica la causa de la espera ni se atribuye a Google, cuenta, permiso, SQL o credencial. AC06 no recibe PASS mediante esta revisión.

**Fuentes verificadas (SHA-256):**

| Fuente | SHA-256 |
|---|---|
| `login-page.ts` | `D51A95946F7CE0C3F8E8344AF936B7979C122F6828D31CF27C0B9C09FBA1785A` |
| `login-page.html` | `365DAFCF2FDE0429816415154E5D9518FDD898031A8EE1F71C57FC2CE2FDBCAB` |
| `dev-login-session.service.ts` | `19F9FD65B8E5220E3FDB02CCD1A6219B6B72ECF48879C3153128C42B360191B2` |
| `proxy.mantarraya-dev.json` | `53597109E9F5573446AA3F4A344EB817488D0C8D76A894D15C36BB7209FB4F39` |
| `faro-access.guard.ts` | `29A95057EB494BB025124E019EBD875D7394AA5C9D5CDF0C7F3E62AC1AC9BBA9` |
| `auth-session.service.ts` | `5D94F152F2E55E0CE1865F163562C8DCC40FE8795070D4261E57F7065FED883D` |

Recibo con rutas completas relativas, hashes de las doce fuentes inspeccionadas y fecha exacta: `evidence/DEV-login-wait-readonly-20261208/source-review.json`, SHA `91D820F46902B1C7DB78BD7057D2CD7852E783C707D431795B1652F7D036BB06`. Snapshot de DEV_REPORT previo en la misma carpeta. Git Web main/HEAD469a8b19274cc729180b4f3e11f6936b812d645d. Solo se añadieron este addendum y su evidencia documental: **cero solicitudes HTTP/Browser/SECRET, cero builds/pruebas y cero cambios de producto, permisos, cuentas o datos**.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Localizar la espera de la solicitud original | Coordinator / Developer backend | Fuente cliente confirmada; causa backend no identificada | Correlacionar el estado del POST original y, si procede, la navegación/my-screens con evidencia saneada del medio autorizado; sin reenviar login por esta revisión |
| Retomar AC06 funcional | Tester raíz | Sin resultado nuevo de autenticación/autorización en este addendum | Continuar en este IAB cuando el diagnóstico permita resolver la solicitud pendiente, manteniendo separados login y permiso efectivo |
| Conservar fuentes del cliente | Developer frontend | Revisión de solo lectura terminada | Mantener login/proxy sin cambios; cualquier corrección requiere despacho concreto |

## DEV-T041-20261208 — login DEV con dos etapas cancelables, preparado en aislado

2026-12-08, America/Mexico_City (UTC−06:00). Developer frontend, PO-007-DEV-023. Implementación preparada y probada en `../MarVirtualQA/SPEC007-T041-20261208/MarVirtualWeb`, con dependencias/cachés propias. **No aplicada al árbol servido4200**, para conservar las pestañas protegidas por Coordinator. No servidor nuevo, HMR, Browser, SECRET, cuentas, API/SQL reales, permisos ni datos.

Se muestran «Iniciando sesión…» y «Verificando acceso…», cada una con plazo total de15s. El interceptor DEV cancela la suscripción del POST/login y del GET/my-screens (también refresh normal si participa), cancela la navegación fallida y bloquea continuaciones tardías de ese intento. Limpia contraseña/sesión local ante error, publica solo etapa+resultado en memoria y no reenvía automáticamente; un nuevo intento requiere Enviar explícito. El guard canónico, AuthSession y su política permanecen literalmente intactos. Release reemplaza app.config por una copia idéntica al config original, excluyendo el interceptor DEV; Google/prod no cambian.

**Comprobaciones simuladas completas:**13/13 pruebas de login (dos límites14999/15000ms, cancelación HTTP real de HttpTestingController, navegación pendiente, errores POST401/503 y GET403/500, permiso denegado, éxito, refresh cancelado, continuación tardía sin GET, reenvío exclusivamente manual y comportamiento fuera del intento);21/21 regresiones del flujo de compañías. Builds Development/Production exit0. Release:22/22 archivos byte a byte idénticos al baseline previo; cero marcador del código nuevo. No es QA con cuenta real ni PASS de AC06. Se conservaron logs iniciales de preparación (dependencias/HTML de plantilla faltantes en la copia y URL de fixture de test incorrecta) y sus correcciones, sin relajar aserciones. Advertencias existentes de @import original y presupuesto CSS permanecen sin modificación.

**Entrega:** `evidence/DEV-t041-20261208/`. ZIP de8fuentes `candidate-source.zip`, SHA `4F6EF9599D08E611DE40302FBDB2DB511D0A98C9257B2A0C623C5F1CC900A37F`; `candidate.patch`, SHA `A10367226389C7B26F95CA30E03B50D1F6E3AB086D5D9E8BB8CF7743327C5E3D`; `manifest.json`, SHA `9229DB8AAFC7F19C782F0B96CCC2DE2519BC400C90D6E93CDDC9690034B78D9E`. El manifiesto contiene los8SHAs/base, seis fuentes protegidas iguales y once comprobaciones del árbol servido sin cambios. Servicio candidato2792D81A…; interceptorB646E910…; LoginPage55B6BD57…. Logs: `tests-final.log`13PASS, `tests-company-flow.log`21PASS, `build-development.log`, `build-production.log`. Comparación Release `release-comparison.json`, SHA `6F341CE2233E7B738A1F27690228C5BB00826794B1DB5966D40125530953DA4A`.

**Gate exacto:** no falta aprobación de producto para T041. Falta liberar la protección operativa de4200 impuesta por Coordinator antes de aplicar las8fuentes, o disponer por su revisión la publicación de esta copia aislada en otro puerto loopback con el proxy existente. No se inició esa publicación ni se cambiaron SDD/Tasks/reportes ajenos. Sin commit/push. Fuentes congeladas; sin más pruebas/builds.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar candidata T041 | Coordinator | ZIP/parche/manifiesto completos y pruebas simuladas PASS | Cotejar8fuentes, cancelación y Release idéntico; resolver publicación sin afectar pestañas protegidas |
| Aplicar/publicar candidata revisada | Developer frontend | Pendiente únicamente del gate operativo de Coordinator | Aplicar el paquete exacto tras liberar HMR o servir la copia aislada autorizada; preservar4200 mientras tanto |
| Retest AC06 independiente | Tester raíz | Tras candidata accesible identificada; sin usar el intento anterior pendiente | Un intento QA nuevo en este IAB, separando autenticación, verificación y autorización real |

## DEV-AC06-PROBE-20261208 — diagnóstico de discrepancia sintética

**Alcance:** revisión de solo lectura de helper, runbook y markup; una ejecución del autochequeo sintético ya autorizado. No hubo lectura de SECRET, pegado de credenciales, login, HTTP, cambios de código, configuración, permisos, cuentas o datos.

**Evidencia:** `Stage-AChat-Clipboard.ps1` conserva SHA-256 `26172C28CD3C38B1C1DBEE1CD7CA60CAC7FE918C584BD73CC0955C39D6C1AB62`. Su acción Probe asigna literalmente `SPEC007-CLIPBOARD-PROBE`, codifica texto UTF-16 con terminador NUL y coloca formatos de privacidad. `SyntheticSelfTest` ejecutado por Developer terminó PASS y verificó round-trip exacto del portapapeles Windows, presencia de formatos de privacidad y limpieza posterior. El login Angular declara `#login-user` como `type=text`, `autocomplete=username`, con enlace directo `ngModel`/`ngModelChange`; no se observa máscara, normalizador ni truncamiento en el markup/control revisado (SHA de HTML `365DAFCF2FDE0429816415154E5D9518FDD898031A8EE1F71C57FC2CE2FDBCAB`; TS `D51A95946F7CE0C3F8E8344AF936B7979C122F6828D31CF27C0B9C09FBA1785A`).

**Diagnóstico:** no se pudo atribuir una causa raíz con evidencia actual. Tester registró dos comparaciones exactas falsas y una vista donde el marcador parecía estar en el input, pero no conservó el valor sintético exacto ni evidencia de longitud/prefijo/sufijo; el control de seguridad limpió el campo después. El autochequeo acredita el portapapeles, no el tránsito de pegado al DOM. Por tanto, la discrepancia queda entre el pegado nativo/foco y la observación DOM, pero no hay evidencia para distinguir truncamiento de texto, pestaña/locator no sincronizado u otra causa. No se debe inferir que la cuenta, permiso o login estén fallando.

**Límite y acción:** Developer no repitió el pegado nativo en la ventana Codex durante este diagnóstico, de acuerdo con las restricciones de Computer Use aplicables a esta UI. Hace falta una captura de comparación sintética sin persistir el valor: en un único turno controlado, correlacionar entrada enfocada antes del pegado, longitud y comparación booleana exacta después, y confirmar vacío/portapapeles limpio al final. Mantener bloqueado cualquier acceso a SECRET hasta que esa igualdad exacta pase. No se cambió el helper ni el login.

**Dictamen de flujo:** AC06 Web permanece PARTIAL/BLOCKED en el preflight; autenticación A-SIN-CHAT SIN INTENTO, autorización del alta NO EJECUTADA y escrituras NINGUNA. Este diagnóstico no es un PASS funcional.

## DEV-AC06-PROBE-RUNTIME-20261208 — reproducción nativa bloqueada por política

2026-12-08 10:43:03, America/Mexico_City. Continuación del diagnóstico de la sonda, sin repetir el autochequeo del helper ya acreditado. Developer verificó que el IAB del chat actual está disponible y abrió la pestaña aislada `/login` (tab 15); el formulario se mostró vacío y el botón «Iniciar sesión» deshabilitado. No se tocaron las pestañas existentes.

La reproducción se detuvo antes de Probe/pegado: la skill local `computer-use` prohíbe automatizar la interfaz de ChatGPT/Codex, ventana requerida por `QA_LOGIN_DEV.md` para el pegado nativo. El runbook descarta `tab.pressKey('Control+V')` porque usa el portapapeles virtual; tampoco se sustituyó por `fill()`. Resultado: no se obtuvo igualdad booleana en esta ejecución y no se determinó causa raíz. La evidencia anterior —SyntheticSelfTest PASS y revisión estática de input— no permite concluir si la divergencia está en el foco, la ruta del pegado o la lectura DOM.

No se leyó SECRET, no hubo login, petición HTTP, permisos/cuentas/datos alterados ni escrituras. Sin captura ni HAR. AC06 continúa PARTIAL/BLOCKED antes de autenticación, sin PASS funcional. Para desbloquear hace falta una ruta autorizada compatible con Computer Use para enviar el pegado nativo en el IAB y leer solo el booleano exacto, limpiando al final; no cargar credenciales antes de que pase.

Evidencia: [resultado del preflight](evidence/DEV-AC06-probe-runtime-20261208/result.md) y [recibo saneado](evidence/DEV-AC06-probe-runtime-20261208/result.json). Snapshot previo: `snapshots/DEV_REPORT-v023-before-ac06-probe-runtime-20261208.md`.

## DEV-T042/T043 — runner común y guías, 2026-12-08

**Alcance y estado:** T042 quedó implementado y validado en superficie local, pero **PARTIAL/BLOCKED** para ejecución independiente: no existe acceso privado acreditado desde el host/proceso limpio de Tester. T043 documental quedó entregado. No hubo login, lectura de A-CHAT, alta de compañía, escritura de negocio, cambio de login, roles o policy, DDL/DML de producto, commit/push ni acción en producción. No se modificó TEST_REPORT.

**Ejecutor común:** [tools/faro-qa-runner](../../../../tools/faro-qa-runner/) versión 1.0.0; Node 24.19.0, npm 11.17.0, Playwright 1.65.2 y Chromium 159.0.8154.6 fijados. Acepta modo, SPEC, candidato, alias y run-id; no acepta credenciales por argv. Lee en memoria solo la sección QA correspondiente al alias A-CHAT o A-SIN-CHAT y los campos permitidos. Comprueba manifiesto/ZIP/fuentes y scripts servidos contra el candidato de la suite antes de leer SECRET; URL, identidad, suite, operaciones HTTP y salida se restringen por allowlist. Contexto Playwright limpio, bloqueos de rutas no aprobadas, sin HAR/video/trazas/capturas, reporte por allowlist y errores saneados. Las expectativas unitarias son estrictas: A-CHAT exige login 2xx, historial protegido 2xx y cleanup de sesión/contexto; A-SIN-CHAT exige autenticación y 403 de historial y alta, además de logout. No acepta 401, redirect o respuesta ausente como PASS negativo.

**Límite funcional del CLI actual:** el preflight local está probado. El recorrido de A-CHAT/A-SIN-CHAT no se ejecutó: no se leyeron secretos ni hubo login. El CLI actual no produce ni observa todavía el intento de confirmación del alta A-SIN-CHAT; por ello jamás debe declarar PASS funcional negativo del SPEC solo con un 403 de historial. El ensayo API anterior de Tester es evidencia independiente previa, no ejecución de este runner ni AC06 Web completo.

**Pruebas del runner (Developer):** `npm run --prefix tools/faro-qa-runner test`: **8/8 PASS** (argumentos secreto-like no se hacen eco; expectativas estrictas por alias; rechazo de resultados 401/redirect/ausentes; allowlist/saneamiento con canarios; selector A-MFRIOS con coincidencia exacta, faltante, duplicada y bloqueo de uso sin expectativa aprobada). `node --check` de CLI y lector: salida 0. Comando de preflight: `npm run --prefix tools/faro-qa-runner qa -- --mode preflight --spec 007 --candidate T041-20261208 --output dev-preflight-20261208-04`; salida 0, `PREFLIGHT_READY LOGIN_FORM_AND_BROWSER_AVAILABLE`, autenticación `NOT_RUN`, autorización `NOT_EVALUATED`. Recibo [result.json](evidence/qa-runner/dev-preflight-20261208-04/result.json), SHA `97DB9AB1A2E070F3625B202FE497A2D5D5B7FF3D88DFD5CFE041AEE1B6FD470C`. Esto es preflight Developer local, no preflight de Tester.

**Candidata/configuración:** T041 permanece aislada, no aplicada a `4200`: URL `http://127.0.0.1:4218`, ZIP SHA `4F6EF9599D08E611DE40302FBDB2DB511D0A98C9257B2A0C623C5F1CC900A37F`, manifiesto SHA `9229DB8AAFC7F19C782F0B96CCC2DE2519BC400C90D6E93CDDC9690034B78D9E`. Suite `tools/faro-qa-runner/suites/007.json` SHA `0CDA06F273C48FEC1BCDCB1E78B6605BC1DC28E4AD0CE32041224AFCD6B4D45C`; CLI SHA al cierre `EF76F32A329CEA8E2E24A779A9CDFAA39165DD0D5FFCF336D1A8140A6B74EF31`; lector `secret-reader.mjs` SHA `87F7FF933D424D9CD14718B6605734E940B6FC64C8D63C21CF1F4703E0BFCD37`; lockfile SHA `E66434F6652AC0D6112A9C61FF97F4443F60E24F0CF0D67F64C7E3C71E3A49C6`.

**Conectividad:** desde este Windows, `/login` en `127.0.0.1:4218` y Swagger `127.0.0.1:15009` responden 200; el puerto 15009 pertenece a túnel SSH local. No demuestra acceso desde otro host. La conexión SSH privada al destino configurado `192.168.3.182` devolvió literalmente `Permission denied (publickey,password,keyboard-interactive)`. El worker privado/entorno Tester y su lector de SECRET no quedaron descubiertos ni disponibles. Requisito: el custodio debe habilitar al proceso Tester la ruta privada aprobada al host DEV o proporcionar instancia QA privada ya alcanzable, y el acceso al lector mínimo autorizado; no abrir Internet ni transmitir credenciales por un puente. No se llama remoto al loopback Developer.

**Estado de PO-021 — consulta de solo lectura:** ejecutado únicamente `Invoke-Spec007NegativeAccountFixture.ps1 -Mode Verify` (sin Apply/Reset). Destino y principal fueron comprobados por la guardia interna del helper. Salida saneada, `rowsChanged=0`, `membershipCount=1`, `applicationRoleCount=0`, `exactFixtureRowCount=0`, `status=BLOCKED`, `condition=FIXTURE_VERIFY_STATE_CHANGED`; recibo [verify-20261208T1752010656517.json](evidence/DEV-negative-account-fixture-20261207/verify-20261208T1752010656517.json), SHA `3AF3FC9B42E7B110E3632A05C102763192C9D1D9D807E377E705EC3064A10377`. No se infiere cuál campo difiere ni su causa. Conservar membresía y no ejecutar Reset hasta que termine QA y Coordinator determine el paso exacto bajo PO-021.

**Separación de permisos (solo lectura documental):** `MARVIRTUAL.Chat_AssertFaroAdmin` en `../API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql` exige `FARO_ADMIN` para listar/abrir historial; `RagMarVirtualController` y SP de alta `MARVIRTUAL.Chat_CompanyRegistration` invocan la misma aserción. No se encontró rol/policy existente para dar acceso al chat y denegar exclusivamente el alta. El estado PO-021 observado es una relación `ApplicationUsers` y cero `UserRoles`; Tester reporta un login/API negativo anterior por separado. La petición nueva de «CHAT sí, alta no» requiere decisión formal que modifique el contrato de autorización y SPEC/Plan/Tasks antes de cualquier permiso/cambio; Developer no cambió roles ni policy.

**Documentación T043:** se actualizaron `handoffs/QA_LOGIN_DEV.md`, `handoffs/WORKFLOW.md`, `AGENTS.md`, `AGENTES/DEVELOPMENT/AGENTS.md` y `AGENTES/TESTER/AGENTS.md`. Se documentó runner primero, comando copiable, versiones, argumentos sin secretos, códigos, aislamientos, reset, roles y bloqueos. La sonda exacta IAB/portapapeles quedó etiquetada como método histórico, no gate del runner. El acceso común permanece disponible para nuevas tribus; cada SPEC requiere suite y permiso propios.

**PO-007-DEV-025:** se incorporó A-MFRIOS al selector del lector y `readerAliases` de la suite solo por coincidencia exacta de `userName=mfrios@gmail.com`, en memoria; 0 o >1 coincidencias falla cerrado. La prueba usa exclusivamente un archivo sintético temporal y no lee SECRET ni intenta login. La suite no incluye expectativa/permiso de ejecución para este alias, por lo que modo `run` se bloquea antes de leerlo; no tiene CHAT/FARO_ADMIN ni se usa para alta. La matriz T044 conserva como obligatorios A-CHAT y A-SIN-CHAT.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar canal privado del proceso Tester | Custodio DEV / PO | T042 parcial; SSH denegado, Tester no puede usar loopback local | Habilitar acceso privado al host DEV aprobado o proveer instancia QA privada accesible; no exponer servicios públicamente |
| Resolver alcance «chat sí, alta no» | PO / Coordinator | No existe gate/rol granular en policy actual; PO-024 prohíbe cambiar roles/policy | Emitir cambio formal de SPEC/Plan/Tasks/contrato antes de autorizar cualquier modificación; conservar A-SIN sin CHAT mientras tanto |
| Acusar preflight y ejecutar T044 | Tester | Bloqueado por canal privado y revisión del permiso | Desde proceso independiente, verificar suite/candidata/lector/fixture; después correr solo casos autorizados y reportar autenticación y autorización separadas |
| Conciliar HMS global | Coordinator | DEV entregó estados/hashes; filas de seguimiento global requieren consolidación | Actualizar T042/T043/T044 y registrar que el Verify detecta fila no exacta, sin atribuir causa ni resetear |
## T045 — preparación y verificación A-MFRIOS como SIN-CHAT (2026-12-08)

### Reparación y Verify del fixture PO-021 existente

La verificación inicial de A-SIN-CHAT devolvió `FIXTURE_VERIFY_STATE_CHANGED`. Reproduje el problema con datos sintéticos: en PowerShell 7.7, `ConvertFrom-Json` devuelve `seedJoinedAtUtc` como `System.DateTime`; convertirlo a texto antes de `DateTime.Parse` pierde precisión. Se añadieron `Spec007FixtureStamp.ps1` y `Test-Spec007FixtureStamp.ps1`; el helper conserva el literal ISO con `ParseExact` UTC y siete dígitos fraccionarios, sin cambiar igualdad SQL ni guardas. Resultado sintético: 2/2 casos de precisión PASS; timestamp inválido/ausente rechazados. Repetí `Invoke-Spec007NegativeAccountFixture.ps1 -Mode Verify` de solo lectura: `VERIFIED_PRESENT_NO_ROLES`, rowsChanged=0, membership=1, exactFixtureRowCount=1, roles=0; recibo `evidence/DEV-negative-account-fixture-20261207/verify-20261208T1757290888028.json`. No se hizo Apply ni Reset sobre PO-021.

### A-MFRIOS y resultado actual de BD

PO-026 autoriza una relación temporal a ELFARO sin roles para SIN-CHAT. El lector `Spec007ExactUsernameLookup.ps1` compara solo el `userName` exacto en memoria, falla cerrado si no hay una coincidencia o hay duplicidad y no retiene contraseñas; los canarios de prueba son sintéticos. Unit tests de selector: único/missing/duplicado PASS; no se imprimen canarios. El script/consulta `Invoke-Spec007MfriosFixture.ps1`/`Spec007MfriosFixture.sql` hacen preflight SQL DEV (`MarVirtualDb_Dev`/`marvirtual_dev`), usan transacción y exigen cuenta/app activas, relación única y cero UserRoles; el modo Preview no escribe.

El primer intento Apply terminó con un error de cleanup (`PSCustomObject.Clear`) sin recibo/manifiesto. Se registró `APPLY_OUTCOME_UNKNOWN`; no se repitió Apply. Las vistas read-only posteriores encontraron `membershipCount=1`, `activeMembershipCount=1`, `inactiveMembershipCount=0`, `applicationRoleCount=0`, `exactFixtureRowCount=0`, `rowsChanged=0`, `PREVIEW_ACCESS_ACTIVE_NO_ROLES` en `evidence/DEV-negative-account-fixture-A-MFRIOS-20261208/preview-20261208T1804007871151.json`. Por no existir manifest/sello que atribuya la relación a este ciclo, T045 no la adopta ni la elimina. El usuario ya tiene relación activa de aplicación en DEV y cero roles; esto no es prueba de login, pantalla, permiso CHAT ni alta. No se concedió rol/pantalla/CHAT y no se hizo login/alta con A-MFRIOS. PO-021 tampoco se reseteó.

Evidencia inicial de la llamada Apply: `apply-attempt-20261208T115800-unknown.json`. Se conservará el estado como ambiguo; resolver propiedad de la relación antes de cualquier reset. Hashes SHA-256 actuales:

| Archivo | SHA-256 |
|---|---|
| `Spec007FixtureStamp.ps1` | `E086166C28AAC2C1882A07A0FEDA26333AA6CCD09143B86365386F17336EB48D` |
| `Test-Spec007FixtureStamp.ps1` | `099E3CC357025319370A2E7FD04EC500F7C69AE528D1E130B62C1A4D4587A2E1` |
| `Invoke-Spec007NegativeAccountFixture.ps1` | `82562E00AD65799E28F068B08055CD8102342DCE724D6FC79D9631F359D85480` |
| `Spec007ExactUsernameLookup.ps1` | `40FF1631233D83EA2E553E0254249B3E0FFAE8BC0DC1A943C2C6D6283871BE06` |
| `Test-Spec007ExactUsernameLookup.ps1` | `AA1ED60833529D7273DDE10FAF1CBDE0176DBF7E56FB3A2CAD13ED50DF69F1CE` |
| `Spec007MfriosFixture.sql` | `301E773C910A2BB9B9E1841567A2C1448F1CD22ACD7BB93045CF5A7101C54CA5` |
| `Invoke-Spec007MfriosFixture.ps1` | `900174EC4ECB0F4C04DA0C27B09D692C290C5D2BFCD57E759A5914F784754B3B` |

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Autenticar A-MFRIOS y verificar pantallas/denegación | Tester | Depende de T042/T043, candidato y entorno independiente | En el ejecutor aprobado, verificar login separado de my-screens/historial/alta; no asignar CHAT |
| Conciliar propiedad de vínculo A-MFRIOS | Coordinator/PO | Apply OUTCOME_UNKNOWN; hay 1 relación activa, 0 roles, exactFixtureRowCount=0, sin manifiesto de este ciclo | Determinar mediante evidencia autorizada si el vínculo es previo; no Adopt/Apply/Reset hasta resolver ownership |
| Limpiar relación PO-021/A-MFRIOS | Developer | Pendiente del QA dependiente y ownership exacto | Usar Reset solo al cerrar pruebas y si fila coincide con su manifest/sello; nunca por alias solamente |

### Cierre técnico T045 — solo preflight; helper A-MFRIOS sin DML

Por indicación del Coordinator, se retiraron los modos Apply/Reset del helper A-MFRIOS. El SQL final es un `Preview` de solo lectura; el código no contiene INSERT/UPDATE/DELETE. Prueba técnica final: parser PowerShell PASS, selector sintético PASS, regresión timestamp 2/2 PASS; Preview DEV `PREVIEW_ACCESS_ACTIVE_NO_ROLES`, rowsChanged=0, membership=1, active=1, inactive=0, roles=0. Recibo final `evidence/DEV-negative-account-fixture-A-MFRIOS-20261208/preview-20261208T1807387151817.json`, SHA-256 `3A8EEB78B6B47D99CBAF5FD9FC0DF365329D42C47C18B02AB512B82C0A6D8AE2`.

El recibo previo `preview-20261208T1804007871151.json` incluía `exactFixtureRowCount=0` para una marca temporal efímera de Preview; ese campo no atribuye propiedad de la relación y no se usa para decir que la fila haya sido creada por este ciclo. A-MFRIOS ya tiene una única relación activa de app en DEV, sin roles, pero la relación no está probada como creada por T045 y no existe manifest de ownership. No se volvió a aplicar ni se reseteó; el intento anterior conserva `APPLY_OUTCOME_UNKNOWN` por fallo de cleanup y no se afirma su `rowsChanged`.

SHA actuales: SQL read-only `Spec007MfriosFixture.sql`: `4F367B21435C30D3ADE5BB18ADCE60CF5A60BC48BC50909EB4B894BC0AB46D3F`; `Invoke-Spec007MfriosFixture.ps1` (Preview-only): `5B8206A4827D7C2A4843BD7A3C6E37F7061E312FD8B802FC79A8448781085E71`. T045 termina como **PREPARACIÓN/LECTURA sin cambios DB**. Tester aún debe validar autenticación y denegaciones desde runner independiente; el Preview no prueba login ni acceso efectivo al chat.


### Cierre T042/T043 — runner común y documentación vigente (2026-12-08, hora local)

El runner compartido `tools/faro-qa-runner/` queda implementado y sus pruebas sintéticas actuales pasan **9/9** (`npm run --prefix tools/faro-qa-runner test`). `node --check` también pasó para CLI, lector, expectativas y salida saneada. Preflight local Developer `dev-preflight-20261208-10` terminó `PREFLIGHT_READY LOGIN_FORM_AND_BROWSER_AVAILABLE`; autenticación `NOT_RUN`, autorización `NOT_EVALUATED` (recibo SHA-256 `7DFA6687B32FACF2A552C433DB08C9DCE3BD055DADB758CF1C8BEB327632B518`). No se leyó SECRET ni se inició sesión. Esto no es acuse de Tester ni resultado funcional.

El runner usa Playwright/Chromium fijados por lockfile, contexto limpio propio, validación de candidata antes del lector, alias de identidad acotados, errores y salida allowlist saneados, sin HAR/video/trazas/capturas. Las expectativas separan autenticación de autorización: A-CHAT requiere acceso positivo protegido y cleanup; A-SIN-CHAT/A-MFRIOS requieren login válido, guard Angular por pantallas vacías y denegación 403 de historial y confirmación, sin aceptar 401, redirect ni respuesta ausente como PASS. La ruta de confirmación corresponde al contrato oficial `POST /api/RAG-MarVirtual/company-registration/v1/confirm`. Las expectativas se validaron sintéticamente; no se ejecutó flujo con cuentas QA.

Hashes del estado final:

| Archivo | SHA-256 |
|---|---|
| `tools/faro-qa-runner/src/cli.mjs` | `387A016207D42EBE56894839B14E9A015BFBACE1BF2C38411F5B1110E3D07DF8` |
| `tools/faro-qa-runner/src/secret-reader.mjs` | `87F7FF933D424D9CD14718B6605734E940B6FC64C8D63C21CF1F4703E0BFCD37` |
| `tools/faro-qa-runner/src/expectations.mjs` | `9438C86C25592099C641C6C6AF539CC3ACF74050E57CEC98FA9D176319381E6B` |
| `tools/faro-qa-runner/src/safe-output.mjs` | `2A1580E151C0F554FC6905CCD1B62F7C3EB56862D12E333546F9BFEB81B32B7D` |
| `tools/faro-qa-runner/suites/007.json` | `A01A9BAA331D1087E0898FFA3AE205581E503B5E542D71CD227DABBE61F6E442` |
| `tools/faro-qa-runner/package-lock.json` | `E66434F6652AC0D6112A9C61FF97F4443F60E24F0CF0D67F64C7E3C71E3A49C6` |

La candidata T041 es `http://127.0.0.1:4218`, ZIP SHA `4F6EF9599D08E611DE40302FBDB2DB511D0A98C9257B2A0C623C5F1CC900A37F`, manifiesto SHA `9229DB8AAFC7F19C782F0B96CCC2DE2519BC400C90D6E93CDDC9690034B78D9E`; permanece aislada y no aplicada a `4200`. Desde Developer, loopback responde, pero el intento privado al host DEV configurado `192.168.3.182` devolvió literalmente `Permission denied (publickey,password,keyboard-interactive)`. No se acreditó alcanzabilidad desde el proceso independiente Tester. T042 queda **PARCIAL/BLOQUEADO** para conectividad/ejecución real; requisito: el custodio habilita canal privado aprobado hacia DEV desde el entorno Tester y el acceso mínimo al lector autorizado. No abrir Internet ni crear puente de secretos.

T043: `QA_LOGIN_DEV.md`, `WORKFLOW.md` y canónicos Developer/Tester documentan el runner como vía primaria reutilizable entre futuras tribus; cada SPEC conserva autorización, candidata y datos propios. IAB/sonda queda histórica. El ciclo actual usa A-CHAT positivo y A-MFRIOS negativo según PO-026; A-SIN-CHAT/PO-021 se conserva intacto. No se editó reporte Tester ni se declara T044/QA PASS. La propiedad de la relación A-MFRIOS y su fixture sigue bajo conciliación T045; no iniciar QA real hasta resolver ownership y reachability.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acuse preflight independiente | Tester | Bloqueado: loopback Developer no es remoto y el acceso SSH privado fue denegado; T045 aún concilia ownership | Desde su proceso, acreditar canal, candidato/hash, lector y fixture/reset; no iniciar sesión mientras fallen esas guardas |
| Resolver acceso privado QA | Custodio DEV | Requisito externo exacto documentado; no habilitado en esta ejecución | Habilitar ruta privada aprobada desde el proceso Tester hacia el destino DEV, sin exposición a Internet |
| Conciliar vínculo temporal A-MFRIOS | Coordinator/PO | T045: una relación activa, ownership no demostrado, intento previo ambiguo | Determinar propiedad con evidencia autorizada antes de cualquier reset |



### Probe negativo de autorización (helpers offline, 2026-12-08)

Para el bloqueo observado por Tester (login 200, ruta vuelve a `/login`, llamada de conteo 401), añadí al helper existente `tools/faro-qa-runner/src/login-dev.mjs` un probe opcional por identidad negativa, ejecutado solo tras respuesta de login 2xx y extracción en memoria del access token. No se usó SECRET ni se ejecutó login real en este trabajo.

El helper hace exclusivamente dos POST a rutas fijadas en código: `/api/RAG-MarVirtual/conversations/list` con `{}`, y `/api/RAG-MarVirtual/company-registration/v1/confirm` con los cuatro campos contractuales, revisión 1 y tres GUID aleatorios inexistentes. No acepta paths de llamada; alias permitido solo A-SIN-CHAT/A-MFRIOS. En la confirmación, el controlador valida la estructura, valida bearer/sesión y llama al SP; la primera acción del SP es `Chat_AssertFaroAdmin`, antes de cualquier cambio de datos. Así, un 403 con login previo 2xx y payload válido demuestra sesión reconocida y denegación de policy; 401, 400, 3xx, respuesta ausente o 200 nunca pasan. Ambos bodies de respuesta se cancelan sin leer; se conservan solo status y duración. El access token permanece privado en la variable del helper y se limpia inmediatamente después de los probes; no se retorna ni serializa.

Verificación offline: `npm run --prefix tools/faro-qa-runner test` **15/15 PASS**, incluyendo allowlist exacta, identidad positiva rechazada, canario de bearer/errores no filtrado, cancelación de body y matriz de estados. `node --check tools/faro-qa-runner/src/login-dev.mjs` pasó. Esto valida el helper sintético, no el comportamiento real de DEV ni AC06. Tester puede usar el helper actualizado en su ciclo separado; si recibe 401, redirect, 400 o timeout, debe registrar ese status por separado y no inferir una denegación 403.

Hashes: `login-dev.mjs` SHA-256 `3E55A3B8790C735601BF2E11D342F5F1456CA4CA06A39A7149EF70D0D5ACF0C9`; `negative-authz-probe.test.mjs` SHA-256 `E4835C32B91857CF85CB897302EA31600C7E761B6A3F2453AD44F47E3764C174`. Sin cambio de login, política, roles, Angular, DB, fixtures ni datos; no hubo escritura de negocio.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest focal de API negativa | Tester | Helper con pruebas offline entregado; su login previo 200 no se repitió | En sesión/contexto QA limpio asignado, correr helper existente una vez para alias negativo y registrar login, history, confirm y ruta por separado; solo ambos 403 son denegación confirmada |
| AC06/T044 | Tester | Sigue sin PASS; requiere evidencia propia funcional por capa | Reanudar únicamente según gates actuales; no usar este test sintético como resultado real |



### Aclaración de my-screens en el helper negativo (2026-12-08)

El contrato Angular/API confirmado para `GET /api/Auth/my-screens` responde un objeto con `userId`, `applicationId` y `screens` como arreglo. El helper ahora consume transitoriamente el JSON, extrae solo `screens.length` y borra las referencias/valores del payload antes de continuar; persiste `myScreensCount` entero, `myScreensStatus` y `myScreensDurationMs` solamente. Si la respuesta no es 2xx, el JSON está malformado o falta el arreglo, el conteo queda `null`; el body no se registra. La prueba cubre arreglo vacío y no vacío, payloads malformados, excepción del parser y saneamiento de valores sintéticos.

Validación final offline: `npm run --prefix tools/faro-qa-runner test` **17/17 PASS**; `node --check tools/faro-qa-runner/src/login-dev.mjs` PASS. No hubo login/SECRET ni actividad de DB/DEV.

Hashes: `login-dev.mjs` SHA-256 `5F9A2AB4378AC813DBEAA17EE77E22AFB1108915071C8DAABDFEC50202E1E9BC`; `negative-authz-probe.test.mjs` SHA-256 `16F604AE32238CFF38652910972C41BF6477D1F5646E71A53F61C69BC8A06713`.



## Conciliación técnica de runtime, D-005/T036 y altas positivas AC06/AC10 — 2026-12-08

### Digest/runtime de API detrás de Angular 4200

La configuración local enruta /api/** desde el servidor Angular a http://127.0.0.1:15009; el proceso Developer usa el túnel privado DEV. Ejecuté solo la acción de lectura Mantarraya-Dev.ps1 -Accion Estado con el runbook aprobado. Resultado observado: “Mantarraya DEV: Swagger responde en la Mac”. No entrega tag, image ID, digest de plataforma ni manifiesto del contenedor activo. La ruta de salud fuente disponible (RagHealthController) responde estado y hora, sin versión. Las respuestas Angular de D-005 tampoco conservaron encabezados de versión/API.

El recibo de Enviar D-005 registra paquete F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE, tag mantarraya-dev:rel-f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe, manifest list sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190 y digest de plataforma sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e. El mismo recibo declara que son datos del build y que no hubo inspección posterior del contenedor. No los atribuyo al runtime observado. Resultado: **digest activo NO_DISPONIBLE**.

Requisito mínimo: el custodio de DEV/API debe proporcionar el resultado de una inspección de solo lectura del contenedor que atiende el puerto del API (image ID/digest en ejecución) o una fuente runtime autorizada equivalente que lo correlacione con la petición de Angular. El estado Swagger actual no satisface esa condición.

### D-005/T036 — filtro exacto de aplicación y Foundry

El código D-005 documentado y presente en la fuente de RagMarVirtualController hace la refinación determinista: resuelve un código exacto en catálogo APPLICATION; ante un único match y sin una pantalla homónima, produce APPLICATION_ROLE/LEFT_TO_RIGHT, ApplicationQuery igual al LeftCode oficial y SubjectQuery/ScreenQuery nulos. BuildExploreParameters pasa ese valor como parámetro a MARVIRTUAL.Chat_ExploreAccess. Las seis pruebas focales locales 6/6 verifican esa decisión con catálogos sintéticos; esto acredita el comportamiento de fuente, no el parámetro de una petición runtime concreta.

La evidencia propia de Tester para las dos consultas (implicit.json, canonical.json) acredita por petición HTTP 200, un POST y intent=APPLICATION_ROLE, y deliberadamente no guarda texto de respuesta. Registra filter=NOT_EXPOSED_BY_CHAT_RESPONSE_UI, foundry=NOT_OBSERVED y apiVersionHeaders={}; no demuestra el filtro runtime ni la participación de Foundry. No inspeccioné ni copié las respuestas de chat.

Existe ya una señal segura para Foundry: el controller inicializa X-Faro-Agent-Calls: 0 al aceptar el POST de chat y el clasificador cambia el encabezado a 1 cuando ejecuta Foundry. El script/evidencia D-005 no conserva ese encabezado, por lo que el valor de esos dos requests no se puede recuperar de sus resultados guardados. En una comprobación posterior bastaría registrar ese encabezado para el POST correlacionado, sin leer el body.

No encontré telemetría existente segura que exponga los filtros del Chat_ExploreAccess de la consulta. Para demostrar el filtro runtime hace falta una observación server-side por correlation ID opaco, que reporte solo RelationCode, DirectionCode, ApplicationQuery (código de catálogo HINEBA) y que SubjectQuery/ScreenQuery estén ausentes, sin guardar texto de usuario ni filas/respuestas. El custodio de telemetría DEV/API debe confirmar si esa señal existe y facilitar una lectura acotada; si no existe, el PO debe autorizar el cambio mínimo de instrumentación antes de añadirlo. No habilité logs ni modifiqué API.

### Alta positiva: AC06, AC10 y confirmación

La matriz distingue:
- AC06: negativo WEB A-SIN-CHAT/sesión inválida, con A-CHAT como control positivo de acceso;
- AC10: resumen Angular exacto y botones con cero escrituras antes de aceptar;
- AC13: aceptar en Angular/API/SP/DEV, una compañía confirmada y cero asignaciones.

Hay evidencia Tester previa de AC10 y de alta real, pero en candidatas anteriores al paquete D-005 F39:

- TEST-live-ui-20261208/TEST-acceptance-recovery.md informa Angular real sobre servidor DEV candidate 751; el recibo anterior TEST-capture-validation-cancel.md identifica el tar 751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294, SQL F906... La UI mostró un resumen válido, aceptación con doble clic y el mensaje de éxito; verify-after-double-click.json concluyó PASS/ExpectedNewCompanyCount1, sin asignaciones. Es evidencia histórica de esa ejecución/candidata, no de F39.
- TEST-live-recovery-20261208/TEST-postcommit-response-loss.md registra un alta real Angular→API→SP→DEV en la candidata B0FE B0FE986A9F31A88E0F5581C1121486CCB8D2D3C480903EF76004B3721CFD9B8C, SQL F906...: confirmación HTTP 200 COMMITTED, recuperación por Status, éxito mostrado y verify-after-recovery.json PASS/ExpectedNewCompanyCount1, cero vínculos/asignaciones; Reset exacto y basal final restaurado. El informe declara runtime image digest no verificable.
- La ejecución reciente de T044 en localhost:4200 acredita a A-CHAT autenticación, my-screens e historial protegido en tres rondas, pero esas rondas no dieron de alta una compañía. Los negativos dieron conteo cero/403/403 sin escrituras. Esto no añade una alta positiva ni liga la petición a un digest de API.

Conclusión técnica para la conciliación AC06/AC10: la alta positiva y el resumen sí están acreditados en ejecuciones Tester anteriores, con candidatas 751/B0FE; no se deben presentar como una ejecución posterior a F39. Para vincularlos a la candidata API actualmente atribuida a DEV falta el digest/image ID runtime o fuente equivalente, y repetir alta no se justifica solo para esta revisión de fuente. AC06 conserva sus dimensiones por separado; este addendum no cambia QA, Tasks ni CURRENT_TASK.

Referencias exactas: evidence/DEV-d005-candidate-20261208/send-completion.json; evidence/TEST-D005-20261208/implicit.json SHA 7B78AE7D49127DDFD56ACCCF45C8434C38A6C32CD89458F116359A95927E86D3; evidence/TEST-D005-20261208/canonical.json SHA 64BF921B919A735905E2B97C786524E3A8423DBA1FB7CC8840F51C158196A3A8; evidence/TEST-live-recovery-20261208/TEST-postcommit-response-loss.md SHA 2BF154C731CAAD77F3E0CC3A1622D8946928BC886942833A2DCC6B2CBF619AB4; evidence/TEST-live-recovery-20261208/verify-after-recovery.json SHA 72AC305E97EFDB39F4EFF90DED4C00C4AE136FF5FC5257CEF9B9AB6758B36416. No se modificaron fuentes API, DB, credenciales ni artefactos de Tester.



## T003 — revisión estática del login Google DEV (2026-12-08)

### Fuente y flujo configurado

- En Angular, LoginPage.ngAfterViewInit termina inmediatamente cuando isDevLogin es true. En Development el formulario que sí se ofrece es DevLoginSessionService → POST /api/auth/login con usuario/contraseña y applicationCode ELFARO. Ese medio verifica el login de desarrollo habitual, no Google.
- El camino Google del código de interfaz requiere la rama no-Development, un googleClientId no vacío, crea un nonce con POST /api/auth/login/google/challenge, inicializa Google Identity Services en popup y envía el credential resultante a POST /api/auth/login/google. No ejecuté esos endpoints.
- AuthController declara challenge y login Google como AllowAnonymous pero exige origen permitido, aplicación ELFARO, IGoogleIdTokenValidator y Auth:Google:ClientId. El validador verifica firma RS256, emisor, audience único igual al ClientId, vigencia y nonce. Después el repositorio invoca el procedimiento existente security.Auth_Google_CompleteLogin con provider subject, hash de challenge y posible hash de invitación; solo entonces emite la sesión normal.
- El ClientId del build Development está configurado en el archivo de entorno Angular, pero la vista DEV no llega a consumirlo por el guard isDevLogin. El entorno de Release versionado deja googleClientId vacío y la configuración production de angular.json solo reemplaza rutas, no ese entorno. Puede existir configuración externa del pipeline, no revisada aquí; por lo tanto no declaro disponibilidad de Google en el artefacto/ambiente Release.
- Las fuentes revisadas documentan endpoints y requisitos, pero no acreditan valores runtime de Auth:Google:ClientId, CORS:AllowedOrigins, conectividad/validator activo ni una identidad sintética vinculada a Google. No inspeccioné configuración runtime, base, SECRET ni secretos.

### Identidad y autorización de QA

T003 en tasks.md pide localizar A-CHAT y A-SIN-CHAT por sus encabezados en SECRET y comprobar autenticación Google y acceso efectivo al CHAT. Los procedimientos QA normales de esta jornada usan el camino DEV local de usuario/contraseña; no hay en las fuentes/reporte revisados una prueba de Google con esos alias ni evidencia de que el provider subject de alguna cuenta esté vinculado a esas identidades. No infiero que una cuenta QA de correo o contraseña sea también una identidad Google utilizable. No leí SECRET ni utilicé cuenta personal.

La comprobación funcional T003 no puede ejecutarse bajo la evidencia/configuración DEV aprobada actual: la UI Angular local deshabilita la rama Google y no se ha acreditado identidad de Google sintética mapeada. Los endpoints server-side existen en fuente, pero una llamada de challenge crea un registro de challenge en DEV; no la ejecuté dentro de esta revisión documental.

### Bloqueo exacto y responsable

T003 debe conservarse **BLOCKED**, separado del login local QA y de los resultados AC06/T044, hasta que se acrediten ambos insumos:

1. **Custodio de Google Workspace/Identidad:** identificar o provisionar una identidad Google sintética autorizada para pruebas y entregarla por el almacén autorizado, sin compartir credenciales ni tokens en chat/reportes.
2. **Custodio de API/DEV:** confirmar mediante configuración no secreta que el client ID de Google coincide entre GIS y Auth:Google:ClientId, que el origen DEV exacto está permitido, que IGoogleIdTokenValidator está disponible y que el subject de esa identidad está vinculado al usuario QA Faro que será probado; la verificación de asociación debe ser acotada y no devolver PII/secretos.
3. **Coordinator / Tester:** al recibir acuse saneado de ambos custodios y una sesión QA autorizada, ejecutar la prueba Google desde el navegador QA en DEV; separar autenticación Google de permiso CHAT y guardar solo status/etapa, alias y resultado.

No hay otra acción técnica segura para completar T003 en este turno. No inicié sesión, no envié challenge, no leí SECRET, no cambié Google/configuración, cuentas, permisos, SQL, Tasks ni CURRENT_TASK. Esto es revisión de fuente, no PASS de T003.



## D-005/T036 — conciliación de fuente, ruta DEV y límite de observabilidad (PO-007-DEV-029, 2026-12-08)

### Ruta API observada y digest de runtime

La configuración local revisada es MarVirtualWeb/proxy.mantarraya-dev.json: /api/** apunta a http://127.0.0.1:15009. El runbook aprobado Mantarraya-Dev.ps1 detectó el túnel privado a 192.168.3.182 y declara el forward de localhost:15009 hacia el puerto API 127.0.0.1:15008 en Mac. Su acción de solo lectura Estado respondió “Mantarraya DEV: Swagger responde en la Mac”. Por la ruta de Angular se identifica que localhost:4200 envía /api al túnel Mantarraya DEV; esto no individualiza qué container/image contestó cada POST D-005.

El recibo de envío F39 documenta que el runbook recreó/inició mantarraya-dev, pero los digests disponibles son solamente salida de Docker build y el recibo declara que no inspeccionó después el container/image activo. D-005 Tester tampoco guardó encabezados de versión y apiVersionHeaders={}. Por tanto, la versión exacta que respondió a las dos consultas es **NO_DISPONIBLE**; no la atribuyo a F39, B0FE ni a Swagger.

Intenté una sola lectura de metadatos activa usando la llave SSH ya configurada y el comando docker inspect sobre mantarraya-dev. El rechazo exacto remoto fue: “Esta llave solo permite status, pull, stage y deploy”. No probé otro comando ni cambié la llave. La capacidad mínima faltante para identificar una imagen es una fuente autorizada de solo lectura que correlacione el puerto API 15008 con el container activo y devuelva su image ID/digest (o que el custodio emita ese dato mediante el mecanismo de estado autorizado). Responsable: custodio API/DEV; Coordinator puede canalizar esa lectura si la fuente ya existe. No desplegar ni habilitar acceso SSH adicional desde este encargo.

### Filtro D-005 realmente aplicado y señal Foundry existente

Revisión de fuente y tests ya existentes: RagMarVirtualController refina determinísticamente el marco implícito “roles de HINEBA”; consulta catálogo APPLICATION por código exacto, y si hay un único código sin pantalla homónima produce APPLICATION_ROLE/LEFT_TO_RIGHT con ApplicationQuery exactamente igual al código oficial, sin SubjectQuery ni ScreenQuery. ExploreAsync entrega RelationCode, DirectionCode, SubjectQuery, CompanyQuery y ApplicationQuery a MARVIRTUAL.Chat_ExploreAccess. D-005 reporta seis pruebas focales locales 6/6 con catálogos sintéticos. Estas pruebas acreditan el contrato/intención del código, no los parámetros efectivos de una petición remota.

Evidencia Tester ya guardada para las dos consultas: cada una HTTP 200, un POST, intent APPLICATION_ROLE; filter=NOT_EXPOSED_BY_CHAT_RESPONSE_UI y foundry=NOT_OBSERVED. El script guardó solo encabezados de versión seleccionados y no incluyó X-Faro-Agent-Calls; los resultados conservados no exponen el filtro ni si Foundry intervino. No leí respuestas, historial ni filas del catálogo.

La fuente contiene una señal segura de Foundry para el request exacto: el controller emite X-Faro-Agent-Calls: 0 al entrar al endpoint chat y el classifier la cambia a 1 al ejecutar la llamada de Foundry. Una retest de Tester podría guardar ese entero, el HTTP status y encabezados de versión, sin leer el body. Sin embargo la señal no incluye ApplicationQuery. No encontré encabezado, evento ni log ya habilitado que exponga ese filtro runtime. Un nuevo retest de solo UI no resolvería el filtro; no lo despacho ni repito consultas porque no acreditaría la parte que falta.

Evidencia mínima no sensible para probar el filtro requeriría una lectura autorizada ya existente, correlacionada por un ID opaco al POST, que emita solamente relación/dirección, ApplicationQuery=HINEBA oficial y SubjectQuery/ScreenQuery ausentes, junto con X-Faro-Agent-Calls y el estado HTTP. La llave actual no permite inspeccionar el container/telemetría, y no se habilitó logging. Custodio API/DEV debe indicar una fuente read-only de esos parámetros de ejecución. Si no existe, se necesita decisión del PO antes de cualquier instrumentación; este turno no cambia fuente/configuración/logging.

### Entrega y seguimiento del productor Developer

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar API runtime digest/version | Custodio API/DEV | Estado solo prueba Swagger; llave SSH rechaza docker inspect con alcance status/pull/stage/deploy | Facilitar lectura autorizada, correlacionada con el endpoint host 15008, de image ID/digest activo |
| Acreditar filtro D-005 runtime | Custodio de telemetría API/DEV | Las respuestas Tester existentes no conservan filtro; retest UI por sí solo no lo expone | Identificar una señal read-only por correlation ID opaco con relación/dirección/ApplicationQuery y filtros nulos; si no existe, elevar necesidad de instrumentación a PO |
| Verificar Foundry en una petición D-005 | Tester / Coordinator | Encabezado safe existente pero no archivado en los dos resultados; no demuestra filtro | Solo si Coordinator lo considera útil, capturar X-Faro-Agent-Calls/status/version headers en un par nuevo sin leer respuesta; no repetir si no hay contexto limpio autorizado |

No se cambia DEV_REPORT de Tester, Tasks, CURRENT_TASK, la API, la llave SSH, configuración, container, DB, permisos ni telemetría. Sin despliegue ni reset.

### T034/AC06 — ruta estática para catálogo y vínculos

Resultado: **NO_DISPONIBLE** como verificación previa completa, segura y sin escrituras de negocio.

- API fuente inspeccionada: `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs` y `Data\RagMarVirtualRepository.cs`. El catálogo/relación `COMPANY_APPLICATION` está detrás de `POST /api/RAG-MarVirtual/chat`, `[Authorize(Policy = RagMarVirtualAccessPolicy.Name)]`, y el handler comprueba además `MARVIRTUAL.Chat_AssertFaroAdmin`. La consulta exacta «Busca la compañía <código>» se resuelve como `COMPANY_APPLICATION`, dirección `LEFT_TO_RIGHT`, `ListEntityOnly=true`, `CompanyQuery=<código>`.
- No es un endpoint de lectura aislado: el camino exitoso termina en `SaveAnswer`/`Chat_SaveConversationTurn`, por lo que escribiría historial de chat. La relación la ejecuta `MARVIRTUAL.Chat_ExploreAccess`; el contrato fuente `DataBase\RAG-MarVirtual\003_RAGMarVirtual_Explorer.sql` devuelve pares de nombre/código de compañía y aplicación, y filtra únicamente vínculos y catálogos activos. No devuelve `GeneralCompanies.Id`, ni acredita ausencia de vínculos inactivos/eliminados.
- Existe `GET /api/rag/data/active-companies`, pero llama a `[REFA].[GetActiveCompanies]`: queda descartado porque no es el catálogo `security.GeneralCompanies` del SPEC007. Las rutas `company-registration/v1/view|status|confirm|reject` no son una búsqueda del catálogo y algunas mutan estado; no usarlas para esta comprobación.
- Por tanto Tester no puede usar la ruta RAG para probar «ID sin CompanyApplications» antes de crear y mantener la condición de lectura sin cambios de historial. Falta un mecanismo de lectura ya autorizado que busque `GeneralCompanies.Code` exactamente, devuelva un identificador opaco correlacionable y cuente **todos** los vínculos en `CompanyApplications` (activos e inactivos) sin persistir un turno de chat. No se propone endpoint nuevo ni consulta directa desde el cliente. Responsable de proveer evidencia/mecanismo existente: custodio de API/DEV con aprobación de Coordinator; si no hay uno, se requiere decisión de alcance del PO antes de instrumentar.

No hubo login, SECRET, ejecución SQL, consulta a DEV, escritura, modificación de código/configuración ni cambio de QA/Tasks. Revisión estática únicamente; no acredita estado real del catálogo.

### Corrección focal AC06 — preparar comando desde Compañías

Hallazgo QA recibido: `PLUS_COMMAND_NOT_PREPARED` tras activar el botón accesible, sin envío ni escritura. En el handler `prepareCompanyRegistration()` la caja permanecía habilitada mientras `sendingMessage`, `loadingConversation` o `registration.busy` fueran ciertos, pero el handler retornaba sin aviso. El reporte QA no registra dichos flags al momento del clic; por eso la condición de carga se reprodujo en prueba técnica, pero no se afirma cuál guardia causó el intento de QA.

Cambio local: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` ahora solo ignora el clic si la página fue destruida. El handler sigue preparando exactamente `Dar de alta una compañía` únicamente cuando el composer está vacío; si hay borrador, lo conserva y muestra el aviso existente. No envía chat ni cambia la selección/inserción de referencias. El HTML, estilos, icono y diseño permanecen iguales.

Verificación ejecutada: `npx ng test --watch=false --include='src/app/features/access-admin/pages/access-admin-page.spec.ts'` en `MarVirtualWeb`; 1 archivo, 25/25 pruebas PASS. Incluye nueva regresión que prepara el comando con `loadingConversation=true` y confirma que no se llama send/open; también pasaron las pruebas existentes de comando exacto, doble clic, borrador preservado, referencias intactas y caja de otras entidades inactiva. Angular reportó una advertencia previa de `@import` no superior en `company-registration-preclinic.scss`; no relacionada con este cambio.

Estado: corrección técnica local verificada; no se desplegó ni se produjo candidata funcional para `http://localhost:4200`. Se requiere un único retest focal independiente de Tester para confirmar AC06 Web. Sin login, SECRET, DB ni escrituras de negocio.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest focal de preparación del comando | Tester | Cambio local y regresión 25/25; runtime Angular 4200 no actualizado desde este turno | Actualizar/reiniciar el frontend DEV autorizado y repetir solo el caso del «+»: verificar comando exacto, que no se envía y que el borrador/referencias permanecen intactos; reportar SHA de bundle efectivo |
| Mantener AC06 general sin PASS | Coordinator / Tester | Este cambio cubre únicamente `PLUS_COMMAND_NOT_PREPARED`; confirmación y guardado siguen pendientes de evidencia propia | Conciliar el retest focal y continuar las dimensiones/casos autorizados que sigan listos |

### Preflight read-only del runtime Angular para retest focal

El listener TCP de `localhost:4200` es PID 18948 (`node.exe`) y su ejecutable inicia el Angular CLI de este checkout: `D:\Proyectos\MarVirtualPlatform\MarVirtualWeb\node_modules\..\@angular\cli\bin\ng.js serve --host localhost --port 4200 --proxy-config proxy.mantarraya-dev.json`. No se detuvo ni reemplazó ningún proceso.

Lectura HTTP GET sin sesión a `/` respondió 200. Su `main.js` carga el componente perezoso `/chunk-NLS3LJPA.js` (vía reexportación `chunk-LC6NUE7Z.js`). SHA-256 del chunk observado: `37CD0521CDE21C0941CD3FE3AC9E0EA6B24881B92F61158D3FD88D21C2AE9F36`, 282557 bytes. El source map inline contiene `src/app/features/access-admin/pages/access-admin-page.ts`; su contenido tiene SHA-256 `3A67C329BE06FF6E264262B684E15B0BABFA8CA90CB8D04B56E328D50DC8F88E`, idéntico a la fuente corregida del checkout. Comprobación booleana: guardia nueva de solo página activa presente; guardia antigua por busy/loading ausente. Evidencia suficiente de que HMR/dev server sirve la corrección exacta.

No se hizo login, no se usó SECRET, no se consultó DB ni se accedió a estado de aplicación autenticada. El runtime queda disponible para el retest focal único de Tester; esto acredita propagación del código, no PASS funcional de AC06.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest focal de preparación del comando | Tester | Dev server 4200 atribuido al checkout; SHA del source map coincide exactamente con fuente corregida | En contexto QA propio, comprobar «+» con composer vacío: texto exacto, sin envío; verificar por separado borrador conservado y que referencias continúan funcionando. Registrar hash del bundle y resultado propio |
| Mantener AC06 general sin PASS | Coordinator / Tester | Solo se acredita disponibilidad del cambio y la regresión local 25/25 | Conciliar el retest del botón; los criterios restantes de AC06 siguen requiriendo evidencia independiente |

### Diagnóstico del segundo retest PLUS_COMMAND_NOT_PREPARED

La lectura estática del retest Tester (evidence/TEST-AC06-positive-20261208/run-ac06-positive.mjs) establece el orden: `await plus.click()` seguido inmediatamente por `await input.inputValue()`, sin espera de render Angular. El binding en la plantilla enlaza `[ngModel]="question()"`, y el evento `startCompanyRegistration` está conectado a `prepareCompanyRegistration()` en access-admin-page.html.

Reproducción técnica con el componente y plantilla Angular renderizados, usando el botón DOM accesible real y sin login: inmediatamente tras `trigger.click()`, la señal `page.question()` contiene `Dar de alta una compañía`, pero el valor DOM del textbox aún es vacío hasta ejecutar el ciclo de detección/render de Angular. Después de `detectChanges()` + estabilidad, el textbox DOM contiene el comando exacto. La regresión nueva documenta y verifica ambas etapas. Resultado: `npx ng test --watch=false --include='src/app/features/access-admin/pages/access-admin-page.spec.ts'` → 1 archivo, 26/26 PASS.

Conclusión técnica: el PLUS_COMMAND_NOT_PREPARED observado es consistente con una carrera del oráculo de Tester que inspecciona el valor DOM antes de que Angular renderice el cambio del signal. El handler y el binding sí se ejecutaron en la reproducción; no se observó envío ni llamada de servicio. El navegador de Tester registró cero HTTP de negocio y el retest fue terminado por el check síncrono; no se afirma un defecto restante del handler. La corrección previa de retirar el retorno silencioso por busy/loading es un cambio de robustez independiente y no explica este segundo fallo. Developer no modifica run-ac06-positive.mjs ni el reporte/evidencia Tester.

Próxima comprobación: Tester conserva el click único y reemplaza la lectura DOM inmediata por una espera acotada del valor exacto (aserción Playwright con auto-wait hasta el comando). Sin repetir sesión/click ni enviar el mensaje en esta prueba focal. El resultado no habilita todavía el envío/alta.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Aplicar espera render-aware y completar retest focal | Tester | Runtime fuente SHA exacto; el check inmediato lee DOM previo al ciclo de render | Esperar hasta el valor exacto del textbox tras click; registrar texto final, cero requests y hash observado; detenerse antes de enviar en esta prueba focal |
| Revisar resultado del retest focal | Coordinator | Regresión local 26/26; ambos intentos Tester quedan históricos e intactos | Distinguir fallo de binding de timeout de observación antes de desbloquear el resto de AC06 |
| Continuar casos de alta independientes | Tester | Sin nuevo PASS funcional de AC06 | Mantenerlos por separado según precondiciones vigentes, sin cambiar roles/datos/configuración |

### Diagnóstico SDD-007-129 — HTTP login 200 sin acceso al CHAT acreditado

Evidencia saneada revisada: `evidence/TEST-AC06-positive-render-20261208/result.json` (SHA-256 `6FB282A86034A740071A330E9B886412BCD34A57299B63A3400D326342633DE3`) y su runner `run-ac06-positive-render.mjs` (SHA-256 `B5C5C455262E947FE975A3C92699ABBB402687F728A2111AAB6AB19957C44823`). El JSON conserva `loginStatus=200`, pero no guarda `authentication`, `myScreensStatus/count`, `routePath`, `historyStatus` ni `authorization`.

Condición exacta: el runner aborta en `if (result.authentication !== 'AUTHENTICATED' || result.routePath !== '/administracion-accesos')`. En el helper común `tools/faro-qa-runner/src/login-dev.mjs`, HTTP login 2xx asigna `authentication='AUTHENTICATED'`; después observa `my-screens`, espera el estado de navegación y guarda `routePath=routeName(page.url())`. El helper no lanzó error (el runner llegó a emitir su propio `LOGIN_OR_CHAT_NOT_CONFIRMED`), y el registro dice loginStatus 200. Así, el predicado que disparó el aborto fue la segunda parte: `routePath` no igualó `/administracion-accesos`. La ruta concreta no puede recuperarse del JSON; no se puede distinguir con esta evidencia si el estado terminó en `/login`, otra ruta o valor no disponible. No lo atribuyo a fallo de autenticación ni a denegación API sin los subcampos.

Pérdida de dimensión: el helper sí devuelve esos estados en su objeto `result`, pero el script Tester proyecta solo loginStatus y los estados del escenario; al lanzar el error no copia las dimensiones de auth/route/my-screens/history/authorization al artefacto. El helper no requiere corrección para suprimir datos; el próximo registro de Tester debe almacenar únicamente esos estados/códigos/conteos saneados, por separado, antes de validar la precondición y conservarlos también al abortar.

Verificación offline sintética: probé la misma condición del runner con objetos sintéticos: (authenticada, login 200, ruta protegida) no aborta; (authenticada, login 200, `/login`) y (authenticada, login 200, ruta ausente) abortan; (auth no confirmada, login 401) aborta. Suite del runner `npm test`: **17/17 PASS**, sin abrir navegador, leer SECRET, iniciar sesión ni consultar DB. No se modificó helper, runner Tester ni evidencia histórica.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Registrar por separado las dimensiones del intento antes de cualquier guardia | Tester | Login HTTP 200; condición de acceso fallida por ruta no protegida; ruta exacta y my-screens no conservados | En siguiente retest autorizado, proyectar `authentication`, `loginStatus`, `myScreensStatus/count`, `routePath`, `historyStatus` y `authorization` como valores permitidos y conservarlos incluso al abortar; no repetir ahora |
| Conciliar el motivo de ruta | Coordinator | La ruta concreta del evento histórico es irrecuperable; no concluir fallo de permisos ni PASS de acceso | Usar dimensiones del próximo intento propio de Tester; mantener AC06 bloqueado antes del clic |
| Mantener API runtime digest | Developer / custodio API | Sigue `NO_DISPONIBLE`; esta lectura del cliente no acredita build API | Solicitar fuente autorizada read-only del digest activo solo si el siguiente caso necesita esa atribución |


### T036 / D-005 / AC21 — observabilidad efectiva y versión API

Consultas de lectura autorizadas realizadas: Mantarraya-Dev.ps1 -Accion Estado devolvió “Mantarraya DEV: Swagger responde en la Mac”; el GET a http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json respondió HTTP 200, info.title=RAG-MarVirtual, info.version=v1, Server=Kestrel, sin encabezado de versión/build/digest. Esto identifica API/contrato Swagger accesible, no la imagen exacta que atendió el POST histórico.

Hallazgo de cabecera Foundry corregido respecto al análisis anterior: los artefactos posteriores evidence/TEST-D005-20261208/implicit-agent-calls.json y canonical-agent-calls.json conservan para ambas consultas HTTP 200, intent=APPLICATION_ROLE, xFaroAgentCalls=0 y digest Angular 16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9. Esto acredita, en esos dos requests observados, que no intervino Foundry. El digest es del cliente Angular, no de Mantarraya API. Los archivos base implicit.json/canonical.json mantienen apiVersionHeaders={} y no contienen el filtro ni ID de correlación del API.

Fuente del filtro (evidencia de código, no telemetría runtime): API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs resuelve el código de aplicación a través del catálogo, detecta colisión con código/nombre de pantalla y construye APPLICATION_ROLE/LEFT_TO_RIGHT con ApplicationQuery=applicationCode, SubjectQuery=null, ScreenQuery=null; el código exacto proviene de exactApplications[0].LeftCode. RagMarVirtualRepository.ExploreAsync pasa RelationCode, DirectionCode y SubjectQuery/CompanyQuery/ApplicationQuery a MARVIRTUAL.Chat_ExploreAccess. La pareja de evidencia Tester (APPLICATION_ROLE + X-Faro-Agent-Calls=0) concuerda con esa ruta determinista, por lo que el filtro de código HINEBA es inferible del código activo disponible; no existe un campo persistido que pruebe qué parámetro recibió la instancia runtime o el SP en esa petición histórica. No presento la fuente local como digest de API desplegado.

La respuesta contemporánea del endpoint POST /api/RAG-MarVirtual/chat coloca X-Faro-Agent-Calls=0 después de validar la sesión; el classifier lo cambia a 1 cuando ejecuta la petición Foundry. Es una señal segura y request-correlacionada disponible en la respuesta HTTP y ya quedó archivada en los dos artefactos anteriores. En fuente no encontré correlation ID/build endpoint que exponga el filtro efectivo ni instrumentación de éxito con parámetros; Program.cs tampoco registra explícitamente Application Insights/OpenTelemetry. Swagger solo identifica versión contractual v1.

Restricción de versión runtime: el wrapper autorizado C:\Users\vlady\Mantarraya-Dev-Acceso\mantarraya-dev-ssh.sh permite únicamente status, pull, stage, deploy; cualquier otro subcomando responde “Esta llave solo permite status, pull, stage y deploy de Mantarraya DEV”. Una lectura previa de docker inspect fue rechazada con ese mismo alcance. Esta verificación no repitió comandos fuera de la allowlist. No accedí a logs de contenedor/telemetría ni elevé la llave. Requisito mínimo: custodio API/DEV debe aportar mediante una fuente existente de solo lectura un recibo que enlace puerto API 15008/POST D-005 con image ID/digest/tag activo; o, para eventos futuros, una telemetría ya autorizada que exponga solo ID opaco, relación/dirección, ApplicationQuery exacta, filtros ausentes y X-Faro-Agent-Calls. Si no existe fuente, la decisión de instrumentar corresponde al PO. Estado de versión API runtime: NO_DISPONIBLE; no enlazable a manifest/candidata por esta evidencia.

Durante la investigación T036 no se repitieron consultas de usuario, no se inició sesión, no se accedió a SECRET, no se consultó/escribió DB ni se cambió código/config/logging, despliegue o estado Tester/QA. La sesión DEV HTTP GET fue solo Swagger metadata. Evidencia de fuente no acredita que el código local coincida con la imagen que respondió.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar digest runtime Mantarraya | Custodio API/DEV | Swagger 200/v1 y status prueban disponibilidad; digest/tag/image ID del contenedor activo NO_DISPONIBLE; wrapper rechaza inspect/logs | Entregar lectura existente, acotada y correlacionada del image ID/digest que sirvió el puerto 15008, sin acceso a secretos ni cambio de permisos |
| Acreditar filtro aplicado en D-005 | Developer / Coordinator | Tester conservó intent APPLICATION_ROLE y X-Faro-Agent-Calls=0; código fuente determinístico produce exact ApplicationQuery HINEBA, pero no hay registro runtime del parámetro en el SP | Cotejar evidencia Tester con fuente/código exacto; para acreditación de parámetro efectivo exigir recibo existente con correlación y filtros saneados; no repetir consulta que no lo expone |
| Mantener estado D-005/AC21 | Coordinator / Tester | Foundry no intervino en los requests archivados; el digest Angular es cliente, no API; versión del API sigue sin evidencia | No cambiar PASS/QA: conservar versión API como NO_DISPONIBLE y no declarar identidad runtime hasta recibo del custodio |

### Verificación post-commit AC06 — SELECT autorizado read-only

A petición del PO, después de cerrar la investigación T036 se usó el lector autorizado de la entrada DB development en memoria y se validó que la conexión correspondiera a MarVirtualDb_Dev. Se ejecutó un único SELECT parametrizado por el código sintético del handoff Tester sobre security.GeneralCompanies y security.CompanyApplications. El SELECT solo devolvió conteo de compañías por Code, IsActive si la coincidencia era única y conteo de vínculos para ese CompanyId; no seleccionó/devolvió Id, código, nombre ni filas adicionales.

Resultado saneado: CompanyRowCount=1; IsActive=true; CompanyApplicationsCount=0. No se emitió el código de entrada, no se capturó una identidad, no hubo DML/DDL, Reset ni consulta de otras filas. El dato queda persistido según PO-029.

Handoff Tester correlacionado: evidence/TEST-AC06-positive-dimensions-20261208/result.json, SHA-256 EF34162411562F4E030B1D9C7E8E35DEEF9D92BA30DCC3802243F3F800BEC677; registro Tester declara COMMITTED_SUCCESS, loginStatus=200 y confirmHttp=200. Esta verificación acredita solo conteo/estado/vínculos de la compañía del handoff. API runtime digest/version se mantiene NO_DISPONIBLE, según T036 arriba; no se infiere de este SELECT ni del digest Angular.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar el resultado de persistencia del alta positiva | Coordinator | SELECT read-only: una fila activa, cero vínculos; reporte Tester separado confirma COMMITTED_SUCCESS | Incorporar esta corroboración saneada al seguimiento de AC06 sin tratarla como QA Tester ni PASS de los demás criterios |
| Mantener compañía sintética persistida | Coordinator / PO | PO-029 permite conservar la fila; sin cleanup/reset autorizado solicitado | No borrar ni modificar la compañía ni sus vínculos |
| Acreditar identidad runtime API | Custodio API/DEV | Sigue NO_DISPONIBLE | Proveer receipt read-only de imagen/digest activo correlacionado al API host si se requiere cierre de T032 |

### T036 seguimiento — trazabilidad D-005 y recibo F39

Cotejo append-only de las dos ejecuciones históricas, sin leer/capturar cuerpos HTTP: evidence/TEST-D005-20261208/implicit-agent-calls.json (SHA 4F1764872D817E7003F5CC185913F076B52C906FF559038C3103C3C936FFED43) y canonical-agent-calls.json (SHA D7C44782DCC1D529E7FB1A88E3F5AA51132C9FBA430773392EF425EC71C1F63F). Cada archivo registra una consulta, HTTP 200, APPLICATION_ROLE, X-Faro-Agent-Calls=0 y el mismo digest Angular del cliente. Los registros base implicit.json/canonical.json dan apiVersionHeaders={} y NOT_EXPOSED_BY_CHAT_RESPONSE_UI; ninguno conserva correlation ID, versión API, digest API ni valores del filtro. El entero X-Faro-Agent-Calls sí está correlacionado por el propio waitForResponse de cada POST; acredita no intervención de Foundry en esos dos requests, pero no es un correlation ID del servidor.

Contrato runtime inferible solo por fuente local: con X-Faro-Agent-Calls=0 el clasificador Foundry no participó; el controller determinista resuelve el código oficial HINEBA sin colisión código/nombre de pantalla a APPLICATION_ROLE/LEFT_TO_RIGHT y aplica ApplicationQuery igual al código exacto de catálogo, con CompanyQuery/SubjectQuery/ScreenQuery ausentes. El repositorio reenvía esos campos al SP Chat_ExploreAccess. La respuesta expone intent, no los parámetros del SP. Por tanto este es un cruce fuerte de respuesta observada con la rama determinista, no una lectura runtime del parámetro del SP ni identificación de la versión que ejecutó la rama.

Cotejo del recibo de envío histórico evidence/DEV-d005-candidate-20261208/send-completion.json (SHA D8FC40BC3C99620AC8A7E30E3FFF1093204344FB6E9B09F21553C3648228F1E6) y candidate-manifest.json (SHA 1D7FE08A7FB21329AE9D8BD6F1202AE83A9FF2812561954D8F4D9150D8EB1E9A): el recibo registra acción Enviar, paquete SHA F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE idéntico antes/después, salida nativa 0 y Swagger validado. Incluye digests emitidos durante Docker build, pero declara digestSource “Docker build output during Enviar; no later image/container inspect”. Esto documenta lo esperado/intentado por el envío, no el image ID que atendió cualquiera de los dos POST; no atribuyo F39 a esos requests.

Capacidad custodial vigente revisada: Mantarraya-Dev.ps1 acepta Instalar/Estado/Traer/Preparar/Enviar/Empacar; la llave SSH restringida del wrapper permite status/pull/stage/deploy. status comprueba Swagger sin entregar image ID; pull selecciona el source release activo y crea un tar de código, sin inspeccionar ni identificar la imagen del servicio. Los accesos inspect/logs ya habían sido rechazados por la restricción exacta de la llave: “Esta llave solo permite status, pull, stage y deploy de Mantarraya DEV”. Swagger metadata GET solo entrega RAG-MarVirtual/v1 y Kestrel. No existe en fuente/config/documentación revisada un endpoint read-only, traza histórica o reporte custodial operativo que enlace puerto 15008 + request D-005 + filtro SP + image ID/digest. No intenté un comando fuera de la allowlist ni pedí privilegios.

Resultado técnico: T036 permanece PARTIAL/BLOCKED en las dimensiones “parámetros SP observados” y “digest exacto del API que respondió”. Dimensión Foundry sí se acredita como 0 para ambos requests. El filtro HINEBA tiene inferencia determinística respaldada por intent/API source, pero no receipt runtime del parámetro ni versión desplegada. No se repitieron consultas; otra llamada UI no expondría parámetros SP ni digest. Requisito exacto: custodio API/DEV (Mac mini/servicio Mantarraya DEV) debe entregar un recibo read-only existente, por fuente autorizada, que correlacione solo ID opaco de request, puerto/servicio, image ID/digest activo con su manifest/tag, y si hay traza de datos ya habilitada, RelationCode/DirectionCode/ApplicationQuery + filtros Company/Subject/Screen ausentes. Si esa telemetría no existe, se necesita decisión del PO para una instrumentación futura; este encargo no la implementa.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Proveer identidad del contenedor Mantarraya DEV | Custodio API/DEV | El receipt F39 valida paquete esperado/Swagger, no image ID activo; wrapper limita lectura remota | Entregar recibo vigente y de solo lectura con puerto 15008, image ID/digest/tag y manifest/candidato asociado; sin abrir acceso inspect/logs al agente |
| Proveer parámetro de SP observado históricamente | Custodio API/DEV | Ambos artefactos D-005 no incluyen correlation ID ni filtro; el source local solo permite inferencia | Si existe trace histórico autorizado, devolver campos mínimos saneados por request; si no existe, documentar NO_DISPONIBLE y elevar instrumentación futura al PO |
| Conservar evidencia parcial sin repetir D-005 | Coordinator | HTTP 200, intent APPLICATION_ROLE y X-Faro-Agent-Calls=0 acreditados; versión API y filtro runtime no acreditados | Mantener T036 PARTIAL/BLOCKED por esas dimensiones y no atribuir F39 ni cambiar estados QA |

### Seguimiento custodial T032/T036 — canal de recibo Mantarraya DEV

Revisé el runbook oficial local `C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md` (SHA-256 `0C2955334689DCAA34D74670883079F1A7CE8FB4D3C6E1C067DB29741A7CF70D`), el wrapper `mantarraya-dev-ssh.sh` (SHA-256 `B535793AE0B6F8DFCEE77D38AA96BDBFB11C7E5D113DF6A741CBE3FD7F1DEA09`), `handoffs/WORKFLOW.md` y la autorización PO-007-DEV-030. El runbook identifica la Mac mini como servidor DEV y documenta uso de la llave/túnel y las acciones operativas. No identifica una persona custodio, un canal de contacto ni una interfaz read-only para solicitar/obtener el recibo de imagen activo. La autorización nombra el rol genérico “custodio Mantarraya DEV”, pero no aporta identidad o canal.

El wrapper confirma el límite: su acción `status` solo verifica Swagger en `127.0.0.1:15008`; las operaciones permitidas son `status`, `pull`, `stage` y `deploy`. No ofrece receipt de image ID/digest del servicio ni query de trazas históricas. `pull` trae el release fuente, no la identidad de imagen del contenedor que atendió requests. Su respuesta de denegación para otras acciones es `Esta llave solo permite status, pull, stage y deploy de Mantarraya DEV`. No ejecuté acciones denegadas ni contacté por un canal no documentado.

Resultado: no pude obtener el receipt. La capacidad pendiente requiere que PO (Vladimir) identifique/canalice al custodio API/DEV de la Mac mini o habilite el canal read-only ya aprobado. Ese custodio debe devolver el enlace puerto/servicio 15008 → image ID/digest → tag/manifest actual; para los requests D-005, además, la traza histórica por cada request con versión/digest que respondió, `ApplicationQuery=HINEBA` recibido por el SP y filtros Company/Subject/Screen ausentes. Si la traza no existe, no instrumentar ni repetir queries bajo esta autorización; T036 permanece PARTIAL/BLOCKED y cualquier instrumentación futura requiere decisión aparte del PO.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Identificar/canalizar custodio API/DEV | PO (Vladimir) | Runbook nombra Mac mini y wrapper, pero no persona/canal; receipt no disponible por las acciones permitidas | Indicar el custodio y canal aprobado, o proporcionar/encaminar el receipt read-only sin ampliar la llave |
| Entregar receipt runtime y traza D-005 existente | Custodio API/DEV (por canal autorizado) | Sin canal no se envió solicitud; no consta si la traza existe | Devolver solo campos saneados requeridos para T032/T036; confirmar NO_DISPONIBLE si la evidencia histórica no existe |
| Mantener T032/T036 parciales | Coordinator | F39 es paquete esperado; los requests históricos siguen sin digest ni parámetros SP observados | No atribuir versión/filtro runtime y conservar PARTIAL/BLOCKED hasta recibir evidencia autorizada |

### T032 — valores F39 para cotejo cuando llegue receipt custodial

Se preparó esta referencia a partir exclusivamente de `evidence/DEV-d005-candidate-20261208/candidate-manifest.json` (SHA-256 `1D7FE08A7FB21329AE9D8BD6F1202AE83A9FF2812561954D8F4D9150D8EB1E9A`) y `evidence/DEV-d005-candidate-20261208/send-completion.json` (SHA-256 `D8FC40BC3C99620AC8A7E30E3FFF1093204344FB6E9B09F21553C3648228F1E6`). Diferencia los valores de Preparar y Enviar: son ejecuciones de build distintas, por lo que los `manifestListDigest` y `attestationDigest` no son intercambiables. El receipt esperado debe provenir de lectura custodial read-only del servicio 15008, con sus campos/tipos originales.

| Campo de receipt | Valor esperado según Enviar F39 | Referencia/tipo de comparación |
|---|---|---|
| Servicio/puerto | `mantarraya-dev` / puerto interno `15008` | Confirmar que la inspección corresponde al servicio que atiende ese puerto; el túnel local `15009` solo reenvía a ese destino |
| `.Image` / image ID | No hay ID independiente persistido en el receipt local; candidato comparable: `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be` | Docker `.Image` identifica image/config ID; cotejar solo contra el config digest. No tratarlo como manifest digest |
| Tag | `mantarraya-dev:rel-f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe` | Comparación literal del tag del build Enviar; por sí solo no demuestra que ese tag esté asociado ahora al contenedor |
| Config digest | `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be` | Debe coincidir con config digest / `.Image` del runtime para identidad exacta de config |
| Platform manifest digest | `sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e` | Comparar con digest del manifest de plataforma, si el receipt ofrece ese mismo tipo |
| Manifest-list/index digest | `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190` | Comparar solo con digest del manifest list/index; no equipararlo al platform manifest ni al config digest |
| SHA del paquete enviado | `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE` | Identidad del archivo de entrada al despliegue; no es un digest de imagen OCI |

Como referencia de build previo, `Preparar` registró el mismo tag/config/platform manifest, pero `manifestListDigest=sha256:e064f43cd4234145a4b865582ff2caf1cb7afc8deee1d5dcfc5ecdd51757d5b8` y attestation digest distinto. Esto refuerza que los tipos y el momento del build deben conservarse al cotejar; no usar el digest del manifest list de Preparar para validar el runtime posterior a Enviar.

Criterio: coincidencia de config digest y tag con el runtime permite afirmar que el contenedor observado usa el config/tag esperado de F39, con el alcance de los campos recibidos; cualquier discrepancia de config digest, tag, plataforma o manifest-list se informa por separado y no se “corrige” escogiendo otro digest equivalente. Si el receipt solo entrega `.Image`, cotejar con config digest y dejar platform/index digest como NO_DISPONIBLE. Aunque todos coincidan, el receipt actual no atribuye retrospectivamente los requests D-005: para eso aún hace falta su propia correlación de request con imagen/versión. Este F39 sigue siendo evidencia de build/send y Swagger, no lectura de la imagen activa.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Comparar receipt custodial con F39 | Coordinator / Developer | Valores de referencia ya extraídos; falta receipt read-only del custodio | Cotejar cada campo por tipo usando esta tabla; conservar ausentes como NO_DISPONIBLE y registrar discrepancias literalmente |
| Acreditar identidad histórica de D-005 | Custodio API/DEV / Coordinator | Un receipt de imagen actual no correlaciona por sí solo los requests históricos | Aportar correlación histórica por request con digest que respondió; no inferirla de F39 aunque el runtime actual coincida |
| Mantener T032 abierto | Coordinator | Receipt aún no recibido; T032 no se cierra con build/send local | Conservar estado pendiente hasta el cotejo independiente del runtime |

### T032 — cotejo del receipt informado por PO

El PO reportó para el servicio `mantarraya-dev`, puerto `15008` publicado como `127.0.0.1:15008`, `ID=sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`, y señaló que coincide con el manifest F39. Cotejé ese valor con los artefactos locales: es exactamente `dockerBuild.manifestListDigest` del `send-completion.json` (Envío), no el `platformManifestDigest` y no `configDigest`.

La evidencia suministrada no etiqueta el campo como `ContainerInspectResponse.Image`; reporta un `ID` genérico igual al digest del índice/lista OCI. Por tipo no acredita Docker `.Image` / image config ID del contenedor. El `.Image` esperado para comparar con el build enviado es `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be`. El platform manifest esperado se mantiene como `sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e`; el manifest-list/index reportado es `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`. Son niveles distintos del grafo OCI, no equivalentes por compartir relación descriptor.

Conclusión: el valor reportado sí coincide exactamente con el digest manifest-list/index esperado de Enviar F39, pero el receipt, tal como fue informado, no contiene el campo `.Image` requerido para acreditar la imagen configurada en el contenedor. T032 no se marca acreditada/cerrada. Comprobación mínima pendiente, sin repetir acceso remoto desde este equipo: que el custodio aporte en la misma lectura read-only el campo tipado `ContainerInspectResponse.Image` del servicio que atiende el puerto 15008 y su `.Config.Image` (tag); cotejar `.Image` contra el config digest esperado `3f720…66be` y el tag contra `mantarraya-dev:rel-f39…e3e9fe`. Si se requiere cotejar manifest de plataforma/índice, adjuntar cada digest bajo su campo de tipo correspondiente. No basta volver a informar el index digest como “ID”. No hay atribución retrospectiva de los requests históricos D-005 en este receipt.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar cotejo del contenedor activo | Custodio API/DEV / Coordinator | PO reporta el index digest F39, pero no el campo `.Image` ni `.Config.Image` tipados | Entregar los dos campos del `ContainerInspectResponse` en lectura read-only del servicio 15008; comparar `.Image` con config digest y `.Config.Image` con el tag esperado |
| Mantener T032 abierto | Coordinator | El digest `f831…` acredita solo coincidencia con manifest-list/index de Enviar; no con `.Image` | No marcar T032 acreditada hasta cotejar `.Image`; conservar por separado cualquier manifest/platform digest |
| Mantener T036 histórico parcial | Coordinator / custodio API/DEV | El receipt actual no liga por ID de request las llamadas D-005 a una versión | No atribuir F39 a D-005 sin traza/correlación histórica explícita |

### T032 — cotejo final de identidad API activa a nivel manifest-list

El PO entregó la salida completa del custodio de la Mac para el servicio: `Imagen=mantarraya-dev:mac-arm64 | ID=sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190 | Puertos={"8080/tcp":[{"HostIp":"127.0.0.1","HostPort":"15008"}]}`. El mapeo confirma el puerto host `127.0.0.1:15008` hacia `8080/tcp` del contenedor Mantarraya DEV.

Cotejo con `evidence/DEV-d005-candidate-20261208/send-completion.json` (SHA-256 `D8FC40BC3C99620AC8A7E30E3FFF1093204344FB6E9B09F21553C3648228F1E6`): el ID del receipt coincide byte por byte con `dockerBuild.manifestListDigest` de Enviar F39 (`sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`). Por tanto, queda acreditada la identidad de la API activa al nivel del manifest-list/index de F39, conforme al receipt custodial. El nombre `mantarraya-dev:mac-arm64` es el alias/tag de imagen reportado por el contenedor; no coincide literalmente con el tag de build `mantarraya-dev:rel-f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe`, y no se confunde con él.

Alcance del cotejo: el ID recibido es manifest-list/index, distinto de `platformManifestDigest=sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e` y `configDigest=sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be` en el build F39. El receipt no declara esos dos campos ni `ContainerInspectResponse.Image` por separado; T032 acredita la identidad activa únicamente al nivel solicitado del manifest-list/index, no una equivalencia con config o platform digest. No realicé Docker/SSH ni repetí pruebas.

Esta coincidencia del runtime reportado no identifica qué versión respondió los dos requests D-005 históricos: sus artefactos siguen sin correlation ID/API digest. La dimensión histórica de T036 permanece PARTIAL/BLOCKED para digest por request y parámetros SP observados; no atribuyo retrospectivamente esos requests a F39.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Registrar identidad activa API para T032 | Coordinator | Receipt custodial vincula `mantarraya-dev`/15008 con el manifest-list F39 exacto | Marcar acreditada la identidad activa en nivel manifest-list/index; conservar config y platform digests como dimensiones distintas/no reportadas por el receipt |
| Mantener T036 histórico parcial | Coordinator / custodio API/DEV | Runtime actual identificado, pero no existe vínculo histórico por request ni filtro SP observado | Mantener pendiente la traza/correlation ID de cada D-005; no inferir que F39 atendió esos requests |
