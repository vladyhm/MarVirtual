# Destino manual TEST indicado por el PO

Fecha: 2026-12-16, America/Mexico_City (-06:00).

El PO indica que publicará manualmente en `https://mantarraya-auth-api-test-h0h3aqepcjfpg5gv.canadacentral-01.azurewebsites.net`. Se comprobó que el perfil `../API_dev/Mantarraya.Auth.Api/Properties/PublishProfiles/mantarraya-auth-api-test - Web Deploy.pubxml` coincide exactamente y selecciona Release. El recurso `mantarraya-auth-api-test` en `rg-mantarraya` está Running, Windows App Service.

Lectura Azure de presencia de App Settings: JWT Key/Issuer/Audience/RefreshTokenDays, Auth:ApplicationId, ConnectionStrings:DefaultConnection y Speech key/region presentes. Sql:ConnectionString ausente; aplica fallback DefaultConnection. AzureBlob:ConnectionString ausente en TEST y vacío en archivo candidato: pendiente para validar fotografías. Presencia no equivale a validez o conectividad.

**Hallazgo: TEST y el host usado por HINEBA apuntan al mismo servidor y base mediante DefaultConnection.** La comparación se realizó en memoria sin imprimir ni almacenar valores de conexión, sin autenticar SQL y sin escrituras. Por tanto TEST no es aislamiento de datos: publicar en él no reemplaza los binarios de HINEBA, pero las operaciones que escriban en SQL podrían afectar datos compartidos. No se asignó una base alternativa ni se cambiaron permisos/configuración.

Las recomendaciones anteriores sobre perfil mantarraya-api-dev describían el destino HINEBA original. Para la próxima publicación manual indicada por el PO corresponde el perfil de TEST. La protección Bearer/policy de MarVirtual permanece en la candidata. No se publicó ni se cambió Azure, SQL o código. Administrador Faro/permisos API siguen pendientes.
