# Plan — SPEC 011 Alta guiada de Roles

**Branch:** `011-alta-rol-guiada`
**Fecha:** 2026-12-12 · America/Mexico_City
**Spec:** [`spec.md`](spec.md)
**Estado:** aprobado por el PO para implementación DEV (2026-12-12).
**Nivel:** L3 propuesto.  
**Destino propuesto:** API compartida Mantarraya en DEV de Mac mini y Angular local. Producción excluida.

## Summary

Agregar al flujo Faro una captura guiada para crear un Rol en una Aplicación existente. El servidor usará identidad autenticada, autorizará `FARO_ADMIN` en `ELFARO`, revalidará que la Aplicación elegida siga activa y persistirá un único registro `security.Roles` al confirmar. Crear el catálogo no asigna Pantallas, Usuarios ni permisos. La API unificada existente es el proveedor; Angular no accede a SQL.

## Technical Context

| Área | Decisión / contexto |
|---|---|
| Cliente | Angular 22, TypeScript 6; aplicación `MarVirtualWeb/`, composición por dominio `features/access-admin/`. |
| Proveedor | API compartida ASP.NET Core en .NET 8, código oficial `D:/Proyectos/API_dev/Mantarraya.Auth.Api/`; no crear API paralela. |
| Persistencia | SQL Server por API y `MARVIRTUAL.Chat_RoleRegistration`. Se agrega una tabla auxiliar para estado/recovery idempotente. No cambia `security.Roles`, sus constraints, permisos ni asignaciones. |
| Dependencias principales | Angular, RxJS, Vitest y tooling existente; API con Dapper y Microsoft.Data.SqlClient. No se agrega dependencia en este borrador. |
| Pruebas | Pruebas unitarias/contractuales API en `Mantarraya.Auth.Api.Tests/`; pruebas focales Angular/Vitest en `MarVirtualWeb/src/app/features/access-admin/`; matriz de ejecución en [`tests/test-plan.md`](tests/test-plan.md). |
| Plataforma y ambiente | Web desktop/móvil; API DEV en Mac mini por ruta/túnel ya documentados y Angular local. Sin producción. |
| Rendimiento y escala | No se introduce un SLA ni carga nueva. La escritura es una entidad por confirmación y la unicidad se garantiza en SQL; medir la respuesta con el baseline operativo existente. |
| Restricciones | Autorización server-side; no SQL desde Angular; no bitácora administrativa; fixtures sintéticos propios y cleanup exacto; no modificar asignaciones ni producción. |

## Constitution Check

| Regla | Estado | Aplicación |
|---|---|---|
| SDD aprobado antes de implementación | PASS | El PO aprobó SPEC/Plan/Tasks/test-plan con «Adelante con el desarrollo entonces» el 2026-12-12. La ejecución sigue los gates técnicos de cada bloque. |
| API compartida y contrato versionado | PASS de diseño | La operación se agrega al proveedor Mantarraya existente si T001 confirma que no hay ruta compatible. El contrato `role-registration-v1.md` es propuesta, no API desplegada. |
| Autorización y datos | PASS de diseño | La decisión PO queda en `clarify.md`: `FARO_ADMIN` en `ELFARO`, sobre Aplicaciones activas; API revalida sesión, rol y estado al guardar. No se confía en el body del cliente. |
| SQL y acceso | PASS del delta autorizado | Preflight SQL autenticado; migración aditiva solo para la operación Role y su SP, con rollback exacto. Sin cambios en tablas/índices de negocio ni permisos. |
| Fixture, no-mutación y repetición | PASS de diseño | Alta propia y correlacionada; comprobar exactamente un Rol y cero filas nuevas en tablas de asignación; consultar estado de la misma operación antes de POST tras respuesta perdida. |
| QA L3 y cierre | PASS como gates | Primero smoke/candidato exacto y preflight; Tester independiente. Solo el PO cierra. |
| Fidelidad visual | Referencia de alcance resuelta; comparación de implementación pendiente | T004 fija reutilizar Pantallas exactamente, sin cambio visual; T021 compara la implementación real antes de `READY_FOR_QA`. |

No hay violación constitucional que requiera una excepción. La falta actual de endpoint de creación es un trabajo del proveedor dentro del diseño propuesto, no justificación para una API paralela. La aprobación del paquete no sustituye los gates de candidato, fixture, QA ni aprobación visual.

## Estrategia y arquitectura

Reutilizar el flujo de captura de Pantallas solo donde contrato, estados y limpieza sean compatibles. El cliente transmite selección estructurada `ApplicationId`, `Name` y `Description`; el servidor toma actor/rol de la sesión, valida el alcance y persiste por el patrón actual. La constraint única `(ApplicationId, Name)` es la autoridad ante concurrencia. La consulta de duplicado previa, si el patrón la usa, no reemplaza el constraint ni una operación atómica.

El contrato `open/view/capture/confirm/status/cancel` está cerrado en T003. No existe operación ni persistencia específica de Role; la extensión aprobada de T008 agrega la tabla temporal aislada y el procedimiento parametrizado. Ninguna ruta se presume disponible o desplegada hasta el candidato T011 y el cotejo OpenAPI.

## Bloques y dependencias

1. **B1 — Cierre de diseño:** T001 inventario API/source, T002 collation DEV, T003 contrato nuevo y T004 referencia de Pantallas completados. El delta SQL auxiliar/idempotencia fue autorizado por PO el 2026-12-12 y se documenta en data model.
2. **B2 — Preflight y fixture:** T005 preflight API/SQL por vías aprobadas; T006 baseline y fixture sintético propio con correlación y cleanup exactos. No iniciar escritura si el postcheck no puede atribuirse al fixture.
3. **B3 — Proveedor API/persistencia:** T007–T010 implementan API y procedimiento, tabla auxiliar, autorización, unicidad/idempotencia y pruebas. Mantener el contrato dentro de la API compartida; no modificar esquema de negocio.
4. **B4 — Cliente Angular:** T012–T014 selección estructurada, formulario, resumen, cancelación y recuperación de respuesta incierta, con pruebas/build locales. Proveedor y contrato preceden al consumidor.
5. **B5 — Integración y bordes:** T015 E2E Developer es la primera prueba funcional; luego T016 Tester independiente, T017–T019 bordes/invariantes, T020 Tester de bordes y T021 regresión visual. No ejecutar Tester antes de las puertas L3.
6. **B6 — Salida:** T022 conciliación de cobertura/reportes y recomendación; T023 decisión formal de cierre del PO. Sin `QA_PASSED` por build, Swagger o resultados focales.

**Grafo de dependencias:** aprobación PO → T002/T003/T004 → T005 → T006 → T007–T010 → T011 publicación DEV autorizada → T012–T014 → T015 → T016 → T017–T021 según fixtures/cambios → T022 → T023. T002 no bloquea el cierre documental del paquete, pero sí los casos cuyo resultado dependa de la comparación efectiva del nombre.

## Testabilidad y preflight

La matriz [`tests/test-plan.md`](tests/test-plan.md) mapea AC-011-01..10 a capa, entorno/dispositivo, cuenta/rol, fixture, preparación/reset, resultado esperado, evidencia y roles. AC-011-01 es el primer caso ejecutable tras las puertas y exige un Rol sintético propio, `Id` generado, vínculo al Application elegido y cero escrituras en tablas de asignación. Los casos negativos verifican autorización y ausencia de escritura.

Antes de cualquier consulta o escritura SQL, ejecutar el preflight autenticado independiente de [`handoffs/WORKFLOW.md`](../../handoffs/WORKFLOW.md#preflight-sql-dev-para-spec-que-requieren-consultar-o-migrar). Aplicar solo el script SPEC011 revisado y conservar su rollback. Antes de `READY_FOR_QA`, Developer debe registrar preflight y smoke del candidato exacto; Tester valida acceso, fixtures/reset y referencias y deja su acuse independiente. Un fallo bloquea solo casos dependientes; no elimina criterios.

## Seguridad, datos y limpieza

- Validar identidad, rol Faro, estado activo y `ApplicationId` en servidor en la operación de escritura.
- Restringir la escritura a `security.Roles`; alta no modifica `RoleScreens`, `UserRoles`, `ApplicationUsers` ni otras asignaciones.
- Aceptar `Name` de 1–50 y `Description` null/0–200 conforme a SPEC; no normalizar mayúsculas, acentos o espacios sin evidencia de collation/contrato.
- Crear únicamente fixtures sintéticos propios. Antes de cleanup, guardar correladores/IDs completos en evidencia restringida y comprobar ausencia de asignaciones. Borrar solo el Rol propio por su ID y verificar ausencia exacta.
- No exponer credenciales, tokens, bodies sensibles ni IDs completos en chat o reportes públicos.

## Project Structure

```text
MarVirtualWeb/src/app/features/access-admin/
├── components/                 # captura, resumen y selección estructurada reutilizada
├── models/                     # DTOs de alta Role, separados de entidades existentes
├── pages/                      # integración en la página de administración
└── services/                   # flujo y cliente HTTP de Role

D:/Proyectos/API_dev/Mantarraya.Auth.Api/
├── Controllers/Rag/            # endpoint versionado de alta, tras T003
├── Data/                        # repositorio de Role siguiendo patrón existente
└── Models/RagMarVirtual/         # contratos/DTOs tipados

D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/
└── pruebas unitarias y contractuales focales del endpoint y autorización

specs/011-alta-rol-guiada/
├── contracts/role-registration-v1.md
├── data-model.md
└── tests/test-plan.md
```

Los directorios son límites propuestos según la estructura observada; T003 debe determinar nombres finales y confirmar si el proveedor ya ofrece un recurso reutilizable. No se crea código ni endpoint con este Plan.

## Despliegue y entrega

La aprobación conjunta del paquete autoriza expresamente el destino `mantarraya-dev` conforme al registro vigente; la autorización PO posterior cubre únicamente la persistencia auxiliar SQL DEV indicada en `AUTHORIZATIONS.md`. No publicar a producción ni a otro destino. Usar el mismo paquete/hash en Preparar/Enviar después de compilar y ejecutar regresiones. Swagger/`Estado` acredita disponibilidad, no funcionalidad; el E2E y smoke usarán candidato identificado.

## Complexity Tracking

No se propone excepción constitucional, proyecto paralelo, nueva dependencia, tabla o índice. Si la investigación de T003/T002 demuestra que hace falta cualquiera de esos elementos, detener ese cambio y actualizar el SDD para aprobación antes de implementarlo.
