# HMS — SPEC 003 Login Google Faro

- **SPEC / nivel:** `specs/003-login-google-faro/`; L3 por identidad,
  autorización, sesión y cambios de DB.
- **Bloque actual:** B2 Mantarraya Auth, tareas T006–T008. B1 (T001–T005)
  está PASS; B3 Angular permanece pendiente.
- **Origen → destino:** Coordinator → Development, en este mismo chat.
- **Autorización:** PO-003-REQ-001…007 en `AUTHORIZATIONS.md`; el PO ordenó
  continuar el desarrollo. Sólo `API/Mantarraya.Auth.Api/` y pruebas locales
  asociadas, contra `MarVirtualDb_Dev`. Sin producción, RAG/MCP, CRUD de roles,
  cambios fuera de SPEC 003, commit ni push.
- **Precondiciones B1:** PO aplicó scripts 001–004 en DEV; Development verificó
  tablas/SP, observó `BOOTSTRAPPED` y ejecutó 005 con `PASS`. Referencia:
  `handoffs/003-login-google-faro/DEV_REPORT.md`.
- **Objetivo B2:** cerrar contrato API verificado, añadir pruebas negativas y
  positivas de contrato aplicables, implementar challenge/login Google por
  Controller → Repository → SP, validar GIS ID token del lado servidor y
  emitir sesión interna Faro. Mantener login tradicional sin cambios.
- **Criterios:** CA-001…CA-007, CA-010 y casos G-001…G-023 que correspondan a
  challenge/login; ningún bearer Google para endpoints Mantarraya; no pasar
  parámetros de negocio por URL; no exponer tokens/secretos/PII.
- **Bloqueos/límites conocidos:** ACS local vacío; no enviar invitación hasta
  confirmar configuración DEV del servicio. Este bloqueo impide E2E de correo,
  no el desarrollo aislado de B2. No agregar paquetes sin aprobación.
- **Evidencia/historial:** `DEV_REPORT.md`, `EVIDENCE_INDEX.md`,
  `EXECUTIONS.md`; snapshot previo a transición en
  `snapshots/b1-to-b2-20261129/`.
- **Git / rama / HEAD:** `NO_DISPONIBLE`; no inicializar Git.
- **Siguiente responsable:** Development. Al concluir B2, devolver HMS a
  Coordinator; no iniciar B3 antes de verificar el proveedor API.
