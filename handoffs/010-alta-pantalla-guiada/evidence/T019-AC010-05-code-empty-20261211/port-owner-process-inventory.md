# T019-PORT-OWNER — inventario local de procesos

Fecha de observación: `2026-12-11T15:46:33.0526008-06:00` (America/Mexico_City).

Se consultó solo el inventario local `Get-Process`, filtrado por nombres `node` y `ng`; el resultado fue `NO_NODE_OR_NG_PROCESS_IN_LOCAL_INVENTORY`. No se inspeccionaron command lines, puertos, sockets, servicios ni procesos ajenos a ese filtro. No se inició/detuvo ningún proceso y no se emitió tráfico.

El error exacto registrado al intentar iniciar Angular fue `Port 4200 is already in use. Use '--port' to specify a different port.` La observación de procesos ocurrió después y no encontró un proceso que permita explicar esa colisión. No existe evidencia confiable que vincule un nombre/ID a la ocupación momentánea del puerto. El snapshot netstat anterior, filtrado al endpoint local 4200, no tuvo filas; por ello no se atribuye ownership ni se infiere qué ocupó el puerto. La causa queda indeterminada.

No se repitió el intento anterior ni se consultó nuevamente el puerto. Para identificar ownership haría falta que el conflicto ocurriera mientras un método local fiable de inventario relaciona socket/puerto y PID; esa captura queda fuera de esta lectura puntual.