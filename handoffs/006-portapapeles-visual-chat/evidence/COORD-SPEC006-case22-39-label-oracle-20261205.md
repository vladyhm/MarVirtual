# Coordinación — criterio visible para casos 22 y 39

**Fecha/zona:** 2026-12-05 · America/Mexico_City  
**Candidata de las observaciones QA:** fix29, API package SHA-256 `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`.

## Criterio SDD aplicado

- `specs/006-portapapeles-visual-chat/spec.md`, FR-050 requiere que el listado general use el catálogo autorizado propio, no una tabla de relación, e incluya compañías activas sin aplicaciones asociadas, incluida TPRefacciones/MarV02.
- El contrato de respuesta usa referencias con ID opaco y `DisplayLabel`; FR-050 no exige exponer `EntityCode` ni un par código/nombre en la respuesta al usuario.
- Por ello, el cotejo funcional de caso39 compara cardinalidad y conjunto exacto de nombres visibles aprobados, comprueba que sea el catálogo general global y Foundry=0. La lectura de códigos internos no es criterio de aceptación UI/API.
- Para caso22, el catálogo contiene cuatro nombres de rol. El cotejo funcional compara el conjunto de nombres visibles/estructurados; no existe una columna `Code` aprobada para sustituir el nombre.

## Estado de QA a la fecha

- Caso22: retest Angular con frase canónica, 4 esperados/4 observados, `exactRoleSet=false`, Foundry=0; el artefacto no desglosa qué valor difirió. Mantener FAIL hasta cotejar nombres visibles/nombres estructurados; el intento previo con texto adulterado se excluye.
- Caso39: 5 esperados/5 observados, `exactPairSet=false`, Foundry=0; el artefacto no desglosa el conjunto visible. Mantener FAIL hasta cotejar labels visibles. No inferir una falla de código por el booleano de pares internos.
- No se cambia el contrato, el modelo de datos ni el expected de producto. Se pidió a Tester una ejecución/cotejo que guarde sólo conteos y booleanos visibles, sin respuestas raw ni datos personales.

**Evidencia relacionada:** `DEV-T073-fix29-fixture-baseline-20261205.md` SHA `63FBB50DF1F7BA8E6C446F21DED044535A1A0D2BD47DBA838AC8CEE247F46EB4`; TESTER caso22 SHA `10A6A548A6315F6328BEB6CE969EE1417B59D0BB71F3E0D72A027C0083CCD6DC`; TESTER caso39 SHA `6BAA005577E07D449584D99AB665F564EB92438B0378812405E7A5B5BBC09C10`.

`QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
