# Orden de scripts DB — SPEC 003

**Destino exclusivo:** `MarVirtualDb_Dev`. Nunca ejecutar en producción.  
**Estado:** B1 preparado; aplicación bloqueada por permisos DDL de la identidad
SQL disponible. Ningún script mutante se aplicó.

## Evidencia actual

- Preflight de sólo lectura confirmó `DB_NAME() = MarVirtualDb_Dev` y la ausencia
  de tabla equivalente de identidad externa, invitación o challenge.
- Development preparó los scripts indicados abajo y pasó SQLCMD
  `SET PARSEONLY ON` en los nueve scripts up/down/smoke. La ejecución estaba
  deshabilitada. Esto comprueba parseo, no compilación ni comportamiento SQL.
- Se intentó el primer objeto mediante `001-user-external-identities.up.sql`;
  SQL Server rechazó `CREATE TABLE` por falta de permiso en
  `MarVirtualDb_Dev`. La transacción revirtió. Una lectura posterior confirmó
  que no hay objetos de SPEC 003 ni grant parcial.
- No se buscarán/alternarán otras credenciales. La reanudación requiere que el
  PO/DBA ejecute estos scripts con una identidad DDL autorizada o habilite esa
  identidad por un canal seguro fuera del repositorio y del chat.
- La configuración ACS local está vacía. No se envió invitación; la prueba de
  correo requiere una conexión exclusivamente DEV en la configuración ya
  existente, sin recurrir a producción.

## Secuencia

| Orden | Script | Estado | Propósito |
|---:|---|---|---|
| 0 | `000-preflight-dev.sql` | Preflight previo PASS; repetir justo antes de reanudar | Confirma destino DEV y equivalentes de esquema/SP; sólo lectura. |
| 1 | `001-user-external-identities.up.sql` | No aplicado; primer intento bloqueado por permiso | Crea `security.UserExternalIdentities` si no existe equivalente compatible. |
| 2 | `002-google-invitation-and-challenge-objects.sql` | No aplicado; parseo PASS | Objetos de invitación de un uso y challenge anti-replay. |
| 3 | `003-google-auth-procedures.sql` | No aplicado; parseo PASS | SP de elegibilidad, invitación/challenge, vinculación transaccional y sesión. |
| 4 | `004-faro-bootstrap-access.sql` | No aplicado; parseo PASS | Aprovisionamiento explícito y reversible para la aplicación Faro aprobada. |
| 5 | `005-dev-smoke.sql` | No aplicado; parseo PASS | Prueba de vínculo, PK/FK, invitación/challenge, atomicidad y reversión en DEV. |

Los down scripts asociados son `001-user-external-identities.down.sql`,
`002-google-invitation-and-challenge-objects.down.sql`,
`003-google-auth-procedures.down.sql` y
`004-bootstrap-faro-access.down.sql`. Ejecutar únicamente si los up fueron
aplicados y sólo tras revisar dependencias/estado. La reversión es orden inverso
(04, 03, 02, 01); cada script debe abortar si hay datos/dependencias que no
puedan eliminarse sin pérdida. No ejecutar los down como parte de la prueba de
parseo o como sustituto de un rollback probado.

## Reanudación segura

1. Una persona con autorización DDL confirma por su propio canal que está
   conectada a `MarVirtualDb_Dev`; ejecutar el preflight y revisar su resultado.
2. Aplicar scripts 001–004 serialmente y revisar cada salida antes de avanzar.
3. Ejecutar `005-dev-smoke.sql`; sólo un resultado observado permite marcar
   PK/FK, transacción, invitación/challenge y rollback como verificados.
4. Registrar resultado sanitizado en `handoffs/003-login-google-faro/DEV_REPORT.md`
   y `EVIDENCE_INDEX.md`. No guardar correos, secretos, tokens ni códigos de
   invitación.
5. Sólo tras T004/T005 PASS podrá comenzar B2 Auth. Configurar correo DEV con
   ACS existente antes del recorrido real invitación→Google; no enviar desde
   una configuración cuyo destino no esté confirmado.

Los nueve archivos SQL tienen validación sintáctica `PARSEONLY` PASS; ningún
resultado aquí afirma que los objetos fueron creados, que los SP compilan, que
el smoke pasó o que la reversión se probó.
