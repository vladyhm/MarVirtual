# T029 / AC-010-12 — attempt 02

**Fecha observada:** 2026-12-11 19:12:14Z (UTC).  
**Entorno:** Angular local `localhost:4200`, proxy API DEV, A-CHAT, Chromium `159.0.8154.6`, 1440×900.  
**Preflight SQL antes del recorrido:** `PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`.

## Resultado por etapa

| Etapa | Resultado observado |
|---|---|
| Historial inicial | Loader oculto; 3 filas antes de consultar. |
| Consulta ordinaria sintética | `/chat` HTTP 200, conversationId GUID presente, respuesta no vacía, dos mensajes agregados y marcador de usuario una vez. |
| Lista actualizada | `/conversations/list` HTTP 200; loader oculto; 3 filas; el conversationId devuelto aparece exactamente una vez en la respuesta y el marcador aparece una vez en título/DOM. La guarda permitió continuar. |
| Open Screen | HTTP 200, `PENDING`, `currentStep=APPLICATION`, conversación temporal distinta de la conversación ordinaria. El panel mostró dos mensajes (comando nuevo y pregunta inicial), sin el marcador previo ni pregunta de Código/resumen obsoletos. `cleanInitialState=PASS_FOCAL`. Captura disponible. |
| Cancel | El endpoint respondió HTTP 200, estado `CANCELLED`, OperationId coincidió con el de Open. |
| Historial tras Cancel / postcheck | `NOT_VERIFIED / NOT_RUN`. El script no observó la respuesta del refresh de lista y su catch registró `CANCEL_NOT_VERIFIED`, reemplazando en el JSON el check de Cancel por `NOT_RUN`; la evidencia cruda sí conserva HTTP 200, `CANCELLED` y OperationId coincidente. Inspeccioné los artefactos locales de este intento: el OperationId/ConversationId/ViewId completos no se persistieron, solo quedaron en memoria, así que no hay identificadores para una consulta postcheck inequívoca. No se ejecutó preflight/postcheck SQL tras Cancel, por lo que cleanup persistente no se afirma. La causa de no observar el refresh no quedó discriminada. No se repitió Open ni Cancel y no se hizo búsqueda adicional. |

No se ejecutó Guardar/Confirm. La conversación ordinaria se conservó y no se intentó limpiar. T029/AC-010-12 queda `PARTIAL`: el estado inicial limpio está acreditado focalmente; la restauración del historial tras Cancel y cleanup exacto siguen sin verificar.

## Evidencia

- Resultado automático: `attempt-02-result.json`, SHA-256 `E433814CAE05321F52216A677FA1916030A77FAD5607C3F36BC1953547E7E438`.
- Script específico: `run-t029-attempt-02.mjs`, SHA-256 `2643E20AF9B113F143CCB5FCF9059FD14FBCBF71E302F1B733320D2BB5398BDE`.
- Captura solo del panel de estado inicial: `attempt-02-screen-initial.png`, SHA-256 `75D41DA18AB799B35DD88C006CDEB05E5C43CE7DC2D40266250D17B44C7E0848`.
- El recibo y la captura no exponen consulta/respuesta ordinaria ni GUID completos.
