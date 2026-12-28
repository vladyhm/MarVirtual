# T011 — candidato API publicado en DEV

**Fecha/zona:** 2026-12-12 · America/Mexico_City  
**Destino:** `mantarraya-dev` (solo DEV). Producción no fue modificada.

- Paquete preparado y enviado con el mismo SHA-256: `1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D` (`SPEC011-candidate-20261212.tar.gz`).
- Manifest de imagen preparado: `30b9559ca3da55906a7ff0f1f4296ebcb9c655d797d4a2341f969ef000ec3066`.
- Runbook `Mantarraya-Dev.ps1`: `Preparar` y `Enviar` terminaron con exit 0; mensaje de runbook: despliegue DEV validado por Swagger y API reiniciada.
- OpenAPI de `RAG-MarVirtual` respondió HTTP 200 desde el túnel local e incluyó las seis rutas de `role-registration/v1`: `open`, `view`, `capture`, `confirm`, `status`, `cancel`.
- El paquete se construyó desde el snapshot activo de Mac y solo incorporó las adiciones SPEC011; se excluyeron cambios ajenos Rutto presentes en `API_dev`.
- Build API: exit 0; suite de contratos API: 35/35 PASS en una ejecución válida. Un intento posterior separado falló por timeout del servidor MSBuild y no invalida la ejecución PASS previa.

El swagger valida publicación/contrato de rutas; no sustituye el E2E T015 ni el QA independiente de Tester.
