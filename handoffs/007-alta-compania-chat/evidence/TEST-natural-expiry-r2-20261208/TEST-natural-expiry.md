# AC14 — expiración natural y denegación real

2026-12-08T02:33-06:00, America/Mexico_City. Productor: Tester raíz en Tribu07. API paquete0693DBFBB7AA22B292397E17AB831F2D6A1C72B78FD6DFDF8F5742881A1D4DEF; SQLF906; Angular4200/R4 F1150714…; helperE486080AABE65A1CC55E55F91C6FA68157AED84F704C1D7242BA3C16FAA44F8D/PS5.1. No nuevo despliegue/cambio de reloj/auth/permisos/Google/SQL para esta prueba.

## Evidencia y secuencia real

1. Login normal A-CHAT200 y my-screens200 con identidad/aplicación/CHAT acreditados. JWT privado solo en memoria. Exp normal02:26:22-06:00; tolerancia300s por fuente/ensamblado local acreditados, margen30s. No se presupone que logout revoque JWT de acceso.
2. IAB creó BEGIN nuevo, lectura propia de owner/ChatAssert/SET7PASS; Load7semillas nuevas Run e4a9f716-953f-4157-81b7-34847286d24b. Captura real→READY2 exacto antes del exp; Verify0PASS, target atómico02:19:03 con manifiesto/hash/IDs públicos. `ready-ui-observation.json`, `ownership-preflight.json`, `load.json`, `verify-before-expiry.json`, `ready-target.json`.
3. Helper leyó target UNA vez y verificó owner/resumen/operación actuales, vigentes, candidata0, sin vínculos, proveedor/SET7; esperó hasta02:31:52. Sin token en archivos/argumentos/reportes ni creación de operaciones desde helper.
4. Mismo JWT normal envejecido: GETmy-screens401. SQL acreditó READY2 aún vigente/inmutable; UN CONFIRM con ese mismo JWT devolvió401. Operación siguió READY2, candidata porCode/Name0, asignaciones0 y huellas de8tablas exactamente iguales. Logout200. `result.json`: PASS, todos Checks true, ConfirmCalls1, SqlDmlIssued=false.
5. IAB de sesión normal distinta canceló el resumen actual: reject200, mensaje `Alta de compañía cancelada. No se guardó ninguna compañía.`, summary0, instrumentoDISARMED. Verify0→Resetexacto→lectornegativo418Dindependiente propioPASS02:32:26.6349016-06:00. Negocio5GeneralCompanies/10CompanyApplications, propias compañías/vistas/operaciones/vínculos0, candidata porCode/Name0, digestoriginaligual, manifiestoRESET. `verify-after-expired-confirm.json`, `reset.json`, `final-baseline.json`.

## Dictamen y límites

AC14 PASS por capas: resumen Angular real + transición/rechazo servidor E-DEV sobre esa misma propuesta + UX401 propia IABr10 (TEST-session-denied-r10-20261208.md), con aviso/controles revocados/confirm1/status0/writes0/éxito0. La sesión del JWT API y la del IAB son DISTINTAS. No se afirma que la sesión IAB haya caducado ni que fuera un único clic de recorrido end-to-end; el IAB normal seguía READY a02:26 y se usó después para cancelar. No se probaron ambas alternativas revocación/expiración en DEV, la matriz pide «o». E-ISO ya acreditó revocación del mismo owner403/0.

El primer intento BCE falló por aritmética del instrumento ANTES de expiryGate/CONFIRM. Su result original y su Reset/basal propio están en TEST-natural-expiry-20261208; no se borró ni convirtió en PASS. E486 corrige ese defecto, prueba la aritmética y su retest real sí alcanzó todos los gates. No es un fallo del producto ni una excusa para omitir AC14.

La relación temporal A-SIN/ELFARO de PO021 es otra fixture, conserva roles0 y permanece pendiente del negativo WEB. No se afirma que esta limpieza la haya retirado ni se usa el lector de compañías para probarla.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
|ConsolidarAC14/T022/T035|Coordinator / Tester|Real401/invariantes/UXporcapas yResetpropiosPASS|Actualizar23/24 con límites explícitos|
|AC06negativoWEB|Tester / Developer|APInegativoPASS, entradaWindows pausada|Reanudar capacidad nativa del mismo Browser sin pedircredenciales|
|RetiroAUtemporal|Developer|Después de TODOSloscasosnegativosWEB|Resetexacto por manifiestoPO021 y salida0|
