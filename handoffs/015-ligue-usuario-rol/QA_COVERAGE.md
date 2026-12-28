# Cobertura QA — SPEC015

**Estado global:** `CLOSED` por excepción PO A-015-02 · QA L3 `PARTIAL` · corte 2026-12-16 · America/Mexico_City. Fuente del dictamen: `TEST_REPORT.md`; Development separado en `DEV_REPORT.md`.

| AC | Cobertura Tester propia | Evidencia Development revisada | Estado QA / faltante |
|---|---|---|---|
| AC-015-01 Inicio/precarga | Captura abre; Cancelar; Tester pulsó refs reales de Usuario y Rol devueltas por consultas RAG en escritorio y móvil | Precarga por IDs estructurados probada en Angular | `PASS focal`: ambos chips se originaron desde mensajes RAG y quedaron seleccionados; no cubre login destino |
| AC-015-02 Búsqueda | Búsqueda de usuario/rol sintético vía UI, selecciones explícitas | Variantes y conteo de roles focales | `PASS focal` |
| AC-015-03 Revisión | QA confirma `REVIEW`, chips seleccionados y Guardar visible después de seleccionar refs RAG | Revisión/estados probados en Development | `PASS focal`: recorrido real llegó a revisión y guardado |
| AC-015-04 Escritura atómica | Postcheck Tester: una membresía y un UserRole tras Save en dos fixtures; cleanup exacto sin residuos | Guardado transaccional revisado | `PARTIAL`: rollback no probado (TP-015-11) |
| AC-015-05 Idempotencia | Replay por UI devuelve `ASSIGNED`, sin Guardar/duplicado | Concurrencia Dev 201 + 200 y unicidad | `PASS focal` para replay; concurrencia solo evidencia Development |
| AC-015-06 Elegibilidad | Tester: Aplicación inactiva, cinco estados de usuario no elegible, Rol sin pantalla activa y membresía inactiva rechazados; cero relaciones nuevas | Búsqueda, flags, revocación de pantalla | `PASS focal` para casos cubiertos; quedan cruces y concurrencia por valorar en conjunto |
| AC-015-07 Autorización | A-SIN-CHAT login 200; cuatro rutas 403 | 401 sin sesión y 403 actor no autorizado | `PASS focal` |
| AC-015-08 Preservación de cuenta | Postcheck perfil sintético intacto | Perfil/cuenta sin mutación | `PASS focal` |
| AC-015-09 Cancelar/fallos | Cancel sin Save; hash pre/post de conversación, borrador, clipboard coincide | Casos de fallo/estado revisados | `PARTIAL`: cancel PASS; rollback queda TP-015-11 |
| AC-015-10 Respuesta incierta | No se probó pérdida de respuesta | No observada en Development | `BLOCKED/NOT_RUN` por TP-015-11 |
| AC-015-11 UI/accesibilidad | Teclado/foco, conector Warning, alertas Info/Warning/Danger focales; Save real mostró `alert-success` en 1280×800 y 390×844, sin overflow | Alertas/estilos focales | `PARTIAL`: falta matriz integral de errores/saneamiento y accesibilidad |
| AC-015-12 Estado inconsistente | Tester confirmó conflicto preexistente sin reparación o nuevo acceso | Conflicto previo bloqueado sin reparación | `PASS focal` para UserRole existente sin membresía; resto de combinaciones no cubiertas |

## Residuales que impiden dictamen completo

- TP-015-01 aún no confirma inicio de sesión del usuario asignado ni acceso efectivo a su aplicación. Se preparó una copia aislada del cliente HINEBA con login en `127.0.0.1:4324` y proxy al API DEV; el reintento del 2026-12-16 se detuvo antes de crear fixture porque SQL DEV `127.0.0.1,11433` no aceptó conexión. Recibo `evidence/T020-hineba-login-e2e-DF95FD4769914F9A8A707BDA07414E09.json` confirma que no hubo Save, login ni fixture. T020 queda `PARTIAL`; reanudar con túnel/SQL/API DEV y Angular local disponibles.
- TP-015-05 ya tiene PASS focal Tester: Aplicación inactiva sintética, búsqueda/status/save rechazaron el caso y cleanup exacto pasó. Ver `evidence/T021-inactive-app-EC323F6B56854F318B632AC2FD1027C0.json` y `T021-inactive-app-cleanup-EC323F6B56854F318B632AC2FD1027C0.json`.
- TP-015-04/06/08/09: Tester cubrió cinco estados no elegibles, un Rol sin pantallas, membresía inactiva e inconsistencia UserRole sin membresía. No se cubrieron todas las combinaciones de cruce ni concurrencia de forma independiente.
- TP-015-11 no provocó fallo durante la transacción ni pérdida de respuesta posterior al commit. No alterar esquema, triggers, permisos o datos ajenos para simularlo.
- Las refs de Usuario y Rol ya se generaron y seleccionaron desde respuestas RAG reales, con revisión, Save 201, postcheck SQL y cleanup exacto en escritorio y móvil. `alert-success` se vio en ambas vistas. Es cobertura focal; no resuelve login en la Aplicación destino ni TP-015-11.
- La evidencia de Development revisada no sustituye repeticiones independientes restantes del Tester.

El Product Owner ordenó el cierre formal como excepción. La orden no declara `QA_PASSED`: los criterios y sus estados parciales/bloqueados permanecen en la matriz.
