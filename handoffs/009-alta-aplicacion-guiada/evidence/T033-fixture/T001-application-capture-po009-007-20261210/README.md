# T001/T021 — captura Application con key reutilizado

**Fecha/zona:** 2026-12-10, America/Mexico_City. **Estado:** `PASS focal` para Open/View, captura de Nombre→Código pendiente, separación Chat/Timeline, pantallas desktop/móvil y Cancel UI. Sin Guardar/Confirm ni alta persistida.

## Secuencia y gates

- Preflight oficial previo a SECRET: `FORM_HTTP=200 FORM_VISIBLE=true`.
- Una sesión `runLocalQaCase` con alias A-CHAT; login 200, my-screens 200, historial 200 (`HISTORY_ALLOWED`). Chromium 159.0.8154.6.
- Se reutilizó el mismo `creationRequestId` correlacionado con el intento anterior `OPEN_HTTP=503` y sin `conversationId`. El directorio anterior no se sobrescribió; este intento tiene evidencia en este subdirectorio nuevo. El replay dio Open 200, `state=OPEN`, `replayed=false`, con conversación correlacionada. No se generó otro key de Open.
- Open por «+» 200 → View 200 → una captura sintética de Nombre 200. Panel visible; Name aceptado y Code pendiente. Mensaje de Código y nombre sintético visibles solo en chat; panel Timeline no repite el prompt.
- Un clic UI «Cancelar»: HTTP 200 `CANCELLED_AND_DELETED`; panel cerró y el nombre dejó de estar en el chat. No se usó fallback de cancelación.
- Allowlist de esta copia del escenario solo Open/Cancel/View/Capture; Status y Confirm fueron retirados. Confirm/Save observados: 0; llamadas de catálogo fuera del flujo: 0. No hubo escritura de Aplicación ni vínculos.
- Cleanup fue verificado por el contrato de cancelación y la comprobación UI. Fixture: temporal propio de esta ejecución, cancelado/eliminado. La sesión QA cerró context-clear 204, logout 200 y browserClosed true.

## Estado visual y mediciones

| Estado | Viewport | Resultado |
|---|---:|---|
| Nombre aceptado, Código pendiente — panel | 1440×900 | `nameAccepted=true`, `codePending=true`; panel muestra nombre y pendiente; no repite la pregunta de Código del chat. |
| Nombre aceptado, Código pendiente — panel | 390×844 | Mismo estado; panel 390×285 px en la medición capturada. |
| Chat móvil | 390×844 | Pregunta de Código y nombre sintético visibles en Chat; mensaje count 4. No se Guardó. |

Computed styles, timeline, marcadores, chat, scroll y estado por viewport están en `result.json`; capturas: `desktop-1440x900.png`, `mobile-panel-390x844.png`, `mobile-chat-390x844.png`. Screenshots solo contienen el flujo sintético de esta ejecución y su estado de cancelación. La referencia T001 aprobada vincula explícitamente Nombre aceptado/Código pendiente con la geometría del Timeline de Compañías. No se repitieron pruebas unitarias ni smoke/QA Tester.

## Versiones e identidad

- UI: `http://localhost:4200`, `MarVirtualWeb/package.json` version `0.0.0`, Angular dependency `^22.0.0`; Chromium 159.0.8154.6. El bundle local servido no reporta runtime build ID.
- API de referencia del handoff T032: tag `mantarraya-dev:rel-5a1adc7d126f5227fd6f70281cc26df0c5e9defe82cc99e7986b3bb409bcf2bc`, manifest SHA-256 `6693f4428136a24cd347c48c9d67aba5843c1f37c4c90110e97eaa7615c24dca`. Este escenario no consultó identidad de runtime por endpoint separado.

## Artefactos y SHA-256

- Escenario (copia específica; runner compartido intacto): `run-visual-reuse-key.mjs` — `60856680F5D08EFB8D83DC22A56E20B06BCD367585664722398B51384D88B81A`.
- `attempt-receipt.json` — `28F4D3826FEC1A3135CC90C8D7E6B653D53A5A32CFD9B66AFA3A6BEAB8661548`.
- `conversation-receipt.json` — `9606FFF42EB58AFC9FB99ACC5D4A0874F8289EFBADF21EB5E83DAA6994435810`.
- `result.json` — `B122D2DC934F3561D9D657B0D08FFAC3405D283B6D322CD63DDE544F11800519`.
- `desktop-1440x900.png` — `BA64565B7B5E8958FD393477977E582FE1C672CE186E4C66970FC178A874F9D5`.
- `mobile-panel-390x844.png` — `4052F6BC0C9B7F3B61B53174160DB920523B88E4BF7E04BCA27E102699B25BD7`.
- `mobile-chat-390x844.png` — `BB33CA4EFBAD43CAAC3EE632ED3C7DB16080CDFEDDBA85DD0839B68491E70616`.
