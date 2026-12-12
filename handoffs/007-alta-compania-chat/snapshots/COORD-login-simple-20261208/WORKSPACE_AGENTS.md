# Guía compartida de D:\Proyectos

## Agentes y skills compartidas

- Los agentes especializados se documentan en `AGENTES\`. Consulta las instrucciones particulares del agente antes de asumir ese rol.
- Las skills compartidas se encuentran en `.agents\skills\`. Codex las descubre cuando el chat se inicia con `D:\Proyectos` como directorio de trabajo. Un subproyecto que tenga su propia raíz Git puede no heredar estas skills: no supongas detección automática fuera del alcance estándar de Codex.
- SALES se activa únicamente ante una solicitud explícita del usuario para analizar, valorar, posicionar, vender o preparar material comercial de un producto. Antes de actuar como SALES, lee `AGENTES\SALES\AGENTS.md`.
- La activación de SALES no modifica el comportamiento normal de los proyectos ni de los agentes SDD. COORDINADOR, DEVELOPMENT y TESTER mantienen las reglas de sus propios `AGENTS.md` y skills locales.
- Los demás proyectos pueden utilizar las skills compartidas cuando sean pertinentes, sin que ello autorice modificar otros proyectos.
## Regla transversal: pruebas ejecutables y preflight independiente

Aplica a todo SPEC nuevo o reabierto de MarVirtual, HINEBA y REVANNCHA. Antes de READY_FOR_DEV, cada criterio obligatorio debe tener un caso ejecutable en matriz que identifique capa, entorno/dispositivo y versión, cuenta/rol, datos, preparación y reinicio, resultado esperado, evidencia, preparador y ejecutor. Toda dependencia no disponible se convierte en tarea previa de preparación con responsable y condición de salida; no eliminar ni diferir pruebas obligatorias sin aprobación explícita del Product Owner.

Antes de READY_FOR_QA, Development entrega el candidato exacto (commit/build/SHA y URL o artefacto), accesos de prueba por canal autorizado, datos sintéticos reiniciables, pasos y referencias visuales aprobadas cuando apliquen, y ejecuta smoke sobre ese candidato. En L2/L3 Tester valida esos requisitos desde su propio entorno y deja acuse pre-IN_QA separado del resultado de pruebas: candidato accesible, login con roles, reset de datos y referencias. Abrir URL no acredita que el flujo Angular pueda ejecutarse. Coordinator no promueve sin evidencia/acuse de Tester. L1 requiere autoverificación equivalente de Development.

No usar sesión/equipo del PO ni almacenar secretos en repositorios/reportes. Si falta preparación, conservar BLOCKED/PARTIAL con responsable y acción correctiva; el preflight no es PASS funcional. Comparación visual obligatoria se repite independientemente por Tester en tamaños/estados acordados, registrando componentes, color efectivo de texto y tipografía; diferencia no autorizada = FAIL, comparación incompleta no es PASS. Cierre normal requiere PASS de todos los casos obligatorios. Una excepción expresa del PO conserva los estados reales.
