# SPEC012 T026 / TP-012-03 — mapeo UI de USERNAME_TOO_LONG

- Fecha: 2026-12-14 (America/Mexico_City).
- Hallazgo recibido de Tester: capture HTTP 400 `USERNAME_TOO_LONG`, pero la interfaz mostró el texto genérico para Email inválido.
- Causa: el helper trataba cualquier HTTP 400 en el campo EMAIL como ProblemDetails genérico antes de inspeccionar códigos conocidos.
- Corrección acotada: primero resolver códigos reconocidos (`USERNAME_TOO_LONG` conserva el texto de límite de UserName); aplicar fallback de ProblemDetails solo cuando no haya un código conocido. Sin cambios de API/contrato.
- Prueba: `npx ng test --watch=false --include src/app/features/access-admin/services/user-registration-flow.spec.ts` — exit 0, 1 archivo, 7/7 tests PASS. El caso nuevo verifica el código PascalCase, mensaje visible específico, rechazo sin avanzar de EMAIL y no exposición del mensaje no confiable del servidor. El caso ProblemDetails sin código sigue comprobando el copy genérico seguro.
- Build: `npm run build` — exit 0. Advertencias: `@import` Sass fuera del nivel superior y budgets de bundle/SCSS; sin errores.
- Sin runtime, API, SQL, login, operación de negocio, despliegue, commit o push. Listo para un retest independiente único de Tester sobre la evidencia original del hallazgo.
- SHA-256:
  - `MarVirtualWeb/src/app/features/access-admin/services/user-registration-error-message.ts`: `3BAE5E89D53F23FCF8D8FC6544EF8B1563994A7B337CA68060DF12B85DE5A432`.
  - `MarVirtualWeb/src/app/features/access-admin/services/user-registration-flow.spec.ts`: `5E2F575DB9FDDAE82A731C6A2F087BD4DE422A898C672D12D38F5216E212580C`.
