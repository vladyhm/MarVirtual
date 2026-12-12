# T016 Application — preflight SQL bloqueado antes de acceso

**Estado:** `BLOCKED` antes de preflight; T016 funcional `NOT_RUN`. **Fecha/zona:** 2026-12-09 · America/Mexico_City.

## Comprobación previa

- La orden de ejecución exigía autenticar con el principal `marvirtual_dev` contra `MarVirtualDb_Dev` en `127.0.0.1,11433` mediante el preflight exacto de `handoffs/WORKFLOW.md` antes de cualquier uso de DEV/SQL.
- El lector oficial disponible, `tools/faro-qa-runner/src/secret-reader.mjs`, solo expone aliases QA (`A-CHAT`, `A-SIN-CHAT`, `A-MFRIOS`) con campos de identidad web y valida la aplicación `ELFARO`; no permite recuperar la credencial SQL `marvirtual_dev` ni proveerla de forma segura a `SQLCMDPASSWORD`.
- `Get-Secret` no está instalado/disponible en este entorno. `sqlcmd` sí está instalado, pero no se inició porque no había un lector autorizado de la credencial SQL en el contexto actual.

## Resultado y alcance

| Criterio | Estado | Observación |
|---|---|---|
| Preflight SQL autenticado según WORKFLOW | `BLOCKED` | No ejecutado; falta un medio autorizado para suministrar la credencial SQL en memoria/proceso. No se probó conectividad SQL ni se usó otra identidad. |
| `EXPIRED` a deadline exacto y posterior; Capture/Guardar rechazados | `NOT_RUN` | Depende del preflight y de acceso DEV autorizado. |
| Borrador, conversación e historial conservados antes de Cancel | `NOT_RUN` | Sin fixture ni lectura SQL/API. |
| Cancel explícito y reset/limpieza verificables | `NOT_RUN` | No se creó ni mutó fixture. |

Acción habilitante concreta: proporcionar un lector de SECRET autorizado para el principal SQL que permita inyectar el secreto efímeramente al proceso `sqlcmd`, o habilitar el almacén compatible en esta sesión. Al quedar disponible, primero ejecutar únicamente el SELECT de identidad del preflight y reportar el resultado antes de cualquier consulta o mutación posterior.

No se emitieron requests de negocio, SQL, Open/Capture/Save/Cancel ni reset; no se repitió T033 ni la carrera T025; sin smoke, QA Tester, despliegue, commit o push. No se registran valores secretos.

## Huellas

- `tools/faro-qa-runner/src/secret-reader.mjs` SHA-256 `87F7FF933D424D9CD14718B6605734E940B6FC64C8D63C21CF1F4703E0BFCD37`.

## Revisión de procedimiento histórico

Se revisó el antecedente aprobado `T001-B-application-visual-20261209.md`, que dice que la contraseña se tomó en memoria del bloque autorizado y se inyectó como `SQLCMDPASSWORD`, pero no identifica un lector de base de datos separado que podamos invocar ahora. El script `T025-confirm-cancel-race-run.ps1` extrae el valor leyendo `.secrets/Credenciales.env` directamente; el encargo vigente prohíbe esa vía, por lo que no se ejecutó ni se reutilizó. WORKFLOW define el comando de SQL y exige lector autorizado de almacén, pero no provee una implementación DB usable en esta sesión. Se mantiene `BLOCKED` hasta disponer de dicho lector, sin probar SQL.

Hashes de fuentes de procedimiento: WORKFLOW `AE5B8A6F8DBF3EC354DDB048F6D295021367AE0BE37871B341A9B92AEC7DC2F0`; evidencia previa T001-B `F574091B98D73EDA54C2E6259619B13DD1DE830F19082D34F62900B41B07BFE6`; script histórico no ejecutado T025 `FAFBA473110A0A855A61CF22C5ADF1E4F3C27203BBC92920FA7729AAFBBDE3C9`.

## Reanudación autorizada — resultado vigente

Con la autorización del Coordinator para usar el procedimiento efímero anterior, se repitió únicamente el SELECT de identidad de WORKFLOW. Resultado saneado: `PASS`, base `MarVirtualDb_Dev`, principal `marvirtual_dev`. La variable de proceso se restauró en `finally`; no se imprimió ni registró su valor.

Después se ejecutó una sola consulta read-only para separar permisos mínimos y `Chat_AssertFaroAdmin`, usando el mismo procedimiento efímero. El wrapper devolvió `PRECHECK_UNAVAILABLE` y no emitió flags individuales ni resultado del actor gate. No se llamó ningún SP de negocio, ni se creó/mutó fixture. Según la instrucción del Coordinator, T016 se detiene aquí: permisos individuales y actor gate quedan `NOT_OBTAINED`; no atribuyo el fallo a un permiso específico ni al actor. No se intentó otra consulta.

Resultado vigente: identidad SQL PASS; gate de permisos/actor indeterminado; T016 funcional NOT_RUN. No requests de negocio ni mutaciones, sin T033/T025 repetidos, smoke, QA o despliegue.
