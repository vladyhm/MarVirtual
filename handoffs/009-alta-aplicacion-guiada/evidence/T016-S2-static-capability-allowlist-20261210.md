# T016-S2 — diagnóstico estático de capability y allowlist

**Resultado:** `allowedEndpoints: []` no excluye el POST de historial; la causa histórica de `T016_ANGULAR_SERVICE_READY=unavailable` no puede determinarse a partir de la salida persistida. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Hallazgo

- `login-dev.mjs:15` clasifica `POST /api/RAG-MarVirtual/conversations/list` como endpoint incorporado `history`. La route guard crea `additionalScope` a partir de `allowedEndpoints` (`:393`) y permite explícitamente cualquier endpoint incorporado distinto de limpieza (`:418`), sin exigir que también aparezca en la allowlist adicional. Por eso `allowedEndpoints: []` no bloquea el historial que Access Admin solicita mediante `AccessAdminChatService.listConversations()`.
- El capability script `T016-http-angular-capability-20261209.mjs:4-23` pasa `allowedEndpoints: []`, pero su `catch` transforma cualquier excepción de `runLocalQaCase` o del callback a la misma línea `T016_ANGULAR_SERVICE_READY=unavailable`. `runLocalQaCase` primero abre la sesión (`local-executor.mjs:51-56`) y luego ejecuta el callback (`:90-95`). El receipt previo no conservó etapa ni excepción; por tanto no es posible afirmar si falló el login/route o `page.evaluate`/runtime Angular. No se ejecutó otra sesión.
- El callback busca `globalThis.ng.getComponent` y lee propiedades del componente. La excepción capturada se diferencia del caso “booleans false” (que imprime `false`, exit 4); la evidencia histórica no contiene el dato necesario para localizarla.

## Allowlist mínima propuesta para el caso T016 HTTP

Manteniendo setup/reset en el fixture SQL ya previsto y sin abrir otra conversación, permitir:

1. `POST /api/RAG-MarVirtual/conversations/list` — carga inicial de historial, endpoint incorporado del runner.
2. `POST /api/RAG-MarVirtual/application-registration/v1/view` — obtener la vista vigente del fixture.
3. `POST /api/RAG-MarVirtual/application-registration/v1/capture` — probar Capture expirado.
4. `POST /api/RAG-MarVirtual/application-registration/v1/confirm` — probar Confirm expirado.

No se necesitan `/guided-conversation/v1/open` ni `/guided-conversation/v1/cancel` para el plan con fixture preparado y restablecido por SQL; no deben añadirse salvo cambio aprobado del método de setup/cleanup. El logout/context-clear de sesión sigue siendo limpieza normal del helper.

## Límites

Solo lectura de código y evidencia preexistente. Sin requests, SQL, fixtures, cambios, despliegue, smoke, QA Tester, commit ni push. No se repitió el capability script ni se atribuye la causa exacta de la excepción histórica.

## Referencias y hashes

- `tools/faro-qa-runner/src/login-dev.mjs`: SHA-256 `3813419924F39BC6EDDC050360FDEECFD635B38F7B4CD159574C747D2C1AF521`.
- `tools/faro-qa-runner/src/local-executor.mjs`: SHA-256 `AC65C3663E4457646B8D34700350CCB0AA3EE31BF987D04D472585ED15AB610F`.
- `evidence/T016-http-angular-capability-20261209.mjs`: SHA-256 `7722882AA19DDF0696CB9A31774EE989A01877611F5BD1B1C0D247539BC83057`.
- `MarVirtualWeb/src/app/features/access-admin/services/application-registration-api.service.ts`: SHA-256 `EE0146FCEAE5B10E6B66F2A67258B1C0124D9EEEAC4F96F64DBA3427087F517F`.
