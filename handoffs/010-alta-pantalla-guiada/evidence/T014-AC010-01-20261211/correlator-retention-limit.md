# T014 — límite de correlación para Cancel posterior

La lectura autorizada identificó una sola fila candidata para el filtro A-CHAT/`PENDING`/`APPLICATION`/destino y datos nulos/ventana aprobada. Sin embargo, el script y el artefacto conservaron únicamente GUIDs truncados. Los GUID completos existieron solo en memoria del proceso que ejecutó la lectura y se descartaron al terminar; Coordinator tampoco los conservó. No pueden reconstruirse ni usarse para Cancel exacto.

Cancel no se envió; cleanup y postcheck permanecen `NOT_RUN`. No hubo nueva sesión/API, consulta SQL, Open ni escritura. No se repetirá la lectura bajo la autorización ya consumida. Para intentar cleanup se requiere autorización nueva, limitada a una lectura que recupere solo los correladores completos de la única fila candidata, seguida de Cancel exacto y postcheck correlacionado.

Evidencia de la lectura previa: `bounded-open-recovery-20261211-result.json`, SHA-256 `8F5B1E1EB6D99392C4D516E89ACC44A9A9313A0C6703FA50234CEF21EBF28003`.
