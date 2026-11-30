# Revisión documental — SPEC 002

**Fecha de comprobación:** 2026-11-28T20:48:22.1111691-06:00 · Zona: `America/Mexico_City`.  
**Actor:** Coordinator · **Evento:** COORD-002-DOC-001.  
**Estado:** DRAFT, revisión 2. No es Analyze final, DEV_REPORT ni dictamen QA.

## Resultado documental

Actualizados SPEC, Clarify, Plan y Tasks en el paquete existente, sin duplicar
SPEC 001 o cambiar su selector. Se conserva su denominación histórica de
carpeta y se explica la identificación SPEC 002 solicitada por PO.

Alcance actual confirmado: diseño navegable L1, frontend en `MarVirtualWeb/`,
tarjetas visuales y RAG diferido. El inventario de contratos no convierte
integraciones futuras en parte del prototipo.

## Comprobación de continuidad y estructura

| Comprobación realizada | Resultado observado |
|---|---|
| Lectura de guías aplicables y rol | Guía compartida, AGENTS raíz, Constitution, workflow, SDD_BLOCKS, Coordinator y skill consultados. No se localizaron AGENTS adicionales en los destinos inspeccionados. |
| Cuatro artefactos solicitados | Identifican SPEC 002, DRAFT, L1 y C-013. |
| Clasificación y trazabilidad | 1 bloque actual B-006; 6 tareas sin marcar; 8 criterios CA actuales y 9 CF futuros. |
| Requisitos previos | FR-001 a FR-011 siguen presentes; bloques B-001 a B-007 conservan IDs, con funcionalidad L3 diferida y límites explícitos para B-006. |
| Historial | 6 snapshots v001 comparados con el contenido anterior: preservación íntegra de texto, normalizando sólo finales de línea. |
| Referencias de documentación | Mapa, inventario, plan de autoverificación y ambas capturas existen. |
| Selección Spec-Kit | `.specify/feature.json` sigue en `specs/001-plataforma-control-accesos/`; sin variables SPECIFY_* presentes al revisar. |
| Git raíz / rama / HEAD | NO_DISPONIBLE; no se inicializó Git. |

## Comprobación de Login y Administración

- Se visualizaron ambas capturas y `Imagenes/elfaro.png`.
- Se leyeron los dos HTML fuente y estilos/íconos relevantes.
- Se comprobó existencia de 13 fuentes principales del mapa/inventario.
- Se identificaron las clases filled sin definición CSS y se registró la
  autorización del PO para las dos alternativas del mismo paquete.
- Ambas capturas copiadas a `references/` mantienen el hash del adjunto
  original; no se editaron.
- C-013 permanece pendiente: no se dedujo texto literal a partir de «correcto».
- No se renderizó una aplicación Angular: `MarVirtualWeb/` contiene
  cero archivos al terminar la revisión documental.

## Comprobación de contratos y datos

Lectura estática de AuthController, AuthRepository, Program/csproj y scripts
security. Se registraron métodos/rutas reales, entradas/salidas, relaciones
y SP presentes, distinguiendo código, comentarios y despliegue desconocido.
Se documentaron brechas Google, permisos Faro, CRUD general, reglas de datos
en Controller, JWT tras logout, DDL/trigger, destino y RAG de accesos.

No se ejecutaron HTTP contra DEV, consultas SQL, login, compilación API,
suites heredadas ni cambios externos. No hay prueba de compatibilidad DEV.
La consulta técnica externa se limitó a documentación oficial de Google
enlazada en el inventario; no selecciona un flujo ni autoriza implementación.

## Comprobación de Constitution

Se verificó por coincidencia literal que el párrafo «Lógica de negocio y
validaciones centralizadas en SP» contiene el texto completo proporcionado
por el PO. Versión 1.0.0 → 1.1.0, historial y snapshot conservados. Se precisa
reutilización de Mantarraya existente en DEV; no se modifica su código.

## Comprobación de archivos originales

Los 11 archivos listados con SHA-256 en `EVIDENCE_INDEX.md` conservaron
su hash: controladores/repositorio/configuración de código seleccionados,
DDL de referencia, ambos HTML, CSS, íconos y faro. Es una comparación
del conjunto indicado, no una revisión Git de toda la copia.

Sólo se editaron documentos y se preservaron dos capturas como referencias
documentales. No hubo implementación, modificaciones API/SQL/producción,
commit ni push.

## Pendientes y siguiente paso

C-013 (microcopia), aprobación de adaptación responsiva/plan visual, Analyze
final y aprobación de SPEC/Plan/Tasks. No se asignó Development o Tester;
no hay ejecución DEV/QA, resultado DEV_VERIFIED, READY_FOR_DEV o cierre.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Confirmar microcopia y revisar el plan; Coordinator consolida Analyze y aprobación | PO / Coordinator | DRAFT, pendiente de C-013 y revisión | Sí: confirmar texto secundario y dar observaciones/aprobación del plan cuando se consolide |
