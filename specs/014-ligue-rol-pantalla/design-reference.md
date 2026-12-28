# Referencia de diseño — SPEC014

**Precedente funcional y visual:** captura del PO y componentes del conector Company–Application en SPEC013; componentes de captura guiada y Default Alerts vigentes.

| Elemento | Fuente exacta | Regla visual |
|---|---|---|
| Conector Rol–Pantalla | `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html` y `.scss`, `.relationship-connector` | Reutilizar geometría, icono, tamaño, separación y estados actuales. Para captura activa usar `bg-warning text-dark` (la personalización Faro registra Warning amarillo/ámbar); solo activar el conector Role–Screen. |
| Captura guiada | `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` y panel/timeline existentes | Panel izquierdo, pasos y resumen según SPEC013; no rediseño ni cambio de distribución. |
| Alertas | `MarVirtualWeb/src/assets/template/company-registration-preclinic.scss` y clases PreClinic | `alert alert-info`, `alert alert-warning`, `alert alert-danger`, `alert alert-success` según estado. Success solo tras respuesta confirmada. |
| Accesibilidad | Componente conector existente | `button type=button`, nombre accesible, foco visible, teclado; validar escritorios y móvil sin alterar otros conectores. |

El cambio funcional/visual se limita a activar el conector entre Roles y Pantallas. Mantener tipografía, colores efectivos, espaciados, bordes y variantes aprobadas. Development y Tester registran los valores computados de foco/color/tipografía en desktop y móvil. La selección de la tarjeta superior se aprovecha por ID estructurado.
