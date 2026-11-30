# HMS — SPEC 003 Login Google Faro

- **SPEC:** `specs/003-login-google-faro/`.
- **Nivel:** L3; identidad/autorización/sesión/DB.
- **Bloques:** B1 DB/SP → B2 Mantarraya Auth → B3 Angular; tasks T001–T013.
- **Origen → destino:** Product Owner → Coordinator → Development → Tester,
  mismo chat.
- **Autorización:** PO-003-REQ-001 en `AUTHORIZATIONS.md`: implementar lo
  solicitado sólo en DEV; sin producción, MCP/RAG, roles CRUD, commit/push.
- **Estado:** IN_DEVELOPMENT desde `READY_FOR_DEV`; se registró la aprobación del
  destinatario/canal inicial. Al iniciar esta transición aún no se había
  cambiado código Angular/API ni aplicado DDL; preflight inicial sólo lectura PASS.
- **Último evento:** 2026-11-29 · preflight `000-preflight-dev.sql` PASS en
  `MarVirtualDb_Dev`; GUID del PO confirmado como aplicación activa `ELFARO`.
  No existe tabla/SP de identidad/invitación/challenge equivalente.
- **Decisiones:** Q-004 resuelta; PO autorizó la cola de correo existente para
  la invitación inicial al destinatario verificado. El PO proporcionó cuenta
  Google de prueba denegada y aprobó el grant inicial
  `FARO_ADMIN` / `ACCESOS_SISTEMAS`; no se guarda la cuenta de prueba en archivos.
  También designó operador e invitador inicial y aprobó la sesión.
- **Destino permitido:** `MarVirtualWeb/`, API local `API/Mantarraya.Auth.Api/`
  en localhost y SQL local `MarVirtualDb_Dev`. Confirmar DB_NAME antes de cada
  ejecución mutable.
- **Criterios:** CA-001…CA-011; matriz G-001…G-022 en test-plan.
- **Evidencia:** contratos, inventario DEV y preflight de solo lectura PASS,
  scripts candidatos y Analyze bajo `specs/003-login-google-faro/`.
- **B1:** manifest de orden/reversión y preflight de metadatos sólo lectura ya
  disponibles; migración de identidad candidata; scripts de invitación/challenge
  y SP esperan inventario real para no inventar objetos.
- **Último evento:** EXE-003-001, 2026-11-29 13:07 America/Mexico_City; snapshot
  documental previo en `snapshots/sdd-clarify-20261129/`.
- **Siguiente responsable:** Development; repetir preflight local mutable y
  verificar el proveedor de correo DEV antes de crear datos o enviar invitación.

## Git / rama / HEAD

`NO_DISPONIBLE` en la raíz y en el checkout API: no se puede identificar
versión/branch/deployment de Mantarraya como DEV. No se inicializa Git.
