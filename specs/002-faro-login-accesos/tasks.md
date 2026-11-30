# Tasks — SPEC 002 MarVirtual Faro

**Estado del paquete:** CERRADO POR EXCEPCIÓN PO · **Aprobación funcional:** DRAFT · **Revisión:** 3 · **Nivel actual:** L1.  
**Fecha:** 2026-11-28 · Zona: `America/Mexico_City`.  
El PO autorizó B-006 con PO-002-APP-006 y la ampliación visual T008 con
PO-002-APP-007. Los resultados se registran en `DEV_REPORT.md`; C-013 y la
autoverificación completa siguen pendientes antes de `DEV_VERIFIED`.

> Cierre por excepción PO el 2026-11-29 para el prototipo visual B-006. Las casillas y resultados técnicos conservan su evidencia original; el cierre no marca como ejecutados los casos de seguridad L3 ni autoriza nuevas tareas.

## B-006 — Portal Angular visual navegable

- **Resultado:** Login y Administración como prototipo visual completo;
  «Continuar con Google» navega entre ambas vistas.
- **Destino:** exclusivamente `MarVirtualWeb/`; recursos originales en
  `Plantilla/` e `Imagenes/` consultados sin modificar.
- **Alcance:** FR-012 a FR-018 y FR-011; CA-001 a CA-008.
- **Exclusiones:** autenticación, Google real, API/SQL/RAG, sesiones, datos
  reales, altas, formularios funcionales y cambios de permisos.
- **Riesgo:** bajo/reversible mientras no se conecten servicios o datos.
- **Dependencias:** mapa de plantilla, faro disponible, C-013 y plan aprobado.
- **Evidencia prevista:** Development en `DEV_REPORT.md`, build y capturas
  de ambas vistas, revisión de navegación/red/almacenamiento sin secretos.
- **Terminación:** criterios aplicables realmente verificados; salida
  `DEV_VERIFIED`. No QA independiente ni cierre automático.

### Tareas técnicas propuestas

- [ ] **T001 [B-006]** Revalidar MarVirtualWeb y herramientas Angular; crear sólo archivos necesarios de la estructura objetivo de `plan.md`, con TypeScript estricto, componentes standalone y rutas. No crear carpetas vacías.
- [ ] **T002 [B-006]** Copiar únicamente recursos aprobados a `src/assets/template/` y `src/assets/branding/`; conservar el original.
- [ ] **T003 [B-006]** Adaptar Login: panel negro, faro aprobado, marca, encabezado de seguridad, tarjeta y botón Google; sin campos, proveedores ni acciones demo.
- [ ] **T004 [B-006]** Adaptar Administración: navegación, dos tarjetas inertes y asistente estático; usar íconos autorizados, sin datos o funciones demo.
- [ ] **T005 [B-006]** Navegar a Administración desde Google y verificar URL directa como maqueta, sin sesión, llamadas externas ni persistencia.
- [ ] **T006 [B-006]** Ajustar accesibilidad/responsividad y cotejar textos/recursos.
- [ ] **T007 [B-006]** Ejecutar autoverificación L1 aprobada y documentar resultados reales en DEV_REPORT; proponer DEV_VERIFIED sólo si procede.
- [ ] **T008 [B-006]** Adaptar el avatar y menú de perfil de plantilla sin datos/opciones demo; «Log Out» navega a `/login` mediante Angular, sin simular revocación de sesión.

Orden: T001 → T002 → {T003, T004, T008} → T005 → T006 → T007.
## Bloques anteriores conservados, diferidos a L3

Los IDs se mantienen y su contenido previo queda preservado en el snapshot
v001. Ningún bloque diferido se marca completado o incluido por la revisión L1.

| Bloque | Resultado anterior conservado | Condiciones antes de reactivar |
|---|---|---|
| B-001 Identidad y límites | API existente, identidad administrativa, registro/rol Faro, bootstrap, DEV y definición de RAG-MarVirtual. | Resolver C-001-F, C-003/C-004, contratos y brechas; nueva revisión L3 y aprobación expresa de destinos. |
| B-002 Usuarios | Búsqueda, detalle, alta/edición autorizada y estados globales. | C-002-F/C-006, flujos por app, contrato/SP y datos sintéticos autorizados. |
| B-003 Membresías por aplicación | Lectura/habilitación/deshabilitación de ApplicationUsers. | B-001/B-002; estado, revocación y autorización por aplicación definidos. |
| B-004 Roles de usuario | Asignación/remoción de roles y pantallas resultantes. | B-003, separación operador/destinatario y pertenencia por aplicación. |
| B-005 Catálogos de roles y pantallas | CRUD y matriz rol-pantalla; alcance del catálogo de aplicaciones. | C-005/C-008, contratos y garantías de integridad/transacción. |
| B-007 Integración y seguridad | Contratos/API/SP, permisos, transacciones y QA independiente. | Todos los bloques funcionales aprobados, preflight/smoke y entorno/fixtures autorizados; L3. |

B-006 entrega sólo su parte visual; su integración con contratos B-001 a
B-005 sigue diferida. No se inicia un bloque funcional por haber aprobado una
maqueta.

## Dependencias proveedor → consumidor actuales

| Bloque | Depende de | Proveedor | Condición de inicio | Estado |
|---|---|---|---|---|
| B-006 | Capturas y mapa | PO / `references/ui-template-map.md` | Recursos identificados; alternativas de íconos aprobadas. | Disponible |
| B-006 | Faro aprobado | `Imagenes/elfaro.png` | Recurso existente, sin sustitución. | Disponible |
| B-006 | Microcopia C-013 | PO | Texto literal de las frases ilegibles. | Pendiente |
| B-006 | Plan visual y aprobación | PO / `spec.md`, `plan.md`, este archivo | Analyze final coherente y aprobación verificable. | Pendiente |

Grafo actual: referencias/decisiones → B-006 → evidencia DEV.
Un solo bloque activo, sin ciclo ni dependencia funcional oculta de backend.

El grafo funcional anterior se conserva como referencia **no ejecutable**:
B-001 → B-002 → B-003 → B-004; B-003 → B-005;
B-001 a B-005 → integración funcional B-006 → B-007.
Se revisará proveedor/consumidor real al reactivar L3, sin asumir que datos,
contratos o fixtures faltantes estén disponibles.

## Decisiones funcionales y puertas

La matriz vigente está en `clarify.md` (DF-001 a DF-007).
Actualizarla tras las respuestas y cotejar con SPEC/Plan en Analyze.

- C-013 impide afirmar CA-002 resuelto; tarjetas y asistente permanecen visuales.
- /administracion-accesos permanece pública en L1; el guard y la carga diferida segura corresponden al futuro L3.
- La adaptación responsiva es propuesta del plan, pendiente de aprobación.
- Identidad, permisos y transacciones son NO_APLICA para el prototipo;
  permanecen pendientes en sus bloques futuros, nunca resueltos por la UI.
- Estado actual DRAFT; no hay `READY_FOR_DEV`, ejecución DEV ni dictamen QA.

### Comprobación documental del modelo

| Escenario del proceso | Aplicación a esta revisión |
|---|---|
| Dependencias en ciclo | No hay ciclo en el bloque actual; si aparece uno, reorganizar antes de READY_FOR_DEV. |
| Regla material sobre datos sin decidir, como sustitución de precio activo | No hay operación de negocio en L1. En una fase funcional, dejar PENDIENTE y pedir decisión; no inventar regla. |
| UI espera alias distinto del SP | Sin integración en L1. En L3 preflight/smoke debe detectarlo antes de QA. |
| SQL autorizado no disponible | No se usa SQL en L1. En L3 registrar BLOCKED, no smoke PASS. |
| Bloque sin pendientes y verificación completa | En L1 puede aspirar a DEV_VERIFIED; en L3, sólo tras preflight/smoke, READY_FOR_QA. |

Esta tabla valida reglas documentales; no acredita pruebas del producto.

## Plan de autoverificación y preparación final

`tests/test-plan.md` se mantiene después de Tasks y antes de Analyze.
L1 exige evidencia Development por criterio y no crea TEST_REPORT.
Las correcciones dentro del bloque aprobado conservarán criterio/evidencia;
una ampliación a servicios/datos/seguridad obliga a revisar el SDD como L3.

Pendiente: C-013 y completar autoverificación L1. Analyze documental y sus
actualizaciones se registran en este paquete; T008 cuenta con resultado de
Development en `DEV_REPORT.md`. No hay autorización para autenticación,
sesiones reales, API/SQL, producción, commit o push.

## Verificación funcional futura L3 (fuera de B-006)

Sólo después de aprobación L3, contratos aprobados y destino DEV/fixtures autorizados. Ningún caso está ejecutado ni es PASS.

| Orden | Flujo y resultado previsto |
|---|---|
| L3-01 | Login Google válido: servidor verifica identidad y operador activo autorizado para Faro; restaura permisos desde contrato identificado, con alcance restringido. |
| L3-02 | Google válido sin autorización Faro, cuenta inactiva/bloqueada o sin vínculo: servidor deniega; no crea cuenta ni expone datos. |
| L3-03 | Recarga y URL directa de `/administracion-accesos`: guard restaura permisos del operador; sin sesión deniega; llamada HTTP directa también denegada por Mantarraya; menú y permisos locales se limpian al expirar, revocar o salir. |
| L3-04 | Sesión expirada/logout: refresh inválido se rechaza; Angular limpia estado; probar el efecto de JWT actual, sin asumir revocación inmediata. |
| L3-05 | Aislamiento: permiso operador Faro y rol administrado para terceros son distintos; cambiar identificador/código de aplicación no concede operaciones en otra. |
| L3-06 | Alta de usuarios, únicamente si se aprueba después: Reactive Form tipado, validación acordada/SP, error API visible, doble envío evitado; sin contraseña deducida de imagen. |
| L3-07 | Alta de aplicación, únicamente si se aprueba después: campos y validaciones contractuales, error API y envío duplicado impedido. |
| L3-08 | Asistente sólo si alcance futuro lo autoriza: consulta de solo lectura limitada al operador; petición fuera de alcance denegada y escritura sin efecto. RAG requiere decisión explícita. |

L3 requiere matriz ejecutada por Tester; estas pruebas quedan fuera del test-plan L1.

## Decisiones pendientes y bloqueo

| Tema | Prototipo visual L1 | Funcionalidad futura L3 |
|---|---|---|
| Microcopia C-013 | Bloquea Analyze y fidelidad/cierre del plan; faltan textos literales. | Resolver copy definitivo. |
| Google: dominio/cuentas y bootstrap administrador | No bloquea. | Bloquea ingreso funcional seguro. |
| Permisos del operador Faro separados de permisos por aplicación | No bloquea. | Bloquea operaciones administrativas. |
| Sesión, URL directa y logout/JWT | No bloquea; la maqueta es pública. | Bloquea aceptación funcional de sesión/autorización. |
| Tarjetas Alta usuario/Aplicación | Confirmadas visuales solamente. | Cualquier alta funcional reabre alcance y requiere contratos/SP, validación, errores y protección duplicados aprobados. |
| Asistente y RAG | Confirmado visual; RAG posterior. | Sólo consulta real mediante aprobación y autorización por operador. |
