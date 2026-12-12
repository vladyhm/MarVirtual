# Conciliación de criterios SDD — casos 49, 22 y 39

**Fecha/zona:** 2026-12-05 · America/Mexico_City  
**Rol:** Coordinator · SPEC006 L3  
**Estado global:** `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

## Decisiones documentales aplicables

1. **Caso49 — dirección de la relación.** La fila `Q023-07` de `q023-relation-matrix.md` define “usuarios habilitados en aplicación X” como `APPLICATION_USER/LEFT_TO_RIGHT`, con filtro de aplicación y salida de usuarios. La redacción antigua `RIGHT_TO_LEFT` de Q-010/FR-030 quedó supersedida. La aclaración homónima `Q023-07` en `clarify.md` se refiere a una auditoría de reglas competidoras, no a una relación. Se aclaró esta colisión en los documentos y CT-006-31. El caso49 conserva su PASS focal de fix29; no requiere decisión nueva ni se reabre.

2. **Q-011 — respuesta y proyección seleccionable.** Q-011 y `PO-006-Q011-001` requieren conservar intacta y visible la respuesta original. La presentación seleccionable complementa esa respuesta. Las referencias USER mantienen tipo e ID, pero la ficha y el texto insertado contienen sólo el correo. TEST-006-084 reportó 6/6 PASS focal para Q023-07/11/19 con respuesta visible, referencias email-only y sin envío. No hay evidencia nueva que justifique reabrir Q-011 en fix29.

3. **Caso39.** TEST-006-090 verificó 5/5 nombres de compañía en API, referencias y UI, conversación nueva, sin filtro y Foundry=0. El punto final de la frase no altera el significado; el caso conserva PASS focal fix29.

4. **Caso22 — dictamen pendiente de Tester.** TEST-006-090 reporta 4/4 referencias estructuradas y contenido visible exactos, Foundry=0, pero `assistantAnswerExpectedNameSetExact=false`. Q-007/CT-006-32 piden que se muestre el catálogo ROLE de TURNNO, sus referencias y se conserve el texto de respuesta. El criterio no prescribe igualdad exacta del campo JSON `answer` como requisito aislado. Por ello, no procede cambiar código ni expected: Tester debe confirmar si el contenido original completo permanece visible en Angular. Si sí, debe re-adjudicar el dictamen conforme a Q-007/CT-006-32 y explicar que el booleano API es diagnóstico; si no puede probarse con la evidencia existente, debe mantener PARTIAL y pedir sólo un probe booleano de visibilidad, sin guardar nombres/texto. El dictamen sigue siendo de Tester.

## Candidata y referencias

- DEV activa: fix29, API package SHA-256 `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`.
- Caso22: JSON `B97567883D97D93C65E4B524CF9D0FB5A907A206EECFF25D4601DEE502F6423A`.
- Caso39: JSON `8B86F52388DD75C037E391AD54CBCFF8C1163C2FD5AF99901243CE194FEE9735`.
- TEST_REPORT SHA-256 `B3D64353F5C87B3B3CD0D6F3CDFBC3FF4FCE5BF3B8512BD7673261958A919BE2`.
- QA_COVERAGE SHA-256 `A9AC22E7C31FAEF92F7F76BDC25BA049E49EBE1B3C96DBCDB8A431ABF38932C3`.

No se cambió código, SQL, datos, permisos, interfaz ni expected results. Los resultados permanecen separados por candidata. Esta conciliación no satisface los gates de T056/T072/T073 ni el cotejo global de Chat68, por lo que SPEC006 sigue abierto.

