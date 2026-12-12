# Development — T073 fix29: baseline read-only del fixture y consultas dependientes

Fecha: 2026-12-05, America/Mexico_City. Candidata referenciada por el oráculo Coordinator: API fix29 SHA-256 `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`. Esta evidencia confirma sólo la capa de datos sintéticos; no prueba que esa API esté activa ni sustituye QA Angular.

## Fixture exacto

Ejecuté `pwsh -NoProfile -File specs/006-portapapeles-visual-chat/tests/Invoke-Spec006DevFixture.ps1 -Action Verify` por el canal DEV autorizado. Resultado `VERIFY_PASS`; base `MarVirtualDb_Dev`; principal efectivo `marvirtual_dev`. Sólo lectura; no ejecuté Load, Reset, DML ni cambios al SP.

El Verify confirma su resumen entero: compañía fixture 1; aplicaciones con prefijo 3 (incluye huérfana 1; por tanto apps con relaciones A/B 2); usuarios sintéticos 4; roles fixture 6; pantallas fixture 6; vínculos compañía-aplicación de A/B 4; habilitaciones usuario-aplicación 14; asignaciones usuario-rol 6; vínculos rol-pantalla 6; dispositivos 1.

Como el resumen global no discrimina cada dirección de Q023, ejecuté una consulta agregada de solo lectura por marcadores del fixture. No se seleccionaron ni guardaron filas personales, correos, IDs ni teléfonos. Los resultados count-only coinciden con el oráculo estático:

| Consulta/marcador | Conteo esperado | Observado | Resultado |
|---|---:|---:|---|
| Aplicaciones de la compañía sintética A/B | 2 | 2 | PASS |
| Compañías habilitadoras de APP_A | 2 | 2 | PASS |
| Vínculos compañía-aplicación activos para A/B | 4 | 4 | PASS |
| Pantalla activa de APP_A / aplicación dueña | 1 / 1 | 1 / 1 | PASS |
| Rol ADMIN de APP_A / aplicación dueña | 1 / 1 | 1 / 1 | PASS |
| Concesión role-screen para ADMIN y pantalla de APP_A | 1 | 1 | PASS |
| Usuarios habilitados en APP_A / conjunto esperado | 2 / 2 | 2 / 2 | PASS |
| Aplicaciones habilitadas para USER04 (huérfana excluida) | 6 | 6 | PASS |
| Usuarios del rol ADMIN en APP_A / USER04 esperado | 1 / 1 | 1 / 1 | PASS |
| Roles de USER04 en APP_A | 1 | 1 | PASS |
| Pantallas visibles a USER04 en APP_A / usuarios de esa pantalla | 1 / 1 | 1 / 1 | PASS |
| Grupos app/screen de la compañía sintética / pantallas | 2 / 2 | 2 / 2 | PASS |
| Grupos app/role de la compañía sintética / roles | 2 / 2 | 2 / 2 | PASS |
| Dispositivo registrado del USER01 sintético | 1 | 1 | PASS |

Esto cubre las cardinalidades de Q023-01..19; conserva direcciones inversas con conteos separados. El Verify además comprueba que la app huérfana no tenga asociaciones.

## Lecturas agregadas adicionales solicitadas

- Caso39, compañías generales activas: 5. Catálogo de pares código/nombre observado: `MarV01` — HINEBA Soluciones H y N; `SPEC005PQA_CO_A` — SPEC005PQA Compañía A; `SPEC005PQA_CO_B` — SPEC005PQA Compañía B; `SPEC006CHAT68QA_COMPANY` — SPEC006CHAT68QA Company; `MarV02` — TPRefacciones Refa.
- Caso45, título exacto `Accesos a sistemas`: 1 pantalla, aplicación `ELFARO`, 1 rol asociado: `FARO_ADMIN`. No hay homónimo en el estado observado.
- Caso22, roles definidos para `TURNNO` (catálogo, no asignaciones): 4 nombres: `ADMIN`, `KIOSK`, `SPEC006CHAT68QA_ADMIN`, `SysAdmin`. La metadata de `security.Roles` confirma que la tabla no tiene columna `Code`; el nombre es el identificador disponible.
- Casos50/56: conteo agregado confirma USER04 con 6 aplicaciones; USER03/Carlos tiene 1 pantalla efectiva en `REVANNCHA`. Sólo se reportan conteos; no se imprimen cuentas, correos ni IDs.

## Límite

El baseline de DB pasó con conteos completos. La prueba integrada full-set Angular contra API fix29 sigue perteneciendo a Tester; este resultado no es dictamen funcional T073 ni acredita por sí solo la versión activa de API.
