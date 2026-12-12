# TEST-007-LIVE-003 — búsqueda por código, referencia y reset

**Fecha/zona:** 2026-12-08T01:11–01:12:45-06:00, America/Mexico_City. **Productor:** Tester raíz, navegador integrado2/pestaña1 del mismo chat. API esperada B55FB8C8DF26D31C0F31B8E542A7B1DBD8ADF9A9D331DD8CCF973F2B44E4ED97 según despliegue Development; frontend proveedorR3 manifest6DD720FA… con página/servicio/auth reales. SQLF906 sin cambio. El digest runtime no se observó por Tester; los digests de exportación de build no se presentan como inspección del contenedor.

## Recuperación del medio

La inactividad reinició el kernel CUA antes de ejecutar el primer goto. Enlazar la pestaña1 devolvió timeout de Emulation.setFocusEmulationEnabled antes de las acciones. Se leyó documentación browser-troubleshooting y el inventario: IAB2/1 seguía disponible; el error Native apps no implicaba desconexión de IAB. Se creó una pestaña temporal8 del MISMO navegador, que mostró el login vacío. No se introdujeron credenciales, no se transfirieron tokens/almacenamiento y no se usó otro navegador. Después `cua.getTab('1')` recuperó la sesión existente y AX/DOM; se navegó esa pestaña a la ruta aprobada de integración. Pestaña8 cerrada. No se registra una nueva autenticación.

Fuente AuthSessionService confirma refresh en sessionStorage por pestaña; una pestaña nueva no constituye una repetición de la sesión existente. No se accede a los valores de ese almacenamiento desde CUA.

## Consulta exacta y respuesta propia

La ruta `/spec007-integration` mostró Administración de accesos e instrumento inicialmente DISARMED. Primera historia list200. Se envió exactamente:

`busca la compañía S007_3963e2883a364d54af3afc176879ec39_NEW`

Mismo texto que falló en751. La respuesta renderizó «Compañías disponibles» y una referencia seleccionable de `SPEC007 3963e2883a364d54af3afc176879ec39 New company`. Metadatos saneados de ESE envíoAngular, leídos del output visible del proveedor revisado:

| Campo | Observado |
|---|---|
| secuencia / ruta |2 / chat |
| serverHttpStatus / clientHttpStatus |200 /200 |
| intent |COMPANY |
| agentCalls |0, header real X-Faro-Agent-Calls |
| filtro solicitado |companyCode S007_3963E2883A364D54AF3AFC176879EC39_NEW; patrón público normaliza escritura del diagnóstico |
| origen / coincidencia pública |explicit_public_pattern /true |
| filtro efectivo |NO_DISPONIBLE, el contrato no lo publica como campo |
| fase / pérdida |response /claimedfalse, committed200Observedfalse, droppedfalse |
| estado del instrumento |DISARMED |

No se atribuye el filtro efectivo a partir del texto; la referencia renderizada y la selección puntual completan el resultado funcional. La comprobación de base previa/posterior acredita que esa compañía no tenía vínculos; no se exigió asignar aplicaciones para encontrarla. QUERY-007-002 CORREGIDO Y RETEST FOCAL PASS enB55. Los pares del PO, incluido TURNNO y usuarios, siguen por separado.

## Referencia independiente del plus

Se seleccionó el botón de la referencia de la compañía y apareció «Insertar … en la consulta». Se preparó `Antes  después`, cursor DOM6/6; insertar produjo exactamente `Antes SPEC007 3963e2883a364d54af3afc176879ec39 New company después`, cursor58/58 y foco en el textbox. La traza siguió con3registros: historyList/chat/historyList, sin nuevo envío/confirmación. Se vació el borrador sintético y se pulsó Desarmar. SubcasoCOMPANY de AC21 acreditado; no satisface las otrascinco entidades ni el padre21 completo.

## Limpieza propia y comprobación independiente

`verify-after-code-query.json` PASS/ExpectedNewCompanyCount1 antes de limpiar. `Invoke-Spec007DevFixture.ps1 -Mode Reset` con el manifiesto exacto de Run3963e288… produjo PASS/StateRESET, registro `reset.json`. No se omitieron guardas ni se borró por prefijo. El manifiesto conserva IDs para comprobar ausencia.

Tester revisó y cotejó el lector final Developer `Assert-Spec007DevResetBaseline.ps1` SHA768524BC4150D2DD3C3CBE6D6FEE3950DB577D817E3346E89CF97CFD73555BA1: solo SET/SELECT/ChatAssert, encabezados selectivos y parámetros; no API ni DML. Lo ejecutó en PS5.1 a01:12:45.844788-06:00. `final-baseline.json` PASS: destino/SET7/manifiestoRESET/actor correctos, GeneralCompanies5, CompanyApplications10, compañías/vistas/operaciones/vínculos propios0, digestCompanyApplications original intacto, manifiesto sin cambios. El historial QA normal se conserva; no se afirma borrado de conversaciones/mensajes.

El fixture007 de esta jornada queda cerrado/restablecido. No reutilizar sus helpers de confirmación después de RESET ni mezclar este manifiesto con una nueva prueba postcommit/carrera. La relación temporal de A-SIN es otro fixture; permanece hasta sus comprobaciones WEB pendientes.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Nuevo fixture para AC16 | Tester raíz | Basal5/10/owned0 acreditado; espera candidata final de filtros | Nueva captura/manifiesto propios y one-shot postcommit, luego cleanup |
| Pares/regresión006 | Tester raíz | DatasetAPP_A verificado; literal globalusuarios acotado | Misma candidata/observación pública y ninguna enumeración de usuarios reales |
| Carrera Code/Name | Developer fixture → Tester | Preparación separada, sin DEV todavía | Entregar instrumento guardado y ceder ventana exclusiva después de AC16 |
| Conciliar seguimiento | Coordinator |16AC/28Tasks, fixture anterior restablecido | Conservar fuentes/capas/pendientes, sin pase global |
