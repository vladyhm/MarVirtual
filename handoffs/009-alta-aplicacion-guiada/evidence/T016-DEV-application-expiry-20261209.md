# T016 Development — expiración Application en DEV

**Resultado:** `PASS` para reglas SQL/SP de Application; T016 integral queda `PARTIAL` porque no se invocaron endpoints HTTP ni se verificó el mapeo a `409 FLOW_EXPIRED`. **Fecha/zona:** 2026-12-09 · America/Mexico_City.

## Preflight y alcance

- Preflight exacto de WORKFLOW: PASS; identidad confirmada `MarVirtualDb_Dev` / `marvirtual_dev`.
- Puerta read-only: DB_CONTEXT=1; `Chat_GuidedConversationLifecycle` EXEC=1; `Chat_ApplicationRegistration` EXEC=1; `ChatConversations` INSERT=1/DELETE=1; `ChatMessages` INSERT=1; `ApplicationRegistrationViews` DELETE=1; `Chat_AssertFaroAdmin` A-CHAT=PASS.
- Se usó el túnel documentado `127.0.0.1,11433`, SQL auth y lector/procedimiento aprobado; `SQLCMDPASSWORD` fue efímera y restaurada en `finally`. Sin valores secretos, nombre/código sintético, GUIDs o IDs de actor en evidencia.
- Fixture único Application creado directamente por stored procedures con reloj UTC inyectado. No se llamó API/HTTP, ni se repitió el Open/Cancel runtime T033 o la carrera T025. El código de catálogo `security.Applications` no recibió inserción.

## Resultados por criterio

| Criterio | Resultado | Evidencia verificada |
|---|---|---|
| Deadline de 24 h | `PASS` | El marcador venció exactamente a `CreatedAtUtc + 24h`; justo antes permaneció `OPEN`. |
| Capture en el límite | `PASS` | `CAPTURE` con `@NowUtc=ExpiresAtUtc` devolvió estado `EXPIRED`; no añadió mensajes. |
| Guardar después del límite | `PASS` | `CONFIRM` con `@NowUtc=ExpiresAtUtc+1s` devolvió `EXPIRED`; ninguna fila de Application con el código sintético fue insertada. |
| Propuesta recuperable durante EXPIRED | `PASS` | Nombre/Código siguieron presentes en respuesta y operación EXPIRED tras Capture rechazado, Confirm rechazado y STATUS posterior. |
| Historial conservado durante EXPIRED | `PASS` | Conteo de mensajes del chat se mantuvo igual al baseline tras los rechazos. |
| STATUS posterior | `PASS` | A `+1s`, estado `EXPIRED` y Name/Code seguían en la propuesta. |
| Cancel explícito y limpieza | `PASS` | El SP común devolvió `CANCELLED_AND_DELETED`; no quedaron conversación, mensajes, vista ni operación del fixture. Se conserva el tombstone lifecycle/cancel para idempotencia, conforme al contrato. |
| Mapeo HTTP `/capture` y `/confirm` a `409 FLOW_EXPIRED` | `NOT_RUN` | Este caso verificó SP mediante túnel SQL; no hizo requests HTTP. |

## Comando y artefactos

- Runner SQL: `evidence/T016-application-expiry-owned-20261209.sql`.
- Comando lógico: `sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -r1 -W -h -1 -s '|' -v QaUserName=<A-CHAT> -i <runner>`; la contraseña se inyectó en `SQLCMDPASSWORD` de forma efímera, nunca en argumentos/salida. El lector obtuvo solo el alias QA en memoria; la query no devuelve sus identificadores.
- Exit code `0`; línea saneada: `T016_RESULT=PASS|BEFORE=OPEN|AT_DEADLINE=EXPIRED|CAPTURE_BLOCK=PASS|SAVE_BLOCK=PASS|DRAFT_PRESERVED=PASS|HISTORY_PRESERVED=PASS|CANCEL=DELETED|RESET=PASS`.
- Receipt: `evidence/T016-application-expiry-result-20261209.json`; guarda solo estados, exit code, base/principal y SHA de runner, sin fixture IDs/secreto.
- Runner SHA-256 `10BA7F0EA94ACDD5A7DA713AF01B9B01F3167943FC33F89ED838EBCD3B2613B2`; receipt SHA-256 `A9EA96845D80F68862B2FFFB0B916BC433B92C17D5F9B6102283FA40A632B5D4`.

## Límites

No se probaron HTTP status/códigos, captura/guardado desde UI, flujo Company adicional, API/cliente integrado, smoke, QA Tester ni despliegue. No commit/push. El PASS se limita a la ejecución real de los SP de Application/ciclo común en SQL DEV con reloj inyectado.
