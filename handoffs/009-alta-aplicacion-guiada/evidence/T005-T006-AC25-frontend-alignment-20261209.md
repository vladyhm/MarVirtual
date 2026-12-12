# T005/T006 — alineación local Angular para `/open`

**Estado de esta implementación:** frontend local y suites unitarias focales `PASS`. La observación de integración AC-009-25 sigue `PARTIAL`: no se repitió HTTP y no se acredita aquí una candidata API runtime.

## Cambios

- El tipo y validador de `TemporaryGuidedConversationResult` ahora exigen los campos contractuales: IDs de conversación/flujo, `activeStep`, `revision`, `command`, `firstQuestion`, `panel` y `replayed`. El API service rechaza una respuesta incompleta con un error estable.
- `ApplicationRegistrationFlow.initializeFromOpen()` crea el snapshot del panel desde la respuesta de apertura y preserva Name/Code/operación/revisión/replay. Para un alta temporal no llama `/view`; el caso de conversación preseleccionada sigue usando su lectura `/view`.
- `startApplicationRegistration()` toma command y primera pregunta del servidor e inicia los turnos de chat con esos textos. La interfaz ya no interpreta la respuesta como `userMessage`/`assistantMessage` ni reconstruye la pregunta inicial.
- Se actualizaron pruebas del API service, Flow y página; las comparaciones de replay requieren IDs de mensaje no nulos y validan que la respuesta reutilice los mismos IDs y refleje CODE/Name actuales.

## Verificación

Comando focal:

```powershell
npx ng test --watch=false --include src/app/features/access-admin/services/application-registration-api.spec.ts --include src/app/features/access-admin/services/application-registration-flow.spec.ts --include src/app/features/access-admin/pages/access-admin-page.spec.ts
```

Resultado: **3 archivos, 58 tests PASS**, exit 0. Angular compiló el bundle de pruebas. Se observaron dos advertencias Sass preexistentes por `@import` anidado en `src/assets/template/company-registration-preclinic.scss`; no se modificó ese archivo.

No se cambió API, SQL, runner compartido, contrato, infraestructura ni artefactos Coordinator. No hubo HTTP/SQL, despliegue, smoke, QA Tester, commit o push durante esta implementación.
