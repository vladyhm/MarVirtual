# Coordinator — diagnóstico del probe caso48/Q-011 en fix29

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **Candidata:** fix29, paquete `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`.

## Criterio SDD conciliado

Q023-07 define usuarios habilitados en una aplicación como `APPLICATION_USER/LEFT_TO_RIGHT`; Q-010 histórico está supersedido. Q-011, ampliado por `PO-006-Q011-001`, requiere para referencias USER tipo/ID estructurados preservados y, al seleccionar, ficha e inserción con correo solamente. La respuesta original permanece visible; `selectableContent` complementa la burbuja. No exige que el label visual del control sea el correo.

## Evidencia por caso

El artefacto Tester `TESTER-Chat68-case48-USER04-AppA-fix29-20261205.json` (SHA-256 `B93728CC64ABDA76C28ECD38E1D5CD08A44C0A8528B48D751F29E04DA5EB3B0B`) reporta primera selección USER encontrada, tipo correcto, ID opaco, inserción email-only, inserción coincidente y click sin solicitud. `expectedEntityId` fue null, por lo que la igualdad de ID quedó sin comprobar. `cardEmailOnly=false` sólo mide el label del control. En el follow-up, el probe buscó el control por texto/email y no lo localizó; los booleans posteriores no demuestran un fallo funcional.

Development revisó el camino API/UI: `ProjectAnswerWithUserEmailMap` asigna el correo a `DisplayLabel`/`InsertionText`, `CreateReference` conserva `EntityType`/`EntityId`, y `activateEntity/selectEntity` usan el objeto estructurado; el chip aplica la normalización a correo. La sustitución de texto legacy en `selectableDisplayContent()` no reemplaza el objeto `fragment.entity`. No se encontraron cambios de producto necesarios ni quedó diff experimental. La causa de los booleanos falsos es probe insuficiente, no un defecto demostrado.

## Próximo paso

Tester conserva caso48 como `PARTIAL` hasta un suplemento focal sobre fix29: capturar `expectedRef.EntityId` sólo en memoria, localizar el control por entidad/ID estructurados o ARIA, validar que el chip conserva ese mismo tipo/ID, que el valor insertado es sólo el correo, y que el click no genera request. Luego cotejar el resultado Admin/App A y sus filtros. Guardar únicamente booleanos/conteos; no persistir IDs, emails ni cuerpo. Development sólo vuelve a implementar si ese retest demuestra incumplimiento de Q-011.

`QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
