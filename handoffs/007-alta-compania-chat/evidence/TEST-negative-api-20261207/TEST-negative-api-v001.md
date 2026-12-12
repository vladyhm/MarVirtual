# Reporte Tester — control negativo API DEV SPEC007

**Ejecución:** TEST-007-NEGATIVE-API-001, L3, 2026-12-07T23:43-06:00, America/Mexico_City. **Productor:** Tester `tester_spec007_provider`, mismo chat. **Asignación:** Coordinator autorizó explícitamente esta comprobación NO WEB de AC06 y denegación directa, con helper concreto y membresía temporal PO-021 vigente. No es prueba de Google ni recorrido IAB. No se usa sesión de Developer/PO ni se retira la membresía temporal.

**Entorno/candidata del handoff:** Faro proxy `http://localhost:4200/api`, API tar751 (`751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294`), SQLF906. El helper no observa el SHA de imagen remota; la atribución a ese paquete procede del handoff Developer/Coordinator, no de una comprobación remota adicional de Tester.

## Preflight propio, antes de la prueba

`TEST-negative-api-20261207/preflight.json` registra verificación propia main/HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, selector007, shell local `/login` HTTP200, recurso y salida nueva; no interpreta la shell200 como autenticación. Se revisó el helper `specs/007-alta-compania-chat/tests/Invoke-Spec007NegativeAccountPostSetup.ps1`, SHA `4A4CB47CC12822C07A93ABA3C07569E686493E1083AEABAD60A0E42295F3080F`.

La fuente consume únicamente las claves necesarias de las secciones exactas A-SIN-CHAT y `#DB development` en memoria. Usa login normal ELFARO por proxy fijo; no crea usuarios/roles ni cambia autorización. El lector SQL inicializa SET7 y comprueba en la conexión `MarVirtualDb_Dev|marvirtual_dev|marvirtual_dev` antes de consultas SELECT. OutputPath está acotado a evidence007, no admite sobrescritura y escribe de forma atómica. Logout normal se intenta en finally si el login produjo refresh token. No se pasaron secretos por argumentos ni se devolvieron valores/tokens/correos. El SQL autenticado propio se acredita por la guarda efectivamente superada dentro del helper, antes de intentar login, no por la inspección estática.

**Límites del instrumento:** solo compara conteos `GeneralCompanies`/`CompanyApplications`; no fingerprints de filas, pertenencia, contenido ni operaciones/vistas. No se afirmarán esos invariantes por identidad. Su exit0 no implica PASS: Tester comprueba también `Passed` y `FailureType`.

## Primera ejecución propia y bloqueo de preparación

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007NegativeAccountPostSetup.ps1 -Producer Tester -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-negative-api-20261207/result.json
```

**Resultado:** BLOCKED antes de obtener respuesta al login; `Passed=false`, `FailureType=RuntimeException`, LoginStatus/MyScreens/list/view/logout sin valor, `LogoutAttempted=false`. El script produjo salida y devolvió0; el control externo de Tester terminó1 al detectar Passed=false. No se atribuye una respuesta HTTP al login que no se observó.

| Comprobación de la primera ejecución | Estado | Evidencia propia |
|---|---|---|
| Lector SQL autenticado y guardas de destino/principal | PASS preparación | `result.json`: lectura antes/después completa, solo permitida tras la guarda del helper |
| Conteos de negocio antes/después | PASS limitado | GeneralCompanies5/CompanyApplications10 en ambas lecturas; no demuestra contenido/identidad |
| Aplicación de la entrada A-SIN-CHAT | PASS preparación | `ApplicationCodeMatched=true`, sin publicar su usuario o contraseña |
| Autenticación A-SIN-CHAT | BLOCKED | LoginStatus=null, fallo del instrumento antes de observar respuesta |
| Autorización CHAT y denegación directa/ausencia de sesión | No ejecutadas en este intento | MyScreens/list/view sin estado; no se declaran403/401 por inferencia |
| Cierre de sesión | No aplicó en este intento | No se acreditó sesión emitida ni hubo refresh token para finally logout |

**Diagnóstico sintético independiente:** un proceso nuevo `powershell.exe -NoProfile`, versión5.1.26100.9818, devolvió `HttpClientTypeAvailable=false` y `HttpRequestMessageTypeAvailable=false`. La fuente solo carga System.Data y usa `[Net.Http.HttpClient]` sin carga explícita de System.Net.Http. Esto explica una dependencia no preparada en el proceso limpio; se informó a Coordinator y Developer para corregir el helper y probar su carga en ese mismo ejecutor. `framework-probe.json` contiene únicamente versión/booleanos. No se cambió shell ni se sustituyó la autenticación para evadir el fallo.

No es fallo de Google, del permiso CHAT o un rechazo confirmado del API. La primera salida se conserva íntegra en `TEST-negative-api-20261207/result.json`, con `console.log`, `execution.json` y preflight. No se editó implementación, SQL, SECRET, AU, DEV_REPORT, SDD ni TEST_REPORT consolidado. Coordinator registrará el defecto de preparación y su cierre tras retest.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Corregir preparación del helper | Developer | Asignado; falta carga explícita del framework en PS5.1 limpio | Snapshot, carga System.Net.Http y smoke sintético `powershell.exe -NoProfile`; entregar SHA nuevo sin cambiar producto |
| Repetir control negativo propio | Tester | Pendiente de entrega corregida | Revisar diferencia/SHA y ejecutar a salida nueva; conservar fallo inicial y separar login de autorización |
| Conciliar cobertura AC06 y pendiente WEB | Coordinator | Control API aún BLOCKED, lectura propia SQL PASS limitada | Mantener resultados reales y no promover este intento a QA WEB ni Google |
