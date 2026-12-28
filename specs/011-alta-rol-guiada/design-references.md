# Referencias visuales — SPEC 011 Alta guiada de Roles

**Decisión PO:** «Sigue el mismo diseño y de funcionamiento de Pantallas y el diseño establecido ya». Esta decisión fija **sin cambio visual**; se reutiliza la misma composición, estilos, componentes y estados del flujo de Pantallas. No se requiere nueva aprobación visual.

| Elemento | Fuente aprobada existente | Aplicación en Roles | Límite |
|---|---|---|---|
| Panel y timeline | [Referencias SPEC010](../010-alta-pantalla-guiada/design-references.md), `access-admin-page.html/.scss`, timeline de PreClinic | Misma tarjeta, timeline, círculos, espaciado y estados; solo labels/datos de Rol | Sin crear variante ni ajustar CSS |
| Aplicación seleccionada | Componente vigente `app-entity-relationships` y selector descrito en SPEC010 | Reutilizar `ApplicationId` estructurado y selección sin doble confirmación | Mantener búsqueda y captura aisladas del chat general |
| Captura, resumen y acciones | Referencias SPEC010 y variantes Bootstrap ahí documentadas | Mismos inputs, alerta, resumen, Guardar y Cancelar | Sin cambiar colores, tipografía, iconos, foco o microcopy de componentes compartidos |
| Chat y composer | `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html/.scss` | Mismo chat, secuencia de mensajes, composer y comportamiento de scroll | Sin rediseño; validar texto/acento y overflow en tamaños acordados |

Development cotejará la implementación contra estas fuentes en T021; Tester hará la comparación independiente cuando corresponda. La referencia se considera mapeada para iniciar diseño, pero la comparación visual de la implementación aún no está ejecutada ni marcada PASS.

