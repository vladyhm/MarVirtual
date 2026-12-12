# SPEC009 — recuperación del resultado Confirm/Cancel

**Estado:** `PASS` en pruebas locales de cliente/contrato; integración SQL de ambos órdenes `NOT_RUN`.  
**Fecha/zona:** 2026-12-09 · America/Mexico_City.  
**Alcance:** T025-DEV/T015/T019 para los dos resultados acordados por PO: Cancel gana y Confirm gana. No se llamó el runtime DEV ni se repitió la carrera SQL previa.

## Cambios

- `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualApplicationRegistration.cs`: errores SQL de serialización/deadlock/bloqueo en `CONFIRM` (`51703`, `1205`, `1222`) se traducen a HTTP 503 `OPERATION_UNKNOWN`, instruyendo consultar STATUS antes de reintentar. No se clasifica como rechazo definitivo ni se repite Guardar.
- `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC009\002_ApplicationRegistration.sql`: STATUS reconoce la tupla propia de lifecycle `CANCELLED` y tombstone `CANCELLED_AND_DELETED` antes de requerir la vista que Cancel pudo borrar. Devuelve el snapshot terminal `CANCELLED` sin Name/Code/result id y confirma la transacción.
- `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC009\001_GuidedConversationLifecycle.sql`: Cancel devuelve `ALREADY_COMMITTED` antes de mutar una operación Application/Company ya comprometida. El controller existente lo expone como HTTP 409.
- Angular (`application-registration-flow.ts`, `access-admin-page.ts` y `.html`): ante Confirm incierto, recupera STATUS y no retransmite Guardar. STATUS `CANCELLED` cierra el flujo y restaura la conversación/selección previa; HTTP 409 `ALREADY_COMMITTED` lleva a STATUS y conserva el chat comprometido y la aplicación.
- Pruebas locales incorporadas en `application-registration-flow.spec.ts` y `access-admin-page.spec.ts`; la especificación de contrato offline en `Spec009ApplicationRegistrationContractTests.cs` comprueba los mapeos y el orden de la rama terminal antes de `FLOW_NOT_FOUND`.

## Validación ejecutada

1. `npm test -- --watch=false --include='src/app/features/access-admin/services/application-registration-flow.spec.ts' --include='src/app/features/access-admin/pages/access-admin-page.spec.ts'` desde `MarVirtualWeb`: **2 archivos, 51 pruebas PASS** (incluye un caso por cada ganador de carrera, más regresiones de página/flujo). El build Vitest informó dos advertencias preexistentes de `@import` en `company-registration-preclinic.scss`; no afectan el resultado.
2. `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore`: **exit 0, 0 errores, 62 advertencias** (seis advisories NU1902/NU1903 de ImageSharp y advertencias existentes de nulabilidad/obsolescencia). No se actualizaron dependencias.
3. `dotnet D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --spec009-contract D:\Proyectos\API_dev`: **38 PASS, 0 FAIL**, runner source/model, sin SQL/API calls.

Nota del runner: una invocación inicial directa a `npm exec vitest` omitió la inicialización Angular de TestBed y terminó con error de entorno (10 pruebas de servicio pasaron; la suite de página no inicializó). La ejecución válida se repitió con el runner oficial `ng test` (`npm test`), que pasó ambas suites completas; el intento directo no se cuenta como prueba funcional.

## Cobertura y límites

| Resultado | Evidencia local | Estado |
| --- | --- | --- |
| Cancel gana; Confirm devuelve `503 OPERATION_UNKNOWN`; STATUS terminal cierra el flujo/restaura selección e historial sin Confirm/Cancel adicional | Angular tests y aserciones de contrato/source | `PASS` local simulado |
| Confirm gana; Cancel devuelve `409 ALREADY_COMMITTED`; STATUS confirma `COMMITTED` y UI conserva chat/aplicación | Angular tests y aserciones de contrato/source | `PASS` local simulado |
| Persistencia/concurrencia real en SQL de ambos órdenes | No ejecutada; T033 sigue con el runtime 503 sin correlación resuelta y no hay motor local aprobado para este encargo | `NOT_RUN` |
| SQL 1205/deadlock de la carrera previa | La evidencia previa T025 registró que Cancel ganó y Confirm fue víctima 1205; esta tarea no repitió la carrera | Observación existente, no retesteada |

Por tanto, las pruebas prueban el contrato y comportamiento de UI/API-source, pero no sustituyen una prueba de integración SQL posterior. No se ejecutaron llamadas endpoint, consultas/mutaciones SQL, despliegue, smoke, QA, commit ni push.

## Hashes SHA-256 de fuentes al cierre

```
8283594072A2C324CE8F18DDD8ECC0ED79339829B7C812904526FA968459A3D9  API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs
612795B07218155EFAE11B7720911D10E0D4AC54CD46D7BC45E530AA4141A3BB  API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql
20C004E627CF9D0A4AF4D6630F333C051DBB08D850ECD5D83FD1A59AC778A2AE  API_dev/DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql
2B6D7B79BDE6094363ED42857F4B48330B0DC584535C2C547339DDD5C18138D0  API_dev/Mantarraya.Auth.Api.Tests/Spec009ApplicationRegistrationContractTests.cs
746295D814537D691541C356E50AFA8FD18BC312E17C12A52958AC4038FCA114  MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.ts
7F88F5785AA424B1DACAC103F517319089E999B34FAA97CE674C891CB3AE7C64  MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.spec.ts
5FA651F27320437DC5E160FBDAA4AEAFEE963F39E4F3F0DB946144AA27BF6D4B  MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts
E2CBC72ADD787E5FFED81D65C6A05E52B85C8B63872E31AA8E63784D9A86BCB1  MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html
3D641475A0BCFFD283427F57DD96D0C60AD4FB1092EF9A4CD61E6AA6FE860A19  MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts
```
