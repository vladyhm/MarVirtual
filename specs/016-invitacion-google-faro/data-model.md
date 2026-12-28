# Modelo de datos — SPEC016 Invitación Google automática para acceso Faro

**Estado:** lógico y provisional, basado en documentos existentes SPEC003; requiere preflight SQL autenticado antes de afirmaciones o cambios.

| Entidad | Uso en este flujo | Datos/relación esperados | Límite |
|---|---|---|---|
| `security.Users` | Resolver cuenta interna por correo Google verificado y validar elegibilidad | Id, Email y flags ya presentes | No crear ni cambiar perfil/contraseña/CompanyId. Semántica y collation por T001. |
| `security.Applications` | Resolver destino Faro | ApplicationId existente cuyo code es `ELFARO` | No cambiar catálogo ni aplicación. |
| `security.ApplicationUsers` | Verificar autorización antes de emitir | ApplicationId ELFARO, UserId, IsActive | No insertar/reparar/reactivar membership; ausente/inactiva → sin acceso. |
| `security.UserExternalIdentities` | Reconocer `sub` Google ya vinculado o crear vínculo tras presentar clave | Provider + ProviderSubject único, UserId | Enviar email no crea ni modifica vínculo; se conserva el flujo de consumo. Confirmar equivalente actual. |
| Invitación Google existente | Emitir/reutilizar clave | UserId+ApplicationId, hash, expiración, consumo/estado de un uso | No guardar código en claro. No tabla nueva por inferencia; confirmar el objeto actual. |
| Challenge Google | Prevenir replay y asociar callback | Challenge/nonce un uso, ligado a ELFARO | Reusar el mecanismo existente; no inventar columna o TTL. |
| Cola/servicio correo | Entregar clave al email interno | Mensaje/salida a destinatario registrado | No registrar código en logs/reportes; confirmar ACK/atomicidad/recuperación. |

## Reglas

- Resolver identidad por `sub` de proveedor para reconocer vínculos existentes; usar email de Google solo cuando `email_verified=true` para resolver un destinatario interno candidato y comprobar que tiene membership activa `ELFARO`.
- Una coincidencia de email no se convierte en identidad externa ni sesión. El código de invitación y el callback Google actual deben completar la vinculación atómicamente conforme a SPEC003.
- No acceder a `REFA.Companies`, no consultar ni mostrar compañía y no conceder membership, rol o pantalla.
- Solicitudes/respuestas usan el cuerpo permitido del callback existente; no enviar token, email, clave, nonce ni IDs por URL/path/query.
- Campos de cuenta/identidad/código nunca se copian a logs, transcripts, telemetría ni evidencia.
- Si la API requiere nuevo almacenamiento, índices, tabla o procedimiento para asegurar entrega idempotente y ausencia de invitación huérfana, no implementarlo sin decisión explícita de alcance del PO.
