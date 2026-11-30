# Estado vigente — MarVirtualFaro

**Actualización:** 2026-11-28T20:46:30.4215442-06:00 · Zona: `America/Mexico_City`.

- El PO identifica la entrega actual como **SPEC 002 — Login y Administración
  de accesos**. Por su instrucción se actualiza el paquete existente
  `specs/001-plataforma-control-accesos/`; carpeta y selector se conservan.
- Estado **DRAFT**, revisión documental 2; **L1** para diseño navegable.
  «Continuar con Google» lleva a la maqueta de Administración, ambas tarjetas
  son visuales y RAG se difiere. No se implementó Angular.
- Todo el frontend futuro quedará en `MarVirtualWeb/`, confirmado por PO.
  La plantilla se consulta sin modificar y se usa `Imagenes/elfaro.png`.
- Funcionalidad de identidad, acceso por aplicación y administración se
  conserva como backlog **L3**, con brechas/contratos locales documentados;
  no es alcance entregado por el prototipo.
- Constitution **1.2.0** incorpora por instrucción explícita la centralización
  de negocio/validaciones en SP y precisa la reutilización de Mantarraya
  existente en DEV. No autoriza una API paralela ni cambios técnicos.
- Falta transcripción C-013 y aprobación del plan visual; Analyze final y
  aprobación de SPEC/Plan/Tasks siguen pendientes. No hay READY_FOR_DEV,
  ejecución DEV, QA ni cierre.
- HMS vigente: `handoffs/002-faro-login-accesos/CURRENT_TASK.md`.
  Decisiones: `handoffs/002-faro-login-accesos/AUTHORIZATIONS.md`.
- Git, rama y HEAD de la raíz: **NO_DISPONIBLE**. No se inicializó Git.
- Estado anterior preservado en
  `handoffs/002-faro-login-accesos/revision-documental-20261128/PROJECT_STATUS-v001.md`.

Los registros de handoff documentan el proceso SDD. Se mantiene la decisión
de no crear bitácora de cambios administrativos del producto.
