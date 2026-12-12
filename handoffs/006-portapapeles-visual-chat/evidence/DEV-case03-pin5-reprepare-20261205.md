# Reempaquetado pin v5 con Q-011 caso03 — 2026-12-05 UTC

**Alcance:** reempaquetar el pin API 4→5 previamente preparado, incorporando la corrección local de caso03/Q-011, y ejecutar sólo Preparar. No Enviar ni activación.

- **Referencia activa fresca:** D:\Proyectos\API_dev\comparaciones\20261204-202910\Mantarraya-Mac-20261204-202910.tar.gz, SHA-256 4BE28E9A6B4CB41EB64A8E504E8AAFFD866B911F0F651743B43BBE79FB227BD8. El staging se derivó de esta extracción. Para el paquete se sustituyeron solamente RagMarVirtualController.cs, RagMarVirtualSelectablePresentation.cs (Q-011) y FoundryRagChatIntentClassifier.cs (pin 5). Utilerias y Hineba.AlphaInventory permanecieron desde la referencia activa.
- **Candidato/paquete:** D:\Proyectos\API_dev\staging\SPEC006-case03-q011-pin5-20261205.tar.gz; SHA-256 C03C2094C68675C8C589969E36602DE077D70DAC3F459C116F942DE444144467; 126 archivos. Manifiesto por archivo SPEC006-case03-q011-pin5-20261205-manifest.json, SHA-256 DAEDD01910FB13AAE3F5811162B19D87933E807BA02C69CD20DFAF644CEE96CA.
- **Pin solicitado:** paquete contiene x-agent-version-override: 5. La verificación posterior por Traer del código activo encontró el override en 4; extracción D:\Proyectos\API_dev\comparaciones\post-prepare-20261204-203023\Mantarraya-Mac-20261204-203023.tar.gz, SHA-256 91311F682B31C9629705A43F60E78ADD6FD664E2E3961D6B30092C74514E285A.
- **Preparar:** terminó correctamente con Imagen preparada, API sin cambios. Tag candidato mantarraya-dev:rel-c03c2094c68675c8c589969e36602de077d70dac3f459c116f942de444144467; manifest OCI list sha256:7dbd884de4b4798e2e03fb99ffdc40f57835626ba3e80a9a37f49c999af8d523; config sha256:99ff54db7ae1afcba7a73967166545910ae16f1037fea842cdf34c26bf8d6e66. SHA antes/después de Preparar idéntico al SHA del paquete arriba.
- **Estado runtime:** Estado informó Mantarraya DEV: Swagger responde en la Mac; Traer posterior confirmó override activo 4. No se ejecutó Enviar, no hubo reinicio ni sustitución de la API activa.
- **Bloqueo/condición:** no activar pin5 hasta confirmación del operador Foundry DEV autorizado de que aro-control-accesos v5 existe y está publicada. Esta candidata no constituye T056 PASS ni QA.
- **Advertencias de build de imagen:** warnings NU1902/NU1903 para ImageSharp y advertencias de nulabilidad ya presentes; publish del contenedor concluyó y creó la imagen.

Snapshot de DEV_REPORT inmediatamente anterior: vidence/snapshots/DEV_REPORT-before-case03-pin5-reprepare-20261205.md, SHA-256 $snapSha.
