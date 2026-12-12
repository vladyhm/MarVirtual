# T032 — publicación API DEV (2026-12-11, America/Mexico_City)

## Resultado

El candidato SPEC010 se publicó una vez en `mantarraya-dev` mediante el runbook `Mantarraya-Dev.ps1`. No se ejecutó SQL, fixture, smoke, E2E ni QA Tester. El resultado HTTP/Swagger es únicamente señal de servicio disponible; no demuestra el contrato funcional Screen.

## Paquete y preparación

- Referencia Mac fresca: `comparaciones/SPEC010-T032-20261211-083813/Mantarraya-Mac-20261211-083813.tar.gz`, SHA-256 `E5B7A1C1341ED378B804BD159EB30771CC253F3195487AB7A92EC3E4691FD01C`.
- Candidato congelado: `comparaciones/SPEC010-T032-20261211-083813/SPEC010-T032-20261211-candidate.tar.gz`, SHA-256 `A849A2CDCECB7FEEA01C2DB0EDF8799D93887B543FFBE4673BA5359637D251F3`.
- Empacar: 157 entradas; 0 rutas prohibidas.
- Preparar: exit 0; tag `mantarraya-dev:rel-a849a2cdcecb7feea01c2db0edf8799d93887b543ffbe4673ba5359637d251f3`; manifest list `sha256:e9c8c154e651bf08c633aa137454762795371855f1b7eff1985bd6db0e5b3e35`.
- Build local Release del staging: exit 0, 0 errores, 64 warnings. NuGet reportó NU1902/NU1903 para ImageSharp 3.1.12 (dependencia también presente en la referencia Mac), además de warnings nullable. No se cambiaron dependencias.

## Enviar y verificación posterior

Antes de Enviar se recalculó el hash y coincidió con el paquete preparado. Enviar: exit 0; desplegó y validó Swagger. Durante el reinicio hubo un `curl: (52) Empty reply from server` transitorio, seguido por validación final exit 0.

La salida de Enviar reportó el mismo tag derivado del SHA del paquete, pero un manifest list distinto: `sha256:2965857d129342a76aaaadef8d412656ef2a244ae4b5c39675b01cdd7f24f36e`. Por tanto, la identidad del artefacto fuente (tar/tag) coincide; los manifests de Preparar y Enviar no son idénticos. Se conserva esa discrepancia explícitamente; no se afirma identidad binaria de imagen entre ambas etapas.

`Estado` posterior: exit 0, «Mantarraya DEV: Swagger responde en la Mac». No se consultaron rutas funcionales.

## Diferencias de staging relevantes

Staging nuevo derivado de la referencia Mac; Auth API Mac 126 archivos, staging 130: cuatro archivos nuevos SPEC010 más el registro SPEC010 en `Program.cs`. `Utilerias` y `Hineba.AlphaInventory` coincidieron con Mac. Se conservó la variante Company de Mac (SHA-256 `CC95482470C0FA8F295036DBC7BBD1892FD3417CA8EE9A951A58DC4689A843D8`); otros deltas locales no relacionados no se incorporaron.

Hashes SHA-256 de los archivos API SPEC010 empaquetados:

| Archivo | SHA-256 |
|---|---|
| `Program.cs` | `8094BA261615DBF5E9FC41F5B10FE4EE5DCBF4BB241EA60476065963048C47EE` |
| `ScreenRegistrationRepository.cs` | `D88BA7CBDB9B2ADBE9B7ACB4B0680A364BC243DC27F6274FDF4D785FFB500AF6` |
| `ScreenRegistrationContracts.cs` | `C82B4B38D9764955EC38FF89063B7CBD68C591CF782C1CD4CD1377C5A90042CB` |
| `RagMarVirtualScreenRegistrationController.cs` | `70485C2B3C04B285CDFE0A41758A28935E3AF07C243154614651CEE4D2F0107D` |
| `RagMarVirtualApplicationSelectorController.cs` | `2FB7AEBD595753628599B94CE9CC6BAA781DFAA4F0ADF2B3BE255686ADFFA8F1` |

## Límites

- La suite contractual local API 49/49 PASS se había ejecutado antes de T032; esta tarea no la repitió.
- No se ejecutaron rutas funcionales, SQL, fixture, AC-010-01, smoke ni QA Tester.
- Swagger 200 confirma disponibilidad, no que la imagen activa exponga correctamente los contratos ni que el alta funcione.
- Los manifests Preparar/Enviar difieren pese al mismo SHA de tar y tag; requiere conciliación de identidad de imagen antes de usar este despliegue como evidencia de una versión binaria específica.
