# SPEC009 / T021 — dictamen focal de contraste y Narrador

Fecha/zona: 2026-12-10 · America/Mexico_City. Responsable: Tester. Estado del dictamen focal: `PARTIAL` (contraste observado `FAIL`; anuncios de Narrador `NOT_RUN`). Esta revisión reutiliza mediciones de Development solo cuando la evidencia documenta el color de texto, el fondo/contraste directo y el estado visible correspondiente. Los cocientes se recalcularon con luminancia relativa WCAG, sin redondear para decidir.

## Contraste WCAG 2.2 AA

| Estado/elemento observado | Primer plano | Fondo/adyacente documentado | Tamaño/peso | Ratio recalculado | Umbral | Dictamen |
|---|---|---|---|---:|---:|---|
| Vista normal — título `#page-title` | `rgb(10,27,57)` | `rgb(245,246,248)` | 20 px / 700 | 15.8047572560795:1 | 4.5:1 texto normal; también supera 3:1 texto grande | PASS |
| Vista normal — heading entidades | `rgb(75,85,99)` | `rgb(255,255,255)` | 12 px / 500 | 7.55737812967401:1 | 4.5:1 | PASS |
| Vista normal — acción «Dar de alta una aplicación» | `rgb(4,120,87)` | `rgb(236,253,245)` | 18 px / 400 | 5.20586291679739:1 | 4.5:1 (texto no grande) | PASS |
| Vista normal — placeholder y helper del composer | `rgb(108,118,136)` | `rgb(255,255,255)` | 14 px / 400 | 4.58063512024053:1 | 4.5:1 | PASS; medido en 1440×900 y 390×844 |
| Application: Nombre aceptado — glyph blanco del marcador | `rgb(255,255,255)` | relleno del marcador `rgb(39,174,96)` | glyph 8 px | 2.87293683095106:1 | 3:1 indicador de estado | FAIL |
| Application: Código pendiente — glyph del marcador | `rgb(206,209,215)` | relleno blanco `rgb(255,255,255)` | glyph 8 px | 1.52996465109864:1 | 3:1 indicador de estado | FAIL |
| Application: Código pendiente — borde del marcador | `rgb(231,232,235)` | relleno blanco `rgb(255,255,255)` | borde 1 px | 1.22519979471290:1 | 3:1 indicador de estado | FAIL |
| Application: aviso de alta activa — texto | `rgb(33,148,82)` | `rgb(223,243,231)` | Inter 14/21 px, normal | 3.34012802233140:1 | 4.5:1 texto normal | FAIL |
| Application: aviso — borde | `rgb(169,223,191)` | `rgb(223,243,231)` | borde 1 px | 1.29421393241151:1 | 3:1 solo si se considera indicador necesario | Medición; no dictaminado como necesario por separado del texto del aviso |

No se decide que todos los fondos exteriores del marcador o del botón sean blancos por inferencia; solo se calculan pares explicitados como computados en la evidencia. Los marcadores descritos son los iconos visuales del timeline en el estado real Nombre aceptado/Código pendiente. El texto de estado también aparece; aun así, los marcadores incumplen el umbral si se usan como indicadores visuales del paso. El texto del aviso activo incumple 4.5:1.

### Contraste no verificable con la evidencia disponible

- Foco del composer: la lectura asentada registra borde `rgb(134,183,254)` y `box-shadow rgba(13,110,253,.25) 0px 0px 0px 4px`, pero ni el recibo ni README registran el color adyacente efectivo del anillo en el estado enfocado. El criterio de 3:1 queda `NOT_RUN`; no se infiere el fondo desde la captura.
- Controles normales con outline: la evidencia anterior registra `outline auto 1px rgb(16,16,16)` pero no el color adyacente efectivo para el contorno; indicador `NOT_RUN`.
- Error de Code duplicado: la captura/recibo demuestra 409 y estado de error, pero no registra el par computed primer plano/fondo para el texto y borde de error; contraste del estado de error `NOT_RUN`.
- No se recalculó ni se repitió la captura base; tampoco se extrapolaron los ratios de la vista normal a Application.

## Narrador de Windows

Dictamen: `NOT_RUN`. Windows informa `Narrator.exe` instalado y su proceso llegó a aparecer. Al intentar abrir/observar su UI, Computer Use reportó que la ventana tiene mayor integridad que el helper; una lectura posterior devolvió `foreground window did not report a process id`. No se pudo controlar Narrador ni observar su salida hablada en este entorno. No se inició sesión QA ni un nuevo flujo Application a ciegas, no se guardó, no hubo llamadas de negocio ni SQL. Por instrucción del PO, esta limitación afecta solo al criterio de Narrador; el análisis de contraste continúa y queda separado.

## Fuentes y trazabilidad

- Medición vista normal y tabulación (Development): `evidence/T021-normal-view-20261210/README.md`, SHA-256 `3D816263B3B2F7398BC54378AF81A6C9FF3B65D2637E8AD59ADD4794090E2EBB`.
- Microcopy/computed del composer en ambos viewports (Development): `evidence/T021-NORMAL-microcopy-20261210/T021-NORMAL-microcopy.md`, SHA-256 `30E58B649E4AF3A17753DED5507FF092B23819636F571EB3400DB57AC204EA3A`.
- Estado Application Nombre/Código, estilos computed, cancel y cleanup (Development): `evidence/T001-DEV-visual-capture-20261210.md`, SHA-256 `67F2DF0AB75B5227F007DC354E2669F3B6C9ECC6CF745999752758F633CD8C1F`; captura `evidence/T001-DEV-visual-retry-20261210/desktop-1440x900.png`; recibo `attempt-receipt.json`, SHA-256 `C37357002F15892F7598A2B6E527E6E84CFDF9AD7F24C1C1F9C77B62CA832245`.
- Foco asentado del composer (Development): `evidence/T021-focus-final-20261210/settled-run.json`, SHA-256 `E90CD789E6C03019AC8B56A0659905A84ACD2DE43847A8B3923D47AD2B11C8AD`; no contiene color adyacente.

Esta conclusión es un dictamen Tester focal de ratios recalculados sobre mediciones registradas de Development; no es ejecución del flujo por Narrador ni QA global/READY_TO_CLOSE.
