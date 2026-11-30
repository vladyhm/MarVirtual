# Orden de scripts DB — SPEC 003

**Destino exclusivo:** `MarVirtualDb_Dev`. No ejecutar en producción.  
**Estado:** B1 bloqueado; los scripts marcados como pendientes no están listos
para ejecución. La autorización de alcance no sustituye la verificación del
catálogo/release DEV.

## Secuencia de ejecución prevista

| Orden | Script | Estado | Condición |
|---:|---|---|---|
| 0 | `000-preflight-dev.sql` | Disponible; no ejecutado | Sólo lectura. Aborta fuera de `MarVirtualDb_Dev` y lista metadatos de tablas/columnas, PK/UNIQUE, FK y parámetros SP sin leer filas de negocio ni definiciones de procedimientos. |
| 1 | `001-user-external-identities.up.sql` | Candidato disponible | Ejecutar sólo si el preflight demuestra que no existe un equivalente válido. El script valida nombre de DB, estructura de `security.Users`, PK/FK y evita sobrescribir objetos existentes. |
| 2 | `002-google-invitation-and-challenge-objects.sql` | Pendiente | Crear únicamente objetos faltantes y aprobados por el inventario; reutilizar equivalentes compatibles. |
| 3 | `003-google-auth-procedures.sql` | Pendiente | Crear/ajustar SP de invitación, consumo de challenge, vínculo transaccional y elegibilidad, contra el esquema y convenciones reales DEV. |
| 4 | `004-dev-smoke.sql` | Pendiente | Verificar vínculo válido, duplicado, FK inválida, expiración/reuso y atomicidad con fixture aprobado; limpiar dentro de transacción cuando sea posible. El candidato `test-user-external-identities-dev.sql` sólo cubre la tabla. |

## Reversión

1. Detener tráfico de prueba y confirmar impacto/dependencias.
2. Revertir los SP creados por la SPEC en orden inverso, usando scripts que se
   generarán junto con B1 y que primero validen que el objeto pertenece a esta
   entrega.
3. Revertir objetos de invitación/challenge creados por la SPEC, sólo si están
   vacíos y sin referencias externas.
4. Ejecutar `001-user-external-identities.down.sql` al final; sólo elimina la
   tabla si la creó este script y no contiene filas.

No hay aún scripts 2, 3 ni 4 ejecutables. Sus nombres son marcadores de orden,
no nombres confirmados de objetos SQL. No se inventan tablas, columnas, SP ni
relaciones antes de inspeccionar `MarVirtualDb_Dev`. Ninguno de estos scripts ha
sido ejecutado o validado contra DEV.
