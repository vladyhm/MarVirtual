# T043 attempt-02 — resultado

Fecha: 2026-12-12 · America/Mexico_City

La primera invocación del helper de este intento no encontró los imports porque el archivo estaba un nivel más anidado. Se corrigieron las rutas relativas y se comprobó `node --check`; esa invocación fallida no ejecutó preflight, login ni operación de negocio.

La corrida válida obtuvo preflight SQL PASS y sesión A-CHAT autenticada/autorizada en `/administracion-accesos`. El selector devolvió exactamente una Aplicación RUTTO WEB (RUTTO). Sin hacer clic en la opción, se observó una petición Capture `APPLICATION`; el helper retuvo `body.value` solo en memoria y, después de resolver el resultado del selector, comparó el valor con el `applicationId`: coincidencia. La respuesta fue HTTP 200, PENDING/CODE, con `targetApplicationId` coincidente. Cancel fue HTTP 200/CANCELLED; postcheck exacto PASS: 1 operación CANCELLED, ResultScreenId nulo, cero Screen, RoleScreens, conversación y mensajes propios. No hubo `/chat`, Confirm ni Guardar.

Resultado `PASS_FOCAL_AUTO_CAPTURE`. Helper SHA-256 `04734603B8A0004D762C01928490E9D0857EC060403D410B75BEC09E9961F831`; result.json SHA-256 `6DAA792E0C6416275716A3F4B3710509437F60B04FF50041AE2FC270D4F7EBB5`.
