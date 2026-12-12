SPEC 006 — Verificación posterior a corrección de Secrets QA
Fecha/zona: 2026-12-03 · America/Mexico_City

Después de que el PO corrigió la entrada «Usuario ADMIN portal FARO (QA)», el endpoint existente `/api/auth/login` a través de `http://localhost:4200` respondió HTTP 200 para `ELFARO`; los campos access/refresh estaban presentes. Los valores no se imprimieron ni guardaron. Se revocó inmediatamente la única fila de refresh reciente que correspondía a este smoke usando `security.Auth_RevokeRefreshToken`; no se mostró ningún ID/token. El chat no fue invocado.

Consulta parametrizada read-only a DEV con el identificador vigente de esa misma sección: un usuario coincidente, activo, email activado, sales activation=1, no bloqueado/no eliminado; rol ELFARO observado `FARO_ADMIN`. No se cambiaron roles ni se usó la cuenta de la captura.

Esto es preflight coordinador de credencial/API, no acuse ni dictamen QA de Tester. Falta que Tester repita el login desde su perfil aislado y que un origen sintético aislado esté conectado a una API DEV T042. No ejecutar Chat68 contra `MarVirtualDb_Dev` compartida. `marvirtual_dev` carece de `CREATE ANY DATABASE` y `ALTER ANY DATABASE`; requiere provisión por custodio SQL/DEV y una instancia T042 aislada por custodio API/DEV.

