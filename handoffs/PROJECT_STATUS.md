# Índice de SPEC y handoffs de MarVirtualFaro

Este índice sólo sirve para navegar. Para saber qué SPEC selecciona Spec-Kit,
consultar [feature.json](../.specify/feature.json). Para consultar el estado
actual, el candidato y los bloqueos, abrir el `CURRENT_TASK.md` de esa SPEC.
Para resultados por caso, usar la matriz enlazada allí; no deducir avance de
este índice ni del selector.

| SPEC | Paquete | Handoff vigente | Cierre documentado |
|---|---|---|---|
| 002 · Login y accesos | [SPEC](../specs/002-faro-login-accesos/spec.md) | [Handoff](002-faro-login-accesos/CURRENT_TASK.md) | [Excepción PO](002-faro-login-accesos/CLOSURE.md) |
| 003 · Login con Google | [SPEC](../specs/003-login-google-faro/spec.md) | [Handoff](003-login-google-faro/CURRENT_TASK.md) | [Excepción PO](003-login-google-faro/CLOSURE.md) |
| 004 · Chat de usuarios HINEBA | [SPEC](../specs/004-chat-usuarios-hineba/spec.md) | [Handoff](004-chat-usuarios-hineba/CURRENT_TASK.md) | [Excepción PO](004-chat-usuarios-hineba/CLOSURE.md) |
| 005 · Explorador de accesos | [SPEC](../specs/005-explorador-accesos/spec.md) | [Handoff](005-explorador-accesos/CURRENT_TASK.md) | [Excepción PO-005-CLOSE-001](005-explorador-accesos/AUTHORIZATIONS.md) |
| 006 · Portapapeles visual | [SPEC](../specs/006-portapapeles-visual-chat/spec.md) | [Handoff](006-portapapeles-visual-chat/CURRENT_TASK.md) | Reabierto por PO para reconciliar evidencia y QA; no cerrar hasta recomendación. |
| 007 · Alta de compañía desde Faro | [SPEC](../specs/007-alta-compania-chat/spec.md) | [Handoff](007-alta-compania-chat/CURRENT_TASK.md) | Sin cierre; consultar el handoff |
| 008 · Alta de compañía guiada | [SPEC](../specs/008-alta-compania-guiada/spec.md) | [Handoff](008-alta-compania-guiada/CURRENT_TASK.md) | CLOSED_BY_PO_EXCEPTION · PO-008-034 (2026-12-09); T013/T024 PARTIAL, sin QA_PASSED; [acta](008-alta-compania-guiada/CLOSURE.md) |
| 009 · Alta guiada de Aplicaciones | [SPEC](../specs/009-alta-aplicacion-guiada/spec.md) | [Handoff](009-alta-aplicacion-guiada/CURRENT_TASK.md) | CLOSED por excepción PO-009-017 (2026-12-10); T021 PARTIAL; T034 BLOCKED/AC-009-29 NOT_RUN; smoke T028 GATED y T029 no iniciado; [acta](009-alta-aplicacion-guiada/CLOSURE.md) |
| 010 · Alta guiada de Pantallas | [SPEC](../specs/010-alta-pantalla-guiada/spec.md) | [Handoff](010-alta-pantalla-guiada/CURRENT_TASK.md) | CLOSED por orden PO-010-013 (2026-12-13); T050 observado focalmente; conserva excepciones históricas y QA L3 NOT_RUN; [acta](010-alta-pantalla-guiada/CLOSURE.md) |
| 011 · Alta guiada de Roles | [Borrador SPEC](../specs/011-alta-rol-guiada/spec.md) | [Handoff](011-alta-rol-guiada/CURRENT_TASK.md) | En análisis documental; pendiente decisión de permiso/alcance y aprobación PO. No iniciar implementación por este registro. |
| 012 · Alta guiada de usuarios | [SPEC](../specs/012-alta-usuario-guiada/spec.md) | [Handoff](012-alta-usuario-guiada/CURRENT_TASK.md) | `CLOSED_BY_PO_EXCEPTION` · PO-012-CLOSE-001 (2026-12-14); T025/T026 `PARTIAL`, TP-012-08 `NOT_RUN` aceptado por PO; sin `QA_PASSED`; [acta](012-alta-usuario-guiada/CLOSURE.md) |
| 013 · Liga guiada de Compañía y Aplicación | [SPEC](../specs/013-ligue-compania-aplicacion/spec.md) | [Handoff](013-ligue-compania-aplicacion/CURRENT_TASK.md) | `CLOSED` por orden PO-013-CLOSE-001 (2026-12-14); TP-013-01–09 `PASS_QA_FOCAL`; T017 `PARTIAL`; sin `QA L3 PASS`; [acta](013-ligue-compania-aplicacion/CLOSURE.md) |
| 014 · Liga guiada de Rol y Pantalla | [SPEC](../specs/014-ligue-rol-pantalla/spec.md) | [Handoff](014-ligue-rol-pantalla/CURRENT_TASK.md) | `CLOSED` por orden PO A-014-03 (2026-12-16); QA L3 `PARTIAL`; TP-014-09 `NOT_RUN` aceptado como excepción; sin `QA_PASSED`; [acta](014-ligue-rol-pantalla/CLOSURE.md) |

Una excepción de cierre no equivale a `QA_PASSED`. Se conservan los dictámenes
y la evidencia histórica en sus archivos de origen.
