# T050 — búsqueda de Pantallas por Rol

Fecha: 2026-12-13 · America/Mexico_City

## Causa

El resolver aceptaba formas como «¿a qué pantallas tiene acceso el rol…?», pero no el patrón de la captura «[verbo] las pantallas del rol…». Por eso algunas formas caían en resultados vacíos genéricos y otras pedían una nueva consulta.

## Corrección

- Se añadió el patrón de búsqueda `Pantallas del Rol` en `RagMarVirtualController`, con dirección `SCREEN_ROLE / RIGHT_TO_LEFT`.
- El patrón consume `RagChatCatalogLanguage.ListingVerbs`; recorre el nombre/código de rol de forma dinámica y separa el sufijo de Aplicación del formato de etiqueta `ROL-APLICACIÓN` ya usado por el catálogo.
- Se agregó `treme` al registro común de verbos porque aparece literalmente en la captura. `traeme`, `traime`, `dame`, `busca` y `enlista` ya estaban en el registro.

## Verificación

- Prueba focal oficial `SPEC010 named role screen queries use all shared listing verbs`: 1/1 PASS. Valida todos los verbos registrados, incluido `treme`, la separación `HINADMIN-HINEBA` → Rol `HINADMIN` / Aplicación `HINEBA`, y el rol sin sufijo de Aplicación.
- Preparar Release en DEV: PASS, cero errores. Permanecen warnings existentes de ImageSharp y nulabilidad.
- Paquete exacto enviado a DEV: `SPEC010-role-screen-query-v2.tar.gz`, SHA-256 `F0341458298C9739054C08CD9B0F09C4317A894B98510513C3716BEA6B0FD288`. `Enviar` informó despliegue validado por Swagger; `Estado` posterior confirmó que Swagger responde.
- En una sesión QA A-CHAT nueva y propia, la frase exacta `treme las pantallas del rol HINADMIN-HINEBA` se envió una sola vez: HTTP 200, mensaje visible igual al API. Resultado: `Pantallas por rol / HINADMIN (Definido) / Descripción: HINEBA / ConsultaCatalogo / Familias / Marcas`. Clasificación `OBSERVED_FOCAL`.
- La consulta anterior `dame las pantallas del rol HINADMIN-HINEBA` también devolvió ese resultado con HTTP 200 y texto visible coincidente. Cada ejecución tuvo conversación QA propia; las sesiones del runner se cerraron al terminar. Sin SQL, alta, cambios de datos o producción.

## Referencias y huellas

- Evidencia runtime «dame»: `result.json` SHA-256 `1F1309C0C0BF782C8CF7E34B23C463F1A7A592E7DC0C9CEBBAE3D0C7E0CA8CEA`; helper SHA-256 `D0ABE8F7ACCE294AC26E04BC13F030167DF46ED348B1A1009D4BA3E9E0BF0B03`.
- Evidencia runtime «treme»: `typo-alias-result.json` SHA-256 `33CB24DC00024D8AAF5E604E6BC7E13CCA9A374C535DBC60D89CCB0F76FB7B08`; helper SHA-256 `D3F432407B692DB2457AF96291DB97141A1E1FE1E80CB82B39F93F331AB9FCBA`.
- Controller del snapshot/candidata publicado SHA-256 `580904211D988CA37CDA7A432FF8B097B0EC3DD09C1C80C9EDBD7CC5A349A3E6`; incluye solamente el resolver nuevo y la llamada a ese resolver sobre la versión activa extraída de DEV.
- La copia `API_dev` local conserva un constructor adicional preexistente del trabajo de SPEC011; ese cambio no se incluyó en la candidata T050.

No se repitieron consultas adicionales, no se verificó catálogo por SQL y no se declara QA L3 ni PASS global de SPEC010.
