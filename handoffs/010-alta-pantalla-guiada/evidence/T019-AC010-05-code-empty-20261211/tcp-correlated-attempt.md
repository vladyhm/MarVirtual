# T019 — intento de diagnóstico TCP correlacionado

Fecha: 2026-12-11, America/Mexico_City. Se recibió e inició la tarea de correlacionar un GET con el estado TCP del puerto local 4200.

El comando estándar `npm --prefix MarVirtualWeb start` terminó exit 1 antes de levantar Angular: `Port 4200 is already in use. Use '--port' to specify a different port.` No hubo build/watch ready ni listener iniciado por este intento. Para no enviar la navegación a un listener no identificado, no se ejecutó preflight ni GET; no hay etapa, status ni handshake que correlacionar.

La única observación TCP disponible fue una lectura local filtrada al endpoint 4200: netstat, a las `2026-12-11T15:45:20.2576411-06:00`, no mostró filas TCP cuyo endpoint local terminara en `:4200`. `Get-NetTCPConnection -LocalPort 4200` falló con `MethodInvocationException` y no devolvió estado. Esta diferencia no permite inferir el proceso que ocupó el puerto durante el arranque fallido ni concluir que hubiera o no listener al momento del error. No se consultaron otros puertos ni procesos, no se envió tráfico y no se reintentó.

Estado: T019-LOGIN-DIAG bloqueado antes de GET, por conflicto reportado al iniciar Angular. No hubo login, navegador, fixture, API de negocio, SQL ni cambios. Para continuar se requiere resolver el conflicto del puerto 4200 y una nueva autorización para el único intento oficial correlacionado.