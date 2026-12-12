# Candidata QUERY007 preparada

**Estado:** candidata preparada e inactiva; pendiente de revisión del Coordinator. No se ejecutó `Enviar`.

## Cotejo de fuente y staging

- Traer fresco de 73CB: `D:\Proyectos\API_dev\comparaciones\20261208-030235-spec007-query007\Mantarraya-Mac-20261208-030235.tar.gz`.
- SHA-256 del tar: `EA0961BBB31091F8B530B7661BA5423BC813B5F1CCC57BD02164971D2E1E9E19`.
- Allowlist de las tres carpetas: 125 fuentes, 117 Auth, 6 Utilerias y 2 AlphaInventory; 124 iguales a Mac.
- Delta único: `RagMarVirtualSelectablePresentation.cs`, origen `172E729C1A96C1CB3186B5A42D9D8489D9EE41F6060FE793D22E7B6EE13E4A97`, referencia Mac `EE3FFFB6B957DAD4ED1F39E6661C68E159F0E0C06029A363C6B11C0EBB6E477B`. El ajuste de `RoleReferenceLabel` reutiliza el ámbito de aplicación para referencias de rol implícitas en `SCREEN_ROLE/LTR` sin metadatos de aplicación.
- Controller `3A484E896291987863C23D71FAE1D6237C4685AD7E4DD4BE3F47F403ACC93B0C`, Presentation `701A5EAA5F6D942F39D281095837084628D31F9702164D0C28F12207F4B17192`, CatalogLanguage `A99ED5679A2FC9133D977573B20C56F06A86BFD8DA6B8CB4B7A731650FF84134`, Program `8CB92193727058138B1BFA44AA0E52D7214F2B0A4746C9B847E451DD254BB424` y SQL company-registration `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA` no cambiaron.
- La precedencia AppCode continúa pendiente de decisión del PO y no se implementó.

## Pruebas y preparación

El reporte congelado registra SPEC007 17/17, SPEC006 91/91 y Release con 0 errores y 68 advertencias. El build Docker de `Preparar` terminó con código nativo 0 e imprimió «Imagen preparada, API sin cambios».

- Paquete: `D:\Proyectos\API_dev\comparaciones\20261208-030235-spec007-query007\SPEC007-QUERY007-candidate.tar.gz`.
- SHA-256 antes y después de Preparar: `DF376D98D85C94C167E4954D28AB42C78B6FE1C29EEA6C262C58AAA2CEC70511` (192,770 bytes).
- Tag candidata: `mantarraya-dev:rel-df376d98d85c94c167e4954d28ab42c78b6fe1c29eea6c262c58aaa2cec70511`.
- Docker build reportó manifest list `sha256:a597e8f6e544e6af49a20e670afe357b065d52fce856566f6c18d129c8fa17a8`, config `sha256:eb05c39ec64f3ac291e0a6c7f0a64c198b8abbfc2103280dd2a00595f9e6eb61`, manifest de plataforma `sha256:65302bf3756da9281ddcda73d9e3d05b2236415bb7a3d249f2dd4579cb8487bc` y attestation `sha256:0da6f50594d75ba22d353edd1ae76586ad73d2778acaaa9ef6be9a38bb632c48`. Son digests de la salida del build; no se inspeccionó una imagen activa.
- No se ejecutaron Enviar, SQL, API funcional ni Browser. La membresía temporal A-SIN-CHAT se conserva.
- El build informó advertencias NU1902/NU1903 de ImageSharp 3.1.12 y advertencias de nulabilidad; terminó correctamente.

## Evidencia

- Manifiesto de hashes fuente/staging/Mac: `source-staging-manifest.json`, SHA `3C3922C195EF3DC560F6A83E90E65D1E8EFCEAF54269B28E97935FF09E7F2C71`.
- Reporte de implementación: `../DEV-query007-role-label-20261208.md`, SHA `793EE1A31169485EF691B995ACF1BC092ED4196A6C5F60535954939CAAFF1237`.
- Manifiesto fuente/pruebas: `../DEV-query007-20261208/manifest.json`, SHA `A274E3E6BAA7EFF369C9B45CF85F63B2715196177A5B9449D453ABC0F2E17772`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar candidata QUERY007 | Coordinator | Traer, cotejo, Empacar y Preparar completados; candidata inactiva | Revisar hashes y autorizar Enviar con el SHA exacto, si procede. |