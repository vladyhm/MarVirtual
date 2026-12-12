# Contrato aditivo del portapapeles — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Estado:** diseño `DRAFT`, no publicado.

## HTTP y compatibilidad

Se conservan `POST /api/RAG-MarVirtual/chat`, `conversations/list`,
`conversations/open` y `context/clear`, Bearer, autorización por solicitud,
request `{ question, conversationId }`, límites y errores vigentes. No se envía
un mapa de cajas, IDs seleccionados, aplicación implícita ni filtros nuevos.
El contrato de historial/contexto sigue sin cambios funcionales.

La respuesta mantiene todos sus campos actuales, incluidos los strings de
`presentation`. Añade opcionalmente:

- `presentation.selectionVersion: 1`.
- `presentation.selectableContent`: equivalente estructurado al contenido
  actual, compuesto de fragmentos; no un segundo mensaje.

Mensajes/consumidores antiguos siguen usando los campos actuales. Angular usa
la estructura nueva sólo cuando `selectionVersion` es 1 y `selectableContent`
tiene estructura válida; en otro caso muestra el texto existente y no infiere
acciones. Reapertura conserva los metadatos si el
mensaje los tiene. Mensajes previos no se migran ni consultan para inventarlos.

## Esquema lógico v1

`selectableContent` contiene `heading: RichText`, `items?: RichText[]`,
`groups?: { heading: RichText, commonAttributes?: RichText, items: RichText[] }[]`
y `suggestion?: string`. `RichText` es una lista ordenada de fragmentos
`{ text, entity? }`.

`entity` contiene exactamente `entityType`, `entityId`, `displayLabel` e
`insertionText`, conforme a las restricciones de [modelo](../data-model.md).
Un fragmento sin `entity` sólo es texto. Una referencia inválida nunca es acción.
El ID no se muestra como etiqueta ni se manda al enviar otra pregunta.

Si la estructura es válida pero una referencia no cumple tipo, UUID, texto no
vacío, límite de 2.000 caracteres o correspondencia entre `text` y `displayLabel`,
ese fragmento conserva su texto sin acción. No se truncan etiquetas ni se deduce
otra identidad para hacerlo seleccionable. Si la estructura no permite recuperar
el contenido ordenado, se usa el fallback legacy completo. Estas reglas forman
parte de CT-006-20/21/22.

Ejemplo sintético mínimo de un elemento, no de implementación:

```json
{
  "text": "HINEBA",
  "entity": {
    "entityType": "APPLICATION",
    "entityId": "28cd0b80-f114-4d34-a364-1babd697ae10",
    "displayLabel": "HINEBA",
    "insertionText": "HINEBA"
  }
}
```

## Proveedor y reglas de proyección

| Tipo | Origen autorizado | Identidad/ámbito internos para distinguir | Proyección pública |
|---|---|---|---|
| COMPANY | GeneralCompanies / relación de consulta existente | Identidad de compañía | ID opaco, nombre/código ya permitido. |
| APPLICATION | Applications / relación existente | Identidad de aplicación | ID opaco y etiqueta literal del catálogo. |
| SCREEN | Screens / pantallas efectivas | Identidad de pantalla + aplicación | Etiqueta/ámbito distinguible; no usar el nombre como llave. |
| ROLE | Roles / relación existente | Identidad de rol + aplicación | Nombre y ámbito si hay homónimos. |
| USER | Users / candidatos autorizados | Identidad de cuenta | Distinción visible ya permitida (por ejemplo UserName); no añadir correo/teléfono como efecto del portapapeles. |
| DEVICE | DeviceRegistrations / relación existente | Identidad interna de registro, sólo servidor | UUID opaco; etiqueta segura distinguible. Nunca PK, token ni instalación. No es una sesión. |

La API resuelve tipo, identidad y ámbito desde la operación/dirección y filas
ya autorizadas; el modelo no los decide. Construye referencias sólo después de
autorizar y filtrar. Mismo nombre con distinta identidad produce referencias
distintas; cada repetición de la misma identidad dentro de la respuesta usa la
misma referencia. Un ordinal seguro puede distinguir registros de dispositivo
con iguales atributos públicos. El orden/ordinal se conserva en el mensaje.

La concatenación de fragmentos conserva el contenido de la presentación actual,
salvo el desambiguador visible estrictamente necesario y documentado. No se
publican campos nuevos sólo para rellenar cajas. No se repiten en pantalla los
strings legacy y el contenido nuevo.

## Contrato de UI

1. Acción en resultado: selecciona referencia válida en su caja; no cambia
   borrador, lista ni estado de red.
2. Acción en Badge de caja: inserta `insertionText` según el cursor; no ejecuta
   submit ni servicio. Su semántica es botón, con `type=button` o equivalente
   accesible, apariencia exacta de Badge aprobado.
3. Enter/Espacio sobre la acción no burbujea a envío del formulario. Los
   elementos ordinarios y resultados inválidos mantienen su lectura normal.
4. Campos del clipboard nunca forman parte del request. La caja de Aplicaciones
   no restringe una pregunta sobre otra aplicación.
5. Envío, búsqueda/reapertura de historial, permisos y contexto se mantienen.

## Pruebas de contrato y regresión requeridas

- Seis tipos, listas/grupos/encabezados y ambas direcciones de relaciones que
  puedan emitir entidades; correspondencia explícita y sin parseo de texto.
- Homónimos, nombres iguales de distinto tipo, dispositivo seguro y referencias
  faltantes/invalidas/versiones desconocidas.
- Respuesta nueva, serialización/reapertura y mensaje legacy sin metadata.
- Payload sin selecciones y cero solicitudes al seleccionar/insertar; ningún
  acceso adicional a Foundry ni consulta de rehidratación.
- Denegación por permiso o revocación conserva rechazo real; el ID opaco no
  autoriza consultas. No cambiar la política de servidor.
- Comparar consumidores compartidos HINEBA/Faro: el cambio es opcional y las
  rutas no RAG quedan intactas.

No se propone cambio de SP. Si Development descubre una firma/campo faltante en
el candidato real, devuelve la dependencia al Coordinator; no aplica SQL por
continuidad. El preflight SQL permanente sólo se activa si se aprueba consultar
SQL DEV o ampliar el alcance con una migración.
