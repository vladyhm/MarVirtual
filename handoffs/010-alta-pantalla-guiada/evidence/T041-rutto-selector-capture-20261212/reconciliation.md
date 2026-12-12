# T041 — conciliación del recibo

Fecha: 2026-12-12 · America/Mexico_City

El `result.json` original se conserva sin alterar. Su bandera `requestValueMatchesSearchId=false` no representa una discrepancia observada: el helper no guardó el valor del cuerpo de solicitud que permitiría compararlo. La clasificación correcta de ese dato es `NOT_CAPTURED`.

Se observaron una coincidencia exacta en el selector (HTTP 200, nombre `RUTTO WEB`, código `RUTTO`), una solicitud `APPLICATION` y respuesta del servidor HTTP 200 `PENDING/CODE`, con `responseIdMatchesSearchId=true`. No se envió `/chat` ni Confirm. Cancel devolvió HTTP 200 `CANCELLED`; el postcheck correlacionado fue PASS_FOCAL con operación única, `ResultScreenId` nulo y cero Screen, RoleScreens, conversación y mensajes propios.

Resultado: `PASS_FOCAL_SERVER_ACK`, limitado a la selección única y avance confirmado por el servidor. El contenido del valor enviado no quedó capturado, así que no se afirma comparación request/selector. No se repitió el flujo.

- SHA-256 del recibo original: `2E5377A1047B911B884EB1A1EC26F187E24E0B757DD9AC5EB257D35C5B4C5156`.
- SHA-256 del helper original: `B617396C0C2BF0081379BF57EFDF32FAE31B6AFCC3D13F8F015D5402AAE7803F`.
