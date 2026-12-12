# Development — frontend de captura, resumen y confirmación SPEC007

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Productor:** Developer frontend, asignación paralela del Coordinator en este chat. **Autorización:** paquete SPEC007 aprobado y continuación expresa del PO. **Git:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; trabajo previo preservado. No commit/push, navegador, lectura de SECRET, llamadas al API/SQL, migración ni despliegue desde esta ejecución.

**Resultado:** implementación frontend y verificaciones técnicas locales completas para el alcance descrito. No se declara `READY_FOR_QA` integral ni PASS de los 24 AC: faltan proveedor/candidata integrada, fixture y cotejo independiente de navegador. El error de disponibilidad del proveedor observado por Tester en la API activa es ajeno a estas pruebas inyectadas.

## Implementación realizada

- `MarVirtualWeb/src/app/features/access-admin/models/company-registration.models.ts`: DTO v1 de vistas, acciones y snapshots; validador de estado de respuesta con GUID/revisión/versión/capacidades, límites UTF-16 de salida y campos opacos. No se fabrican capacidades a partir del texto de IA.
- `models/access-admin-chat.models.ts`: extensión opcional de conversación y presentación `company_registration`, conservando tipos y contratos anteriores. El error oficial `snapshot` queda soportado; el API de consultas sigue sin campos nuevos obligatorios.
- `services/access-admin-chat.service.ts`: `/view`, `/status`, `/confirm`, `/reject`, todos POST y cuerpos por allowlist. Confirm/reject serializan solamente conversación, vista, operación y revisión: ningún código, nombre, actor o asignación.
- `services/company-registration-flow.ts`: estado de una página en memoria, nonce/requestId de inicio estables en reintento perdido, revisión exacta, expiración sin renovar plazo, invalidación local al editar y limpieza al cambiar conversación/salir. Una validación respondida adopta su revisión nueva; solo una respuesta perdida conserva la misma identidad de envío.
- `components/company-registration-summary/`: TS/HTML/SCSS separados. Presentación sin HTTP, campos visibles y dos botones originales de PreClinic. Cada evento lleva la identidad/revisión **renderizada**, de modo que un evento de un botón antiguo no puede aceptar una revisión nueva todavía no vista. Guardando deshabilita ambos controles.
- `pages/access-admin-page.{ts,html}`: conversación/captura tipada, historial de acciones solo lectura, consultas ordinarias sin extensión, conservación del borrador y resultado exacto solo desde COMMITTED. Confirmación perdida usa STATUS y la misma aceptación; fallo o 409 de datos no muestra éxito. Rechazo después de commit usa el snapshot COMMITTED real y no anuncia cancelación. Se evita duplicar mensajes de resultado por operación/estado. Salir durante OPEN_VIEW no envía después el comando pendiente.

## Botones originales y encapsulación

Fuente de marcado **sin sustitución**: `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html`, Outline Buttons. Aceptar conserva `type="button" class="btn btn-outline-success"`; Rechazar conserva `type="button" class="btn btn-outline-primary"`. Solo texto, bindings de disabled y eventos cambian. No Danger.

`MarVirtualWeb/src/assets/template/company-registration-preclinic.scss` carga **el módulo original completo**, mediante Sass `meta.load-css`, dentro de `@scope (app-company-registration-summary, app-spec007-preclinic-reference)`. No clona bloques de botones ni reduce sus estados. El segundo tag existe únicamente como referencia del ejecutor UI; no aporta proveedores ni credenciales al producto. Angular carga esta dependencia como stylesheet dedicado. El SCSS del componente enlaza al host solo los tokens idénticos de `_variables.scss`, porque `:root` encapsulado no coincide con el host; incluye origen y SHA. No cambian tokens globales ni reglas del composer.

Una importación preliminar dentro del estilo del componente excedió 36.10 kB frente al límite 8 kB. La solución con alcance CSS conserva el módulo completo y **no amplía ningún presupuesto**. El CSS final contiene 173 reglas originales dentro del único scope esperado y ninguna regla de login/composer. Se compararon las declaraciones Bootstrap originales y Faro para `.btn`, `:focus-visible`, disabled, Outline Primary y Outline Success: todas existen y son idénticas. La diferencia de huella del archivo Bootstrap completo procede de otras partes; no se presume equivalencia sin esta comparación específica.

SHA original HTML Buttons: `0BE1C878C2F41DC2FDEA4F9A0911DFF75177ED92345BE04D37A83C740EC4E506`.
SHA original módulo botones: `2B85C4346B5E3350A1C4022D6863EA988BAD80260D069176EC19EFD9AE84E9E9`.

## Verificación realmente ejecutada

Desde `MarVirtualWeb/`:

```powershell
npm test -- --watch=false
npm run build -- --configuration production --output-path .angular/spec007-release-candidate
npm run build -- --configuration development --output-path .angular/spec007-development-candidate
node --check scripts/spec007-company-registration.mjs
```

**Pruebas:** 4 archivos, **56/56 PASS**, cero fallos. Conserva los 24 casos unitarios existentes del chat/SPEC006 y añade transporte por allowlist, captura/errores, resumen, revisiones antiguas, doble clic, aceptación/rechazo, pérdida de respuesta, recuperación COMMITTED, expiración, salida de página y fallo de autorización. No equivale a 56 casos de aceptación del SPEC: son pruebas técnicas del cliente.

**Builds:** Production, Development y `spec007-harness` terminaron con código 0 en su última versión. Production conserva Google y excluye los marcadores de proveedores sintéticos, fixtures/harness, contadores, `DevLoginSessionService`, `signInDev`, `login-user` y `login-password`. El ejecutor007 solo entra mediante fileReplacement `spec007-harness`; no forma parte de la entrada normal.

**Avisos reales:** inicial Production 545.76 kB frente a warning 500 kB; se conservan avisos previos de login 6.12 kB y página de accesos 5.54 kB. La fuente `@import` del módulo original es anidada bajo `@scope` y el compilador la ignora con aviso; la importación global Inter existente se conserva. No se presume Inter renderizada por comprobar la familia CSS. Los valores/foco, soporte efectivo de scope y fuente real requieren cotejo en IAB.

## Ejecutor UI aislado y candidata final r4

`MarVirtualWeb/src/test-harness/spec007/main.ts` es propio y sintético. No se modificaron las fuentes de harness006 ni su runner. Reutiliza la página real, inyecta respuestas controladas y expone contadores visibles en `#spec007-counters`. Su contador `writes` representa solo estado en memoria del ejecutor; nunca una compañía de base de datos.

Comando **desde la raíz del proyecto**, ya iniciado sin abrir navegador:

```powershell
node MarVirtualWeb/scripts/spec007-company-registration.mjs --serve --flow --port 4217 --evidence-dir handoffs/007-alta-compania-chat/evidence/DEV-ui/T014-flow-20261207-r4
```

- UI de captura: `http://127.0.0.1:4217/administracion-accesos?candidate=r4`.
- Resumen READY sintético: `http://127.0.0.1:4217/administracion-accesos?scenario=ready&candidate=r4`; pulsar «+» y Enviar prepara QA007/Compañía sintética.
- Original PreClinic: `http://127.0.0.1:4217/preclinic-original?candidate=r4`. Su `templateUrl` usa **el HTML original completo**, sin copia de marcado.
- Observador en iframe 1440×900 y 390×844: `http://127.0.0.1:4217/__spec007/runner`.
- Escenarios sintéticos adicionales: `scenario=save-error`, `scenario=lost-response`. Nunca se conectan al API real.

El servidor escucha solo `127.0.0.1`, sin proxy. Rechaza rutas `/api`, `/auth`, `/RAG-MarVirtual`; ningún GET/POST del ejecutor llega a Mantarraya. Solo `--flow` permite los orígenes públicos originales de fuentes para preparar el cotejo de Inter. CSP verificada por HTTP:

```text
default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'
```

`server.json`, `build-manifest.json`, hash por activo y fuentes están en `DEV-ui/T014-flow-20261207-r4/`. Principal JS de r4: `48885745038A6C6D80CE07308E1207A01D343E55BB1524E5AF594E5DF4B78326`. Servidor activo al entregar: PID 20344, sesión de comando del Developer 56577. Coordinator puede pedir a este Developer detenerlo al terminar; no debe matar otros procesos. Las versiones r1/r2/r3 se detuvieron con Ctrl+C y fueron reemplazadas por r4; sus evidencias se conservaron. Un primer comando ejecutado desde subcarpeta fue rechazado por la guarda de ruta antes de crear evidencia: el comando reproducible parte de la raíz.

El HTTP 200 del documento, build o comparación estática no es una ejecución de navegador. Coordinator informó que no pudo iniciar el cotejo por interrupción del control CUA/timeout de IAB. No hubo capturas ni resultados visuales de Tester de estas candidatas. No se usó otro navegador para evitar ese bloqueo.

**Manifiesto final:** `DEV-B004-frontend-manifest-final-20261207.json`, SHA-256 `3C73D0A8CA0469FEC5D9774D8173529A2E1BF38B5FF06A734918351F5FBB9FCE`. Conserva pruebas/builds, activos Release, exclusiones, equivalencia Bootstrap, scope y fuente exacta del harness.

## Alcance por tarea y handoff

| Tareas | Entrega técnica | Límite real |
|---|---|---|
| T015/T016 | Modelos, transporte y pruebas de error/captura completados en cliente | Falta recorrido con proveedor/candidata integrados |
| T017 | Componente y dependencia completa original local, plantilla original accesible | Falta cotejo visual/foco/fuente en ambos tamaños; no aceptación visual |
| T018/T019/T020/T021/T024 | Flujo y pruebas técnicas de cliente completados | Partes API/SQL, carreras reales y recorrido final siguen con proveedor/fixture |
| T011/T014 | Regresiones unitarias preservadas, harness007/contadores/runner preparado y build | Observación nativa de IAB y cotejo T002 no ejecutados por este Developer |
| T022/T026 | Preparación de estados en cliente y casos sintéticos de recuperación | Sin ejecución integrada/guardado real; no sustituye pruebas proveedor |
| T027 | Builds y suite frontend finales PASS | .NET/paquete/imagen/entorno los acredita su responsable; no se adjudican aquí |

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar esta entrega con el proveedor oficial | Coordinator | Código/UI listo local; no hay QA integral | Enlazar manifiesto, sincronizar candidata backend y conservar gates de datos/API |
| Cotejar originales y cliente en IAB | Tester | Harness r4 accesible; CUA fue interrumpido antes de observar | En el mismo navegador del chat, verificar dos tamaños, variantes, hover/foco/disabled y fuente Inter real; no usar Chrome personal |
| Ejecutar flujo integrado y fixture | Tester | Pendiente de proveedor/candidata/reset autorizados | Repetir casos funcionales con datos sintéticos y evidencias por capa; no heredar PASS de estas pruebas unitarias |
| Finalizar servidor UI de esta ejecución | Developer | PID 20344 de este runner propio, aún disponible para QA | Detenerlo con su sesión cuando Coordinator termine observación, verificar puerto cerrado y conservar evidencia |
