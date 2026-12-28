# Analyze — SPEC 018

Hallazgo confirmado en código. `RagChatCatalogLanguage` solo reconoce tránsito de compañía a usuario en una forma específica. `Chat_ExploreAccess` limita `COMPANY_APPLICATION_USER` a `LEFT_TO_RIGHT` y consulta `CompanyApplications` más `ApplicationUsers`, sin usar `UserCompanyApplications`.

La consulta de la captura requiere origen usuario y resultados compañía y aplicación. La propuesta separa el vínculo explícito de la habilitación general existente. Pendiente aprobación conjunta del alcance y destinos antes de editar API o SQL compartidos. No se ejecutaron consultas DEV ni despliegues para este análisis.

## Cobertura y riesgo

- Fuente → consulta SQL autorizada → resolución de intención API → presentación → QA. No hay cambios de tablas.
- La pertenencia triple puede diferir de la membresía por aplicación. Unir solo las dos relaciones base produciría resultados falsos para esta consulta.
- Mantener la semántica del código anterior evita regresiones en consultas de habilitación. Probar consultas de pares, triples, filtros cruzados, datos inactivos y permisos.
- Se requiere aprobación del paquete y del destino DEV para modificar y publicar API/SP. El SPEC 017 conserva su estado y evidencia.
