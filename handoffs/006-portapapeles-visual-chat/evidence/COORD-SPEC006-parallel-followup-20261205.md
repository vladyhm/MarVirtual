# Seguimiento paralelo SPEC006: T056, caso51 y T073

**Fecha/zona:** 2026-12-05 · America/Mexico_City · Coordinator.

## Caso51: resultado de los logs solicitados

PO ejecutó el comando filtrado para `mantarraya-dev` entre 2026-12-05 01:46:04 y 01:46:27 UTC y devolvió `SIN_COINCIDENCIAS`. El retest Tester en fix12 conserva HTTP 503 / Foundry=0, sin exception, código SQL ni requestId. El análisis del controller establece que el camino esperado registra `SqlException` como `RAG-MarVirtual SQL operation failed. SQL error number {n}`, pero los logs del intervalo no contienen esa línea. Causa no confirmada; no se propone parche. Caso52 sigue bloqueado porque falta DEVICE sintético seleccionable.

## T073 y casos independientes

Tester completó el preflight propio sobre Angular→DEV tras la restauración fix13/pin4: login/logout 200, Swagger 200 y chat protegido listo. El runner T073 ejecutó las 28 parejas no-device disponibles: 27 pares/54 aserciones PASS; ambas formas Q023-11 fallaron sólo `expectedMarkerVisible` (marcador de nombre/username), aunque intent, dirección, grupo App A, referencia USER y Foundry=0 fueron observados conforme al catálogo. La fila canónica Q023-11 en `q023-relation-matrix.md` exige ROLE_USER con rol+app; Q-011 en `clarify.md` exige ficha/inserción USER sólo correo. El runner antiguo usa `Vlady QA SPEC006CHAT68QA` como expected, lo que contradice Q-011. No cambiar la SPEC ni inferir PASS del marcador; Tester retestea con booleano `matchEmailOnly`, sin persistir correo literal. Q023-13/24 permanecen excluidos hasta caso51/52. T073 queda incompleto hasta el retest de Q023-11 y supplemental no-device. Evidencia preflight SHA `87A51180C1B6292739818AA92CAFC4C58C3F8848F9856A7564652CDBA9EAAABF`; runner SHA `35C49A1BBD35B3856280040A17C5ECA4A6FCB24FE1517D753138FE9C03C8B8B5`.

## T056

Preflight v5 pasó preservación del identificador y filtro. El smoke pin5 rechazó el retry con `FILTER_REJECTED`; se revirtió a fix13/pin4 y se validó listado directo en fix13. El log de la ejecución no distingue cuál de dos guardas explícitas generó el rechazo; no se usará el resultado fix15 como causa de esta solicitud. Developer propuso una instrumentación temporal sin valores de usuario, y PO autorizó sólo código allowlist y booleanos en Mantarraya DEV. Próxima ejecución: un prompt sintético, verificar causa y que el rechazo ocurra antes de SQL, luego restaurar exactamente fix13/pin4. Ninguna guarda se relaja.

## Estado de cierre

Las tres líneas avanzan en paralelo: Developer trabaja diagnóstico T056 con autorización limitada; Developer no modifica caso51 hasta evidencia de error; Tester continúa no-device y retest Q023-11. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. No se suman PASS de SHAs distintas ni se declara cierre.
## Actualización Tester — T073 no-device y Q023-11

Tester completó el supplemental no-device T073 en fix13/pin4: 10/10 PASS, Foundry=0, evidencia `evidence/TESTER-Q023-T073-fix13-supplemental-20261205.json`, SHA `E84C142B17F48DC3EBC72BECAB9817AC873AC0B260E037FFAD6F62E46C6CE907`.

El retest focal Q023-11 usa el expected normativo de Q-011: ficha e inserción USER sólo correo, sin persistir el valor literal. Ambas formulaciones pasaron: ROLE_USER, App A y rol presentes, una referencia USER estructurada, `emailOnlyMatch=true`, `roleAndAppMatch=true`, Foundry=0. Evidencia `evidence/TESTER-Q023-11-email-only-fix13-20261205.json`, SHA `5DA722339C2B59F27F9C18672353B407047870065DDBA874478EEF1D096179B0`. El FAIL de las dos aserciones del runner inicial se conserva como evidencia raw de un matcher de username obsoleto y no como defecto funcional de producto.

T073 sigue incompleto porque Q023-13/24 dependen de casos de dispositivo 51/52. Tester está actualizando su dictamen append-only y continúa otros casos Chat68 independientes por SHA. T072 no se promovió ni se combinó con esos resultados.

## Consolidación de Tester — TEST-006-059

Tester completó T073 en candidato fix13/pin4: 56/56 formulaciones no-device PASS tras re-adjudicar Q023-11 conforme Q-011 email-only; supplemental 10/10 PASS. T073 global continúa PARTIAL porque las cuatro formulaciones de dispositivo Q023-13/24 se retuvieron por los bloqueos 51/52. Evidencia de adjudicación Tester `evidence/TESTER-Q023-T073-fix13-adjudication-20261205.json`, SHA `63FEB5FA068C809BF4BC6F9345EB91F297D70463F6621DBCF82AA7F515583926`.

En el mismo candidato, Tester registró 40/41/43/44/46/57 PASS focal desde Angular, con resultados sintéticos exactos y Foundry=0. Evidencia contexto 40/41 `evidence/TESTER-Chat68-fix13-context-relations-20261205.json`, SHA `40206602CDBD4D3496F6652221FD0A6B8CFFC06656D3337D8C6BEFF171935605`; 43/44/46/57 constan en TEST-006-059/TEST_REPORT. 42 queda NO RUN por expected-set incompleto; 63/64 por falta de aclaración homónima seleccionable; 51/52 por dependencia del dispositivo. T056 no se incluye en QA.

Tester continúa los otros casos independientes que tengan expected y precondiciones. T072 sigue sin dictamen en este candidato. No se elevan gates globales: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

## T056 — candidato diagnóstico temporal en DEV

Con la autorización PO de instrumentación boolean-only, Development preparó el candidato temporal SHA `845525E1745F9A697A6D8F04378AC4E7D99255C97BD74E82E76CA3490AE632A1`; build Release pasó y `Preparar` reportó tag `rel-845525e…`, OCI manifest `sha256:afeb14f0…7630e54`. El runtime temporal se envió sólo a Mantarraya DEV; `Estado`/Swagger respondieron. Development está ejecutando una única solicitud sintética para obtener enum allowlist/booleanos, confirmar que no hubo SQL y hacer rollback a fix13/pin4. Hasta confirmar rollback no se envían nuevas consultas Angular al servicio compartido; Tester conserva preparación independiente. No se ha identificado aún causa ni se considera T056 PASS.

## T056 diagnóstico boolean-only — causa confirmada; rollback en curso

La ejecución temporal en Mantarraya DEV realizó una llamada a v5, obtuvo 0 grupos/ítems y determinó `INCOMPLETE_EXPLICIT_USER_IDENTIFIER`: `EmailLiteralPreserved=true`, `SubjectMatchesEmail=false`, `ApplicationFilterMatches=false`, `IntentGrounded=false`, `ContextCheckApplicable=false`, `ContextFiltersMatch=true`. El identificador literal permaneció en la reformulación, pero el resolver de ROLE_USER no lo asignó a `SubjectQuery`; además no aterrizó el filtro de aplicación explícito ni quedó grounded. La guarda rechazó antes de `AssertFaroAdmin/Explore`; no se consultó el catálogo/SP. El check de contexto no aplica y no fue el motivo.

Development está restaurando fix13/pin4 inmediatamente. Después corregirá la asignación estructurada de sujeto y aplicación en el candidato funcional, con regresión y sin relajar guardas. La instrumentación temporal se retirará; no se conserva en el candidato funcional. QA Angular espera confirmación de pin4 antes de reanudar llamadas. T056 sigue FAIL hasta nuevo smoke API PASS y QA Tester.

## Rollback de T056 confirmado

Development restauró fix13/pin4 después del diagnóstico temporal. `Enviar` y `Estado` validaron Swagger; `Traer` comparó 126/126 archivos con fix13 y confirmó pin source=4. Instrumentación temporal ausente. Evidencia `evidence/DEV-Q020-T056-v5-diagnostic-rollback-20261205.json`, SHA `D5208FE09299F65A3C3F1E415FCBCE8EBA1B140BF16F35E42F9408CA417897E4`. Tester queda habilitado para reanudar casos independientes en fix13/pin4; no iniciar T056 QA hasta smoke API PASS de la corrección funcional.

## Inicio corrección funcional T056

Development acusó inicio en la fuente oficial `API_dev`: revisar parser ROLE_USER, agregar regresión para correo/app explícitos y preservar el baseline fix13; telemetría temporal excluida y guardas intactas. Aún no hay diff, validación ni candidato SHA, por lo que T056 permanece FAIL.
