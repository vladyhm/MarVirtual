# Coordinación — conciliación SDD caso49 y Q-011

**Fecha/zona:** 2026-12-05 · America/Mexico_City. Se cotejaron `clarify.md`, `q023-relation-matrix.md`, `spec.md`, `plan.md`, `TEST_REPORT.md` y el diagnóstico read-only de Development en fix28.

## Caso49 — dirección

El SDD tiene una contradicción histórica: Q-010/FR-030/SC-014 describían `RIGHT_TO_LEFT` para “Tráeme todos los usuarios de HINEBA”, pero el delta Q-023 posterior fija Q023-07 “usuarios habilitados en aplicación X” como `APPLICATION_USER/LEFT_TO_RIGHT`; SC038 exige exactamente USER01 y USER04. La matriz de operación define LTR como aplicación→usuarios y RTL como usuario→aplicaciones. La formulación del caso49 (usuarios habilitados en App A) coincide con Q023-07, y esta decisión posterior prevalece. Q-010, FR-030 y SC-014 se armonizaron con esta dirección y se anotó que la versión anterior queda supersedida para app→usuarios. No se necesita una decisión PO adicional.

El diagnóstico Developer localizó el parser de `APPLICATION_USER/RIGHT_TO_LEFT` en `RagMarVirtualController.TryResolveEnabledApplicationUsersQuestion`; el repositorio transmite la dirección y filtro sin transformarlos, y la presentación no filtra por USER01. No consultó SQL ni puede afirmar qué filas produjo el SP, así que la ausencia de USER01 no se atribuye sin certeza a la capa SQL. La acción focal permitida es corregir el resolver a la dirección vigente y demostrar por API el set aprobado USER01+USER04 usando el flujo normal. Sin SQL/SP ni cambios de datos.

## Q-011 — texto de respuesta vs selector

Q-011 y FR-041/FR-025 definen que el original de respuesta se conserva, mientras el email validado se limita a ficha/inserción y la identidad estructurada permanece intacta. El diagnóstico muestra que `answer` HTTP conserva displayName, pero el template Angular selecciona `selectableContent` en lugar de `answer`; por ello la burbuja omite texto presente en la respuesta. Según el criterio vigente, la proyección seleccionable complementa la burbuja y no debe suprimir el answer original. Esta es una decisión de cumplimiento del SDD, no un cambio de texto esperado ni de diseño visual.

## SDD actualizado y handoff

Se armonizaron `specs/006-portapapeles-visual-chat/clarify.md` (Q-010/Q-011), `spec.md` (FR-030, SC-014 y FR-041 Q-011) y `plan.md` (B-006-009). Copias previas: `snapshots/SDD-Q023-Q011-clarification-before-reconcile-20261205/`.

Developer queda asignado a corregir sólo: (1) parser/dirección caso49 y regresión exacta del set esperado; (2) render Angular para conservar answer visible y agregar referencias USER email-only seleccionables sin autoenvío, sin rediseño. Entregables antes del QA: diff/cause por ruta, build y regresiones, smoke API con USER01+USER04 y Q-011, paquete y manifest fix29 DEV; Tester retesta esos criterios en fix29. No cambiar SQL, datos, permisos, Foundry ni producción.

Se conserva el resultado de TEST-006-083: T073 PASS focal limitado, casos03/48 PASS focal, caso49 FAIL y Q-011 de presentación PARTIAL/FAIL en fix28. El nuevo dictamen debe ser independiente y ligado a fix29. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

## Acuse Development
Development confirmó inicio: caso49 requiere cambiar conjuntamente parser a APPLICATION_USER/LEFT_TO_RIGHT y la proyección ListEntityOnly al lado USER correcto; cambiar sólo dirección listaría APPs. Q-011: el renderer debe usar los campos originales de presentation para texto visible, manteniendo intactos los objetos ntity/selectable. Está en trabajo local, sin paquete ni despliegue. Próximo gate: regresiones sintéticas USER01+USER04 y Q-011, build/suites, smokes y candidato DEV; QA independiente después.

**Avance local Development:** actualizó conjuntamente resolver/dirección/proyección caso49 y pruebas que estaban desactualizadas para usar RTL; ahora Q023-07 proyecta USER desde lado derecho. API SPEC006 73/73, SPEC005 35/35, Angular access-admin 17/17 PASS, incluyendo regresión answer visible y USER email-only/no-send. Sigue pendiente build Release/Angular build, smokes, paquete y DEV; Tester aún no está habilitado.
