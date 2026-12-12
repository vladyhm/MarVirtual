# Evidencia Development — T001-C OpenAPI del servicio activo

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Alcance:** solo GET de documentación por el túnel SSH ya existente. Sin login, POST de negocio, SQL, cambio de servicio/configuración, smoke, QA, deployment, commit ni push.

## Observación del servicio activo por el túnel

Se consultó el documento Swagger documentado por la configuración de API:

| GET URL | HTTP | Observación |
|---|---:|---|
| `http://localhost:15009/swagger/RAG-MarVirtual/swagger.json` | `200` | `Content-Type: application/json`; `Server: Kestrel` |

Metadatos de ese documento activo: `openapi=3.0.1`, `info.title=RAG-MarVirtual`, `info.version=v1`. El documento no expone identificador de build, commit ni versión de despliegue; `v1` identifica el contrato, no una compilación exacta.

El path solicitado anteriormente, `POST /api/RAG-MarVirtual/guided-conversation/v1/open`, **no está registrado** en el OpenAPI activo (`OPEN_PATH_REGISTERED=false`, `OPEN_POST_DOCUMENTED=false`). La única observación de ese POST, en T001-B, fue `404`; T001-C no lo repitió. La pasada del mismo documento enumera 9 paths para RAG-MarVirtual y no contiene paths `guided-conversation` ni `application-registration`. El grupo contiene `POST /api/RAG-MarVirtual/company-registration/v1/{view,capture,status,confirm,reject}` y `POST /api/RAG-MarVirtual/conversations/{open,list}`, además de `/chat` y `/context/clear`. Company registration y apertura normal de conversación no son alias equivalentes del alta de Application. No se invocó ninguno de esos POST.

## Candidata local — evidencia distinta, no prueba de despliegue

Lectura estática del código local Windows `D:\Proyectos\API_dev` encontró:

- `Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs:13,34`: ruta candidata `POST /api/RAG-MarVirtual/guided-conversation/v1/open`.
- `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs:13,31,47`: ruta candidata `api/RAG-MarVirtual/application-registration/v1` con `POST view` y `POST capture`.

SHA-256 de esos archivos candidatos: `GuidedConversationController.cs` `292C6843C32FA6C40CFC68F6F4693C9A8BB20F5291B8647891E304C1460E6CA7`; `RagMarVirtualApplicationRegistration.cs` `E1DEBA5B0AA56D421AD711F42F375A3DD71CE51D69B254E5FD083597DDA46CD9`. Estos hashes identifican fuentes locales únicamente; no se infiere que correspondan al servicio observado detrás del túnel.

## Conclusión

La observación activa confirma Swagger disponible para `RAG-MarVirtual v1`, pero ese documento no registra los endpoints de apertura guiada/Application que sí aparecen en la candidata local. Esto es consistente con el `404` del `open` registrado en T001-B. No se hicieron llamadas adicionales a API de negocio ni se modificó ningún servicio o dato.
