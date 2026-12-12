# Clarify — SPEC 008

**Fecha/zona:** 2026-12-08 · America/Mexico_City.  
**Nivel propuesto:** L3.  
**Estado:** completado; Q-001 respondida por el PO el 2026-12-08.  
**Autoridad:** Product Owner en este chat.

## Decisión aceptada

### Q-001 — Qué significa «no se guardará nada» antes de Guardar

**Contexto:** el texto pedido para la alerta dice «No se guardará nada hasta que pulses Guardar». En SPEC007, la compañía solo se inserta al confirmar, pero la operación de alta puede conservar una propuesta/vista técnica pendiente antes de confirmar.

**Pregunta:** ¿el requisito prohíbe cualquier escritura de cualquier tabla antes de Guardar, incluida la operación técnica pendiente existente, o solo prohíbe escribir la compañía y sus vínculos de negocio antes de Guardar?

| Opción | Respuesta | Implicación |
|---|---|---|
| A (aceptada) | Cero escrituras de catálogo/negocio antes de Guardar; se permite el estado operativo ya aprobado por SPEC007 | Reutiliza confirmación y operación existente y mantiene la frase de la alerta en su sentido de alta de compañía. |
| B | Cero escrituras en cualquier tabla antes de Guardar | Captura debe permanecer en memoria hasta Guardar; revisar el contrato de SPEC007 sin alterar su operación final y modificar texto/UX si el flujo no puede crear una propuesta server-side. |
| Personalizada | Indicar otro límite | Coordinator ajustará el requisito y los casos de evidencia antes de solicitar aprobación. |

**Respuesta del PO:** «Permitir propuesta técnica; cero altas/vínculos hasta Guardar (Recomendado)».  
**Efecto:** se puede persistir el estado técnico temporal de la propuesta conforme al ciclo aprobado por SPEC007. Antes de Guardar no se inserta compañía en `GeneralCompanies` ni se crean vínculos en `CompanyApplications`; cancelar descarta la propuesta y deja esos catálogos sin cambios. La microcopia del aviso se conserva como confirmación de que no se registrará una compañía hasta Guardar.

El PO indicó después «si adelante,continua» tras pedir esta aclaración. Se registra el paquete para desarrollo dentro del alcance aprobado; producción, despliegue del API compartido, permisos, cambios a búsquedas y guardado existente quedan fuera.

## Decisión PO-008-007 — ubicación del panel de alta y seguimiento

El PO pidió mover el alta y su seguimiento a la izquierda y ocultar el historial; aclaró que lo propio del chat debe permanecer en el chat. Por tanto, mientras el alta esté abierta, la columna izquierda reemplaza el historial por el panel de compañía guiada (encabezado, Cancelar, alerta, Timeline, valores, resumen y Guardar). La conversación y el composer continúan en el área de chat; el composer envía la respuesta del usuario únicamente al paso activo. Al salir, se restaura la misma lista y selección sin modificar mensajes. El Timeline debe reutilizar el ejemplo original y su equivalente Angular descritos en `design-references.md`. La decisión se limita a layout/representación visual y no cambia el alcance funcional, el API, búsquedas, permisos ni guardado.

## Decisión PO-008-008 — preguntas y respuestas permanecen en el chat

El PO aclara que tanto la pregunta del paso activo como la respuesta de la persona deben aparecer como mensajes del chat. El panel izquierdo se limita a registrar el avance (pasos Nombre/Código, dato aceptado, estado y resumen/controles); no debe repetir la pregunta ni la respuesta. Aunque la respuesta se muestra en el chat, mientras el alta esté abierta se consume exclusivamente para el paso activo y nunca se envía a búsqueda/catálogo/Foundry. Esta decisión precisa PO-008-007 sin cambiar permisos, validación ni guardado.

## Decisión PO-008-009 — línea vertical y relleno del círculo del Timeline

La evidencia del PO señala que no se ve la línea vertical original. El Timeline debe mantenerla visible; los círculos pendientes conservan relleno blanco y solo cambian a verde Success al aceptar el dato correspondiente. Mantener la geometría y estructura del Timeline PreClinic, sin dibujar un control alternativo.

## Decisión PO-008-010 — mantener visibles las entidades superiores

Durante la captura, la franja superior «Entidades y sus relaciones» y sus cajas deben permanecer visibles sin cambios. Solo la lista de historiales de chat ubicada en el panel lateral izquierdo se reemplaza por el seguimiento del alta. No desmontar ni ocultar las entidades.

## Decisión PO-008-011 — alerta única con transición en el encabezado del chat

La alerta azul de consulta y la verde de alta son un solo elemento en el encabezado del chat: Info azul en consulta; cambia a Success verde al abrir el alta; vuelve a Info azul al cancelar o completar el flujo. No se deben mostrar ambas a la vez ni duplicar la verde en el panel izquierdo. Los textos y estilos siguen siendo los de FR-015.

## Decisión PO-008-012 — centrar solo la línea del Timeline

El eje vertical debe pasar por el centro de los círculos Nombre y Código. No mover círculos, textos ni paneles; conservar el markup y las clases originales de `Plantilla/angular`.

## Decisión PO-008-013 — centrar el Timeline completo

El PO precisa que todo el Timeline —línea, círculos, nombres de pasos y valores— debe quedar centrado horizontalmente dentro del panel izquierdo de alta mostrado en la captura. La línea permanece sobre el eje de los círculos y los datos a su derecha. Esta decisión sustituye la indicación anterior de centrar únicamente la línea; no cambia el tamaño/posición del panel, chat, entidades, alerta ni controles.

## Decisión PO-008-014 — mantener visible el mensaje más reciente durante la captura

Cuando Faro agrega una pregunta o la persona envía una respuesta durante el alta, el viewport interno de mensajes del chat baja hasta el mensaje más reciente. El desplazamiento se limita al chat; no mueve la página, la franja de entidades ni el panel izquierdo, que continúa mostrando únicamente el avance. Al salir del alta se conserva el comportamiento normal del chat.

## Decisión PO-008-015 — enviar al chat desde el «+» de Compañías

El «+» de la caja Compañías envía el comando exacto «Dar de alta una compañía» y abre el flujo sin un segundo clic en Enviar. El comando manual sigue disponible. Este comportamiento solo aplica a Compañías y mantiene el control de autorización del servidor. Si el composer ya contiene un borrador, no se envía ni se reemplaza: Faro conserva el texto y avisa para evitar pérdida de trabajo.

## Decisión PO-008-016 — alerta Link Color de PreClinic

La alerta única del encabezado mantiene sus textos y transición Info azul→Success verde→Info azul, pero usa la variante Link Color de `ui-alerts.html`: `.alert.alert-info` / `.alert.alert-success`, `role="alert"`. Esta decisión sustituye el estilo Alerts with Border previamente elegido; no introduce enlaces al mensaje ni modifica su comportamiento.

## Decisión PO-008-020 — «+» cuando no hay conversación seleccionada

Si se pulsa «+» de Compañías con el composer vacío y no existe conversación seleccionada, Faro crea una conversación nueva y envía allí una vez el comando de alta. La protección de borrador de PO-008-015 sigue teniendo precedencia: con texto en composer no se crea conversación ni se envía nada.

## Decisión PO-008-021 — alertas de error de Link Color

El PO reitera que las alertas deben reutilizar los ejemplos originales de PreClinic. Por ello, un mensaje de error mostrado como alerta usa la variante Danger de Link Color (`.alert.alert-danger`, `role="alert"`) y el equivalente Angular; un párrafo `text-danger` aislado no satisface esa instrucción. Esta variante no sustituye ni duplica la alerta de estado Info/Success del encabezado.

## Decisión PO-008-032 — eliminar la conversación temporal al cancelar

El Product Owner indica que el alta de Compañías debe usar la misma regla de cancelación que Aplicaciones: si «+» crea una conversación nueva porque no había una seleccionada y la persona cancela, se elimina únicamente esa conversación temporal y sus mensajes, incluido el comando inicial, y se restauran los historiales y selección previos. La regla no borra ni altera conversaciones previas y no modifica otros comportamientos del alta de Compañías. La implementación requiere una operación server-side con autorización CHAT y alcance al chat temporal exacto; el caso se agrega a la matriz y al seguimiento de SPEC 009.

## Decisión PO-008-033 — diferir unicidad hasta Guardar

El PO aprobó la propuesta de corregir el API/SP de SPEC 008. `/capture` valida sintaxis y requeridos, guarda el valor válido aunque esté duplicado y permite mostrar el resumen. `/confirm` vuelve a validar unicidad de forma autoritativa y transaccional. Si hay duplicado, no inserta compañía ni vínculos, conserva el borrador y devuelve error de campo para corregirlo sin cerrar el alta. La autorización es solo DEV; no cambia esquema, permisos, búsquedas ni otros comportamientos de confirmación y requiere retest focal de Tester.
