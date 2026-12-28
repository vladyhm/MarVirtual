# Referencia visual — SPEC013

**Fuente de composición:** captura adjunta por el PO en el mensaje de solicitud SPEC013, con flecha al conector entre tarjetas Compañías y Aplicaciones. La captura fija ubicación y forma existentes; el PO pidió que el control activo se ponga amarillo.

## Elemento afectado

| Estado | Fuente y variante | Aspecto esperado |
|---|---|---|
| Inactivo | `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html` + `.scss`, `.relationship-connector` vigente | Conserva geometría, icono, borde, tamaño y posición actuales. No altera conectores de otras parejas. |
| Captura activa | Mismo conector, como `<button type="button">`; utilidades y paleta PreClinic activas en `MarVirtualWeb/src/styles.scss`: `bg-warning text-dark` | En Faro, `--bs-warning: #e2b93b` y `.workspace .text-dark: #0a1b39`; valores computados `rgb(226, 185, 59)` y `rgb(10, 27, 57)`. Conserva tamaño/posición, foco visible y nombre accesible. No comparar contra Bootstrap sin las personalizaciones de Faro. |
| Instrucciones/captura | Componentes actuales de alta guiada en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`, con parciales PreClinic de `MarVirtualWeb/src/assets/template/company-registration-preclinic.scss` | Alertas Default: `alert alert-info` durante captura (`--info: #2f80ed`, fondo `--info-transparent: #f4f9fe`); `alert alert-warning` para vínculo existente/no activo; `alert alert-danger` para validación/permiso/fallo; `alert alert-success` solo tras confirmación del servidor. |

## Límites visuales

El único cambio visual aprobado es el color de estado activo del conector Compañía–Aplicación y el panel requerido por el flujo. Reutilizar el panel y timeline existentes; mantener el resto de clases, iconos, tipografía y layout. T014/T018 comparan escritorio y móvil y registran los colores/tipografía computados.

## Cotejo estático

- `styles.scss` importa `assets/template/bootstrap.min.css`.
- El componente fuente posiciona `.relationship-connector` en la separación de tarjetas; el cambio lo convierte en botón accesible y conserva su caja visual.
- T014 midió los valores computados en Faro DEV para escritorio `1440×900` y móvil `390×844`; el reporte `handoffs/013-ligue-compania-aplicacion/evidence/T014-visual-dev-attempt03.json` registra foco/teclado, geometría, colores del conector y Default Alert.
