# Autorizaciones — SPEC 014

## A-014-01 — Inicio de desarrollo en DEV

- **PO:** Vladimir.
- **Fecha:** 2026-12-15 · America/Mexico_City.
- **Orden observada:** «Adelante iniciemos con el desarrollo».
- **Alcance autorizado:** iniciar el desarrollo de SPEC014 conforme a `specs/014-ligue-rol-pantalla/{spec,plan,tasks}.md` y su plan de pruebas; incluir publicación de cambios de API a `mantarraya-dev` si el contrato final requiere modificar la API, tal como lo declara el Plan.
- **Destino:** Angular local, API y SQL DEV por túnel documentado.
- **Exclusiones:** producción, cambio de alcance, cambio de autenticación/roles globales, API paralela, commit y push.
- **Límites:** ejecutar las tareas del paquete con sus preflight y gates; no equivale a PASS QA ni a orden de cierre.

## A-014-02 — Aceptación del caso TP-014-09 sin ejecución

- **PO:** Vladimir.
- **Fecha:** 2026-12-16 · America/Mexico_City.
- **Orden observada:** «TP-014-09 — fallo transaccional: ... DEmosla por conlcuida».
- **Decisión registrada:** aceptar como concluido el seguimiento de TP-014-09 sin ejecutar fault injection. El resultado técnico original se conserva `NOT_RUN`; no se declara rollback probado, no se convierte en `PASS` y no constituye cierre de SPEC014 ni PASS global de QA L3.
- **Riesgo residual aceptado:** no hay evidencia empírica de que un error inducido dentro de la transacción revierta todos los cambios.

## A-014-03 — Cierre formal de SPEC014 por excepción

- **PO:** Vladimir.
- **Fecha:** 2026-12-16 · America/Mexico_City.
- **Orden observada:** «Listo cerremos el SPEC».
- **Decisión:** cerrar formalmente SPEC014 por excepción, aceptando QA L3 incompleta y el residual TP-014-09 ya registrado en A-014-02.
- **Alcance del cierre:** actualiza el estado formal a `CLOSED`; no cambia ningún resultado de pruebas ni afirma que TP-014-09 haya pasado. QA L3 permanece `PARTIAL`; TP-014-09 permanece `NOT_RUN`.
- **Riesgo residual aceptado:** no se ejecutó fault injection; no hay evidencia empírica de rollback completo ante fallo dentro de la transacción.
