# T028 — revisión de aislamiento para AC-010-10/11

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**Responsable/HMS:** Developer · `BLOCKED_BEFORE_SEND`  
**Despacho:** T028 recibido e iniciado; revisión estática del test-plan, `runLocalQaCase`, lifecycle de la sesión y APIs actuales.

## Hallazgo de limpieza

`runLocalQaCase` garantiza cierre de la sesión de navegador y `openDevQaSession.close()` intenta `POST /api/RAG-MarVirtual/context/clear` y logout. Ese `context/clear` limpia el contexto conversacional de la sesión del proveedor, no es una operación de eliminación de la conversación persistida ni de sus mensajes. En el controller API revisado existen `conversations/list`, `conversations/open` y `context/clear`; no se encontró una operación soportada para borrar una conversación general propia. Por tanto, el cierre del runner no demuestra el cleanup que AC-010-10/11 requieren para historial/mensajes.

El helper existente `prepare-t012-synthetic-chat.mjs` crea una conversación general mediante `/chat`, pero no la elimina; además está ligado a una autorización/recibo de SPEC008. No se reutilizó ni se ejecutó. No se improvisó harness, mock, fixture o método alternativo.

## Resultado

Detención previa a enviar mensajes: no se abrió sesión QA, no se envió pregunta/respuesta, no hubo llamada API/SQL, no se abrió Pantallas ni se seleccionó Aplicación, no se capturaron screenshots y no se hicieron cambios. No se midió scroll ni se probó render de Unicode. AC-010-10/11 siguen `NOT_RUN`.

**Impedimento concreto:** falta una vía ya establecida y autorizada que elimine/limpie de forma verificable únicamente una conversación general sintética propia y sus mensajes. `context/clear` más logout/cierre no satisface ese requisito. Reanudar únicamente si existe y se documenta ese mecanismo sin afectar conversaciones previas.

## Fuentes revisadas y hashes

| Fuente | SHA-256 |
|---|---|
| `specs/010-alta-pantalla-guiada/tests/test-plan.md` | `7E438F8AC91096F3E0B82DF20FB772301FB354FA8132B7E246B15E45ABC36EB1` |
| `handoffs/QA_LOGIN_DEV.md` | `59DE7B724CB9516E4440BD5FC90DB15D66C79298A34B43A7E08D7EDAA2B11F17` |
| `tools/faro-qa-runner/src/local-executor.mjs` | `E76E24947321573A9D24E032381362B765967009EF8BB2DF9EE31B6AE4FBEA70` |
| `tools/faro-qa-runner/src/login-dev.mjs` | `19F63F9F4C52F5A2C16324FD7FA5DAF87D3FE5C0036F2358A23563B33493D81B` |
| `tools/faro-qa-runner/src/prepare-t012-synthetic-chat.mjs` | `3444FB3851C4AD4D351693F5E40379438A7681EF1D347A24FCEA64BB722757C1` |
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs` | `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7` |
