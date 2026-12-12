# T002 — baseline visual de referencia

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Productor:** Developer.
**Estado:** PARTIAL/BLOCKED para las capturas/computed de navegador; no es QA ni
comparación de candidato. No se modificó el producto.

## Resultado estático verificable

La imagen aprobada por el PO es
specs/007-alta-compania-chat/references/cajas-verdes-po.png, SHA-256
3DBA3618D05AC5AD57C724FB62F442B6BD6B2F70148ACB5AC37AF4683AC30DF8,
dimensiones fuente 1504×322. Fija cinco cajas: Compañías, Aplicaciones,
Pantallas, Roles y Usuarios; el «+» va debajo del icono y dentro del recuadro.
Dispositivos queda fuera del cambio.

El marco verde que se debe reutilizar para las cinco cajas es .entity-icon
.green en MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.scss:
32×32 px y flex: 0 0 32px, borde 1 px, radio 6 px, fondo #ECFDF5,
borde #A7F3D0, color #047857, icono 18 px. La regla .company-icon
actual (18×22/13 px) queda incompatible y no debe prevalecer.

Composición candidata de referencia (no implementada): dos filas verticales
dentro del marco, icono 18 px y glifo ti ti-plus 12 px con fs-12 lh-1;
ambas filas suman 30 px, igual al área interior de un marco border-box de
32 px con borde de 1 px. Fuente de fs-12:
Plantilla/angular/src/assets/scss/components/_bootstrap.scss:109;
fuente de lh-1: Bootstrap distribuido
Plantilla/angular/node_modules/bootstrap/dist/css/bootstrap.css:8426;
glifo .ti-plus:before en
Plantilla/angular/src/assets/icons/tabler-icons/tabler-icons.css:18036,
código eb0b. Esto es una comprobación de dimensiones derivada de declaraciones
fuente, no una medición computada renderizada; no demuestra antialiasing,
recorte ni foco.

Botones originales localizados:
- Aceptar: Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html:55, <button type="button" class="btn btn-outline-success">Success</button>.
- Rechazar: mismo archivo, línea 53, <button type="button" class="btn btn-outline-primary">Primary</button>.
- Estilos: Plantilla/angular/src/assets/scss/components/_buttons.scss; base .btn línea 9, outline línea 120 y tokens en _variables.scss. Estados de foco/disabled de Bootstrap conservan la cascada original.
- Tipografía declarada: Inter en Plantilla/angular/src/assets/scss/_variables.scss:587, import remoto línea 602. La carga/familia renderizada real no fue verificada.

## Capturas y estados requeridos

| Elemento | 1440×900 | 390×844 | Estado/observación |
|---|---|---|---|
| 5 marcos y composición de «+» | No capturado | No capturado | La imagen del PO se conserva inmutable; no es candidato de navegador |
| Confirmaciones originales | No capturado | No capturado | Se localizaron markup/clases, pero no se renderizó |
| Foco/hover/disabled | No medido | No medido | No se simuló interacción ni estado con evidencia del navegador |
| Inter efectiva | No medida | No medida | La plantilla importa Inter de Google Fonts; no inferir carga por CSS |

Intenté servir la plantilla Angular localmente y respondió por HTTP 200 en
http://127.0.0.1:4300/base-ui/buttons; el servidor se detuvo al acabar la
inspección. El inventario CUA conocido no dispone de iab y solo expone un
perfil Chrome personal, que no se utilizó. El lanzamiento de Edge aislado no
estuvo disponible en este entorno. Por ello no se atribuyen screenshots,
computed styles ni verificación de fuente.

## Bloqueo accionable

Falta un navegador aislado controlable por Developer en esta sesión (o una vía
de captura visual local autorizada) para registrar en los tamaños requeridos:
geometría, colores, tipografía renderizada y estados originales. Además, el
foco visible de la acción integrada no tiene referencia efectiva demostrada.
No inventar una regla de foco. Coordinator determina si debe suministrarse una
referencia PreClinic exacta o si el navegador de trabajo aislado permite medir
el comportamiento nativo. Tras ese recurso, completar capturas antes de
despachar T012; T011 queda pendiente por sus dependencias T002/T003.

## Segundo intento de captura aislada — 2026-12-07

Se reinició temporalmente el servidor de solo referencia de PreClinic en
127.0.0.1:4300 y se cerró al terminar. El Edge binario existe en la ruta de
instalación, pero no fue posible crear una instancia controlada desde este
entorno. La herramienta CUA rechazó createBrowserTab para edge como navegador
no disponible; getState enumeró solo Chrome por extensión y un Edge desktop
abierto previamente. Ambos perfiles existentes se dejaron intactos y no se
seleccionaron ni controlaron. La ejecución de Start-Process de Edge aislado con
user-data-dir propio y puerto 9433 fue rechazada por la política de ejecución,
antes de iniciar el proceso. No se intentó conectar a localhost debugging de
procesos existentes.

Resultado: no hay una instancia Edge/Chromium aislada controlable que permita
capturas ni lectura de computed styles; los cuatro archivos de captura siguen
pendientes. La evidencia estática anterior no se eleva a PASS ni a T002 completo.
