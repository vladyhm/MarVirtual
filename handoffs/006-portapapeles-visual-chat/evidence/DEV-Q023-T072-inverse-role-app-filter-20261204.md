# SPEC006 Q023 T072 — filtro explícito de aplicación para relaciones inversas de rol

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable técnico:** Development. **Estado:** corrección local aprobada por regresión; integración API DEV bloqueada hasta limpiar un temporal de paquete rechazado y desplegar la candidata limpia.

## Diagnóstico reproducido

Contra la API DEV r5, estas consultas sintéticas devolvían `intent=clarify` aunque el catálogo SQL ya aplicaba ambas condiciones:

- `Dime la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A`
- `Dime las compañías de la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A`

El aclarador citaba “¿En cuál aplicación…?” y mostraba como coincidencia el rol sintético. El dato de ámbito en `Detail` podía llegar mal decodificado (`AplicaciÃ³n`), por lo que `ExtractApplicationFromDetail` no podía validarlo y la comprobación secundaria rechazaba la fila que el SP había filtrado por `@a`.

## Corrección y regresión

En `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs`, la comparación secundaria de `Detail` ahora deja de vetar la fila solamente para las dos relaciones cuyo origen es ROLE (`APPLICATION_ROLE` y `COMPANY_ROLE`) cuando el ámbito no es legible. El SP conserva la aplicación explícita como filtro obligatorio; relaciones como `SCREEN_ROLE` siguen rechazando un Detail legible de otra aplicación.

`Spec006Q023RelationTests.InverseRoleAppFilter` comprueba parseo/dirección/filtros de ambas preguntas y valida filas RTL con `Detail` mojibake. Evidencia de ejecución: `DEV-Q023-T072-unit-after-fix2-20261204.txt`; regresiones Q022 y Q023 PASS, incluida la protección de pantalla/app cruzadas. El ejecutable global también informa varios fallos de pruebas antiguas que resuelven rutas absolutas fuera de `D:\Proyectos\API_dev`; no son casos Q022/Q023 ni se alteraron.

## Empaquetado y límite operativo

`fix01` falló build por usar un staging Q022 desactualizado con contratos API no sincronizados; no se envió. `fix02` incluyó el snapshot completo y fue transmitido por `Preparar`, pero el validador remoto rechazó rutas no permitidas antes de extraer el archivo o iniciar build. SHA-256 transmitido: `DF27B4435DB65D39B35043FE2E1F1C9DBE7F2C089574B81BB30651A49321670A`. El rechazo ocurrió por archivos bajo `Properties` excluidos de la lista de rutas de DEV. El wrapper sólo quita el lock en error, por lo que el archivo recibido puede permanecer como `~/.mantarraya-dev-releases/carga.*/source.tar.gz`.

No se reenvía otro paquete hasta retirar únicamente ese temporal. La llave SSH restringida no permite borrar archivos en Mac mediante comandos fuera de la lista allowlist.

**Comando exacto para el operador Mac** (verifica SHA y borra sólo el directorio `carga.*` que contiene ese paquete; no imprime contenido ni secretos):

```sh
store="$HOME/.mantarraya-dev-releases"
expected="DF27B4435DB65D39B35043FE2E1F1C9DBE7F2C089574B81BB30651A49321670A"
removed=0
for file in "$store"/carga.*/source.tar.gz; do
  [ -f "$file" ] || continue
  actual="$(/usr/bin/shasum -a 256 "$file" | /usr/bin/awk '{print $1}')"
  if [ "$actual" = "$expected" ]; then
    dir="${file%/source.tar.gz}"
    case "$dir" in
      "$store"/carga.*) /bin/rm -r "$dir"; echo "T072_REJECTED_UPLOAD_REMOVED"; removed=1; break ;;
    esac
  fi
done
[ "$removed" -eq 1 ] || echo "T072_REJECTED_UPLOAD_NOT_FOUND"
```

Después de `T072_REJECTED_UPLOAD_REMOVED`, Development podrá preparar `SPEC006-Q023-T072-20261204-fix03.tar.gz` (SHA-256 `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D`), cotejar la misma huella y enviarlo a DEV. El nuevo staging excluye `Properties`, `*.user`, `.http`, scripts/configuración local, secretos, y contiene 143 rutas; el control local no halló rutas prohibidas. No fue enviado aún.

## Gates pendientes

- Desplegar `fix03` en Mantarraya DEV; validar Swagger y misma huella / imagen activa.
- Repetir Q06 y Q16 en Angular/API; después ejecutar el matrix API de 30 casos, 19 direcciones + 11 explicaciones; demostrar HTTP 200, respuesta esperada y Foundry=0.
- Sólo con T072 PASS asignar T073 al Tester para QA independiente en Angular con 60 frases; después Coordinator evalúa gates de SPEC006. No declarar `READY_FOR_QA`, `QA_PASSED` ni cierre antes de esos dictámenes.