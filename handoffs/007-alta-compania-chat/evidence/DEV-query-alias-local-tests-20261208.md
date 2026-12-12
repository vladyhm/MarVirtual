# Preparación de corrección de alias — consultas SPEC007

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Responsable:** Developer. **Alcance:** corrección local de consulta; candidata activa sin cambios.

## Retests en API 751

Cada frase se probó una sola vez en conversación nueva, con login normal A-CHAT por SECRET en memoria y cierre en finally.

| Formulación | HTTP | Intent | X-Faro-Agent-Calls | Acción | Logout |
|---|---:|---|---:|---|---:|
| lista las pantallas de TURNNO | 200 | APPLICATION_SCREEN | 0 | Sin acción Foundry | 200 |
| dime las pantallas de TURNNO | 200 | clarify | 1 | aclarar | 200 |

Evidencia exacta: handoffs/007-alta-compania-chat/evidence/DEV-query-exact-20261208-000900.json, SHA-256 DB3A43EE0BAB2E303A7B83F12699F3BB3B9ABF9B4B7B4778F49BC0058D6B80F1. Evidencia canónica: handoffs/007-alta-compania-chat/evidence/DEV-query-canonical-20261208-000607.json, SHA-256 4A6A15FB33050E1077FB1100DDA11BA38E9EF0F75CB34B408C3CB701F9F35331. No se guardó cuerpo, credenciales ni tokens. Las solicitudes pasaron por http://localhost:4200/api y la candidata mantarraya-dev:rel-751b9776193909cb4b8f447ee368dbb9c295187c0c4b4ef63f8a26bc9fed0294.

## Corrección local

La fuente determinista admitía “lista” pero no “dime” como prefijo de “pantallas de una aplicación”. Se añadió dime a esa lista. Ambas expresiones resuelven al mismo intent APPLICATION_SCREEN, salida SCREEN, dirección LEFT_TO_RIGHT y filtro TURNNO. El clasificador respondió aclaración en la versión activa; no fue una falla HTTP de login o transporte.

El cambio está solo en D:/Proyectos/API_dev. No se modificó login, autorización, Foundry, SQL ni infraestructura. La imagen activa 751 no se sustituyó.

## Pruebas técnicas focales

~~~powershell
dotnet run --project 'D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj' -- --filter 'SPEC005 Faro screens clarification'
dotnet run --project 'D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj' -- --filter 'SPEC007 historical and canonical query pairs'
~~~

Resultados: ambas pruebas PASS, 1/1 cada una. La prueba de pantallas verifica el nuevo alias y que conserva filtro/dirección. La prueba de pares coteja en memoria los casos exactos y canónicos, conservando las grafías “busca las compañias” y “busca los ususarios”. No hace llamadas al catálogo, Foundry o SQL ni consulta usuarios reales. Build sin errores; warnings preexistentes de ImageSharp y nulabilidad.

## Límites y seguimiento

Las pruebas no son un retest HTTP/UI de la fuente corregida ni un dictamen de Tester. El fix no está en la imagen activa ni fue empaquetado/desplegado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar cambio, build Release y regresiones | Coordinator / Developer | Alias local preparado; imagen activa 751 intacta | Revisar diff y mapa de fuentes antes de una candidata inactiva |
| Retestar par exacto/canónico en @Browser | Tester | Fix aún no desplegado | Tras la revisión del paquete, validar UI y registrar evidencia propia |
| Cerrar QUERY-007-001 | Coordinator | Abierto hasta retest funcional independiente | Mantener PARTIAL hasta resultado en candidata corregida |