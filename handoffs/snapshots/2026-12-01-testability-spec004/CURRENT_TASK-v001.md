# CURRENT_TASK — SPEC 004 Chat de Control de Accesos

**Fecha/zona:** 2026-11-30 · America/Mexico_City  
**Responsable:** Coordinator (handoff a Development tras preflight) · **Nivel:** L3  
**Estado:** Preflight de snapshot PASS; esquema SQL/mapping pendientes para inicio completo de desarrollo.

## Autorización y destino confirmados por PO

- Implementar y verificar sólo DEV; el deployment Foundry existente será invocado por el contenedor `mantarraya-dev`.
- Crear endpoints dentro del módulo nuevo `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual`, compilado/publicado por el proceso .NET 8 ya hospedado en `mantarraya-dev`; no crear contenedor ni deployment Azure nuevos.
- El backend lee `FaroChat__Foundry__ApiKey` de `.env.dev` local de Mac; el PO captura el valor en Mac cuando el backend esté listo. No revelar/leer la clave ni tocar `AzureOpenAI__*` de TPRefacciones. Si no existe, API inicia normal y chat responde `Faro Chat no configurado`.
- Endpoint/método Azure existente: Responses v1 `POST /openai/v1/responses`, alias `faro-chat`, modelo `gpt-6-luna` v2026-09-22, cuota reportada 10,000 TPM/10 RPM. Una llamada de clasificación; no tools ni resultados SP de vuelta al modelo.
- Objetos nuevos autorizados bajo esquema `MARVIRTUAL` si el inventario confirma que se necesitan; aplicables sólo a DEV y con scripts/reversión.

## Bloqueo y evidencia actual

- Preflight completado con la IP confirmada por PO: `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.182` y `Estado` exitosos; Swagger responde por el túnel.
- Snapshot separado en `D:\Proyectos\API_dev\comparaciones\20261130-204503\referencia-mac`; SHA-256 `4AA0CB9CA2148CF68072955986D22924A8DC0121523A01B1DF3C47A1C0858BFE`.
- Comparación: Auth 102 iguales, 4 distintos, 11 sólo local, 0 sólo snapshot; Utilerias 6/6 iguales; Hineba.AlphaInventory 2/2 iguales. Cambios locales preservados. Git `NO_DISPONIBLE` en API_dev.
- No se ha consultado directamente SQL DEV ni Azure. No se cambió API, SQL, `.env.dev`, secreto ni contenedor.
- Investigación local encontró `security.Auth_GetUserScreens` para usuario/app autenticados; no satisface lookup de terceros dentro del scope ni motivo de diagnóstico. El esquema/SP reales deben cotejarse cuando DB DEV esté accesible.

## Artefactos y HMS

| Campo | Valor |
|---|---|
| SDD | `specs/004-chat-usuarios-hineba/` — actualizado; Analyze completado con tareas alineadas |
| Snapshot documental | `specs/004-chat-usuarios-hineba/snapshots/2026-11-30-po-container-key/` |
| Autorización | PO pidió implementar sólo DEV y confirmó contenedor, módulo y configuración opcional; sigue vigente |
| Destino siguiente | Development en `D:\Proyectos\API_dev`, después de confirmar schema/SP y completar mapping de empaquetado |
| Criterio para Development | `Traer` válido/hash y comparación completados; contrato SP/esquema y mapping Docker pendientes; variable wiring se verifica sin leer su valor |
| Límites | No cambiar código antes de `Traer`; nunca acceder/mostrar valor de key; no prod ni `AzureOpenAI__*` |

## Próximo paso

Validar los objetos SQL en DB DEV y completar el mapping de los cuatro archivos Auth distintos. Después, Development implementa sólo en `D:\Proyectos\API_dev`, compila/prueba, prepara paquete desde código revisado y sigue el flujo DEV. Solicitar captura manual de la clave en Mac cuando el backend esté listo; no leer su valor.
