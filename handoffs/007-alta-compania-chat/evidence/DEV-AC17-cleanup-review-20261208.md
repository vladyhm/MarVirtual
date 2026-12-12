# Revisión previa de limpieza AC17

Fecha: 2026-12-08, America/Mexico_City; fuentes/horas exactas en `DEV-race-helper-freeze-20261208/receipt.json`. Propuesta concreta implementada para revisión de Coordinator/Tester antes del primer uso DEV. No se ejecutó limpieza DEV en esta entrega.

Fuente: función `Race-Reset` de `specs/007-alta-compania-chat/tests/Spec007DevRace.Core.ps1`, SHA `BE9F42B08C2D83D7F607F1D9069979662E62D491514FFB2B969B30FB6EC77DCF`.

1. Resolver actor/app A-CHAT y destino fijo; inicializar SET7 y exigir la metadata autorizada. Validar manifiesto AC17 independiente: RunId, destino, actor/app, cuatro pares ronda/lado únicos, nonce/request únicos y hasta dos conversaciones propias que excluyen el historial protegido.
2. Recuperar cada operación por actor/app + nonce + request exactos. Comprobar IDs, conversación, contenido y resultado; un CompanyId registrado debe ser exactamente el real del SP. Ninguna búsqueda por prefijo ni inferencia del ID por nombre. Cualquier cambio no reconocido bloquea.
3. Exigir cero asignaciones a sus compañías y huellas originales de accesos/CompanyApplications. El catálogo, excluyendo solo esos ganadores acreditados, debe coincidir con el basal. Guardar RESET_PENDING antes de tocar SQL y huellas privadas del historial propio.
4. Abrir una transacción SERIALIZABLE. Abortar por trigger habilitado no revisado, cascada, FK no soportada, vista ajena/no trackeada, operación no trackeada o compañía con contenido distinto. Borrar primero las operaciones y vistas exactas verificadas; estas eliminaciones siguen dentro de la transacción.
5. Inspeccionar todas las FK entrantes a GeneralCompanies, por metadata y parámetros/QUOTENAME. Cualquier referencia a un ganador propio aborta y revierte también las operaciones/vistas ya borradas. Si no hay referencias, borrar solo los IDs reales de los ganadores registrados. No borrar por LIKE/prefijo ni por códigos solamente.
6. Antes del commit exigir catálogo5, CompanyApplications10, huellas originales, cero vistas/operaciones propias y que las conversaciones, mensajes y contextos propios permanezcan idénticos. **El SQL no elimina conversaciones, mensajes o contextos.** Dejar los dos históricos normales sujetos a la política posterior de poda.
7. Publicar RESET solo después del commit confirmado. Si el commit o el recibo queda incierto, conservar RESET_PENDING. La recuperación solo publica RESET cuando ya no existen sus objetos y vuelve a coincidir el basal; una vista/operación no trackeada impide esa recuperación. Esa ruta de recuperación no vuelve a leer ni compara las huellas del historial. Un fallo de SQL o archivo no se transforma en éxito.

Corrección de salida: `ManifestConversationCount` solo cuenta IDs del manifiesto; no acredita cuántos históricos existen ahora en la base. `HistoryPreservationChecked` es verdadero únicamente tras Reset normal correcto; queda falso para recuperación RESET_PENDING. El core no cambió. El wrapper recibe además ProtectedManifestPath, acotado a un manifiesto007 RESET acreditado; usar la misma ancla en Run/Verify/Reset y revisar `DEV-AC17-protected-anchor-correction-20261208.md`. La revisión anterior se conserva en `DEV-AC17-cleanup-review-before-anchor-20261208.md`.

Owned0 se limita a compañías, vistas y operaciones. Las dos conversaciones QA quedan deliberadamente fuera de owned0. No se tocan fixtures F006, usuarios, roles, membresías, CompanyApplications o historial protegido. No se modifica ningún SP, tabla o esquema de producto.

Pruebas aisladas acreditadas antes del uso: limpieza válida, conservación de dos históricos, rollback completo por FK ajena, FK no soportada rechazada, operación/vista no trackeada rechazadas, ID de compañía alterado rechazado y recuperación de recibo posterior a commit. Son 10/10 comprobaciones técnicas junto con ambas carreras; no constituyen ejecución DEV ni aprobación independiente de Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar cleanup implementado | Coordinator / Tester | Fuente y pruebas aisladas entregadas | Inspeccionar guardas y aceptar el procedimiento antes del primer uso |
| Ejecutar limpieza concreta | Ejecutor exclusivo asignado | Requiere evidencia conservada y GO | Usar el manifiesto de carrera propio; abortar ante cualquier deriva |
