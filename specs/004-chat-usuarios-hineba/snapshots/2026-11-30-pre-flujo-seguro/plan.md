# Plan — SPEC 004 Chat MarVirtualAI: usuarios y accesos

**Estado:** DRAFT · pendiente de aclaraciones técnicas, aprobación PO de SPEC/Plan/Tasks y puertas L3.  
**Nivel:** L3 (autorización y exposición de datos de usuarios/accesos, API compartida, SQL y proveedor IA).  
**Fecha/zona:** 2026-11-30 · `America/Mexico_City`.  
**SPEC:** [spec.md](spec.md).

## Resumen

Habilitar el asistente ya presente en `MarVirtualWeb` para consultar por lenguaje natural usuarios, estado, roles y pantallas de todas las aplicaciones que administra Faro, comenzando por HINEBA. Mantarraya será la única frontera de autenticación/autorización y acceso a datos. Foundry se limitará a orquestar la consulta de una herramienta read-only; el SP hace la lectura acotada, la API verifica autorización, transforma los contratos y Angular presenta conversación/historial de hasta tres hilos por administrador.

No se implementa hasta verificar código activo de Mac, mapeo de paquete, catálogo y SP/relaciones reales de DEV, regla de administrador, política de historial y configuración Foundry con el PO.

## Contexto técnico verificado localmente

| Área | Evidencia local | Estado/límite |
|---|---|---|
| Angular Faro | `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` y `.ts`; ruta `/administracion-accesos`. | Existe una tarjeta visual del asistente y composer sin integración funcional. Verificar HEAD/local antes de desarrollo. |
| Plantilla Angular de asistente | `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html`, `.ts`, `.scss`. | Existe layout conversacional; TS vacío, SCSS vacío. No ofrece servicio chat ni backend. HTML contiene conversaciones/estadísticas ficticias clínicas. |
| Contratos Mantarraya | API local en `D:/Proyectos/API_dev`. | Fuente de desarrollo oficial, pero no se ha comparado con la API activa de Mac. Ningún endpoint conversacional confirmado. |
| IA existente | Servicio local `Mantarraya.Auth.Api/Services/VisionService.cs`, options de `AzureOpenAI`. | Uso para visión; no prueba que haya Foundry Agents/function calling ni flujo chat reutilizable. No trasladar configuración ni asumir compatibilidad. |
| SP existentes | `security.Auth_GetUserWithRoles` para un usuario y `security.Auth_GetUserScreens` para pantallas de un usuario. | No sustituyen el listado multiusuario por aplicación; revisar definición efectiva y permisos en fuente activa/DEV. No exponen su resultado sensible al modelo sin diseño. |
| SQL de catálogo HINEBA | `HinebaCatalogController`/`HinebaCatalogRepository` y `[INVENTORY].[Catalog_Search]`. | Catálogo de inventario, no contrato de usuarios/accesos; contiene SQL inline no reutilizable para este caso. |
| Foundry | No se halló implementación conversacional Foundry con function calling en API local examinada. | Configuración y arquitectura proveedor concreta pendientes de sesión con PO. |
| Identidad/admin | SPEC 003 implementó acceso Faro; su cierre conserva QA parcial/bloqueada. | Verificar efectividad de membresía/rol en código activo y el contrato aplicado a ruta/operaciones. La UI no autoriza la herramienta. |

Los hallazgos completos y comandos/rutas están en [research.md](research.md). No se consultaron secretos, tokens ni credenciales.

## Mapa visual de Plantilla Angular

La captura entregada del historial y los componentes de `ai-assistant.component.html` orientan estructura y estilo. La pantalla Faro conserva su composición y textos aprobados; no se reemplaza por una página demo completa.

| Elemento de Faro | Fuente plantilla / componente | Tratamiento de datos y límites |
|---|---|---|
| Tarjeta/área `Asistente MarVirtualAI` en administración | `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html`, cabecera `.card-header`, cuerpo `.card-body.ai-chat`, pie `.card-footer`. | Adaptar a Angular en el feature actual. Mantener la estructura visible aprobada de Faro. |
| Encabezado/avatar de asistente | Mismo HTML, avatar y `ti-chart-bubble-filled`; punto `ti-circle-filled`. | Reutilizar icono/tipografía/medidas/paleta de plantilla. Nada de nombres/estado “Online” de demo que no reflejen realidad. |
| Lista lateral e input Search | Mismo HTML, columna `.ai-conversation`, `card-header`, input con `ti-search`; captura aportada. | Renderizar hasta las tres conversaciones persistidas del administrador. No usar seis filas demo ni texto clínico. Funcionalidad de búsqueda aún por confirmar. |
| Mensajes | Burbujas en `.ai-chat`, `ai-msg`; avatar de asistente y alineación de usuario. | Renderizar contenido recibido; separar respuesta estructurada fiable de resumen generado según contrato por definir. Escapar texto/HTML generado. |
| Composer y enviar | `card-footer`, `.input-group`, input y botón plantilla `btn btn-primary` con `ti-send`. | Sólo enviar texto al servicio de feature. No importar paperclip/microphone porque carga de archivos/audio está fuera de alcance. Deshabilitar mientras envía. |
| Historial sample, métricas, recomendaciones clínicas | Mismo archivo contiene seis chats, cuatro tarjetas de métricas, sugerencias y diálogos clínicos. | No copiar como información o regla. Las etiquetas estáticas sólo se conservarán si corresponden a la captura Faro aprobada. |
| Estilos | `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.scss` está vacío; estilos del template están en recursos globales. | Reutilizar tokens/clases suministradas por plantilla y estilos ya integrados en `MarVirtualWeb`; no inventar tamaños, iconos ni colores. No copiar la plantilla original ni cargar funciones JS de demo. |

### Destino Angular y distribución objetivo

Corresponde a la estructura existente, sin reorganización:

```text
MarVirtualWeb/src/app/
├── core/                         # sesión/interceptor existentes, verificar
├── features/access-admin/
│   ├── pages/access-admin-page.html|ts|scss    # compone pantalla
│   ├── components/assistant-chat/              # sólo si componente se reutiliza
│   ├── models/                                  # request/response/conversación
│   ├── services/                                # HttpClient y estado funcional
│   └── access-admin.routes.ts                   # ruta existente `/administracion-accesos`
└── shared/                       # sólo pieza realmente compartida
```

Los nombres de archivos nuevos son propuesta estructural, no contrato previo. Reutilizar `access-admin-page` como coordinador; componente de presentación recibe datos/emite eventos; service de feature llama Mantarraya por proxy `/api`; signals para estado local y RxJS/HttpClient para petición y persistencia donde convenga. No generar carpetas vacías. No agregar paquetes sin autorización. La base URL y proxy siguen la configuración ya existente.

## Arquitectura por capas y contratos

1. **Angular:** página orquesta sesión/estado, muestra mensajes y hasta tres conversaciones del administrador; componente de chat muestra/emitir eventos; service usa `HttpClient`. Guards son sólo UX. El servidor aplica el acceso existente en cada operación.
2. **Controller Mantarraya:** endpoint/contrato JSON por definir tras revisar rutas activas. Extrae identidad/rol del administrador sólo de sesión interna y aplica el acceso existente al chat en cada petición; no introduce permiso nuevo por aplicación. El cliente no puede suplantar al usuario.
3. **Servicio de aplicación/orquestación:** mantiene política del sistema, llama Foundry con el contexto mínimo, acepta sólo tool call declarada. No reenvía token interno/Google ni permite que modelo decida permisos.
4. **Tool/repository:** valida la aplicación solicitada en tool call contra el catálogo permitido y sólo entonces llama SP parametrizado de lectura mediante Repository. Sin SQL directo, sin acceso arbitrario por el modelo.
5. **SP:** aplica filtro de membresía por aplicación, incluye todos los estados y devuelve sólo campos aprobados de usuario, estado, roles y pantallas. Esquema/joins y nombre del SP quedan sin definir hasta inspección efectiva.
6. **SQL DEV:** esquema existente. Este plan no autoriza migración. Si el historial exige tabla nueva, se agrega migración separada con retención/aislamiento, su reversión y aprobación antes de aplicar.
7. **Foundry:** destino pendiente de configuración conjunta PO. Una invocación de herramienta devuelve al modelo resultados mínimos de esa solicitud; el modelo no puede ejecutar operaciones de escritura.

## Contrato provisional y reglas

Ver [contracts/chat-query.md](contracts/chat-query.md). Ruta, método/DTO, conversación-ID, campos, errores, límites y versionado son **TBD**. No inventar endpoint ni publicar hasta contrastar APIs activas. Solicitud usa body JSON, no parámetros sensibles en URL. El operador se toma de la sesión. Tool conceptual PO: `consultarUsuariosYAccesos(applicationCode)`; códigos permitidos deben provenir del catálogo confirmado y autorizarse server-side.

## Modelo de datos provisional

Ver [data-model.md](data-model.md). Fuente de negocio conceptual señalada por PO: `Users`, `ApplicationUsers`, `UserRoles`, `Roles`, `RoleScreens`, `Screens`. No se conoce aún el esquema efectivo ni las cardinalidades. Historial conceptual: conversación perteneciente a administrador y mensajes; no se propone aún tabla/columna ni almacenamiento en browser. Todo campo personal y retención queda sujeto a minimización y decisión del PO.

## Mapa de flujo, estado y contratos

| Pantalla/ruta | Cliente/UI | Contrato/API | SP / datos | Estado |
|---|---|---|---|---|
| `/administracion-accesos` – Asistente MarVirtualAI | `access-admin-page.html/.ts`; adaptar estructura de `ai-assistant.component.html`; composable de chat. | Chat y conversaciones: **no encontrado/TBD** en Mantarraya activa ni contrato confirmado. | No aplica a render. | Ruta y base visual existen; función visual existente no hace chat. |
| Enviar pregunta sobre HINEBA | Servicio Angular de `access-admin` (archivo nuevo TBD). | Endpoint, request/response, status/errores: TBD; no inventar rutas. Mantarraya usa identidad/rol del administrador desde sesión interna vía proxy `/api`. | Tool `consultarUsuariosYAccesos(applicationCode)` confirmada como concepto; endpoint/SP no encontrados. Validar `applicationCode` recibido del tool call antes del SP. | Requiere mapear rol existente y cerrar contrato técnico. |
| Resolver consulta de usuarios/accesos | No accesible desde Angular/Foundry salvo respuesta API. | API unificada en `D:/Proyectos/API_dev`, fuente activa Mac primero por `Traer`. | `Auth_GetUserWithRoles`/`Auth_GetUserScreens` consultan a usuario individual; no cubren bulk. Se debe verificar si existe SP reutilizable; por ahora no encontrado. | Brecha; requiere diseño SP nuevo si inventario confirma ausencia. |
| Recuperar últimas 3 conversaciones | Lista lateral patrón `ai-conversation` + búsqueda de plantilla. | API/historial: no encontrado/TBD. | Persistencia no identificada; no se propone tabla hasta resolver decisión. | Tres por administrador confirmado; mostrar hasta tres existentes en orden reciente o vacío. Ubicación/campos pendientes. Búsqueda funcional pendiente. |
| Foundry | Sólo via orquestador del servidor. | Servicio conversacional y herramientas: no encontrado. | No accede a DB. | Sesión de configuración con PO pendiente; recurso/deployment desconocidos. |

## Riesgos y mitigaciones

| Riesgo | Mitigación/puerta |
|---|---|
| Ruta Admin UI se confunde con autorización | Confirmar regla/claim/rol en API activa y validar cada operación desde Controller, también por llamada directa. |
| Aplicación elegida por prompt/modelo | Validar código desde catálogo en servidor; separar consultas por aplicación; jamás aceptar identificador sin autorización. |
| Prompt injection pide otro sistema/secretos/escritura | Tool set fijo y read-only, scope y autorización fuera del modelo; instrucción de sistema no es control de seguridad; pruebas de ataque y de API directa. |
| Datos fuera de membresía o filtraciones a Foundry | SP aplica scope antes de respuesta a modelo, proyecta columnas aprobadas; configurar endpoint/región/retención con PO; no mandar session token. |
| Respuesta alucinada/incompleta | Respuesta tipada de herramienta; mostrar resultados estructurados; redactar texto derivado sólo del tool result y probar correspondencia. |
| Paquete API no coincide con Mac | `Traer`, comparar, conservar cambios locales, validar mapeo Docker de proyecto/Utilerias/AlphaInventory antes de cambio/paquete. |
| Chat histórico exfiltrado/compartido | Aislamiento por UserId en cada consulta, últimas tres por operador, retención/caducidad no aprobadas bloquean implementación. |

## Secuencia de integración API (obligatoria)

Antes del primer cambio en API: ejecutar `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Traer` a carpeta separada; seguir `LEEME-CODEX.md`; comparar con `D:\Proyectos\API_dev`, preservar cambios locales; verificar rama/HEAD o registrar `NO_DISPONIBLE`; mapear proyecto principal, `Utilerias` y `Hineba.AlphaInventory` a paquete Docker sin afirmar homologación prematura.

Desarrollo en `D:\Proyectos\API_dev`; tests del cambio y regresiones HINEBA/Faro; SHA-256/commit. Preparar candidato con `Preparar`. El despliegue por `Enviar` sólo tras aprobación de bloque/alcance y con el mismo paquete, conservando imagen previa y verificando Swagger/rollback. No tocar SQL/.env.dev/Azure dentro del pipeline; los scripts SP se entregan y aplican como tarea aparte sólo con autorización. QA Tester desde `http://localhost:4200` con proxy `/api` → `http://127.0.0.1:15009`, contra versión de Mac registrada; Swagger o build no cierran integración.

## Puertas y estado de preparación

| Puerta | Estado | Evidencia necesaria |
|---|---|---|
| Decisiones funcionales materiales | PARCIAL | Resueltos rol/identidad del administrador de sesión (sin permiso extra por app), todos los estados/campos mínimos y 3 conversaciones por administrador (si existen). Pendientes persistencia/caducidad, Foundry, campos de identificación/volumen y funcionalidad de búsqueda. |
| Dependencia Foundry→Tool→SP→API→Angular | BLOQUEADA | Recurso/configuración Foundry, contrato del tool, SP y autorización deben tener dueño y DTOs verificables. |
| Inventario activo | PENDIENTE | API activa de Mac traída y comparada; metadata y SP comprobados contra SQL DEV por Development. |
| Mapa visual de plantilla | PREPARADO | Se han mapeado recursos disponibles; ejecutar comparación visual al implementar, sin copias demo ni recursos inventados. |
| READY_FOR_DEV | NO | Espera aclaraciones técnicas, análisis limpio, aprobación PO del SDD y condiciones de API/DEV. |

