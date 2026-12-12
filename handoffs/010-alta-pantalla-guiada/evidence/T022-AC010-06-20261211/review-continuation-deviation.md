# T022 — desviación de alcance en la continuación

La instrucción era ejecutar solo Cancel en REVIEW y no repetir AFTER_CODE. Por un fallo en la generación local del escenario review-only, se volvió a ejecutar AFTER_CODE. REVIEW no inició. No se hará otra sesión.

Corrida desktop 1440×900, fixture sintético: preflight PASS; consulta ordinaria con historial asentado y marcador único; Open, selector, selección y capturas HTTP 200; destino ROUTE_AFTER_CODE. No hubo Confirm/Guardar. Cancel HTTP 200 `CANCELLED`, OperationId coincidente y postcheck exacto PASS_FOCAL (operación única, ResultScreenId NULL, cero Screen/conversación/mensajes temporales). La comparación de restauración del historial quedó NOT_RUN. La conversación ordinaria sintética se conserva.

Estado T022: PARTIAL; Cancel tras Código acreditado solo focalmente; Cancel en REVIEW NOT_RUN. No se repitió nada después de esta desviación.
