# Development — comparador de solo lectura Chat68 (18/20/21/22/65)

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Responsable:** Development  
**Candidata:** Mantarraya DEV fix04, paquete `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`; contrato SQL `011_Q023_Chat68QueryContracts.sql`, definición verificada `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`.

## Artefacto y uso para Tester

Script reproducible: `tools/Compare-Chat68FocusedReadOnly.ps1`.

1. En Angular DEV, repetir un caso de la lista vigente y copiar únicamente el texto visible de la respuesta del asistente.
2. En PowerShell, desde la raíz del repo ejecutar uno de estos comandos, de acuerdo con el caso:

```powershell
.\handoffs\006-portapapeles-visual-chat\tools\Compare-Chat68FocusedReadOnly.ps1 -CaseId 18
.\handoffs\006-portapapeles-visual-chat\tools\Compare-Chat68FocusedReadOnly.ps1 -CaseId 20
.\handoffs\006-portapapeles-visual-chat\tools\Compare-Chat68FocusedReadOnly.ps1 -CaseId 21
.\handoffs\006-portapapeles-visual-chat\tools\Compare-Chat68FocusedReadOnly.ps1 -CaseId 22
.\handoffs\006-portapapeles-visual-chat\tools\Compare-Chat68FocusedReadOnly.ps1 -CaseId 65
```

Cada ejecución emite una línea JSON con `caseId`, alcance, `expectedCount`, `actualCount` y `exactMatch`. No emite ni guarda etiquetas, respuestas, IDs, correo, nombres, teléfonos, hash del contenido o credenciales. Usa `Get-Clipboard -Raw` solo en memoria, lee el canal `DB development` sin imprimirlo, resuelve la identidad QA ELFARO con un SELECT, y ejecuta únicamente `MARVIRTUAL.Chat_ExploreAccess`; la aserción de FARO_ADMIN está dentro del SP. No llama al endpoint mutante `/chat`, no hace Load/Reset/DML, no cambia permisos ni guarda filas esperadas. SQL y respuesta se descartan al terminar.

Mapeo de esperado: casos 18/65 → `APPLICATION_USER / RIGHT_TO_LEFT / HINEBA`; 20 → `APPLICATION_ROLE / LEFT_TO_RIGHT / HINEBA`; 21/22 → `APPLICATION_ROLE / LEFT_TO_RIGHT / TURNNO`. Los roles se cotejan por nombre de entidad y conteo; las descripciones que aparecen como sufijo visible se excluyen del token de comparación. Los usuarios se cotejan por etiqueta visible `UserName (Name)`.

## Verificación Development

- Parser PowerShell 5.1: `PARSE_OK` para el artefacto entregado.
- No ejecuté la consulta: el portapapeles disponible en este entorno no es evidencia de las respuestas de Angular DEV que Tester volverá a generar. No se atribuyen conteos ni `exactMatch` sin ese retest independiente.
- HMS del comparador: `PREPARED`; el cotejo de los cinco casos sigue pendiente de Tester.

## Limitación de cotejo

`exactMatch` compara el conjunto de etiquetas visibles con la proyección aprobada del SP; no certifica transporte HTTP, intención del clasificador, formato auxiliar/descripciones ni el número de llamadas Foundry. Tester conserva esos dictámenes por separado y registra solo los campos JSON descritos arriba.
