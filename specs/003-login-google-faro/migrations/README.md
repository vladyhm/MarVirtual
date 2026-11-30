# Orden de scripts DB — SPEC 003

**Destino exclusivo:** `MarVirtualDb_Dev`. Nunca ejecutar en producción.  
**Estado:** B1 aplicado y verificado en `MarVirtualDb_Dev`. El PO ejecutó
001–004; Development observó 004 `BOOTSTRAPPED` y smoke 005 `PASS`.

## Evidencia actual

- Preflight de sólo lectura confirmó `DB_NAME() = MarVirtualDb_Dev` y la ausencia
  de tabla equivalente de identidad externa, invitación o challenge.
- El intento inicial de `001` no tenía permisos DDL; posteriormente el PO
  ejecutó 001–004 en SSMS contra `MarVirtualDb_Dev`. Development verificó las
  tablas y los seis SP por metadatos y observó el resultado de bootstrap.
- Development ejecutó `005-dev-smoke.sql`; devolvió `PASS` y
  `VALID_LINK_AND_ONE_USE`. El script revierte los fixtures de prueba y
  confirma que PK/FK rechazan los casos inválidos. Resultado en
  `handoffs/003-login-google-faro/DEV_REPORT.md`.
- La configuración ACS local está vacía. No se envió invitación; su entrega y
  el recorrido end-to-end requieren configuración exclusivamente DEV del
  servicio existente, sin recurrir a producción.

## Secuencia

| Orden | Script | Estado | Propósito |
|---:|---|---|---|
| 0 | `000-preflight-dev.sql` | Preflight previo PASS; repetir justo antes de reanudar | Confirma destino DEV y equivalentes de esquema/SP; sólo lectura. |
| 1 | `001-user-external-identities.up.sql` | Aplicado por PO; objeto verificado | Crea `security.UserExternalIdentities` si no existe equivalente compatible. |
| 2 | `002-google-invitation-and-challenge-objects.sql` | Aplicado por PO; objetos verificados | Objetos de invitación de un uso y challenge anti-replay. |
| 3 | `003-google-auth-procedures.sql` | Aplicado por PO; seis SP verificados | SP de elegibilidad, invitación/challenge, vinculación transaccional y sesión. |
| 4 | `004-faro-bootstrap-access.sql` | `BOOTSTRAPPED`; grants verificados | Aprovisionamiento explícito y reversible para la aplicación Faro aprobada. |
| 5 | `005-dev-smoke.sql` | `PASS / VALID_LINK_AND_ONE_USE` | Vínculo, PK/FK, invitación/challenge, atomicidad y rollback en DEV. |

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
5. B2 Auth puede avanzar tras T004/T005 PASS. Configurar correo DEV con ACS
   existente antes del recorrido real invitación→Google; no enviar desde una
   configuración cuyo destino no esté confirmado.

Los nueve archivos SQL tienen validación sintáctica `PARSEONLY` PASS; ningún
resultado aquí afirma que los objetos fueron creados, que los SP compilan, que
el smoke pasó o que la reversión se probó.
