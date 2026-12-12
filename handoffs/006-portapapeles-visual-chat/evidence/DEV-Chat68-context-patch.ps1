$ErrorActionPreference = 'Stop'
$api = 'D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs'
$tests = 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\RagMarVirtualExplorerTests.cs'
$backup = Join-Path $PSScriptRoot 'DEV-Chat68-api-context-before-20261203'
New-Item -ItemType Directory -Path $backup -ErrorAction SilentlyContinue | Out-Null
if (-not (Test-Path (Join-Path $backup 'RagMarVirtualController.cs'))) { Copy-Item -LiteralPath $api -Destination (Join-Path $backup 'RagMarVirtualController.cs') }
if (-not (Test-Path (Join-Path $backup 'RagMarVirtualExplorerTests.cs'))) { Copy-Item -LiteralPath $tests -Destination (Join-Path $backup 'RagMarVirtualExplorerTests.cs') }

function Replace-Exact([string]$path, [string]$old, [string]$new, [string]$label) {
    $text = [IO.File]::ReadAllText($path)
    $count = ([regex]::Matches($text, [regex]::Escape($old))).Count
    if ($count -ne 1) { throw "Patch '$label' expected one match; found $count." }
    [IO.File]::WriteAllText($path, $text.Replace($old, $new), [Text.UTF8Encoding]::new($false))
}

$old = @'
        TryResolveVisibilityDiagnosisQuestion(question)
        ?? TryResolveUserAccessQuestion(question)
        ?? TryResolveNamedUserQuestion(question)
'@
$new = @'
        TryResolveVisibilityDiagnosisQuestion(question)
        ?? TryResolveUserAccessQuestion(question)
        ?? TryResolveDeviceOwnerQuestion(question)
        ?? TryResolveCurrentContextQuestion(question, context)
        ?? TryResolveUserApplicationsQuestion(question)
        ?? TryResolveUserDevicesQuestion(question)
        ?? TryResolveNamedUserQuestion(question)
'@
Replace-Exact $api $old $new 'insert contextual and device resolvers in pipeline'

$anchor = '    private static RagChatIntent? TryResolveNamedUserQuestion(string question)'
$methods = @'
    private static RagChatIntent? TryResolveCurrentContextQuestion(string question, RagChatContext? context)
    {
        if (context is null || context.ExpiresAtUtc <= DateTime.UtcNow) return null;
        var normalized = NormalizeText(question.Trim());
        if (Regex.IsMatch(normalized, @"^¿?\s*(?:que|cuales)\s+usuarios?\s+estan\s+habilitados\s+en\s+(?:esta|la)\s+aplicacion[?.!]*$", RegexOptions.CultureInvariant) &&
            context.RelationCode == "APPLICATION_USER" && context.DirectionCode == "RIGHT_TO_LEFT" && !string.IsNullOrWhiteSpace(context.ApplicationQuery))
            return new RagChatIntent("query", null, context.SubjectQuery, null)
            {
                RelationCode = "APPLICATION_USER", DirectionCode = "RIGHT_TO_LEFT",
                ApplicationQuery = context.ApplicationQuery, ListEntityOnly = true
            };

        if (Regex.IsMatch(normalized, @"^¿?\s*en\s+que\s+aplicaciones\s+esta\s+habilitado\s+este\s+usuario[?.!]*$", RegexOptions.CultureInvariant) &&
            context.RelationCode == "APPLICATION_USER" && context.DirectionCode == "RIGHT_TO_LEFT" && !string.IsNullOrWhiteSpace(context.SubjectQuery))
            return new RagChatIntent("query", null, context.SubjectQuery, null)
            {
                RelationCode = "APPLICATION_USER", DirectionCode = "RIGHT_TO_LEFT", ListEntityOnly = true
            };

        if (Regex.IsMatch(normalized, @"^¿?\s*(?:que|cuales)\s+dispositivos\s+tiene\s+registrados\s+este\s+usuario[?.!]*$", RegexOptions.CultureInvariant) &&
            context.RelationCode == "USER_DEVICE" && context.DirectionCode == "RIGHT_TO_LEFT" && !string.IsNullOrWhiteSpace(context.SubjectQuery))
            return new RagChatIntent("query", null, context.SubjectQuery, null)
            {
                RelationCode = "USER_DEVICE", DirectionCode = "RIGHT_TO_LEFT", ListEntityOnly = true
            };

        return null;
    }

    private static RagChatIntent? TryResolveUserApplicationsQuestion(string question)
    {
        var normalized = NormalizeText(question.Trim());
        var match = Regex.Match(normalized,
            @"^¿?\s*(?:que|cuales)\s+aplicaciones\s+(?:tiene\s+acceso|tiene)\s+(?:(?:el\s+)?(?:usuario|cuenta)\s+)?(?<user>.+?)[?.!]*$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        if (!match.Success) return null;
        var user = match.Groups["user"].Value.Trim().TrimEnd('.', '?', '!');
        if (user.Length is 0 or > 100 || user.Contains("este usuario", StringComparison.Ordinal)) return null;
        return new RagChatIntent("query", null, user, null)
        {
            RelationCode = "APPLICATION_USER", DirectionCode = "RIGHT_TO_LEFT"
        };
    }

    private static RagChatIntent? TryResolveUserDevicesQuestion(string question)
    {
        var normalized = NormalizeText(question.Trim());
        var match = Regex.Match(normalized,
            @"^¿?\s*(?:que|cuales)\s+dispositivos\s+tiene\s+registrados\s+(?:(?:el\s+)?(?:usuario|cuenta)\s+)?(?<user>.+?)[?.!]*$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        if (!match.Success) return null;
        var user = match.Groups["user"].Value.Trim().TrimEnd('.', '?', '!');
        if (user.Length is 0 or > 100 || user.Contains("este usuario", StringComparison.Ordinal)) return null;
        return new RagChatIntent("query", null, user, null)
        {
            RelationCode = "USER_DEVICE", DirectionCode = "RIGHT_TO_LEFT"
        };
    }

    private static RagChatIntent? TryResolveDeviceOwnerQuestion(string question)
    {
        var normalized = NormalizeText(question.Trim());
        var match = Regex.Match(normalized,
            @"^¿?\s*a\s+que\s+usuario\s+(?:corresponde|pertenece)\s+(?:(?:el\s+)?(?:registro\s+de\s+)?dispositivo\s+)?(?<device>.+?)[?.!]*$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        if (!match.Success) return null;
        var device = match.Groups["device"].Value.Trim().TrimEnd('.', '?', '!');
        if (device.Length is 0 or > 100) return null;
        return new RagChatIntent("query", null, device, null)
        {
            RelationCode = "USER_DEVICE", DirectionCode = "LEFT_TO_RIGHT"
        };
    }

'@
Replace-Exact $api $anchor ($methods + "`r`n" + $anchor) 'add context and explicit device resolvers'

$anchor = '        var byEmail = Resolve("Dime los roles de qa.chat68.vlady@example.test.");'
$extra = @'
        var appContext = new RagChatContext("APPLICATION_USER", "RIGHT_TO_LEFT", null, null, "SPEC006CHAT68QA_APP_A", true, DateTime.UtcNow.AddMinutes(2));
        var currentAppUsers = (RagChatIntent?)resolver.Invoke(null, ["¿Qué usuarios están habilitados en esta aplicación?", appContext]);
        if (currentAppUsers is not { RelationCode: "APPLICATION_USER", DirectionCode: "RIGHT_TO_LEFT", ApplicationQuery: "SPEC006CHAT68QA_APP_A", ListEntityOnly: true })
            throw new Exception("Current-application follow-up dropped its application scope.");
        var userContext = new RagChatContext("APPLICATION_USER", "RIGHT_TO_LEFT", "qa.chat68.vlady@example.test", null, null, false, DateTime.UtcNow.AddMinutes(2));
        var currentUserApps = (RagChatIntent?)resolver.Invoke(null, ["¿En qué aplicaciones está habilitado este usuario?", userContext]);
        if (currentUserApps is not { RelationCode: "APPLICATION_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "qa.chat68.vlady@example.test", ApplicationQuery: null, ListEntityOnly: true })
            throw new Exception("Current-user application follow-up dropped its user scope.");
        var deviceContext = new RagChatContext("USER_DEVICE", "RIGHT_TO_LEFT", "qa.chat68.vlady@example.test", null, null, false, DateTime.UtcNow.AddMinutes(2));
        var currentUserDevices = (RagChatIntent?)resolver.Invoke(null, ["¿Qué dispositivos tiene registrados este usuario?", deviceContext]);
        if (currentUserDevices is not { RelationCode: "USER_DEVICE", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "qa.chat68.vlady@example.test", ListEntityOnly: true })
            throw new Exception("Current-user device follow-up dropped its user scope.");
        var companyContext = new RagChatContext("COMPANY_APPLICATION", "LEFT_TO_RIGHT", null, null, null, true, DateTime.UtcNow.AddMinutes(2));
        var selectedCompany = (RagChatIntent?)resolver.Invoke(null, ["HINEBA", companyContext]);
        if (selectedCompany is not { RelationCode: "COMPANY_APPLICATION", DirectionCode: "LEFT_TO_RIGHT", CompanyQuery: "HINEBA" })
            throw new Exception("Company selection did not refine the preceding company catalog.");
        var deviceOwner = Resolve("¿A qué usuario corresponde el dispositivo SPEC006CHAT68QA_DEVICE01?");
        if (deviceOwner is not { RelationCode: "USER_DEVICE", DirectionCode: "LEFT_TO_RIGHT", SubjectQuery: "spec006chat68qa_device01" })
            throw new Exception("Explicit synthetic device reference did not resolve its owner relation.");
'@
Replace-Exact $tests $anchor ($extra + "`r`n" + $anchor) 'add contextual regression assertions'

Write-Output 'PATCH_CHAT68_CONTEXT_APPLIED'
