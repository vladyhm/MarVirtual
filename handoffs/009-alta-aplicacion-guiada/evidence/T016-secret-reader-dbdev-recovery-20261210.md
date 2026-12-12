# T016 — lector DB-DEV y recuperación acotada de fixture indeterminada

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Alcance:** lector SECRET DB-DEV, pruebas con archivos ficticios, preflight SQL DEV, lookup de solo lectura y limpieza únicamente si se encuentra una fixture inequívocamente propia. Sin setup ni llamadas API.

## Lector y validación local

- Se agregó el alias fijo `DB-DEV` al lector oficial `tools/faro-qa-runner/src/secret-reader.mjs`. Acepta solo la sección exacta y única `#DB development`, exige `userName=marvirtual_dev` y password no vacío; errores estructurales son códigos fijos sin valores.
- `test/secret-reader.test.mjs` usa archivos temporales sintéticos y cubre sección válida, ausente/duplicada, usuario incorrecto, password vacío y campo duplicado. No se abrió `.secrets` con comandos de texto ni se imprimieron valores.
- `node --check src/secret-reader.mjs` y `node --check src/t016-fixture-recovery.mjs`: PASS. `node --test test/secret-reader.test.mjs`: 5/5 PASS.
- El runner Node provee `SQLCMDPASSWORD` solo en el objeto `env` del proceso hijo `sqlcmd.exe`; no lo pasa en argumentos ni lo asigna al entorno del proceso Node. La salida se reduce a estados/códigos allowlisted.

## SQL DEV y recuperación

- Una sola ejecución escalada de `node tools/faro-qa-runner/src/t016-fixture-recovery.mjs` pasó la preflight autenticada: `MarVirtualDb_Dev` / `marvirtual_dev`.
- El lookup de solo lectura aplicó el prefijo de nombre `SPEC009 T016 HTTP`, prefijo de código `S9T016HTTP`, correlación entre los sufijos UUID, ownership A-CHAT/ELFARO, lifecycle/operación `EXPIRED` y ausencia de Aplicación. Resultado saneado: `candidateCount=0`, `NO_IDENTIFIABLE_FIXTURE`.
- No hubo reset, cancelación, setup ni request API. Como no se encontró operación correlacionable, no se pudo excluir una conversación parcial creada antes de la propuesta; el estado residual anterior sigue **INDETERMINATE** y no se afirma limpieza.
- Se retiró del SQL reset el permiso y el `DELETE security.Applications`. El reset ahora exige ownership/estado expirada del flujo y `Application` ausente antes de cancelar mediante `MARVIRTUAL.Chat_GuidedConversationLifecycle`; verifica ausencia posterior sin borrar catálogo.

## Resultado y límites

| Control | Resultado |
|---|---|
| Lector DB-DEV + casos sintéticos | PASS, 5/5 |
| SQL preflight autenticado | PASS |
| Lookup de fixture correlacionable | 0 candidatas |
| Mutación/reset | NOT_RUN; no había fixture única identificable |
| Limpieza residual previa | INDETERMINATE; no se puede concluir ausencia de una conversación parcial sin propuesta |
| Setup/API/QA | NOT_RUN |

No se ejecutó el wrapper PowerShell anterior, setup SQL, endpoints, smoke, QA Tester, despliegue, commit o push.
