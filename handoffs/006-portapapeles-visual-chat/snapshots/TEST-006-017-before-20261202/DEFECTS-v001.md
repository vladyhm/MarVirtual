# Defectos — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City.

No se ejecutó producto; no hay defectos funcionales demostrados ni IDs DEF
emitidos. Las condiciones de preparación A-006-01..04 se registran en
`specs/006-portapapeles-visual-chat/analysis.md`; no se presentan como defectos QA.

## Reportes del PO incorporados a T038–T040

- **PO-REP-006-001:** “dame las compañías/aplicaciones/pantallas/roles/usuarios/dispositivos” (incluye evidencia “dame las aplicaciones”) queda cubierto localmente por intent determinista; prueba API sintética Development PASS, despliegue/Tester pendientes.
- **PO-REP-006-002:** usuarios por rol+aplicación conserva ambos filtros; `FARO_ADMIN-ELFARO` separa rol/app y `FARO_ADMIN de HINEBA` respeta HINEBA, que carece de esa asignación. Resolución/proyección sintética Development PASS; QA independiente pendiente.
- **PO-REP-006-003:** “dame los roles de”, “roles de” y “dime los roles de <correo>” resuelven el email y agrupan asignaciones por aplicación. Resolver/proyección sintética Development PASS; QA independiente pendiente.

Los nombres de reporte no representan dictamen Tester. El candidato nuevo no se activó porque la aprobación existente de envío identifica exclusivamente el SHA T037.

## DEF-006-007 — listado genérico eclipsaba el seguimiento contextual

- **Reportado/confirmado:** 2026-12-02 · America/Mexico_City; caso T005-26/30 reejecutado con controlador actual y LocalDB sintética.
- **Entrada afectada:** 58 (`Roles`) después de una selección contextual; la misma precedencia amenazaba otras respuestas breves reconocidas como catálogos.
- **Esperado:** ejecutar `TryFollowUp` con relación, usuario y filtros previos antes de interpretar el término como listado global; no llamar a Foundry para ese seguimiento.
- **Observado inicialmente:** 39/40 LocalDB; la intención genérica “Roles” interceptó el seguimiento que debía ser `ROLE_USER`.
- **Causa/capa:** orden de resolución API; el resolver genérico de catálogo se invocaba antes del follow-up.
- **Corrección:** prioridad `TryFollowUp(question, context)` antes de `TryResolveEntityCatalogListingQuestion(question)`, después de resolvers más específicos. No cambió contrato SQL, interfaz ni alcance de permisos.
- **Regresión/retest:** LocalDB efímera 40/40 y suite SPEC006 23/23; incluye seguimientos Roles/Aplicaciones/Dispositivos y Roles sin contexto. Tester ejecutó aparte Angular All 22/22, que no es prueba API integrada.
- **Estado:** corregido en fuente; pendiente Preparar/Enviar de SHA r4, retest API DEV y ejecución C. Candidato API `79DC2239775CB3D3293E09EF699E1B7B924C448659BCF82585E8C8122E941864` no activo. Mantener PARTIAL hasta integración.

## DEF-006-008 — follow-up “Todas” y contexto expirado

- **Reportado:** instrucción PO Chat68, entrada 61 y criterio “contexto caducado pide seleccionar de nuevo”.
- **Esperado:** “Todas” continúa sólo la relación, filtros y autorización vigentes; sin contexto pide aclaración; en conversación cuyo contexto caducó solicita seleccionar/escribir de nuevo y no devuelve historial ni catálogo global.
- **Observado antes:** no había resolución determinista de “Todas”; un término corto tras expiración podía pasar al resolver de catálogo global.
- **Causa/capa:** resolver follow-up/context API; el SP de lectura oculta contexto expirado, mientras la ruta genérica aún podía aceptar términos cortos.
- **Corrección:** nuevo Q-016/FR-036 y T041 en SPEC006; resolver `Todas` preservando filtros del contexto; guard basado en conversación previa + intención relacional para caducidad; aclaración sin contexto. Sin cambios SP/SQL.
- **Retest:** Development 41/41 LocalDB; SPEC006 23/23, SPEC005 43/43, SPEC004 7/7. Tester reconstruyó base sintética y repitió 41/41, incluyendo CT-49/50. No capa C.
- **Estado:** corregido/verificado sintéticamente. Paquete r5 espera aprobación SHA exacta; C y ejecución Chat68 completa siguen PARTIAL/BLOCKED.

**Nota final de DEF-006-008 (T041):** se agregó regresión para no interpretar un “Roles” aislado como respuesta suficiente a “Todas” sin contexto. El API conserva la aclaración de relación, sin consulta global ni llamada al clasificador. Final LocalDB Development/Tester 41/41 y regresiones 23/23, 43/43, 7/7; paquete final r6 descrito en DEV-006-032. C aún no validada.
