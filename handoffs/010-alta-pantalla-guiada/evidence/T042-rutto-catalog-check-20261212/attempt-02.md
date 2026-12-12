# T042 — lectura read-only del catálogo, attempt-02

Fecha: 2026-12-12 · America/Mexico_City

La primera lectura tuvo preflight PASS y llegó a SQLCMD, pero el helper esperaba cinco segmentos en `SUMMARY`. El SELECT devuelve `SUMMARY|AppCount|ScreenCount|||`, que al dividir por `|` produce seis segmentos; el fallo fue el guard del parser, no un error SQL confirmado. No se repitió esa lectura.

Se corrigió solo el parser local para validar las dos posiciones de conteo y retirar el sufijo delimitador; la proyección/SELECT read-only permaneció igual. `node --check` PASS. En el único intento siguiente, preflight SQL fresco PASS y el mismo SELECT devolvió una coincidencia exacta activa para RUTTO WEB/RUTTO y cero Screens activas: `applicationMatches=1`, `activeScreenCount=0`, `screens=[]`. No se modificaron datos ni procedimientos y no hubo `/chat`.

Esto confirma que el mensaje T042 específico aplica al estado actual del catálogo DEV para esa Aplicación. No es evidencia de que todas las búsquedas vacías correspondan a un catálogo vacío.

- Helper SHA-256: `C1AA1BBFBDA8AC1502D5B95D0FB681C7555D9EBD00B4659A97F19898978D3F38`.
- Recibo attempt-02 SHA-256: `198FA3391DDB22346F66855E6E03C395185B8BA4FD27A6784E813E0E31526C51`.
