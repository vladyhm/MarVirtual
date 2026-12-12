

## Revisión dirigida para cierre — 2026-12-02

No se ejecutó Analyze ni la suite completa. Se usaron las rutas explícitas de
SPEC 005; `.specify/feature.json` permanece seleccionando SPEC 006.

| Caso | Estado vigente | Evidencia o acción faltante |
|---|---|---|
| T028 / T005-22, T005-31 | PASS Tester independiente | `evidence/t028-tester-20261202-run2/`: Computed esperado/observado, fuentes aprobadas cargadas, capturas desktop/narrow/narrow-end y acceso a las seis tarjetas. CSS y diseño sin cambios. |
| T038 / T005-32, T005-33 | PARTIAL | Tester PASS ambas consultas en `evidence/angular-browser-tester-20261202-run4/`; retiene fallo inicial de puerto en `run1/failure.json`. Una copia sin dependencias falló al restaurar con `npm ci` por `ENOTFOUND registry.npmjs.org`, por lo que la reproducción desde checkout limpio no está probada. |
| T034 / SC-013 | PARTIAL | Plan/SPEC exige Angular conectado al candidato API DEV para las seis relaciones, directa y seguimiento. TestBed 4/4 y LocalDB no sustituyen el E2E. Pendiente cuenta/token QA y escenario reiniciable accesibles al Tester. |
| T043 | BLOCKED | Pendiente prueba DEV de email, teléfono y ambigüedad con fixture sintético reiniciable y cuenta QA independiente. No hay acceso/canal verificable; sin datos reales ni sesión PO. |
| Preflight SQL | BLOCKED, prerequisito de seed/reset para T043 | SSMS cerrado; `sqlcmd.exe` existe; forward `127.0.0.1:11433` no responde; `Get-Secret` no está disponible en el entorno. No se autenticó ni leyó ninguna clave. No es criterio SC autónomo; bloquea seed/reset SQL si se usa para fixtures T043. |

Estado: permanece `IN_DEVELOPMENT`; no listo para `READY_TO_CLOSE` porque
T034 y T043 siguen sin PASS. Coordinación no cambia el selector ni quita
criterios pendientes.
 
