# T056: resultado preflight HTTP 200 con respuesta no validada

Fecha/zona: 2026-12-05, America/Mexico_City  
Responsable: Coordinator  
Estado: no PASS; runtime sigue con pin v4; no se ejecuto Enviar.

El PO ejecuto el preflight desde Mac. La salida saneada confirma EnvironmentCredential, HTTP 200, versionSolicitada 5 y hash de respuesta 172B2D4079B13DDBE7BC8F3D9BAF74347CBD762A9340DACB0E4999A5F1597903. Resultado INVALID_RESPONSE: el helper rechazo un tipo de salida Responses. No se guardo ni expuso el cuerpo.

El codigo del parser productivo permite items message y reasoning e ignora reasoning; el runner solo permite message. Es probable una discrepancia en el helper y aun no un fallo del agente. Development debe ajustar el helper para reflejar la politica del parser API, validar solo output_text de message, conservar el contrato JSON y devolver metadata saneada. No modificar API, Foundry, pin, SQL, permisos ni produccion.

Tras la nueva version del helper, PO debe colocar el archivo en Downloads de Mac, verificar el SHA y ejecutar el comando actualizado. Solo contrato JSON valido, accion reintentar y filtros literales preservados habilitan a Development para Enviar y correr smoke. Tester espera el smoke PASS.

T056 sigue FAIL; QA_PASSED=NO; READY_TO_CLOSE=NO.
