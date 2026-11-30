# HMS — SPEC 003 Login Google Faro

- **SPEC:** `specs/003-login-google-faro/`.
- **Nivel:** L3; identidad/autorización/sesión/DB.
- **Bloques:** B1 DB/SP → B2 Mantarraya Auth → B3 Angular; tasks T001–T013.
- **Origen → destino:** Product Owner → Coordinator → Development → Tester,
  mismo chat.
- **Autorización:** PO-003-REQ-001 en `AUTHORIZATIONS.md`: implementar lo
  solicitado sólo en DEV; sin producción, MCP/RAG, roles CRUD, commit/push.
- **Estado:** BLOCKED antes de `READY_FOR_DEV`; no se ha cambiado código
  Angular/API ni aplicado DDL. El preflight DEV sólo lectura pasó.
- **Último evento:** 2026-11-29 · preflight `000-preflight-dev.sql` PASS en
  `MarVirtualDb_Dev`; GUID del PO confirmado como aplicación activa `ELFARO`.
  No existe tabla/SP de identidad/invitación/challenge equivalente.
- **Bloqueos:** mecanismo de bootstrap/canal de invitación (Q-004). El PO
  proporcionó la cuenta Google de prueba denegada y aprobó el grant inicial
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
- **Siguiente responsable:** PO resuelve/presenta los insumos bloqueantes; sólo
  entonces Coordinator completa preflight y transfiere Development.

## Git / rama / HEAD

`NO_DISPONIBLE` en la raíz y en el checkout API: no se puede identificar
versión/branch/deployment de Mantarraya como DEV. No se inicializa Git.
