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

