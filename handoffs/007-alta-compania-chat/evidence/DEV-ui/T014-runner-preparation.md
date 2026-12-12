# T014 — preparación del runner UI aislado

**Responsable:** Developer. **Fecha/zona:** 2026-12-07, America/Mexico_City (UTC−06:00); autocomprobación final 17:37:56−06:00. **Resultado:** PARTIAL. Encargo de Coordinator: preparar exclusivamente el runner de B-007-003 con mocks; no ejecutar integración ni QA de Tester.

## Fuente, aislamiento y alcance

Se añadió `MarVirtualWeb/scripts/spec007-company-registration.mjs`, SHA-256 `C8316E177C28E967D40E37B4BF6CC75FB9D9970F17ECFE869D38937820306EA8`. Node usa solo módulos incorporados; no se instalaron paquetes. `--prepare` genera un manifiesto sin build, red o navegador. `--serve` compila la configuración existente `spec006-harness` y sirve sus archivos en un puerto aleatorio de `127.0.0.1`, sin proxy. No lanza navegador ni accede a un perfil.

El harness existente sustituye autenticación y chat por proveedores sintéticos. Se conservaron sin edición sus fuentes, la configuración Angular y el runner006:

| Archivo en MarVirtualWeb | SHA-256 conservado |
|---|---|
| `src/test-harness/spec006/main.ts` | `7DFF10126F338AD62037FD5007497FEB3F83DF2F3A430B16799CDAD78EE66824` |
| `scripts/spec006-clipboard-smoke.mjs` | `CD9DC0D164679A9863461BE5097FCF68329BC8384415C856F208C7EF787A869C` |
| `angular.json` | `366F89CAA44F5F6CA23AFFF58EE0CFDACBE51F7A83423DB5EE8B08820D65A807` |

Se verifican los hashes preservados y los de las fuentes UI antes/después del build. El manifiesto de build incluye los hashes de todos sus archivos. Los artefactos finales se generan en una carpeta nueva bajo `MarVirtualWeb/.angular/spec007-ui-build/`, acreditada como ignorada por Git. No se modificó ni ejecutó la suite006: conservar hashes no equivale a una regresión PASS.

El servidor rechaza `/api`, `/auth` y `/RAG-MarVirtual` con403; nunca reenvía solicitudes. CSP limita conexiones, fuentes, imágenes y frames al mismo origen/data según el tipo. Su único POST de instrumentación guarda observaciones propias con nonce y límite de tamaño. En esta preparación no hubo API de negocio, SQL, cuentas, SECRET, sesión personal ni Foundry.

## Casos preparados, todavía sin ejecución de navegador

| Caso | Instrumentación preparada | Estado real |
|---|---|---|
| AC01 | Cinco marcos32×32, paleta verde, plus interior debajo del icono y microcopia; computed de fuente/outline y geometría por entidad | BLOCKED para aceptación: falta baselineT002, captura, fuente renderizada y foco observado |
| AC03 | Comando exacto, foco en input y contadores antes/después; rutas separadas DOM programática y ratón/Enter/Espacio nativos | Preparado; no ejecutado en navegador |
| AC04 | Repetición idempotente del comando, borrador sintético ordinario y de2000 UTF-16 intactos, aviso y vaciado voluntario | Preparado; no ejecutado en navegador |
| AC05-UI | Cuatro plus decorativos sin botón/rol/tabulación/acción y Dispositivos sin plus; cero cambios/solicitudes al pulsarlos | Preparado; no ejecutado. AC05-API y AC05 completo fuera de esta entrega |

El modo de observación configura un iframe same-origin de1440×900 y390×844 y comprueba `innerWidth/innerHeight`; no acredita el tamaño de la ventana principal del navegador. Las navegaciones exigen el token nuevo de cada carga para no observar el documento anterior. Registra solicitudes de los proveedores mock, mensajes y recursos antes/después de cada acción, tras esperar fuentes/imágenes iniciales. Los eventos programáticos se etiquetan DOM, sin atribuirles ratón o teclado reales. La vía nativa exige `isTrusted`, tecla observada y detalle compatible; para Enter/Espacio conserva computed antes de activar el botón. Ningún dato de esa vía existe aún en esta entrega.

Las fuentes externas están bloqueadas. Una familia CSS declarada Inter no prueba qué fuente se renderizó. El runner deja AC01 en PARTIAL incluso si computed/geometría coinciden, y no puede emitir T002 visual PASS ni un dictamen de Tester.

## Verificaciones realmente ejecutadas

```powershell
node --check MarVirtualWeb/scripts/spec007-company-registration.mjs
node MarVirtualWeb/scripts/spec007-company-registration.mjs --prepare --evidence-dir handoffs/007-alta-compania-chat/evidence/DEV-ui/T014-preparation-20261207-r4
node MarVirtualWeb/scripts/spec007-company-registration.mjs --serve --evidence-dir handoffs/007-alta-compania-chat/evidence/DEV-ui/T014-server-check-20261207-r4
```

- Sintaxis Node: PASS, salida0.
- Preparación r4: salida0, estado PARTIAL, `browserExecuted=false` y cuatro casos pendientes.
- Build del harness final: PASS en1.963s, salida0 del proceso Angular. No se ejecutó producto/API ni una suite funcional.
- HTTP propio mediante `Invoke-WebRequest`: runner200, ruta estática del harness200, ruta de prueba prohibida403 y cabecera `connect-src 'self'` comprobada. Esa ruta403 pertenece únicamente al servidor estático propio; no se llamó Mantarraya.
- Se detuvo el PID exacto del helper propio tras comprobar ejecutable/línea de comando y carpeta de ejecución. La sesión del proceso detenido terminó con salida1 por esa detención; no es una falla del build.

| Evidencia final bajo DEV-ui | SHA-256 |
|---|---|
| `T014-preparation-20261207-r4/preparation.json` | `AAB677D8AAEC72EB83DEAFB0B91A2826934E7B2A0F9174832773D07B5070D0BE` |
| `T014-server-check-20261207-r4/build-manifest.json` | `713A3476721A741F2DD182941A4FE272D8A53821FD0BFCC3CF1738D64F50F2DD` |
| `T014-server-check-20261207-r4/protocol-check.json` | `E9080CCCBB8A4975A5638507F8EB1B216BB1F5DE0E28793EF50461BB33BC2B98` |

Los intentos r1–r3 se conservan como preparación intermedia. En el checkHTTP r1, `Headers['Content-Security-Policy'].ToString()` leyó mal una colección y produjo un falso negativo; r2 documenta el límite del lector y comprueba la cabecera uniendo sus valores. No se oculta ni convierte el primer resultado en PASS. Antes del último ajuste del runner se conservó `snapshots/spec007-company-registration-v001.mjs`, SHA `D30D4071218E3F45B0EBD1AFB689B1E4B8D4B12FEEAC16F622DF7A0CA0829DA3`.

La revisión automática rechazó el comando de limpieza de dos carpetas de build generadas r1/r2 («blocked by policy»). No se borraron ni se reintentó el rechazo. Se conservan con su evidencia; los builds finales usan la caché Angular ignorada.

## Canal y siguiente ejecución

No se abrió @Browser: no hay comprobación de alcance loopback, perfil, render, foco o capturas de ese canal. La página no requiere login; su uso posterior exige acreditar un @Browser aislado, sin perfil personal. No usar este servidor mock como destino del login Google de DEV.

Para una ejecución nueva, `node MarVirtualWeb/scripts/spec007-company-registration.mjs --serve` genera carpeta y URL nuevas. Desde el canal aislado acreditado, abrir la URL impresa, ejecutar observaciones DOM y después los seis controles nativos (ratón/Enter/Espacio por tamaño), capturar ambos estados y verificar fuentes/foco contra T002. El proceso debe detenerse al terminar. El runner por sí solo no acredita el canal ni la aceptación visual.

**Git revalidado:** plataforma `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`;384 entradas existentes al cierre técnico, sin limpiar ni adoptar trabajo ajeno. No commit/push, SDD, CURRENT_TASK o TEST_REPORT modificados.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Integrar la preparación T014 | Coordinator | PARTIAL; runner y evidencia disponibles | Conservar el gate visual y no cerrar los AC por checks estáticos |
| Ejecutar UI y contrastar T002 | Developer | Requiere canal aislado acreditado y baseline render/foco | Ejecutar ambos tamaños e interacciones nativas y publicar observaciones/capturas reales |
| QA independiente T033 | Tester | Candidata y gates de QA todavía pendientes | Ejecutar sus comprobaciones propias sin atribuirse esta preparación |
