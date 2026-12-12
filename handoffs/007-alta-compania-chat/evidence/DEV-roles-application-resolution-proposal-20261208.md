# Propuesta técnica revisable — roles de código de aplicación exacto

2026-12-08, America/Mexico_City. Developer. Solo diseño basado en fuente local; sin modificar producto, ejecutar API/SQL/SECRET ni compilar. Base Controller `295CCD0E43434877D0E50BE6406800074D2E07E1A55BDCDC9D92687109AE93B6`; diagnóstico `DEV-roles-hineba-semantics-20261208.md`.

## Cambio mínimo propuesto

Agregar una refinación asíncrona acotada en `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`, después de la resolución/normalización existente y antes de ejecutar la consulta. Solo aplica a la forma implícita «[verbo ya admitido] [los] roles de X» que actualmente produce `SCREEN_ROLE/LEFT_TO_RIGHT`, sin aplicación explícita ni identificador de usuario. No aplica a «pantalla X», «dan acceso a X», «asociados a pantalla», `ConsultaCatalogo` explícita ni a altas/captura. Usar el identificador completo de la literal original, sin reformulación IA, coincidencia parcial ni canonicalización que cambie el código.

1. Leer catálogo APPLICATION mediante **`RagMarVirtualRepository.ListEntitiesAsync(userId, appId, APPLICATION, ct)`**, ya existente (`Data/RagMarVirtualRepository.cs:22`). Invoca `MARVIRTUAL.Chat_ListEntities` con operador/sesión vigentes. Fuente oficial: `security.Applications` activas (`DataBase/RAG-MarVirtual/009_SPEC006_GeneralCatalogs.sql:24`); sin lista de aplicaciones hardcodeada.
2. Comparar X completo con `LeftCode`, `OrdinalIgnoreCase`, después de quitar solo espacios exteriores/puntuación final sintáctica. No usar título/nombre de aplicación, subcadenas, acentos equivalentes ni `Detail` para esta precedencia de código exacto. Si no hay código exacto, conservar el resolver de pantalla y su validación exacta existente (con QUERY005 corregido).
3. Si existe código de aplicación exacto, leer catálogo SCREEN con el mismo método existente. Para detectar ambigüedad real, comparar X completo solo con `LeftCode` o `LeftName`; nunca `Detail`/`AppName`. El catálogo ya devuelve identidad y ámbito (`009_SPEC006_GeneralCatalogs.sql:27`).
4. Si solo la aplicación coincide exactamente, construir el intent existente `APPLICATION_ROLE/LEFT_TO_RIGHT`, `ApplicationQuery=<LeftCode oficial>`, `SubjectQuery=null`, origen APPLICATION, destino ROLE. Ejecutar **`ExploreAsync`** normal (`Data/RagMarVirtualRepository.cs:32`), que utiliza el `APPLICATION_ROLE` ya aprobado de `Chat_ExploreAccess`; incluye roles sin usuarios por `Roles.ApplicationId`. No consultar primero roles por pantalla ni combinar ambos conjuntos.
5. Si aplicación y pantalla coinciden exactamente, devolver la aclaración existente (`NeedsClarification` + `ClarificationText`) «¿Te refieres a la aplicación X o a la pantalla X?». No ejecutar relación, no elegir por título fuzzy y no conservar una selección de entidad fingida; la respuesta siguiente debe nombrar aplicación/pantalla. Las consultas explícitas de una entidad mantienen prioridad y su contrato actual. Si aparecen varias aplicaciones con el mismo código exacto, aclarar/fallar de forma segura, sin elegir la primera.

Usar una función pura de decisión con catálogos recibidos y un wrapper asíncrono local para probar el comportamiento sin SQL. Las llamadas adicionales solo ocurren en este marco implícito: una lectura APPLICATION; una lectura SCREEN adicional únicamente cuando hay aplicación exacta. No ampliar consultas globales, no cachear identificadores entre sesiones y no introducir conexión SQL fuera del repositorio. Una falla del catálogo se propaga por manejo de error vigente; no degradar silenciosamente a pantalla.

## Contrato e impacto

No requiere ruta HTTP, DTO, SP, esquema, rol, permiso, escritura o servicio paralelo. Reutiliza FR-031/FR-061/Q023-05 para aplicación y Q023-09 para pantalla. No modifica SPEC006 cerrada. Cambia la selección local de intención para un identificador implícito que existe exactamente como código de aplicación; la aclaración en colisión evita inventar una preferencia. El formato de presentación corresponde al `APPLICATION_ROLE` existente. `ROLE_DESCRIPTION` explícito y las demás relaciones conservan su ruta.

QUERY005 (retirar `Detail` de identidad SCREEN) es un delta independiente ya despachado por Coordinator: debe entregarse primero, con snapshot de la base, sin esperar ni implementar esta propuesta.

## Verificación técnica necesaria si se aprueba el despacho

- Caso sintético de código de aplicación nuevo/no hardcodeado: literal «busca» y canónica «lista» producen APPLICATION_ROLE y filtro exacto; cero Explore SCREEN_ROLE previo.
- Pantalla con título que contiene ese código y `Detail` igual al código no desplaza la aplicación exacta.
- Colisión exacta App/Screen produce aclaración, sin Explore ni elección arbitraria; forma explícita aplicación resuelve app y forma explícita pantalla conserva screen.
- Aplicación inexistente/no exacta conserva ConsultaCatalogo y pantalla exacta; ninguna coincidencia parcial se transforma en catálogo global.
- «¿Qué roles tiene HINEBA?», aplicación explícita, pantalla+app, roles por usuario, altas y captura mantienen sus contratos; roles definidos sin usuarios permanecen incluidos.
- Errores/cancelación de lectura no provocan reintento IA ni consulta alternativa más amplia. Verificar llamadas por seam de función pura y, si se añade wrapper, transporte/repositorio acotado sin SQL.
- Ejecutar pruebas focales nuevas y suite de regresión SPEC006/SPEC007 pertinente. Después, Tester raíz retest en el mismo IAB con candidata identificada: literal original y forma explícita de aplicación, conjunto completo de roles sintéticos/ámbito, y pantalla ConsultaCatalogo. Ninguna prueba real fue ejecutada en esta propuesta.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar el diseño de resolución exacta | Coordinator | Propuesta lista, sin mutación | Despachar o ajustar precedencia/collision usando los contratos existentes |
| Cerrar QUERY005 independiente | Developer | Corrección exactitud SCREEN ya autorizada | Retirar Detail de identidad, probar delta y entregar sin desplegar |
| Implementar refinación de aplicación | Developer | Aún no despachada | Aplicar solo la propuesta revisada; conservar consultas explícitas y autorización |
