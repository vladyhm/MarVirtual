# HMS — SPEC 003 Login Google Faro

- **SPEC:** `specs/003-login-google-faro/`.
- **Nivel:** L3; identidad/autorización/sesión/DB.
- **Bloque:** B-007; tasks T001–T012.
- **Origen → destino:** Product Owner → Coordinator → Development → Tester,
  mismo chat.
- **Autorización:** PO-003-REQ-001 en `AUTHORIZATIONS.md`: implementar lo
  solicitado sólo en DEV; sin producción, MCP/RAG, roles CRUD, commit/push.
- **Estado:** BLOCKED antes de `READY_FOR_DEV`; no se ha cambiado código
  Angular, API ni `API/DataBase`, ni se ha aplicado migración. Up/down/smoke
  están sólo como scripts candidate bajo el paquete SPEC.
- **Último evento:** 2026-11-29 · revisión local y preparación de SPEC/migración
  candidate; connection target/checkout no verificados.
- **Bloqueos:** rama/release API DEV, conexión exacta a `MarVirtualDb_Dev`,
  catálogo de app Faro, Client ID/proyecto/host DEV, primer UserId/test accounts,
  delivery invitation, nonce/challenge y refresh storage; preguntas Q-001…Q-005.
- **Destino permitido:** `MarVirtualWeb/`, Mantarraya Auth checkout verificado
  para DEV, SQL DEV `MarVirtualDb_Dev` solamente. Confirmar DB_NAME antes de DDL.
- **Criterios:** CA-001…CA-011; matriz G-001…G-021 en test-plan.
- **Evidencia:** contratos, inventario local, scripts candidatos y Analyze bajo
  `specs/003-login-google-faro/`; aún no hay evidencia de ejecución DEV.
- **Siguiente responsable:** PO resuelve/presenta los insumos bloqueantes; sólo
  entonces Coordinator completa preflight y transfiere Development.

## Git / rama / HEAD

`NO_DISPONIBLE` en la raíz y en el checkout API: no se puede identificar
versión/branch/deployment de Mantarraya como DEV. No se inicializa Git.
