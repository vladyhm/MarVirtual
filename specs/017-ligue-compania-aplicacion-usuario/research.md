# Investigación — SPEC 017

- El PO confirmó que la tabla final ya existe y prefiere SP y API si no hace falta otra tabla.
- Los metadatos DEV muestran PK triple y FK a las dos relaciones base. No se requiere tabla, columna, índice ni migración de datos nueva.
- GeneralCompanies representa la compañía general. REFA.Companies y Users.CompanyId no sirven para esta autorización.
- Reutilizar los ligues 013, 014 y 015 como referencia de interacción, errores y recuperación. La operación triple requiere contrato propio.
- La autorización administrativa debe verificarse en cada operación del servidor. La política concreta se cotejará con el código oficial de Mantarraya antes de implementar.
- No se ejecutaron escrituras de negocio, pruebas funcionales ni despliegues en esta definición.

