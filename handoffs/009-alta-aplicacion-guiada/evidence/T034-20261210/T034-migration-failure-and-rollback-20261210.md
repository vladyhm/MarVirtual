# T034 — intento de migración y reversión

Fecha: 2026-12-10 (America/Mexico_City)

## Revisión previa

- Snapshot Azul SHA-256: `B3C1A76A54231E49DF2A6191CF0E4DE7E7316369E856E3709107951C96EFD696`.
- Los hashes live de los tres procedimientos coincidieron con el snapshot antes de migrar.
- Draft revisado: `004_T034_CancellationOperationId.review.sql`, SHA-256 `FB049540CCF90A0D2EB711B39880B5754E43DE5320D41A56DB0B986F349B670F`.
- El diff frente al snapshot contiene únicamente: una columna nullable `OperationId`, los bloques Q7 de STATUS en Application y Company, y el vínculo de OperationId/cancelación en Lifecycle. No añade índices ni incluye los ajustes de encoding excluidos.
- Se detectó y corrigió en el draft un separador faltante entre `GO` y `SET ANSI_NULLS`; el draft final verifica separadores, una columna añadida, cero índices y tres procedimientos.
- Rollback verificado SHA-256: `1FD4F25E819039DF45C0F6905692585630D39B18FC99DF8559D18A5FCCCE990F`.

## Ejecución y estado

1. Preflight oficial antes de migrar: PASS, `MarVirtualDb_Dev` / `marvirtual_dev`, exit 0.
2. Ejecución única del draft: `T034_MIGRATION=FAIL CODE=SQLCMD_FAILED EXIT=1 SQL_MSGS=NONE`. El wrapper no obtuvo un número SQL ni una etapa más precisa. No se reintentó y AC-009-29 no se ejecutó.
3. Se renovó el preflight oficial: PASS, misma base y principal. Se ejecutó una vez el rollback exacto, exit 0 (`T034_ROLLBACK=PASS`).
4. Verificación posterior de metadata: PASS para tabla presente, `OperationId` ausente, índice `IX_GuidedConversationCancellations_ConversationStatus` ausente y permisos ALTER/EXECUTE requeridos presentes. La ausencia del índice coincide con el baseline previo registrado por Coordinator.
5. Los hashes de definición post-rollback no coincidieron con los hashes live del snapshot. Por ello el rollback SQL terminó con exit 0, pero la restauración exacta de las tres definiciones no queda acreditada.

| Procedimiento | Snapshot/live previo | Post-rollback | Resultado |
|---|---|---|---|
| `MARVIRTUAL.Chat_ApplicationRegistration` | `518F60C0D2DA20E0487B00FF2B0666D0A8734897A3CB0664A7A37F84010CB82A` | `26D2AED583D1856C7C3569C64A0FF146EAB0C14B28DACEF7E361A1CBAAD8DC45` | Mismatch |
| `MARVIRTUAL.Chat_CompanyRegistration` | `8B892576331D0ACD255FDCE26EEFEBEC035CCF9B4E7EAD0BB94B00596B0C4F04` | `55E33BF53BA46C67B041E0EEB3D0694F30AAFCA9C4F4BD005CB9477A97926B7E` | Mismatch |
| `MARVIRTUAL.Chat_GuidedConversationLifecycle` | `D4C0D3153871C2A1891813294464A78FC57C8EBC46A85CEC86322AD12B3BC7F6` | `00E34D876DD8591902BEE982D244FD28EF829344D767831A89753DE1E8705E9B` | Mismatch |

No se hicieron consultas de filas de negocio, fixtures, operaciones de alta ni AC-009-29. Se detiene T034: antes de cualquier nueva escritura se debe explicar el `SQLCMD_FAILED` y resolver la discrepancia de hashes de definición; no se infiere equivalencia por el exit code del rollback.
