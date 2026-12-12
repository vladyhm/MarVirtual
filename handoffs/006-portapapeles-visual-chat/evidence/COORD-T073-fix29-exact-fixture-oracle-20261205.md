# Oráculo exacto del fixture sintético para T073 — fix29

**Fecha/zona:** 2026-12-05 · America/Mexico_City  
**Candidata QA:** API fix29, paquete SHA-256 `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`.  
**Base del oráculo:** `specs/006-portapapeles-visual-chat/q023-relation-matrix.md` y `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql`.  
**Alcance:** definición estática de expected sintético; no ejecuté SQL, Verify, Load, Reset ni DML. Development debe confirmar el baseline vigente mediante salida read-only y sin valores personales antes de Tester retestea cardinalidad.

## Expected por relación

| Caso | Consulta sintética de referencia | Expected exacto del fixture | Cardinalidad |
|---|---|---|---:|
| Q023-01 | Aplicaciones de la compañía sintética | `SPEC006CHAT68QA_APP_A`, `SPEC006CHAT68QA_APP_B` | 2 aplicaciones |
| Q023-02 | Compañías que habilitan `APP_A` | `SPEC006CHAT68QA_COMPANY`, HINEBA | 2 compañías |
| Q023-03 | Pantallas de `APP_A` | `SPEC006CHAT68QA_SCREEN` de `APP_A` | 1 pantalla |
| Q023-04 | Aplicación dueña de la pantalla de `APP_A` | `SPEC006CHAT68QA_APP_A` | 1 aplicación |
| Q023-05 | Roles definidos en `APP_A` | `SPEC006CHAT68QA_ADMIN` | 1 rol |
| Q023-06 | Aplicación del rol `ADMIN` en `APP_A` | `SPEC006CHAT68QA_APP_A` | 1 aplicación |
| Q023-07 | Usuarios habilitados en `APP_A` | `USER01`, `USER04` | 2 usuarios |
| Q023-08 | Aplicaciones habilitadas para `USER04` | `ELFARO`, `HINEBA`, `REVANNCHA`, `TURNNO`, `APP_A`, `APP_B` | 6 aplicaciones |
| Q023-09 | Roles que dan acceso a la pantalla de `APP_A` | `SPEC006CHAT68QA_ADMIN` | 1 rol |
| Q023-10 | Pantallas del rol `ADMIN` en `APP_A` | `SPEC006CHAT68QA_SCREEN` de `APP_A` | 1 pantalla |
| Q023-11 | Usuarios del rol `ADMIN` en `APP_A` | `USER04` | 1 usuario |
| Q023-12 | Roles de `USER04` en `APP_A` | `SPEC006CHAT68QA_ADMIN` | 1 rol |
| Q023-13 | Dispositivos registrados de `USER01` | Un registro de dispositivo sintético (`TEST`, `SPEC006QA`) | 1 dispositivo |
| Q023-14 | Compañías que habilitan la aplicación dueña de la pantalla `APP_A` | `SPEC006CHAT68QA_COMPANY`, HINEBA | 2 compañías |
| Q023-15 | Pantallas agrupadas por las aplicaciones de la compañía sintética | `APP_A` → screen de A; `APP_B` → screen de B | 2 grupos, 2 pantallas |
| Q023-16 | Compañías que habilitan la aplicación del rol `ADMIN` en `APP_A` | `SPEC006CHAT68QA_COMPANY`, HINEBA | 2 compañías |
| Q023-17 | Roles agrupados por aplicaciones de la compañía sintética | `APP_A` → `ADMIN`; `APP_B` → `ADMIN` | 2 grupos, 2 roles |
| Q023-18 | Pantallas visibles por `USER04` en `APP_A` | Screen de `APP_A` | 1 pantalla |
| Q023-19 | Usuarios que pueden ver la pantalla de `APP_A` | `USER04` | 1 usuario |
| Q023-20–30 | Relaciones no soportadas del modelo | Aclaración exacta de la matriz, cero consulta relacional y Foundry=0 | 0 filas |

## Criterio de aceptación

Para las filas 01–19, comparar la colección completa de referencias/grupos con el expected (conteo y marcadores), no sólo comprobar que el marcador principal aparece. Comparar ambos formularios de cada par. USER01/USER04 se asocian en memoria con las referencias estructuradas; la evidencia persistida sólo guarda conteos/booleanos. En 20–30, validar copy, intención de aclaración y cero ejecución SQL/SP/Foundry.

La fixture define 6 aplicaciones consultables (`@Apps`: cuatro aplicaciones activas más `APP_A`/`APP_B`; `APP_ORPHAN` está expresamente fuera de esa relación), 14 habilitaciones de usuario, 6 asignaciones de rol, 6 relaciones role-screen, dos compañías habilitadoras para cada app sintética y un dispositivo sintético. El conteo exacto se debe corroborar con `Verify` read-only o agregados read-only sobre el fixture vigente; no ejecutar acciones de escritura.

## Expected estático de casos Chat68 relacionados

| Caso | Expected aprobado / criterio | Verificación read-only pendiente |
|---|---|---|
| 39 — «Tráeme todas las compañías» | Catálogo general autorizado `GeneralCompanies`: `MarV01` — HINEBA Soluciones H y N; `SPEC005PQA_CO_A` — SPEC005PQA Compañía A; `SPEC005PQA_CO_B` — SPEC005PQA Compañía B; `SPEC006CHAT68QA_COMPANY` — SPEC006CHAT68QA Company; `MarV02` — TPRefacciones Refa. Total 5 activas. No usar `REFA.Companies` ni inferir relaciones. | Developer confirmó el conjunto en DEV; Tester coteja la respuesta completa. |
| 45 — «¿Qué roles tiene la pantalla Accesos a sistemas?» | Título único en `ELFARO`; rol ligado a esa pantalla: `FARO_ADMIN`. | Developer confirmó una pantalla activa y un rol asociado en DEV; Tester verifica el resultado completo desde Angular. |
| 50 — «¿En qué aplicaciones está habilitado este usuario?» | Setup seleccionado `USER04`; sus aplicaciones habilitadas son las mismas seis de Q023-08: `ELFARO`, `HINEBA`, `REVANNCHA`, `TURNNO`, `APP_A`, `APP_B`. No incluir `APP_ORPHAN`. | Developer confirmó count=6 con Verify; Tester ejecuta la selección interactiva y coteja las seis aplicaciones con filtros/contexto preservados. |
| 56 — pantallas efectivas de Carlos Delgado en REVANNCHA | Setup sintético Carlos = `USER03`; una pantalla efectiva sintética, `SPEC006CHAT68QA_SCREEN` de REVANNCHA, deduplicada; no incluir pantallas de otras apps ni sólo por compartir rol. | Developer confirmó count=1 con Verify; Tester coteja la pantalla única desde Angular y Foundry=0. |
| 22 — roles definidos de TURNNO | Catálogo `ROLE_DESCRIPTION`: `ADMIN`, `KIOSK`, `SPEC006CHAT68QA_ADMIN`, `SysAdmin` (4 roles); incluir roles no asignados, no convertirlo a asignaciones de usuario. | Developer confirmó por lectura el conjunto actual; Tester coteja los cuatro roles desde Angular y cero Foundry. |

Caso51/52 se mantienen dependientes: caso52 sólo se ejecuta si caso51 produce una referencia DEVICE sintética seleccionable; la explicación inversa debe devolver cero filas y Foundry=0.

**Estado baseline:** Development ejecutó `Invoke-Spec006DevFixture.ps1 -Action Verify`: `VERIFY_PASS`, `MarVirtualDb_Dev`, principal `marvirtual_dev`; consultas agregadas read-only confirman todas las cardinalidades Q023-01..19 y los casos 22/39/45/50/56. Evidencia `DEV-T073-fix29-fixture-baseline-20261205.md`, SHA-256 `63FBB50DF1F7BA8E6C446F21DED044535A1A0D2BD47DBA838AC8CEE247F46EB4`. No hubo DML/Load/Reset ni datos personales en salida. Este baseline no se usa para promover T073; falta cotejo Tester full-set sobre el mismo SHA fix29.
