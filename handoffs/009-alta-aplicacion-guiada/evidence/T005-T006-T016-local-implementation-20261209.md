# Evidencia Development — T005/T006/T016

**Fecha:** 2026-12-09 · America/Mexico_City  
**Estado:** `PARTIAL` — fuente modificada y build/contratos offline verificados; pruebas SQL de AC-009-25/26/27 no ejecutadas porque LocalDB no quedó disponible. No es evidencia de runtime/DEV.

## Cambios en fuente local

- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/ApplicationRegistrationContracts.cs`: respuesta `open` amplía la identidad de flujo, paso, revisión, mensajes identificados y vista inicial del panel.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs`: crea la respuesta ampliada y responde `422 UNSUPPORTED_FLOW` para tipos no registrados.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/ApplicationRegistrationRepository.cs`: pasa un instante UTC obtenido de `TimeProvider` para hacer controlable el límite temporal en pruebas locales.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs`: traduce estados vencidos de Captura/Confirmación a `409 FLOW_EXPIRED`, incluyendo el borrador disponible en el snapshot.
- `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql`: persiste `GuidedFlowId`; hace replay de la misma conversación/mensajes y devuelve el estado vigente; materializa expiración solo para `APPLICATION_REGISTRATION`; el vencimiento no borra chat; Cancel explícito elimina el temporal Application propio OPEN/EXPIRED, sus vistas y propuestas. La expiración Company no se modifica.
- `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql`: toma el reloj UTC del servidor/parámetro; la vista reusa la vista vigente creada por `open`; `OPEN_VIEW`, `CAPTURE`, `STATUS` y `CONFIRM` materializan vencimiento de Application; Capture/Confirm devuelven el estado EXPIRED sin borrar ni mutar el borrador.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec009ApplicationRegistrationContractTests.cs`: reemplaza una aserción ya obsoleta del replay cancelado y agrega comprobaciones de fuente/modelo para la respuesta, replay, reloj UTC, límite inclusivo, alcance Application, cancelación explícita y 422.

## Verificación ejecutada

- `dotnet build D:\Proyectos\API_dev\Mantarraya.sln --no-restore --verbosity quiet` — `PASS`, 0 errores. Se observaron 10 advertencias en la compilación incremental; incluye las seis advertencias NU1902/NU1903 preexistentes de `SixLabors.ImageSharp` 3.1.12 y advertencias ya presentes de obsolescencia/nulabilidad. No se actualizaron paquetes.
- Los seis avisos de dependencia: NU1902 `GHSA-gwg2-r3hj-4w44`, NU1903 `GHSA-j3p4-wp97-rph4`, `GHSA-j9gm-c75j-xc9q`, `GHSA-jjfr-hcj7-qf5w`, `GHSA-v76p-62qx-wwq2` y NU1902 `GHSA-wmxv-xphr-5c9g`. El registro de T031 documentó que pertenecen a la misma versión de ImageSharp ya presente en el snapshot; no se modificó el paquete.
- `dotnet D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --spec009-contract D:\Proyectos\API_dev` — `PASS`, 30 aprobadas, 0 fallidas. Estas son pruebas source/model; no ejecutan SQL ni endpoints.
- `dotnet D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll` — `PASS`, 324 pruebas, exit 0. Runner predeterminado offline/sintético según auditoría previa; no SQL/API externa.
- `sqllocaldb info MSSQLLocalDB` — no disponible: `Unexpected error occurred while trying to access the LocalDB instance registry configuration`. No se creó base de prueba ni se ejecutó ningún script SQL.

## Criterios y límites

- AC-009-25: `PARTIAL/NOT_RUN` para persistencia real y replay SQL después de captura; cubierto solo por inspección source/model y build.
- AC-009-26: `PARTIAL/NOT_RUN` para reloj en `ExpiresAtUtc−1s`, instante exacto y `+1s`; el procedimiento acepta hora inyectada, pero no se comprobó en un servidor SQL local.
- AC-009-27: `PARTIAL/NOT_RUN` para vencimiento frente a Cancel, Company OPEN y conversación preseleccionada; cobertura estática solamente.
- No se llamó al endpoint publicado, no hubo SQL DEV, despliegue, Preparar/Enviar, smoke, QA Tester, commit ni push. T033 conserva su estado previo y no se declara resuelto.
- `D:/Proyectos/API_dev` no contiene raíz Git detectable (`git status`: `fatal: not a git repository`). No se inició ni modificó repositorio.

## SHA-256 de fuentes al cierre

```text
4893435E5E289117BDEFF8E27C3EE86189A8CD4F4F25B9AD9CAB74894186247A  Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs
47266B3E2A31E3BDF919EA9AEC87C5CA1BDDDED4A5538E9F8647DD7D3B6E94B0  Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs
98B73B7EA883DBE8038601CA999B3A4B2A3562A52C7C8DA58ADADFC94BE5E0ED  Mantarraya.Auth.Api/Data/ApplicationRegistrationRepository.cs
BBA579555621CB5147C56913940B51688DA2383BC1DAB56451D094843A7B91BE  Mantarraya.Auth.Api/Models/RagMarVirtual/ApplicationRegistrationContracts.cs
1C08F73F117D88A93B615F800747794D362BD85074FBAB90D61DA37F5AB9897B  DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql
A44A5CEC1396F445EA38F0471F0BA5515D401390F7C6DDD1FBEA21CD65B8C393  DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql
6C165F04989D823E2E9A6ED3BE41D56556AA197DDFEC5FB211B7EE2F5EF92DE6  Mantarraya.Auth.Api.Tests/Spec009ApplicationRegistrationContractTests.cs
```
