# Preparación Tester Q021 / T061

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Estado:** preparación solamente; T061 no ejecutado y permanece `BLOCKED` hasta recibir handoff T060 con SHA candidato, setup y script/marker de fixture Q021.

## Matriz reproducible

- Fuente: Q-021, FR-048/049 y `specs/006-portapapeles-visual-chat/tests/test-plan.md`.
- `TESTER-Q021-pattern-matrix-20261204.json`: 17 formas de frase × 6 tipos = 102 combinaciones canónicas, expandidas por alias hasta 187 casos; 18 controles de mayúsculas/acentos/pregunta; 3 negativos `permisos`, `appx`, `usuariosfoo` con ejecución API Angular retenida hasta el handoff Q020 que garantice la ruta de no coincidencia sin llamar Foundry.
- El registro histórico no conserva siete frases literales separadas para Aplicaciones. T061 usa como conjunto reproducible la lista proporcionada para Q021 por Coordinator/PO: Tráeme, Traime, Dame, Dime, Pásame, Muéstrame y Enséñame las aplicaciones. Incluye una forma para Compañías, Pantallas, Roles, Usuarios y Dispositivos.
- Alias incluidos: compañías/empresas; aplicaciones/apps; pantallas/vistas; roles (sin tratar “permisos” como rol); usuarios/cuentas; dispositivos/dispositivos registrados. El plan también requiere límites de palabra, mayúsculas, acentos opcionales y signos `¿?`.

## Runner preparado

- `TESTER-Q021-DEV-20261204.mjs`, SHA-256 `1EFEC2FC6C438344603789AC5D2A77F63FBFDE64A6EB5CEAF5D5EAEC31B41589`. `node --check` pasó para el runner y el generador; la matriz generada contiene las cardinalidades indicadas. Esto es validación sintáctica/estructural, no QA del producto.
- Requiere `SPEC006_Q021_T061_READY=YES`, SHA-256 del candidato, ruta del fixture y marker de la aplicación huérfana. El gate está antes de fixture, login o request. Candidato y digest se registran como declarados por Coordinator, no como verificados de manera independiente por este script.
- Flujo fijado: Load → Verify; para cada chat de caso aislado, Reset → Verify; una única verificación final Reset → Verify. La continuación de relación permanece en el mismo chat y no se reinicia entre pregunta y seguimiento.
- Captura saneada conserva status, intent, tipo de presentación, conteo, tipos, HMAC efímero aleatorio, contador de agente, aserciones booleanas y hash de comparación. No escribe pregunta exacta, filas, etiquetas, IDs, correos, teléfonos, tokens ni secretos. El HMAC no permite comparar corridas porque la clave cambia en cada ejecución.
- Verificaciones T061: equivalencia de las siete consultas de Aplicaciones con “Dame las aplicaciones”; una consulta de cada otro tipo; compañías `MarV02`/TPRefacciones Refa y app huérfana; relación HINEBA empresa→aplicaciones y HINEBA aplicación→compañías; seguimiento conservando contexto; misma lista global con ficha seleccionada/sin filtro oculto; contador Foundry cero.

## Entrada y ejecución futura

Handoff requerido de Coordinator/Development: T060 `READY_FOR_QA`, SHA exacto y versión candidata, fixture Q021 documentado y accesible, marker de app huérfana, endpoint/versión activos y criterios de respuesta para las dos direcciones relacionales. Tester revalidará por separado el candidato/handoff antes de quitar el gate.

Arranque Angular, sólo después del handoff:

```powershell
Set-Location 'D:\Proyectos\MarVirtualPlatform\MarVirtualWeb'
npm run start -- --configuration development --host localhost --port 4200
```

El `angular.json` configura `proxy.mantarraya-dev.json` para `/api`; el script usará `http://localhost:4200`, Swagger para disponibilidad y el proxy para el recorrido funcional. No usa navegador personal: inicia Edge headless con perfil temporal `spec006-q021-tester-*` y elimina el perfil al cerrar.

Comando condicionado al handoff (no ejecutar antes):

```powershell
$env:SPEC006_Q021_T061_READY='YES'
$env:SPEC006_Q021_CANDIDATE_SHA='<SHA-256-del-handoff-T060>'
$env:SPEC006_Q021_FIXTURE_SCRIPT='D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006DevFixture.ps1'
$env:SPEC006_Q021_ORPHAN_APP_MARKER='<marker-sintético-del-handoff-T060>'
node --max-old-space-size=256 --max-semi-space-size=4 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q021-DEV-20261204.mjs'
```

No se ejecutó Angular, login QA, fixture SQL, API DEV, Foundry o consulta de datos en esta preparación. No se marca `READY_FOR_QA`, `QA_PASSED` ni cierre.
