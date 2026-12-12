$ErrorActionPreference = 'Stop'
$api = 'D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs'
$tests = 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\RagMarVirtualExplorerTests.cs'
$backup = Join-Path $PSScriptRoot 'DEV-Chat68-api-source-before-20261203'
New-Item -ItemType Directory -Path $backup -ErrorAction SilentlyContinue | Out-Null
if (-not (Test-Path (Join-Path $backup 'RagMarVirtualController.cs'))) { Copy-Item -LiteralPath $api -Destination (Join-Path $backup 'RagMarVirtualController.cs') }
if (-not (Test-Path (Join-Path $backup 'RagMarVirtualExplorerTests.cs'))) { Copy-Item -LiteralPath $tests -Destination (Join-Path $backup 'RagMarVirtualExplorerTests.cs') }

function Replace-Exact([string]$path, [string]$old, [string]$new, [string]$label) {
    $text = [IO.File]::ReadAllText($path)
    $count = ([regex]::Matches($text, [regex]::Escape($old))).Count
    if ($count -ne 1) { throw "Patch '$label' expected one match; found $count. No further edits applied." }
    [IO.File]::WriteAllText($path, $text.Replace($old, $new), [Text.UTF8Encoding]::new($false))
}

$old = @'
            var intent =
                TryResolveNamedUserQuestion(question)
                ?? TryResolveApplicationUserListingQuestion(question)
                ?? TryResolveUsersForRoleQuestion(question)
                ?? TryResolveUserRoleListingQuestion(question)
                ?? TryResolveUserContactQuestion(question)
                ?? TryResolveRoleUserQuestion(question)
                ?? TryResolveRoleDescriptionQuestion(question)
                ?? TryResolveRoleCatalogQuestion(question)
                ?? TryResolveScreenRolesQuestion(question)
                ?? TryResolveCompanyApplicationsQuestion(question)
                ?? TryResolveApplicationScreensQuestion(question)
                ?? TryFollowUp(question, context)
                ?? TryResolveUnscopedAll(question, context)
                ?? TryResolveEntityCatalogListingQuestion(question);
'@
$new = @'
            var intent = ResolveDeterministicIntent(question, context);
'@
Replace-Exact $api $old $new 'use deterministic resolver pipeline'

$anchor = '    private async Task<IActionResult> SaveAnswer(Guid user, Guid app, Guid? id, string question, string answer,'
$methods = @'
    private static RagChatIntent? ResolveDeterministicIntent(string question, RagChatContext? context) =>
        TryResolveVisibilityDiagnosisQuestion(question)
        ?? TryResolveUserAccessQuestion(question)
        ?? TryResolveNamedUserQuestion(question)
        ?? TryResolveApplicationUserListingQuestion(question)
        ?? TryResolveUsersForRoleQuestion(question)
        ?? TryResolveRoleUserQuestion(question)
        ?? TryResolveRoleScreensQuestion(question)
        ?? TryResolveRoleDescriptionQuestion(question)
        ?? TryResolveRoleCatalogQuestion(question)
        ?? TryResolveScreenRolesQuestion(question)
        ?? TryResolveUserRoleListingQuestion(question)
        ?? TryResolveUserContactQuestion(question)
        ?? TryResolveCompanyApplicationsQuestion(question)
        ?? TryResolveApplicationScreensQuestion(question)
        ?? TryFollowUp(question, context)
        ?? TryResolveUnscopedAll(question, context)
        ?? TryResolveEntityCatalogListingQuestion(question);

'@
Replace-Exact $api $anchor ($methods + "`r`n" + $anchor) 'insert ordered resolver pipeline'

$anchor = '    private static RagChatIntent? TryResolveNamedUserQuestion(string question)'
$methods = @'
    private static RagChatIntent? TryResolveVisibilityDiagnosisQuestion(string question)
    {
        var normalized = NormalizeText(question);
        if (!Regex.IsMatch(normalized, @"\bpor que\b.*\bno (?:puede\s+)?ver\b", RegexOptions.CultureInvariant)) return null;
        return new RagChatIntent("out_of_scope", null, null, null);
    }

    private static RagChatIntent? TryResolveUserAccessQuestion(string question)
    {
        var normalized = NormalizeText(question.Trim());
        var match = Regex.Match(normalized,
            @"^¿?\s*(?:que|cuales)\s+accesos?\s+tiene\s+(?:el\s+)?(?:usuario|cuenta)\s+(?<user>.+?)(?:\s+en\s+(?:(?:la\s+)?(?:aplicacion|app)\s+)?(?<application>[\p{L}\p{N}][\p{L}\p{N}\s_-]*?))?[?.!]*$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        if (!match.Success) return null;
        var user = match.Groups["user"].Value.Trim().TrimEnd('.', '?', '!');
        var application = match.Groups["application"].Success
            ? CanonicalizeApplicationQuery(match.Groups["application"].Value.Trim().TrimEnd('.', '?', '!'))
            : null;
        if (user.Length is 0 or > 100 || application?.Length > 100) return null;
        return new RagChatIntent("query", null, user, null)
        {
            RelationCode = "APPLICATION_USER", DirectionCode = "RIGHT_TO_LEFT",
            ApplicationQuery = application?.ToUpperInvariant(), ListEntityOnly = false
        };
    }

'@
Replace-Exact $api $anchor ($methods + "`r`n" + $anchor) 'add safe diagnosis and scoped user access'

$old = '        if (!Regex.IsMatch(normalized, @"^¿?\s*(?:(?:el|la)\s+)?(?:usuario|cuenta)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)) return null;'
$new = '        if (!Regex.IsMatch(normalized, @"^¿?\s*(?:(?:el|la|del|de la)\s+)?(?:usuario|cuenta)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)) return null;'
Replace-Exact $api $old $new 'accept del usuario role query'

$old = @'
    private static RagChatIntent? TryResolveRoleCatalogQuestion(string question)
    {
        var normalized = NormalizeText(question.Trim());
        var match = Regex.Match(normalized,
            @"^¿?\s*(?:(?:dime|dame|muestra|muestrame|lista|listame|trae|traeme)\s+)?(?:los\s+)?roles?(?:\s+(?:disponibles|registrados|existentes)\s+(?:para|en)|\s+de)\s+(?:(?:la\s+)?(?:aplicacion|app)\s+)?(?<application>.+?)[?.!]*$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        if (!match.Success)
        {
            match = Regex.Match(normalized,
                @"^¿?\s*(?:que\s+)?roles?\s+tiene\s+(?:(?:la\s+)?(?:aplicacion|app)\s+)?(?<application>[\p{L}\p{N}][\p{L}\p{N}_-]*)[?.!]*$",
                RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        }
        if (!match.Success) return null;

        var application = match.Groups["application"].Value.Trim().TrimEnd('.', '?', '!');
        if (application.Length is 0 or > 100) return null;

        return new RagChatIntent("query", null, null, null)
        {
            RelationCode = "ROLE_DESCRIPTION",
            DirectionCode = "LEFT_TO_RIGHT",
            ApplicationQuery = CanonicalizeApplicationQuery(application)
        };
    }
'@
$new = $old.Replace('        if (application.Length is 0 or > 100) return null;', '        var explicitApplication = Regex.IsMatch(normalized, @"\b(?:aplicacion|app)\s+", RegexOptions.CultureInvariant);' + "`r`n" + '        if (application.Length is 0 or > 100 || (!explicitApplication && !IsKnownApplicationCode(application))) return null;')
Replace-Exact $api $old $new 'prevent user/screen labels from becoming app catalog'

$old = '    private static RagChatIntent? TryResolveScreenRolesQuestion(string question)' 
$new = @'
    private static RagChatIntent? TryResolveRoleScreensQuestion(string question)
    {
        var normalized = NormalizeText(question.Trim());
        var match = Regex.Match(normalized,
            @"^¿?\s*a\s+que\s+pantallas\s+tiene\s+acceso\s+(?:el\s+)?rol\s+(?<role>.+?)(?:\s+en\s+(?:(?:la\s+)?(?:aplicacion|app)\s+)?(?<application>[\p{L}\p{N}][\p{L}\p{N}_-]*))?[?.!]*$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        if (!match.Success) return null;

        var role = match.Groups["role"].Value.Trim().TrimEnd('.', '?', '!');
        string? application = match.Groups["application"].Success
            ? CanonicalizeApplicationQuery(match.Groups["application"].Value).ToUpperInvariant()
            : null;
        var description = Regex.Match(role, @"^(?<name>.+?)\s*[·-]\s*descripcion:\s*(?<detail>.+)$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        if (description.Success)
        {
            role = description.Groups["name"].Value.Trim();
            foreach (var known in new[] { "ELFARO", "HINEBAAPP", "HINEBA", "REVANNCHA", "TPREFACCIONES", "TURNNO" })
                if (Regex.IsMatch(description.Groups["detail"].Value, $@"\b{Regex.Escape(known.ToLowerInvariant())}\b", RegexOptions.CultureInvariant))
                { application = known; break; }
        }
        var suffix = Regex.Match(role, @"-(?<app>ELFARO|HINEBAAPP|HINEBA|REVANNCHA|TPREFACCIONES|TURNNO)$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        if (suffix.Success)
        {
            application ??= suffix.Groups["app"].Value.ToUpperInvariant();
            role = role[..suffix.Index].Trim();
        }
        if (role.Length is 0 or > 100) return null;
        return new RagChatIntent("query", null, role, null)
        {
            RelationCode = "SCREEN_ROLE", DirectionCode = "LEFT_TO_RIGHT", ApplicationQuery = application
        };
    }

    private static RagChatIntent? TryResolveScreenRolesQuestion(string question)
'@
Replace-Exact $api $old $new 'add role-to-screens resolver'

$old = @'
        if (!match.Success) return null;

        var screen = match.Groups["screen"].Value.Trim().TrimEnd('.', '?', '!');
        var application = match.Groups["application"].Success
'@
$new = @'
        if (!match.Success)
        {
            match = Regex.Match(normalized,
                @"^¿?\s*(?:que|cuales)\s+roles?\s+tiene\s+(?:la\s+)?pantalla\s+(?<screen>.+?)[?.!]*$",
                RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        }
        if (!match.Success) return null;

        var screen = match.Groups["screen"].Value.Trim().TrimEnd('.', '?', '!');
        if (screen.Contains('@') || Regex.IsMatch(screen, @"^(?:(?:el|del)\s+)?(?:usuario|cuenta)\b", RegexOptions.CultureInvariant)) return null;
        var application = match.Groups["application"].Success
'@
Replace-Exact $api $old $new 'resolve roles for pantalla and protect email subjects'

$old = '        if (!match.Success) return null;`r`n`r`n        var subject = match.Groups["subject"].Value.Trim().TrimEnd(''.'', ''?'', ''!'');'
$new = '        if (!match.Success) return null;`r`n`r`n        var subject = match.Groups["subject"].Value.Trim().TrimEnd(''.'', ''?'', ''!'');'
# No additional change is required for this block; the resolver-order guard above handles email subjects.

$old = '        ("SPEC006 role searches preserve screen/application scope", RoleQueriesResolveDeterministically),'
$new = $old + "`r`n        (" + '"SPEC006 full chat resolver preserves role/app/screen intents and safe diagnostic handling", FullChat68PhrasesResolveDeterministically),'
Replace-Exact $tests $old $new 'register full chat resolver test'

$anchor = '    private static void ApplicationUserAndRoleListingsResolveDeterministically()'
$method = @'
    private static void FullChat68PhrasesResolveDeterministically()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var resolver = typeof(RagMarVirtualController).GetMethod("ResolveDeterministicIntent", flags)
            ?? throw new Exception("Full deterministic chat resolver was not found.");
        RagChatIntent? Resolve(string question) => (RagChatIntent?)resolver.Invoke(null, [question, null]);

        var catalog = Resolve("Los roles de la aplicación TURNNO.");
        if (catalog is not { RelationCode: "ROLE_DESCRIPTION", DirectionCode: "LEFT_TO_RIGHT", ApplicationQuery: "turnno" })
            throw new Exception("Application role catalog query was captured as a user-role lookup.");
        var screen = Resolve("Los roles de SPEC006CHAT68QA_SCREEN.");
        if (screen is not { RelationCode: "SCREEN_ROLE", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "spec006chat68qa_screen" })
            throw new Exception("Generic roles-for-screen query was captured by another resolver.");
        var screenPrefixed = Resolve("¿Qué roles tiene la pantalla SPEC006CHAT68QA_SCREEN?");
        if (screenPrefixed is not { RelationCode: "SCREEN_ROLE", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "spec006chat68qa_screen" })
            throw new Exception("Roles for an explicit screen did not resolve to SCREEN_ROLE.");
        var user = Resolve("Del usuario qa.chat68.vlady@example.test, ¿qué roles tiene en la aplicación EL FARO?");
        if (user is not { RelationCode: "ROLE_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "qa.chat68.vlady@example.test", ApplicationQuery: "ELFARO" })
            throw new Exception("The del-usuario phrasing failed to preserve the exact account and application.");
        var roleScreens = Resolve("¿A qué pantallas tiene acceso el rol SPEC006CHAT68QA_ADMIN · Descripción: SPEC006CHAT68QA synthetic admin TURNNO?");
        if (roleScreens is not { RelationCode: "SCREEN_ROLE", DirectionCode: "LEFT_TO_RIGHT", SubjectQuery: "spec006chat68qa_admin", ApplicationQuery: "TURNNO" })
            throw new Exception("Role-to-screen lookup failed to retain the role and application from its displayed label.");
        var userAccess = Resolve("¿Qué accesos tiene el usuario Vlady QA SPEC006CHAT68QA en HINEBA?");
        if (userAccess is not { RelationCode: "APPLICATION_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "vlady qa spec006chat68qa", ApplicationQuery: "HINEBA" })
            throw new Exception("User access lookup dropped the explicit HINEBA filter.");
        if (Resolve("¿Por qué Vlady QA SPEC006CHAT68QA no ve Inventario?") is not { Intent: "out_of_scope" })
            throw new Exception("Visibility diagnosis must not invent a cause from access data.");
        var byEmail = Resolve("Dime los roles de qa.chat68.vlady@example.test.");
        if (byEmail is not { RelationCode: "ROLE_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "qa.chat68.vlady@example.test" })
            throw new Exception("Roles-by-email regression: email query was mistaken for a screen query.");
    }

'@
Replace-Exact $tests $anchor ($method + "`r`n" + $anchor) 'add full pipeline regression cases'

Write-Output 'PATCH_CHAT68_RESOLVERS_APPLIED'
