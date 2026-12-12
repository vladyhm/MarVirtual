$ErrorActionPreference = 'Stop'
$path = 'D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualCompanyRegistration.cs'
$text = [System.IO.File]::ReadAllText($path)
$oldCatch = @'
        catch (SqlException ex) when (action == "CONFIRM" && (ex.Number is 51703 or 1205 or 1222))
        {
            return StatusCode(503, new RagChatApiError("OPERATION_UNKNOWN", "No se conoce el resultado del guardado. Consulta el estado antes de reintentar."));
        }
        catch (SqlException ex) { return MapCompanyRegistrationSqlError(ex); }
    }

    private IActionResult MapCompanyRegistrationSqlError(SqlException ex) => ex.Number switch
'@
$newCatch = @'
        catch (SqlException ex) when (action == "CONFIRM" && (ex.Number is 51703 or 1205 or 1222))
        {
            return StatusCode(503, new RagChatApiError("OPERATION_UNKNOWN", "No se conoce el resultado del guardado. Consulta el estado antes de reintentar."));
        }
        catch (SqlException ex) { return MapCompanyRegistrationSqlError(ex, action); }
    }

    private IActionResult MapCompanyRegistrationSqlError(SqlException ex, string? action = null) => ex.Number switch
'@
$oldRule = '        51704 => NotFound(new RagChatApiError("OPERATION_NOT_FOUND", "No se encontró la propuesta solicitada.")),'
$newRule = @'
        51704 when action == "STATUS" => NotFound(new RagChatApiError("FLOW_NOT_FOUND", "No se encontró el flujo solicitado.")),
        51704 => NotFound(new RagChatApiError("OPERATION_NOT_FOUND", "No se encontró la propuesta solicitada.")),
'@
if (($text.Split($oldCatch).Count -ne 2) -or ($text.Split($oldRule).Count -ne 2)) { throw 'API_PATCH_GUARD_FAILED' }
$text = $text.Replace($oldCatch, $newCatch).Replace($oldRule, $newRule)
[System.IO.File]::WriteAllText($path, $text, [System.Text.UTF8Encoding]::new($false))
Write-Output 'API_SOURCE_PATCH=PASS FILE=RagMarVirtualCompanyRegistration.cs CHANGE=STATUS_51704_FLOW_NOT_FOUND'
