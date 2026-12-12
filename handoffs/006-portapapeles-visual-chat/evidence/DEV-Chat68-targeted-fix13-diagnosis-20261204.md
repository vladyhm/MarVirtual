# Diagnóstico local Chat68 fix13 — lote de nueve casos

**Fecha:** 2026-12-04 20:43 America/Mexico_City  
**Responsable:** Development  
**Base del dictamen:** `evidence/TESTER-Chat68-targeted-fix13-adjudication-20261205.json` y `evidence/CHAT68_MATRIX_20261203.md`  
**Candidata de QA:** fix13, paquete `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`; el diagnóstico local no altera ni sustituye sus FAIL históricos.

## Resultado

Se añadieron pruebas de regresión de intención para los casos 10, 15, 34, 35, 49, 50, 54 y 56. La causa está confirmada en el orden/patrones del parser y la corrección local resuelve el intent, dirección y filtros esperados sin Foundry. El caso 51 permanece sin corrección porque el único dato de ejecución es HTTP 503 y no hay excepción/log saneado disponible para establecer la causa.

| Caso | Causa confirmada | Ajuste local y comprobación |
|---|---|---|
| 10 | El parser cubría “qué aplicaciones tiene acceso X”, pero no el orden aprobado “a qué aplicaciones tiene acceso X”; la gramática general corría antes de esta resolución específica. | Resolución explícita USER→APPLICATION, conservando el span original; prueba exige `APPLICATION_USER/RIGHT_TO_LEFT` y sujeto sintético exacto. |
| 15 | La expresión `roles?` reconocía “role/roles”, no “rol/roles”; la frase singular caía en Foundry y luego reaparecía como ROLE_USER. | Corregida la forma singular en el resolver; prueba exige ROLE_USER/RIGHT_TO_LEFT, correo sintético y TURNNO. |
| 34–35 | El parseo relacional general tenía precedencia sobre el separador específico de rol compuesto y el filtro explícito; esto terminaba en aclaración antes de separar rol y aplicación. | Un resolver acotado precede al parser general sólo si la app corresponde a un código conocido; conserva ROLE_USER/LEFT_TO_RIGHT, rol y aplicación. Q023 central sigue resolviendo las demás etiquetas/valores. |
| 49 | El resolver no quitaba el deíctico de “esta aplicación” cuando el chip seleccionado ya estaba insertado en el borrador, dejando el filtro completo como un supuesto código de aplicación. | Maneja la frase con “esta/esa aplicación” antes del patrón general y conserva exactamente el span de aplicación insertado; regresión verifica App A sin convertirlo en filtro oculto. |
| 50 | El parser general consumía “este usuario” como valor literal antes de consultar el contexto aprobado del USER seleccionado. | El resolutor de seguimiento explícito corre antes de la gramática general; prueba verifica que conserva el sujeto del contexto y produce listado APPLICATION_USER/RIGHT_TO_LEFT. |
| 54 | La búsqueda nominal sólo reconocía “busca al usuario/cuenta …”; no aceptaba “busca a [nombre]”. | Se añadió una variante anclada para búsqueda directa de nombre, conservando el sujeto original; regresión exige búsqueda APPLICATION_USER y no listado global. |
| 56 | No había resolver determinista para “qué pantallas puede ver [usuario] en [aplicación]”; la entidad SCREEN sola no daba cuenta del sujeto USER. | Nuevo frame explícito USER_VISIBLE_SCREENS/LEFT_TO_RIGHT; regresión exige que mantenga ambos spans de usuario y REVANNCHA. |
| 51 | No hay causa confirmable con la evidencia disponible: Angular observó HTTP 503, sin `intent` y sin referencias; el resultado Tester no incluye excepción, código SQL ni ID de correlación. | Sin cambio especulativo. Requisito: fragmento saneado del log `mantarraya-dev` entre 2026-12-05 01:46:04 y 01:46:26 UTC para la consulta de caso 51, o salida equivalente del operador DEV con tipo/código de excepción. Responsable de proporcionarlo: operador autorizado de Mantarraya DEV/PO. Después, Development identifica la operación y corrige sólo la causa demostrada. |

## Validación técnica local

- `dotnet run --project Mantarraya.Auth.Api.Tests -- --filter "Chat68 targeted fix13 intents"` — PASS, 1/1; cubre los ocho casos corregidos.
- `dotnet run --project Mantarraya.Auth.Api.Tests -- --filter SPEC006` — PASS, 68/68, incluyendo las regresiones SPEC006/Q021/Q022/Q023/Q011.
- `dotnet build Mantarraya.sln --no-restore` — correcto, 0 errores. Se mantienen 6 advertencias existentes de vulnerabilidad ImageSharp y advertencias preexistentes de nulabilidad/obsolescencia.

La comprobación es del parser/proyección local y no acredita resultados SQL, Foundry=0 en una instancia, ni el recorrido Angular. No se usó SQL, SP, datos/fixtures, DML, Foundry, configuración, permisos, Angular, despliegue ni producción. La candidata pin5 preparada anteriormente no se modificó ni se envió; no se generó paquete nuevo y no se cambió el runtime.

**Estado:** ocho casos corregidos y verificados localmente, pendientes smoke DEV/QA independiente en una candidata final; caso 51 pendiente de causa y regresión. Se conservan intactos los FAIL históricos fix13 y no se declara el lote aprobado.
