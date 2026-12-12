# Diagnóstico de consultas Faro — API 751

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Responsable:** Developer. Coordinator autorizó exactamente estos dos envíos de consulta.

| Formulación | HTTP | Intent | X-Faro-Agent-Calls | Acción Foundry | Logout |
|---|---:|---|---:|---|---:|
| lista las pantallas de TURNNO | 200 | APPLICATION_SCREEN | 0 | No invocado | 200 |
| dime las pantallas de TURNNO | 200 | clarify | 1 | aclarar, sin retry | 200 |

Ambas usaron A-CHAT del encabezado autorizado, applicationCode cotejado en memoria con ELFARO, proxy http://localhost:4200/api y candidata mantarraya-dev:rel-751b9776193909cb4b8f447ee368dbb9c295187c0c4b4ef63f8a26bc9fed0294. JSON canónico: DEV-query-canonical-20261208-000607.json, SHA-256 4A6A15FB33050E1077FB1100DDA11BA38E9EF0F75CB34B408C3CB701F9F35331. JSON exacto: DEV-query-exact-20261208-000900.json, SHA-256 DB3A43EE0BAB2E303A7B83F12699F3BB3B9ABF9B4B7B4778F49BC0058D6B80F1. Los cuerpos de respuesta no se guardaron.

La formulación canónica fue resuelta determinísticamente y no invocó Foundry. La histórica autenticó y llegó al API, invocó el clasificador y recibió una aclaración funcional; no hubo error HTTP ni error upstream allowlisted. El parser de consultas de pantallas admitía el prefijo “lista” pero omitía “dime”. Se añadió “dime” a la regla determinista existente en fuente local, con dos pruebas focales PASS. La candidata/tag 751 permanece intacta; no se empaquetó ni desplegó el cambio.

El filtro TURNNO se acredita por texto enviado y parser; no hay campo de filtro en la respuesta. El resultado no evalúa disponibilidad general de Foundry ni cierra la regresión visual/QA. La frase exacta histórica previa se conserva como defecto hasta retest sobre candidata corregida.

Fuentes:
- D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs, hash pre-fix: F90AAB9DC641393653E8711086CCE5730121B45FC138749D31B5D60109FD4742.
- D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/FoundryRagChatIntentClassifier.cs, SHA-256 5F9421F8DF2FEF190CEA49E31E34B6786CF34848F7DBC8FBBC8EF8272261A3F5.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar cambio, build y paquete inactivo | Coordinator / Developer | Fix local; candidata activa sin cambio | Revisar la huella y el mapa de 125 fuentes |
| Verificar ambos prompts en UI | Tester | Pendiente de candidata corregida | Usar @Browser y registrar HTTP, headers e intención |
| Conciliar QUERY-007-001 | Coordinator | Abierto hasta QA independiente | No marcar PASS por el resultado API de Developer |