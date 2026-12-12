# T019-TCP — segundo gate de arranque, sin navegación

Fecha: 2026-12-11 (America/Mexico_City).

Se intentó una vez el arranque estándar `npm --prefix MarVirtualWeb start`. Salida: exit 1, `Error: Port 4200 is already in use. Use '--port' to specify a different port.` Angular no anunció ready. Se detuvo el trabajo en el gate; por instrucción no se consultó estado TCP ni se inició preflight/GET. No se inició proceso del equipo en esta tentativa y no hay nada que detener. No login, negocio, API, SQL, fixtures, método alterno ni retry.

La navegación autorizada no se realizó en esta tentativa. El mensaje del servidor vuelve a reportar conflicto de puerto; la causa/propietario continúa sin verificar, y no se afirma relación con la lectura puntual anterior que no encontró endpoint TCP.