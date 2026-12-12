# T001 — Manifiesto de fuentes y baseline previo a SPEC 007

- **Productor/ejecución:** Developer, DEV-007-001, B-007-001/T001.
- **Fecha/zona:** 2026-12-07, America/Mexico_City (UTC−06:00); inicio del pull 16:53:39.
- **Autorización:** PO-007-DEV-011, registrada en `../AUTHORIZATIONS.md`; asignación T001/T003/T004 en el chat vigente.
- **Resultado T001:** COMPLETADA la revalidación, descarga, cotejo y mapeo. No se sincronizaron fuentes ni se declaró homologación. Las diferencias se conservan para el trabajo posterior.

## Raíz, selector y Git

Raíz observada: `D:/Proyectos/MarVirtualPlatform`. `.specify/feature.json` selecciona `specs/007-alta-compania-chat`; no había variables `SPECIFY_*`. Git plataforma: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, 384 entradas preexistentes al iniciar el pull. No se cambió rama, inicializó Git, hizo commit/push ni descartó trabajo.

Git en `../API_dev`: **NO_DISPONIBLE**. Los hashes identifican las fuentes; el HEAD de la plataforma no identifica un build de la API ni de Angular con cambios locales.

## Runbook vigente y operación realizada

Se leyeron el runbook y script existentes antes de ejecutar solo `Traer`:

| Fuente | SHA-256 |
|---|---|
| Runbook `C:/Users/vlady/Mantarraya-Dev-Acceso/LEEME-CODEX.md` | `0C2955334689DCAA34D74670883079F1A7CE8FB4D3C6E1C067DB29741A7CF70D` |
| Helper `C:/Users/vlady/Mantarraya-Dev-Acceso/Mantarraya-Dev.ps1` | `4D8F65324DA870AE3F5CAFF4B34DBB2A44B4695F37F344B3CE0C0B2EB899CF27` |

```powershell
& 'C:/Users/vlady/Mantarraya-Dev-Acceso/Mantarraya-Dev.ps1' -Accion Traer -Paquete 'D:/Proyectos/API_dev/comparaciones/spec007-20261207-165339/Mantarraya-Mac-20261207-165339.tar.gz'
tar.exe -tf '<paquete anterior>'
tar.exe -xzf '<paquete anterior>' -C 'D:/Proyectos/API_dev/comparaciones/spec007-20261207-165339/referencia-mac'
```

El helper detectó la Mac `192.168.3.182` desde el túnel existente y usó el acceso SSH restringido ya instalado. No se ejecutaron Instalar/Preparar/Enviar/Empacar ni se modificaron servicios, contenedor, configuración privada o SQL. El tar se validó y sus 146 entradas se comprobaron contra rutas absolutas/`..` y salida del directorio antes de extraer en una carpeta nueva. No hubo sobrescritura de `API_dev`, `Codigo-Mac` o comparaciones anteriores.

| Artefacto recuperable, rutas desde la raíz de trabajo | SHA-256 |
|---|---|
| `../API_dev/comparaciones/spec007-20261207-165339/Mantarraya-Mac-20261207-165339.tar.gz` | `142AD21BA37ECD853401E4E13C32B73AAE921E72374DF405BD40DC16FA1845EF` |
| `../API_dev/comparaciones/spec007-20261207-165339/comparison-packaged.json` | `3F35A98922EFF3CB095097EADA7F89453DC00DABAA45192B3F0880B7F930FCCF` |
| `../API_dev/comparaciones/spec007-20261207-165339/comparison.json` | `CB1C44E3F64D87D047143ECD86DD980B00B2F81784C568CEA9A10D0590CAF65E` |
| `../API_dev/comparaciones/spec007-20261207-165339/source-before.json` | `31C9A84E60186F3F1E3874018C6A376892FD4D6C678DD6BD4B48A66933D1D0AC` |
| `../API_dev/comparaciones/spec007-20261207-165339/source-after.json` | `DD4062C43DB30062DD090757DF9BBC761E11D1BC26D1DF5533E7053617D21D93` |

Los manifiestos antes/después cubren 123 archivos `.cs/.csproj/.html`; comparación por componente/ruta/SHA: **0 cambios durante el pull**. Su serialización conserva orden de enumeración distinto, por lo que sus hashes de archivo no son iguales. El cotejo completo adicional cubre los 126 archivos empaquetados, incluyendo dos scripts y el `.http`; los tres adicionales coinciden. No se leyó su contenido ni se registraron valores privados. No aparecieron archivos con patrones privados excluidos por el empaquetador; esto no sustituye una revisión de secretos de una futura candidata.

## Mapeo Docker y cotejo completo

| Componente oficial | Ruta del paquete bajo `referencia-mac/` | Archivos | Iguales | Diferentes |
|---|---|---:|---:|---:|
| `../API_dev/Mantarraya.Auth.Api` | `MarVirtualPlatform/API/Mantarraya.Auth.Api` | 118 | 114 | 4 |
| `../API_dev/Utilerias` | `MarVirtualPlatform/API/Utilerias` | 6 | 6 | 0 |
| `../Hineba/Shared/Hineba.AlphaInventory` | `Hineba/Shared/Hineba.AlphaInventory` | 2 | 2 | 0 |
| Total | Tres carpetas presentes; sin sustitución | 126 | 122 | 4 |

Las cuatro diferencias Auth conservadas:

| Ruta relativa a Auth | SHA oficial Windows | SHA Mac |
|---|---|---|
| `Controllers/Rag/RagMarVirtualController.cs` | `331EFB3ADC063A919621CCC1FE6C2374169B246E216D0BFA69DC53C95C4F7391` | `5526693753F76A39F6B4FD8DCD8BF3D04C624EBFAE2E9CA18E0DFCB82E62B58C` |
| `Controllers/Rag/RagMarVirtualPresentation.cs` | `701A5EAA5F6D942F39D281095837084628D31F9702164D0C28F12207F4B17192` | `59E5624BE071D9AF9364C18409B8D7C1CB29649DC12DDBFCCD1F06B47DF045B3` |
| `Controllers/Rag/RagMarVirtualSelectablePresentation.cs` | `EE3FFFB6B957DAD4ED1F39E6661C68E159F0E0C06029A363C6B11C0EBB6E477B` | `DB0E9BDC47A981F918EE92D3306525126430B36F862E26FCB66783172732A407` |
| `Services/FoundryRagChatIntentClassifier.cs` | `5F9421F8DF2FEF190CEA49E31E34B6786CF34848F7DBC8FBBC8EF8272261A3F5` | `DE63387DCDAA0EAAFBDB682A99F02F30FFEC76D78302305DA8FAAF139F12F325` |

La correspondencia de rutas está acreditada; no implica equivalencia de esas versiones ni aprueba incorporar automáticamente cambios de SPEC006. T028 deberá crear y validar su staging desde las fuentes revisadas, manteniendo esta distinción.

## Baseline SPEC006 por SHA y casos afectados

Fuente de estado leída: `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md`, SHA `CA98E3C69D59F477B8CF9AC3077E0C0A371E042CA20E34D09C4C82325CFDADA0`. SPEC006 está CLOSED por excepción PO-006-CLOSE-002; `QA_PASSED=NO`, sin candidata final común de cierre.

- Baseline DEV reportado allí: **fix62**, paquete `036F50BFA0D0598DBD4EB7E8B5B4D59F1BF77227661D2F052951B69063A4EC6D`, tag `mantarraya-dev:rel-036f50bfa0d0598dbd4eb7e8b5b4d59f1bf77227661d2f052951b69063a4ec6d`. El manifiesto de imagen reportado es `sha256:eea548af107b6f7576f561c32af17f3764a41519605a881c0fbff370ad3ca1bf`; no se re-inspeccionó la imagen en esta tarea.
- Fix65 falló smoke y fue retirado; r3 local tiene evidencia técnica sin candidata desplegada. El pull actual y sus cuatro diferencias son la evidencia independiente de fuentes; no se equipara su hash tar al hash del paquete de despliegue.

| Casos de regresión 007 | Baseline de caso/versión que se conserva | Límite para 007 |
|---|---|---|
| AC21 consultas y referencias de seis entidades | T066 conserva PARTIAL de catálogos/relaciones en fix36; USER global BLOCKED y DEVICE global no repetir en DEV compartido | Preparar expected sintético propio y comprobar solo superficies afectadas; no copiar filas personales ni reutilizar un conteo como exact-set |
| AC21 formulaciones y camino Foundry | T056 PARTIAL Tester fix38; T078/T079 smoke fix65 FAIL y r3 técnico sin QA | Comparar el cambio 007 con fuentes Windows/Mac y probar regresión focal; no heredar un PASS del proveedor |
| AC21/22 presentación, selección/inserción e historial | T072 Development 30/30 y T073 Tester 60/60 son históricos fix36, paquete `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE` | Los SHA difieren del baseline DEV actual. Mantener esos dictámenes históricos y generar evidencia por candidata/caso 007, sin transformarlos en QA global |

Hashes de la superficie Angular observada antes de los cambios 007:

| Ruta bajo `MarVirtualWeb/src/app/features/access-admin/` | SHA-256 |
|---|---|
| `pages/access-admin-page.ts` | `50CF8617516169766B6DAD54D30166909402583650BEFDE51C89A4214FE9D1D0` |
| `pages/access-admin-page.html` | `AB269FF245B0C783DBD01B060D174903690C80A82683EE8A8EA69E410ED0A252` |
| `pages/access-admin-page.scss` | `6479AC61D10F6FA3CE2546178EBBB729F144577357E2F4C017A38DC43A1D9360` |
| `components/entity-relationships/entity-relationships.component.ts` | `CD0F35E44B218B556319D0933E2E49494A46D278942C3DAEAD61C7C9E6F5DEED` |
| `components/entity-relationships/entity-relationships.component.html` | `0E907AFE92DB9CFC7665356A33CC4D13AD9C9DD6307358F0C267D9A20588C45E` |
| `components/entity-relationships/entity-relationships.component.scss` | `1E6333D30F621A4CA3B59787EFE23B97F9431CD778E564099CC370C719D3DEAE` |
| `models/access-admin-chat.models.ts` | `3F21D72A430054A7B2F6AA226AFE0E9884A0B1D52F87BFD79DE06DC6F9312A2D` |
| `services/access-admin-chat.service.ts` | `3A3771884CC3A6A43F2C3BEC4A1D17582D9CBB69AD137E3F1973CADC2396CFB0` |

No se ejecutaron build, pruebas funcionales ni QA en T001. El resultado acredita preparación de fuentes y preservación; T003/T004 mantienen sus propias condiciones.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Registrar T001 como completada y conservar diferencias | Coordinator | Evidencia de pull/cotejo/mapeo/baseline disponible | Enlazar este manifiesto sin declarar homologación ni heredar QA006 |
| Resolver dependencias de cuentas y preflight | Developer | T003/T004 separados; sin cambio API todavía | Continuar las ramas autorizadas y entregar sus bloqueos/evidencia |
