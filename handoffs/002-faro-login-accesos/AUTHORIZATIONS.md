# Decisiones y autorizaciones — SPEC 002

Registro append-only del proceso SDD, no bitácora administrativa del producto.  
**Fecha de registro:** 2026-11-28T20:46:30.4215442-06:00 · Zona: `America/Mexico_City`.  
**Fuente:** mensajes y respuestas del PO en el chat vigente de Faro.

| ID | Decisión / autorización verificable | Alcance y límite |
|---|---|---|
| PO-002-DOC-001 | Actualizar el borrador existente de Login y Administración, revisar plantilla/contratos y agregar la regla permanente a Constitution. | Sólo documentación; se conserva carpeta histórica. Sin implementación, API/SQL/producción, commit o push. Plan sujeto a aprobación posterior. |
| PO-002-DOC-002 | «por ahora solo es el diseño al dar clic en el boton debera mandar a la pantalla de administracion»; tarjetas sólo visuales y RAG posterior. | Acota esta entrega a prototipo visual L1. No aprueba Google funcional ni amplía permisos sobre sistemas. |
| PO-002-DOC-003 | «Usar las variantes disponibles de la plantilla» para los dos íconos filled ausentes. | Variantes concretas `ti-chart-bubble` y `ti-circle`; no autoriza nuevos íconos/paquetes. |
| PO-002-DOC-004 | El PO reafirma que todo el código Angular quedará en `MarVirtualWeb/`, ruta normalizada respecto a la raíz del proyecto. | Conserva el destino ya declarado, sin ampliar alcance. |

Sobre microcopia, el PO respondió «correcto» al tratamiento propuesto de
conservar texto principal y dejar dudosas pendientes. No aportó una
transcripción ni aprobó frases inventadas: C-013 sigue abierta.

**Vigencia:** decisiones documentales actuales, hasta revocación o cambio
expreso. **Aprobación de SPEC/Plan/Tasks para implementar:** no registrada.
Ningún registro de esta tabla es aprobación implícita del plan.

| PO-002-DOC-005 | El PO instruye que Angular, sus objetos/patrones, la plantilla y el rechazo de tecnologías no aprobadas sean reglas permanentes para crear futuras páginas. | Actualizar Constitution 1.1.0 → 1.2.0; conservar mapa y detalle por pantalla en cada SPEC/Plan. Sólo documentación. |

| PO-002-APP-006 | El PO responde «Ok, autorizada, adelante» después de presentarse el plan y solicitar aprobación antes de implementar. | Aprobación de ejecución del prototipo visual B-006 L1 en `MarVirtualWeb/`, según Plan/Tasks; se conserva C-013 como limitación de microcopia sin inventar contenido. No incluye Google funcional, CRUD, RAG, API/SQL, producción, commit o push. |
| PO-002-APP-007 | El PO solicita añadir «este icono de la plantilla y el LogOut que nos regrese a la pantalla de LOGIN». | Ampliación puntual de B-006 en `MarVirtualWeb/`: avatar y `ti-logout` de `ai-assistant.html`; «Log Out» navega a `/login`. Sin autenticar ni revocar sesión; sin cambios API/SQL/producción, commit o push. |
| PO-002-FS-001 | El PO solicita ubicar SPEC 002 en una carpeta propia numerada `002`. | Se reubica el paquete existente completo a `specs/002-faro-login-accesos/`, sin duplicarlo ni reabrirlo. Se conserva el cierre por excepción y los snapshots históricos. |

| PO-002-CLOSE-001 | El PO ordena cerrar SPEC 002 («si ya terminaste ya hay que cerrar el SPECT»); después solicita terminar las pruebas factibles y aclara que «Alta de aplicación» es sólo informativa y que actualmente no se validan accesos, sólo diseño. | Cierre por excepción del alcance L1 visual el 2026-11-29T09:08:38-06:00. Se conserva Development `PARTIAL`, los pendientes C-013/teclado/responsive final y el hecho de que no hay QA independiente. No equivale a `DEV_VERIFIED`, `QA_PASSED` ni aprobación de seguridad funcional. Los flujos reales de identidad, permisos, sesión, API/SQL y RAG quedan para alcance L3 futuro. La clave `hineba.auth.refresh.v1` se observó en el navegador, no está en el código Faro, no se leyó ni se borró por origen no atribuido. Sin modificación de API/SQL/producción, datos del navegador, commit o push. |
