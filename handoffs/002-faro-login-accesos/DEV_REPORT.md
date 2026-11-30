# Reporte Development — SPEC 002 / B-006

- **SPEC / Tasks / ejecución:** SPEC 002, B-006, T001–T007; implementación visual en curso, sin QA.
- **Nivel:** L1 (diseño navegable, no autenticación funcional).
- **Autor, fecha y zona:** Development, 2026-11-28T21:40:00-06:00, `America/Mexico_City`.
- **Autorización, alcance, destino y límites:** PO-002-APP-006; prototipo visual en `MarVirtualWeb/`. Sin OAuth, API, SQL, sesión real, formularios CRUD, asistente RAG, producción, commit o push.
- **HMS:** `handoffs/002-faro-login-accesos/CURRENT_TASK.md`; autorización recuperable en `AUTHORIZATIONS.md`.
- **Archivos modificados:** aplicación Angular y recursos listados en `CURRENT_TASK.md`. Los originales bajo `Plantilla/` e `Imagenes/` se consultaron sin editar.
- **Telemetría verificable:** `NO_DISPONIBLE`.

## Verificaciones

| Verificación | Resultado | Evidencia y productor |
|---|---|---|
| Build Angular | PASS con `npm run build -- --output-path=dist\verification` después del ajuste (bundle inicial 436.43 KB; dos ejecuciones consecutivas exitosas, sin aviso de presupuesto ni error de copia). | Development; build Angular CLI 22.3.0. Incluye ambas rutas diferidas y sus recursos. Una ejecución intermedia durante la edición sí terminó con EPERM; no afecta las dos ejecuciones exitosas posteriores. |
| Unit tests | NA | No se agregaron ni ejecutaron pruebas unitarias; no eran parte de B-006. |
| Integration tests | NA | B-006 no integra servicios ni contratos. |
| SQL contract | NA | API y SQL están excluidos. |
| Smoke test / inspección visual | PARCIAL | La app cargó en `http://localhost:4200/login`; inspección visual desktop confirma composición 50/50, textos, tarjeta y faro alargado hasta el borde inferior; no se observó scrollbar en esa captura. No se inspeccionó viewport móvil ni se tomó métrica DOM del scroll. |
| Fixture / rollback | NA | No hay datos ni mutaciones. |

## Tareas y criterios

- **T001 — PASS (estructura/configuración):** Angular 22.3, componentes standalone, TypeScript 6 estricto, rutas y carga diferida; no se reorganizó una estructura preexistente.
- **T002 — PASS (recursos):** faro, logo Google, Bootstrap y fuente Tabler se copiaron a `src/assets/`. SHA-256 coincide para faro, logo Google, Bootstrap y fuente. `tabler-icons.css` es un subconjunto local de los siete íconos usados, tomado del CSS de plantilla; el original se conservó.
- **T003 — PARCIAL / CA-001–CA-003:** markup y estilos de Login implementados; el botón navega mediante `RouterLink` a `/administracion-accesos`. La inspección desktop confirmó el encuadre de pantalla completa y la marca/Faro alargado; no se ejecutó el clic. Se omitieron las frases secundarias ilegibles.
- **T004 — PARCIAL / CA-004–CA-005:** navegación, tarjetas inertes y asistente estático con leyenda de sólo lectura; no hay formulario, envío, API ni datos. El diálogo usa formas decorativas sin texto para no inventar C-013. Sin verificación visual en navegador.
- **CA-006 — PASS:** sólo se referencian recursos identificados en el mapa y se usan variantes autorizadas `ti-chart-bubble` / `ti-circle`; hash confirma copias de recursos aprobados. No se modificaron fuentes originales.
- **CA-007 — PARCIAL:** revisión de fuentes encuentra rutas y componentes, pero no servicios HTTP, OAuth, almacenamiento ni SQL. La ausencia de llamadas se validó estáticamente; no se inspeccionó tráfico de red ni carga directa en navegador.
- **T006 / CA-008 — PARCIAL:** se eliminó la causa identificada del scroll en el CSS: filas con mínimos `440px` y `430px` que sumaban más que viewports móviles bajos. El layout ahora fija el alto a `100svh`, divide móvil en `52svh/48svh`, y ancla la imagen abajo con proporción `500/640` y un límite de `65svh` (desktop). La captura desktop muestra el faro extendido hacia el borde inferior y no muestra scrollbar; falta inspección móvil para declarar el comportamiento responsive como PASS.
- **T007 — PARCIAL:** build completo y smoke visual desktop. No se declara `DEV_VERIFIED` por falta de inspección responsive y activación del botón.

## Defectos, bloqueos y límites

- Microcopia C-013 sigue pendiente; se conservó texto principal legible sin añadir copy no aprobado.
- `npm run build` con el destino predeterminado y una salida nueva `dist/marvirtual-web` reportan `EPERM` durante la creación de `browser/assets`; el build al destino `dist/verification` sí completa. No se alteró el destino estándar para ocultar el problema.
- Una ejecución del build durante la edición emitió bundle, pero terminó con `EPERM` al copiar assets; dos ejecuciones posteriores en `dist\verification` terminaron PASS, sin advertencia de presupuesto. La captura desktop es evidencia visual, no una medición de scroll en móvil.
- La activación del botón y la inspección del viewport móvil siguen pendientes.
- No se ejecutaron flujos de cuenta autorizada/denegada, URL directa protegida, sesión, cierre, aislamiento entre aplicaciones o asistente read-only funcional: son alcance L3 diferido y no existen servicios conectados en este bloque.
- Git / rama / HEAD: `NO_DISPONIBLE`; la raíz del workspace no contiene `.git`.

- **Estado propuesto:** `PARTIAL` (L1 sin `DEV_VERIFIED`); build PASS y login desktop inspeccionado. Para completar autoverificación falta revisar viewport móvil, la vista de administración y navegación en navegador.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Revisar vista móvil, vista de administración y activar por teclado/clic el botón; verificar URL directa, red y almacenamiento según criterios B-006. | Coordinator / Development según asignación | Navegador accesible; el login desktop ya se inspeccionó. | Ninguna decisión nueva de alcance; C-013 permanece pendiente para texto final. |
| Implementación funcional de login, permisos, CRUD y RAG. | Coordinator / Product Owner | Fuera de B-006; requiere SPEC L3 aprobada. | Aprobación futura de alcance, contratos y criterios. |

Este reporte no es QA ni declara `DEV_VERIFIED`. El cierre posterior por excepción del PO queda asentado al final de este reporte y en `AUTHORIZATIONS.md`.

## Adenda Development — menú inicialmente contraído

- **Ejecución:** B-006 / ajuste visual solicitado por el PO, 2026-11-29T08:51:24-06:00 · `America/Mexico_City`.
- **Cambio:** `AccessAdminPage.sidebarCollapsed` inicia en `true`; no se alteró la lógica de hover/clic ni se añadieron recursos o dependencias.
- **Build:** PASS, `npm run build -- --output-path=dist/menu-inicial-contraido-20261129`. Permanecen advertencias de presupuesto SCSS: Login 4.19 kB (límite 4.00 kB) y Administración 7.42 kB (límite 4.00 kB).
- **Smoke visual:** PASS en `http://localhost:4200/administracion-accesos`: al cargar, el sidebar aparece contraído, muestra el logo compacto y el ícono de navegación, y no presenta las etiquetas «Administración» ni «Accesos a sistemas». Evidencia visual inspeccionada en navegador; no se verificaron hover/clic ni viewport móvil en esta ejecución.
- **Estado:** este ajuste inicial queda verificado. No cambia el estado global PARTIAL de B-006, no equivale a QA independiente, `DEV_VERIFIED` ni cierre de SPEC. Siguen vigentes los pendientes registrados arriba, incluido C-013 y la inspección responsive.

## Adenda Development — autoverificación restante B-006

- **Ejecución:** DEV-002-B006-004, 2026-11-29T09:01:20-06:00 · `America/Mexico_City`.
- **Cambio incluido antes del retest:** el sidebar inicia contraído. Se corrigieron recursos que no coincidían con las fuentes aprobadas: Google desde `Plantilla/html/html/assets/img/icons/google-logo.svg`, faro desde `Imagenes/elfaro.png`; el escudo usa el `ti-shield-lock` del mapa de plantilla y se eliminó el SVG ad hoc. La marca quedó escrita «El Faro».

| Comprobación | Resultado | Evidencia / límite |
|---|---|---|
| AV-001 — Login visual desktop | PASS | Inspección de navegador: composición de dos paneles, faro aprobado, «MarVirtual / El Faro», «Centro de seguridad» y tarjeta/botón presentes. Retest visual después de corregir recursos y capitalización. |
| AV-002 — Copy y campos | PARCIAL | «El Faro» y textos principales confirmados presentes; no hay campos de contraseña, autorregistro ni proveedores extra. C-013 continúa pendiente para ayuda/subtítulos no transcribibles. |
| AV-003 — CTA Google | PARCIAL | Clic navega a `/administracion-accesos`, sin OAuth. El intento de activación por Tab/Enter no produjo navegación y el foco no quedó observable en el control; teclado queda sin verificar, no se declara FAIL funcional. |
| AV-004 — tarjetas | PASS | «Alta de usuarios» y «Alta de aplicación» son informativas en este alcance; ambas se inspeccionaron/clicaron y no abren formulario/modal ni cambian ruta. El código las presenta como `<article>` sin acciones ni creación de datos. |
| AV-005 — asistente | PASS | Conversación es decorativa, área del composer `aria-hidden` y botón de envío deshabilitado. Red filtrada Fetch/XHR: 0/20 solicitudes; no hay API/RAG en el código del bloque. |
| AV-006 — fuentes de UI | PASS | SHA-256 coincide para Google, faro, avatar, fuente Tabler y logos 1/2 contra sus fuentes aprobadas. Escudo cambia a la clase Tabler `ti-shield-lock` definida en el mapa. No se editaron los HTML originales de la plantilla. |
| AV-007 — llamadas/almacenamiento/rutas | PASS para el alcance L1 | Red Fetch/XHR: 0/20 solicitudes en el recorrido observado; búsqueda estática no encuentra `HttpClient`, `fetch`, `XMLHttpRequest`, `localStorage`, `sessionStorage`, OAuth ni Auth en `src/app`. URL directa admin y navegación local cargan la maqueta, como permite L1. En el navegador se observó una clave externa `hineba.auth.refresh.v1`; no pertenece al código de Faro, no se leyó ni modificó su valor y queda fuera del alcance del prototipo. |
| AV-008 — responsive/foco | PARCIAL | Antes del cambio final de recursos, Login y Administración midieron `390/390` de ancho y `844/844` de alto en viewport 390×844, sin scroll horizontal/vertical; ambas rutas midieron `1440/1440` y `900/900` en desktop. No pude repetir la emulación móvil tras copiar recursos; CSS no cambió. Foco/teclado sigue sin evidencia verificable. |
| AV-009 — build Angular | PASS con advertencias | `npm run build -- --output-path=dist/spec-verification-recheck-20261129` completó en destino nuevo. Login SCSS 4.19 kB y Administración 7.42 kB exceden el presupuesto de 4.00 kB. Una repetición sobre carpeta de salida ya existente emitió EPERM al copiar assets; el build de destino nuevo pasó. No existen archivos `*.spec.ts`; el plan indica que no se requieren suites que repitan markup/clases. |
| AV-010 — perfil/salida | PARCIAL | Clic avatar muestra sólo «Log Out»; clic navega a `/login`. No es cierre de sesión real. Teclado y ausencia de dato de sesión quedan cubiertos por los límites de AV-003/AV-007. |

- **Límites de alcance:** no se ejecutan pruebas de cuenta Google permitida/denegada, autenticación, sesión vencida, protección de URL/API, aislamiento entre aplicaciones, CRUD ni RAG; son flujos funcionales L3 excluidos de B-006.
- **Dictamen:** B-006 continúa `PARTIAL`; no propongo `DEV_VERIFIED` ni cierre por C-013, AV-007, teclado y responsive final parcial. L1 usa autoverificación Development; no se emite `TEST_REPORT` ni dictamen independiente Tester. Sin commit/push.

## Aclaración del PO — token observado fuera del prototipo

- **Fecha:** 2026-11-29 · `America/Mexico_City`.
- La búsqueda del código de `MarVirtualWeb/src/app` no encuentra la clave `hineba.auth.refresh.v1` ni usos de `localStorage` o `sessionStorage`. El prototipo de SPEC 002 es sólo visual y no valida accesos.
- La clave se observó en el almacenamiento del navegador para el origen local; su valor no se leyó ni se modificó y no se puede atribuir a Faro. No se borra desde el navegador porque puede pertenecer a otra aplicación/sesión. No es dependencia ni bloqueo de este bloque.
- AV-007 queda PASS únicamente para el alcance L1 indicado; no constituye prueba de autenticación, sesión, almacenamiento limpio ni seguridad funcional.
- El PO instruyó cierre del SPEC por excepción. Se conserva el dictamen Development `PARTIAL`; no se convierte en `DEV_VERIFIED`, `QA_PASSED` ni `PASS` general.

## Adenda Development — avatar y salida visual

- **Ejecución:** B-006 / T008, 2026-11-28 · `America/Mexico_City`.
- **Autorización:** PO-002-APP-007; sólo `MarVirtualWeb/`. Recurso fuente
  `Plantilla/html/html/assets/img/users/user-01.jpg` copiado sin cambios a
  `src/assets/template/users/user-01.jpg`; SHA-256 coincide.
- **Implementación:** avatar y menú perfil en Administración con el único
  elemento «Log Out» e icono `ti-logout` de `ai-assistant.html`. El elemento
  navega con `RouterLink` a `/login`; no se conectó logout de sesión.
- **Build final:** PASS, `npm run build -- --output-path=dist/verification-profile-final`.
  Se generaron bundles y recurso avatar. Permanecen warnings de presupuesto
  SCSS en Login y Administración; la salida limpia evitó el error EPERM visto
  en el destino `dist/verification` anterior.
- **Smoke de navegador:** PASS para abrir el avatar, mostrar el menú sin
  recorte horizontal, cerrarlo al hacer clic fuera y activar «Log Out»; la URL
  observada terminó en `http://localhost:4200/login`. Development observó el componente sin
  llamadas HTTP; no se inspeccionó la pestaña de red/almacenamiento.
- **Resultado:** T008 y navegación local PASS; AV-010 PARTIAL porque no se
  inspeccionó tráfico de red/almacenamiento. El estado general de B-006 sigue
  PARTIAL y sin `DEV_VERIFIED` por pendientes anteriores de responsive y C-013.
