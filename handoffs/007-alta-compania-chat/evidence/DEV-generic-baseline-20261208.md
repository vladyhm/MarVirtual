# SPEC007 — lector final genérico posterior a Reset

Fecha: 2026-12-08, America/Mexico_City. Responsable: Developer frontend. Preparación solicitada por Coordinator para el nuevo fixture P-FAULT; no se ejecutó DEV.

## Entrega

Fuente separada: `specs/007-alta-compania-chat/tests/Assert-Spec007DevResetBaselineGeneric.ps1`, SHA **`268D5546657D17BA8E362F2B2A88DAA82A1079D7A5D1B840140CC207190BA2FB`**.

El original `Assert-Spec007DevResetBaseline.ps1` permanece intacto, SHA `768524BC4150D2DD3C3CBE6D6FEE3950DB577D817E3346E89CF97CFD73555BA1`. No se modificaron proveedor R4, servidor4200, fixture, carrera, cuentas, autorización, configuración o SDD.

El nuevo helper acepta Mode Assert/SyntheticSelfTest, ManifestPath y OutputPath. Ya no fija Run396: deriva el RunId no vacío desde el manifiesto y exige SchemaVersion1/Spec007/StateRESET, destino Dev/127.0.0.1,11433/MarVirtualDb_Dev. Ambas rutas JSON deben estar bajo evidence007; bloquea escapes, carpetas hermanas, drive-relative, ADS, reparse points existentes y sobrescritura. Vuelve a validar el destino de evidencia antes de crear el archivo nuevo.

## Guardas y lecturas

- Siete semillas y candidata: ocho IDs válidos/únicos, Code/Name con prefijos exactos del Run y límites50/100; candidata con sufijoNEW, Id/CreatedAt registrado, LoadedAtUtc y LastVerification coherentes. La fuente del fixture acredita que Verify1 guarda ese Id/CreatedAt. La lectura posterior no pretende reconstruir el registro ya borrado: requiere la metadata previamente acreditada y el manifiesto RESET conservado.
- Identidad y flujo no vacíos, vistas/operaciones con GUIDs válidos y listas sin duplicados. Digest original de CompanyApplications con formato SHA256 válido; se usa la propiedad oficial `CompanyApplicationsDigest` guardada antes de Load.
- Reutiliza el lector selectivo autorizado: `# Usuario ADMIN portal FARO (QA)` únicamente userName; `#DB development` únicamente userName/password. Nunca pide o emite valores. Las credenciales viven solo en memoria y se limpian al finalizar.
- Destino/principal fijos y efectivos comprobados, sin elevación; siete SET inicializados y verificados. Resuelve A-CHAT/ELFARO y los coteja con el manifiesto. Conserva el control oficial `MARVIRTUAL.Chat_AssertFaroAdmin` de lectura y verifica propiedad de la conversación directamente en ChatConversations.
- Solo SET/SELECT y ese control oficial: OwnCompanies0 por IDs **o** Code/Name exactos; OwnViews0 por IDs y conversación propia; OwnOperations0 por IDs, ViewIds propios y conversación; OwnCompanyApplications0 por los ocho IDs. Sin LIKE ni borrados por prefijo.
- Exige baseline5/10 y digest completo de CompanyApplications igual al original. Rehash del manifiesto al terminar; cero reparaciones o limpieza automática. Salida solo alias/agregados/booleanos; sin códigos, nombres, correos, IDs privados, digest de datos o secretos.

## Verificación técnica realizada

Parser sin errores. `SyntheticSelfTest` PASS en **PowerShell5.1.26100.9818**, exit0: dos Runs aleatorios distintos aceptados, 16 guardas negativas de manifiesto, cinco de rutas, path existente/no sobrescritura y lector selectivo con datos sintéticos. `SecretRead=false`, `SqlOpened=false`, `ApiCalled=false`.

El primer selftest detectó que GetFullPath de .NETPS5.1 rechazaba ADS antes de devolver nuestro código saneado; se encapsuló esa excepción y el selftest final pasó. La guarda de reparse está implementada; no se creó un enlace/junction real durante esta preparación y el resultado lo declara. No se eleva ese control estático a una prueba de filesystem ejecutada.

La auditoría de literales SQL no encontró DML/DDL/permisos ni EXEC ajeno a la aserción oficial. Copia exacta de la fuente, selftest y receipt con SHA están en `DEV-generic-baseline-20261208/`. No se accedió a SECRET, SQL, API o Browser.

## Comando de Tester raíz tras Reset

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Assert-Spec007DevResetBaselineGeneric.ps1 -Mode Assert -ManifestPath handoffs/007-alta-compania-chat/evidence/TEST-live-recovery-20261208/fixture-manifest.json -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-live-recovery-20261208/final-baseline-generic.json
```

Ejecutar únicamente después del Reset exacto, bajo exclusividad y preflight de Tester. OutputPath debe ser nuevo. Se rechaza un manifiesto no RESET, CandidateId/metadata pendiente, conversación no propia o invariantes incorrectas; un fallo emite un código saneado y no crea un resultado PASS. El selftest no acredita el estado real DEV.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar y ejecutar lector final | Tester raíz | Fuente y PS5.1 selftest acreditados; DEV no ejecutado por Developer | Tras Reset del Run nuevo, Assert con su manifiesto y salida nueva |
| Conciliar cleanup | Coordinator | Depende del resultado real de Tester | Registrar baseline5/10/owned0/digest y mantener límites reales |
| Conservar proveedores | Developer | R4/original/fixture/carrera intactos | No ejecutar DEV ni cambiar fuentes sin hallazgo o despacho |
