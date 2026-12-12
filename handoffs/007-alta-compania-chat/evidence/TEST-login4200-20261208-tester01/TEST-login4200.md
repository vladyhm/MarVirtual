# Tester — login focal real A-CHAT en localhost:4200

**Ejecutor:** Tester, proceso propio y contexto Chromium nuevo sin almacenamiento importado.
**Fecha:** 2026-12-08 12:27:45–12:27:47 -06:00, America/Mexico_City (18:27:45–18:27:47 UTC).
**Destino exacto indicado por el PO:** `http://localhost:4200/login`.
**Alcance:** una comprobación de acceso normal A-CHAT y autorización de historial. No es T041, las tres rondas T044, AC06, D-005 ni QA global.

## Preparación y versión observada

- Se revisaron la skill y guía canónica de Tester, Constitution, workflow, bloques SDD, matriz, autorizaciones y entrega Developer existentes. La instrucción expresa posterior del PO fija el host local 4200 y autoriza el intento; el gate de host remoto/SSH no aplica a esta ejecución.
- Node 24.19.0, Playwright 1.65.2 y Chromium 159.0.8154.6. Git HEAD observado: `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol previamente modificado. No se modificó el producto.
- El formulario real respondió HTTP200, campos vacíos y contraseña enmascarada. La sonda sin sesión a `my-screens` obtuvo HTTP401, demostrando alcance al proxy/API desde este proceso antes del secreto.
- `result.json` conserva las huellas SHA256 de los scripts públicos servidos y observados en 4200; no se atribuye la candidata T041 de4218 a esta superficie. Imagen/digest de API efectivos: NO_DISPONIBLE en esta prueba.
- Se utilizó exclusivamente el lector existente por alias A-CHAT, con su selección acotada en memoria. No se pasaron credenciales por argumentos ni se guardaron cuerpos, tokens, cabeceras, HAR, trazas, video o capturas.

## Resultado propio

| Paso | Resultado observado | Dictamen focal |
|---|---|---|
| Enviar formulario normal | Un solo submit; `POST /api/auth/login` HTTP200, 569ms | PASS autenticación |
| Verificación de acceso | `GET /api/auth/my-screens` HTTP200, 21ms | Respuesta positiva observada |
| Recurso protegido | `POST /api/RAG-MarVirtual/conversations/list` HTTP200, 21ms | PASS autorización de historial |
| Navegación | Ruta `/administracion-accesos` observada tras las respuestas | Acceso de la ruta observado |
| Cierre normal propio | Menú de perfil → Log Out; `context/clear` HTTP204, 19ms; `auth/logout` HTTP200, 23ms; retorno `/login` | PASS limpieza normal |
| Aislamiento | Contexto y navegador propios cerrados; ninguna pestaña o sesión previa seleccionada | PASS |

La búsqueda auxiliar de un heading con nombre exacto `Administración de accesos` devolvió 0 coincidencias. No se afirma comparación visual ni presencia de ese encabezado; la comprobación funcional positiva se sustenta en login, `my-screens`, historial protegido y ruta realmente observados. No hubo consulta de chat ni alta/confirmación de compañía. Los únicos métodos API permitidos por el instrumento fueron autenticación, sesión, historial y limpieza normales; no se habilitaron rutas de negocio de compañías.

**Dictamen:** `PASS_FOCAL_LOGIN_AND_HISTORY`. La anterior sonda SSH no era un prerrequisito técnico de este recorrido y no demostraba imposibilidad de login. No se hicieron reintentos.

## Artefactos

- `result.json`, SHA256 `74FD7E4C9674231CD1040BC84FA8AB322AC1263B85B1F39AD40361D98F22FF39`.
- `run.mjs`, SHA256 `76C919C54059F3BCC795B07F9B15ABF66A931A337E6B97F3EF73E70DB1EFD8EB`.
- Lector usado `tools/faro-qa-runner/src/secret-reader.mjs`, SHA256 `87F7FF933D424D9CD14718B6605734E940B6FC64C8D63C21CF1F4703E0BFCD37`.

No se editó `TEST_REPORT.md`, QA_COVERAGE, Tasks, HMS, DEV_REPORT ni guías compartidas en este encargo. Coordinator/root reciben este resultado para la conciliación correspondiente.
