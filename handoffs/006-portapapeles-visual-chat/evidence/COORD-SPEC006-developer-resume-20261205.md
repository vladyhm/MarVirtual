# Coordinación SPEC006: reanudación de T056 y pausa de Tester

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

## Developer / T056

Acuse de reanudación recibido tras el reporte del PO de que no veía actividad. Desarrollo indicó acción concreta: normalizar ROLE_USER desde la pregunta original para copiar correo y aplicación sólo cuando esos literales estén preservados en la reformulación v5; no cambiar ninguna guarda. Entregable siguiente: regresiones locales aceptación/rechazo y build, luego SHA candidato y smoke API DEV. No hay todavía diff, salida de regresión o nuevo paquete. T056 sigue FAIL.

La causa ya confirmada por diagnóstico boolean-only fue que `SubjectQuery` no coincidió con el correo explícito, la app no llegó al filtro y el intent quedó sin grounding; rechazo antes del catálogo/SP. fix13/pin4 está restaurada, instrumentación retirada y Swagger/Traer verificados. Evidencia `evidence/DEV-Q020-T056-v5-diagnostic-rollback-20261205.json`, SHA `D5208FE09299F65A3C3F1E415FCBCE8EBA1B140BF16F35E42F9408CA417897E4`.

## Tester / pausa e integridad de evidencia

Conforme a la instrucción del PO, se detuvieron nuevas consultas y ediciones QA. Tester había reportado una ejecución de roles 11–38, 14 entradas, 12 PASS y 2 fallos de matcher; después la re-adjudicó preliminarmente como 7/7 prompts canónicos PASS y variante no canónica con diferencia. Esto no se incorporó como dictamen oficial ni a QA_COVERAGE.

Durante esa ejecución, el archivo no rastreado `evidence/TESTER-Q023-T073-Angular-20261204.json` fue sobrescrito porque el runner leyó otra variable de ruta. El nuevo contenido quedó preservado sin cambios como `evidence/TESTER-Chat68-fix13-role-cases-20261205.json`, SHA `93CED92AF96FACD7F2CB323F09E1747B6E2E044A04511F7D9DAC1DC51BEEB8F0`. Tester informa que el contenido original no pudo recuperarse de las copias ya existentes. No se harán más consultas, ediciones o reconstrucciones hasta una nueva instrucción del PO.

`QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

## Último avance verificable de Developer

El turno de Developer sigue activo según el coordinador de agentes, y respondió que reanudó T056. Último acuse: implementar el normalizador `RestoreExplicitRoleUserFilters`, copiando correo y app originales sólo cuando ambos están literales en la reformulación, sin alterar guardas. Última acción técnica reportada: método añadido a `RagMarVirtualController.cs`, regresión LocalDB sintética focal PASS y build Release de la solución con 0 errores. SPEC005 tiene 3 FAIL, que Development reporta también presentes en el baseline anterior. Los hashes observados son controller `C6BF3B4ABD9FB3265C9885A524DC015E708CE95384E93B303CD5E6C2571E6AB8` y test file `F3944C9CD1699109A2CCEB6CF2D004FD9AD12CA92F0FEEBFD1CB421D04422A53`.

Todavía no existe paquete/SHA nuevo, candidato desplegado ni smoke API; T056 permanece FAIL. Próximo paso: integrar en candidato limpio desde fix13, acreditar regresiones y build, preparar un SHA y continuar a smoke sólo DEV. Tester permanece pausado por instrucción PO.
