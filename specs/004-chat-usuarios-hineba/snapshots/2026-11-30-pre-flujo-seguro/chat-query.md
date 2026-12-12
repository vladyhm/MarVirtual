# Contrato conversacional — SPEC 004 (borrador)

**Estado:** CONCEPTUAL / no ejecutar. Endpoint, payload/response y tool schema finales requieren cotejo con API activa y aprobación de Plan/Tasks.

## Flujo aprobado a nivel funcional

1. Angular envía pregunta, identificador conversacional si ya existe y sesión interna por el mecanismo HTTP actual.
2. Mantarraya deriva identidad del principal autenticado; cliente no envía `UserId` como fuente de autorización.
3. Controller valida sesión vigente y acceso existente del principal administrador al chat, tomando UserId/rol de la sesión interna. No acepta suplantación de identidad/rol desde el body y no realiza SQL directo.
4. Orquestador solicita respuesta al servicio Microsoft Foundry configurado. Foundry puede proponer únicamente la tool conceptual `consultarUsuariosYAccesos(applicationCode)`.
5. API valida argumentos/tool call y ejecuta Repository→SP. Como el código puede llegar en la solicitud de herramienta de Foundry, se valida en servidor contra el catálogo permitido después de recibir el tool call y antes del SP. Se ejecuta un alcance por aplicación. No se acepta SQL ni nombre de tabla del modelo.
6. API devuelve resultado estructurado al modelo sólo con campos aprobados. API devuelve a Angular la respuesta y los datos estructurados permitidos bajo la autorización del operador.
7. Historial máximo tres por administrador, con recuperación/guardado protegidos por identidad; se muestran las disponibles y vacío cuando no hay conversaciones. Contrato exacto pendiente.

## HTTP — no aprobado

| Elemento | Estado |
|---|---|
| Verbo, path y versionado | TBD; no se ha encontrado endpoint de chat en Mantarraya activa. No nombrar ni implementar hasta cotejo. |
| Autenticación | Sesión/Bearer interno actual por configuración Angular/Mantarraya, verificar contrato activo; token no va a Foundry. |
| Solicitud Angular→API | JSON body; mínimo conceptual: `question` y un identificador de conversación opaco opcional. Angular no necesita enviar un `applicationCode` separado si Foundry lo extrae del texto; nombres/tipos se definirán desde convenciones existentes. Sin parámetros sensibles en URL. |
| Respuesta | Conceptualmente: respuesta legible, datos estructurados de herramienta/estado y metadatos de conversación mínimos. DTO/campos por decidir. |
| Errores | Debe diferenciar, sin detalle sensible: no autenticado/sesión vencida, no autorizado, app no disponible, entrada inválida/límite excedido, proveedor no disponible/timeout y error interno. Status exactos según convenciones de API activa. |
| Historial | Endpoints/acciones GET/POST/DELETE no definidos. No exponer UserId de otro operador ni IDs de hilo como autorización. |

## Tool call del proveedor — conceptual

Nombre provisto por PO: `consultarUsuariosYAccesos`. Campo conceptual de entrada del tool call Foundry→API: `applicationCode`. Primer ejemplo: `HINEBA`. JSON Schema técnico se genera tras seleccionar Foundry/API SDK y verificar tool calling soportado; no se debe copiar el nombre/forma del diagrama a API HTTP o SP por inferencia.

Restricciones invariables de tool: lectura únicamente; aplicación contrastada server-side con catálogo; proyección mínima; máximo/salida acotados; no usuario/rol/screen arbitrarios; no SQL; no escribir; no aprobar permisos a través del modelo. Foundry recibe sólo datos devueltos por esa invocación y no token ni sesión.

## Seguridad, privacidad y salida

- Autorización por cada petición de chat e historial en API, con pruebas por URL y request directos.
- Prohibido transportar código sensible o identidad por query string. No copiar credenciales a prompt, logs o evidencia.
- El HTML del modelo se trata como texto seguro (no se renderiza HTML sin sanitización/aprobación).
- Campos de usuario, topes, timeout, contexto y coste se fijarán en contrato aprobado antes de implementar.
- Los resultados estructurados deben conservar la aplicación de origen. Probar que un hilo/query HINEBA no incluya memberships de otra app.

