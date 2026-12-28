# Revisión API_DEV para chat Faro en Azure

Fecha: 2026-12-16T10:55:37.187865-06:00, America/Mexico_City. Alcance autorizado: revisión de la versión local, sin modificación de código, despliegue ni cambios SQL/permisos. Fuente oficial `../API_dev`, HEAD `229e1985310e22a262cdaf3c4cc2e3805fd12743`, árbol Git limpio antes y después. Las rutas de este reporte son relativas a la raíz de MarVirtualPlatform.

## Dictamen

**El código contiene la cobertura necesaria del chat y sus flujos; la versión todavía no puede declararse lista para publicar.** La compilación actual falla por la licencia SixLabors/ImageSharp y la configuración/identidad del futuro runtime Azure no se ha verificado. La cobertura estática no equivale a funcionamiento integrado en Azure.

## Cobertura comprobada

- 42 rutas HTTP Faro en `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtual*.cs`: chat, historial, contexto, catálogos, selector de aplicaciones, alta de compañías/aplicaciones/pantallas/roles/usuarios y ligues compañía–aplicación y rol–pantalla.
- Los siete repositorios Faro contienen 23 referencias de SP y todas corresponden a objetos confirmados por metadatos del Azure ya instalado. No se localizan SP faltantes en esas llamadas. AuthRepository tiene 26 referencias: dos confirmadas en el snapshot posterior a la instalación y 24 presentes en el export de Azure proporcionado. Estas últimas no se atribuyen a una nueva consulta viva de Azure en esta revisión.
- `Program.cs` registra repositorios, servicios, policy y cliente Foundry; usa Controller → Repository → SP para persistencia del chat. Se preserva el mecanismo actual de autorización.
- `Services/RagMarVirtualAccessPolicy.cs` requiere sesión autenticada, aplicación ELFARO, ID fijo `B412433E-F36B-1410-89C1-007ABD9C3A9B`, rol FARO_ADMIN y ausencia de GUEST. No basta ocultar UI; Chat_AssertFaroAdmin refuerza validación SQL. Cada alta y sus permisos deben conservar las comprobaciones vigentes de servidor.
- `Services/FoundryRagChatIntentClassifier.cs` contempla agente Azure Foundry `faro-control-accesos`, Responses, override de versión **5**, timeout, errores controlados, sin redirecciones HTTP, `store=false`, `tool_choice=none` y sin SQL generado por el modelo. Endpoint HTTPS validado con host/path específicos.
- El proyecto usa .NET 8, Dapper y Microsoft.Data.SqlClient; referencia Hineba.AlphaInventory y copia las plantillas Utilerias. Esa DLL compartida y plantillas deben incluirse en la publicación unificada, sin crear otra API para Faro.

Evidencia: `RUTAS_FARO.json`, `DEPENDENCIAS_SQL.json`, `SHA256_FUENTES.json`. La presencia de objetos no valida por sí sola todos los tipos de parámetros, ramas de acciones ni resultados runtime; no se ejecutaron operaciones de negocio contra Azure.

## Compilación y pruebas

Se ejecutó `dotnet build ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore -c Release -v minimal`.

**FAIL**: `SixLabors.ImageSharp.targets` informa ausencia de licencia y exige SixLaborsLicenseKey, SixLaborsLicenseFile o sixlabors.lic. Hineba.AlphaInventory compiló; el build de API se detuvo. No se cambió la dependencia ni se deshabilitó el control. Debe proveerse una licencia válida por el mecanismo autorizado del build antes de certificar una compilación nueva.

La referencia de paquete Microsoft.Data.SqlClient en el csproj actual es válida; el error histórico de referencia malformada reportado en la publicación del 15 de diciembre no es el bloqueo observado hoy.

No se ejecutaron los tests del árbol actual porque no pudo producirse el binario nuevo. Se detectó una DLL previa de pruebas fechada el 8 de diciembre; no se utilizó para atribuir resultados al código actual. Las pruebas de contrato/autorización/Foundry están en el proyecto, pero su presencia no se reporta como PASS.

## Configuración requerida al publicar en Azure

| Elemento | Requisito verificado en código / condición de despliegue |
|---|---|
| SQL autenticación y chat | `ConnectionStrings__DefaultConnection` debe apuntar a Azure MarVirtualDb con principal API y TLS. AuthRepository la usa directamente. Los repositorios Faro prefieren `Sql__ConnectionString` y, si no existe, usan DefaultConnection. No es obligatorio duplicarla: si se define Sql__ConnectionString, debe señalar la misma base y no quedar vacía. |
| JWT | `Jwt__Key` protegido y con al menos 32 bytes UTF-8, issuer/audience consistentes con consumidores. El arranque falla sin clave válida. |
| Foundry | `FaroChat__Foundry__AgentEndpoint` compatible con el validador (o default de código correcto para el agente real), timeout y existencia/acceso a versión 5. No se invocó el agente ni se comprobó su disponibilidad remota. |
| Identidad de aplicación | Managed Identity o credencial propia de aplicación: AZURE_TENANT_ID + AZURE_CLIENT_ID con secret/cert, o workload identity. Conceder/verificar acceso necesario a Foundry en el destino. El clasificador no recurre a la sesión personal Azure CLI del operador; esa sesión no acredita acceso del runtime. No se cambiaron identidades ni RBAC. |
| CORS y HTTPS | `Cors__AllowedOrigins` debe contener el origen HTTPS de la Web publicada cuando sea cross-origin. Revisar también configuración del proxy/TLS del host elegido; no se ha elegido ni validado aquí un host de despliegue. |
| Login Google, si se habilita | `Auth__Google__ClientId` correspondiente al frontend y origen permitido. La presencia de tablas/SP Google no sustituye OAuth ni configuración de orígenes. |
| Administrador y principal SQL | Permanecen pendientes según la orden previa del PO. Sin FARO_ADMIN/membership elegible y permisos efectivos de ejecución SQL, desplegar código no habilita el chat. |

Los appsettings locales no contienen conexión Azure ni Jwt:Key configurados; esto es compatible con recibir secretos desde entorno, no prueba configuración productiva completa. El endpoint Foundry tiene default en código. No se leyeron ni se publicaron valores de claves de appsettings: el inventario solo registra presencia y clasificación del destino. No se inspeccionó el almacén de configuración del futuro host ni se arrancó un servidor con secretos.

Evidencia saneada: `CONFIGURACION_SIN_SECRETOS.json`. No se deben copiar credenciales DEV ni perfiles de desarrollo al paquete de producción.

## Pendientes concretos

1. Disponer de licencia válida para el build y repetir compilación/pruebas focales del árbol exacto. Sin build no se certifica artefacto publicable.
2. Al preparar el despliegue, validar valores protegidos SQL/JWT, identidad de la API y acceso real a Foundry/agente versión 5, origen Web y Google si aplica.
3. Resolver administrador Faro y permisos del principal API cuando el PO lo indique; no se ejecutan ahora.
4. Publicar solo tras su autorización y realizar la verificación de integración acordada sobre el runtime candidato. Esta revisión no despliega API ni Web ni emite QA PASS.
