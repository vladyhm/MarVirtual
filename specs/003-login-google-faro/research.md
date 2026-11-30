# Research — SPEC 003 Login Google Faro

**Fecha:** 2026-11-29 · `America/Mexico_City` · **Nivel:** L3.

## Decisiones fijadas por el Product Owner

| Decisión | Evidencia/razón | Alternativas descartadas |
|---|---|---|
| Usar Mantarraya Auth existente y sólo DEV. | Instrucción PO-003-REQ-001/002 y arquitectura vigente. | API paralela y producción quedan fuera. |
| Google autentica; acceso Faro depende de usuario interno/membership elegible. | Requisitos de la SPEC. | Alta por coincidencia de correo y permisos por defecto quedan prohibidos. |
| Primera vinculación por invitación de un uso, con hash, vencimiento y consumo/vínculo atómicos. | Requisito PO. | Crear usuario o vincular automáticamente por email. |
| B1 scripts DB/SP → B2 endpoints Auth → B3 conexión Angular. | Aclaración directa del PO. | Implementar consumidor antes de proveedores. |
| Solicitudes nuevas sin parámetros funcionales por path/query. | Aclaración directa del PO. | Transportar credential, invitation, IDs u otros parámetros en URL. |

## Evidencia del checkout local (no acredita DEV)

La investigación de rutas, DTO, SP locales, CORS, Angular, client Google y
checkout está en [research/dev-inventory.md](research/dev-inventory.md). Hechos
relevantes: Angular usa Angular 22, TypeScript 6 y RxJS 7.8; Mantarraya Auth
local apunta a .NET 8 y SQL Server; existen contratos legacy de login,
refresh, logout y `my-screens`; la conexión no identifica `MarVirtualDb_Dev`;
el checkout Auth no tiene metadata Git utilizable. Son observaciones locales,
no hechos del runtime DEV.

## Resultado de búsqueda de equivalencias

- Los scripts locales incluyen usuarios, membership por aplicación, roles,
  pantallas y SP para login/sesión/menú.
- No aparece una tabla/SP de identidad externa o invitación en el conjunto local
  inspeccionado. Esto no prueba que falte en DEV.
- El candidato exacto `security.UserExternalIdentities` existe como script de
  migración bajo SPEC. Sólo puede aplicarse si el preflight detecta que no hay
  equivalente válido.
- El preflight `migrations/000-preflight-dev.sql` enumera metadatos sin leer
  registros de negocio. No se ha ejecutado.

## Decisiones técnicas sujetas a preflight

1. Buscar equivalentes de identidad, invitación, challenge, elegibilidad y SP
   de sesión en DEV. Reutilizarlos cuando sean compatibles; generar SQL sólo
   para las brechas verificadas.
2. Mantener Controller → Repository → SP → tablas. Los SP resuelven reglas de
   datos/transacción; Auth valida la identidad, sesión, formato y autorización.
3. Antes de añadir una dependencia de validación Google, inspeccionar
   referencias existentes en Auth. La Constitution prohíbe dependencias nuevas
   sin aprobación; si el runtime no trae un verificador adecuado, documentar la
   brecha y escalarla al PO.
4. Mantener parámetros de operación en JSON body. `my-screens` no recibe
   `userId`, `applicationId` ni permisos en query/path; se derivan de la sesión.

## Alternativas evaluadas

- **API alterna o Angular→SQL:** rechazadas por la Constitution.
- **Auto-vinculación por email:** rechazada por el PO y no garantiza que el
  usuario interno corresponda a `sub` de Google.
- **Tokens Google para Mantarraya:** rechazado; Auth emite sesión interna Faro.
- **Crear tablas/SP por intuición:** rechazado; rompería reutilización e
  integridad del esquema compartido.

## Pendientes de investigación que bloquean ejecución DEV

Quedan por definir una cuenta Google válida denegada, bootstrap/canal de
invitación y catálogo/grant inicial (Q-003, Q-004, Q-007). El PO designó al
primer operador y aprobó challenge de un uso, access en memoria y refresh en
`sessionStorage` (C-009). Checkout local, orígenes y `DB_NAME()` están
verificados.
