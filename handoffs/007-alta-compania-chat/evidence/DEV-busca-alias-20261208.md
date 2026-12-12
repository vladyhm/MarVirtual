# SPEC007 — alias de lectura «busca»

Fecha: 2026-12-08, America/Mexico_City. Responsable: Developer frontend, tarea backend de lectura asignada por Coordinator. Estado: **fuente congelada, build/regresiones PASS; pendiente revisión/candidata/QA funcional**.

## Problema y cambio revisable

Tester raíz informó en B0FE/R4 que «busca las compañias» y «busca los roles de HINEBA» llegaban al clasificador y devolvían clarify, mientras sus canónicas «lista…» resolvían el catálogo. «busca las pantallas» obtenía la colección por el clasificador, a diferencia de la canónica determinista. TURNNO dime/lista ya funcionaba.

El código confirma la omisión de `busca` en el vocabulario de listados y en el prefijo de la gramática de roles existente. El delta de producto consta exclusivamente de **dos líneas**:

1. `../API_dev/Mantarraya.Auth.Api/Services/RagChatCatalogLanguage.cs`: añade `busca` a `ListingVerbs`. Reutiliza el parseo anclado de catálogos y relaciones; no reescribe la pregunta o los valores.
2. `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`: añade `busca` al prefijo de `TryResolveScreenRolesQuestion`. Conserva la misma relación/dirección/filtro que usa la canónica: SCREEN_ROLE, LEFT_TO_RIGHT, SubjectQuery HINEBA. No cambia esa semántica heredada a otra relación.

No se modifican auth, Program, JWT/expiración, endpoints, captura, writer, contratos, SQL, permisos, cuentas o configuración. MarVirtualWeb/R4 permanecen congelados; siete fuentes R4 cotejadas sin cambios. El otro Developer confirmó que sus fuentes de trabajo eran el helper naturalJwt y evidencia; se acordó la separación de archivos y se usaron salidas de build aisladas.

## Pruebas sintéticas y regresiones

Archivo nuevo `../API_dev/Mantarraya.Auth.Api.Tests/Spec007BuscaQueryAliasesTests.cs`; tres entradas añadidas a `Spec006SelectablePresentationTests.All`. Program de tests no se modifica.

- Pares exactos/canónicos compañías y pantallas: misma intención completa serializada, entidad, dirección y ausencia de filtros; conserva TURNNO dime/lista.
- Roles HINEBA: mantiene exactamente SCREEN_ROLE/dirección/SubjectQuery. Un par filtrado por pantalla y aplicación sintéticas conserva ambos campos. Otro par conserva CompanyQuery con acento y ApplicationQuery, sin ampliarse a catálogo global.
- Negativos: «busca la compañía CODE» sigue siendo búsqueda puntual con Code exacto; el parser global no la captura. Comando de alta y captura Código/Nombre no se convierten en catálogos. Typo `busca los ususarios` sin contexto mantiene aclaración; en contexto sintético preserva SubjectQuery/ApplicationQuery y no adquiere catálogo global.

Antes del fix, las tres pruebas nuevas produjeron **2 FAIL/1 PASS**, reproduciendo los dos defectos de resolución. Después: **3/3 PASS**, **SPEC007 10/10 PASS** (7 previas + 3 nuevas) y **SPEC006 91/91 PASS**. Son verificaciones locales, con dobles/TestServer en memoria cuando la suite existente los utiliza; sin API DEV, conexiones SQL, Browser, Foundry o SECRET.

Release terminó con **0 errores y 68 warnings existentes**, sin nuevos paquetes. Se compiló mediante `--artifacts-path` separado para evitar colisión con el trabajo naturalJwt. La primera ejecución SPEC006 tuvo 90 PASS y un fallo de preparación: una prueba fuente buscaba Program.cs en el layout bin tradicional. Se copió únicamente ese recurso fuente al output aislado y se comprobó SHA idéntico; no se editó Program ni se relajó el test. La repetición completa SPEC006 pasó 91/91. Ambos resultados se conservan.

Comandos reproducibles, desde `../API_dev/`:

```text
dotnet build Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -c Release --artifacts-path D:/Proyectos/API_dev/.scratch/spec007-busca-green-20261208 --nologo -v minimal
dotnet .scratch/spec007-busca-green-20261208/bin/Mantarraya.Auth.Api.Tests/release/Mantarraya.Auth.Api.Tests.dll --filter SPEC007
dotnet .scratch/spec007-busca-green-20261208/bin/Mantarraya.Auth.Api.Tests/release/Mantarraya.Auth.Api.Tests.dll --filter SPEC006
```

El recurso Program.cs del layout aislado se documenta y hashea en el manifiesto para repetir la misma preparación. Las pruebas no ejecutan las ramas SQL opt-in del runner.

## Huellas congeladas y transferencia

| Fuente | Antes | Después |
|---|---|---|
| Controller RAG | `603F679BBFB0C941C4713150A5644B20042CE3ED9D7A36DCD2E73A819C04BE2E` | `295CCD0E43434877D0E50BE6406800074D2E07E1A55BDCDC9D92687109AE93B6` |
| CatalogLanguage | `8B4F1CDE3582B72921EE713A7F028770488A2845F6FB5B10CE9F7131BE85232F` | `A99ED5679A2FC9133D977573B20C56F06A86BFD8DA6B8CB4B7A731650FF84134` |

Manifiesto: `DEV-busca-alias-20261208/manifest.json`, SHA **`36453DD99ABCF061F9CD1B65C92615F151924459906C5F290B1FEEF7045FF7DD`**. Delta literal: `DEV-busca-alias-20261208/runtime.diff`, SHA `B8DAEF9114B5EF64A22E32E7E25329110D6E40DCB193E87196AF25859C262220`. Incluye snapshots previos, SHA de tests/ensamblados/logs y la corrección de layout; solo tres entradas nuevas en el registro existente.

La base local B0FE y sus SHA esperados se comprobaron antes de editar. API_dev no tiene Git verificable: NO_DISPONIBLE, sin inicializar repositorio. No existe AGENTS.md bajo API_dev; se aplicaron la guía compartida y el rol Development. Traer/mapeo de la SPEC ya se habían realizado; el Developer backend recibió el ownership de packaging y comunicó además Traer fresco B0FE, con solo estas dos fuentes distintas y otras123 iguales. Su evidencia de referencia/staging pertenece al siguiente handoff T028; esta tarea no hace acceso remoto ni empaqueta.

Los defectos QUERY003/004 siguen sujetos al retest de Tester en la candidata aprobada. Las observaciones runtime iniciales pertenecen a Tester raíz; estas pruebas de código no son QA funcional ni alteran la API activa durante el broker de expiración.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar delta y fuente congelada | Coordinator / Developer backend | Dos líneas, 10+91 PASS, artefactos disponibles | Cotejar SHAs, incorporar únicamente el delta a candidata revisable |
| Preparar candidata | Developer backend | Ownership transferido; Traer fresco comunicado | Staging/Preparar conforme al gate, sin Enviar hasta GO |
| Retestar pares exactos | Tester raíz | Espera candidata activa autorizada | Mismo IAB, mismos pares y metadatos del request; conservar filtros y resultados |
| Conservar autenticación y entorno | Todos | Broker naturalJwt en curso; auth/SQL/writer congelados | Ningún cambio de Program/auth/config ni despliegue sin despacho |
