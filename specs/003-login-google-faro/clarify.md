# Clarify — SPEC 003 Login Google Faro

**Estado:** READY_FOR_DEV · **Nivel:** L3 · **Fecha:** 2026-11-29 · `America/Mexico_City`.

## Respuestas confirmadas

| ID | Decisión | Estado |
|---|---|---|
| C-001 | Mantarraya Auth existente, destino `MarVirtualDb_Dev`, sin producción. | Confirmada por el PO. El target es `API/Mantarraya.Auth.Api/` ejecutado localmente; preflight de solo lectura confirmó `DB_NAME() = MarVirtualDb_Dev`. No se identificó un release remoto de DEV y no se usa como target de este desarrollo. |
| C-002 | GIS popup con botón oficial; usar el Client ID público designado para `ElFaroWeb` en `ElFaroMV`; sin Client Secret ni scopes Gmail/Drive. | Designación y modo GIS confirmados por el PO; el Client ID designado está disponible en `.secrets` sin transcribirlo. Sólo se usará el ID público; no hay verificación independiente de la consola Google. |
| C-003 | Identidad interna existente; no crear usuarios ni enlazar automáticamente por email. | Confirmada por el PO. |
| C-004 | Invitación de un uso/expirable ligada a UserId y Faro; hash guardado y consumo/vínculo transaccionales. | Confirmada por el PO; quién la emite/entrega y entidades equivalentes DEV pendientes. |
| C-005 | Aplicar elegibilidad existente, incluida comprobación de EmailActivated y SalesActivationStatus; no alterar otras apps. | Confirmada por el PO; código local confirma ambas más estado y membership activa. |
| C-006 | `UserExternalIdentities` con UserId FK, Provider, ProviderSubject texto, CreatedAt UTC, PK Provider+Subject, sin secretos/columnas en Users. | Confirmada por el PO si no existe equivalente que cumpla en DEV. |
| C-007 | Entrega dividida en B1 scripts de DB/SP ordenados, B2 endpoints Auth, B3 conexión Angular. | Confirmada por el PO. B1 debe entregar scripts ordenados para ejecución en DB; el preflight no aplica cambios. |
| C-008 | Los endpoints nuevos no transportan parámetros por URL (path/query); las entradas van en JSON body. | Confirmada por el PO. `my-screens` conserva GET sin parámetros y deriva alcance de la sesión interna. |
| C-009 | Challenge anti-replay y estado SPA. | El PO aprueba nonce/challenge persistido de un uso, access token sólo en memoria y refresh en `sessionStorage` hasta cerrar la pestaña. |
| C-010 | Identificador de aplicación Faro. | El GUID proporcionado por el PO ya existe como `security.Applications.Id`; el catálogo lo identifica con `Code=ELFARO`, `Name=ELFARO`, `IsActive=1`. No se crea otra aplicación ni código. |
| C-011 | Primer operador Faro. | El PO designó una cuenta interna existente; consulta DEV de sólo lectura encontró una coincidencia elegible. No se guarda su email ni `UserId` en evidencia. La aplicación aún no tiene membership, roles ni pantallas. |
| C-012 | Cuenta válida Google sin acceso para G-004. | El PO proporcionó una cuenta de prueba; su dirección se conserva fuera del repositorio y no se registra en reportes/evidencia. |
| C-013 | Acceso inicial Faro. | El PO aprobó `FARO_ADMIN` y la pantalla `ACCESOS_SISTEMAS` (título `Accesos a sistemas`, ruta `/administracion-accesos`) para el operador designado. El grant debe ejecutarse explícitamente en DEV y de forma reversible; no es asignación automática ni valor por defecto. |
| C-014 | Bootstrap y entrega de la primera invitación. | Confirmada por el PO: enviar el código de un solo uso al correo Gmail interno verificado que designó. En `/login`, después de una denegación inicial, se muestra condicionalmente el campo «Código de invitación» debajo del botón Google; se pega allí el código y se vuelve a iniciar Google. Angular envía `invitationCode` junto con `credential` en JSON body; nunca en URL ni almacenamiento persistente. El SP conserva sólo el hash y consume invitación, challenge y vínculo transaccionalmente. No crear buzón. |

## Preguntas abiertas que bloquean READY_FOR_DEV

Q-001…Q-007 quedaron resueltas como C-001…C-014 y PO-003-REQ-001…006.
La dirección designada por el PO no se copia al repositorio ni a evidencia.

## Propuestas no aprobadas como decisión

- Usar los orígenes locales exactos `http://localhost:4200` (Angular) y API
  `http://localhost:5008`; no habilitar wildcard.
- Para primer operador, aprovisionar únicamente a un `UserId` existente con
  autorización/membership explícita en DEV, revisada y reversible; nunca seed
  de acceso por defecto ni alta automática.
- El servicio de correo ACS local no está configurado. Para esta primera
  invitación puntual, el PO pidió entregarla al Gmail designado; el envío
  manual no configura infraestructura DEV ni crea un endpoint general de correo.
