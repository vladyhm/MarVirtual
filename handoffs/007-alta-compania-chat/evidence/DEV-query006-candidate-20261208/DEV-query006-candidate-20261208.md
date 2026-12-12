# Candidata QUERY006 preparada

**Estado:** candidata preparada e inactiva, pendiente de revisión del Coordinator. No se ejecutó `Enviar`.

## Cotejo de fuente y staging

- Traer fresco de 574B: `D:\Proyectos\API_dev\comparaciones\20261208-025208-spec007-query006\Mantarraya-Mac-20261208-025208.tar.gz`.
- SHA-256 del tar: `36A32969BAFD5680A2F67E324AC2131088B22A1FC5B58A019A2F2835203CF6BF`.
- Allowlist: 125 fuentes (117 Auth, 6 Utilerias, 2 AlphaInventory); 124 iguales a Mac.
- Delta único: `RagMarVirtualController.cs`, origen `3A484E896291987863C23D71FAE1D6237C4685AD7E4DD4BE3F47F403ACC93B0C`, referencia `26935CA21CA9C70FC2FA45097CB21642C2D7DD7F683EF31D52DD66F200694635`.
- El delta limita la clave de origen de pantalla por ámbito de aplicación para `SCREEN_ROLE/LEFT_TO_RIGHT`; `Detail` permanece fuera de la identidad de código/título. No se implementó la propuesta de precedencia AppCode.
- `RagChatCatalogLanguage.cs` (`A99ED5679A2FC9133D977573B20C56F06A86BFD8DA6B8CB4B7A731650FF84134`), `Program.cs` (`8CB92193727058138B1BFA44AA0E52D7214F2B0A4746C9B847E451DD254BB424`) y SQL de compañía (`F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`) no cambiaron.

## Pruebas y preparación

El informe congelado registra 15/15 pruebas SPEC007, 91/91 SPEC006 y Release con 0 errores y 68 advertencias. El build de Docker `Preparar` concluyó con código nativo 0 y mensaje «Imagen preparada, API sin cambios».

- Paquete: `D:\Proyectos\API_dev\comparaciones\20261208-025208-spec007-query006\SPEC007-QUERY006-candidate.tar.gz`.
- SHA-256 antes y después de Preparar: `73CBDF8356BD94B6149E6DDD3043F2CD0491B722E5B04526349C8F99EC48320D` (192,721 bytes).
- Tag candidata: `mantarraya-dev:rel-73cbdf8356bd94b6149e6ddd3043f2cd0491b722e5b04526349c8f99ec48320d`.
- Docker build reportó manifest list `sha256:0bbb7b07b6cb3a10cb863c20726c043312b771d22a08fde4ed26b39f03a69327`, config `sha256:e291d5fb64c1c5968bb19d8b371a5458bc43510855046ede7ab23ab928b366d5`, manifest de plataforma `sha256:e6042538e6e54015dcd08c4314057b964a9841e4df79671be96957df39b83aa4` y attestation `sha256:1fe9b78d10c66db9fd148ad219829fbd0c995603e9bd77b1ce8355877de25a04`. Son digests del output de Docker durante Preparar, no inspección de una imagen activa.
- No se ejecutaron Enviar, SQL, consultas a API activa ni QA de navegador. La membresía temporal A-SIN-CHAT se conserva.
- Preparar informó advertencias NU1902/NU1903 para ImageSharp 3.1.12 y advertencias de nulabilidad; terminó correctamente.

## Evidencia

- Manifiesto por archivo fuente/staging/Mac: `source-staging-manifest.json`, SHA `00A2A8A3DE5F0B6E79C515BFE3F916F15C0E032A10555B0F18061175A741619E`.
- Reporte de implementación: `../DEV-query006-screen-scope-20261208.md`, SHA `AF2838D8E1AFFDB735EDCA58038FFC105FDCE1A727ADD141EA4AAB0672A10260`.
- Manifiesto de pruebas/fuentes congeladas: `../DEV-query006-20261208/manifest.json`, SHA `E93CA711ABFAFD0585C67F9214FF9AD57B19A6514C0E296D0E54A7FAACD3A1E0`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar candidata QUERY006 | Coordinator | Traer, cotejo, Empacar y Preparar completados; candidata inactiva | Revisar hashes y autorizar Enviar con el SHA exacto, si procede. |