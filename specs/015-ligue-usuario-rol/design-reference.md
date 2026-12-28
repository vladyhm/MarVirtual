# Referencia de diseño — SPEC015

**Precedente:** conectores Compañía–Aplicación (SPEC013) y Pantalla–Rol (SPEC014), reutilizando sus controles presentes en `entity-relationships.component.html/.scss` y el panel guiado en `access-admin-page.html`.

| Elemento | Fuente | Regla para Usuario–Rol |
|---|---|---|
| Conector | `.relationship-connector.btn.btn-outline-warning` en `entity-relationships.component.html/.scss`, entre Roles y Usuarios | Mantener forma, icono, tamaño, posición y foco. En captura activa añadir `bg-warning text-dark` solo a este conector. |
| Panel | Flujos `companyApplicationLinkActive` y `roleScreenLinkActive` en `access-admin-page.html/.ts` | Panel izquierdo, pasos Usuario/Rol, lista de coincidencias explícitas y resumen antes de Guardar. |
| Alertas | `assets/template/company-registration-preclinic.scss` y clases PreClinic | `alert-info` durante captura, `alert-warning` para ya asignado/membresía inactiva, `alert-danger` para no elegible/conflicto/fallo y `alert-success` solo tras respuesta confirmada. |
| Accesibilidad | Conectores y paneles existentes | Botón nativo, `aria-label`, estado `aria-pressed`, foco visible y opciones seleccionables por teclado. |

No se rediseñan tarjetas, otros conectores, colores, tipografía ni distribución. Development coteja vista escritorio y móvil contra el mismo navegador y registra medidas/estilos computados en el DEV_REPORT.
