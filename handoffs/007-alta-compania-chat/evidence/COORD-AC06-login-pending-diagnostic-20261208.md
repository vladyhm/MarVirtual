# Diagnóstico Coordinator — login A-SIN-CHAT pendiente en DEV

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Alcance:** análisis de solo lectura posterior al único envío Web documentado en SDD-007-092. No se volvió a enviar el formulario; no se leyeron credenciales ni cuerpos/tokens HTTP; no se cambiaron código, permisos, cuentas o datos.

## Resultado visible del intento existente

En el IAB del mismo hilo principal, tab 11 siguió en `http://localhost:4200/login`; el árbol accesible mostró el botón deshabilitado «Validando…». No se observó redirección, texto de error ni estado HTTP. La pestaña original autenticada seguía en `/administracion-accesos` y no se usó como A-SIN-CHAT. Por tanto, la autenticación del intento sigue SIN RESULTADO y la autorización Web/alta NO EJECUTADA.

## Diagnóstico reproducible del cliente

Fuentes inspeccionadas en estado actual:

| Archivo | Evidencia | SHA-256 |
|---|---|---|
| `MarVirtualWeb/src/app/features/login/pages/login-page.ts` | `signInDev()` pone `isSubmitting=true`, espera `devLoginSession.login()` en línea 67 y solo lo restablece en `finally` (líneas 75–77). El mensaje de error solo se establece en `catch` (línea 73). | `D51A95946F7CE0C3F8E8344AF936B7979C122F6828D31CF27C0B9C09FBA1785A` |
| `MarVirtualWeb/src/app/features/login/services/dev-login-session.service.ts` | `login()` usa `firstValueFrom(HttpClient.post(...))`; la llamada no aplica timeout/cancelación (líneas 13–20). La ruta se forma desde `environment.apiBaseUrl` como `/auth/login`. | `19F9FD65B8E5220E3FDB02CCD1A6219B6B72ECF48879C3153128C42B360191B2` |
| `MarVirtualWeb/src/app/features/login/pages/login-page.html` | El botón queda deshabilitado mientras `isSubmitting` es true y presenta «Validando…» (líneas 63–64). | `365DAFCF2FDE0429816415154E5D9518FDD898031A8EE1F71C57FC2CE2FDBCAB` |
| `MarVirtualWeb/src/app/core/config/environment.development.ts` | `apiBaseUrl: '/api'`. | `1FC877F887916BC97E0318017FCD4375C0DE361AF679E7F51E465E638DD470EE` |
| `MarVirtualWeb/proxy.mantarraya-dev.json` | `/api/**` apunta a `http://127.0.0.1:15009`. | `53597109E9F5573446AA3F4A344EB817488D0C8D76A894D15C36BB7209FB4F39` |

**Conclusión limitada:** si el POST `/api/auth/login` permanece sin emitir respuesta, el cliente actual conserva `isSubmitting=true`, no muestra error y deja «Validando…» indefinidamente. Esto concuerda con la pantalla observada. El código y la UI no prueban por qué quedó pendiente la solicitud ni si el servidor procesó el login; no se atribuye el problema a credenciales, SQL ni permisos.

## Comprobaciones de conectividad sin credenciales

Se hicieron únicamente solicitudes **GET** a la ruta de login, sin cuerpo ni autenticación, una por el proxy local y otra al listener configurado:

| Destino | Método | Estado | Bytes de cuerpo | Interpretación |
|---|---|---:|---:|---|
| `http://localhost:4200/api/Auth/login` | GET | 405 | 0 | La ruta por el proxy responde; GET no es el método admitido |
| `http://127.0.0.1:15009/api/Auth/login` | GET | 405 | 0 | La ruta directa responde igual; GET no es el método admitido |

Comando reproducible no secreto: `Invoke-WebRequest -Method Get -TimeoutSec 5 -SkipHttpErrorCheck <URL>`; salida reducida a nombre del destino, código HTTP y longitud del cuerpo. Estas comprobaciones demuestran respuesta de las rutas al método GET en el momento de la consulta; **no** prueban la respuesta/duración del POST anterior, ni que el proxy haya finalizado aquel POST.

## Evidencia pendiente necesaria para aislar el backend

El diagnóstico actual establece la condición de espera de Angular, pero no la causa servidor. Hace falta correlacionar la solicitud POST original por hora y ruta en la telemetría del proxy/API DEV y registrar solo status, duración y un identificador de correlación saneado, sin usuario, cuerpo, cookies, headers de autorización ni tokens. No se debe volver a enviar el login mientras esa solicitud siga pendiente. Al conocerse la respuesta/error, Tester puede continuar en sesión QA separada y registrar autenticación y denegación de alta por separado.

No se modificó implementación y no se ejecutaron suites. Los snapshots anteriores al registro se conservan en `snapshots/TEST_REPORT-pre-root-AC06-login-diag-20261208-072600.md` (SHA-256 `E05F31097D26D73DABF11928763872AE75090B5193BD60B426B6AB2E00B4CEB6`) y `snapshots/CURRENT_TASK-pre-root-AC06-login-diag-20261208-072600.md` (SHA-256 `B0156AF97D9992D698A58BBCEAB84A8CDE7CE31BA3CB85645239B82D96155BBF`).
