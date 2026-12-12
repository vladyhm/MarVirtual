# Preparación del lector basal después de Reset

Fecha acreditada: `2026-12-08T00:47:54.9602910-06:00` (America/Mexico_City), en `DEV-final-baseline-prep-20261208/receipt.json`. Responsable: Developer `developer_spec007_fixture`. No se ejecutó SQL, API ni Browser durante esta preparación.

Fuente nueva: `specs/007-alta-compania-chat/tests/Assert-Spec007DevResetBaseline.ps1`, SHA-256 `768524BC4150D2DD3C3CBE6D6FEE3950DB577D817E3346E89CF97CFD73555BA1`. Copia recuperable y selftest bajo `DEV-final-baseline-prep-20261208/`.

Parser sin errores y SyntheticSelfTest PASS en PowerShell 5.1.26100.9818. Prueba manifiesto RESET válido, rechazo del estado LOADED, rechazo de marcador de compañía ajena y lector selectivo que no consume el password QA. Sin SECRET, SQL o API. No es evidencia de que el ambiente ya haya regresado al baseline.

## Condiciones y comprobaciones preparadas

- Manifiesto fijo `TEST-live-ui-20261208/fixture-manifest.json`, RunId `3963e288-3a36-4d54-af3a-fc176879ec39`, versión 1 de SPEC007 y estado exacto RESET. Se rechaza antes de SECRET si aún no está RESET.
- Requiere las siete compañías y la candidata con sus ocho IDs reales distintos conservados en el manifiesto; Candidate.Id debe haber sido acreditado por Verify1 antes del Reset. Exige marcadores sintéticos del RunId y listas de vistas/operaciones no vacías y válidas.
- Mismo lector selectivo: A-CHAT solo userName y `#DB development` solo userName/password. Destino SQL fijo, principal y base efectivos comprobados; siete SET inicializados y verificados. Actor/app ELFARO resueltos en memoria deben coincidir con el manifiesto y conservar el acceso CHAT oficial.
- Comprueba cero compañías por cualquiera de sus IDs, códigos o nombres exactos del manifiesto. No utiliza LIKE ni prefijos para consultar o limpiar datos. No limpia nada.
- Comprueba cero vistas/operaciones por los IDs exactos registrados y por la conversación/actor/app propios; esto también detecta objetos de esa conversación que hubieran quedado sin trackear. Comprueba cero CompanyApplications para los IDs propios.
- Exige GeneralCompanies=5 y CompanyApplications=10. El digest completo de CompanyApplications debe coincidir con el del fixture antes de Load. No emite el digest ni filas de acceso.
- Exige manifiesto sin cambios durante la lectura. Solo devuelve alias, agregados e indicadores; sin usuario, contraseña, tokens, identificadores privados o texto real.

## Ejecución posterior autorizada

Solo tras conservar evidencia de aceptación/replay y completar Reset propio, bajo la exclusividad asignada por Coordinator:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Assert-Spec007DevResetBaseline.ps1 -Mode Assert -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-live-ui-20261208/final-baseline.json
```

OutputPath debe ser un JSON nuevo bajo evidence. El helper no sobrescribe, no hace login, no llama al API, no ejecuta Load/Reset ni DML y no modifica el manifiesto. Utiliza únicamente SET/SELECT y el control oficial de acceso de solo lectura. Una falla deja un código saneado, no intenta reparar el ambiente. Este lector no verifica que se hayan limpiado otros fixtures, sesiones o historial fuera de los objetos propios de ese manifiesto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Concluir replay y conservar evidencia | Tester / Coordinator | Aún independiente de este lector | Terminar el handoff exclusivo antes de limpieza |
| Reset propio y lectura basal | Ejecutor al que Coordinator entregue exclusividad | Lector preparado; ejecución real pendiente | Reset según manifiesto, luego ejecutar este lector y registrar resultado |
| Conciliar cierre | Coordinator | Solo con resultado real | Conservar PASS/FAIL real, sin elevar el selftest a QA |
