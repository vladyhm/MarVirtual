# Evidencia Tester — navegador aislado SPEC 005

- Fecha: 2026-12-02 · America/Mexico_City.
- Candidato: build Angular de pruebas `spec005-harness` en
  `MarVirtualWeb/dist/spec005-harness/browser`.
- URL: `http://127.0.0.1:4305/administracion-accesos`.
- Entrada reproducible: desde la raíz, `pwsh -NoProfile -File
  specs/005-explorador-accesos/tests/Start-Spec005AngularHarness.ps1
  -Accion Iniciar`; compila el build aislado y sirve únicamente en loopback.
- Reset: abrir una pestaña nueva o recargar; no hay estado persistente. No
  requiere Google, cuentas reales, API DEV, Foundry ni SQL.
- Identidad: build de test instala un operador sintético sólo en este bundle y
  mantiene la ruta protegida por `faroAccessGuard`; no modifica el login Faro.
- Navegador: pestañas nuevas del navegador IAB de Codex (Chromium); la versión
  puntual no la expone el control de navegador.
- Git: repo MarVirtualPlatform `main`, HEAD
  `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol con cambios locales. API_dev
  no tiene repo Git verificable.

## Huellas del candidato

| Artefacto | SHA-256 |
|---|---|
| `index.html` | `15D837F6C062425DFA3FBD9EBA969E8A91F118B34CDFFA4510148F0B772EB90E` |
| `main.js` | `4D221BC6DF79FA7CE0ADFD4C1575A03E3B35055A34BDE54637E994464BFA07FF` |
| `styles.css` | `C5F62BFA26EE6117CE4A4E58CAF80254A1635491B8A7F5F37AF722C5C93667CB` |
| `chunk-GEYNGLUX.js` | `D2C106AAD0F283206AE9CCA09FB4124A0B695CB6223DB07625DC6450A961CD25` |
| fuente del harness `src/test-harness/spec005/main.ts` | `897AF3BB1F6CB3B3B68F37485839B087381F71D9C1D5C347D3FAD0777CD6635B` |
| launcher `Start-Spec005AngularHarness.ps1` | `C409392B48220DEDCC5F7C7C6DE4C150FE5A72DA04F4E156EF44BE95BAECA739` |
| servidor `Serve-Spec005Harness.py` | `9F7E5114FC30415F6C9259D2ACB1CC6110BB71C5B726AE3056704FE934FA5850` |

## Pruebas de navegador repetibles

Tester abrió una pestaña recién creada después del smoke de Development. El
árbol accesible mostró primero «Aún no hay conversaciones»; se ejecutó cada
consulta desde el compositor visible. Se cerró la pestaña al concluir.

| Caso | Pregunta | Resultado observado | Estado |
|---|---|---|---|
| T005-32 | `Dame la descripción del ROL User` | `Descripción del rol User` · `SPEC005PQA_APP_A` · `User — Descripción sintética del rol público.` No presentó coincidencias de cuentas. | PASS |
| T005-33 | `Dame la descripción del ROL User en EL FARO` | `Descripción del rol User en ELFARO` · `ELFARO` · `User — Descripción sintética del rol público.` No mostró otra aplicación. | PASS |

Este resultado acredita el flujo visual Angular y el filtro en el build
controlado. Las respuestas provienen del mock; no acredita llamadas reales a
Mantarraya, Foundry, SQL ni autenticación Google. La evidencia conservada es
esta transcripción del árbol accesible; no se guardó captura de pantalla, por
lo que no se usa para dar por completada T028 ni el cotejo visual de T005-31.
