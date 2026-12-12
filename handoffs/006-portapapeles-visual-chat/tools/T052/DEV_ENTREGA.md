# Entrega técnica T052 — Development

Fecha: 2026-12-03 · America/Mexico_City. HMS: Coordinator → Development (utilidad diagnóstica) → Coordinator/PO (ejecución Mac).

Fuente: `Program.cs`, `T052.csproj`, `runner.template.sh` en esta carpeta. Artefacto: `T052-preflight-mac.sh`, SHA-256 `B8290A75994B87AF77DC488BEF95FB8C21CEA00FED3B73F0E43FBF3C6C0E3944`. Framework .NET 8; dependencias incluidas, sin instalación en Mac. Referencias/instrucciones: `LEEME.md`.

Validación: publicación Release exit 0; aviso NU1900 por feed de vulnerabilidades inaccesible. Ejecución local sin credenciales: JSON `IDENTITY_UNAVAILABLE`, contenido sensible ausente, sin petición al agente. Integridad payload/artefacto: bytes decodificados iguales al tar original. Bash `-n` exit 0; primer intento sandbox encontró denegación MSYS, la ejecución autorizada de sintaxis pasó. No constituye preflight de contenedor Mac ni validación del agente.

T052 continúa BLOCKED pendiente de la línea JSON del runner ejecutado por el PO en Mac. La utilidad no carga API, SQL ni configuración privada; el runner solo crea/copía/limpia binarios de diagnóstico en temporales. No se cambió el source oficial `API_dev`, el contenedor activo, modelo, agente, .env.dev, SSH o servicios. Sin cambio visual, commit/push ni cierre.

Ante PASS: Coordinator registra resultado real y transfiere T053; ante identidad ausente/inutilizable se usa la solicitud concreta de LEEME. Reversión del diagnóstico: trap limpia sus temporales; no hay cambio funcional que revertir.
