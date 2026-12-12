# Propuesta mínima AC17 en DEV — pendiente de revisión

Fecha: 2026-12-08, America/Mexico_City; referencia horaria en el recibo de preparación histórica de esta jornada. Developer `developer_spec007_fixture`. Solo propuesta técnica: no implementación, SQL/API, cuentas, roles o esquema nuevos ni carrera ejecutada.

El fixture actual007 admite una conversación y una candidata. No representa dos operaciones concurrentes con compañías ganadoras distintas para código y nombre; no debe relajarse ni ampliarse su Reset durante el QA vigente.

Propuesta: después del Reset007 y basal 5/10/owned0, un ejecutor focal de prueba usa A-CHAT existente y la API normal, con **dos conversaciones propias nuevas, reutilizadas en ambas rondas**, y un manifiesto de carrera independiente bajo evidence. Sin otro navegador/API de producto/base/actor. No crear una tercera conversación para la segunda ronda. Antes de iniciar, comprobar que no hay operaciones ajenas en curso y que el historial protegido de root no será podado con el límite vigente de tres; si no puede acreditarse, bloquear. Mantener exclusividad para toda la carrera.

El manifiesto debe registrar RunId, destino/principal, actor/app privados, dos ConversationId, cada ViewId/OperationId/nonce/request/revisión, cuatro propuestas sintéticas exactas y el ID real de cada ganador acreditado por SQL de solo lectura. Ninguna credencial/token. Todas las claves/nombres usan un RunId propio nuevo y se reservan como ausentes antes de enviar. No se usan prefijos para borrar.

1. **Colisión de código:** preparar dos operaciones READY en las dos conversaciones, mismo código reservado y nombres distintos; soltar dos HTTP CONFIRM desde conexiones independientes mediante una barrera. Exigir una COMMITTED/200, una CODE_EXISTS/409, una fila y el nombre válido del perdedor preservado.
2. Cerrar mediante la acción API normal la propuesta perdedora y preparar nuevas vistas/operaciones en esas **mismas dos conversaciones**, trackeando cada ID. No reusar el request de la ronda anterior.
3. **Colisión de nombre:** códigos reservados distintos y mismo nombre reservado; misma barrera. Exigir una COMMITTED/200, una NAME_EXISTS/409, una fila y el código válido del perdedor preservado.
4. En ambas rondas, comprobar CompanyApplications=0 para las filas propias y huellas de accesos sin cambios. Comparar el catálogo excluyendo únicamente los IDs ganadores ya acreditados, para detectar cualquier modificación ajena. Conservar evidencia de los dos requests, resultados y barrera sin cuerpos/secretos/IDs privados.
5. Reset específico del manifiesto de carrera: primero verificar identidad/contenido/relación de todos sus objetos y ausencia de referencias ajenas; borrar solo IDs acreditados, sin prefijos/cascadas ni permisos nuevos, bajo transacción y siete SET. Cualquier objeto desconocido bloquea limpieza. Las conversaciones/mensajes/contextos propios, si el alcance de limpieza los incluye, requieren guardas exactas adicionales y revisión previa; no asumir cascada ni tocar historial protegido. Después acreditar basal5/10, owned0 y huellas originales.

Antes de implementar falta revisión de Coordinator del manifiesto múltiple, procedimiento exacto de cleanup y conservación de historial; luego Tester revisa el runner. EISO ya PASS es evidencia del proveedor, pero no sustituye esta ejecución DEV exigida por AC17. No se solicita crear cuentas, ampliar autorización ni alterar la matriz para declarar PASS.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar propuesta y alcance de cleanup | Coordinator | Propuesta entregada; sin implementación | Resolver historial protegido, manifiesto y orden respecto al Reset vigente |
| Preparar runner focal | Developer asignado | Solo tras revisión/GO | Implementar manifiesto/guardas, probar aislado y entregar a Tester |
| Ejecutar carrera DEV | Tester | Pendiente de runner aprobado y exclusividad | Verificar dos rondas y limpieza exacta, sin convertir EISO en PASS DEV |
