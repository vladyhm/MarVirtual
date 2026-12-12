# Coordinación — causa caso49 y acción correctiva — 2026-12-05

**Candidata activa:** fix23/pin5, API package SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`. El candidato fix25 de caso48 sigue local y sin paquete/despliegue.

## Causa confirmada

Development reprodujo en harness local sintético que la consulta «¿Qué usuarios están habilitados en esta aplicación SPEC005PQA Aplicación A?» captura `ApplicationQuery="esta aplicacion spec005pqa aplicacion a"`. La función `TryResolveEnabledApplicationUsersQuestion` normaliza la frase completa y su patrón no admite el deíctico «esta» después de «en». `CanonicalizeApplicationQuery` conserva el valor capturado; el repositorio lo enlaza a Dapper sin cambios. El SP filtra por igualdad exacta contra el nombre/código, así el prefijo extra produce cero filas. Con el nombre exacto registrado el harness obtiene dos memberships y la proyección muestra dos ítems. La causa queda reproducida y es coherente con el FAIL de Tester (0 vs 2).

Evidencia Development: `DEV-Chat68-case49-fix23-local-repro-20261205.md`, SHA `7BEA743D4D5F546EDF79106FEE9415C810C12FEF44F914B062954E3D93982EEA`; evidencia de preflight live read-only previa: `DEV-Chat68-case49-sql-readonly-20261205.md`, SHA `2F1350FD052A4E3C47CB1784CD5E2BCF5259502364021C01872036B17484F6AC`. Tester conserva FAIL focal sobre fix23 en TEST-006-076, evidencia adjudicación SHA `4E4A0858EAC6300ECD9063FF8EE8A1F3485B487418F6ED523BA2499D92534F65`.

## Handoff autorizado

**Responsable:** Developer. **Base de trabajo:** copia aislada ya validada de fix25, derivada de fix23; fix23 continúa como única candidata activa. Corregir el parser para reconocer «esta aplicación» en ese patrón y pasar únicamente el nombre/código real capturado, sin normalizar identificadores registrados. No tocar SQL/SP, datos, fixtures persistentes, permisos ni UI.

**Regresión focal esperada:** consulta por nombre visible con «en esta aplicación» devuelve `APPLICATION_USER/RIGHT_TO_LEFT`, los dos memberships sintéticos esperados, Foundry=0; consulta por código exacto devuelve el mismo conjunto. Añadir la forma existente «en la aplicación» como control para asegurar que permanece igual. Mantener además regresiones Q-011 email-only de fix25: tipo/ID y filtros intactos, correo sólo en ficha/inserción, y click sin envío.

Antes de empaquetar, Developer debe pasar build y pruebas focales combinadas y revisar las 3 fallas de la suite SPEC006 local reportada (70 PASS/3 FAIL), demostrando que no son regresiones introducidas. Si falla cualquier gate, no empaquetar ni desplegar. Si todos pasan, preparar candidata integrada con SHA propio, desplegar sólo a `mantarraya-dev` bajo autorización DEV vigente y hacer smoke API normal de casos48 y 49. Luego Tester hace retest Angular independiente de ambos casos sobre esa misma candidata. Hasta ese dictamen, ambos mantienen su estado FAIL.

**No cambia el estado de cierre:** `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; no combinar resultados fix23 con el candidato integrado.
