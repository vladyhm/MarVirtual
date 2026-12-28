# Plan de pruebas — SPEC 018

Entorno DEV, L3. Development prepara datos sintéticos propios y candidata; Tester ejecuta QA independiente. Registrar versión, cuenta QA por alias, pasos, evidencia saneada y reinicio limitado a datos propios.

| Caso | Ejecución | Resultado esperado |
|---|---|---|
| TP-018-01 | Consultar usuario → compañía/aplicación y consultar el triple inverso | Mismos vínculos activos, sin cruces |
| TP-018-02 | Consultar compañía → aplicación/usuario y aplicación → compañía/usuario | Filas del vínculo explícito, filtros correctos |
| TP-018-03 | Usar nombres nuevos, sinónimos y correo; nombres ambiguos | Resolución dinámica o aclaración inequívoca |
| TP-018-04 | Vínculo ausente, inactivo, membresía sin vínculo | Sin resultados de vínculo; no inferir pertenencia |
| TP-018-05 | Sesión ausente o sin permiso administrativo | Rechazo sin datos |
| TP-018-06 | Repetir consultas previas de roles, aplicaciones y usuarios | Semántica anterior conservada |
