# Mapa de reconocimiento inicial — MarVirtualFaro

Este mapa es un punto de partida de solo lectura, no una prueba ni aprobación funcional. Revalida rutas, herramientas, estado del repositorio, Constitution y documentación antes de cada bloque QA. Prevalecen `AGENTS.md`, Constitution, SPEC/Plan/Tasks aprobados y `handoffs/WORKFLOW.md`.

## Estado conocido del repositorio

- Raíz esperada: carpeta de MarVirtualFaro que contiene `AGENTS.md`, `.agents/skills/`, `.specify/`, `MarVirtualWeb/`, `API/` y `specs/`. Revalida Git cuando exista; si no hay repositorio verificable, registra rama/HEAD como `NO_DISPONIBLE` y resuelve desde esa raíz local.
- La Constitution vigente está en `.specify/memory/constitution.md`; léela, no supongas que conserva el estado observado cuando se redactó este mapa.
- Localiza SPECs existentes en `specs/`; su estado se determina desde sus artefactos actuales y no por esta referencia ni por `.specify/feature.json`.
- Módulos actuales: cliente Angular en `MarVirtualWeb/`, API propia de Marvirtual en `API/` y SQL Server mediante SP. El API conserva destino DEV. El RAG previsto es `RAG-MarVirtual`; su existencia, implementación y pruebas se verifican cuando una SPEC aprobada lo incluya.
- `Imagenes/` y `Plantilla/` contienen material de referencia visual. Una ruta o un activo no acredita aprobación funcional ni autorización para probar servicios externos.
- SPEC 002 está en `specs/002-faro-login-accesos/` y se cerró por excepción del PO. Revalida el estado de cada SPEC; `.specify/feature.json` sólo selecciona la activa para herramientas.

## Rutina de revalidación por SPEC

1. Localiza la SPEC solicitada por su prefijo en `specs/` y lee `spec.md`, `plan.md`, `tasks.md`, Clarify y los artefactos que existan.
2. Lee `AGENTS.md`, `handoffs/WORKFLOW.md`, `handoffs/SDD_BLOCKS.md`, `handoffs/{SPEC}/CURRENT_TASK.md`, reportes, registros e historial aplicable.
3. Obtén desde el Plan los módulos, arquitectura, persistencia, contratos, herramientas, entornos y pruebas permitidas. Si falta cualquiera necesario, informa el bloqueo; no supongas stack, base de datos, API, UI, dispositivo ni servicio externo.
4. Revisa estado Git, rama, HEAD, archivos afectados y herramientas disponibles antes de ejecutar. Una herramienta detectada no está autorizada por esa sola condición.

## Seguridad y entornos

- No abras, imprimas ni copies secretos, credenciales, archivos privados, connection strings ni datos personales. Para una prueba autenticada usa solo variables aprobadas y una fuente privada excluida del control de versiones, cuando exista, y de los reportes/evidencias; registra únicamente los nombres de las variables faltantes.
- Ningún host, ambiente, base de datos, servicio remoto ni despliegue queda acreditado por una ruta local o configuración. La aprobación SPEC/Plan/Tasks cubre operaciones declaradas en el destino documentado; cambios de destino, producción, infraestructura/costos o acciones irreversibles fuera de alcance requieren decisión explícita. Producción nunca es entorno de pruebas.
- La ubicación de evidencias saneadas se define por la SPEC; por defecto, usa `qa-reports/SPEC-{SPEC}/` solo después de que la SPEC exista y lo permita.

## Descubrimiento de la skill

La skill se encuentra en `.agents/skills/faro-tester/SKILL.md`, con `agents/openai.yaml` y `policy.allow_implicit_invocation: false`. Puede invocarse explícitamente como `$faro-tester`; la disponibilidad en el selector depende de que el chat esté asociado a este repositorio. No crees enlaces ni modifiques configuración global para forzar su descubrimiento.
