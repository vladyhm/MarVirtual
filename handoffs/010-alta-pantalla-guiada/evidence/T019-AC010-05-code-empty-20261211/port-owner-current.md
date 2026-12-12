# T019-PORT-OWNER-CURRENT — lectura local de TCP 4200

Observado: `2026-12-11T15:50:37.4469816-06:00` (America/Mexico_City). Se ejecutó una única lectura `Get-NetTCPConnection -LocalPort 4200` sin elevar permisos. La consulta falló exactamente con:

`System.Management.Automation.MethodInvocationException: Exception calling "ProcessRecord" with "1" argument(s): "El cliente no tenía acceso disponible a un recurso CIM."`

No se obtuvo estado/listener, PID ni nombre de proceso; no se intentó `Get-Process`, netstat u otro método. No hubo HTTP, conexión, inicio/detención de procesos, configuración, runner o producto. Diagnóstico de ownership indeterminado; se detiene según el alcance.