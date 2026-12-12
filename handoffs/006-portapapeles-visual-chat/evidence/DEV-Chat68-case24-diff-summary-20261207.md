# Diff focal — Chat68 caso24

- `RagChatCatalogLanguage.CanonicalizeIdentifierToken`: nuevo helper que quita marcas diacríticas solo en tokens identificadores de letras, números, guion o guion bajo; deja intacto otro texto.
- `RagMarVirtualController.TryResolveScreenRolesQuestion`: envía el identificador de pantalla canónico para `SCREEN_ROLE/LEFT_TO_RIGHT`; el filtro explícito de aplicación se conserva sin cambios.
- `Spec006Q023RelationTests.Case24ScreenIdentifierAccentEquivalence`: compara las formas `ConsultaCatalogo` y `ConsultaCatálogo`, exige intent y filtro HINEBA iguales, set sintético exacto `{HINADMIN,HINVENTAS}`, y exclusión de otra app.
- `RagMarVirtualExplorerTests`: expected actualizado a la forma canónica que se envía al catálogo.

No hay cambios de rol, permiso, SQL/SP, fixtures compartidos, Foundry, UI o producción.
