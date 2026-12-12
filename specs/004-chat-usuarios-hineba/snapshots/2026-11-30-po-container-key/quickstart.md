# Quickstart DEV — SPEC 004

**Estado:** bloqueado hasta localizar backend y configuración DEV; esta guía no instruye llamadas con tokens/secretos ni despliegues Azure.

## Valores públicos informados por PO

- Base Responses API: `https://marvi-mno3bsdf-eastus2.services.ai.azure.com/openai/v1/`
- Ruta: `POST /responses`
- Deployment: `faro-chat`
- Modelo/version informado: `gpt-6-luna` / `2026-09-22`
- Cuota reportada: 10,000 TPM / 10 RPM
- Foundry caller: contenedor DEV existente `mantarraya-dev`.
- Setting de backend: `FaroChat__Foundry__ApiKey`, originado desde `.env.dev` local de Mac y capturado allí por el PO.
- Si el setting no existe o está vacío, la API debe iniciar sin fallar y el chat debe responder exactamente `Faro Chat no configurado`; no usar `AzureOpenAI__*`.

Estos datos identifican un deployment existente; aún no se verificaron desde el runtime DEV.

## Preparación cuando se resuelvan bloqueos

1. Confirmar source existente `RAG-MarVirtual`, build/runtime, host/puerto DEV, variables y forma de iniciar/parar; no duplicar servicio.
2. Tras éxito de `Traer`, crear módulo en `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual` y confirmar el mapping Docker al contenedor `mantarraya-dev`.
3. Verificar que `.env.dev` provee `FaroChat__Foundry__ApiKey` sin abrir/imprimir/modificar su valor. El PO la captura directamente en Mac sólo cuando el código esté listo.
4. Verificar contrato Mantarraya y SP efectivos en la Mac/SQL DEV; seguir `Traer`, comparar, mapear, build/pruebas/`Preparar` y `Enviar` sólo en DEV y con el mismo paquete.
5. Con clave presente y sin mostrarla, probar JSON Schema estricto y una llamada Responses v1 a deployment `faro-chat`; si no soporta schema, fallar cerrado.
6. Sin clave, probar que Auth arranque y que el chat reporte `Faro Chat no configurado`, sin afectar otros endpoints.
7. Levantar Angular en `http://localhost:4200` con proxy hacia DEV confirmado; ejecutar criterios de `tests/test-plan.md` con datos ficticios.

## No hacer

- No ejecutar estos pasos contra producción ni crear un deployment Azure.
- No pegar API key/bearer, prompt con datos reales o SQL output en chat, Angular, Git o logs. No usar `AzureOpenAI__*` (TPRefacciones).
- No habilitar tools, SQL generado, MCP ni RAG documental.
