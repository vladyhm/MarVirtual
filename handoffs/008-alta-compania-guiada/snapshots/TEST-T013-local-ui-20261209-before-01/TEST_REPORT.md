# TEST_REPORT — SPEC 008 Alta de compañía guiada en Faro

**Productor:** Tester independiente. **Fecha/zona:** 2026-12-08, America/Mexico_City. **Scope:** únicamente T004 — integridad de tres historiales sintéticos autorizados. No ejecuté T012 ni alta/captura/confirmación.

## Addendum Tester T004 — integridad de historial

Usé una sesión QA nueva A-CHAT en `http://localhost:4200/login`. Autenticación: login HTTP200; `my-screens` HTTP200; historial protegido/lista HTTP200. Para cada referencia abrí solo el conversationId asignado mediante `POST /api/RAG-MarVirtual/conversations/open`. Un guard del runner permitió exclusivamente el ID esperado de cada intento; los tres abrieron con HTTP200. No usé `/chat`, `/view`, `/capture`, `/confirm` ni `/reject`; no creé ni modifiqué conversaciones o compañías.

El hash canónico se calculó en memoria desde los mensajes visibles `.ai-chat .ai-msg` en orden DOM: cada elemento se representó como `${className}\0${textContent.normalize('NFC')}`, el arreglo se serializó con `JSON.stringify` y se calculó SHA-256 sobre UTF-8 en hexadecimal mayúscula. Se descartaron las cadenas de contenido tras el cálculo; el resultado saneado conserva solo referencia, ID sintético, HTTP, conteo y hashes.

| Referencia sintética | ConversationId | HTTP open | Mensajes | Hash baseline Developer | Hash Tester | Resultado |
|---|---|---:|---:|---|---|---|
| SPEC008-T004-F1 | `3a7d433e-f36b-1410-89c5-007abd9c3a9b` | 200 | 2 | `A6C48B178E94022223739259210B6D8BA4668C23013D36E171BE5D8F86FFECF8` | `A6C48B178E94022223739259210B6D8BA4668C23013D36E171BE5D8F86FFECF8` | PASS, coincide |
| SPEC008-T004-F2 | `3e7d433e-f36b-1410-89c5-007abd9c3a9b` | 200 | 2 | `F8FE5910B039CEEF9C22D8E5E9E8DA0BE6CA09FB446432CD00C7CE78DF7AF9AA` | `F8FE5910B039CEEF9C22D8E5E9E8DA0BE6CA09FB446432CD00C7CE78DF7AF9AA` | PASS, coincide |
| SPEC008-T004-F3 | `457d433e-f36b-1410-89c5-007abd9c3a9b` | 200 | 2 | `F0FED2644E513D875BE9B813517FABFB9D1DF24578F239D9E60CDA65DC985E41` | `F0FED2644E513D875BE9B813517FABFB9D1DF24578F239D9E60CDA65DC985E41` | PASS, coincide |

Limpieza propia: context-clear204, logout200, contexto Chromium cerrado. Las tres solicitudes de apertura pasaron el guard del ID esperado; business endpoint counters `chat/view/capture/confirm/reject=0`. No se almacenó ni publicó contenido de los mensajes. **Dictamen Tester T004: PASS independiente, 3/3 historiales conservan secuencia visual, conteo y hash canónico del baseline.**

### Candidata y procedencia

La observación QA propia fue contra Faro local `http://localhost:4200/login`, con API accedida por el proxy configurado. Este runner no registró huella de build/frontend ni identidad del contenedor API; no atribuyo el PASS a un paquete o digest específico. El baseline/preparación de Developer está en `DEV_REPORT.md` (SHA-256 `8DDDF2C1DC6FB1DEEFA235054596C9A764FBEFF76EFCA9B9B5AE86CBB1A5021F`) y `evidence/T004-T012-20261208/result.json` (SHA-256 `56EBB504AAAB50F49C093D0C4916EE2767326674AB8002ACA58213286855339E`). Incluye la secuencia pre/post Developer; este dictamen es el cotejo Tester separado, no QA del smoke T012.

Evidencia propia saneada: `evidence/TEST-T004-20261208/result.json`, SHA-256 `C4DA2AE5A64435038BB8AB7A25A6718A12A18B710A16AAD4868D42623341119F`. Runner propio `evidence/TEST-T004-20261208/run.mjs`, SHA-256 `EABC1D750865383385741BD1B74735AB0CE238D9647D1C81FA303D2320296273`. Canonicalizador derivado del script Developer `.scratch/spec008-t004-history-check.mjs` SHA-256 `B69BEE52A7BADA848B39D8DFACB1ABC478F845BF8EDC01996FD43FC1777DCB90`; la versión Tester añade solo el hash observado al resultado saneado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conservar resultado independiente T004 | Coordinator | Tester PASS 3/3; baseline Developer coincide; sin contenido guardado | Registrar dictamen Tester separado del setup/smoke de Developer |
| Continuar T012 smoke focal | Tester / Developer | T004 no cubre T012; el smoke Developer se detuvo en `/capture` HTTP422 | Mantener T012 separado y continuar solo con asignación/candidata vigente, sin repetir ni inferir PASS de T004 |
