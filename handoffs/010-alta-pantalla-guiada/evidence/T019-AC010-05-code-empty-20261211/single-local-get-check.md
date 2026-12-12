# T019 — GET local de diagnóstico único

Fecha: 2026-12-11, America/Mexico_City.

Se inició `ng serve` con `npm --prefix MarVirtualWeb start`; compiló, entró en watch mode y anunció `http://localhost:4200/`. Se realizó una sola solicitud GET sin autenticación a `http://localhost:4200/login` mediante `Invoke-WebRequest` con la configuración de proxy predeterminada. La petición permaneció pendiente por más de 10 segundos y se interrumpió; no se obtuvo respuesta de PowerShell. Resultado: HTTP status, Content-Type, longitud de cuerpo y marcador del formulario no disponibles. Por ello esta evidencia no distingue entre respuesta HTTP y un bloqueo/espera del cliente local.

Se detuvo Angular inmediatamente después. No hubo login, navegador, fixture, API de negocio, SQL ni cambio de runner/configuración. No se repitió GET, preflight ni conexión. T019 Code vacío permanece bloqueada antes de sesión.

Límite: el comando terminó por interrupción antes de imprimir resultado; no se conserva log HTTP del servidor. No inferir `ERR_CONNECTION_TIMED_OUT` de Chromium para esta solicitud distinta.