# HMS — SPEC 003 Login Google Faro

- **SPEC / nivel:** `specs/003-login-google-faro/`; L3 por identidad,
  autorización, sesión y cambios de DB.
- **Bloques / dependencia:** B1 DB/SP → B2 Mantarraya Auth → B3 Angular.
  B2/B3 no inician hasta T004/T005 PASS.
- **Origen → destino actual:** Coordinator → Product Owner/DBA autorizado;
  después vuelve a Development en este mismo chat.
- **Autorización:** PO-003-REQ-001…007 en `AUTHORIZATIONS.md`; únicamente DEV,
  API/Angular locales y `MarVirtualDb_Dev`. Excluye producción, RAG/MCP, CRUD
  de roles, commit y push.
- **Estado:** IN_DEVELOPMENT, BLOCKED en B1. Preflight sólo lectura PASS;
  nueve scripts SQL up/down/smoke pasan `SET PARSEONLY` con ejecución
  deshabilitada. El primer intento de DDL fue rechazado por permiso
  `CREATE TABLE`. Post-check confirmó que no quedó objeto ni grant parcial.
- **Evidencia:** `handoffs/003-login-google-faro/DEV_REPORT.md`;
  `specs/003-login-google-faro/migrations/README.md`;
  `specs/003-login-google-faro/tests/test-plan.md`.
- **Snapshot previo:** `handoffs/003-login-google-faro/snapshots/b1-docs-before-block-20261129/`.
- **Criterios:** CA-001…CA-011; G-001…G-023. Aún sin resultados funcionales
  porque no se aplicaron objetos ni se implementó Auth/Angular.
- **Bloqueo adicional:** configuración ACS local vacía; invitación no enviada.
  Configurar proveedor exclusivamente DEV antes del recorrido punta a punta.
- **Acción manual del PO:** ejecutar scripts 001–005 en `MarVirtualDb_Dev` con
  identidad autorizada DDL o habilitar por canal seguro esa identidad concreta;
  no compartir credenciales en el chat/repositorio. Revisar resultados de T004
  y T005. No usar ni probar credenciales alternas.
- **Siguiente responsable:** Product Owner/DBA autorizado para el paso de DDL;
  Development retoma T004/T005 y B2/B3 al quedar B1 verificado.

## Git / rama / HEAD

`NO_DISPONIBLE` en raíz y API; no se inicializa Git ni se afirma equivalencia
con un release remoto.
