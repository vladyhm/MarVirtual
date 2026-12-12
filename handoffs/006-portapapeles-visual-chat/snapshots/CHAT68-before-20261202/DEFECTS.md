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
