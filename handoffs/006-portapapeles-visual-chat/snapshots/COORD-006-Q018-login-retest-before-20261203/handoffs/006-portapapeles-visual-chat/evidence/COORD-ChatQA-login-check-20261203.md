SPEC 006 — Verificación coordinadora de acceso QA DEV
Fecha/zona: 2026-12-03 · America/Mexico_City

Alcance: sólo lectura de permisos/estado de identidad en MarVirtualDb_Dev y un intento de login a la API por el proxy Angular local. No se enviaron preguntas al chat ni se leyeron respuestas/conversaciones. No se imprimieron ni guardaron nombres de usuario de Secrets, passwords, tokens ni refresh tokens.

Resultados:
- SQL preflight: PASS a `127.0.0.1,11433`, base `MarVirtualDb_Dev`, principal `marvirtual_dev`; SSMS pudo permanecer abierto según instrucción PO.
- Cuenta de la captura: la consulta read-only mostró asignación `FARO_ADMIN` en `ELFARO`; no se inició sesión con esa identidad.
- Login con la sección Secrets autorizada «Usuario ADMIN portal FARO (QA)» y código `ELFARO` por `http://localhost:4200/api/auth/login`: HTTP 401. No se obtuvo token; el chat no fue invocado.
- Cotejo read-only y parametrizado del identificador QA contra `security.Users`/`ELFARO`: cero usuarios coincidentes, cero membresías. No se cambió ni creó usuario.
- Fuente sintética Chat68: no confirmada; no se consultó el catálogo compartido.

Acciones pendientes: custodio de identidad/DB asocia la identidad existente a ELFARO DEV preservando sus roles; custodio de datos/API entrega fuente sintética separada con Load/Reset/Verify y conexión verificable de la candidata. Después Tester ejecuta el smoke autenticado en Angular, reinicia y repite antes de la suite completa.

Comandos/consultas se ejecutaron sin registrar valores de Secrets. El nombre de la identidad se usó sólo en memoria para la consulta parametrizada; nunca se mostró en salida.
