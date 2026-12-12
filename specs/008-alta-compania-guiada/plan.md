# Implementation Plan: Alta de compañía guiada en Faro

**Branch**: `008-alta-compania-guiada` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)  
**Estado:** Aprobado para desarrollo por el PO el 2026-12-08. **Nivel:** L3.

## Summary

Guiar el alta de Compañía dentro del chat Faro en dos pasos (Nombre, Código), proteger las respuestas contra la búsqueda normal, conservar los historiales de tres chats y reutilizar el Timeline, Alerts with Border y botones originales PreClinic. El commit/confirmación, permiso vigente, validación final, idempotencia y catálogo permanecen como en SPEC007.

## Technical Context

**Lenguaje/versión:** Angular/TypeScript del `MarVirtualWeb` vigente; API C# de Mantarraya solo si el diseño existente no ofrece captura separada sin invocar búsqueda.  
**Dependencias primarias:** Angular standalone, Signals/Forms/HttpClient y CSS Bootstrap/PreClinic ya integrados.  
**Persistencia:** catálogo y contrato operativo de SPEC007; sin nuevo catálogo ni asignaciones.  
**Pruebas:** unitarias Angular, contrato/API DEV y QA independiente desde Angular.  
**Plataforma:** Faro Web, escritorio/móvil, API DEV Mantarraya y SQL DEV solo por API/SP.  
**Alcance:** únicamente la captura y presentación de alta de Compañía.  
**Rendimiento:** cada paso debe mostrar respuesta sin enviar al agente de consultas; medir tiempos durante QA sin introducir SLO no aprobado.  
**Límites:** no cambiar Google/login, autorización, permisos, operación de guardado, búsqueda de roles, consultas existentes, SPEC006, altas de otras entidades, edición/baja, aplicaciones o accesos; no producción ni commit/push. El borrador técnico existente puede persistir; no se escribe compañía o vínculo hasta Guardar.

## Constitution Check

- **L3:** se conserva porque afecta la ruta que termina escribiendo datos corporativos, aunque el guardado siga igual; requiere preparación, smoke, QA independiente y evidencia por capa.
- **Alcance:** misma API de Mantarraya; no API paralela ni SQL desde Angular.
- **Fidelidad visual:** los ejemplos originales y su equivalente Angular están localizados en spec.md. El verde del círculo completado no existe como estado original; la solicitud explícita del PO autoriza extender únicamente el estado. Registrar su token Success y conservar la geometría de `.border-circle`.
  - **Cambios API condicionales:** T002 confirma que `/api/RAG-MarVirtual/chat` desvía el alta antes de búsqueda/Foundry, pero persiste cada respuesta como turno del historial mediante `Chat_SaveConversationTurn`. Por tanto, esa rama no satisface la captura sin historial. PO-008-003 autoriza una acción aditiva del SP solo en DEV: T016 puede añadir `BEGIN_CAPTURE` para iniciar/actualizar estado operativo sin guardar turnos, usando tablas existentes. Antes del cambio, T015 cumplió el preflight raíz: referencia activa aparte, cotejo de fuente, mapeo y build base. T011/T012 entregan regresiones y paquete/manifiesto de la candidata. La restricción original de no alterar `/confirm` queda reemplazada únicamente por PO-008-033 para diferir la comprobación de duplicados a Guardar; no se cambian otras reglas del contrato de confirmación. El cambio se limita a DEV y al manejo de duplicados en captura/confirmación. El `RECONCILE_HISTORY` que agrega la confirmación de éxito existente se conserva; SC-005 exige mantener intactos los mensajes previos y permite esa única confirmación tras `COMMITTED`.
- **Autorización:** el flujo verifica el mismo permiso del CHAT según SPEC007. Sin cambios de rol/policy.
- **Vigencia:** ningún trabajo técnico o escritura se realiza antes de aprobación explícita de SPEC, Plan y Tasks.

## Diseño propuesto

1. Capturar el comando de alta antes del submit normal del chat. Abrir el flujo de alta sobre la conversación seleccionada sin añadir una consulta al historial. El «+» llama a la misma acción de apertura.
  2. Mientras `companyRegistration` esté activo, el handler del formulario enruta su valor solo al paso activo; no llama `sendMessage`, query resolver, catálogo ni Foundry. T002 verificó que la rama especial actual evita búsqueda pero añade turnos al historial. La integración debe esperar T015/T016 y usar una acción tipada que conserve permiso/estado servidor sin mutar los tres historiales; `confirm`/guardado no cambia.
3. Por decisión PO-008-007, presentar temporalmente el panel de alta y seguimiento en el área izquierda del contenido, reemplazando únicamente la lista de historiales de chat sin mutarla: título «Capturando compañías», Cancelar alineado al extremo derecho del título, Timeline Nombre→Código, valores, resumen y Guardar. Por PO-008-010, la franja superior y todas las entidades permanecen visibles, sin cambios. Por PO-008-008, pregunta y respuesta permanecen como mensajes en la conversación del chat; el panel de seguimiento no duplica mensajes. El composer enruta la respuesta exclusivamente al paso activo. Por PO-008-009, conservar visible la línea vertical original y círculos blancos pendientes que se vuelven verdes al aceptar cada dato, sin alterar su geometría. Por PO-008-011, mantener la alerta única en el encabezado del chat y alternar Info azul→Success verde→Info azul; no duplicarla en el panel izquierdo. Mantener en memoria la selección y el snapshot de los tres chats; al salir restaurar exactamente.
4. Usar el markup equivalente del componente `Plantilla/angular/.../timeline.component.html`: contenedor `.d-flex.align-items-center`; indicador con `.border-start.ps-4.py-4.border-circle.position-relative`; contenido/valor a su derecha. Extender el estado de completado solo mediante clase de estado y token `--bs-success`, sin nueva forma/ícono/layout. El preflight visual verificará si el selector original se comporta como se espera en Faro; el verde explícito se acepta como estado del flujo.
5. Alerta en el encabezado del panel mediante estructura original de Alerts with Border. Info en modo normal y Success mientras alta está abierta. No se permite cerrar manualmente ni ocultar la alerta; su estado deriva de la máquina de flujo.
6. Cancelar y Guardar exitoso finalizan el estado de captura, restauran interfaz/historias y alerta Info. Error de save deja activo el borrador y alerta verde. `confirm` existente sigue autoridad para éxito.

## Contrato y almacenamiento

  - Reusar identificadores, acceso actual y acción de confirmar/rechazar de SPEC007. PO-008-033 autoriza el ajuste limitado de validación de duplicados: no consultar unicidad durante `/capture`; validar y bloquear duplicados en `/confirm` bajo el bloqueo/transacción existentes, preservando los valores del borrador ante rechazo. No cambiar esquema, permisos, idempotencia ni otros resultados de confirmación.
  - Las respuestas de captura no deben entrar por el endpoint de consulta ni guardarse como turnos en los tres historiales. T002 confirmó que la rama de alta de `/chat` no invoca búsqueda/Foundry, pero sí guarda turnos; por eso no satisface el contrato de preservación. PO-008-003 autoriza una acción aditiva del SP en DEV. Tras T015, T016 añade `BEGIN_CAPTURE` en el recurso `company-registration/v1`, sin búsqueda ni `Chat_SaveConversationTurn`, usando las tablas existentes.
- Validaciones locales para avanzar: requerido y límites vigentes; normalización/persistencia según acuerdo Q-003 de SPEC007. Duplicado y validación final de catálogo los decide el servidor al Guardar; al rechazo, mantener el proceso con datos/errores asociados.
- Por decisión Q-001, la escritura del estado técnico de propuesta se permite; no se insertan `GeneralCompanies` ni `CompanyApplications` antes de Guardar.

## Riesgos y medidas

| Riesgo | Medida verificable |
|---|---|
| Texto de nombre reconocido como búsqueda | interceptar en cliente y endpoint de captura aislado; observar cero llamadas de consulta/Foundry en cada turno |
  | Historial borrado o reconstruido al volver | en Cancelar, comparar IDs/contenido/orden exactos; en éxito, verificar los mensajes previos como prefijo intacto y solo una confirmación vigente después de `COMMITTED` |
| Doble submit de Guardar | mantener guardado/idempotencia actual; probar doble click/retry sin duplicar |
| Circle-success no existe en la plantilla | conservar markup/geometry original y usar solo el token Success en variante solicitada; comprobar contraste/computed |
  | La rama especial de `/chat` evita búsqueda pero escribe turnos en historial | bloquear su integración; completar T015 y diseñar en T016 una captura que no muta historial. No alterar búsquedas ni la operación de guardado; PO-008-033 es la excepción acotada de validación de duplicados en `/capture` y `/confirm` |
| Mensaje de alerta dice no se guardará nada mientras persiste borrador técnico | documentar en microcopy y prueba que el mensaje se refiere a la compañía/vínculos, nunca al estado técnico de propuesta |

## Estructura esperada

```text
specs/008-alta-compania-guiada/
├── spec.md
├── clarify.md
├── plan.md
├── research.md
├── design-references.md
├── data-model.md
├── quickstart.md
├── contracts/company-registration-capture-v1.md
├── tasks.md
├── tests/test-plan.md
└── checklists/requirements.md
```

**Código candidato (a validar, no autorización de cambio):** `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.*`, `components/entity-relationships/*`, `services/company-registration-flow.ts`, modelos de alta y el handler de conversación en API compartida si hace falta captura dedicada. No se presupone que haya que cambiar endpoints de guardar.

**Comportamiento de vista del chat (PO-008-014):** al aparecer cada pregunta o respuesta del alta, mantener el mensaje más reciente visible desplazando únicamente el viewport interno del chat. No desplazar el documento, el encabezado de entidades ni el panel izquierdo de seguimiento.

**Inicio desde la caja Compañías (PO-008-015):** el «+» emite una vez el comando exacto por el flujo normal del chat y abre la captura sin clic adicional. Antes de hacerlo, comprobar que el composer no contenga un borrador; si lo contiene, preservar texto y avisar. No extender este comportamiento a las demás cajas.

**Alerta (PO-008-016):** usar la sección Link Color de `Plantilla/html/html/ui-alerts.html` y su equivalente Angular, `.alert.alert-info` / `.alert.alert-success`; conservar texto y transición, sin las clases de borde ni enlaces ficticios. Tester compara la estructura original en AC-008-20.

**Ajustes PO posteriores (PO-008-020/021):** si «+» se pulsa sin conversación seleccionada y el composer está vacío, crear una conversación nueva y enviar una vez el comando exacto; si hay borrador, conservarlo y no crear/enviar. Mantener pendiente la decisión sobre conservar la conversación nueva tras Cancelar. Los errores presentados como alerta reutilizan la variante Link Color `.alert.alert-danger`/`role="alert"` del Angular original, sin párrafo `text-danger` en sustitución. Implementación local posterior a T012 y verificación dentro de T013 (AC-008-21/22).

## Preparación verificable

- Candidato DEV exacto, API/manifest y build Angular registrados por Developer.
- Fixtures sintéticos únicos para alta, nombre duplicado, código duplicado y rechazo/error; usar reset solo bajo mecanismo permitido de SPEC007.
- Baseline de los tres historiales antes de abrir, y conteo de catálogo/asignaciones antes y después.
- Capturas PreClinic originales y Faro, tamaños 1440×900 y 390×844, foco/teclado y computed para círculos, alertas y botones.
- Tester independiente verifica su propio login QA, acceso al candidato y evidencia visual antes de ejecutar la matriz. Login no equivale a PASS.
