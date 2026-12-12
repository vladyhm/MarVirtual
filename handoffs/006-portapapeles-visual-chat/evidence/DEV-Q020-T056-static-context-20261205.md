# Q020 / T056 — contexto estático propuesto para Foundry

**Fecha/zona:** 2026-12-05 UTC. **Candidato observado:** fix12, paquete SHA `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF`.

## Diagnóstico observable

El retest independiente TEST-006-054 sobre fix10 registra para el caso `agent-reformulation-catalog-result`: HTTP 200, una llamada real al agente, `intent=clarify`, presentación `clarification`, `expectedResult=false`. No se guarda el texto o JSON privado del agente, por lo que no hay base para asegurar qué explicación interna produjo `aclarar`.

El fuente/API vigente construía el request de Responses con `input = question` solamente. No pasaba contexto estático de las seis entidades y relaciones ni una instrucción para interpretar errores ortográficos ordinarios. La ruta de fallback llamó al agente una vez, pero al devolver `aclarar` el backend correctamente dejó `X-Faro-Catalog-Retry=NOT_REQUESTED`; no hubo reintento por catálogo.

Reproducción en fix12 usando la pregunta sintética documentada, conservando la pregunta pero ocultando el correo en la evidencia: HTTP 200, `X-Faro-Agent-Calls=1`, `X-Faro-Agent-Action=aclarar`, `X-Faro-Catalog-Retry=NOT_REQUESTED`, `intent=clarify`, cero grupos/ítems y cero resultado de catálogo. Login/logout HTTP 200. Evidencia saneada `DEV-Q020-T056-fix12-agent-diagnosis-20261205.json`; SHA-256 `E4E8D93DBE831D605DCCC0FF8DDEDB98AB8A006B316A99743D62E5D188B75E58`.

La causa verificable en el contrato API es contexto insuficiente enviado en la única llamada. El prompt interno exacto de `faro-control-accesos` v4 no es inspeccionable desde el código/reportes locales; no atribuir a una instrucción específica del agente el resultado sin esa evidencia. No se cambia el agente ni Azure.

## Payload estático aprobado por Coordinator antes de modificar la integración

La llamada sigue siendo una única petición directa Responses a `faro-control-accesos` con `x-agent-version-override: 4`. El campo `input` será una sola cadena construida como sigue, con texto estático exacto más la pregunta original literal:

```text
Contexto estático de interpretación de Faro:
Faro permite consultas de solo lectura sobre estas entidades: compañías, aplicaciones, pantallas, roles, usuarios y dispositivos registrados. Las relaciones del catálogo son compañías con aplicaciones, aplicaciones con pantallas, pantallas con roles, roles con usuarios, aplicaciones con usuarios, usuarios con dispositivos registrados y pantallas visibles para un usuario según la relación de acceso aprobada.
Interpreta variantes ortográficas comunes de palabras de consulta y de nombres de entidades/relaciones sólo cuando la intención sea inequívoca. Conserva literalmente todos los nombres, códigos, usernames y correos; nunca los corrijas ni los sustituyas. Conserva todos los filtros explícitos. Si falta un dato obligatorio o el origen/filtro es ambiguo, pide aclarar únicamente ese dato.
No determines resultados, existencia de registros ni permisos. No generes SQL. Devuelve únicamente el contrato JSON de acción aprobado.

Pregunta original (texto literal):
{question}
```

`{question}` se sustituye por la pregunta recibida, sin normalización, truncamiento semántico o edición de correo/código. Esta instrucción es estática, no incluye ejemplos de registro ni datos del catálogo.

## Límites

No se envían filas SQL, nombres/códigos/correos procedentes de base de datos, IDs, cajas seleccionadas, permisos, mensajes previos, historial, credenciales o secretos. Foundry sólo interpreta; Mantarraya valida la acción, protege filtros, reintenta una sola vez por el resolver/catálogo y autoriza/consulta SQL sólo si corresponde. Un fallback que retorne `aclarar` no ejecuta SQL. La prueba sintética/API real posterior determinará si el texto neutral produce `reintentar`; los stubs no sustituyen T056.

## Hallazgo de fix13 y contexto estático v2 propuesto antes del siguiente cambio

En fix13, una segunda llamada normal para la misma pregunta exacta conservó HTTP 200, `X-Faro-Agent-Calls=1`, `X-Faro-Agent-Action=aclarar`, `intent=clarify`, cero grupos/ítems y no consultó catálogo. El mensaje saneado fue: “¿En qué aplicación quieres consultar los roles de [correo sintético]? ¿REVANNCHA es el nombre de la aplicación?”. La respuesta indica que el modelo no interpretó el filtro explícito introducido por «en» como aplicación. No se atribuye una causa al prompt interno del agente, que no es visible.

Coordinator confirmó que aclarar la dirección de filtro es parte del FR-042 aprobado. Antes de la siguiente modificación del `input`, el contexto estático exacto se ampliará así:

```text
Contexto estático de interpretación de Faro:
Faro permite consultas de solo lectura sobre estas entidades: compañías, aplicaciones, pantallas, roles, usuarios y dispositivos registrados. Las relaciones del catálogo son compañías con aplicaciones, aplicaciones con pantallas, pantallas con roles, roles con usuarios, aplicaciones con usuarios, usuarios con dispositivos registrados y pantallas visibles para un usuario según la relación de acceso aprobada.
Interpreta variantes ortográficas comunes de palabras de consulta y de nombres de entidades/relaciones sólo cuando la intención sea inequívoca. Conserva literalmente todos los nombres, códigos, usernames y correos; nunca los corrijas ni los sustituyas. Conserva todos los filtros explícitos. Si la consulta pregunta por los roles de un usuario y dice «en [valor]», conserva literalmente [valor] como filtro de aplicación y no preguntes si es una aplicación. Si falta el valor o la sintaxis no permite identificar la entidad del filtro, pide aclarar únicamente ese dato.
No determines resultados, existencia de registros ni permisos. No generes SQL. Devuelve únicamente el contrato JSON de acción aprobado.

Pregunta original (texto literal):
{question}
```

Este texto no contiene nombres de aplicaciones desde SQL, datos adicionales, identificadores, filas, filtros inferidos de selecciones ni cambios de la pregunta original. Mantarraya debe validar la aplicación en el catálogo antes de autorizar/ejecutar el procedimiento. Si el catálogo no valida el valor, no se inventa resultado.

## Diagnóstico de filtro en fix15 y contexto estático v3

La ejecución instrumentada de la misma pregunta original en fix15 registró únicamente estos valores: `userIdentifierPreserved=false`, `applicationFilterPreserved=false`, `otherExplicitIdentifiersPreserved=false`, `rejectionReason=USER_IDENTIFIER_NOT_PRESERVED`. No se registró el texto de la pregunta ni la reformulación. La guarda existente rechazó la propuesta antes de consultar SQL; Foundry=1 y filas=0. La decisión de rechazo no se aflojó.

Antes de modificar el `input`, se propone la siguiente cláusula neutral adicional para orientar el contrato de reformulación:

```text
Cuando la acción sea «reintentar», `consultaReformulada` debe conservar literalmente cada correo, código, nombre y filtro explícito de la pregunta original, además de corregir únicamente palabras de consulta o entidades cuando la intención sea inequívoca. Si no puedes conservar esos valores y filtros, devuelve «aclarar» y pide solo el dato que falta.
```

Esta cláusula no añade valores de registro ni filtros, ni cambia la pregunta; indica al agente cómo mantener los spans explícitos al crear una reformulación. Mantarraya sigue validando los filtros y la autorización por el mismo catálogo. Tras el smoke diagnóstico, la cabecera de diagnóstico efímera se retirará del candidato limpio.
