# T004 — revisión estática del gate CHAT

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Rol:** Development.  
**Resultado:** `PASS` para la implementación fuente de la autorización compartida; runtime `NOT_RUN`.  
**Límites:** sin cambios de código/SQL, pruebas, endpoints, SQL reads, SECRET o configuración/runtime.

## Requisito que se contrastó

- `specs/009-alta-aplicacion-guiada/tasks.md:18` pide alinear gate CHAT, identidad y applicationId por operación; aceptar quien tenga CHAT y rechazar controles negativos independientemente de la UI.
- `handoffs/009-alta-aplicacion-guiada/CURRENT_TASK.md:90` registra la decisión Q1 del PO: reutilizar permiso vigente CHAT; toda persona con ese acceso puede realizar las acciones de Chat, incluido el alta; validación server-side.
- `specs/009-alta-aplicacion-guiada/contracts/application-registration-v1.md:6` exige sesión válida y autorización CHAT en servidor para identidad/aplicación actuales; el cliente no decide identidad ni roles.

## Hallazgos en fuente

1. **Gate HTTP común.** `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/RagMarVirtualAccessPolicy.cs:8-24` configura `RagMarVirtualAdmin`; `Allows` exige identidad autenticada, un único applicationId igual al ELFARO vigente, un único applicationCode ELFARO, no GUEST y rol FARO_ADMIN. `RagMarVirtualApplicationRegistration.cs:12-16` aplica esta policy en clase a todos los endpoints. `RagMarVirtualController.cs:14-18` aplica la misma policy al controlador Chat; `RagMarVirtualCompanyRegistration.cs:9` es una parte de esa clase parcial, por lo que Compañías comparte el mismo gate.

2. **Identidad/aplicación por operación.** `RagMarVirtualApplicationRegistration.cs:37-41` (view), `53-58` (capture) y `82-86` (status/confirm) resuelven el operador y pasan ambos IDs al repositorio; el helper `TryGetOperator`, líneas 165-170, toma `sub` (con fallback `NameIdentifier`) y applicationId de claims. Los DTO/validadores no autorizan que el body defina estos claims. Por lo tanto, una persona autenticada sin las claims correctas obtiene rechazo previo al uso del repositorio; un ID de conversación/operación ajeno se vuelve a comprobar contra owner/application en persistencia.

3. **Revalidación SQL del gate compartido.** `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql:9-28` define `MARVIRTUAL.Chat_AssertFaroAdmin(@OperatorUserId,@OperatorApplicationId)`. Verifica membresía activa para ese par, aplicación ELFARO activa, rol FARO_ADMIN y flags actuales de usuario (activo, no eliminado/bloqueado, email activado y estado de ventas activo); si no, lanza 51601. La policy HTTP y el SP no dependen de ocultar botones.

4. **Aplicación y Compañías usan ese mismo helper.** La migración fuente SPEC009 `002_ApplicationRegistration.sql:120-121` valida la acción y ejecuta `Chat_AssertFaroAdmin` antes de los branches OPEN_VIEW/CAPTURE/STATUS/CONFIRM; el guard de persistencia de alta vuelve a invocarlo en líneas 88-90. El lifecycle `001_GuidedConversationLifecycle.sql:55-56` protege OPEN/CANCEL. El SP existente de Compañías `SPEC007/001_CompanyRegistration.sql:237-239` también ejecuta el mismo helper. El controlador mapea 51601 a HTTP 403 (`RagMarVirtualApplicationRegistration.cs:148-152`).

## Conclusión y límite

La autorización en fuente coincide con “reutilizar el acceso vigente de CHAT”: Application no introduce un permiso nuevo y usa el mismo policy/helper que las rutas existentes de Chat y Compañías. En el código actual, ese permiso se define como FARO_ADMIN en ELFARO con identidad válida y verificación viva de membresía/estado. No hay discrepancia que requiera un cambio bajo Q1. Si “CHAT” pretendiera incluir identidades fuera de FARO_ADMIN, no existe un claim/grant distinto en las fuentes inspeccionadas y se necesitaría una aclaración de producto; Development no ensancha el permiso por su cuenta.

La revisión solo constata ramas/predicados de fuente. No prueba el comportamiento de tokens reales, respuestas 403 para identidades negativas ni permisos del SQL desplegado. T004 queda pendiente de su validación runtime positiva/negativa cuando Coordinator despache ese caso y la apertura 503 tenga una vía operativa.

## SHA-256 de fuentes examinadas

- `RagMarVirtualAccessPolicy.cs`: `E97554B846158D48D89425267974A63491C4190CBC9E6F172BF69EBE0773767B`
- `RagMarVirtualApplicationRegistration.cs`: `E1DEBA5B0AA56D421AD711F42F375A3DD71CE51D69B254E5FD083597DDA46CD9`
- `RagMarVirtualController.cs`: `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`
- `RagMarVirtualCompanyRegistration.cs`: `6F004B77A4CFF7BB76A4D6E585B75F5DD24A66CAA95A9FD92EBD7ACF1D8A82E5`
- `002_RAGMarVirtual_ChatProcedures.sql`: `86990D6797830FCE6FCBA854533BF2DD687796724E77FE0756EDB181F9ECCE83`
- `SPEC009/002_ApplicationRegistration.sql`: `56BE49B7D55B2362507056C2CA68CE796AA957B42472BC0E0276954834674E59`
- `SPEC009/001_GuidedConversationLifecycle.sql`: `67017ED7E205291D642821D4ADDB1761FF227B3AEE669B20BA693CCC35885DC5`
- `SPEC007/001_CompanyRegistration.sql`: `FC8D414039901F9CD581D723F88E8CCF83CD32A875284F99BBF7B382665CE6EF`
- Contract `application-registration-v1.md`: `6E9A8DC5AD598EFE1DE8D3EE90848A6A63A09BAE3C753F18F0758D95D05BCBE1`
- T004 `tasks.md`: `56688DB943355283C3D1F696D735F973C5AEFE5F4D4F683E05C17D3F24958A78`
- Decision `CURRENT_TASK.md` at review time: `D943E3A37933F011F317524E19C1247ECCEE4213BBA92E636FCFA0DD211FCCA5`
