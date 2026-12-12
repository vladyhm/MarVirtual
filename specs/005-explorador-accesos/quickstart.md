# Quickstart de verificación — SPEC 005

**Estado:** preparación documental; no ejecutado. **Entorno previsto:** DEV Mac.

Este documento describe la futura reproducción de pruebas. No contiene
credenciales ni habilita despliegue. Las versiones, URL de build y SHA/digest se
completarán para el candidato exacto antes de `READY_FOR_QA`.

## Preparación Development

1. Preflight completado: snapshot activo registrado en `research.md` y
   `tasks.md`, en carpeta aparte. Los cuatro archivos RAG coinciden; las
   diferencias de otros módulos se conservan. Git en `API_dev` es
   `NO_DISPONIBLE`; no se inicializa.
2. Mapeo Docker verificado para `Mantarraya.Auth.Api`, `Utilerias` y
   `Hineba.AlphaInventory`.
3. Implementar sólo cambios RAG aprobados en `D:\Proyectos\API_dev`, compilar y
   ejecutar pruebas/regresiones pertinentes; registrar SHA-256 si no hay Git.
4. Preparar SQL DEV en el orden aprobado, usando scripts versionados, reversión
   y fixtures sintéticos; para datos de contacto ejecutar 008 después de 007 y
   usar `008_Rollback_SPEC005_UserContactDetails.sql` si se requiere reversión.
   Nunca usar datos personales en la suite.
6. Empaquetar el código revisado, registrar commit o SHA-256 y correr
   `Preparar`. `Enviar` sólo después de las puertas/aprobaciones del SPEC; dejar
   imagen anterior disponible y verificar la versión desplegada.
7. Tester usa `http://localhost:4200` y el proxy `/api` por el túnel hacia
   `127.0.0.1:15009`. Confirma que está en el candidato declarado antes de QA.

## Fixture lógico requerido

Development preparará un seed/reset aislado bajo `MARVIRTUAL` o la instalación
de prueba aprobada. Debe permitir recrear dos compañías con aplicaciones
exclusivas/compartidas, aplicaciones identificadas por sus nombres/códigos
literales de catálogo (sin alias Web/App), pantallas activas e
inactivas, roles con pantallas solapadas, usuarios homónimos, membresías y roles
en estados distintos y registros de dispositivo sin exponer tokens. El fixture
no se insertará hasta aprobar los scripts/plan y confirmar aislamiento DEV.

La herramienta de fallas de Foundry/SQL será un harness local aislado; no
alterará secretos ni provocará fallos en servicios compartidos.

## Datos que Development debe completar

- URL/build exacto accesible para QA y versión/digest desplegado.
- Canal autorizado para identidades QA y acuse Tester en `CURRENT_TASK.md`.
- Scripts de seed/reset y comandos de ejecución con salida sanitizada.
- Evidencia de smoke sobre el mismo candidato que recibirá Tester.

Hasta completar esos elementos no hay candidato habilitado ni prueba ejecutada.
