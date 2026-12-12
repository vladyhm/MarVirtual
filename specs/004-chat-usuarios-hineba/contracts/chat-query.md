# Contrato de chat — SPEC 004

**Estado:** lógico; el módulo nuevo `RAG-MarVirtual` está autorizado dentro de Mantarraya Auth. Método/path/DTO deben seguir las convenciones HTTP existentes de esa API y documentarse al inspeccionar el snapshot activo, no inventarse.

## Fronteras

1. Angular manda pregunta e ID opaco de conversación opcional en JSON body al backend autenticado `RAG-MarVirtual`; nunca envía UserId/rol/scope como autoridad ni token por URL.
2. RAG valida sesión/principal y privilegio administrativo; identidad derivada del bearer/session existente. Si no autenticado/no autorizado, termina antes de Foundry y DB.
3. RAG pide una sola clasificación a Foundry Responses v1; no configura tools ni proporciona DB/resultados de acceso.
4. Respuesta de Foundry sólo se usa como intención/entidades. RAG valida en backend y consulta contrato Mantarraya real; no existe aún contrato verificado para ambas intenciones, así que está bloqueado.
5. SP determina acceso efectivo/motivo. Mantarraya/API retorna valores a RAG; el backend produce texto español determinístico. Registros SP no se devuelven al modelo.

## Foundry

- Base URL: `https://marvi-mno3bsdf-eastus2.services.ai.azure.com/openai/v1/`
- Método/ruta: `POST /responses` (Responses v1; confirmado con documentación Microsoft)
- Body incluye `model: "faro-chat"` y salida estructurada JSON schema estricta, además del mínimo texto necesario.
- Intenciones exactas: `listar_pantallas`, `diagnosticar_acceso`.
- Entidades opcionales/condicionales: `applicationCode`, `subjectQuery`, `screenQuery`; límites/forma final del schema por validar.
- Deployment alias `faro-chat`; modelo informado `gpt-6-luna`, versión `2026-09-22`; cuota reportada 10,000 TPM/10 RPM.
- Sin `tools`, `tool_choice`, datos de permiso o contexto transcrito previo. La entrada puede incluir pregunta actual con un nombre de usuario y se trata como dato confidencial; no se registra en logs. Rechazar output fuera de schema o intent no permitida.
- Auth credential: backend lee `FaroChat__Foundry__ApiKey` desde variable de entorno inyectada por `.env.dev` Mac. Su ausencia no detiene startup; el endpoint devuelve `Faro Chat no configurado`. El PO ingresa el valor directamente en Mac. No tocar `AzureOpenAI__*`, valor, contrato ni logs.

## HTTP RAG pendiente de verificación

RAG-MarVirtual es módulo nuevo en Mantarraya Auth. Path, métodos y DTO deben ajustarse a convenciones API verificadas en snapshot activo. No agregar rutas improvisadas antes del preflight. El contrato final incluirá pregunta acotada, conversationId opaco si aplica; salida de respuesta, intent/status suficiente para interacción, referencia a conversación; recuperación de hasta tres conversaciones y errores seguros.

Errores semánticos requeridos: no autenticado/sesión expirada, no autorizado o fuera de alcance (sin confirmar existencia), aclaración necesaria, entrada no válida, conflicto/límite, Mantarraya/SP no disponible, Azure 429/cuota, timeout y error genérico. Status codes y DTO exactos según backend existente. 429 jamás se transforma en respuesta exitosa de modelo.

## Contrato Mantarraya/SP — pendiente bloqueante

Inspección local identificó `security.Auth_GetUserScreens` para usuario/app de identidad proporcionada, no un contrato que valide scope de un administrador consultante y resuelva otro usuario o diagnóstico. Identidad delegada, resolución de homónimos, filtros y proyección se confirman contra snapshot/SQL DEV. La SPEC autoriza endpoint nuevo en RAG y los objetos/SP necesarios bajo `MARVIRTUAL`; prohibido inventar joins o acceso fuera de los SP.

## Reglas de seguridad

- El modelo nunca determina autorización, identidad interna, SQL/SP o existencia. Backend hace todo antes de responder.
- Si dos candidatos son visibles: aclaración sin filtrar candidatos fuera de alcance. Fuera de scope/ausente: misma respuesta genérica.
- El SP se llama mediante el contrato probado; query read-only, sin cambios. No devolver resultados DB a Luna.
- No registrar question, prompt, response, nombres, email, resultados SQL, tokens Azure, JWT ni bearer. Métricas aceptables: correlation ID aleatorio, código/error categórico, latency, deployment alias y token counts agregados.
