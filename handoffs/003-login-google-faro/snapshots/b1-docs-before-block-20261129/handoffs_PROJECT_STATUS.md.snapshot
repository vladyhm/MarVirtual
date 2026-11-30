# Estado vigente — MarVirtualFaro

**Actualización:** 2026-11-29 · `America/Mexico_City`.

## SPEC activa

- **SPEC 003 — Inicio de sesión Google para Faro:** IN_DEVELOPMENT, nivel L3.
- Paquete: `specs/003-login-google-faro/`; `.specify/feature.json` apunta a
  este paquete.
- El PO autorizó el alcance sólo en DEV mediante PO-003-REQ-001/002. El target
  es API local + Angular local + `MarVirtualDb_Dev` local; el preflight de
  metadatos pasó y no aplicó cambios.
- Client ID web designado por el PO está presente en `.secrets`; no se
  transcribió ni se usó Client Secret. Orígenes locales: Angular
  `http://localhost:4200`, API `http://localhost:5008`.
- La elegibilidad observada localmente incluye `EmailActivated` y
  `SalesActivationStatus`, además de estado/membership; debe validarse contra
  la rama y DB DEV antes de implementar.
- El catálogo DEV incluye la aplicación activa `ELFARO` con el GUID
  proporcionado por el PO. No se creó una fila duplicada. La migración up/down
  de `UserExternalIdentities` es sólo candidate; no se aplicó. No se tocó
  `security.Users`.
- B1 DB/SP → B2 Auth → B3 Angular está `BLOCKED` sólo por el mecanismo de
  bootstrap/canal de invitación (Q-004). El PO proporcionó cuenta denegada de
  prueba (no se conserva su dirección en archivos) y aprobó el catálogo/grant
  inicial `FARO_ADMIN` / `ACCESOS_SISTEMAS`. El operador inicial
  y el diseño
  challenge/sesión están definidos. El manifest y preflight SQL están en
  `specs/003-login-google-faro/migrations/README.md`.
- Siguiente paso: Development ejecuta B1→B2→B3 en el mismo chat y registra
  preflight, migraciones, pruebas y límites en DEV_REPORT antes del handoff L3.

## SPEC cerrada anterior

- SPEC 002 — Login visual y Administración de accesos permanece cerrada por
  excepción PO en alcance L1 en `specs/002-faro-login-accesos/`. Se reubicó
  desde el prefijo histórico `001-` a petición del PO; el cierre se conserva.
- El prototipo visual de `MarVirtualWeb/` no provee login real; es sólo
  referencia de UI para esta SPEC 003.

No se modificó API ni `API/DataBase` y no se tocó producción. Los SQL up/down/
smoke son candidates dentro de la carpeta SPEC; no se aplicaron. No commit ni
push. La raíz no tiene Git metadata verificable; API metadata local también
`NO_DISPONIBLE`.
