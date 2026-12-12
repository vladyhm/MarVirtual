# Lector basal separado para alta rechazada AC14

Comprobación sintética final: `2026-12-08T01:53:35.6955560-06:00` (America/Mexico_City). Responsable: Developer `developer_spec007_fixture`. Solo preparación: no se leyó SECRET ni se abrió SQL/API DEV; no modifica Race, Angular/R4, autorización o datos.

## Fuente y condición de uso

Fuente nueva: `specs/007-alta-compania-chat/tests/Assert-Spec007DevRejectedFixtureBaseline.ps1`, SHA `418D9A58F126BC624742152670743570B69D918FA733B6E31B0BD333504D4CA9`. Deriva de Generic268D y conserva sus guardas, sin modificar el archivo original. Se usa únicamente para el contrato de fixture cuya candidata **no fue guardada**, después de Reset.

Exige SchemaVersion1/Spec007/RESET, destino y principal fijos, RunId válido, siete semillas con IDs reales distintos y CreatedAt acreditado no posterior al Load. Candidate.Id y Candidate.CreatedAt deben existir como propiedades y ser explícitamente NULL: GUID, cadena vacía, fecha o propiedad omitida bloquean. Los códigos/nombres se ligan al prefijo exacto del Run; la candidata exige los valores NEW originales. LastVerification debe ser igual o posterior a LoadedAtUtc.

El modo real conserva lector selectivo A-CHAT userName y DB development userName/password, destino SQL/principal, SET7, actor/app contra manifiesto, aserción CHAT y conversación existente con propietario exacto. No usa una sesión expirada para esa comprobación de solo lectura.

Consulta los siete IDs y todos los códigos/nombres exactos. Para la candidata agrega una cuenta explícita `Code OR Name`, aunque su ID sea NULL; cualquier coincidencia bloquea con `UNEXPECTED_CANDIDATE_EXISTS`. Los vínculos se buscan también a través de esos códigos/nombres. Exige compañías/vistas/operaciones/vínculos propios cero, basal5/10, digest CompanyApplications original y manifiesto intacto. No hay opción de ignorar una candidata inesperada ni limpieza implícita.

Si una aceptación llegara a crear la compañía, este lector no corresponde: Root debe acreditar Candidate.Id/CreatedAt mediante Verify1, hacer Reset y usar el lector Generic268D de candidata creada. No vaciar esos campos para forzar el lector negativo.

## Pruebas y conservación

Parser sin errores. Selftest final PowerShell 5.1.26100.9818 PASS: dos Runs sintéticos distintos, 22 casos negativos de metadata, cinco rutas inválidas, existencia/no sobrescritura y lector acotado que no consume password QA. Comprueba explícitamente candidata con ID/fecha presentes o campos omitidos, orden temporal de verificación, seed IDs/fecha y pertenencia al Run. El guard de reparse está implementado, pero no se creó una junction para probarlo; así figura en el resultado.

Resultado autoritativo: `DEV-rejected-baseline-selftest-20261208-final.json`, SHA `C7720877737CE63A37DA20C23D48E649024EE22EB8FA31F0BF2901CC5FBDC585`. Se conserva el primer selftest; su contador declaraba 22 cuando aún había 21 mutaciones. Se agregó el caso faltante de CreatedAt omitido y se ejecutó nuevamente: el resultado final tiene 22 casos reales. No se ocultó ni sobrescribió la evidencia anterior.

Originales que deben permanecer intactos:

- Generic: `268D5546657D17BA8E362F2B2A88DAA82A1079D7A5D1B840140CC207190BA2FB`.
- Race wrapper: `1EC4D3E60A0FE9A3EFCC169B88DA177E4EA17E1E35ABEC5A82E2A75192FDAF1E`.
- Race core: `BE9F42B08C2D83D7F607F1D9069979662E62D491514FFB2B969B30FB6EC77DCF`.

Copias y recibo final bajo `DEV-rejected-baseline-prep-20261208/`. Este selftest no acredita todavía el basal DEV ni reemplaza el resultado de Tester.

## Comando para Tester raíz

Solo después de conservar el rechazo, ejecutar Reset del manifiesto negativo y recibir el GO correspondiente:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Assert-Spec007DevRejectedFixtureBaseline.ps1 -Mode Assert -ManifestPath <MANIFIESTO_AC14_RESET_BAJO_EVIDENCE007> -OutputPath handoffs/007-alta-compania-chat/evidence/<CARPETA_AC14>/final-rejected-baseline.json
```

Las rutas pueden ser relativas/absolutas dentro de evidence007; el JSON de salida debe ser nuevo. La salida contiene alias, booleanos y agregados; no perfiles, username, correos, credenciales, tokens o identificadores privados. El helper no invoca API ni ejecuta DML.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar lector negativo | Tester raíz | Fuente/SHA/selftest entregados | Revisar guardas de Candidate NULL y consulta por claves |
| Acreditar basal AC14 | Tester raíz / ejecutor asignado | Requiere Reset del caso rechazado y GO | Ejecutar lector con manifiesto y salida propios |
| Si se creó una compañía | Coordinator / Root | Lector negativo rechazará esa metadata/dato | Verify1, Reset y Generic268D; no ignorar ni borrar evidencia |
