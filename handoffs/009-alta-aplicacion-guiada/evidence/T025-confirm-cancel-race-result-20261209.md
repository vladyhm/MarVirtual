# T025 — carrera real Confirm/Cancel

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Resultado del subcaso:** `PASS` para exclusión mutua/ganador terminal y aislamiento; observar que la sesión Confirm fue víctima de deadlock SQL 1205.  
**T025 global:** los casos seriales conservan 7/7 PASS; el subcaso concurrente queda verificado con la observación indicada.

## Ejecución

- Preflight autenticado elevado: `PASS`, destino `MarVirtualDb_Dev`, principal `marvirtual_dev`, permisos requeridos presentes.
- Lookup read-only completo antes de setup: `PASS`; cero markers, conversations, messages, views, operations y Applications de los prefijos/timestamp sintéticos propios.
- Setup: `PASS`; propuesta sintética Application alcanzó `READY`.
- Barrier corregido: el coordinator adquiere el applock exclusivo antes de exponer la tabla global y la conserva hasta `ReadyCount=2` y `FinishedCount=2`. El harness consulta `OBJECT_ID` de la tabla en tempdb con una query acotada, sin depender del buffer de stdout/stderr.
- Ambas sesiones llegaron al barrier y finalizaron. Salidas saneadas: `CONFIRM_ERROR|1205|0` y `CANCEL_RESULT|CANCELLED_AND_DELETED|0`. Cancel ganó; Confirm quedó como deadlock victim y reportó `XACT_STATE=0`.
- Reset exacto: `CANCEL_WON|RESET_OK|0|0`. El guard confirmó que no se insertó Application y que no quedaron conversación, mensajes, view u operation; tampoco lifecycle/cancellation rows. No hubo eliminación fuera del fixture.

## Evidencia y observación

- `T025-confirm-cancel-race-summary.txt`: SHA-256 `067AA612A4F16C162F4D71B0A85386B7421F6A02656E69015E6B27B3E615D17B`.
- `T025-confirm-cancel-barrier-error.txt`: SHA-256 `848D40CF2FF28935E49C8990B0A02FF1723DA1373B4CF54195F632807C94FF94`; registra READY/RELEASED/COMPLETE.
- `T025-confirm-cancel-confirm-output.txt`: SHA-256 `2DD1529BA2BC25D2C9491CC368D29DC461A97ADF72CE1A09BB94305266ADE797`.
- `T025-confirm-cancel-cancel-output.txt`: SHA-256 `F4FE5A9C1B50717F6D8703E3C970A050928B76682F85ED9AA73B82971AAD0D25`.
- `T025-confirm-cancel-reset-output.txt`: SHA-256 `FB05A13876D21CD892B2D60D8227D3190B92D5C7AAE983A57E6EA6383CD8F18E`.
- Runner `T025-confirm-cancel-race-run.ps1`: SHA-256 `FAFBA473110A0A855A61CF22C5ADF1E4F3C27203BBC92920FA7729AAFBBDE3C9`; barrier SQL `T025-confirm-cancel-barrier.sql`: SHA-256 `E3D3E26ADEA52712D6AE1A3FF012B94BE2774A48E09334CC5C3B27DCD4F26FDA`.
- El 1205 quedó limitado al worker Confirm, sin transacción activa; no se reintentó para evitar duplicar la carrera. El resultado demuestra ganador/estado/reset seguro, pero Coordinación debe decidir si ese error de sesión cumple el contrato de recuperación esperado.
- Sin endpoint T033, smoke, QA Tester, deployment, commit ni push.
