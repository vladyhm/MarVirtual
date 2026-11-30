# Plan — SPEC 002 MarVirtual Faro

**Estado del paquete:** CERRADO POR EXCEPCIÓN PO · **Aprobación funcional:** DRAFT · **Revisión:** 2 · **Nivel actual:** L1.  
**Fecha:** 2026-11-28 · Zona: `America/Mexico_City`.  
**Aprobación de implementación:** B-006 L1 autorizada por PO-002-APP-006;
avatar/logout visual ampliado por PO-002-APP-007. El documento permanece DRAFT
por C-013 y por las verificaciones aún parciales; no se amplía a autenticación.

> El PO ordenó cerrar el alcance visual por excepción el 2026-11-29. Se mantienen las limitaciones del DEV_REPORT; no significa que el plan funcional L3 esté aprobado.

## Resultado y destino

Entregar, después de aprobar este plan, un prototipo Angular de Login y
Administración de accesos basado en las capturas y en la plantilla.
**Todo el frontend quedará en `MarVirtualWeb/`**, confirmado nuevamente
por el PO en este chat. Ningún código de Faro se implementa en `Plantilla/`.

Este paso sólo modifica documentación. Se conserva el paquete histórico
`specs/001-plataforma-control-accesos/`, identificado por PO como SPEC 002,
y su selector vigente. No crear otra SPEC 001 ni duplicar el paquete.

## Alcance confirmado y evolución

| Ahora: diseño L1 | Después: alcance funcional L3, aún sin autorizar |
|---|---|
| Login visual y botón que navega a Administración. | Identidad Google validada por servidor y sesión Faro. |
| Navegación y dos tarjetas estáticas. | Altas, usuarios, membresías, roles, pantallas y aplicaciones. |
| Asistente estático de sólo lectura visual. | RAG-MarVirtual de sólo lectura y datos limitados por operador. |
| URL directa abre la maqueta sin datos/servicios. | URL/HTTP directo sujeto a autenticación y autorización de servidor. |

No se necesita una cuenta real ni habilitar un administrador para revisar el
prototipo. Los dominios/cuentas, el bootstrap y la política de sesión se
mantienen como preguntas futuras; el diseño no las resuelve por simulación.

## Estructura objetivo de Angular

Al revisar esta actualización `MarVirtualWeb/` no contiene archivos Angular;
no existe una estructura equivalente que justifique reorganizar. La estructura
de abajo es el destino acordado para el proyecto futuro, no carpetas presentes
ni una orden para generarlo en esta fase documental. Crear cada carpeta sólo
cuando contenga su primer archivo aprobado.

```text
MarVirtualWeb/
├── angular.json
├── package.json
└── src/
    ├── styles.scss
    ├── assets/
    │   ├── template/                 # Solo recursos utilizados de la plantilla
    │   └── branding/                 # Recursos aprobados de Faro
    └── app/
        ├── app.config.ts
        ├── app.routes.ts
        ├── core/
        │   ├── auth/                 # Sesión y cierre de sesión
        │   ├── config/               # Configuración por entorno
        │   ├── guards/               # Protección de rutas
        │   └── interceptors/          # Comportamiento HTTP transversal
        ├── layout/
        │   ├── auth-layout/
        │   └── admin-layout/
        ├── features/
        │   ├── login/
        │   │   ├── pages/
        │   │   └── login.routes.ts
        │   └── access-admin/
        │       ├── pages/
        │       ├── components/
        │       ├── models/
        │       ├── services/
        │       └── access-admin.routes.ts
        └── shared/
            ├── components/
            ├── directives/
            └── pipes/
```

Los archivos y carpetas son condicionales a una necesidad real; no crear
carpetas vacías. Components standalone, TypeScript estricto y archivos
separados `.ts`, `.html`, `.scss`. `/login` es pública. En una entrega
funcional aprobada, `/administracion-accesos` tiene guard y carga diferida
mediante las rutas de feature. En el prototipo visual L1 la ruta permanece
pública como maqueta: activar guard/auth real contradiría el alcance aprobado.

Responsabilidades para la fase funcional: páginas coordinan el flujo;
presentational components reciben datos y emiten eventos, sin llamadas API;
servicios por feature usan `HttpClient`; modelos tipan formularios, solicitudes
y respuestas. `shared/` recibe exclusivamente elementos reutilizados entre
features. Centralizar base URL de Mantarraya por entorno y seguir consumiendo
su API en DEV; nunca abrir SQL desde Angular. Preferir signals para estado
local, RxJS para flujos asíncronos e Reactive Forms tipados para formularios
expresamente aprobados; enviar IDs en lugar de etiquetas. Estados de carga,
vacío, error y guardado cuando aplique. Sin datos simulados presentados como
reales ni nuevas librerías sin aprobación.

La estructura se entrega gradualmente: este L1 no requiere auth/core/HTTP,
guard/interceptor ni modelos de formularios. No generar placeholders para
preparar la futura arquitectura.

Rutas objetivo: `/login` y `/administracion-accesos`. El botón visible en L1
usa navegación Angular a la segunda; la carga por URL directa muestra la misma
maqueta sin datos. La entrega futura protege esa ruta con guard y lazy loading,
pero esa protección visual nunca sustituye autorización Mantarraya. No hay
guards ficticios, sesión, token, persistencia ni integración Google en L1.

La versión Angular y configuración de proyecto se definirán al preparar
Development con evidencia de herramientas disponibles; no se hereda la versión
de HINEBA por suponer equivalencia. No se agrega una biblioteca visual.

## Composición visual y mapa de origen

El mapa completo, con archivos, líneas inspeccionadas, clases, estilos,
íconos y excepciones aprobadas está en
`references/ui-template-map.md`. Capturas preservadas:

- Login: `references/login-aprobado-po.png`.
- Administración: `references/administracion-aprobada-po.png`.
- Arte aprobado existente: `Imagenes/elfaro.png`.

Login deriva de `Plantilla/html/html/login-illustration.html`: cuadrícula
de dos columnas, tarjeta y botón social Google. Se retiran de la adaptación
los campos de contraseña, formulario demo, registro y proveedores adicionales.
Se mantiene la composición negra con el faro aprobado; no se usa la imagen
de demostración.

Administración deriva de `Plantilla/html/html/ai-assistant.html`: shell,
navegación, primeras dos tarjetas y ventana de chat. Se mantienen los textos
confirmados del PO y «Solo lectura · Sin cambios automáticos». No incorporar
estadísticas, historial lateral, menús médicos, datos ni herramientas demo.

Los mensajes de captura son contenido de presentación, nunca fixtures, datos
autorizados ni reglas de acceso. Las tarjetas son inertes. El área de mensajes,
sugerencias, adjuntos, micrófono y enviar se conserva visualmente sin ejecutar
acciones o recolectar información.

## Reutilización de estilos y adaptación

- Usar cuadrícula, espaciados, tipografía, tokens y piezas existentes de
  Bootstrap/plantilla, con adaptación de composición dentro de Angular.
- El faro permanece como archivo existente; cualquier copia futura será del
  mismo recurso, sin generación, edición o sustitución.
- Emplear sólo íconos identificados en el mapa; variantes `ti-chart-bubble`
  y `ti-circle` autorizadas expresamente. Las clases filled de demo carecen
  de definición en el CSS disponible.
- No ejecutar `script.js`, `theme-script.js`, plugins de gráficos/calendario,
  rutinas clínicas ni enlaces/formularios de demo.
- Mantener la plantilla original intacta. Si una pieza/estilo/recurso no
  existe, registrar la brecha, alternativa de plantilla y consultar al PO
  antes de sustituir o crear.
- No añadir controles o imágenes ausentes de la captura excepto el avatar y
  «Log Out» expresamente solicitados por el PO. La navegación local va a
  `/login`; el logout de sesión real permanece en la fase funcional.

Propuesta responsiva basada en la plantilla: escritorio de dos paneles;
a menos de 992 px, Login prioriza el área de acceso a ancho completo como
el HTML fuente; a menos de 576 px, tarjetas apiladas. Administración adapta
su navegación sin nuevos íconos/controles ajenos a la plantilla/captura.
Validar al menos 1440×900 y 390×844; estas medidas son ventanas de revisión,
no cambios al contenido ni una garantía de coincidencia pixel a pixel.

Accesibilidad: estructura de títulos, nombre del botón Google, activación por
teclado, foco visible, etiquetas/alternativa del arte según su función y
legibilidad. Los controles de conversación estática no deben ejecutar acciones
al usar teclado o puntero. No insertar avisos técnicos adicionales en la UI.

## Arquitectura funcional futura conservada

```text
MarVirtualWeb/ (Angular)
    → HTTP de la API Mantarraya existente en DEV
    → Controller → Repository → SP → tablas SQL Server
```

Se reutiliza el proyecto existente `API/Mantarraya.Auth.Api/`; no se propone
una API paralela. La mención histórica de «API propia en API/» se precisa como
uso de esta API existente para Faro. No hay conectividad SQL desde Angular.

Constitution 1.1.0 incorpora el texto exacto solicitado:
las reglas de negocio sobre datos se centralizan en SP, conservando
restricciones de integridad; API se ocupa de identidad/sesión, formato,
autorización por operación y traducción HTTP. Angular sólo presenta y ayuda
con formato. La revisión documental no adapta aún los controladores ni SP.

## Mapa por pantalla, ruta, componente, contrato y SP

Este mapa separa la maqueta aprobada del diseño funcional pendiente. Las rutas
de la API y los SP se documentan sólo como existentes en la copia local; su
presencia no acredita permiso ni despliegue en DEV.

| Pantalla / ruta | Componente HTML de plantilla | Prototipo aprobado | Función futura: HTTP existente / hueco | SP identificado / hueco |
|---|---|---|---|---|
| Login, `/login` pública | `login-illustration.html`: panel `login-backgrounds`, tarjeta, botón Google y SVG; arte `Imagenes/elfaro.png`. | Botón navega a maqueta admin. Sin login, Google, sesión o formulario. | `POST api/Auth/login` admite username/password/app, no Google. No se encontró contrato GIS, identidad Google ligada a Users ni autorización Faro. | `Auth_GetApplicationIdByCode`, `Auth_GetUserWithRoles`, `Auth_GetUserPasswordData`, `Auth_SaveRefreshToken` existen en scripts/repositorio para login actual. No hay SP de identidad Google o autorización Faro identificado. |
| Administración, `/administracion-accesos` | `ai-assistant.html`: shell, sidebar, `page-wrapper`, primeras dos tarjetas, header y mensajes chat. | Maqueta directa sin guard; tarjetas y chat estáticos. | Guard/menu restauran visualmente permisos después de sesión; fuente candidata `GET api/Auth/my-screens` sólo trae pantallas del sujeto/app del JWT. No es contrato de administración sobre terceros. Lecturas/CRUD Faro no identificados. Mantarraya debe autorizar cada request y rechazar URL/API directo. | `Auth_GetUserScreens` existe para pantallas del sujeto, no autoriza CRUD. SP de búsqueda/listado/CUD de usuarios/aplicaciones/membresías/roles/permisos no identificados. |
| Tarjeta «Alta de usuarios» | Primera `.card.shadow-sm.flex-fill` en `ai-assistant.html`. | Sólo referencia visual; sin `form`/CTA funcional ni password. | Fuera de alcance confirmado. Futuro: no se identificó endpoint general de alta/admin. `POST api/Auth/register` es autorregistro condicionado a `Auth:ApplicationId`, contraseña/confirmación TPRefacciones; no es alta Faro aprobada. | `User_Create` y `User_AssignRole` existen, pero no se constató transacción conjunta y no bastan para autorización Faro; fuera de uso. |
| Tarjeta «Alta de aplicación» | Segunda tarjeta equivalente de `ai-assistant.html`. | Sólo referencia visual; sin CRUD ni mutación. | No se identificó contrato general para crear/editar aplicaciones. | `Applications` tiene DDL; no se identificó SP CRUD de aplicación. Fuera de alcance. |
| Asistente | `ai-assistant.html`: `ai-chat`, `ai-msg`, sugerencias y `card-footer`. | Conversación estática; controls no operativos. | Fuera de alcance. RAG-MarVirtual y un contrato Faro limitado a datos/acciones de lectura del operador no se encontraron; no se asume RAG incluido. | No se identificó SP o contrato de consulta de permisos del operador para el asistente. Los RAG existentes tienen alcances ajenos. |
| Avatar y logout visual | Plantilla `ai-assistant.html`: `.profile-dropdown`, `user-01.jpg` y `ti-logout`. | Avatar y menú con un único «Log Out»; navega localmente a `/login`, sin sesión real. | Logout funcional sigue diferido: `POST api/Auth/logout` revoca refresh según código leído; política de JWT restante, limpieza de sesión, vencimiento y futura sesión Google pendientes. No inferir revocación del JWT al salir. | `Auth_GetRefreshToken`, `Auth_RevokeRefreshToken` existen para refresh por aplicación. No hay invalidación inmediata de JWT verificada. |

Mapa fuente detallado: `references/ui-template-map.md`. Inventario local de
firmas/archivos y limitaciones: `contracts/dev-inventory.md`.

## Contratos DEV reutilizables y brechas

Inventario con método/ruta, DTO, archivo y SP reales:
`contracts/dev-inventory.md`. Se encontraron login por contraseña,
refresh, logout y `my-screens`, más registro y operaciones específicas de
estado comercial. Son **candidatos**, no compatibilidad DEV probada.

Antes de funcionalidad real deben resolverse, entre otros:

1. Login Google y vínculo de identidad a cuenta previamente autorizada,
   sin autorregistro, dentro de la API existente.
2. Permisos del operador Faro por operación y aplicación objetivo, separados
   de roles administrados; bootstrap y cuentas/dominio autorizados.
3. Contratos generales de lectura/CRUD y SP que hoy no se localizaron.
4. Efecto real de logout y cambios de acceso sobre JWT/refresh/sesiones.
5. Discrepancias DDL/comentarios, permisos SQL y destino DEV efectivo.
6. Contrato RAG-MarVirtual filtrado por operador, sólo lectura y sin herramientas
   de escritura. No reutilizar RAG de pedidos/carritos como asistente Faro.

No se inventan nombres de endpoints, tablas, SP, registro Faro, roles o
relaciones faltantes. Cualquier ampliación técnica se especificará y aprobará
con sus destinos/operaciones antes de ejecutarse. El prototipo no requiere
cerrar estas brechas porque no consume servicios.

## Bloques, dependencias y decisiones

El único bloque implementable propuesto para esta entrega es **B-006**:
portal visual navegable completo. Incluye ambas pantallas y su verificación;
no depende de un backend ni de bloques L3 inconclusos.

Los IDs anteriores B-001 a B-005 y B-007 se conservan como backlog funcional
diferido. No se marcan entregados por apariencia ni se ejecutan en L1.
El detalle de tareas y puertas está en `tasks.md`.

Dependencias actuales: recursos identificados y C-013. B-006 y el avatar/logout
visual están aprobados; no hay ciclos entre bloques activos. La microcopia
pendiente impide afirmar fidelidad completa o declarar CA-002 resuelto.

## Verificación prevista

`tests/test-plan.md` define autoverificación Development por CA-001 a CA-008:
build Angular, revisión visual en escritorio/móvil, navegación por teclado,
URL directa y ausencia de solicitudes/autenticación/persistencia real.
No se requieren pruebas unitarias que sólo repliquen markup.

Salida futura aplicable: `DEV_VERIFIED` con evidencia real y `DEV_REPORT.md`.
No usar Tester, `READY_FOR_QA`, `QA_PASSED` ni `TEST_REPORT.md` en L1.
CF-001 a CF-009 se conservan para QA independiente de la futura fase L3;
no se ejecutan ni se califican PASS a partir de una maqueta.

## Riesgos y controles

| Riesgo | Control documental / de salida |
|---|---|
| Confundir el botón visual con Google funcional. | Alcance expreso y comprobación de sólo navegación; no almacenar credenciales ni tokens. |
| Convertir diálogo/microcopia en reglas de negocio o datos semilla. | Contenido sólo de referencia; C-013 sin inventar texto. |
| Agregar dependencias o conducta demo al adaptar HTML. | Mapa de fuentes, recursos mínimos y exclusión de scripts demo. |
| Dar por terminada seguridad futura con L1. | Backlog L3 y criterios CF separados; nueva revisión/aprobación antes de conectar servicios. |
| Sobrescribir decisiones/historial. | Snapshot v001 y registro de decisiones de esta revisión; no modificar dictámenes ajenos. |

## Preparación y siguiente paso

Clasificación L1 justificada en `spec.md`; no se ejecutó producto.
Se actualizan Spec → Clarify → Plan → Tasks y plan de autoverificación como
borradores. Analyze documental ejecutado con pendientes registrados; aprobación de SPEC/Plan/Tasks sigue pendiente.
Se espera al PO; no se entrega el bloque a Development en este paso.
