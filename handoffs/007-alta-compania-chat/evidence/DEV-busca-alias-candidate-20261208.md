# Candidata inactiva: alias de lectura «busca» — SPEC 007

**Fecha/zona:** 2026-12-08, America/Mexico_City  
**Responsable:** Developer backend  
**Estado:** Preparar PASS; candidata inactiva. No se ejecutó Enviar.

## Revisión de la entrega congelada

Fuente oficial: `D:/Proyectos/API_dev`, sin Git verificable. El handoff del Developer frontend y su manifiesto se cotejaron: solo cambian dos líneas runtime de lectura:

- `Mantarraya.Auth.Api/Services/RagChatCatalogLanguage.cs`: incorpora `busca` a `ListingVerbs`.
- `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`: incorpora `busca` al prefijo de la gramática existente de roles por pantalla.

El diff literal está en `DEV-busca-alias-20261208/runtime.diff`. El `Program.cs`, JWT, autenticación, policy, endpoints, DTO, escritura, SQL y el frontend R4 no cambiaron. La comparación de 125 fuentes allowlisted frente al nuevo Traer Mac posterior a B0FE encontró exactamente esos dos archivos distintos; las otras 123 fuentes coinciden. Tar de referencia `D:/Proyectos/API_dev/comparaciones/SPEC007-alias-20261208-015719/Mantarraya-Mac-20261208-015719.tar.gz`, SHA-256 `A4FBEDA373CBF302EB88C811CACAD84DFC671E1B8D513B40615ED11AA228AC18`.

El handoff del implementador reporta build Release con 0 errores/68 warnings, SPEC007 10/10 PASS y regresión SPEC006 91/91 PASS. Revisé el manifiesto/diff y confirmé localmente los SHA actuales de las dos fuentes runtime y de `Program.cs`. Las ejecuciones locales y sus logs son evidencia del Developer, no QA funcional independiente. No se llamó a SQL, la API activa, Foundry ni Browser para este cambio.

## Staging y artefacto

Se creó un staging nuevo por allowlist: `D:/Proyectos/API_dev/staging/SPEC007-20261208-busca-alias`. Contiene 125 fuentes (Auth 117, Utilerias 6, AlphaInventory 2); cada SHA de fuente coincide con su copia. El manifiesto verificable es `DEV-busca-alias-20261208-staging-manifest.json`, SHA-256 `4EEBACBF087D5A62D182D28D330513E0812AE31B4375EB6460E5F694FC511B0A`.

El empaquetado del runbook `Mantarraya-Dev.ps1 -Accion Empacar` creó `D:/Proyectos/API_dev/staging/SPEC007-20261208-busca-alias-candidate.tar.gz`. El archivo contiene 125 archivos, 143 entradas totales en tar, con raíces `Hineba/` y `MarVirtualPlatform/`; la inspección de entradas no encontró secretos, configuración, tests, `bin` ni `obj`.

SHA-256 del paquete antes de Preparar y después: `0693DBFBB7AA22B292397E17AB831F2D6A1C72B78FD6DFDF8F5742881A1D4DEF` (sin cambio).

## Resultado de Preparar

Se ejecutó el runbook autorizado:

```powershell
& 'C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1' -Accion Preparar -Paquete 'D:\Proyectos\API_dev\staging\SPEC007-20261208-busca-alias-candidate.tar.gz'
```

Salida observada: `Imagen preparada, API sin cambios`.

- Tag inactivo: `mantarraya-dev:rel-0693dbfbb7aa22b292397e17ab831f2d6a1c72b78fd6dfdf8f5742881a1d4def`.
- Docker reportó etapas separadas `exporting manifest`, `exporting config` y `exporting manifest list`, y nombró la candidata con el tag anterior. No se conservó un registro local íntegro de esos hashes; por eso este handoff no afirma un digest de manifest/config ni inspección del contenedor activo.
- No se ejecutó `Enviar`, no se reinició el servicio y no se consultó el digest del runtime activo.
- El build remoto reportó advertencias existentes de ImageSharp 3.1.12 y nullable; no se añadieron paquetes.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar hash de candidata para activación DEV | Coordinator | Paquete preparado/inactivo; runtime activo B0FE intacto; sin autorización de Enviar en esta entrega | Revisar este manifiesto y decidir si despacha Enviar con el SHA exacto `0693DBF…1D4DEF` |
| Retestar alias «busca» en Angular/API/DEV | Tester | Bloqueado hasta que Coordinator despache y Developer active una candidata | Después de Enviar autorizado, repetir los pares exactos «busca/lista» en el mismo @Browser y guardar evidencia Tester independiente |

La candidata no se considera funcionalmente aceptada: las pruebas sintéticas locales no sustituyen el retest integrado de Tester.
