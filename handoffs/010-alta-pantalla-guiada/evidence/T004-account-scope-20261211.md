# T004 — cuenta positiva y alcance del administrador FARO

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**Responsable:** Development  
**Tipo:** revisión estática de fuente local; sin conexión SQL, requests, fixtures ni cambios.

## Instrucción del PO

El PO indicó utilizar para SPEC010 la cuenta `vladyhm@gmail.com`, con el rol ya indicado en los flujos de Compañías y Aplicaciones. El lector QA existente la mapea al alias positivo `A-CHAT`; la verificación de ese mapeo se hizo en memoria. No se copiaron usuario/password/token al reporte y no se cambiaron roles o grants.

## Hallazgos de fuente

- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/RagMarVirtualAccessPolicy.cs`, líneas 6–24, SHA-256 `E97554B846158D48D89425267974A63491C4190CBC9E6F172BF69EBE0773767B`: la policy `RagMarVirtualAdmin` exige identidad autenticada, no `GUEST`, un solo claim `applicationId` igual a ELFARO, `applicationCode=ELFARO` y rol `FARO_ADMIN`.
- `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql`, líneas 9–28, SHA-256 `86990D6797830FCE6FCBA854533BF2DD687796724E77FE0756EDB181F9ECCE83`: `Chat_AssertFaroAdmin` comprueba membership activo en ELFARO, rol asignado a esa aplicación y estado elegible de la cuenta (activa, no eliminada/bloqueada, correo activado y activación comercial).
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`, líneas 13–16 y 848, SHA-256 `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`: las rutas de Compañías heredan la policy común y obtienen usuario/aplicación de sesión desde claims.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs`, líneas 12–14, 37, 53, 83 y 172–177, SHA-256 `8283594072A2C324CE8F18DDD8ECC0ED79339829B7C812904526FA968459A3D9`: Aplicaciones declara la misma policy y pasa al repositorio el operador derivado de la sesión.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/RagMarVirtualRepository.cs`, líneas 21–25 y 86–125, SHA-256 `44D784560C2EE4645469CF8D339C755A9974038A1E6813DEF5C6DC560D453E3B`: la operación de Compañías recibe el `OperatorApplicationId` de la sesión y usa `Chat_AssertFaroAdmin` en el flujo del proveedor.
- `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`, línea 241, SHA-256 `AF923712653FC85D799B17FF335F882240FE1AED05F99BDAC5201CE5789E6B75`, y `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql`, línea 123, SHA-256 `A605043643A2B282610E6BB9661E71D46EBF584F1599CA8CBD882667CB011E89`: ambos SP delegan la comprobación al mismo `Chat_AssertFaroAdmin`.
- `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/003_RAGMarVirtual_Explorer.sql`, líneas 27–50, SHA-256 `49BF2FA07506BB428D2E6E9D63742F55FCCA8FBEDAEB686848EF1795155563FD`: `Chat_ExploreAccess` requiere `Chat_AssertFaroAdmin`; la relación `APPLICATION_SCREEN` consulta pantallas de Aplicaciones activas globalmente y no contiene un filtro de membresía por ApplicationId destino.

## Conclusión y límites

La instrucción del PO resuelve la identidad positiva QA y confirma el uso del rol existente `FARO_ADMIN`; no requiere grants ni otra decisión sobre la cuenta. El patrón disponible es el del administrador global de Faro (sesión ELFARO) y el catálogo global de Aplicaciones activas. Para el contrato propuesto de SPEC010, la interpretación compatible que puede validarse es permitir como destinos las Aplicaciones activas del catálogo; IDs inexistentes o inactivos se excluyen/rechazan. No hay policy ni endpoint Screen de escritura ya implementado: la prueba de autorización efectiva para alta Screen y el rechazo funcional deben ejecutarse una vez que exista el proveedor, sin dar por probado un endpoint inexistente. Esta revisión no afirma una policy nueva ni cambia los contratos SDD; el gate de identidad queda resuelto, y el proveedor debe aplicar el patrón y comprobar el ApplicationId destino.

No hubo lectura SQL, consulta de datos, request HTTP, fixture, build, test, grant, cambio API/DB o modificación de artefactos SDD.
