# Modelo de datos — SPEC 004

**Estado:** lógico; no se propone migración hasta inspeccionar RAG, Mantarraya y SQL DEV.

## Intención de consulta (salida Luna no confiable)

| Propiedad conceptual | Uso | Validación backend |
|---|---|---|
| `intent` | `listar_pantallas` o `diagnosticar_acceso` | enum exacto; cualquier otro valor falla cerrado |
| `applicationCode` | resolver catálogo, inicial `HINEBA` | valor requerido según intent; comprobar catálogo y alcance sin confiar en texto del modelo |
| `subjectQuery` | nombre/alias de búsqueda solicitado | string corto limitado, sin usar como autorización; resolver sólo dentro del alcance real del operador |
| `screenQuery` | pantalla que se diagnostica | requerido para diagnóstico; resolver contra catálogo aplicable dentro del alcance |

No retornar ni aceptar del modelo `UserId`, role, permisos, status interno autoritativo, sentencia SQL, identificador de tabla o SP. Identificadores internos provienen del backend/contrato autorizado.

## Resultado de Mantarraya

La salida real del SP debe incluir lo mínimo para: (a) determinar pantallas visibles de candidato consultable; o (b) establecer el motivo real por que no ve una pantalla. La forma, nombres, estados, cardinalidades, motivo/code y candidate counts no están confirmados. Debe haber prueba de scope antes de devolver detalle; no enumerar usuarios fuera del operador. No proyectar password hash/salt, tokens, correo o atributos innecesarios. El modelo jamás recibe esta salida.

## Conversaciones

Producto requiere las tres conversaciones más recientes por administrador. Se deben inspeccionar tablas/mecanismo existentes de `RAG-MarVirtual` primero. Si no existe persistencia, modelo propuesto a revisar: conversación con propietario `UserId` interno y `UpdatedAt`, mensajes con rol/contenido/orden y referencia opaca. Mantener como máximo tres conversaciones por usuario, aislando cualquier acción por principal. Conversaciones pueden contener nombres y acceso, por lo que requieren mínimo privilegio, retención acotada a las tres recientes y telemetría sin contenido.

No guardar tokens, prompts completos adicionales, contenido devuelto desde SQL en estado del proveedor ni IDs de respuesta de Azure si no son necesarios. No se definen todavía tabla, columnas, tipos, índices, SP de historial o política temporal; usar esquema `MARVIRTUAL` para cualquier objeto DB nuevo aprobado. Mantener la regla de base: `Controller → Repository → SP → tablas`.

## Transacción/mutación

Chat de negocio es read-only. No existen writes de usuarios/permisos/pantallas. Persistencia de conversación es la única escritura funcional potencial y debe quedar bajo SP parametrizado, transacción y migración/reversión aprobadas. Si el mecanismo existente permite el historial sin DB, se reutiliza sólo tras verificar y autorizar el diseño.
