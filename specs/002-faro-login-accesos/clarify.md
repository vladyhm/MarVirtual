# Clarify — SPEC 002 MarVirtual Faro

**Estado del paquete:** CERRADO POR EXCEPCIÓN PO · **Aprobación funcional:** DRAFT · **Nivel actual:** L1 (diseño navegable).  
**Fecha:** 2026-11-28 · Zona: `America/Mexico_City`.  
Paquete histórico: `specs/001-plataforma-control-accesos/`.

> Cierre documental por orden expresa del PO, 2026-11-29. Las respuestas confirmadas y preguntas pendientes se preservan; el cierre no resuelve decisiones de autenticación ni convierte los resultados parciales en PASS.

## Respuestas confirmadas en este chat

| ID | Pregunta / precisión | Respuesta del PO | Resultado |
|---|---|---|---|
| C-001 | ¿Cómo ingresa hoy el operador al prototipo? | «por ahora solo es el diseño al dar clic en el boton debera mandar a la pantalla de administracion». | RESUELTA para L1: navegación local, sin Google real, sesión ni autorización. Identidad funcional diferida a C-001-F. |
| C-002 | ¿Las tarjetas abren formularios? | «Ambas sólo visuales en el primer bloque». | RESUELTA para L1: sin altas ni formularios; contraseña inicial no definida. |
| C-011 | ¿El asistente/RAG consulta datos reales en esta SPEC? | «Interfaz visual; RAG en una fase posterior». | RESUELTA para L1: diálogo estático, sin conexión o herramientas. Se conserva la intención de RAG-MarVirtual. |
| C-012 | Clases filled usadas por la demo sin definición CSS: ¿usar variantes del mismo paquete? | «Usar las variantes disponibles de la plantilla». | RESUELTA: `ti-chart-bubble` y `ti-circle`, sin recursos nuevos. |
| C-013 | Transcripción de subtítulos/ayuda que no se leen con certeza. | El PO respondió «correcto» a conservar textos principales y dejar pendientes las frases ilegibles; no proporcionó transcripción. | PENDIENTE: confirmar texto literal antes de aprobar fidelidad completa. No interpretar «correcto» como nuevas frases. |
| C-014 | ¿Dónde aparece logout en el prototipo? | «de una vez mete este icono de la plantilla y el LogOut que nos regrese a la pantalla de LOGIN». | RESUELTA para B-006: reutilizar avatar y `ti-logout` de `ai-assistant.html`; «Log Out» navega a `/login`. Sin sesión real, revocación ni logout Google/API. |

El arte solicitado está disponible en `Imagenes/elfaro.png`; no se requiere
crear, sustituir o solicitar otro faro.

## Pregunta que afecta el cierre del diseño

**C-013:** confirmar el texto de ayuda bajo «Inicia sesión», los subtítulos
de «Alta de usuarios» y «Alta de aplicación» y la microcopia/placeholder o
etiquetas secundarias que no se lean con certeza. Las capturas se preservan
en `references/`. El texto principal confirmado se enumera en
`references/ui-template-map.md`; no completar palabras dudosas por inferencia.

Distribución móvil propuesta: a menos de 992 px, formulario a ancho completo
siguiendo `login-illustration.html`; tarjetas apiladas a menos de 576 px
siguiendo la cuadrícula de la plantilla. Pendiente de aprobación del plan;
no se considera una nueva decisión de negocio.

## Preguntas materiales diferidas a funcionalidad L3

Se conservan las preguntas del borrador anterior con sus IDs. No bloquean
la definición del prototipo sin servicios; sí bloquean sus bloques funcionales.
Las recomendaciones son propuestas y no respuestas del PO.

| ID | Decisión pendiente | Propuesta / consecuencia |
|---|---|---|
| C-001-F | ¿Qué cuentas Google (dominio, lista o ambos), qué vínculo con cuenta existente y qué registro/permisos identifican Faro? ¿Quién habilita al primer administrador? | Vincular identidad verificada a cuenta previamente autorizada, sin autorregistro ni autoasignación. No asumir un código/rol Faro inexistente ni confiar sólo en el correo enviado desde Angular. |
| C-002-F | ¿Crear cuentas nuevas o asignar existentes? ¿Flujo de activación/credenciales por aplicación y campos permitidos? | Revisar cada flujo real. `POST api/Auth/register` exige contraseña y tiene comportamiento TPRefacciones; no adoptarlo como alta Faro ni diseñar contraseña inicial desde la tarjeta. |
| C-003 | ¿Qué efecto tienen bloqueo, deshabilitación, expiración y logout sobre JWT/refresh y sesiones ya abiertas? | Definir revocación y latencia permitida. Logout encontrado revoca refresh; no acredita invalidación inmediata del JWT. |
| C-004 | ¿El operador administra todas las aplicaciones o un conjunto explícito? ¿Hay niveles de operación? | Separar autorización Faro y aplicación objetivo; rol de app no concede ingreso/administración Faro. |
| C-005 | ¿Alta/edición/activación de aplicaciones será funcional y quién puede hacerla? | Mantener código/contrato estable; hoy tarjeta sólo visual. No se localizaron CRUD generales reutilizables. |
| C-006 | ¿Qué campos de cuenta y políticas de duplicados, eliminación y bloqueo se permiten? | Catálogo allowlist por contrato; existencia, estado e integridad en SP. |
| C-007 | ¿Cuándo surten efecto cambios de roles/pantallas en sesiones existentes? | Definir reconsulta y verificación efectiva de autorización en servidor; menú no es control de seguridad. |
| C-008 | ¿Quién registra pantallas: portal, despliegue o ambos? | Definir fuente y operación idempotente por aplicación; conservar `1`/`SearchPage` sin fusión automática. |
| C-009 | ¿Qué operaciones de TURNNO se incorporarán después? | Mantener dispositivos/biometría fuera hasta SPEC y autorización propias. |
| C-010 | ¿Se usará GeneralCompanies para un caso distinto de autorización individual? | No inferir vínculo usuario-empresa; DDL no localizado en la copia inspeccionada. |
| C-011-F | ¿Qué fuentes, datos, contratos y aplicaciones podrá consultar RAG-MarVirtual? | Sólo lectura y filtro obligatorio por operador antes de recuperar datos. Sin reutilizar RAG de carritos/pedidos ni comandos de escritura. |
| C-015 | ¿Qué ampliaciones concretas de la API/SP existentes se autorizarán para Google y administración central? | Inventario en `contracts/dev-inventory.md`; no proponer endpoints, tablas o SP como si ya existieran. |

La instrucción de centralizar negocio en SP fue explícita y queda incorporada
a Constitution; no es una pregunta de aprobación adicional. No habilita
modificaciones técnicas en esta revisión.

## Matriz de decisiones del alcance actual

| ID | Bloque | Escenario | Regla confirmada / propuesta | Criterio | Estado |
|---|---|---|---|---|---|
| DF-001 | B-006 | Clic Google | Navegar entre maquetas; no autenticar. | CA-003, CA-007 | RESUELTA |
| DF-002 | B-006 | Tarjetas | Sólo visuales, sin formularios/altas. | CA-004 | RESUELTA |
| DF-003 | B-006 | Asistente | Estático; RAG posterior. | CA-005 | RESUELTA |
| DF-004 | B-006 | Recursos | Faro localizado e íconos alternativos de plantilla aprobados. | CA-001, CA-006 | RESUELTA |
| DF-005 | B-006 | Microcopia ilegible | Falta texto literal C-013. | CA-002 | PENDIENTE |
| DF-006 | B-006 | Vista móvil | Reutilizar quiebres de plantilla descritos en Plan. | CA-008 | PENDIENTE |
| DF-007 | B-001 a B-005/B-007 | Negocio/persistencia/permisos | Funcionalidad diferida, sin implementación en L1. | CF-001 a CF-009 | NO_APLICA |
| DF-008 | B-006 | Avatar y logout visual | Usar avatar y `ti-logout` de plantilla; «Log Out» navega a `/login`, no revoca una sesión inexistente. | CA-009 | RESUELTA |

## Dependencias de autenticación y autorización funcional futura

`POST api/Auth/my-screens` no; el contrato observado es `GET api/Auth/my-screens`, obtiene pantallas del sujeto y aplicación contenidos en su JWT, y no representa permisos para administrar usuarios. Al restaurar sesión, un cliente funcional deberá cargar únicamente las pantallas permitidas al operador Faro, reconstruir el menú después de renovación, borrar estado local en logout/expiración y denegar URL directa. La API Mantarraya deberá autorizar además cada operación y devolver denegación en solicitudes directas, independientemente de guard/menu.

La presencia de `POST api/Auth/login`, `refresh`, `logout` y `my-screens` en código local no resuelve la identidad Google ni concede privilegios Faro. `UserRoles` para una app no acredita autoridad sobre otra. No se identifica hoy contrato para buscar/cambiar accesos de terceros; referencia completa: `contracts/dev-inventory.md`.

## Siguiente paso

Clarify consolidado para el alcance confirmado. C-013 permanece sin transcripción literal. El PO aprobó B-006 L1 mediante PO-002-APP-006 y autorizó el avatar/logout visual mediante PO-002-APP-007. Esto no aprueba login Google ni logout de sesión real. El análisis documental permanece en los archivos de revisión; la fidelidad completa y el cierre continúan pendientes de C-013 y verificaciones.
