# Analyze — SPEC 013 Liga guiada de Compañía y Aplicación

**Fecha:** 2026-12-14 · America/Mexico_City
**Clasificación:** L3 por vínculo persistente entre catálogos y necesidad de permiso/integridad server-side.
**Estado:** Analyze actualizado y paquete aprobado para desarrollo por PO-013-DEV-001; T002–T004 son preflight/inventario antes de integración.

## Hallazgos

- SPEC 008 documenta explícitamente que `GeneralCompanies` y sus vínculos en `CompanyApplications` no deben escribirse durante una propuesta de alta de Compañía; el vínculo se crea al guardar la propuesta del alta. No establece que hoy exista un flujo independiente de liga.
- `EntityRelationshipsComponent` renderiza el diagrama y selección de entidades; su TypeScript expone eventos de alta, pero no hay un output específico de enlace Compañía–Aplicación. El conector actual es un `span` decorativo; la captura del PO ubica la acción en la separación entre ambas tarjetas.
- La guía de proyecto confirma que `GeneralCompanies`/`CompanyApplications` representan el catálogo de empresas generales y las Aplicaciones habilitadas por empresa. No se debe confundir con `REFA.Companies` ni con la relación usuario-compañía.
- T002 verificó el esquema DEV, PK `(GeneralCompanyId, ApplicationId)`, FK a ambos catálogos, estados `IsActive` y la policy `FARO_ADMIN` de Faro. La comparación de API local con la copia activa de Mac no encontró operación de escritura ni SP compatible para este flujo. El conector sigue siendo decorativo hasta implementar la nueva ruta definida en `contracts/company-application-link-v1.md`.
- El flujo del PO determina la UX principal: preferir las dos selecciones estructuradas existentes, revisión y un único Guardar. Si falta selección, preguntar solo por ella. Doble confirmación se considera fuera del patrón solicitado.
- C-013-01 quedó resuelta por el PO: admitir solo extremos activos/autorizados, no duplicar vínculo efectivo y no reactivar ni crear otro si existe uno inactivo.
- El mapa visual exacto quedó registrado en `design-reference.md`; T014/T018 medirán colores computados sobre el candidato real.

## Riesgos y mitigación propuesta

| Riesgo | Mitigación/criterio |
|---|---|
| Duplicar el mismo par bajo reintento/concurrencia | verificación y constraint/serialización server-side; estado de operación antes de reintento |
| Autorizar solo en el cliente o enumerar catálogos indebidos | revalidar actor y alcance en API al leer y guardar |
| Selección de caja obsoleta o texto confundido con identidad | enviar IDs del estado estructurado y revalidar existencia/estado |
| Alertar éxito antes del commit | Success únicamente tras confirmación servidor; estado incierto no presenta éxito ni reenvía ciego |
| Crear vínculos parciales | transacción/operación atómica y prueba de falla; no declarar ese caso PASS sin inyección verificada |
| Romper conversaciones existentes al Cancelar | usar el manejo de captura temporal aprobado y verificar historial/restauración |

## Brechas durante el desarrollo

1. T004 debe cerrar preflight de API y dejar fixture sintético propio, seguro y reiniciable antes de E2E.
2. Implementar contrato y SP nuevos según T006–T010. El esquema ya ofrece clave compuesta única, así que no se requiere cambio de tabla.
3. Validar colores computados del conector y alertas durante verificación visual T014/T018.

Las decisiones funcionales de C-013-01 y el paquete están aprobados por PO-013-DEV-001. Los bloques que dependen de proveedor/DB esperan inventario T002–T004. No se ejecutó SQL ni se desplegó.
