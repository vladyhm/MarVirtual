# Modelo de datos — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Estado:** diseño `DRAFT`; sin SQL nuevo.

## Referencia de resultado

| Campo lógico | Restricción | Fuente / uso |
|---|---|---|
| `entityType` | Enum cerrado `COMPANY`, `APPLICATION`, `SCREEN`, `ROLE`, `USER`, `DEVICE` | API lo asigna desde la operación/relación y dirección ya resueltas; nunca del texto presentado. |
| `entityId` | UUID opaco no vacío de resultado, sin PK codificada | API lo asigna por identidad interna y ámbito dentro de cada respuesta; no sirve para consultar ni autorizar. |
| `displayLabel` | Texto plano no vacío, máximo 2.000 caracteres; distingue homónimos | Visible en la respuesta/caja; sin HTML ni campos adicionales no autorizados. |
| `insertionText` | Texto plano no vacío, máximo 2.000 caracteres; conserva distinción necesaria | Se inserta literalmente, sin ID ni filtro oculto. HINEBA único produce `HINEBA`; ConsultaCatálogo único produce `ConsultaCatálogo`. |

Dos entidades diferentes no comparten ID dentro de una respuesta, aunque tengan
el mismo nombre. La misma identidad/ámbito repetida en la respuesta conserva ID.
Una respuesta posterior puede emitir un ID distinto; la caja siempre conserva el
resultado explícitamente seleccionado. La distinción visible se genera en API.

## Contenido estructurado opcional

- **Fragmento:** texto plano y, opcionalmente, referencia de entidad. El texto de un fragmento seleccionable coincide con `displayLabel`.
- **Texto rico:** lista ordenada de fragmentos. No es HTML ni Markdown ejecutable.
- **Presentación seleccionable v1:** encabezado, lista y/o grupos con encabezado/atributos comunes/lista en texto rico. Mantiene los mismos límites, orden y contenido autorizado de la presentación vigente; sin duplicar visualmente el fallback.

El contenido nuevo acompaña a los strings legacy para compatibilidad. La
serialización del mensaje puede guardar metadata del resultado con el mecanismo
existente de `PresentationJson`. No se agrega una tabla, columna, SP ni selección.

## Estado exclusivamente local

| Estado | Restricción | Ciclo de vida |
|---|---|---|
| `clipboard` | Exactamente seis posiciones tipadas, cada una `null` o una referencia válida del mismo tipo | Propiedad de la instancia de página; no servicio raíz, URL, storage ni request. |
| `caret` | Posición válida entre 0 y longitud actual del borrador; null si no hay una válida | Última interacción con el campo; al insertar se actualiza al final del texto insertado. |
| `pageGeneration` | Identificador local de apertura para ignorar efectos tardíos | Se invalida al salir/logout; no se transmite. |

El borrador y la conversación son estados existentes: no se redefine su
persistencia. Sólo se conserva una posición local para editar el campo.

## Transiciones

| Evento | Cambio de selecciones | Otros efectos |
|---|---|---|
| Entrar/recrear chat | Seis `null` | Historial/contexto se comportan como antes. |
| Resultado de consulta, error, vacío o abrir historial | Ninguno | Mensajes/flujo actuales. |
| Seleccionar referencia válida | Reemplaza sólo `clipboard[entityType]` | No modifica borrador ni hace solicitudes. |
| Repetir la misma referencia | Ninguno adicional | No toggle ni duplicado. |
| Activar caja | Ninguno | Inserta literalmente; no enviar. |
| Salir/recargar/logout | Destruir seis selecciones y cursor local | No borrar mensajes/contexto persistidos ni cambiar retención. |
| Respuesta tardía de otra apertura | No puede restaurar selecciones | Ignorar el efecto sobre estado destruido. |

## Reglas de inserción

Sea `p` la última posición válida; si no existe, `p = longitud(borrador)`.
El resultado es `prefijo(0,p) + insertionText + sufijo(p,fin)`; no se elimina
ningún carácter, incluso cuando había un rango marcado. Si la nueva longitud
supera 2.000, no cambia el texto. No se añaden espacios, comillas ni separadores.

## Seguridad y exclusiones

No guardar selecciones en `PresentationJson`, conversación, tablas, logs, caché
persistente del navegador, IndexedDB, cookies, portapapeles SO o URL. Los tokens
de autenticación existentes no forman parte de esta prohibición de selección ni
se cambian. No exponer `DeviceRegistrations.Id`, `InstallationId`, `PushToken`,
credenciales o una identidad de modelo como autoridad.
