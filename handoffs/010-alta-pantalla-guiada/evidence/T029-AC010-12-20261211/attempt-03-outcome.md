# T029 / AC-010-12 — attempt 03

**Fecha:** 2026-12-11 19:20:42.989Z (UTC).  
**Entorno:** `runLocalQaCase` / A-CHAT, Chromium `159.0.8154.6`, Angular `localhost:4200`, API DEV por proxy, 1440×900.  
**Preflight SQL fresco antes de iniciar:** `PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`.

## Resultados focales

| Criterio | Resultado |
|---|---|
| Consulta ordinaria | `/chat` HTTP 200; request sin conversación previa; respuesta con GUID y answer no vacío; dos mensajes agregados; marcador sintético de usuario una vez. |
| Historial antes de Open | `loadingHistory` oculto antes de enviar y antes de Open; `/conversations/list` HTTP 200; 3 elementos asentados; conversationId sintético aparece una vez en respuesta; marcador aparece una vez en título y fila visible. `PASS_FOCAL`. |
| Open / estado inicial | HTTP 200; operación `PENDING`, paso `APPLICATION`, conversación Screen distinta; el chat activo mostró exactamente dos mensajes del flujo, pregunta inicial «¿En qué aplicación?» y cero marcador anterior/pregunta de Código/resumen obsoleto. `PASS_FOCAL`. Captura del panel disponible. |
| Cancel | HTTP 200, `CANCELLED`, OperationId de respuesta coincide con el de Open. `PASS_FOCAL`. No se invocó Confirm/Guardar. |
| Postcheck SQL exacto | Preflight fresco PASS; query única por OperationId/ConversationId/ViewId guardados solo en memoria. Resultado `PASS_FOCAL`: una operación `CANCELLED`, `ResultScreenId NULL`, cero Screen, cero conversación temporal y cero mensajes temporales. No se emitieron GUID en archivo/chat. |
| Restauración visual del historial después de Cancel | `NOT_RUN`. No se obtuvo una aserción de transcript restaurado en la ventana de esta sesión; causa no determinada. No se repitió ni se usó consulta de búsqueda. La restauración de salida corresponde además a AC-010-06. |

El resultado focal de AC-010-12 se acredita hasta estado inicial limpio, historial previo presente una sola vez antes de Open, aislamiento del chat temporal, Cancel y cleanup exacto. No marca la restauración visual posterior a Cancel ni QA independiente como PASS; T029 mantiene `PARTIAL` para ese residual. No se limpiaron conversaciones ordinarias previas o sintéticas.

## Evidencia y hashes

- Resultado saneado: `attempt-03-result.json`, SHA-256 `C4C0FC3484A2438AD34492DF6B6459ECDE454A4A6E36CFBE4DD44C3673934A97`.
- Script específico: `run-t029-attempt-03.mjs`, SHA-256 `7EDE01978F6062468A7261CBB8B27491ECB0184DC7E1A2E2AE603FF5E575FFCC`.
- Captura solo del panel inicial: `attempt-03-screen-initial.png`, SHA-256 `75D41DA18AB799B35DD88C006CDEB05E5C43CE7DC2D40266250D17B44C7E0848`.
