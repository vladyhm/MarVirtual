# Plan — SPEC 018

L3. API Mantarraya y SQL DEV como proveedores, Angular solo si necesita presentar grupos o selección. Revisar el contrato del explorador y preparar migración versionada reversible de `Chat_ExploreAccess` sin modificar tablas. Añadir resolución de relaciones según entidad origen/destino y filtros, con autorización vigente. Preservar contratos anteriores mediante una relación explícita nueva si cambia su semántica. Probar en candidato DEV tras aprobación y publicación autorizada. Verificar recorridos y regresiones con QA independiente.

## Contrato propuesto

Agregar un código de lectura específico para vínculos explícitos. Pasar filtros opcionales de compañía, aplicación y usuario con al menos un origen obligatorio. Resolver valores por catálogo sin asumir nombres únicos; devolver cada triple con sus identidades y etiquetas. Un filtro adicional intersecta el conjunto de filas, nunca genera combinaciones. Mantener intacto `COMPANY_APPLICATION_USER` para consultas de habilitación general. La API valida el alcance administrativo antes de consultar y devuelve aclaración para coincidencias ambiguas.

## Dependencias y reversión

SQL y pruebas de contrato preceden a API; API precede a integración y pruebas del chat. Conservar definición SQL anterior y paquete API anterior para reversión en DEV. No crear tablas ni modificar datos de negocio durante consultas. Validar autorización tanto en API como en el procedimiento.
