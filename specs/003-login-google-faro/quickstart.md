# Guía de validación — SPEC 003 Login Google Faro

**Estado:** bloqueada para ejecución integrada. Esta guía no afirma que las
pruebas se hayan ejecutado.

## Prerrequisitos

1. Identificar el checkout/release de Mantarraya Auth que sirve DEV.
2. Obtener conexión segura al destino y confirmar `DB_NAME()` sea exactamente
   `MarVirtualDb_Dev`.
3. Confirmar en catálogo DEV código/ID Faro, membership y elegibilidad; aprobar
   un UserId interno y cuentas Google autorizada/no autorizada de prueba.
4. Resolver quién emite la invitación, canal confiable, challenge/replay y
   almacenamiento refresh en `clarify.md`.
5. Confirmar origen Angular y base API exactos, CORS, client ID de GIS y
   configuración segura. No copiar ni registrar secretos/tokens.

Si falta cualquiera de estos prerrequisitos, registrar `BLOCKED` y detener la
ejecución en esa puerta.

## Secuencia B1 — DB/SP

Ejecutar en una sesión SQL autorizada y conectada a DEV, en este orden:

1. Inspeccionar `migrations/README.md`.
2. Ejecutar `migrations/000-preflight-dev.sql`; validar catálogo y guardar
   metadatos sanitizados.
3. Reutilizar objetos equivalentes válidos. Ejecutar
   `migrations/001-user-external-identities.up.sql` sólo si el preflight
   confirma ausencia de equivalente.
4. Completar y ejecutar scripts de objetos y SP que el inventario justifique,
   siguiendo el manifest. Actualmente estos scripts no están generados.
5. Con fixture autorizado, ejecutar smoke válido/duplicado/FK/expiración/reuso
   y comprobar rollback/atomicidad. No usar datos productivos.

La reversión se hace en orden inverso según el manifest, únicamente para objetos
creados por SPEC 003.

## Secuencia B2 — Mantarraya Auth

Cuando B1 y las rutas/contratos de DEV estén verificados:

1. Ejecutar pruebas de contrato para challenge y `POST /api/auth/login/google`.
2. Confirmar que solicitudes con datos usan body JSON y ninguna ruta/query
   transporta parámetros funcionales. Mantener
   `GET /api/auth/my-screens` sin parámetros URL.
3. Verificar tokens Google inválidos, vencidos, emisor/audiencia incorrectos,
   nonce reusado, usuario sin Faro y elegibilidad retirada.
4. Regresar login tradicional sin cambios y probar refresh/logout.

## Secuencia B3 — Angular

Desde el origen Angular DEV confirmado:

1. Login GIS exitoso con cuenta invitada y elegible; navegar sólo después de
   recibir sesión interna de Faro.
2. Cancelación, error, token inválido y cuenta Google sin acceso permanecen en
   `/login` sin session ni ruta protegida.
3. Confirmar `my-screens`, URL directa sin sesión, expiración/refresh, logout y
   reingreso sin segunda invitación.
4. Comprobar aislamiento frente a otra aplicación.

## Evidencias a registrar

Development registra salida, entorno identificado, fecha/zona, caso, resultado,
versión y limitaciones en `DEV_REPORT.md`/`EVIDENCE_INDEX.md` sin valores
sensibles. Tester ejecuta su propia matriz L3 en el handoff correspondiente;
ninguna ejecución está acreditada por esta guía.
