# Reversión manual de Q-020 en DEV

Preparado: 2026-12-03 · America/Mexico_City. Solo Mantarraya DEV, sin SQL/infraestructura. No es un fallback automático del chat. Se ejecuta únicamente como decisión operativa explícita de revertir la candidata, no cuando Foundry rechaza una pregunta.

## Referencia recuperable previa

Antes del cambio se trajo `evidence/Q020-active-before-agent/source.tar.gz`, SHA-256 `FEAC58D3224FB6F7CA507A34AB759F79CA0C67C0A04E8378CD4FC466D021F2CD`. Se compararon los 117 archivos API, 6 Utilerias y 2 AlphaInventory de la referencia con el código oficial previo: sin diferencias. El archivo excluye `.env.dev`, appsettings y secretos; no restaura configuración ni credenciales.

## Opción mediante el runbook restringido existente desde Windows

Verificar ese hash y usar el paquete de referencia, no el paquete Q-020 nuevo:

```powershell
$anterior='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\Q020-active-before-agent\source.tar.gz'
if((Get-FileHash -LiteralPath $anterior -Algorithm SHA256).Hash -ne 'FEAC58D3224FB6F7CA507A34AB759F79CA0C67C0A04E8378CD4FC466D021F2CD'){throw 'Referencia anterior inválida'}
& 'C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1' -Accion Preparar -MacIP 192.168.3.182 -Paquete $anterior
& 'C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1' -Accion Enviar -MacIP 192.168.3.182 -Paquete $anterior
& 'C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1' -Accion Estado -MacIP 192.168.3.182
```

`Preparar` reconstruye la referencia anterior con el Dockerfile vigente; `Enviar` restaura ese código solo en `mantarraya-dev` y verifica Swagger. No asegura identidad binaria con una imagen antigua porque reconstruye; comparar fuentes y hacer smoke antes de declarar restauración funcional. El runtime antiguo vuelve a su comportamiento de modelo directo por decisión manual de reversión, nunca como alternativa automática dentro de Q-020.

## Opción de imagen previa en Terminal Mac

El runbook de despliegue retiene la imagen activa previa en tag `mantarraya-dev:prev-<fechaUTC>`. El operador de Mac puede listar esos tags (`docker image ls --filter reference='mantarraya-dev:prev-*'`) y seleccionar explícitamente el correspondiente al despliegue Q-020 registrado; no elegir uno por suposición. Retaggear esa imagen como `mantarraya-dev:mac-arm64` y ejecutar desde `~/Mantarraya-Unificado-DEV` `docker compose up -d --no-build --no-deps --force-recreate mantarraya-dev`. Registrar el ID/tag elegido y validar Swagger/flujo. No borrar imágenes ni recrear otros servicios. No se ejecutó ninguna reversión al preparar este documento.

La comprobación de salud del runbook mantiene su recuperación técnica ante arranque fallido; no es un segundo llamado ni un fallback semántico al modelo en el chat.
