# T013 visual r18 — Cancelar en Angular DEV

Runner independiente del rol Tester. Derivado del r17 sin sobrescribirlo. Caso único previsto: A-CHAT, `+` (un `/chat` tipado), `/view`, una captura Name sintética y un clic Cancelar. Sin Code, Save, Confirm, vínculos, limpieza ni consulta de conversaciones anteriores.

Allowlist exacta de POST observados: `/api/rag-marvirtual/chat`, `/api/rag-marvirtual/company-registration/v1/view`, `/api/rag-marvirtual/company-registration/v1/capture`, `/api/rag-marvirtual/company-registration/v1/reject`. La fuente actual del botón llama `CompanyRegistrationFlow.cancel()`: con propuesta/operationId ejecuta `reject()` y la ruta `/reject`; sin operationId cierra localmente y no hace request de cancelación. El runner observa ambas salidas después de un solo clic y nunca reintenta.

Comprobaciones estáticas previas: `node --check run-qa-r18.mjs`; confirmar hash fuente `company-registration-flow.ts` `7E23A528832CAD677FD956399B8AAD06C197D0E70C83EBB402DAF05CDA86FD38`. Ejecutar con permiso local oficial cuando esté aprobado por la herramienta. Evidencia solo de status, duración, correlation ID allowlisted y mediciones DOM/computed; no guarda bodies, tokens ni credenciales. Las capturas son UI sintética saneada.

Salida exclusiva: `result.json`, `checkpoint-*.json`, capturas `01`–`06`. No sobrescribir artefactos. Si request/estado queda ambiguo, detener el único flujo. Este caso no acredita borrado físico del hilo temporal: PO-008-032 difiere esa política a SPEC009.
