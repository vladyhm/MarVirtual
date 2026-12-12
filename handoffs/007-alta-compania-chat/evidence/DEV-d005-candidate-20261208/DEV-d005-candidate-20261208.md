# Candidata D-005 preparada

**Estado:** candidata preparada e inactiva; pendiente de revisión del Coordinator. No se ejecutó `Enviar`.

## Fuente, snapshot y staging

- Fuente oficial: `D:\Proyectos\API_dev`; sin Git verificable en API_dev, por lo que la identidad se registra por SHA.
- Traer previo a la mutación: `D:\Proyectos\API_dev\comparaciones\20261208-064242-spec007-d005-before-change\Mantarraya-Mac-20261208-064242.tar.gz`, SHA `DF077C8E1131306000800C5C095A705581ABFB236CD6AE691C5C9CF60A151733`.
- Cotejo antes del cambio: 125/125 idénticos entre código oficial y Mac (Auth 117, Utilerias 6, AlphaInventory 2). El freeze D-005 después difiere solamente en el Controller previsto.
- Staging nuevo: `D:\Proyectos\API_dev\.scratch\spec007-d005-staging-20261208-064242`; 125 archivos, 124 iguales al snapshot DF37.
- Se volvió a verificar Controller inmediatamente antes de Empacar: `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`; en snapshot previo tenía `3A484E896291987863C23D71FAE1D6237C4685AD7E4DD4BE3F47F403ACC93B0C`.
- No cambiaron Selectable `172E729C1A96C1CB3186B5A42D9D8489D9EE41F6060FE793D22E7B6EE13E4A97`, Presentation `701A5EAA5F6D942F39D281095837084628D31F9702164D0C28F12207F4B17192`, CatalogLanguage `A99ED5679A2FC9133D977573B20C56F06A86BFD8DA6B8CB4B7A731650FF84134`, Program `8CB92193727058138B1BFA44AA0E52D7214F2B0A4746C9B847E451DD254BB424`, Repository `225AC2EFD360B61E6A83440DD9AFBE02D981D8A4893E9FB135F156DE56BB5B6D` ni SQL `001_CompanyRegistration.sql` SHA `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`.

## Paquete y Preparar

- Paquete: `D:\Proyectos\API_dev\comparaciones\20261208-064242-spec007-d005-before-change\SPEC007-D005-candidate.tar.gz`.
- SHA-256 antes y después de Preparar: `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE` (193,404 bytes).
- Empacar externo y Preparar externo usaron `pwsh.exe -NoProfile`; los códigos nativos fueron `0`.
- Preparar concluyó con «Imagen preparada, API sin cambios» y tag `mantarraya-dev:rel-f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe`.
- Docker build reportó manifest list `sha256:e064f43cd4234145a4b865582ff2caf1cb7afc8deee1d5dcfc5ecdd51757d5b8`, config `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be`, manifest plataforma `sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e` y attestation `sha256:8e8dfe79cd41909c17a8724a273f16ecf33c093ccfc251262ecc55608afb9604`. Se citan como digests de build; no se inspeccionó el contenedor activo.
- Build reportado por frontend: D-005 focal 6/6, SPEC007 23/23 y SPEC006 91/91 PASS; Release 0 errores y 68 advertencias. El build Docker publish terminó; se repitieron avisos NU1902/NU1903 de ImageSharp 3.1.12 y nulabilidad.
- No se ejecutaron Enviar, SQL, autenticación, Browser ni QA funcional.

## Manifiestos

- Por archivo fuente/staging/Mac: `source-staging-manifest.json`, SHA `27BD8270CB2B1426BCD147ED4CDD5D7299A16A3B80B9C822B1B6C1011259E945`.
- Reporte congelado: `../DEV-d005-application-role-20261208.md`, SHA `B23BF9D68E7D8C7299100D5BA9F4493397F4E70C262587BA19D29BE093DD357C`.
- Manifiesto fuente/pruebas: `../DEV-d005-20261208/manifest.json`, SHA `F5D08DD3114A016BD28FDEF300DD5829C5165956E8F65BA3A73E574179C95EB0`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar candidata D-005 | Coordinator | Empacar y Preparar completados; candidata inactiva | Revisar los manifiestos y autorizar Enviar solo con el SHA exacto, si procede. |
## Acuse Enviar — PO-007-DEV-011 / GO Coordinator

- Se ejecutó una sola vez `Enviar` con `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`; SHA antes y después idéntico. Proceso externo `pwsh.exe -NoProfile`, código nativo `0`.
- Texto exacto de Enviar: `Despliegue DEV validado por Swagger: f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe`.
- `Estado` externo devolvió código `0`: `Mantarraya DEV: Swagger responde en la Mac`.
- Salida mostró `mantarraya-dev` recreado e iniciado. No apareció salida de rollback; no se ejecutó una reversión real.
- Durante el chequeo del runbook apareció `curl: (52) Empty reply from server`; después la misma acción confirmó Swagger y terminó con código `0`, y Estado confirmó que Swagger responde.
- Docker build reportó manifest list `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`, config `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be`, manifest de plataforma `sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e` y attestation `sha256:3732fe2c196601f379f85ef39fb79a29b664b4838863f50e49be65cf0540bbd2`. Son digests del output Docker, no una inspección posterior del image ID activo.
- No se ejecutó SQL, login, reset de fixture ni QA funcional.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest D-005 en DEV | Coordinator / Tester | Swagger confirmado; QA independiente pendiente | Verificar las consultas ambiguas y las variantes de aplicación/pantalla, y reportar el resultado propio de Tester. |