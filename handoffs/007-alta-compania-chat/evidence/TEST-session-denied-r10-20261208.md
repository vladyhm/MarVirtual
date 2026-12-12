# UX sesión denegada — prueba propia IAB r10

2026-12-08T02:13-06:00, America/Mexico_City. Tester raíz, IAB2/tab9 temporal ya cerrada. URL `http://127.0.0.1:4222/administracion-accesos?scenario=session-denied&candidate=r10`, proveedor MOCK, no SECRET/API/SQL/login reales. BuildmanifestB885F9937E89363B0F276399D0C293573BF07A32E496839F496DE36A90FB2E95, main018B3C…/stylesD83Aidéntico.

Abrió historial sintético, «+», Enviar: READY `QA007`/`Compañía sintética de QA`, dos botones habilitados. Aceptar produce401sintético. Observado aviso exacto `La sesión de prueba ha vencido. No se confirmó el alta.`, ambos controles disabled, éxito0. Contadores visibles history2/open1/send1/view1/confirm1/status0/reject0/writes0. No se hace recuperación automática ni se muestra éxito tras esa denegación.

PASS de UX E-UI, no expiración natural E-DEV ni token de la sesión del IAB. Complementa la frontera real del broker normal, que todavía espera resultado. No promueve por sí solo AC14. Cierre del servidor4222 encargado a Developer por su sesión exacta65399, preservando4200.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
|Cerrar4222|Developer|QA propia completada/tabcerrada|Detener sesión exacta y acreditar listener0|
|Verificar expiraciónreal|Tester raíz|E-UI PASS, E-DEV pendiente|Esperar resultado JWT normal y verificar invariantes/cleanup|
