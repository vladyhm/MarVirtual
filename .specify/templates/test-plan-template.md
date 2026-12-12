# Matriz de pruebas — [SPEC]

Cada criterio de aceptación obligatorio conserva al menos un caso ejecutable.
No eliminar ni diferir casos sin aprobación expresa del Product Owner.

| Caso | Criterio | Capa | Entorno/dispositivo + versión | Cuenta/rol | Datos sintéticos | Preparar y reiniciar | Resultado esperado | Evidencia | Prepara | Ejecuta | Preflight |
|---|---|---|---|---|---|---|---|---|---|---|---|
| [ID] | [FR/SC] | [unit/API/SQL/UI/e2e/manual PO] | [...] | [...] | [...] | [...] | [...] | [...] | [...] | [...] | [PASS/BLOCKED] |

## Prerrequisitos de QA por dependencia

| Dependencia | Candidato exacto | Acceso autorizado | Fixture/reset | Referencia visual | Responsable de preparación | Verificación Tester desde entorno propio | Estado |
|---|---|---|---|---|---|---|---|

Development registra smoke en el candidato exacto. En L2/L3, el acuse de
Tester, previo a `IN_QA`, confirma candidato accesible, login con roles, reset
ejecutable y referencias accesibles. El acuse no equivale a PASS de los casos.
En Angular abrir la URL no demuestra el flujo. No guardar credenciales/tokens
ni depender de sesión o equipo del Product Owner.

## Evidencia visual si aplica

| Caso | Referencia aprobada | Viewport/estado | Componente | Color de texto esperado/observado | Tipografía esperada/observada | Evidencia Tester | Resultado |
|---|---|---|---|---|---|---|---|

Diferencia visual no autorizada: `FAIL`. Comparación incompleta: `PARTIAL` o
`BLOCKED`, nunca `PASS`.
