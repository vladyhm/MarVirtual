# Referencias visuales — SPEC 007

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Productores:** lectura de Tester y revisión de Coordinator. **Alcance:** evidencia estática, sin QA visual ni cambios de código. Rutas de fuentes expresadas desde la raíz del proyecto.

## Instrucción vigente del PO

La solicitud inicial pedía un «+» Default Primary independiente. Fue sustituida
por la instrucción posterior de homologar cinco recuadros al de Usuarios y usar
un «+» verde integrado. El PO confirmó su ubicación: **debajo del icono, dentro
del recuadro**. Dispositivos queda fuera del cambio; no se elimina.

La [captura posterior](cajas-verdes-po.png) fija la referencia. La flecha y las
marcas rojas son anotaciones. El verde procede de Usuarios en Faro, no de una
aproximación a Success ni de recolorear los botones de confirmación.

## Recuadros de las cinco entidades

Fuente de composición: `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html:20` y configuración en `entity-relationships.component.ts` del mismo directorio.

Fuente de estilo: `entity-relationships.component.scss`, selectores `.entity-icon` y `.entity-icon.green`:

| Propiedad | Referencia Usuarios vigente |
|---|---|
| Marco | 32×32 px; flex-basis 32 px; borde 1 px; radio 6 px |
| Fondo | `#ECFDF5` |
| Borde | `#A7F3D0` |
| Color del icono y nuevo «+» | `#047857` |
| Icono de entidad | Tabler actual de cada entidad, tamaño base 18 px |
| Iconos conservados | Compañías `ti-building`; Aplicaciones `ti-apps`; Pantallas `ti-device-desktop`; Roles `ti-license`; Usuarios `ti-users-group` |

Se reutiliza el recuadro de Usuarios para los cinco. La regla actual
`.entity-icon.company-icon` (18×22 px, icono 13 px) no puede prevalecer sobre la
homologación de Compañías solicitada. El cambio no recolorea las fichas
`badge bg-secondary` ni los conectores, títulos, textos o contenedores.

El «+» usa el glifo original `ti ti-plus`, localizado en
`Plantilla/angular/src/app/features/pages/nurse-modules/messages/messages.component.html:31`.
Su definición está en
`Plantilla/angular/src/assets/icons/tabler-icons/tabler-icons.css:18036`,
`.ti-plus:before`, código `\eb0b`; la fuente Tabler local se declara en líneas
5–21. Se reutiliza el glifo, no la carcasa del enlace `btn-sm btn-icon` de ese ejemplo.

El icono de entidad y el «+» forman una única acción integrada en Compañías,
independiente de insertar referencias. Debe tener nombre accesible exacto,
foco visible y Enter/Espacio sin submit ni propagación a otra acción. Los otros
cuatro «+» identifican altas no disponibles, sin activación ni falsa apariencia
de acción habilitada. La preparación visual debe fijar el ajuste de ambas filas
dentro del marco y la fuente exacta del foco antes de READY_FOR_DEV; este anexo
no inventa una variante de botón para resolverlo.

Tester confirmó a las 15:18, America/Mexico_City, estas utilidades existentes:
`fs-12` en `Plantilla/angular/src/assets/scss/components/_bootstrap.scss:109`
(0.75rem), `lh-1` en Bootstrap CSS `:8426` (línea 1), y `d-flex`/`flex-column`
en `:7355`/`:7730`. Localizó también `focus-ring` en `:6970` y
`focus-ring-success` en `:7391`; sus colores no acreditan el verde de Usuarios.
Son recursos disponibles, no una decisión de composición ni prueba de ajuste.
PREP-VIS-007 sigue pendiente hasta fijar y verificar el encaje y foco exactos.

## Confirmaciones originales de PreClinic Angular

Archivo: `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html`.

| Uso | Sección / línea | Marcado original |
|---|---|---|
| Aceptar alta | Outline Buttons, 55 | `<button type="button" class="btn btn-outline-success">Success</button>` |
| Rechazar alta | Outline Buttons, 53 | `<button type="button" class="btn btn-outline-primary">Primary</button>` |
| Antecedente sustituido | Default Buttons, 31 | `<button type="button" class="btn btn-primary">Primary</button>` |

Para las confirmaciones únicamente se reemplaza el texto visible por «Aceptar
alta» o «Rechazar alta» y se agrega el enlace de comportamiento/estado a la
propuesta vigente. Se conserva `type="button"` y las clases originales:

```html
<button type="button" class="btn btn-outline-success">Aceptar alta</button>
<button type="button" class="btn btn-outline-primary">Rechazar alta</button>
```

No se localizó una carencia de esos dos ejemplos o del glifo. No corresponde
usar Danger para rechazar. Los equivalentes HTML están en
`Plantilla/html/html/ui-buttons.html:1276` y `:1274`; la fuente elegida es Angular.

## Cascada y estados originales

`Plantilla/angular/angular.json:42` carga Bootstrap antes de
`src/assets/scss/main.scss:60`.

- `Plantilla/angular/src/assets/scss/components/_buttons.scss:9`: base `.btn`,
  inline-flex, 0.75rem, peso 600, padding 6px 10px, radio 5px y sombra base nula.
- El bloque de sólidos, líneas 73–88, es antecedente del Primary sustituido:
  `--primary`, blanco y `--primary-hover` para hover/disabled.
- El bloque outline, líneas 120–136, usa texto/borde del estado y fondo
  `--white`; hover/disabled mantienen relleno y texto blanco originales.
  Conservar también las reglas originales de active y checked y la cascada;
  no deducir un estado nuevo por similitud.
- Foco: `Plantilla/angular/node_modules/bootstrap/scss/_buttons.scss:57` y
  CSS distribuido `dist/css/bootstrap.css:3003`, `.btn:focus-visible` y
  `--bs-btn-focus-box-shadow`. La plantilla tiene además un foco específico de
  `btn-animation`, variante que no se solicita. No inventar un color de foco.
- Disabled: Bootstrap `_buttons.scss:112` / CSS `:3026` conserva
  `pointer-events: none` y opacidad nativa; las reglas PreClinic posteriores
  conservan el color/relleno de su variante. Deshabilitar debe impedir ejecución,
  no solo cambiar apariencia.

Tokens light en `Plantilla/angular/src/assets/scss/_variables.scss`:

| Token | Valor / línea |
|---|---|
| `--primary` | `#2E37A4`, 20 |
| `--primary-hover` | `#3C449C`, 56 |
| `--success` | `#27AE60`, 25 |
| `--success-hover` | `#37A465`, 60 |
| `--white` | `#fff`, 24 |
| Familia base | `Inter`, 587; importación de fuente en 602 |

Los valores estáticos no sustituyen la comparación computada y renderizada.
Inter se carga desde un recurso remoto ya definido; no se comprobó su carga en
esta investigación y una fuente fallback no acredita conformidad visual.

## Brecha de integración en Faro

`MarVirtualWeb/src/styles.scss` carga Bootstrap y Tabler, pero sus adaptaciones
de botones están bajo `.workspace .input-group` (líneas 103–107). Su hover
Primary `#292F94`/`#2A3297` difiere del original `#3C449C`. Fuera del composer,
agregar solo las clases outline podría dejar la apariencia Bootstrap base en
vez de la de PreClinic.

Development deberá reutilizar los estilos originales y sus dependencias para
las dos confirmaciones, conservando los elementos ya aprobados. No se autoriza
recrear esos botones con CSS, recolorear globalmente el composer o instalar un
sustituto. La estrategia concreta y su impacto se verifican en Plan.

## Comparación futura independiente

AC-007-01/02: misma versión de navegador, tema light, escala 100 %, 1440×900 y
390×844, estados normal, hover, teclado/foco y deshabilitado aplicables.
Conservar referencia original y recortes del candidato, registrar clase,
geometría, color efectivo de texto/fondo/borde, familia CSS y fuente realmente
renderizada, peso, tamaño, línea e icono. Foco de la acción integrada requiere
su referencia exacta antes del bloque consumidor.

Developer realiza su cotejo técnico; Tester repite el cotejo por su cuenta.
Diferencia no autorizada = FAIL; comparación incompleta = PARTIAL/BLOCKED,
nunca PASS. No se reemplaza una captura base para acomodarla al candidato.
