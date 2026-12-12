# Tester — comando reutilizable de login en localhost:4200

**Fecha/zona:** 2026-12-08, America/Mexico_City.
**Ejecutor:** Tester, ejecución propia desde raíz MarVirtualPlatform, un proceso y contexto Chromium limpio por alias.
**Destino fijo:** `http://localhost:4200/login`.
**Alcance:** validar el entrypoint estable solicitado por el PO y la autenticación de los tres alias existentes. No es QA global, AC06 completo ni las tres rondas T044.

Se revisó el entrypoint `tools/faro-qa-runner/src/login-dev.mjs`, que usa el lector acotado existente de SECRET en memoria, formulario real y un solo submit. No se modificó su implementación. No se ejecutó SQL ni se cambiaron relaciones/roles; tampoco se habilitaron endpoints de confirmación o altas. No se hicieron reintentos.

## Comandos propios y resultados

Desde la raíz del repositorio se ejecutó una vez cada comando:

```powershell
npm run --prefix tools/faro-qa-runner login -- --alias A-CHAT --output tester-chat-command-20261208-01
npm run --prefix tools/faro-qa-runner login -- --alias A-MFRIOS --output tester-mfrios-command-20261208-01
npm run --prefix tools/faro-qa-runner login -- --alias A-SIN-CHAT --output tester-sinchat-command-20261208-01
```

| Alias | Exit | stdout de estados | Login | my-screens | Historial | Ruta tras login | Submit | Logout / contexto |
|---|---|---|---|---|---|---|---|---|
| A-CHAT | 0 | `AUTHENTICATED login=200 HISTORY_ALLOWED` | 200 | 200 | 200 | `/administracion-accesos` | 1 | logout200, context-clear204, navegador cerrado |
| A-MFRIOS | 0 | `AUTHENTICATED login=200 PROTECTED_ROUTE_NOT_REACHED` | 200 | 200 | No solicitado/observado | `/login` | 1 | logout200, navegador cerrado |
| A-SIN-CHAT | 0 | `AUTHENTICATED login=200 PROTECTED_ROUTE_NOT_REACHED` | 200 | 200 | No solicitado/observado | `/login` | 1 | logout200, navegador cerrado |

**Dictamen focal:** el comando de login es operativo para los tres aliases en4200. A-CHAT autentica y accede al historial protegido; los otros dos autentican pero no alcanzan la ruta protegida. El código de salida0 del comando acredita autenticación exitosa, no autorización CHAT ni PASS global.

No se solicitó a los aliases negativos un recurso protegido para observar HTTP403 ni se probó el endpoint de confirmación. Por tanto, la denegación API CHAT/alta sigue sin acreditarse en estas ejecuciones y el redirect de UI no se presenta como ese resultado. No se declara `my-screens` vacío porque este comando solo registró su estado HTTP.

Los resultados sanitizados conservan huellas de los scripts públicos observados. Las tres ejecuciones terminaron con `stage=login-completed`, `browserClosed=true`, `logoutStatus=200` y sin error de cleanup. No se guardaron credenciales, cuerpos de login, tokens, cabeceras, HAR, video, trazas ni capturas.

## Evidencia

Rutas relativas a `handoffs/007-alta-compania-chat/evidence/`:

| Artefacto | SHA256 |
|---|---|
| `qa-login/tester-chat-command-20261208-01/result.json` | `D10440FD069A32E0607C62B37CAEEE622FF8114DCFF180C3026A035ACCD64B88` |
| `qa-login/tester-mfrios-command-20261208-01/result.json` | `119D7BFD9E835B48F27F2935D9E576FC67A4B8B434C2795EA08B37FFF14A2947` |
| `qa-login/tester-sinchat-command-20261208-01/result.json` | `1D78F22DFB59A3339C032DC0ED63F36A3B721A2E87DFAAD767117E50C93B2151` |

Entrypoint probado SHA256 `A9F7E57F7DEA507F91F2ADDAA84290C7DD5A0BB72CA6B5311E9BE20BB1219749`; `package.json` SHA256 `F346513B563E1FC8C67E01BD72F43B57374731CB069B9057D69E5866B17D203F`.

No se editaron artefactos canónicos SDD ni TEST_REPORT/DEV_REPORT en este encargo. Root/Coordinator reciben este resumen para conciliar el resultado y continuar las pruebas autorizadas mediante la sesión reusable del entrypoint.
