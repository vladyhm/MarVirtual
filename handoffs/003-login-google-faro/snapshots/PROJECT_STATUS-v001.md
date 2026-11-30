# Estado vigente — MarVirtualFaro

**Actualización:** 2026-11-29T09:08:38-06:00 · Zona: `America/Mexico_City`.

- **SPEC 002 — Login y Administración de accesos:** cerrada por instrucción
  explícita del PO, como excepción documental, en el alcance L1 visual.
- El paquete conservado es `specs/001-plataforma-control-accesos/`; no se creó
  otro paquete ni se alteró `.specify/feature.json`.
- El prototipo Angular existe en `MarVirtualWeb/`. Login y Administración,
  tarjetas informativas y asistente visual no validan accesos ni llaman API;
  no implementan Google/OAuth, sesión, CRUD, permisos funcionales ni RAG.
- El resultado Development permanece `PARTIAL`; no se declara
  `DEV_VERIFIED`, `QA_PASSED` ni aprobación funcional. Se conservan C-013,
  teclado y retest responsive final como limitaciones. La tarjeta «Alta de
  aplicación» queda confirmada como exclusivamente informativa.
- La clave `hineba.auth.refresh.v1` se observó sólo en almacenamiento del
  navegador, no en el código Faro. Su origen no se atribuyó, no se leyó ni se
  borró; no es bloqueo del prototipo visual.
- Identidad real, autorización por aplicación, contratos, SP, sesiones y
  demás seguridad permanecen fuera de alcance y requieren SPEC L3 aprobada.
- No se modificaron API, SQL, producción ni datos del navegador. No commit/push.
- Evidencia y cierre: `handoffs/002-faro-login-accesos/DEV_REPORT.md`,
  `AUTHORIZATIONS.md`, `CURRENT_TASK.md`; snapshots anteriores al cierre en
  `handoffs/002-faro-login-accesos/cierre-excepcion-20261129/`.
- Git, rama y HEAD: `NO_DISPONIBLE`; la raíz no es repositorio Git.

Los registros de handoff documentan el proceso SDD. Se conserva la decisión de
no crear bitácora de cambios administrativos del producto.
