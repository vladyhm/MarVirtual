# Developer — T027 regresiones pertinentes de API compartida

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Asignación:** Coordinator en Tribu07, último prerrequisito técnico previo a la candidata DEV. **Resultado:** 155 casos distintos acreditados con PASS por ejecución inicial y retests focales. Se conservan cuatro FAIL iniciales del localizador de fuentes del ejecutor y su corrección autorizada; no se ocultaron ni se cambiaron aserciones. No se repitió la suite007.

## Preflight de aislamiento y ejecución

Se inspeccionaron Program y las familias registradas antes de ejecutar. `--filter` aplica el filtro de nombre después de registrar delegados y antes de invocarlos; no entra en los opt-ins SQL, despliegue o importación real. No se ejecutó la suite default.

- Policy, lenguaje de consultas, presentaciones y selección de Faro: reflexión y objetos en memoria. Foundry usa `HttpMessageHandler` y `TokenCredential` falsos; la cadena de credencial de aplicación se construye en un caso de DI pero no solicita un token real.
- Multiapp/refresh/logout y compatibilidad: controlador real con repositorios falsos, configuración y JWT sintéticos, host loopback efímero. No se usan sesiones o cuentas QA reales.
- Inventario HINEBA: servicios y repositorios falsos, pruebas de alcance, leases, errores y contratos de consulta/presentación.
- AlphaInventory compartido: parser y validación en memoria, repositorio falso para endpoints y lectura de las fuentes/migraciones como texto. Los archivos SQL no se ejecutan.

Cada filtro inicial usó el ejecutor existente con `--no-build --no-restore`, de modo que no alteró el ensamblado del producto ni reconfiguró servicios. Se guardaron huellas iniciales de fuentes/test/API assemblies en `DEV-shared-regressions-20261207-dc7ec097/inspection.json`. La comprobación es de código y comportamiento del ejecutor; no se presenta como captura exhaustiva de red.

## Comandos y resultados iniciales

Desde la raíz MarVirtualPlatform, el prefijo de todos los comandos fue:

```powershell
dotnet run --no-build --no-restore --project ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --filter "<filtro>"
```

| Filtro literal | Cobertura | PASS inicial | FAIL inicial | Exit |
|---|---|---:|---:|---:|
| `SPEC004 RAG-MarVirtual` | Policy Faro | 2 | 0 | 0 |
| `SPEC005` | Consultas, contexto y presentaciones/contratos pertinentes | 34 | 0 | 0 |
| `SPEC006` | Selección, catálogos, relaciones, consultas y cliente Foundry falso | 91 | 0 | 0 |
| `Multiapp` | Login, claims, membresía, refresh y logout | 5 | 0 | 0 |
| `Login overlaps` | Lecturas concurrentes de login y bloqueo de escrituras | 1 | 0 | 0 |
| `Inventory API` | Guardas y servicio de inventario HINEBA | 10 | 0 | 0 |
| `SPEC018` | AlphaInventory SQL leído como contrato, parser y endpoints falsos | 7 | 4 | 1 |
| `API Swagger` | Compatibilidad de contratos compartidos | 1 | 0 | 0 |
| **Total inicial** | **155 nombres distintos** | **151** | **4** | — |

Todos los logs y resúmenes JSON están en `DEV-shared-regressions-20261207-dc7ec097/`. Las líneas de prueba se conservan con saneamiento de identificadores/tokens sintéticos si aparecieran; no contienen credenciales de SECRET.

## Cuatro FAIL originales y retests

Los tres contratos SQL de Alpha no encontraban el repositorio HINEBA desde el directorio inicial. El cuarto comprobaba fuentes de repositorio/controlador bajo `D:/Proyectos/API`, ruta que no existe; la raíz oficial Windows es `D:/Proyectos/API_dev`. El localizador preexistente escogía un ancestro por AGENTS.md y concatenaba el layout antiguo `API/Mantarraya.Auth.Api`.

1. Se probó primero la capacidad ya existente de `AlphaInventorySqlContractTests.FindRepositoryRoot`: ejecutando `--filter "SPEC018 SQL"` desde `D:/Proyectos/Hineba`, los tres contratos pasaron **3/3, exit0**. Evidencia `alpha-sql-cwd-retest.log/.json`. No se modificó código para este primer retest.
2. Coordinator autorizó después corregir **solo la resolución de rutas del ejecutor**, preservando los FAIL y todas las aserciones. No se crearon repositorios, symlinks, copias API falsas ni se movieron fuentes.
3. `AlphaInventoryEndpointTests`: `RepositorySafetyContract` resuelve directamente el proyecto API; el helper busca los layouts oficiales por sus marcadores de proyecto y archivos de repositorio/controlador, incluyendo `API_dev`. Ya no exige encontrar un ancestro AGENTS.md para suponer el layout.
4. `AlphaInventorySqlContractTests`: busca el archivo específico de migración en el ancestro actual o su carpeta Hineba, desde AppContext o cwd. No depende de Git ni usa AGENTS.md como condición de disponibilidad de las fuentes.
5. Se compiló **solo el proyecto de pruebas** con `dotnet build ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore --no-dependencies -v:q`: exit0, cero errores y cuatro warnings heredados del testproject. No se cambió Program ni código API.
6. Desde el cwd original se ejecutaron únicamente `--filter "SPEC018 SQL"` (**3/3 PASS, exit0**) y `--filter "SPEC018 B2 repository"` (**1/1 PASS, exit0**). Evidencia `alpha-sql-sourcefix` y `alpha-repo-sourcefix`, cada uno con log/JSON. Los otros 151 casos ya correctos no se repitieron.

Por tanto, el resultado vigente de esos 155 casos se acredita con la ejecución inicial y el retest de sus cuatro fallos; **no se declara una segunda ejecución completa de la suite**. Los cuatro FAIL iniciales siguen en `alpha-shared.log/.json`.

## Diff de alcance exclusivo del ejecutor

| Archivo de pruebas | Cambio permitido | SHA-256 final |
|---|---|---|
| `../API_dev/Mantarraya.Auth.Api.Tests/AlphaInventoryEndpointTests.cs` | Resolver proyecto API por marcadores y layouts existentes; ninguna aserción modificada | `2E2B37D17595CC05456E02A8C6F72FB1F426AE23B6F64EF382E3132BC74CF883` |
| `../API_dev/Mantarraya.Auth.Api.Tests/AlphaInventorySqlContractTests.cs` | Localizar migraciones HINEBA desde layout actual, sin requisito de Git/AGENTS | `4C7F606EDE80C3292C48B9406692095FB68695793C6224A30C0455415E94FF37` |

Los snapshots completos previos terminan `.before.snapshot`; los diffs exactos terminan `.diff`, bajo la carpeta de esta ejecución. Son archivos del testproject excluidos del paquete, no modificaciones de los 125 archivos de producto congelados.

**API assembly antes/después:** SHA **`247B188E046283284839692CF2114B3DE0D042E9D77EE1F0164560C8E7537E2A`**, idéntica. **Program.cs antes/después:** SHA **`5CD5E7CEF039D97F756C7CF4B81AD1179EB0BABCA77F275CA435E31B1EAD1C46`**, idéntica. La preparación del paquete congelado no fue modificada por este trabajo.

Resumen consolidado: `DEV-shared-regressions-20261207-dc7ec097/summary.json`, SHA **`7286C5264B60A81B34A0CF7377DBC0C25BA3E73962B99AF2EB03F20FD6A03CE8`**. Contiene cada comando/filtro, fechas con zona, exit, conteos, fallos preservados, retests y comprobación de huellas.

## Límites y siguiente responsable

Esta es verificación técnica de Development. No prueba SQL DEV, Google, autenticación QA real, un agente Foundry remoto, despliegue de la candidata ni QA Angular. No cambia permisos, infraestructura o configuración de producto. No se hizo commit/push. El acceso, la migración/candidata y las verificaciones de Tester conservan sus gates específicos.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Recibir regresiones T027 y conciliar salida técnica | Coordinator | 155 casos distintos acreditados; cero fallos pendientes de esta selección | Enlazar resumen, FAIL históricos y retests; conservar límites de entorno |
| Continuar candidata DEV | Developer | Ensamblado API y fuentes del paquete intactos | Proseguir con el paquete congelado y las verificaciones de despliegue autorizadas |
| QA independiente | Tester | Pendiente de candidata/entorno integrado | Ejecutar los casos de la SPEC desde el navegador del chat, sin convertir estos PASS técnicos en QA |
