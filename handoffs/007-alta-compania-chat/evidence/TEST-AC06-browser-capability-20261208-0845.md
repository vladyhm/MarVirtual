# Tester — capacidad IAB antes del retest AC06 Web

**Fecha/zona:** 2026-12-08, aproximadamente08:45, America/Mexico_City; timestamp exacto del registro en `TEST-AC06-browser-capability-20261208-0845/capability.json`. **Productor:** Tester `tester_spec007_provider`, mismo chat Tribu07. **Alcance recibido:** comprobar control de la pestaña QA12 y captura de red por solicitud antes de cualquier credencial/envío; preservar pestañas originales y esperar handoff para el intento único.

Se intentó una sola vinculación por la URL entregada:

```javascript
await cua.getTab({url:'http://127.0.0.1:4218/login'}, {browser:'iab'});
```

**Resultado exacto:** `Browser is not available: iab`.

La lectura posterior `cua.getState()` tampoco enumeró IAB. Solo apareció un navegador Chrome por extensión/perfil personal; no se enlazó ni utilizó. No se recurrió a otra superficie, aplicación, Chrome, navegador o mecanismo de automatización. No se modificaron las pestañas originales1/10/11 ni se pudo acceder a12.

| Comprobación solicitada | Resultado propio | Límite |
|---|---|---|
| Enlace/control de pestaña QA12 | BLOCKED | Browser no disponible en este runtime |
| Leer «Bienvenido a El Faro» | No ejecutado | No se obtuvo estado de la pestaña |
| Captura de red por request | NO_VERIFICABLE | No se alcanzó el navegador ni documentación específica; no se afirma que el IAB raíz carezca de esa capacidad |
| Autenticación de A-SIN-CHAT | NO_EJECUTADA | No se leyó SECRET ni se ingresaron credenciales o envió formulario |
| Permiso efectivo del chat | NO_EJECUTADO | No se inició sesión ni se llamó al API |
| AC06 Web | Sin cambio | Esta comprobación de capacidad no es dictamen funcional ni validación T041/Google |

No se repitió el intento de07:21, no se hizo login/consulta, API/SQL o captura de pantalla. No se compartieron identidades o valores privados. La actividad de navegador se cerró después de registrar el bloqueo. Este inventario corresponde solo a este turno de Tester: la disponibilidad conocida del IAB en el hilo raíz se conserva como evidencia ajena, no se contradice por inferencia.

Evidencia propia estructurada: `TEST-AC06-browser-capability-20261208-0845/capability.json`. No se editaron SDD, TEST_REPORT consolidado, reportes Developer o producto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Continuar QA en el turno que controla IAB | Coordinator | El turno raíz sí había enlazado la candidata; este runtime no | Entregar el caso al rol Tester en ese mismo turno/chat, con el handoff del intento único; no reenviar otra vez a este runtime sin cambio verificable de capacidad |
| Separar etapas del nuevo intento | Tester | Pendiente de handoff y medio disponible | Registrar autenticación, autorización y no escritura por separado usando T041; no tratar fallo de enlace como Google o rechazo del API |
