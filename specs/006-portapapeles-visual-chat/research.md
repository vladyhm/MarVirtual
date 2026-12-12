# Research — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Método:** lectura de código/documentos, consulta read-only de Figma y capturas PO. No se ejecutó producto, tests, build, SQL, túnel ni despliegue.

## R-001 — Conservar el chat y limitar la temporalidad

**Decisión:** sólo las seis selecciones viven en memoria del componente de la página. Historial, borrador, mensajes y contexto conservan su comportamiento vigente, por Q-001.

**Razón:** la primera solicitud decía conversación nueva y limpieza de mensajes; el PO corrigió expresamente esa parte. Implementar un modo efímero de API o borrar historial contradiría su respuesta.

**Alternativas descartadas:** modo de conversación efímero, desactivar historial, eliminar filas antiguas, persistir selecciones junto con mensajes o en `sessionStorage`.

## R-002 — Extensión aditiva de resultado estructurado

**Hechos de fuente:**

- `MarVirtualWeb/src/app/features/access-admin/models/access-admin-chat.models.ts`: `RagChatPresentation.items` y `RagPresentationGroup.items` son strings, sin tipo/ID seleccionable.
- `../API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/RagChatContracts.cs`: DTO equivalente; `RagExplorerRow` ya tiene `LeftIdentity`, `RightIdentity`, `AppName`.
- `../API_dev/Mantarraya.Auth.Api/Data/RagMarVirtualRepository.cs`: usa `IncludePresentation=true` y guarda/recupera `PresentationJson` en el flujo existente.
- `../API_dev/DataBase/RAG-MarVirtual/008_SPEC005_UserContactDetails.sql`: proyecta identidades de seis entidades; `USER_DEVICE` usa internamente `dr.Id`, con intercambio en sentido inverso. Se leyó el archivo; no se consultó DEV.
- `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualPresentation.cs`: agrupa por identidad antes de convertir a strings. Es el lugar para generar referencias, no Angular ni Foundry.

**Decisión:** añadir versión y contenido estructurado opcionales a la presentación, conservando los campos de texto actuales. Cada fragmento seleccionable lleva tipo explícito, ID opaco no autoritativo, etiqueta y texto para insertar. Contrato en `contracts/clipboard-chat.md`.

**Razón:** permite selección en listas, grupos y encabezados sin parsear texto ni alterar request, autorizaciones, joins o SP.

**Alternativas descartadas:** regex sobre respuestas, buscar IDs por nombre, inferir entidad por título de grupo, enviar IDs de las cajas como filtros y sustituir las listas string de manera incompatible.

## R-003 — Identidad pública segura y homónimos

**Decisión:** para cada identidad interna distinta en una respuesta, emitir un UUID opaco de resultado. Reutilizarlo dentro de esa respuesta para la misma entidad/ámbito. Su persistencia como metadata del mensaje permite reabrirlo; no es la selección del usuario, una PK ni una autorización. No exige identidad global entre respuestas.

**Razón:** los IDs internos ya están en la proyección. Un ID público aleatorio evita exponer enteros de dispositivos o codificar reversiblemente una PK. No requiere secretos ni objetos SQL nuevos.

`DisplayLabel` distingue algunos usuarios por UserName, pero no distingue de forma general todos los roles/pantallas/dispositivos homónimos. Development debe generar una etiqueta y texto de inserción seguros desde las identidades/atributos ya autorizados. Para dispositivos, una distinción ordinal visible dentro del resultado es válida si no hay otro atributo público suficiente; no publicar ID de instalación, PK o token. Nombres iguales de distintos ámbitos mantienen referencias distintas.

**Alternativas descartadas:** PK visible/base64 de PK, hashes de enteros presentados como protección, IDs del modelo y guardar un mapa de selecciones en SQL.

## R-004 — Renderizado y edición

La página actual aplana la presentación con `assistantText()` y la muestra en un párrafo. El composer es un `input` de texto con `maxlength=2000`, `ngModel` y envío por submit.

**Decisión:** renderizar fragmentos tipados en la burbuja existente; sólo los fragmentos con referencia válida son acciones. La entidad se selecciona en la caja sin tocar borrador. El botón de caja sólo inserta texto en la posición guardada del campo; nunca invoca `sendMessage` ni usa submit. Preservar rangos sin reemplazar caracteres y rechazar una inserción demasiado larga sin truncación.

**Razón:** preserva texto, contenido y el control explícito del usuario. No hace falta una biblioteca de editor ni Clipboard API del navegador.

## R-005 — Componente aprobado y correspondencia de plantilla

El PO entregó las dos imágenes preservadas en `references/` y volvió a enlazar Figma 1:40. Figma `25:1096` identifica la pieza inicial **Badge / Flat / Small / Cyan**, token `System Color/Cyan #06AED4`, texto blanco, Inter 12 px/500/18 px, padding 2×8 px y radio `Border md` 6 px. La captura PO indica altura de instancia 20 px. Son antecedentes; Q-003 posterior fija los valores nativos de plantilla que prevalecen para esta pieza.

**Búsqueda local:** `Plantilla/angular/` y `Plantilla/html/html/`, fuentes SCSS/CSS/HTML. Los ejemplos Badge existen en `features/pages/ui-interface/base-ui/badges/`; `_badge.scss` usa 0.75em/peso bold y padding 0.25rem×0.45rem. Ambos `_variables.scss` definen Cyan `#00D3C7`, no `#06AED4`. El literal `#06aed4b3` encontrado en `_login.scss` es un borde con alpha, no la variante solicitada. No se acredita un equivalente exacto.

**Decisión vigente posterior:** el PO ordenó «usa lo que esta en la plantilla».
Q-003 resuelve GAP-VIS-001: usar `badge bg-secondary`, ejemplo plano nativo en
`badges.component.html`, token Secondary/Cyan `#00D3C7`, y reglas originales de
`_badge.scss`/variables. Es la excepción expresa limitada a esta pieza; no se
alega equivalencia con la instancia Figma ni se fuerza #06AED4/altura 20 px.
No usar Primary ni modificar tokens globales. Detalle en `visual-map.md`.

## R-006 — QA independiente en navegador real

La suite de SPEC 005 usa TestBed/jsdom y existe un bootstrap sintético `MarVirtualWeb/src/test-harness/spec005/main.ts` y servidor local. La mera existencia de esos archivos no demuestra su ejecución ni cubre el portapapeles.

**Decisión:** configuración/build de pruebas separados para SPEC 006, componente y rutas Angular reales, navegador Chromium instalado con perfil temporal nuevo, mocks sólo del harness, fixtures reiniciables y captura de solicitudes. El runner usa capacidades del navegador/CDP y herramientas ya existentes; no incorporar Playwright, Puppeteer u otro paquete sin autorización adicional. Comandos contractuales en `quickstart.md`; aún no existen ni se ejecutaron scripts SPEC 006.

**Fuentes:** los estilos actuales importan familias desde Google Fonts. Para que la prueba aislada no dependa de Google, T002 debe disponer localmente de los archivos originales aprobados Inter, Instrument Sans y Wix Madefor Display y cargarlos sólo en el harness, conservando identidad tipográfica. No se hallaron esos archivos locales en las carpetas de fuentes revisadas; **GAP-FONT-001**. Sin ellos no hay comparación visual PASS; no usar una fuente sustituta ni declarar éxito por fallback.

**Alternativas descartadas:** usar Chrome del PO, mocks en login de producto, declarar TestBed equivalente a navegador y simular un acuse Tester.

## Baseline y límites

Git de MarVirtualPlatform fue comprobado: `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, con modificaciones/borrados previos. No se limpiaron. El estado de API_dev reportado por SPEC 005 no sustituye una futura revalidación propia de Development. La SPEC 005 sigue con QA/preflight pendientes; se heredarán como límites, no como PASS de SPEC 006.

No hay hooks/presets/overrides instalados en `.specify/` en la inspección. Se
usaron las plantillas locales activas. En la elaboración inicial no se ejecutaron
scripts de Spec-Kit; el ciclo SDD-006-002 sí ejecuta sus auxiliares documentales
en el orden solicitado, sin ejecutar producto.

**Revisión Phase 0 del paso 2 — 2026-12-02 · America/Mexico_City:** se reutiliza
la investigación de fuente; no surgieron desconocidos ni elecciones tecnológicas
nuevas. Se normalizó la precedencia de Q-003 para no leer los valores iniciales
de Figma como obligación simultánea del Badge nativo.
