# T047 — filtros dinámicos y conteos de catálogo

**Fecha:** 2026-12-13 · America/Mexico_City  
**Estado:** corrección implementada y publicada en DEV; verificación focal PASS.

## Cambios

- Los filtros explícitos de Aplicación en consultas de Pantallas, Roles y Usuarios ahora conservan el nombre/código escrito por el usuario y lo resuelven contra el catálogo consultado en tiempo de ejecución. Se retiraron los allowlists de nombres de aplicaciones del parser. Se conservaron los alias históricos de búsqueda y los identificadores `ELFARO` que forman parte de autenticación/autorización; no se modificaron policies ni permisos.
- El panel de relaciones dejó de mostrar cantidades escritas en Angular. La API agregó `GET /api/RAG-MarVirtual/catalog/summary`, protegido por la policy de Faro y `AssertFaroAdminAsync`, y reutiliza las consultas de catálogo actuales para devolver los conteos de Aplicaciones activas, Pantallas activas, Roles de aplicaciones activas, Usuarios activos/no bloqueados/no eliminados y Dispositivos activos.
- Para una aplicación no reconocida, la respuesta conserva el diagnóstico de aplicación inexistente; para una aplicación existente sin pantallas activas, conserva «Esta aplicación no tiene pantallas asociadas.» No se cambiaron SQL, SP, esquema ni datos.

## Verificación

- Prueba del parser con el nombre sintético nuevo «Aplicación Nueva 2040»: Pantallas, usuarios por Rol y descripción de Rol preservan el filtro dinámico — **1/1 PASS**.
- Contrato SPEC010 de registro y resultados vacíos — **82/82 PASS**; incluye la distinción entre aplicación activa sin pantallas y nombre de aplicación sin coincidencia activa. El harness indica expresamente que esta prueba es de modelo/fuente; no se presenta como integración DEV.
- Angular: pruebas completas — **17 archivos, 170/170 PASS**; `ng build` PASS. Se mantienen advertencias preexistentes de SCSS/import y de tamaño de bundle.
- API: publicación `Preparar` PASS; compilación Release dentro del flujo de publicación PASS. `Enviar` desplegó e inició `mantarraya-dev` con paquete SHA `1D5428AFA645B695262A0E35DA6F8B232B2914156663A2014F651560E18B1820`; `Estado` posterior PASS. OpenAPI contiene la ruta de resumen.
- Preflight SQL autenticado: primer intento desde sandbox `FAIL/PREFLIGHT_FAILED`; el mismo comando por la vía elevada documentada devolvió `SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`.
- Smoke read-only autenticado por A-CHAT usando el navegador y su interceptor Angular: `GET /api/RAG-MarVirtual/catalog/summary` HTTP 200; conteos recibidos: **15 Aplicaciones, 32 Pantallas, 28 Roles, 72 Usuarios y 97 Dispositivos**. Evidencia saneada: `catalog-summary-result-02.json`. La primera sonda directa con `fetch` devolvió 401 porque omitió el interceptor; no se usa para el dictamen. No hubo escritura, alta, `/chat`, consulta manual adicional ni producción.

## Artefactos y huellas

| Artefacto | SHA-256 |
|---|---|
| Paquete publicado `SPEC010-dynamic-catalog-v3.tar.gz` | `1D5428AFA645B695262A0E35DA6F8B232B2914156663A2014F651560E18B1820` |
| `RagMarVirtualController.cs` | `5C58776476CE518F85ADBABAB19B2D789277542E4E0C142905A1A73EB4BA83DE` |
| `RagCatalogSummary.cs` | `86AB65086D7CAA26859D0A7AAA3071FCC033D9C682B1F969872052D9AE4053AE` |
| `entity-relationships.component.ts` | `8CCC5A81C0E5C2C87003ACA423AFD52A9A0166692CF648101F434A2DB47FE58B` |
| `entity-relationships.component.html` | `4CE081F7FE1F54624883D30BBBB0A1C661D614E3C5A51258EA171B2350B8E649` |
| `entity-relationships.component.spec.ts` | `4D37D5F441FE4459C0411A0D60E1171D9DDCEF2C14404D42ED025BE549AD0708` |
| `RagMarVirtualExplorerTests.cs` | `1E65EBC13EF4F295B5B6AD461DE704E2DB91CDA5F05926D1EB9EC76DC2D0BCC1` |
| `Spec010ScreenRegistrationContractTests.cs` | `0673EFDD5681188C8755943CD245B8A2A7B390C4A4E582A5F4752B8BD9CBE4E6` |
| `catalog-summary-result-02.json` | `79D23D67337A3E667E0C61A2C03382E74630F7163EEF0C5FBA3E5BD969FC6CC6` |

