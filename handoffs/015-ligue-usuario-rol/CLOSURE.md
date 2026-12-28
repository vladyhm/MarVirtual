# Estado final — SPEC015 Liga guiada de Usuario y Rol

**Estado:** `CLOSED` por excepción, orden expresa PO A-015-02, 2026-12-16 · America/Mexico_City.  
**Nivel:** L3. **Destino:** Angular local, API/SQL DEV por túnel; producción excluida.  
**Orden observada:** «ok cerremos el SPEC».

## Dictamen y aceptación de riesgos

- QA L3 permanece **`PARTIAL`**. No se declaró `QA_PASSED` ni `READY_TO_CLOSE`.
- T008 / TP-015-11 conserva `BLOCKED / NOT_RUN`; no se probó fault injection ni respuesta incierta.
- T018 conserva `PARTIAL`.
- T020 / TP-015-01 conserva `PARTIAL`; falta autenticar en HINEBA al usuario asignado y comprobar el conjunto de pantallas autorizadas. La reanudación más reciente se detuvo antes de crear datos por indisponibilidad de SQL DEV, API DEV y Angular local.
- T021 conserva `PARTIAL`; la matriz completa de alertas, saneamiento y accesibilidad no se verificó.
- El cierre por excepción acepta esos riesgos sin reetiquetar los resultados de QA.

## Evidencia de entrega

- Desarrollo y límites: `DEV_REPORT.md`.
- Dictamen Tester: `TEST_REPORT.md`.
- Cobertura por criterio: `QA_COVERAGE.md`.
- Decisión PO: `AUTHORIZATIONS.md`, A-015-02.
- Tareas y estados: `../../specs/015-ligue-usuario-rol/tasks.md`.
- Última reanudación de TP-015-01: `evidence/T020-hineba-login-e2e-DF95FD4769914F9A8A707BDA07414E09.json`; no se creó fixture ni se escribió en datos.

No quedan acciones abiertas de SPEC015 tras esta orden. Cualquier trabajo posterior requiere una instrucción nueva y el proceso aplicable.
