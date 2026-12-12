# Chat68 caso48 — root cause fix10 y fix11 preparada

**Responsable:** Development. **Fecha:** 2026-12-04 America/Mexico_City / 2026-12-05 UTC. **Alcance:** sólo parser/contrato Q023 de API, ambiente DEV. No se modificaron SQL/SP, fixtures/datos, permisos, Foundry, Angular, configuración, infraestructura ni producción.

## Evidencia del fallo en fix10

Tester retesteó desde Angular con el paquete API fix10 SHA `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`. TESTER-Chat68-relations-fix10-20261205.json acredita: gesto real de selección, borrador con chip Admin y App A, ninguna solicitud adicional al seleccionar, consulta final HTTP 200, `intent=ROLE_USER`, Foundry=0, cero filas; el expected del fixture indica una fila USER04 para ese rol y aplicación. No cambié el dictamen FAIL de Tester.

La reproducción determinista con el borrador real sintético también falló antes del arreglo: `¿Qué usuarios tienen SPEC006CHAT68QA_ADMIN-SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA App A?` quedó como `SubjectQuery=SPEC006CHAT68QA_ADMIN-SPEC006CHAT68QA_APP_A`, `ApplicationQuery=SPEC006CHAT68QA App A`. La etiqueta del chip de rol concatena el código de aplicación (`..._APP_A`), mientras que el chip de aplicación inserta su nombre visible (`... App A`). La regla anterior quitaba el sufijo sólo si ambas cadenas eran idénticas. El SP filtró por el rol compuesto y devolvió cero; el resultado vacío se origina en el filtro de rol de la API, no en falta de relación en datos.

La regresión se agregó primero y falló 1/1, mostrando exactamente esos filtros incorrectos. No se usó un query SQL ni se alteraron los datos.

## Corrección y comprobación local

El parser compartido compara el sufijo de etiqueta de rol y filtro de aplicación después de normalizar acentos y separadores alfanuméricos. Sólo quita el sufijo cuando coincide con la aplicación explícita; conserva el código del rol y el texto original del filtro de aplicación. La regla la reutiliza el resolver de rol con aplicación explícita. Caso48 ahora se resuelve determinísticamente como `ROLE_USER/LEFT_TO_RIGHT`, sujeto `SPEC006CHAT68QA_ADMIN`, filtro `SPEC006CHAT68QA App A`; así evita Foundry por el flujo normal de resolución.

- Regresión Q022 de selected-chip 40/41/48: 1/1 PASS. Incluye nombre visible de App A contra código del sufijo de rol y preserva el filtro explícito.
- Suite SPEC006: 63/63 PASS.
- LocalDB sintético aislado: 62/62 PASS.
- `dotnet build Mantarraya.sln --no-restore`: PASS, 0 errores y las advertencias existentes NU1902/NU1903.

## Candidata fix11

El código local se comparó con el snapshot activo de fix10 traído por runbook (`Mantarraya-Mac-20261204-fix10-current.tar.gz`, SHA-256 `A32A12383BB458449AC8460E78618E5803CAA857F322416B9217F167B4C29956`). Las únicas fuentes API que difieren son `RagChatCatalogLanguage.cs` y `RagMarVirtualController.cs`; el test añadido se conserva en `RagMarVirtualExplorerTests.cs` y no va dentro del paquete API.

- Paquete: `D:\Proyectos\API_dev\staging\SPEC006-case48-fix11-20261205.tar.gz`
- SHA-256, confirmado después de Preparar: `C83AA57059486EC15FBE2D1FAA7A9B65F8271881CC23659DD52D3BBA0D475679`.
- `Preparar`: PASS, imagen de candidato `mantarraya-dev:rel-c83aa57059486ec15fbe2d1faa7a9b65f8271881cc23659dd52d3bba0d475679`; manifest `sha256:cd561f8daa4c7d5c062860e59a714d49f30d3cb5a1ed199476b934d6804be841`.
- No ejecuté `Enviar` conforme a la instrucción de coordinar antes del despliegue. `Estado` posterior reporta Swagger disponible y el runbook de Preparar indicó API sin cambios; fix10 permanece activo.

## Bloqueo y siguiente paso

No se puede emitir evidencia de la consulta real desde API DEV con la corrección mientras fix11 no esté activo. Se requiere coordinación/autorización operativa para `Enviar` este paquete exacto a `mantarraya-dev`. Después, Development hará la consulta focal por la API DEV normal y comprobará un resultado USER04, `ROLE_USER`, `Foundry=0`; únicamente con eso se entrega a Tester el SHA fix11 para retest Angular independiente. Caso48 queda FAIL en fix10 hasta ese retest. No se hizo rollback ni se solicitó un cambio de SQL/SP.

### Addendum de auditoría estructurada — 2026-12-05 00:34 UTC

Se repitió la consulta por API normal y se inspeccionó recursivamente la respuesta JSON sólo en memoria. Metadatos reportables: `entityType=USER` presente (1), `entityId` presente, `insertionText` presente; el valor de inserción NO coincide con el correo QA sintético esperado (`UserReferenceInsertionEmailOnly=false`). La respuesta incluye marcadores visibles del rol ADMIN y la aplicación App A (`AdminRoleVisible=true`, `ApplicationAppAVisible=true`) y un grupo/ítem. No se emitió ni se guardó el valor de `entityId` o `insertionText`. El conteo `Users` legado es 0 y no representa el grupo renderizado; no debe usarse como fallo de fila. La comprobación recursiva corrige el primer extractor poco profundo que no detectó la referencia anidada.

Por tanto, la corrección de rol/filtro sí deja una respuesta de un resultado en API, pero el smoke no puede llamarse PASS funcional completo ni acredita la regla de correo-only para la ficha/caja Usuarios. No se hizo otro cambio. Caso48 se queda para decisión/QA focal de Coordinator: Tester debe verificar la fila visible, referencia seleccionable y contenido de inserción bajo los expected aprobados; si el criterio correo-only aplica a este trayecto, el falso debe registrarse como FAIL y Development requerirá una corrección focal con regresión antes de un nuevo QA. La evidencia JSON más reciente registra sólo booleanos/conteos: `evidence/DEV-case48-fix11-api-repro-20261205.json`.
