# T031 — mantener la referencia Company al preparar staging futuro

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Resultado:** `MÉTODO COMPATIBLE DOCUMENTADO; STAGING ACTUAL NO ES CANDIDATO`. No se cambió código ni referencia, no se creó otro staging/paquete y no se ejecutó Empacar/Preparar/Enviar.

## Base del runbook

`LEEME-CODEX.md` indica que `Empacar -Codigo` debe recibir una raíz de staging validada, que no se use directamente `Codigo-Mac` ni `D:\Proyectos\API_dev`, que el staging sea temporal y no se convierta en segunda fuente; requiere verificar tres carpetas y la procedencia de cada archivo (líneas 8, 43–49 y 55–59). El script `Mantarraya-Dev.ps1` comprueba esas tres rutas y empaqueta solo esos roots, con exclusiones documentadas; no exige que la raíz provenga directamente de API_dev ni de Codigo-Mac. Por tanto, un staging separado de estructura exacta es compatible con el runbook.

## Discrepancia Company y control de inclusión

Hashes observados para `Controllers/Rag/RagMarVirtualCompanyRegistration.cs`:

- Referencia Mac extraída: `CC95482470C0FA8F295036DBC7BBD1892FD3417CA8EE9A951A58DC4689A843D8`.
- API_dev local y el staging demostrativo existente: `84725E19FDFD43D6610EB3E8A4E46E9850584CE8E26DBA09AC157C63F0EB04D9`.

El staging físico `evidence/T031-staging-map-20261210/staging/` se creó para validar la estructura y copió las fuentes actuales; por ello contiene el hash local de Company y **no debe reutilizarse como raíz de Empacar** mientras esa diferencia no esté explícitamente resuelta. API_dev y la extracción Mac están intactos.

## Opción compatible para una futura candidata

En una ejecución futura y después de que el bloque/Tasks autorice los cambios concretos:

1. Crear una carpeta staging nueva, con la estructura que pide el runbook, basada en los tres roots de la referencia Mac ya traída.
2. Mantener Company exactamente en el hash de referencia Mac (`CC9548…A843D8`) mientras el cambio SPEC010 no lo requiera. No copiar el root completo de Auth API desde API_dev encima del baseline.
3. Aplicar desde API_dev solo los archivos que aparezcan en un allowlist de cambios revisados para SPEC010 (ruta exacta, tarea/razón y SHA esperado). Si un cambio SPEC010 toca el mapper Company, detener y conciliar explícitamente el delta; no resolverlo mediante copia amplia ni overlay accidental.
4. Generar el manifiesto completo de staging; cada archivo debe coincidir con el baseline Mac o figurar en el allowlist. Confirmar las tres raíces y exclusiones antes de invocar el `Empacar` oficial con un paquete nuevo.

Esta estrategia utiliza la raíz temporal y el empaquetador ya definidos por el runbook; no introduce transporte ni modifica las fuentes. El estado actual no ofrece una candidata revisada: para llegar a T032 todavía faltan los cambios SPEC010 autorizados, su revisión/build/pruebas aplicables, staging fresco verificado, Empacar y el gate de autorización del SHA exacto. No hay aprobación para publicar en este encargo.

## Evidencia/hash

- `Mantarraya-Dev.ps1` SHA-256 `4D8F65324DA870AE3F5CAFF4B34DBB2A44B4695F37F344B3CE0C0B2EB899CF27`.
- `LEEME-CODEX.md` SHA-256 `0C2955334689DCAA34D74670883079F1A7CE8FB4D3C6E1C067DB29741A7CF70D`.
- Snapshot Mac tar previamente registrado: `529ADBFC1BADC2854101A67A28893D5359ABDBBB187BCAFD3DCCFA67BC39A20E`.
- Evidencia del staging demostrativo y manifiestos: `evidence/T031-staging-map-20261210/`.
