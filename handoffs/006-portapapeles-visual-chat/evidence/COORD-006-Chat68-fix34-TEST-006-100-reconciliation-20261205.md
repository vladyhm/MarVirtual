# COORD-006-125 — Reconciliación de TEST-006-100 en fix34

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **Candidata:** fix34, SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`. **SPEC:** abierto; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

## Dictámenes por caso

La tabla detallada de `TEST_REPORT.md` y `QA_COVERAGE.md` adjudica ocho casos: 03/58 PASS; 27/39/57 FAIL; 21/22/50 PARTIAL; cero BLOCKED. Por tanto, los resultados suman **2 PASS + 3 FAIL + 3 PARTIAL = 8**. El objeto `summary` de la adjudicación JSON reporta 2 PASS + 4 FAIL + 3 PARTIAL = 9 y contradice tanto su arreglo de casos como la tabla TEST_REPORT. No se altera ni se reinterpreta ninguna consulta: Tester debe corregir el agregado/documentación bajo su propiedad, sin repetir pruebas. Hasta esa corrección, Coordinator usa los ocho estados individuales.

| Casos | Estado fijado | Hallazgo y siguiente paso |
|---|---|---|
| 03, 58 | PASS focal | Conservar por fix34. |
| 27, 39 | FAIL | El listado sin filtro se enruta como `COMPANY_APPLICATION`; expected pide catálogo general `COMPANY`. Los cinco pares código-etiqueta aprobados están especificados en `COORD-006-Chat68-fix34-residual-reconciliation-20261205.md`. Developer corrige solo el enrutamiento, agrega regresión y smoke API en candidato nuevo. |
| 57 | FAIL | La respuesta/inserciones USER son email-only y IDs/no-send pasan, pero tarjetas visibles incluyen contenido adicional al correo. Developer corrige ficha de `APPLICATION_USER` conforme a Q-011 y agrega regresión. Caso 48 no se reabre. |
| 21 | PARTIAL | CT-006-32 establece catálogo TURNNO con al menos dos roles y referencias `ROL-APLICACION`; el run conservó set textual/filtro, pero no conteo por tipo (JSON: `itemCount=0`, `structuredReferenceCount=4` total). Oráculo: mínimo dos roles TURNNO visibles y conteo/labels de referencias ROLE que correspondan al set presentado; no exigir cuatro mientras CT-006-32 no lo exige. Evidencia faltante: conteo saneado de referencias ROLE y comparación con los roles visibles. No repetir en fix34; el cotejo se hará sobre el siguiente candidato solo cuando el runner capture estas señales. |
| 22 | PARTIAL | Q-007/expected aprobado exige `ROLE_DESCRIPTION`, filtro TURNNO y exactamente ADMIN, KIOSK, SPEC006CHAT68QA_ADMIN, SysAdmin en salida visible y cuatro refs ROLE correspondientes; no exige duplicar el set en `answer`. La corrida guardó set visible/filtro y cuatro refs totales, pero no tipo/conteo ROLE por separado (`itemCount=0`). Evidencia faltante: cuatro refs tipo ROLE con labels que correspondan al set. Sin retest de fix34; corregir el colector antes de ejecución futura. |
| 50 | PARTIAL | Seis aplicaciones esperadas visibles, identidad USER04/filtro/no-send y Foundry=0 pasaron. El helper no recibió `expectedInsertion`, así que no cotejó email-only. No es fallo de producto ni PASS. Evidencia faltante: booleanos `cardEmailOnly`/`insertionEmailOnly` contra email sintético esperado. Corregir runner para suministrar el expected del fixture y cotejar sin persistir PII; sin consultas adicionales en fix34. |

## Evidencia y límites

- `TEST_REPORT.md`: TEST-006-100, tabla por caso coherente (2/3/3).
- `QA_COVERAGE.md`: TEST-006-100 por caso. Tester debe corregir sólo el agregado inconsistente si persiste en su evidencia/reportes.
- Adjudicación `evidence/TESTER-Chat68-fix34-residual-adjudication-20261205.json`, SHA-256 `289F1F08BB32E2964F41975AFEBC1CB2C5184435547FB2DD2A66D4F2C133269C`.
- Ejecución `evidence/TESTER-Chat68-fix34-residual-20261205.json`, SHA-256 `220C6592A9FA238B9625E9393E0A8F5C5E2B7141AA035956DFF66760102ED7CD`.
- Sin SQL, DML, Load, Reset, Verify o cambios de datos. El hallazgo no habilita cambio de permisos ni diseño.

Se mantiene el resto de Chat68 y T056/casos51–52 en los estados separados de `CURRENT_TASK.md`; no se traslada evidencia de otro SHA.

## Enmienda documental posterior

Tester corrigió su agregado sin repetir consultas: el summary ahora coincide con los ocho estados por caso (2 PASS, 3 FAIL, 3 PARTIAL, 0 BLOCKED). Adjudicación corregida SHA-256 `D6F60E0A1720D4EA3CF6870441ABF242A68BF9666D6300BB142231086BE28D08`; TEST_REPORT SHA `AD71274054B33E787792350E795B60133575D76C684DACF227595ACB9EA2C55B`; QA_COVERAGE SHA `AD838CDDCE4D167AB1B262606F27E487D5F52861D1A530E2F6B0ADF7F4109D21`.

También preparó comparadores de 21/22/50 sin ejecutar consultas; `node --check` PASS. Runner SHA `7886FA0FDFE4563215BEE8EB836F1941E0B2CB0632D3769546DD03F3E7137815`; diff SHA `0C57F834F854F0BF8F16716860456F6B0D3A44E655A87F6F643ED7DCAA3EEC6E`. Se mantiene PARTIAL hasta que una candidata posterior habilite un cotejo con las señales acordadas.

## Diagnóstico Developer / decisión de oráculo

Developer confirmó en el código actual de fix34 que el parser usa `CatalogEntityType=COMPANY`, `ListEntityOnly=true` y ejecuta `ListEntitiesAsync(..., COMPANY)`. El campo público que Tester leyó como `intent=COMPANY_APPLICATION` se llena desde `RelationCode` heredado y no prueba la operación SQL/API efectiva. Además, el comparador buscó `code/entityCode` que no forman parte de `RagMarVirtualEntityReference`; el contrato expone tipo, ID opaco y label. Coordinator resuelve que no se expondrán códigos nuevos: el expected visible es la lista de cinco nombres aprobados, y referencias COMPANY/IDs opacos; Developer debe separar/corregir la semántica del metadato de operación si el campo se presenta al consumidor como intent. La evidencia de 5 nombres en fix29 permanece histórica y no se transfiere a fix34.

Para caso57, Developer confirmó que API entrega `DisplayLabel` e `InsertionText` email-only, pero Angular `selectableDisplayContent()` reemplaza el botón seleccionable con texto original de `presentation.groups[].items`. Q-011 requiere botón/ficha USER e inserción email-only mientras conserva íntegro el answer. Se autoriza corregir solo esta proyección del componente existente sin cambios de layout/estilos. En ambos casos no hay parche aún; Developer prepara pruebas que demuestren la causa antes de editar.
