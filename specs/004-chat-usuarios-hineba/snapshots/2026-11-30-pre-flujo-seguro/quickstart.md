# Quickstart de desarrollo y verificación — SPEC 004

**Estado:** guía previa; configuración del proveedor aún no seleccionada. No contiene secretos y no autoriza despliegues.

## Herramientas/proyectos

- Cliente Faro: `D:/Proyectos/MarVirtualPlatform/MarVirtualWeb`, ruta `/administracion-accesos`.
- API fuente oficial: `D:/Proyectos/API_dev`.
- DEV remoto: Mac mini con contenedor `mantarraya-dev`, accesible por el script/túnel mantenido en `C:/Users/vlady/Mantarraya-Dev-Acceso/`.
- DB DEV: SQL Server DEV en Mac; no asumir que un login/endpoint local apunta a ella sin verificarlo.
- Foundry: se elige y configura junto con el PO durante el bloque aprobado; no se ha definido recurso, project, deployment ni auth.

## Secuencia obligatoria antes de cambiar API

1. Leer `C:/Users/vlady/Mantarraya-Dev-Acceso/LEEME-CODEX.md`.
2. Ejecutar `Mantarraya-Dev.ps1 -Accion Traer` y recibir versión activa en carpeta separada.
3. Comparar código activo con `D:/Proyectos/API_dev`; conservar todos los cambios y no afirmar homologación sin evidencia.
4. Verificar mapeo staging para proyecto principal, `Utilerias` y `Hineba.AlphaInventory`.
5. Desarrollar/compilar/probar en `API_dev`; regresiones HINEBA y Faro y SHA-256 o commit.
6. Generar candidato; `Preparar` compila sin desplazar activa. `Enviar` sólo después de aprobación de despliegue bajo SPEC y con mismo paquete; conservar versión anterior/rollback.
7. No modificar `.env.dev`, SQL, Azure o producción en esta secuencia. Scripts de DB son tareas separadas, aprobadas y ordenadas.

## Verificación Angular→DEV

Tester inicia/usa Angular local `http://localhost:4200`, con proxy `/api` al túnel `http://127.0.0.1:15009`. Registra versión/imagen de API que recibe el proxy; prueba desde Administración de accesos. Swagger sólo confirma disponibilidad. Confirmar sesión/usuario por el flujo autorizado, sin guardar token en capturas/logs.

## Configuración Microsoft Foundry

La sesión de configuración conjunta deberá decidir y registrar sin valores secretos: proveedor/servicio, resource, project/agente o endpoint de modelo, deployment/modelo permitido, identidad técnica y mecanismo seguro de credencial, región/red, políticas de datos/retención, cotas de contexto/salida/timeout, costos/alertas DEV y apagado. Secretos se colocan únicamente en el mecanismo seguro aprobado para DEV; no en git, Angular, prompts ni reporte.

