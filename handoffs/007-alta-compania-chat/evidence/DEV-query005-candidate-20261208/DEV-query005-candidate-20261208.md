# Candidata QUERY005 preparada

**Estado:** candidata preparada e inactiva; pendiente de revisión del Coordinator. No se ejecutó `Enviar`.

## Origen y cotejo

- Traer fresco: `D:\Proyectos\API_dev\comparaciones\20261208-024238-spec007-query005\Mantarraya-Mac-20261208-024238.tar.gz`.
- SHA-256 del tar: `04C252343F03942294A13DEA23F304F8B29A58A7A7BADACFA81371A91CB9BBBA`.
- Staging nuevo: `D:\Proyectos\API_dev\.scratch\spec007-query005-staging-20261208-024238`.
- Allowlist: 125 fuentes, 117 Auth, 6 Utilerias y 2 AlphaInventory; 124 iguales a Mac.
- Delta único: `RagMarVirtualController.cs`, origen `26935CA21CA9C70FC2FA45097CB21642C2D7DD7F683EF31D52DD66F200694635`, referencia Mac `295CCD0E43434877D0E50BE6406800074D2E07E1A55BDCDC9D92687109AE93B6`. Cambio: retirar `row.Detail` como identidad de SCREEN.
- `RagChatCatalogLanguage.cs` (`A99ED567…F84134`), `Program.cs` (`8CB92193…BB424`) y SQL `001_CompanyRegistration.sql` (`F9062769…81DAA`) permanecen iguales a sus SHA revisados.

## Pruebas y paquete

El reporte de fuente registra Release con 0 errores, 68 advertencias, SPEC007 13/13 y SPEC006 91/91. El build Docker de `Preparar` completó `dotnet publish` y produjo el tag `mantarraya-dev:rel-574bae5fcf5f4b390217b65eb45d4f5a016ad2305490747cd61aa4237e822a65`.

- Paquete: `D:\Proyectos\API_dev\comparaciones\20261208-024238-spec007-query005\SPEC007-QUERY005-candidate.tar.gz`.
- SHA-256 antes y después de Preparar: `574BAE5FCF5F4B390217B65EB45D4F5A016AD2305490747CD61AA4237E822A65` (192,472 bytes).
- Digest de manifest list **reportado por Docker build**: `sha256:94d0fd7a171312174e4c4d969c146f81c07913f5be20e38fe9becdb1ccce1256`. También se conservaron los digests separados de config (`sha256:0a9c65e9…e41ce27`) y manifest de plataforma (`sha256:9fc58878…18f172`); ninguno se presenta como inspección de contenedor activo.
- Preparar reportó «Imagen preparada, API sin cambios». La comprobación envolvente de `$LASTEXITCODE` quedó nula y generó un fallo local falso después de que el script imprimiera éxito; recalculé el SHA y coincidió. No repetí Preparar. No se invocó Enviar, no se hizo SQL ni se inspeccionó la imagen activa.
- El log de build informó advertencias NU1902/NU1903 de ImageSharp 3.1.12 y advertencias de nulabilidad ya presentes; el build concluyó.

## Evidencia

- Manifiesto completo de fuente→staging con SHA por archivo: `source-staging-manifest.json`.
- SHA-256 de ese manifiesto: `1F1841AB372B8CA8007D4E2DC90917C284DAB7C76AE331C256C20C2E78750DB8`.
- Reporte QA/técnico congelado de la fuente: `../DEV-query005-screen-identity-20261208.md`, SHA `204B6843B06C5B65B9B16D10265211E2E4CF0419C1837108699B75D3E26279EC`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar candidata QUERY005 | Coordinator | Traer, cotejo, Empacar y Preparar completados; candidata inactiva | Revisar este manifiesto y autorizar expresamente Enviar con el SHA del paquete si procede. |