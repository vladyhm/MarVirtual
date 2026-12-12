# TEST-007-LIVE-004 — pérdida real de respuesta postcommit

**Fecha/zona:** 2026-12-08T01:24–01:31-06:00, America/Mexico_City. **Productor:** Tester raíz del mismo chat, IAB2/pestaña1, Angular real4200/ruta spec007-integration → API compartidaDEV → SQLDEV. Candidata esperada B0FE986A9F31A88E0F5581C1121486CCB8D2D3C480903EF76004B3721CFD9B8C según EnviarDevelopment; SQLF906. RuntimeimageDigestNO_VERIFICABLE; no se confunde un digest de exportación con inspección del contenedor. ObservadorR4 manifestF1150714F2BD66AA3753A6EA5B6D78B4C92E79DEEFB182E86C44F048BA93D55C revisado. No otraAPI, browser, cuenta o permiso.

## Preflight propio y preparación

Tras reinicio automático del kernel por inactividad, el primer código no se ejecutó; se reencadenó la pestaña existente con cua.getTab. AX/DOM funcionaron sin otro login ni transferencia de sesión. Observador DISARMED/historial200. Activar plus preparó comando y Enviar inició nueva captura. Datos públicos de resumen:

- Conversation307c433e-f36b-1410-89c5-007abd9c3a9b.
- Viewb9c61e3f-ca7a-4ffc-9ec1-95390026eb7e.
- Operation44d8802f-0456-4a12-ad97-19446782020b.
- CAPTURING1 → READY2.

AssertConversation propio PASS en preflight.json: A-CHAT/ELFARO/CHAT/target/principal/SET7, propietario y SPGetConversation aprobado. Load propio PASS en load.json, baseline5/10 y siete semillas. NuevoRun2c4bf8c8-ae94-495f-905c-bc63a4fb8dc3; manifiesto distinto del Run396 ya cerrado. Código `S007_2c4bf8c8ae94495f905cbc63a4fb8dc3_NEW`, nombre `SPEC007 2c4bf8c8ae94495f905cbc63a4fb8dc3 New company`.

Enviar ambos campos produjo resumen exacto READY2, sin truncar ni pedir ID. Se limpió únicamente la traza del proveedor y se armó el control visible para la siguiente confirmación; el primer innerText inmediato todavía mostraba DISARMED antes del render. Esa lectura transitoria no se usó como prueba del armado: el siguiente AX mostró CLAIMED y la traza claimedtrue. No se repitió el clic ni se provocó otra aceptación por esa lectura.

## Confirmación, pérdida y recuperación observadas

Se pulsó Aceptar una vez. AX mostró Guardando y ambos controles disabled. El proveedor solo oculta la entrega después de recibir200/COMMITTED/nuevo/no-replay con IDs/revisión iguales al request y capacidades falsas, según fuente revisada y sus pruebas de scope. La traza visible del MISMO flujo real contenía exactamente estas dos solicitudes tras limpiar:

| secuencia/ruta | HTTPservidor | HTTPcliente | fase | claimed / committed200Observed / dropped |
|---|---|---|---|---|
|6 /confirm |200 |0 |response_lost |true /true /true |
|7 /status |200 |200 |response |false /false /false |

Intent y AgentCalls null en estas rutas: no se infiere un cero ausente ni se atribuye intervención de Foundry. La prueba simula pérdida en adaptador cliente DESPUÉS de recibir el resultado real; no es un timeout ambiguo ni un mock de persistencia. El instrumento no inicia solicitudes ni reintenta por su cuenta. El flujo de producto consultó Status y recuperó el resultado comprometido.

Mensaje exacto mostrado por Faro:

> Compañía SPEC007 2c4bf8c8ae94495f905cbc63a4fb8dc3 New company (S007_2c4bf8c8ae94495f905cbc63a4fb8dc3_NEW) registrada. No se asignaron aplicaciones ni accesos.

Resumen0 y aviso de error de resultado no confirmado0; estadoDROPPED. Se pulsó Desarmar y se esperó DISARMED confirmado en AX. No hubo otroCONFIRM/BEGIN ni mensaje de duplicado por recuperar la misma operación.

Verificador propio verify-after-recovery.json PASS/ExpectedNewCompanyCount1/FlowOwnershipCheckedtrue: una fila activa exacta, resultado vinculado a la operación/candidato, controles y huella de vínculos intactos, cero asignaciones. La combinación respuesta200COMMITTED validada antes de omitirla, Status real y verificación SQL acredita el punto postcommit y la unicidad; no se deduce del mensaje solamente.

**AC16 PASS E-DEV + E-ISO.** E-ISO previo propio sigue acreditado, sin repetirlo. Este caso ya cubre la recuperación Angular→API→SP→DEV requerida por la matriz. No es equivalente al replay secuencial anterior; aquí la pérdida ocurrió antes de entregar el primer resultado al flujo cliente.

## Reset y lectura final independiente

Reset exacto del nuevo manifiesto PASS/StateRESET a01:26:07, reset.json. No se usaron prefijos ni se omitieron guardas. Tester revisó el lector genérico separado `Assert-Spec007DevResetBaselineGeneric.ps1` SHA268D5546657D17BA8E362F2B2A88DAA82A1079D7A5D1B840140CC207190BA2FB: paths evidence/Spec007/RESET/Run derivado/8IDs y metadatos previamente verificados, owner de conversación, SET7/SELECT/ChatAssert, sin DML/API ni valores de credenciales en salida. Original768524… intacto.

Ejecución propia PS5.1 a01:31:06.9306905-06:00, final-baseline-generic.json PASS: destino/SET7/actor/manifiesto/conversación correctos, negocio5/10, compañías/vistas/operaciones/vínculos propios0, digest original de vínculos intacto/manifiesto sin cambios. Se conservan los históricos normalesQA. La relación temporal negativa es otro fixture todavía necesario para WEB; no se retiró por este Reset.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| CarreraAC17 | Tester | Basal5/10/owned0 confirmado; espera ajuste de anchor/revisión | Dos rondasCode/Name con dosclientes y Reset propio |
| CaducidadAC14 | Developer / Tester | JWTnormal medido900s, operación900s | Preparar vencimiento natural sin modificar autorización, reloj o configuración |
| Regresión y consolidación | Tester raíz / Coordinator |19AC porcapas, no24PASS | Continuar casos disponibles y conservar límites de WEB/usuariosGoogle |
