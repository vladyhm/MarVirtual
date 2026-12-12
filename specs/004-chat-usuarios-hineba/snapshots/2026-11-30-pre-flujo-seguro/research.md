# Research — SPEC 004 Chat MarVirtualAI

**Fecha/zona:** 2026-11-30 · `America/Mexico_City`  
**Tipo:** inspección local de sólo lectura; no se probó Foundry ni SQL remoto.  
**Nivel:** L3.

## Fuentes existentes

| Fuente | Hallazgo | Consecuencia |
|---|---|---|
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` | Pantalla con tarjeta del asistente ya compuesta dentro de Administración de accesos. Área de conversación y composer visual. | No reemplazar ruta/página; integrar en ella una vez fijados contratos. |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` | Estado de UI/navegación/logout; no se encontró servicio conversacional ni consumo de API para el chat. | Implementación Angular futura se hace en feature access-admin y no en componente presentacional. |
| `MarVirtualWeb/src/app/app.routes.ts` | Existe route `/administracion-accesos` bajo protección de navegación. | Guard no sustituye validación server-side del chat. |
| `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html` | Cabecera y avatar, lista con búsqueda, burbujas, footer/composer, botones/iconos `ti-search`, `ti-chart-bubble-filled`, `ti-circle-filled`, `ti-send`; además métricas y ejemplos demo. | Reutilizar estructura y recursos visuales necesarios. Omitir demos/métricas/funciones no aprobadas. |
| `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.ts` | Componente vacío; sólo metadatos/template/style. | No hay comportamiento de chat reutilizable. |
| `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.scss` | Archivo vacío. | Estilos provienen de clases/estilos globales suministrados; verificar correspondencia al implementar. |
| Captura del PO `codex-clipboard-04c08e32-5d3f-4470-9981-c63dec55aa0b.png` | Ejemplo visual de campo Search y elementos de historial; contiene seis ejemplos clínicos. | Sólo guía de estructura. Mostrar máximo tres conversaciones reales por admin; no copiar contenido de muestra. |
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/VisionService.cs` | Servicio Azure OpenAI específico de visión. | No evidencia endpoint de chat ni function calling de Foundry; no reutilizar por inferencia. |
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Models/Vision/AzureOpenAIOptions.cs` | Opciones `Endpoint`, `ApiKey`, `Deployment`, `ApiVersion` ligadas a AzureOpenAI. | No registrar valores ni asumir misma configuración/SDK para Foundry. |
| `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/HinebaCatalogController.cs` | Rutas de catálogo/RAG-INVENTORY, no listado de usuarios y accesos. | No es contrato de usuarios/accesos; no ampliar sus endpoints como atajo. |
| Repository de catálogo HINEBA | Acceso/SQL del catálogo y SP `[INVENTORY].[Catalog_Search]`. | Dominio distinto; no copiar SQL inline ni reglas de inventario. |
| SP `security.Auth_GetUserWithRoles` | Recupera usuario/roles para usuario específico y aplicación; proyección incluye hashes/atributos de autenticación. | No exponer su proyección a Foundry; comprobar si puede usarse internamente sin filtrar y si sus reglas coinciden. No resuelve lista multiusuario. |
| SP `security.Auth_GetUserScreens` | Recupera pantallas de un usuario/aplicación. | No resuelve joins y listado multiusuario requerido; no asumir que su contrato cubre todos los estados. |

## No localizado en el código local inspeccionado

- Endpoint conversacional de Mantarraya Auth/API y DTO para preguntas/hilos.
- Tool/function calling para Foundry o servicio de agentes conversacional.
- Procedimiento almacenado ya verificado que enumere todas las membresías y sus roles/pantallas para una aplicación.
- API/repository aprobado para historial limitado a tres conversaciones por operador.
- Configuración confirmada de Foundry resource/project/deployment para DEV.
- Contrato de autorización que permita a un administrador Faro consultar datos de todas las aplicaciones.

“No localizado” se limita al checkout Windows inspeccionado. No demuestra ausencia en el runtime activo de Mac/DEV; obligatorio `Traer` y comparar antes del primer cambio API.

## Restricciones aprobadas y diseño pendiente

- El PO confirmó usuario de sesión con rol administrador puede consultar todas las aplicaciones; Development debe identificar cómo lo representa el contrato vigente y probar autorización directa.
- El PO confirmó estados completos, estado, roles y pantallas. No se aprobó aún correo/otros atributos.
- El PO confirmó tres conversaciones por administrador; no definió persistencia, expiración por tiempo, política de borrado ni detalle de transcripción.
- El PO configurará Microsoft Foundry conjuntamente. La imagen enviada ilustra historial visual, no configura Foundry ni selecciona deployment.
- Tool conceptual confirmada: `consultarUsuariosYAccesos(applicationCode)`. No equivale a endpoint, DTO, SP o schema técnico aprobado.

## Protocolo de verificación antes de implementación

1. Usar `Mantarraya-Dev.ps1 -Accion Traer` a carpeta aparte y respetar el runbook; registrar huella/HEAD y cambios.
2. Comparar archivos relevantes de la API activa con `D:/Proyectos/API_dev`; validar mapeo Docker para proyecto principal, `Utilerias`, `Hineba.AlphaInventory`.
3. Inspeccionar solo metadatos/definiciones necesarios en SQL DEV para aplicaciones, membresías, usuarios, roles, role screens/screens y SP; verificar con datos autorizados si la regla incluye bloqueados/eliminados y qué significa estado.
4. Revisar startup/authz de Mantarraya activa, identidad de operador y middleware; establecer que la API rechaza un no-admin antes de Foundry y Repository.
5. Configurar Foundry sólo con decisión colaborativa del PO, guardar secretos en configuración segura aprobada, nunca en código, evidencia o prompt.
6. Definir contrato, proyección mínima, historial y tests antes de desarrollo.

