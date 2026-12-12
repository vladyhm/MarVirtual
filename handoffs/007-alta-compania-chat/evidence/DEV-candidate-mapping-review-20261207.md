# T028 — auditoría del mapeo de candidata API

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Productor:** Developer de revisión, asignado por Coordinator. **Resultado:** mapeo y comparación de lectura completados; **no se creó staging, paquete, imagen ni despliegue**. API seguía en retest de parser/HTTP durante la asignación y su congelación definitiva corresponde a Developer backend. Ninguna lectura de SQL, navegador, SECRET, configuración privada o valores de credenciales en esta auditoría.

## Fuentes recuperables

- Raíz oficial API: `../API_dev/`; raíz compartida AlphaInventory: `../Hineba/Shared/Hineba.AlphaInventory/`.
- Baseline/mapeo previo: `DEV-source-manifest.md`, T001.
- Referencia anterior: `../API_dev/comparaciones/spec007-20261207-165339/referencia-mac/`.
- Referencia nueva, alias **REF_MAC**: carpeta `Mantarraya-Mac-ref-20261207-223814` bajo `C:/Users/vlady/Mantarraya-Dev-Acceso/`, entregada por Developer backend después de Traer. Se conserva intacta.
- Helper existente leído, sin ejecutarlo en esta asignación: `Mantarraya-Dev.ps1` bajo esa misma carpeta de acceso DEV.
- Inventario de lectura con hash de cada fuente: `DEV-candidate-mapping-review-20261207.json`, SHA-256 `01E61F58D4064C22D22E001F6EA5F3B2096945A6442DEDF724E1E73989389F09`.
- Comprobaciones adicionales: `DEV-candidate-mapping-validation-20261207.json`.

Las rutas REF_MAC y las tres raíces oficiales se compararon directamente, sin copiar archivos ni adoptar una versión por su fecha. La relectura final de todas las huellas del inventario detectó cero archivos oficiales cambiados durante esta auditoría; no sustituye la congelación requerida antes de empacar.

## Mapeo que debe mantener el staging

| Componente oficial | Ruta relativa dentro de staging/paquete | Contrato comprobado |
|---|---|---|
| `../API_dev/Mantarraya.Auth.Api` | `MarVirtualPlatform/API/Mantarraya.Auth.Api` | Proyecto web net8.0 y sus fuentes oficiales |
| `../API_dev/Utilerias` | `MarVirtualPlatform/API/Utilerias` | Seis HTML incluidos por `Content Include="../Utilerias/*.html"`; no es un proyecto independiente |
| `../Hineba/Shared/Hineba.AlphaInventory` | `Hineba/Shared/Hineba.AlphaInventory` | Un `.csproj` y un `.cs`; dependencia del proyecto Auth |

El XML de Auth tiene dos ProjectReference condicionales para AlphaInventory. En Windows resuelve la primera ruta; bajo el layout Docker resuelve la alternativa de tres niveles hacia `Hineba/Shared`. `Utilerias` mantiene su ruta relativa hermana de Auth. No se encontraron imports XML adicionales ni `Directory.Build.props`, `Directory.Build.targets`, `Directory.Packages.props` o `global.json` en los padres relevantes inspeccionados. No hay otro Content explícito que obligue a incorporar configuración, perfiles de publicación o material QA.

## Comparación nueva referencia Mac frente a fuente oficial

Se filtraron `.cs`, `.csproj` y `.html`, excluyendo segmentos `bin`, `obj`, `.git`, `.vs`, `.secrets`, `node_modules`, `test-harness` y `tests`. Los conteos sin este filtro incluyen código generado de build y no representan fuentes que deban empaquetarse.

| Componente | Mac | Windows | Comunes idénticos | Comunes diferentes | Solo Mac | Solo Windows |
|---|---:|---:|---:|---:|---:|---:|
| Auth | 115 | 117 | 109 | 6 | 0 | 2 |
| Utilerias | 6 | 6 | 6 | 0 | 0 | 0 |
| AlphaInventory | 2 | 2 | 2 | 0 | 0 | 0 |
| Total | 123 | 125 | 117 | 6 | 0 | 2 |

La referencia Mac nueva y la anterior tienen los mismos **123 archivos runtime y los mismos SHA por ruta**, sin altas, bajas ni diferencias entre ambas. No se detectó avance nuevo de Mac que fuera a perderse al partir de la fuente oficial Windows observada. Tampoco hay archivo runtime presente solo en la nueva Mac.

Diferencias compartidas, relativas a Auth:

| Archivo | Naturaleza observada | Tratamiento recomendado |
|---|---|---|
| `Controllers/Rag/RagMarVirtualController.cs` | Ya difería en T001; ahora incorpora también dispatch de alta007 | Conservar las modificaciones locales previas y la integración007; no atribuir todo el archivo al SPEC nuevo |
| `Controllers/Rag/RagMarVirtualPresentation.cs` | Mismo SHA Windows que en T001; proyección de etiquetas visibles por identidad | Preservar la fuente oficial; regresión de consultas/presentación por candidata |
| `Controllers/Rag/RagMarVirtualSelectablePresentation.cs` | Mismo SHA Windows que en T001; separa texto visible de referencia seleccionable y no depende de posición | Preservar; no reemplazar con la versión Mac para preparar007 |
| `Services/FoundryRagChatIntentClassifier.cs` | Mismo SHA Windows que en T001; una línea de instrucciones agrega reintento de dos erratas explícitas conservando término/filtros | No es cambio de credencial/configuración Foundry; conservar y acreditar regresión correspondiente |
| `Data/RagMarVirtualRepository.cs` | Nueva preparación/métodos de persistencia007 | Incluir versión backend congelada y sus SET/firmas comprobadas; no separar sus cambios del resto del proveedor |
| `Models/RagMarVirtual/RagChatContracts.cs` | Extensión opcional de metadatos y presentación007 | Incluir junto al controlador/DTO; los consumidores de consultas conservan campos previos |

Solo Windows: `Controllers/Rag/RagMarVirtualCompanyRegistration.cs` y `Models/RagMarVirtual/CompanyRegistrationContracts.cs`. Son fuentes007 requeridas; sus hashes y los seis pares de diferencias están en el inventario JSON. Ninguna de las diferencias autoriza sincronizar Mac sobre `API_dev` ni afirmar QA heredado de SPEC006.

## Exclusiones necesarias antes de Empacar

El helper `Empacar` exige únicamente las tres carpetas del mapeo. Excluye por nombre `bin`, `obj`, `.git`, `.vs`, `.secrets`, `.env*`, `appsettings*.json`, llaves/certificados y `.user`. Es una barrera útil, pero por sí sola no excluye todos los materiales locales no necesarios.

En Auth Windows se observaron, además de las 117 fuentes runtime, dos scripts DEV, un archivo `.http`, cinco JSON de propiedades y tres perfiles `.pubxml`. No se leyó el contenido de configuración privada. **El staging recomendado usa allowlist `.cs/.csproj/.html` sobre los tres componentes y exclusiones por segmento**, y no copia:

- `Configure-DevUserSecrets.ps1`, `Run-Dev.ps1`, request `.http`.
- `Properties/launchSettings.json`, `Properties/PublishProfiles/`, `Properties/ServiceDependencies/`.
- `.secrets`, `.env*`, `appsettings*.json`, llaves, certificados, perfiles de usuario, binarios/obj y temporales.
- Proyectos Tests, harness/fixtures QA, manifiestos de evidencia, repositorios y carpetas de staging/comparaciones.

Esto preserva todos los elementos que el XML declara para compilar/publicar el runtime de estos tres componentes. Los archivos de configuración existentes del destino DEV permanecen fuera del paquete de fuentes, como exige el runbook. Las seis plantillas de Utilerias sí deben entrar completas.

Un scan limitado de las fuentes y herramientas locales no emitió ningún valor: patrones de clave privada/JWT no encontraron coincidencias, y una coincidencia de asignación de password en `AuthController.cs:669` se clasificó en memoria como expresión de variable y no literal. **No es una certificación exhaustiva de ausencia de secretos**; antes de congelar se debe revisar el manifiesto final y mantener las exclusiones, sin volcar contenido privado.

Los scripts SQL007 y los SQL normales de `../API_dev/DataBase/` **no se copian ni modifican mediante este staging**: la migración se ejecuta como paso separado bajo T004/T010 y su propia autorización. Un paquete que compile no acredita que el SP exista ni autoriza desplegar el proveedor antes del gate de datos.

## Secuencia de preparación recomendada

1. Developer backend termina retest y declara las fuentes congeladas con sus hashes. Coordinator concilia la versión con el cliente.
2. Acordar un único dueño del staging para no copiar mientras otro agente modifica fuentes. Revalidar los hashes contra el inventario; si cambian, generar nueva comparación en vez de usar esta como congelación.
3. Crear una carpeta **nueva** con el layout de tres componentes. Copiar solo la allowlist descrita; comparar cada destino con su fuente oficial y comprobar que no haya archivos privados/de QA.
4. Desde esa copia, validar build/publicación y referencias; no compilar a ciegas desde el paquete Mac viejo ni sobrescribir el código oficial. Registrar diferencias y manifiesto exacto.
5. Solo después ejecutar Empacar con salida nueva y congelar su SHA; Preparar/Enviar conservan sus puertas y la autorización correspondiente. No se ejecutó ninguno de esos pasos aquí.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Congelar proveedor007 tras retest | Developer | Mapeo auditado; API aún estaba en integración al recibir esta tarea | Entregar SHA fuente y resultados finales, incluidos validación/error/UTC; acordar ownership de staging |
| Preparar staging exacto de tres componentes | Developer | Pendiente de congelación; esta revisión no creó copia ni paquete | Crear carpeta nueva por allowlist, verificar hash por archivo y build, manteniendo SQL/config fuera |
| Conciliar alcance de candidata y gates | Coordinator | Nueva Mac no presenta drift de fuentes; seis diferencias Windows documentadas | Enlazar esta evidencia y conservar resultados de regresión sin transformarlos en PASS integral |
| Continuar cotejo UI del harness007 | Tester | Servidor4217r4 sigue activo; control IAB detenido según Coordinator | Retomar en el mismo navegador cuando vuelva el control, sin introducir navegador personal |
