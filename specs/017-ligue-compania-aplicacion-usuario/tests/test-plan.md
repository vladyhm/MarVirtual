# Plan de pruebas — SPEC 017

**L3** · Desarrollo prepara candidata y datos sintéticos; Tester ejecuta de forma independiente en DEV. Todos los casos son obligatorios y aún no ejecutados. No se presume disponibilidad de un servicio ni autorización de despliegue por redactar este plan.

## Preparación común
- Matriz de ejecución para todos los casos: entorno DEV, Faro Angular local en escritorio 1280×800 y móvil 390×844 cuando aplique UI; API Mantarraya y SQL de la Mac. Registrar versiones exactas al preparar la candidata. Preparador Development; ejecutor independiente Tester. Development realiza primero su autoverificación.
- Cuenta positiva A-CHAT y negativa A-SIN-CHAT; para falta de permiso usar A-MFRIOS si corresponde al alcance comprobado. Verificar permisos efectivos antes de cada caso. Preparar identidades y combinaciones sintéticas propias para las variantes de datos; si falta un control, registrar BLOCKED solo en ese caso.
- Identificar versión de Angular, API y SP, destino SQL DEV y evidencia de preflight autenticado independiente. Registrar candidato exacto y rutas reales sin secretos.
- Cuenta QA Faro autorizada A-CHAT y control negativo A-SIN-CHAT según QA_LOGIN_DEV. Sesión propia. SQL solo mediante lector autorizado; fixture sintético propio con compañía y aplicación activas, CompanyApplications y ApplicationUsers activas, y triple ausente. Preparar variantes inactivas y combinaciones cruzadas solo en datos sintéticos propios.
- Registrar baseline por triple y IDs propios. Reiniciar únicamente filas creadas por el caso, verificar estado posterior; nunca modificar datos ajenos. No guardar tokens, credenciales ni datos personales reales en evidencia.
- Registrar por caso ejecutor, versión, entorno, preparación, resultado, evidencia saneada y reinicio. Development ejecuta smoke y pruebas focales; Tester repite independientemente en candidato identificado.

| Caso / criterios | Capa y entorno | Preparación y ejecución | Resultado esperado | Evidencia y reinicio |
|---|---|---|---|---|
| TP-017-01 / AC-017-01 | UI DEV escritorio y móvil | Abrir con ninguna selección, cada una y cada combinación de dos y tres selecciones estructuradas | Solo conector activo; se precarga lo compatible y pregunta lo faltante | Capturas y estado de panel; cancelar entre variantes |
| TP-017-02 / AC-017-02 | UI/API DEV | Buscar nombres nuevos, inexistentes y ambiguos; cambiar compañía con dependientes seleccionados | Catálogo actual, coincidencia explícita y limpieza de dependientes incompatibles | Capturas y respuestas saneadas; sin escrituras |
| TP-017-03 / AC-017-03 | UI/API DEV | Revisar triple válido, editar y cancelar; observar tráfico | Resumen correcto; no guardar sin acción explícita; cancelar no escribe | Captura y tráfico sin secretos; baseline intacto |
| TP-017-04 / AC-017-04 | UI/API/SQL DEV | Guardar triple sintético ausente con A-CHAT | 201 CREATED, fila activa única y actor autenticado | Recibo, postcheck por PK y cleanup exacto |
| TP-017-05 / AC-017-05 | API/SQL DEV | Repetir y enviar solicitudes concurrentes para el mismo triple | Una sola fila, respuesta existente sin duplicar | Recibos y conteo por PK; cleanup exacto |
| TP-017-06 / AC-017-05 | API/SQL DEV | Triple sintético preexistente inactivo | 409 INACTIVE, sin reactivación | Baseline/postcheck idénticos; restaurar solo fixture propio |
| TP-017-07 / AC-017-06 | API/SQL DEV | Entidades inexistentes/inactivas, relaciones base inactivas o cruzadas; desactivar base propia tras revisión | Rechazo sin escritura para cada variante | Respuesta tipada y postcheck; reset exacto |
| TP-017-08 / AC-017-06 | API DEV | Sin sesión, A-SIN-CHAT y actor sin permiso; probar búsqueda, estado y guardado | 401/403 según caso; sin enumeración ni escritura | Estados HTTP saneados y postcheck |
| TP-017-09 / AC-017-07 | SQL/API DEV | Provocar fallo dentro de transacción solo con mecanismo aislado y seguro definido por Development; simular pérdida de respuesta después de commit por medio soportado | Rollback sin residuo; estado resuelve resultado incierto antes de reintento | Evidencia de transacción y estado; si no existe método seguro, BLOCKED sin alterar esquema |
| TP-017-10 / AC-017-08 | UI DEV escritorio y móvil | Revisar teclado, foco, estados de carga/vacío y alertas info/warning/danger/success contra plantilla | Colores y tipografía de referencia, sin desbordamiento; éxito solo tras confirmación | Capturas saneadas y medidas de estilo |
| TP-017-11 / AC-017-08 | UI/API DEV | Repetir flujos de ligues existentes y fallo de servicio | Sin regresión de conectores, cancelación o mensajes; incertidumbre consulta estado | Resultados por flujo y captura; sin escrituras ajenas |

No convertir preflight, build o una respuesta HTTP aislada en PASS funcional. Conservar PARTIAL/BLOCKED por caso si falta evidencia.

