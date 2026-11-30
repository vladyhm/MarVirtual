# Plan de autoverificación — SPEC 002

**Estado del paquete:** CERRADO POR EXCEPCIÓN PO · **Plan de comprobación:** DRAFT · **Nivel:** L1 · **Fecha:** 2026-11-28.  
**Zona:** `America/Mexico_City` · **Bloque:** B-006.  
**Responsable futuro de ejecución:** Development.

Este plan se redacta después de Tasks y antes de Analyze. No se han ejecutado
build, pruebas técnicas o verificaciones de producto. Las filas siguientes
son comprobaciones planificadas, no resultados QA ni evidencia PASS.

> Nota de cierre 2026-11-29: sí hubo build y autoverificaciones Development posteriores, cuyos resultados exactos están en `handoffs/002-faro-login-accesos/DEV_REPORT.md`. Esta tabla conserva el plan previsto; no es reporte QA. Cierre por excepción PO, con Development `PARTIAL`.

## Criterios y evidencia prevista

| ID de comprobación | Requisito / criterio | Verificación propuesta | Evidencia Development prevista |
|---|---|---|---|
| AV-001 | FR-012 / CA-001 | Comparar Login en escritorio con captura: panel negro, marca, faro aprobado y contenido derecho. Confirmar identidad del recurso. | Captura y referencia/hash del arte utilizado. |
| AV-002 | FR-012 / CA-002 | Cotejar textos confirmados y transcripción C-013; ausencia de campos de contraseña, registro, proveedores adicionales e ilustración demo. | Lista de cotejo y captura; criterio pendiente si falta texto. |
| AV-003 | FR-013 / CA-003 | Activar Google con clic y teclado; abrir Administración mediante router, sin OAuth o sesión. | Recorrido local y destino de ruta, sin datos sensibles. |
| AV-004 | FR-014 / CA-004 | Revisar navegación, título y ambas tarjetas; clic/teclado no abren formularios, modales ni crean datos. | Captura y descripción del comportamiento observado. |
| AV-005 | FR-015 / CA-005 | Revisar leyenda y conversación estática; sugerencias/enviar/adjunto/micrófono no envían mensajes, activan dispositivos ni consultan servicios. | Captura, comprobación de acciones inertes y red sin solicitudes de negocio. |
| AV-006 | FR-016 / CA-006 | Contrastar recursos con mapa; comprobar íconos autorizados y plantilla original sin cambios. | Recursos usados y comparación de archivos/hash; sin demos. |
| AV-007 | FR-017 / CA-007 | Cargar ambas rutas directamente y navegar; observar red y almacenamiento. No hay llamadas Google/Auth/API/RAG, tokens, sesión o cambios de cuenta. | Resumen de red/almacenamiento sin valores sensibles; excluir descargas de recursos visuales existentes de la noción de solicitud de negocio. |
| AV-008 | FR-018 / CA-008 | Revisar 1440×900 y 390×844, foco visible y activación del botón por teclado; ausencia de desbordamiento horizontal. | Capturas y revisión manual por criterio. |
| AV-009 | Preparación técnica | Compilar Angular con herramientas/versiones documentadas; registrar dependencias y errores si existen. | Comando, versión y resultado real del build. |
| AV-010 | FR-023 / CA-009 | Activar el avatar por clic/teclado; verificar el menú con el único elemento «Log Out» e icono de plantilla; activarlo y confirmar navegación Angular a `/login`. Confirmar ausencia de solicitudes Auth/API, tokens o almacenamiento de sesión. | Recorrido local, captura del menú y observación de ruta/red/almacenamiento sin datos sensibles. |

No se requieren tests unitarios que sólo repitan HTML o clases CSS. La revisión
en navegador es necesaria para composición, navegación y ausencia de efectos.
No ejecutar suites heredadas de API/SQL ni pruebas contra DEV para este L1.

## Salida Development prevista

- Reporte propio `DEV_REPORT.md` con resultados por criterio, evidencia,
  limitaciones y pendientes; no se crea anticipadamente en esta revisión.
- Un criterio no ejecutado, incompleto o fallido se registra tal cual; no se
  infiere cumplimiento de una captura o de una tarea marcada.
- `DEV_VERIFIED` sólo después de la autoverificación real del alcance aprobado.
- L1 no invoca Tester ni usa READY_FOR_QA, QA_PASSED o TEST_REPORT.
- El estado actual permanece DRAFT; no hay una ejecución DEV iniciada.

## Criterios futuros L3 preservados

Los criterios CF del SPEC requieren funcionalidad/contratos/destino aprobados
y QA independiente. Este prototipo no permite verificarlos:

| Referencia | Escenarios futuros | Condición previa |
|---|---|---|
| CF-001/CF-002 | Cuenta Google autorizada/no autorizada; inactiva/bloqueada/eliminada o sin autorización Faro. | C-001-F resuelto, identidad real validada y fixture autorizado. |
| CF-003 | URL/HTTP directo sin sesión o permiso. | Backend y política Faro implementados; ocultar UI no acredita rechazo. |
| CF-004/CF-005 | Sesión vencida, renovación inválida y logout. | Política de JWT/refresh y ubicación/microcopia aprobadas. |
| CF-006/CF-007 | Aislamiento entre apps, roles/pantallas cruzados y atomicidad. | Contratos/SP de administración y datos sintéticos aislados. |
| CF-008 | Asistente sin escritura ni divulgación fuera del operador. | RAG-MarVirtual futuro, filtros reales y herramientas limitadas a lectura. |
| CF-009 | Sin exposición de secretos; servidor autoriza cada operación. | Contratos reales y ambiente expresamente autorizado. |

Antes de reactivar L3 se definirán casos estables y Matriz Ejecutiva por
Bloque con productor de evidencia, revisión y ejecución propia de Tester.
No se produce ahora un catálogo QA ejecutado ni se convierten esas
limitaciones en PASS.

## Casos futuros L3 solicitados (no ejecutar en B-006)

| ID | Flujo | Resultado requerido |
|---|---|---|
| L3-01 | Login Google con cuenta activa/autorizada y login con cuenta no autorizada/inactiva | Permitir sólo operador Faro autorizado; denegar los otros casos sin alta automática ni exposición. |
| L3-02 | Sesión vencida y cierre de sesión | Limpiar sesión/permisos de menú al expirar/logout; renovación revocada denegada; comprobar límite de JWT residual según contrato real. |
| L3-03 | URL directa a ruta admin y solicitud directa API | Ruta no restaura acceso no autorizado y Mantarraya rechaza operación aunque se omitan guards/menú. |
| L3-04 | Intentar operar aplicación distinta | Autorizar según permiso de operador Faro más aplicación objetivo; rol que se asigna al tercero no concede operador acceso a esa aplicación. |
| L3-05 | Alta de usuario/aplicación, únicamente si alcance funcional se aprueba | Reactive Forms tipados, IDs, validación contractual/SP, error API visible y protección frente a doble envío; aplicar sólo formularios aprobados. |
| L3-06 | Asistente, únicamente si RAG/consulta se aprueba | Lee sólo datos autorizados al operador; caso fuera de alcance no revela información y escritura no produce cambios. |

La matriz QA completa, fixtures autorizados y evidencia independiente de Tester
se definirán antes de iniciar el futuro bloque L3. Los casos no son pruebas
aprobadas para ejecutar contra DEV por esta entrega.
