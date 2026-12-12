# T027 — observación móvil de REVIEW

Fecha: 2026-12-11 · America/Mexico_City

## Alcance y resultado

Una sesión de QA con A-CHAT llegó a REVIEW en viewport 390×844. Se registró una captura y los estilos computados del panel, timeline, alerta informativa azul y composer. No se confirmó ni guardó la pantalla. Cancel respondió HTTP 200 con estado `CANCELLED`, `OperationId` coincidente y `ResultScreenId=null`. El postcheck SQL exacto pasó: la operación quedó cancelada y no quedó Screen, RoleScreen, conversación ni mensaje del fixture. La identidad de la imagen runtime no se observó.

Resultado: **PASS focal de captura/cleanup**. La comparación visual es **PARTIAL**; las referencias describen estructura, clases y colores, pero no establecen umbrales geométricos o valores de estilo para declarar conformidad móvil.

## Observables

- Viewport: 390×844; scrollX=0, scrollY=0.
- Panel (`.ai-history-card`): x=12, y=417, 366×112 px; `display:flex`, `overflow-y:visible`.
- Timeline: x=29, y=64, 332×432 px; 5 pasos y 5 marcadores verdes (`rgb(39,174,96)`); borde lateral observado `rgb(231,232,235)`.
- Alerta `.alert.alert-info`: x=33, y=589, 324×60 px; texto `rgb(40,109,201)`, fondo `rgb(224,236,252)`, borde `rgb(172,204,248)`, padding 8px 16px.
- Composer: x=33, y=793, 324×38 px; campo 225×38 px, fuente Inter 14px/21px y padding horizontal 12px.
- La captura muestra el contenido del alta parcialmente recortado/solapado por la composición móvil. La relación visual entre panel y timeline requiere corrección o revisión; los rectángulos medidos se registran como datos observados y no prueban por sí solos la causa.

## Límites

La referencia aprobada no fija valores numéricos para posiciones, alturas, breakpoints ni colores computados del panel/timeline/composer. No se inventaron umbrales; esos criterios quedan sin dictamen de conformidad. No se modificó CSS ni se repitió la captura desktop PASS.

## Evidencia

- Captura: `review-mobile-390x844.png`, SHA-256 `CCBC85B5AEED8C8CF0E4C9ACACB0A0C84C62E17D363DF519322807E2B05409BE`.
- Estilos/resultados saneados: `result.json`, SHA-256 `10D1FB9AE1E8D1A33A9D6F8496CCDEE41499377F9CE6AB3C19854D4F4730554A`.
- Helper focal: `run-t027-mobile-review.mjs`, SHA-256 `78765417F23B970C2BE70E3978EEC483DEC30E47C2D2E4A9498240A963C4E8FB`.
- Referencia: `specs/010-alta-pantalla-guiada/design-references.md`, SHA-256 `D819DE6BDF015099C6E28476ADEB1AA388D9B78A63E704247BE6F05561C240DA`.
