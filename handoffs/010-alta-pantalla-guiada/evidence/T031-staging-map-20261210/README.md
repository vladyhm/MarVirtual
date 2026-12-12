# T031 — validación física del mapa para Empacar

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Alcance:** validar las tres raíces que el bloque `Empacar` del runbook exige, copiándolas a un staging nuevo dentro del workspace. No se ejecutó `Empacar`, `Preparar` ni `Enviar`; no hubo build, cambios API/SQL, ni modificación de la referencia Mac.

## Fuentes y roots

Se construyó `staging/` desde las fuentes actuales:

- `D:/Proyectos/API_dev/Mantarraya.Auth.Api` → `staging/MarVirtualPlatform/API/Mantarraya.Auth.Api` (126 archivos elegibles).
- `D:/Proyectos/API_dev/Utilerias` → `staging/MarVirtualPlatform/API/Utilerias` (6).
- `D:/Proyectos/Hineba/Shared/Hineba.AlphaInventory` → `staging/Hineba/Shared/Hineba.AlphaInventory` (2).

Los tres paths requeridos existen con la forma que valida `Mantarraya-Dev.ps1 -Accion Empacar`. El script de runbook no se invocó. Se filtraron por ruta/extension bin, obj, .git, .vs, .secrets, .codex, .azure, ServiceDependencies, PublishProfiles; además `appsettings*.json`, `.env*`, archivos de llaves/certificados y `.user`, sin leer su contenido. Conteo de staging: **134 archivos**, 0 rutas/archivos filtrados presentes. Hash SHA-256 por archivo en el CSV; verificación de cada copia frente a su fuente: **134/134 iguales**, 0 mismatches.

## Comparación con la referencia ya traída

Dentro de los 134 archivos, 133 coinciden con el root Mac homólogo y no hay archivos solo en las fuentes actuales. Hay un mismatch, el ya registrado en preparación: `MarVirtualPlatform/API/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualCompanyRegistration.cs`, local `84725E19FDFD43D6610EB3E8A4E46E9850584CE8E26DBA09AC157C63F0EB04D9`, Mac `CC95482470C0FA8F295036DBC7BBD1892FD3417CA8EE9A951A58DC4689A843D8`. No se reemplazó el archivo ni se resolvió el delta. La discrepancia es ajena a Screens, pero requiere conciliación antes de considerar cerrado el paquete candidato T031.

## Archivos de evidencia

- `staging-map-result.json` — SHA-256 `5D7C1A14C356FD5644C6148E56DE6F7C5B8F81CE7F288D26597BE02F20634242`.
- `staging-file-manifest.csv` — SHA-256 `68A62F39D437262E6F14B8D8453008276621173160B4EA2D8B2503407549595F`.
- `staging-copy-verification.csv` — SHA-256 `7CD4883E569170FBABBABCC90241430B3D00630D7D2748611CCFB499BE7D587E`.

**Conclusión del residual:** `PASS` para el mapeo físico y la integridad de copias en staging. El T031 de paquete queda `PARTIAL/BLOCKED` hasta resolver la única diferencia Company; no se creó archivo tar ni candidato congelado.
