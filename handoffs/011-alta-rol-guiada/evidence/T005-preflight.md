# T005 — Preflight Web/API/SQL y ambiente DEV

- Fecha/zona: 2026-12-12 · America/Mexico_City.
- Angular local: GET `http://localhost:4200/login` → HTTP 200.
- SQL DEV: preflight T002 PASS (`MarVirtualDb_Dev`, `marvirtual_dev`).
- API DEV: `Mantarraya-Dev.ps1 -Accion Estado` por el túnel establecido informó `Mantarraya DEV: Swagger responde en la Mac` (exit 0). GET local al puerto `127.0.0.1:15009/swagger/v1/swagger.json` no quedó acreditado: en ejecución restringida expiró y en ejecución elevada devolvió error HTTP saneado. No se atribuye causa ni versión del candidato.
- Fuente activa: `Mantarraya-Dev.ps1 -Accion Traer` completó exit 0; snapshot `Mantarraya-Mac-20261212-111552.tar.gz`, SHA-256 `17B132CFBD8400EE392F61DE3D69C0BFFAC2C879AF3E416F25A56D9F52FB3EA1`; código extraído en staging temporal `spec011-macsource-20261212` para comparación, sin tocar `D:/Proyectos/API_dev`.
- Comparación de rutas del paquete: `Mantarraya.Auth.Api` 130 archivos (125 idénticos, 5 diferentes); `Utilerias` 6/6 idénticos; `Hineba.AlphaInventory` 2/2 idénticos. Diferencias API: `Program.cs`, `Services/GoogleIdTokenValidator.cs`, `Data/AuthRepository.cs`, `Controllers/AuthController.cs` y `Controllers/Rag/RagMarVirtualCompanyRegistration.cs`.
- `API_dev` ya contiene cambios locales ajenos/no confirmados (integración Rutto en Program.cs y archivos no rastreados); se conservarán y no se sobrescribirán. El acceso al Swagger por `127.0.0.1:15009` no quedó acreditado; la versión exacta de candidata sigue pendiente de T011.
- Estado T005: PARTIAL; entorno SQL y Angular confirmados, fuente Mac obtenida; tramo Swagger local/candidata no atribuidos. No hubo login, solicitud de negocio, SQL DML/DDL ni despliegue.
