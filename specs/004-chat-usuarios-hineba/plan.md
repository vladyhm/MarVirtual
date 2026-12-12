# Plan — SPEC 004 Chat de Control de Accesos de Faro

**Estado:** CLOSED por excepción expresa del PO (2026-12-01) · **Nivel:** L3 · **Destino:** DEV solamente  
**Aplicación cliente:** `MarVirtualWeb/` · **ruta:** `/administracion-accesos`.

## 1. Estrategia

Actualizar el asistente existente del panel Faro conservando plantilla y arquitectura Angular. El PO confirmó crear el módulo `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual`, alojado en el mismo proceso y contenedor DEV `mantarraya-dev`. Foundry clasifica una pregunta en JSON estructurado; backend valida y normaliza intención, resuelve entidades dentro del scope autenticado, consulta el resultado autorizado y redacta la respuesta determinísticamente desde el SP. No se envían resultados de datos a Luna, no hay tools, SQL generado, MCP o RAG documental.

Se reutiliza ASP.NET Core/.NET 8 y el proceso de la API existente, sin servicio ni contenedor adicional. `RAG-MarVirtual` separa los endpoints/servicios de chat dentro del proyecto Auth. Foundry no llama a un segundo componente; el backend llama a Responses v1. El paquete activo ya fue traído desde Mac y comparado con `D:\Proyectos\API_dev`; faltan verificar SP/esquema efectivo en DB DEV y cerrar el mapping de empaquetado. El contrato real de consulta/diagnóstico debe fijarse contra el esquema existente; si requiere SP, su script va bajo schema `MARVIRTUAL` y sólo DEV.

## 2. Mapa de componentes y contratos

| Pantalla/flujo | Fuente UI/plantilla | Endpoint/contrato | Datos/SP | Estado |
|---|---|---|---|---|
| Administración de accesos | `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html/.ts`; ruta actual `/administracion-accesos` | Consumidor de endpoint autenticado del backend RAG; método/path/DTO bloqueados hasta localizar proyecto y cerrar contrato | Sesión del operador; no UserId del cliente | UI y ruta existen; integración no existe |
| Lista de conversaciones (máximo 3) | Estructura adaptada de `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html`; usar sólo componentes visuales necesarios | Lectura/selección de historial debe pertenecer al backend RAG y filtrar por principal; contrato pendiente | Persistencia actual por descubrir; objetos nuevos sólo schema `MARVIRTUAL` y sólo tras aprobación/inspección | Decisión de producto confirmada; backend faltante |
| Envío/estado de mensaje | Composer y burbujas de la misma plantilla; sin datos demo clínicos | POST del endpoint de chat en `RAG-MarVirtual`; JSON body y sesión; path/DTO aún no fijados | Sin datos directos de SQL en UI | Adaptación pendiente |
| Clasificación de intención | No aplica visual | Responses v1 `POST {base}/responses`, request con `model=faro-chat`, salida estructurada JSON strict; sin tools | Entrada mínima: pregunta actual; output limitado a intent/entities. Sin filas/roles/pantallas al modelo | Deployment informado por PO; variable definida, valor secreto lo carga PO después |
| Resolver identidad/aplicación/pantalla | No aplica visual | Contrato Mantarraya aún no encontrado para consulta y diagnóstico dentro del scope real del operador | SP debe decidir pantalla efectiva y razón; acceso vía Controller→Repository→SP→tablas | Bloqueante técnico |
| Respuesta/diagnóstico | Mensajes de asistente en panel existente | Backend RAG entrega respuesta segura/estado y datos estructurados aprobados si el producto los requiere | Construcción determinística desde SP; no vuelve a Luna | Contrato pendiente |

## 3. Azure Foundry (datos provistos por PO)

| Setting | Valor de DEV |
|---|---|
| Base URL | `https://marvi-mno3bsdf-eastus2.services.ai.azure.com/openai/v1/` |
| Endpoint | `POST /responses` (Responses v1) |
| Deployment/model alias | `faro-chat` |
| Modelo/version | `gpt-6-luna`, `2026-09-22` |
| Cuota reportada | 10,000 tokens/minuto; 10 solicitudes/minuto |
| Autenticación | `FaroChat__Foundry__ApiKey` desde `.env.dev` de Mac inyectada en contenedor; PO captura valor, nunca repo |

La ruta `/responses` concuerda con la referencia actual de Microsoft Foundry para Responses API [Create a model response](https://learn.microsoft.com/en-us/azure/foundry/reference/rest/create-response). El deployment y su cuota son datos reportados por PO, no se revalidaron en Azure. La salida estructurada usa el JSON Schema documentado por Microsoft [Structured outputs](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/structured-outputs); la compatibilidad concreta de `faro-chat` requiere una prueba en el servicio DEV y falla cerrada si no se soporta.

No crear deployment, cambiar Azure ni usar `AzureOpenAI__*`. Si la clave falta/vacía, no validar opciones de forma fatal al arrancar: API completa startup y el endpoint responde exactamente `Faro Chat no configurado` (503, salvo contrato existente distinto). PO captura la clave directamente en Mac; Development no imprime, abre, lee ni registra el valor. Agregar límites de concurrencia y reintento manual controlado; sin reintentos ilimitados. Métricas permitidas: deployment alias, estado HTTP/categoría de error, latencia y tokens agregados sin prompt, respuesta, PII ni SQL.

## 4. Componentes Angular

- Conservar página, guard y estructura Angular actuales; páginas coordinan, servicio `HttpClient` maneja chat/historial y componentes de presentación sólo reciben datos/emiten eventos.
- Modelos tipados para intención no se exponen desde Angular; los DTOs HTTP se fijan al conocer backend real. `UserId`/rol de sesión nunca se envía como autoridad.
- Signals para estado local y RxJS para solicitudes asíncronas donde convenga; mostrar vacío, carga, error, reintento manual, respuesta y lista de hasta tres conversaciones.
- Evitar envíos duplicados y sanitizar salida como texto seguro. No añadir librerías visuales ni paquetes.
- PreClinic Angular comprada es la fuente de los componentes y estilos exactos; las capturas aprobadas de Faro definen composición y contenido. No importar pantallas completas, mensajes, avatars, estadísticas, casos clínicos ni lógica demo.
- Cada cambio funcional conserva la apariencia por defecto. Un cambio visual requiere aprobación del PO que identifique el elemento y cómo debe cambiar; aprobar SPEC/Plan/Tasks no lo autoriza. La autorización es puntual.
- Antes de `READY_FOR_DEV`, el Coordinator registra por elemento afectado la captura aprobada, archivo y clase/token/variante. Ante pieza faltante o referencia ambigua, presenta sólo esa pieza y las alternativas disponibles, bloquea esa parte y mantiene el trabajo independiente.
- Los estados visibles de historial, carga y error se construyen sólo con variantes existentes y mapeadas. Si falta el estado/control exacto, la decisión puntual del PO precede a su implementación; no se agrega una apariencia por iniciativa propia.
- Antes de `READY_FOR_QA`/`DEV_VERIFIED`, Development coteja los recortes de referencia e implementación en escritorio y móvil, con mismo navegador/tamaño/estado; registra color esperado/observado desde `Computed → color` y `::placeholder`, familia/peso/tamaño tipográficos y variantes de botones/íconos. Tester repite en L2/L3; diferencia no autorizada = FAIL y evidencia ausente/incompleta = BLOCKED.

## 5. Intención estructurada

Forma lógica prevista, pendiente de verificar soporte del modelo y cerrar el schema:

```json
{
  "intent": "listar_pantallas | diagnosticar_acceso",
  "applicationCode": "HINEBA",
  "subjectQuery": "Ana",
  "screenQuery": "Inventario"
}
```

No se incluye UserId interno, permisos, resultados, SQL o rol en el prompt. Backend valida enum, longitud, aplicación contra catálogo, presencia/cantidad de entidades y luego resuelve candidatos consultables por el operador. Si salida inválida, faltan entidades o no admite strict schema: no se consulta SQL y no se inventa respuesta. Si hay dos homónimos consultables pide precisión; el comportamiento fuera de alcance es genérico e indistinguible de no encontrado.

Una llamada de modelo por pregunta. No habilitar herramientas/function calling aunque Responses API las soporte. No pasar transcripciones previas ni resultados previos con datos a Foundry; para turnos dependientes se necesita que cada pregunta incluya contexto suficiente o pedir aclaración.

## 6. Datos, historial y autorización

- RAG no confía en identificadores enviados desde el navegador. Identidad llega de la sesión y el servidor obtiene el scope real consultable.
- Mantarraya/SP determina pantallas y diagnóstico. Ninguna regla de autorización se deriva de prompt o catálogo Angular.
- La investigación estática encontró `security.Auth_GetUserScreens` para usuario+aplicación, no un contrato de consulta de terceros con scope de operador ni diagnóstico “por qué no”. Las tablas/SP descritas conceptualmente antes no han sido verificadas como contrato real.
- Si falta contrato, detener y revisar B-003. Cualquier cambio Mantarraya sigue `Traer` primero, compara la API activa Mac en carpeta separada, mapea Docker, trabaja en `D:\Proyectos\API_dev`, prueba, `Preparar`, y sólo `Enviar` al mismo DEV si el bloque lo autoriza. El handoff no modifica SQL o `.env.dev`.
- Historial guarda como máximo las últimas tres conversaciones por operador. Cada lectura deriva UserId de sesión. La persistencia y formato real se verifican al encontrar RAG; nuevos objetos son de esquema `MARVIRTUAL`, con SP/Repository y migración/reversión revisados antes de aplicar sólo DEV. No guardar Azure response/IDs si no se necesitan.

## 7. Tareas y puertas

Orden proveedor→consumidor: `B-004-001` comparar paquete activo, cerrar mapping, validar contrato y configuración Mac → `B-004-002` endpoint/módulo RAG, Responses y query SP → `B-004-003` historial → `B-004-004` Angular → `B-004-005` integración DEV y QA L3. SSH ya está disponible en `192.168.3.182` y Swagger responde; falta inspección de esquema y prueba de ejecución.

El cambio se desarrolla exclusivamente en `D:\Proyectos\API_dev`. El paquete activo ya se comparó; los cuatro archivos distintos de Auth se preservan y se resuelve su mapeo antes de empaquetar. El PO autorizó crear el módulo, usar `mantarraya-dev` y preparar la lectura de `FaroChat__Foundry__ApiKey`; no se modificará `.env.dev`. La clave se solicita al PO sólo después de que el backend esté listo para captura manual.

## 8. Verificación prevista

- La matriz ejecutable y única está en `tests/test-plan.md`; los casos QA-004-001 a QA-004-017 no se eliminan ni se consideran diferidos. El objetivo funcional de consulta en este SPEC sigue siendo HINEBA. El PO confirmó que las dos identidades admin de prueba tendrán el mismo alcance global `FARO_ADMIN`; no se asigna un administrador a HINEBA y otro a REVANNCHA ni se amplía el flujo de consulta a otra aplicación. La denegación se prueba con el no-admin y el aislamiento con ambos administradores.
- Capa por caso: unit/contract para validación de modelo; harness de integración aislado para fallos Foundry/SQL y manipulación de claims; E2E Angular→proxy→API Mac DEV→SP/SQL DEV para comportamiento real; llamada Foundry DEV real separada del harness; cotejo independiente de UI en navegador escritorio/móvil.
- Antes de `READY_FOR_QA`, Development entrega la identidad inmutable exacta del candidato accesible (URL, SHA de paquete y digest de imagen), comandos reproducibles, cuentas por canal seguro, fixtures sintéticos/reset idempotente, configuración de harness sin efecto en servicios compartidos y un smoke breve ejecutado sobre ese candidato. Build o prueba en la sesión de Developer no bastan.
- Antes de `IN_QA`, Tester desde su entorno abre el mismo candidato, confirma acceso a cuentas/datos/equipo y reinicia un escenario por dependencia crítica. Deja acuse en el `CURRENT_TASK.md` existente con versión y enlace a matriz. Si falta preparación, devuelve ese bloqueo al propietario; pruebas independientes pueden avanzar. El acuse no equivale a resultado QA.
- Foundry: separar la llamada real sintética única contra DEV de pruebas 429/timeout/5xx hechas con harness aislado. No quitar ni cambiar `FaroChat__Foundry__ApiKey` compartida. SQL: errores controlados en harness, no provocar fallas deliberadas en DB DEV compartida. La llamada real acredita sólo conectividad/respuesta del deployment y no pasa autorización, SP ni resiliencia.
- Cierre: el 100% de los casos obligatorios debe estar `PASS` en su capa acordada. Una ejecución fallida=`FAIL`; no ejecutada=`BLOCKED`; evidencia parcial=`PARTIAL`. Si una prueba manual del PO fuera necesaria, debe identificarse y acordarse desde este Plan antes de la ejecución; no se presume.
- Swagger/Playground sólo acredita disponibilidad. No cambia diseño, criterios funcionales ni constituye prueba E2E.
