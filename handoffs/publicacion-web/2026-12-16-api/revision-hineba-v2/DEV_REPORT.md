# Segunda revisión de impacto sobre HINEBA en operación

Fecha: 2026-12-16, America/Mexico_City (-06:00). Alcance: orden PO de volver a revisar `../Hineba` y la API candidata para evitar afectación a HINEBA ya operativa. Auditoría Development; sin despliegue, cambios de fuente, SQL, secretos, configuración cloud o QA independiente.

## Dictamen

**No se encontraron incompatibilidades adicionales de la candidata con los contratos HINEBA revisados. Sí hay una interrupción prevista por el método de publicación actual:** el perfil Visual Studio declara `EnableMsDeployAppOffline=true`; MSDeploy retirará temporalmente la API del servicio. HINEBA comparte ese host y sus peticiones pueden fallar mientras dura la publicación. No se puede ofrecer cero afectación con ese perfil ni cuantificar aquí la duración.

La preparación local de código continúa acreditada; no equivale a una prueba funcional del candidato desplegado con SQL/Blob/Speech reales. La suite del cliente móvil tiene tres fallos locales de normalización de voz independientes de esta API; se preservan como FAIL, sin ocultarlos ni modificar HINEBA en una auditoría.

## Revisión ampliada y resultados

1. **Consumidores reales.** Se inspeccionaron servicios de Web, HinebaApp y AlphaBot en `../Hineba`. Web usa login/my-screens/refresh/logout y catálogo; móvil agrega voz y fotografía; AlphaBot usa login e import/status. Se volvió a descargar el índice Web público: coincide byte por byte con el observado antes de integrar HINEBA. Los JS inspeccionados en la auditoría anterior siguen correspondiendo a ese índice. No se atribuye al cliente publicado todo cambio local posterior del árbol HINEBA ni se presume la versión distribuida por Play.
2. **Contrato vivo frente al Program real.** Se inició la salida local candidata win-x86 con .NET 8 x86 en carpeta aislada, ambiente Production y configuración sintética. Variables de credenciales del operador no se heredaron al proceso. Workers de notificación desactivados, sin ejecutar SQL, Speech, Blob, Foundry ni operaciones de negocio. El OpenAPI se obtuvo del Program real, con sus filtros y middleware, no solamente de un generador auxiliar. Arranque y Swagger HTTP200; endpoints protegidos sin token devolvieron 401. Proceso detenido al terminar.
3. **Inventario y AlphaBot:** 23 operaciones HTTP y 58 esquemas referenciados coinciden exactamente con los documentos públicos actuales de Azure. Incluye los 21 pares ruta/método de catálogo y dos operaciones AlphaInventory. No desaparecen propiedades, campos obligatorios, tipos, formatos, respuestas o contenido multipart/JPEG documentado. La integración de `productFamilyIds`/`descripcionActual` conserva el contrato que utiliza el cliente publicado.
4. **Auth y voz:** cinco operaciones y tres esquemas referenciados cotejados. Login, refresh, my-screens y speech/token coinciden. Logout agrega una respuesta documentada 503 ante indisponibilidad; conserva request y respuestas 200/400. El código mantiene el mismo cierre en éxito y captura la excepción del proveedor. La Web ya borra la sesión local y absorbe el error del logout; no depende de que el servidor siempre responda 200 para cerrar localmente.
5. **Sesiones existentes:** revisión de AuthController/AuthRepository contra la copia HINEBA. El repositorio conserva su código anterior y añade funcionalidades; las ramas RUTTO se limitan a ese applicationCode. HINEBA/HINEBAAPP conservan el login/refresh estándar, las funciones de hash de refresh y el formato de claims JWT. Se comparó en memoria la configuración efectiva de ambas fuentes con App Settings actuales: misma clave/issuer/audience JWT, tiempos, Auth:ApplicationId, SQL, Blob/contenedor y Speech. Clave JWT cumple mínimo 32 bytes. No se registra ningún valor secreto. No se espera una invalidación masiva causada por cambiar esas opciones; no se verificó un refresh de una cuenta real contra el candidato desplegado.
6. **CORS:** OPTIONS público de GET/POST/PUT/DELETE responde 200 y permite el origen `https://mar-virtual.com`. Esa capa Azure debe conservarse; el CORS del código por sí solo sigue sin cubrir PUT/DELETE. No se cambió el origen ni configuración.
7. **Fuentes y dependencias:** 22 archivos de implementación/pruebas mantienen los hashes del fin de la integración y de la protección Faro/Skia. La salida x86 corresponde a esa candidata. Se conserva evidencia previa de ejecución de imágenes x86: 121 PASS/0 FAIL, y de suite API completa: 337 PASS/0 FAIL. Esos dos resultados son previos, no se presentan como una repetición de esta revisión. No hay cambios nuevos que invaliden esa evidencia.

## Pruebas adicionales ejecutadas en esta revisión

| Capa | Resultado real | Evidencia |
|---|---|---|
| HINEBA Web, suites unitarias existentes | **119 PASS, 0 FAIL**, 23 archivos | `pruebas-cliente-web.log` |
| HINEBA móvil, suites unitarias existentes | **126 PASS, 3 FAIL, 0 omitidas**, 129 casos | `pruebas-cliente-movil.log` |
| API, HTTP multAplicación/login/refresh/logout | **5 PASS, 0 FAIL** | `pruebas-multiapp.log` |
| API completa, arranque local real x86 y contrato público | PASS de arranque/contratos; única ampliación logout503 | `RESULTADOS_HTTP.json`, `runtime-local.log`, OpenAPI publicado/candidato |

Los tests de Web/móvil usan sus dobles locales: no constituyen una integración extremo a extremo con la API candidata. Las pruebas de cliente no accedieron al servicio productivo.

### Hallazgo HIN-R2-01 — tres fallos del cliente móvil

Los tres corresponden a `SpeechSearchTextNormalizerTests.Normalize_applies_only_the_approved_voice_rules`:

- `AB guion 123.`: esperado `AB-123`; real `AB - 123`.
- `cero uno dos uno cero cuatro eme guión cinco.`: esperado `012104 eme-5`; real `012104 eme - 5`.
- `012104 eme guion cinco`: esperado `012104 eme-5`; real `012104 eme - 5`.

`../Hineba/HinebaApp/Services/SpeechSearchTextNormalizer.cs` sustituye «guion» por «-» sin eliminar los espacios contiguos. Es una función local pura: no invoca HTTP ni depende de API_DEV. El proyecto HinebaApp.Tests enlaza fuentes del cliente y no referencia API_DEV. Por ello estos fallos no los causa la publicación de la API. No se modificaron en esta tarea; queda su corrección en el cliente como trabajo separado. No se conoce desde esta evidencia si ese árbol corresponde al APK actualmente instalado. El build móvil también emitió NU1900 por no obtener la auditoría NuGet; no acredita vulnerabilidades ni un chequeo de paquetes completo.

### Hallazgo HIN-R2-02 — ventana de indisponibilidad

`../API_dev/Mantarraya.Auth.Api/Properties/PublishProfiles/mantarraya-api-dev - Web Deploy.pubxml`:

- `EnableMsDeployAppOffline=true`: la publicación directa interrumpe temporalmente peticiones a la API compartida.
- `EnableMSDeployBackup=true`: configuración habilitada; no demuestra que ya exista un respaldo efectivo recuperable de esta publicación.
- `SkipExtraFilesOnServer=true`: se conserva; no se alteraron archivos remotos.

La publicación debe programarse en una ventana breve acordada para HINEBA. No se modificó el perfil para intentar eludir el reinicio. El despliegue sin interrupción requeriría otro flujo de infraestructura y su propia autorización; no se presupone disponible.

## Comprobación al publicar manualmente

Usar exclusivamente el perfil `mantarraya-api-dev - Web Deploy`, conservando App Settings, clave JWT y CORS actuales. Disponer de una versión API anterior recuperable antes de reemplazarla. Después del despliegue, comprobar desde HINEBA login, sesión/refresh existente, pantallas, búsqueda/detalle/exportación, lectura de fotografía y voz; validar escrituras solo con datos de prueba autorizados. Si falla un flujo operativo, recuperar la versión anterior. No se cambió SQL en esta entrega.

Administrador Faro y grants del principal API siguen pendientes por orden PO; no se han usado como justificación para alterar usuarios, roles o permisos de HINEBA. No hay PASS integral de producción, cierre SDD, commit, push ni publicación.

## Evidencia y versiones

`CONFIGURACION_PROTEGIDA.json`, `PERFIL_VS.json`, `FUENTES_SIN_CAMBIOS.json`, `AuthController.patch`, `AuthRepository.patch` complementan los logs. Scripts reproducibles en `tmp/revision-hineba-v2/`. Rutas de proyecto relativas a la raíz MarVirtualPlatform.

Git HINEBA HEAD `631fe90572a4427fdb19dbf293036fd17c74b2e1`; API_DEV HEAD `229e1985310e22a262cdaf3c4cc2e3805fd12743`. Se conservan los cambios de trabajo previos; no se editó código en esta revisión.
