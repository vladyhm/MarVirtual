# Mapa de plantilla y referencias — SPEC 002

**Estado:** DRAFT · **Fecha:** 2026-11-28 · Zona: `America/Mexico_City`.  
Origen: inspección de archivos locales y capturas del PO; no es validación
de una aplicación implementada. Rutas relativas a la raíz del proyecto.

## Autoridad visual y recursos

- `references/login-aprobado-po.png`: captura de Login proporcionada por PO.
- `references/administracion-aprobada-po.png`: captura de Administración.
- `Imagenes/elfaro.png`: imagen existente del faro sobre fondo negro, sin haz
  exterior, inspeccionada visualmente; se conserva sin regenerar ni sustituir.
- Base HTML: `Plantilla/html/html/login-illustration.html` y
  `Plantilla/html/html/ai-assistant.html`.

Las capturas deciden composición y textos. El HTML demo sólo aporta piezas:
sus instrucciones, TODO, enlaces clínicos, datos, scripts y acciones no son
solicitudes del PO ni requisitos de Faro.

## Login: origen de cada pieza importante

| Elemento en captura | Componente/selector de origen | Archivo y ubicación inspeccionada | Adaptación Angular propuesta |
|---|---|---|---|
| Dos paneles, negro a la izquierda y acceso a la derecha | `.main-wrapper.auth-bg`, `.row`, `.col-lg-6`, `.login-backgrounds` | `Plantilla/html/html/login-illustration.html:42`, `:49`, `:55`; `assets/scss/pages/_login.scss:93` relativo al HTML | Plantilla de `features/auth`; composición y negro con recursos/tokens de la plantilla. No copiar el fondo gris de demo. |
| Faro y marca «MarVirtual» / «El Faro» | Contenedor visual izquierdo; tipografía/utilidades de plantilla | HTML anterior `:50`; recurso aprobado `Imagenes/elfaro.png` | Usar el recurso existente y texto, con posición/recorte como captura; excluir `log-illustration-img-01.png` y logos Preclinic. |
| «Centro de seguridad» e ícono de escudo | Utilidades flex/avatar; `ti ti-shield-lock` existente | Paquete `assets/plugins/tabler-icons/tabler-icons.min.css` y fuentes asociadas | Encabezado encima de tarjeta según captura; no nueva imagen de seguridad. |
| Tarjeta «Inicia sesión» | `.card.border-1`, `.card-body`, encabezado centrado | `login-illustration.html:63`, `:65` | Conservar jerarquía con textos del PO; no campos de correo/contraseña, recuperación ni registro de demo. |
| «Continuar con Google» y marca Google | `.btn.btn-outline-light.border.d-flex`, SVG Google | `login-illustration.html:117`; `assets/img/icons/google-logo.svg` | Un único botón accesible con texto e ícono existente. En L1 sólo navegación Angular. |
| Ayuda y pie | Párrafos/utilidades de texto del formulario/pie | `login-illustration.html:131`, `:140` | Sólo texto visible de captura; sin enlace de registro de demo. Microcopia dudosa: C-013. |

## Administración: origen de cada pieza importante

| Elemento en captura | Componente/selector de origen | Archivo y ubicación inspeccionada | Adaptación Angular propuesta |
|---|---|---|---|
| Barra superior oscura y perfil | `.navbar-header`, `.page-container.topbar-menu`, `.profile-dropdown` | `Plantilla/html/html/ai-assistant.html:50`, `:262–310`; `assets/scss/structure/_header.scss` | Shell Angular; avatar con recurso original `assets/img/users/user-01.jpg` (marcador gris de plantilla). Incluir sólo «Log Out» con `ti-logout`; omitir nombre y opciones de usuario demo. |
| Marca «El Faro», navegación lateral y sección «Administración de accesos» | `.sidebar`, `.sidebar-logo`, `.sidebar-inner`, `.sidebar-menu` | `ai-assistant.html:334`, `:337`, `:366`; `assets/scss/structure/_sidebar.scss` | Reutilizar shell y estados activos; limitar ítems a captura. `ti-building-lighthouse` está disponible en el paquete Tabler para la marca/icono visible. |
| «Asistente para acceso a los sistemas» | `.page-wrapper`, `.content`, encabezado `h1` | `ai-assistant.html:1260`, `:1266` | Título del PO, sin badge Beta de demo. |
| «Alta de usuarios» | Primera tarjeta `.card.shadow-sm.flex-fill`, `.card-body`, avatar e ícono `ti-message-chatbot` | `ai-assistant.html:1275` a `:1286` | Dos columnas según captura en escritorio; tarjeta estática, no enlace/modal. Subtítulo por confirmar, sin derivar flujo de contraseña. |
| «Alta de aplicación» | Segunda tarjeta equivalente, avatar e ícono `ti-bolt` | `ai-assistant.html:1288` a `:1299` | Segunda tarjeta estática; no alta ni catálogo CRUD. Excluir las otras dos métricas de demo. |
| Cabecera del asistente, nombre/estado y «Solo lectura · Sin cambios automáticos» | `.card-header`, avatar, badge | `ai-assistant.html:1378` a `:1390` | Conservar composición de captura; `ti-chart-bubble` y `ti-circle` autorizados por PO. Un rótulo de estado visual no acredita conectividad. |
| Mensajes grises/blancos del asistente y azules del usuario | `.ai-chat`, `.ai-msg`, `.bg-light`, `.bg-primary.text-white` | `ai-assistant.html:1392` a `:1438`; `assets/scss/pages/_appointment.scss:38` y `:41` | Contenido estático de referencia; no usar personas, roles o apps del diálogo como fixtures o hechos. |
| Advertencia visual en una respuesta | `.badge.badge-soft-warning`, `ti-alert-triangle` | `ai-assistant.html:1419` | Misma pieza visual; el texto ilustrativo no se convierte en validación de negocio. |
| Sugerencias y área para escribir | `.card-footer`, badges, `.input-group`, `.form-control`, `.btn` | `ai-assistant.html:1441` a `:1453` | Sólo apariencia de captura: `ti-paperclip`, `ti-microphone`, `ti-send` existen. Controles inertes, sin envío, archivos, voz o nuevas acciones. |
| Historial lateral y pie clínico de demo | `.ai-conversation`, footer | `ai-assistant.html:1332` y `:1466` | No incorporar: no están en la composición aprobada. |

## Estilos, fuentes e íconos

Prefijo de las rutas de esta sección: `Plantilla/html/html/`.

| Fuente | Uso permitido como base |
|---|---|
| `assets/css/bootstrap.min.css` | Cuadrícula, espaciados, flex, tarjeta, botón, formulario y adaptación a tamaños. |
| `assets/css/style.css` | Estilos de la plantilla, shell, login y chat. |
| `assets/scss/_variables.scss` | Tokens existentes: negro/blanco, primary, success, warning, cyan, colores de navegación y tipografía Inter. Sin nueva fuente o paleta por iniciativa del implementador. |
| `assets/scss/pages/_login.scss` | Composición base del login; adaptar dentro de Angular a captura, sin editar origen. |
| `assets/scss/pages/_appointment.scss` | `.ai-chat` con altura máxima y `.ai-msg` con ancho máximo del 70%; ajustes responsivos sólo en Angular. |
| `assets/scss/structure/_header.scss`, `_sidebar.scss` | Estructura del encabezado y menú. |
| `assets/plugins/tabler-icons/tabler-icons.min.css`, `fonts/` | Única familia de íconos necesaria para las piezas identificadas; no añadir otro paquete. |
| `assets/img/icons/google-logo.svg` | Marca Google existente para el botón de navegación visual. |

No copiar todas las dependencias de las páginas por aparecer en el HTML:
Fontawesome, Simplebar JS, ApexCharts, Flatpickr, `theme-script.js`,
`chart-data.js` y `script.js` no son requisitos del prototipo. La adaptación
usa Angular y CSS existentes; no ejecuta el comportamiento demo, enlaces
`javascript:void(0)`, `form action="index.html"` ni plugins clínicos.

## Brechas y alternativas

| ID | Hallazgo | Alternativa encontrada | Decisión |
|---|---|---|---|
| UI-001 | La ilustración demo no es el faro aprobado. | `Imagenes/elfaro.png` localizado. | Resuelto; usar arte aprobado. |
| UI-002 | HTML usa `ti-chart-bubble-filled` y `ti-circle-filled`; esas clases no están definidas en el CSS Tabler cargado, tampoco en su versión no minificada. | `ti-chart-bubble`, `ti-circle` del mismo paquete. | Autorizadas por PO en C-012. No inventar alias CSS ni importar otra biblioteca. |
| UI-003 | Microcopia de captura de baja resolución no transcribible con certeza. | Mantener referencia y textos principales confirmados. | C-013 pendiente; no sustituir por texto clínico ni redactar por cuenta propia. |
| UI-004 | Avatar/logout no aparecen en la captura, pero el PO autorizó expresamente incluirlos en B-006. | `.profile-dropdown`, avatar `user-01.jpg`, `ti-logout`, `ai-assistant.html:262–308`. | Resuelto: conservar recurso/ícono de plantilla; mostrar sólo «Log Out» y navegar localmente a `/login`. Sin datos demo ni sesión real. |
| UI-005 | Diferencias de distribución/color entre demo y captura. | Utilidades/tokens existentes, adaptados en Angular. | Captura manda en composición; si falta un estilo/recurso equivalente, registrar la brecha y consultar antes de sustituir o crear. |

## Catálogo de texto

Textos principales confirmados: «MarVirtual», «El Faro», «Centro de
seguridad», «Inicia sesión», «Continuar con Google», «Administración de
accesos», «Asistente para acceso a los sistemas», «Alta de usuarios»,
«Alta de aplicación», «Solo lectura · Sin cambios automáticos».

Conservar el resto de texto legible de las capturas como presentación.
C-013 incluye ayuda de login, subtítulos, microcopia/placeholder y etiquetas
de sugerencias que no se lean inequívocamente. El término «password» de la
tarjeta no define credenciales Faro. Referencias a dispositivos o TURNNO en
diálogo/sugerencias no agregan funcionalidades ni datos autorizados.
