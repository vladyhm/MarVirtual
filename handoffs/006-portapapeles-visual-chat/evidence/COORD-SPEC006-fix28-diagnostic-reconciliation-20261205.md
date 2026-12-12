# Conciliación Coordinator — diagnóstico fix28, dirección Q023-07 y proyección Q-011

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **SPEC006 L3 abierto.** `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

## Decisión documental

No queda una decisión funcional pendiente ni se autoriza un parche derivado del diagnóstico fix28.

- **Dirección de caso49:** gobierna `specs/006-portapapeles-visual-chat/q023-relation-matrix.md`, fila `Q023-07`: usuarios habilitados en una aplicación X = `APPLICATION_USER/LEFT_TO_RIGHT`, filtro de aplicación exacta y salida de usuarios. `clarify.md` Q-010 y `spec.md` FR-030 dicen expresamente que la redacción histórica `RIGHT_TO_LEFT` para esta consulta quedó supersedida. La otra Q023-07 de `clarify.md` trata la auditoría de reglas, no la relación. No cambiar dirección, filtros ni expected.
- **Proyección Q-011:** `clarify.md` Q-011 y `spec.md` FR-041/PO-006-Q011-001 requieren que las referencias USER conserven tipo e ID; ficha e inserción sean sólo correo; y que la respuesta original permanezca íntegra y visible. `selectableContent` complementa la burbuja y no la sustituye. Esto resuelve la duda del diagnóstico fix28: no se debe ocultar ni reescribir `answer` para hacer coincidir la etiqueta seleccionable. La evidencia Tester posterior en fix29 registra `answerOriginalPreserved=true`, mensaje visible, ambas identidades esperadas y referencias/inserciones email-only.

## Caso49 y fijación de estado

El fallo fix28 no justifica cambios: el primer checker no acreditaba la correspondencia de ambos usuarios debido a que intentaba reconocer USER01 por displayName, texto prohibido por Q-011; tampoco demostraba por sí solo pérdida del filtro, pues sólo veía el borrador Angular y la salida puede listar USER sin repetir App A. Tester ejecutó después el retest focal en fix29: 2 usuarios esperados presentes, App A, referencias USER con tipo/IDs opacos distintos, email-only, ambas inserciones email-only, selección sin envío, respuesta original visible y Foundry=0. Dictamen: `exactMatch=true`, PASS focal fix29. No reabrir caso49 ni preparar parche por el hallazgo fix28.

Q023-07/11/19 también tiene PASS focal de Tester 6/6 en fix29: intención/dirección, respuesta original visible, refs USER email-only con IDs distintos, selección sin envío y Foundry=0. Estos PASS están ligados a fix29; la candidata activa fix30 requiere reconciliación final por SHA junto con T056/T072/T073/Chat68, sin sumar versiones.

## Estado de trabajo posterior

El fallo independiente de T056 no-match en fix30 sigue siendo la corrección activa de Development. No se mezcla con caso49 ni con Q-011. Development inició el diagnóstico: el mensaje validado del agente no se copia a `intent.NoMatchText` tras retry `ACCEPTED`, así que con cero filas se usa el fallback genérico. Este root cause debe quedar demostrado mediante regresión/build y candidato; Tester retestea después de smoke DEV. Hasta entonces T056 no pasa.

## Evidencia

- `evidence/TESTER-Chat68-case49-Q011-fix29-r2-20261205.json`, SHA-256 `E65C38F79C40397D8DDE8E27C69111FE97D5B112F753357D97BE739DC1B20CC6`.
- `evidence/TESTER-Q023-Q011-07-11-19-fix29-20261205.json`, SHA-256 `B74F63C17D04C2CA688C32F49D6BC3937EC17E6B718942310E9C6127B07B6B62`.
- SDD primario: `q023-relation-matrix.md` Q023-07; `clarify.md` Q-010/Q-011; `spec.md` FR-030/FR-041.
- La versión fix28 y su diagnóstico siguen en el historial; prevalece la prueba posterior fix29 para estos casos y no se generaliza al fix30.

No se modificaron API, expected, SQL/SP, datos, fixtures, UI, permisos ni Foundry. No se ejecutó ninguna prueba nueva en esta conciliación documental.

**Seguimiento a candidata común:** Tester tiene en curso el retest focal (turno activo; dictamen aún pendiente) de caso49 y Q023-07/11/19 en la candidata activa fix30 (6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778). Esto reconcilia por candidata; no reabre el fix28 ni mezcla el PASS fix29.


## Retest de la candidata fix30

Tester completó el retest independiente asignado: caso49 PASS focal, con 2/2 usuarios esperados y Q-011 íntegro; Q023-07/11/19 PASS focal 6/6. El JSON conserva dos campos estáticos heredados de fix29; Tester los excluyó del cotejo. La atribución fix30 se sustenta en SHA de paquete observado `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778` y manifest runtime `sha256:18cd5005d183cf73f1eb4b20e38276f28964f2faa8ed8ecb64563d13961a920c`, verificados en sus objetos de adjudicación.

Evidencia: caso49 `TESTER-Chat68-case49-Q011-fix30-20261206.json`, SHA `67B5A7FE5546247D7FC6074680BA43C608041C1C71CEFD0D670D5AB11700D3A9`; matriz Q023 `TESTER-Q023-Q011-07-11-19-fix30-20261206.json`, SHA `777528CF7293B1D69DF5E47D9276F0A04756F3DB49A0C9B6C4552AB8F192CD37`; adjudicación conjunta SHA `28715848A8ECC80F2118ABA43EBAD2FD663C1D940C5C4D92B76D48D58A0E53B8`. TEST_REPORT SHA `E5644AC8A916CB1EA917FB518AB50F0565E05A920A7ADC882CC5F120535C264F`; QA_COVERAGE SHA `50AA3118499CADFF20B6F306159E02A498D73218052C2D17AA62DC661162DBA3`.

Estos PASS son focales y pertenecen a fix30; no cubren fix31 ni permiten sumar T072/T073 históricos fix29 como QA de la candidata activa.
