using System.Reflection;
using System.Data;
using Dapper;
using Mantarraya.Auth.Api.Controllers.Rag;
using Mantarraya.Auth.Api.Models.RagMarVirtual;
using Mantarraya.Auth.Api.Services;

internal static class Spec006Q023RelationTests
{
    public static IEnumerable<(string Name, Action Test)> All =>
    [
        ("SPEC006 Q023 unified relations preserve direction, entity types and filters", SupportedRelations),
        ("SPEC006 Q023 common request forms preserve the same operation across relationships", UnifiedVerbs),
        ("SPEC006 Q023 company transit relations and explicit enabled-user alternative", CompanyTransits),
        ("SPEC006 Q023 asks for required application and rejects unsupported relationships locally", LimitsAndClarifications),
        ("SPEC006 Q023 groups enabled users by application with selectable typed references", CompanyUsersPresentation),
        ("SPEC006 Q023 Dapper maps the exact Chat_ExploreAccess result shape", ExplorerRowDapperMapping),
        ("SPEC006 Q023 inverse role relations preserve explicit app filter when SQL detail text is not decodable", InverseRoleAppFilter),
        ("SPEC006 Q023 unscoped screens-by-role requests ask for the missing application", UnscopedRoleScreenApplication),
        ("SPEC006 Chat68 failed queries preserve context, app filters and selectable homonyms", Chat68FailedQueryRegressions),
        ("SPEC006 Chat68 SQL explorer accepts role descriptions, contacts and unscoped role-user/app-user listings", Chat68SqlExplorerContracts),
        ("SPEC006 Q023 relation rows emit typed ephemeral selectable references from structured fields", RelationalSelectableReference)
    ];

    private static void Chat68SqlExplorerContracts()
    {
        var current = new System.IO.DirectoryInfo(AppContext.BaseDirectory);
        string? sql = null;
        while (current is not null)
        {
            var candidate = System.IO.Path.Combine(current.FullName, "DataBase", "RAG-MarVirtual", "011_Q023_Chat68QueryContracts.sql");
            if (System.IO.File.Exists(candidate)) { sql = System.IO.File.ReadAllText(candidate); break; }
            current = current.Parent;
        }
        if (sql is null) throw new Exception("Q023 Chat68 SQL contract migration is not present.");

        foreach (var relation in new[] { "ROLE_DESCRIPTION", "USER_EMAIL", "USER_PHONE" })
            if (!sql.Contains("'" + relation + "'", StringComparison.Ordinal))
                throw new Exception("SQL explorer does not allow relation " + relation + ".");

        if (!sql.Contains("OR (@RelationCode='ROLE_USER' AND @q IS NULL)", StringComparison.Ordinal) ||
            sql.Contains("@RelationCode='ROLE_USER' AND (@q IS NULL OR @a IS NULL)", StringComparison.Ordinal))
            throw new Exception("ROLE_USER must require a subject but allow results across applications.");

        if (!sql.Contains("@RelationCode='APPLICATION_USER' AND @DirectionCode='RIGHT_TO_LEFT' AND @q IS NULL AND @a IS NULL", StringComparison.Ordinal))
            throw new Exception("Application-user listing must allow an explicit application without a subject filter.");

        foreach (var relation in new[] { "ROLE_DESCRIPTION", "USER_EMAIL", "USER_PHONE" })
            if (!sql.Contains("IF @RelationCode='" + relation + "'", StringComparison.Ordinal))
                throw new Exception("SQL explorer does not project results for " + relation + ".");

        if (!sql.Contains("@RelationCode IN ('USER_EMAIL','USER_PHONE') AND @q IS NULL", StringComparison.Ordinal) ||
            !sql.Contains("'USER_EMAIL','USER_PHONE') AND @DirectionCode<>'LEFT_TO_RIGHT'", StringComparison.Ordinal))
            throw new Exception("Contact lookups must remain subject-filtered and left-to-right only.");
    }

    private static void UnscopedRoleScreenApplication()
    {
        var intent = RagChatCatalogLanguage.ParseRelation(
            "Dime las pantallas del rol SPEC006CHAT68QA_ADMIN");
        if (intent is not
            {
                RelationCode: "SCREEN_ROLE",
                DirectionCode: "RIGHT_TO_LEFT",
                NeedsClarification: false,
                ApplicationQuery: null
            })
            throw new Exception("The relation parser should preserve an unscoped, potentially unambiguous role-screen query.");

        var rows = (IReadOnlyList<RagExplorerRow>)
        [
            new("SPEC006CHAT68QA_ADMIN", "role-id-a", "Screen A", "QA-SCREEN-A",
                "Definido", "Activa", "SPEC006CHAT68QA_APP_A", null),
            new("SPEC006CHAT68QA_ADMIN", "role-id-b", "Screen B", "QA-SCREEN-B",
                "Definido", "Activa", "SPEC006CHAT68QA_APP_B", null)
        ];
        var method = typeof(RagMarVirtualController).GetMethod(
            "ValidateExplicitOrigin", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Origin validation method was not found.");
        var validation = method.Invoke(null, [intent, rows])
            ?? throw new Exception("Origin validation returned null.");
        var clarification = (string?)validation.GetType().GetProperty("Clarification")!.GetValue(validation);
        if (clarification is null ||
            !clarification.Contains("aplicación", StringComparison.OrdinalIgnoreCase) ||
            !clarification.Contains("SPEC006CHAT68QA_APP_A", StringComparison.Ordinal) ||
            !clarification.Contains("SPEC006CHAT68QA_APP_B", StringComparison.Ordinal))
            throw new Exception("Actual role homonyms must ask for the missing application and distinguish candidates.");

        var scoped = intent with { ApplicationQuery = "SPEC006CHAT68QA_APP_A" };
        validation = method.Invoke(null, [scoped, rows])
            ?? throw new Exception("Scoped origin validation returned null.");
        clarification = (string?)validation.GetType().GetProperty("Clarification")!.GetValue(validation);
        var filtered = (IReadOnlyList<RagExplorerRow>)validation.GetType().GetProperty("Rows")!.GetValue(validation)!;
        if (clarification is not null || filtered.Count != 1 || filtered[0].Detail != "SPEC006CHAT68QA_APP_A")
            throw new Exception("An explicit application must select only the matching homonymous role.");
    }

    private static void Chat68FailedQueryRegressions()
    {
        var resolver = typeof(RagMarVirtualController).GetMethod("ResolveDeterministicIntent", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Deterministic resolver was not found.");
        RagChatIntent? Resolve(string query, RagChatContext? context = null) =>
            (RagChatIntent?)resolver.Invoke(null, [query, context]);

        CheckResolved("Los roles de ConsultaCatalogo.", "SCREEN_ROLE", "LEFT_TO_RIGHT", "ConsultaCatalogo", null, RagChatEntityType.SCREEN, RagChatEntityType.ROLE);
        CheckResolved("¿Qué roles dan acceso a ConsultaCatálogo en HINEBA?", "SCREEN_ROLE", "LEFT_TO_RIGHT", "ConsultaCatálogo", "HINEBA", RagChatEntityType.SCREEN, RagChatEntityType.ROLE);
        CheckResolved("¿Qué pantallas tiene HINEBA?", "APPLICATION_SCREEN", "LEFT_TO_RIGHT", null, "HINEBA", RagChatEntityType.APPLICATION, RagChatEntityType.SCREEN);
        CheckResolved("¿A qué pantallas tiene acceso el rol ADMIN · Descripción: Administrador TURNNO?", "SCREEN_ROLE", "RIGHT_TO_LEFT", "ADMIN", "TURNNO", RagChatEntityType.ROLE, RagChatEntityType.SCREEN);
        CheckResolved("¿Qué roles tiene Vladimir en HINEBA?", "ROLE_USER", "RIGHT_TO_LEFT", "vladimir", "HINEBA", RagChatEntityType.USER, RagChatEntityType.ROLE);
        CheckResolved("¿Qué usuarios están habilitados en SPEC005PQA_APP_A?", "APPLICATION_USER", "RIGHT_TO_LEFT", null, "spec005pqa_app_a", null, null);

        var screenContext = new RagChatContext("SCREEN_ROLE", "LEFT_TO_RIGHT", "SPEC005PQA_SCREEN_A", null, null, false, DateTime.UtcNow.AddMinutes(5));
        CheckResolved("¿A qué aplicación pertenece esta pantalla?", "APPLICATION_SCREEN", "RIGHT_TO_LEFT", "SPEC005PQA_SCREEN_A", null, RagChatEntityType.SCREEN, RagChatEntityType.APPLICATION, screenContext);

        var roleContext = new RagChatContext("ROLE_DESCRIPTION", "LEFT_TO_RIGHT", "SPEC005PQA_ROLE_A", null, "SPEC005PQA_APP_A", false, DateTime.UtcNow.AddMinutes(5));
        CheckResolved("¿Qué pantallas concede este rol en esta aplicación?", "SCREEN_ROLE", "RIGHT_TO_LEFT", "SPEC005PQA_ROLE_A", "SPEC005PQA_APP_A", RagChatEntityType.ROLE, RagChatEntityType.SCREEN, roleContext);

        var userContext = new RagChatContext("APPLICATION_USER", "RIGHT_TO_LEFT", "qa.user@example.test", null, "SPEC005PQA_APP_A", false, DateTime.UtcNow.AddMinutes(5));
        CheckResolved("Roles", "ROLE_USER", "RIGHT_TO_LEFT", "qa.user@example.test", "SPEC005PQA_APP_A", RagChatEntityType.USER, RagChatEntityType.ROLE, userContext);
        CheckResolved("Dame todos los roles", "ROLE_DESCRIPTION", "LEFT_TO_RIGHT", null, null, null, null, userContext);

        var homonymIntent = new RagChatIntent("query", null, "SPEC005PQA", null)
        {
            RelationCode = "ROLE_USER", DirectionCode = "RIGHT_TO_LEFT", ApplicationQuery = "SPEC005PQA_APP_A",
            SourceEntityType = RagChatEntityType.USER, OutputEntityType = RagChatEntityType.ROLE
        };
        var homonyms = (RagChatPresentation)typeof(RagMarVirtualController).GetMethod("BuildHomonymClarificationPresentation", BindingFlags.NonPublic | BindingFlags.Static)!
            .Invoke(null, [homonymIntent, new RagExplorerRow[]
            {
                new("ROLE_A", "role-a", "SPEC005PQA Homónimo", "spec005pqa.vladimir.a", "Definido", "Activa", "SPEC005PQA_APP_A", null),
                new("ROLE_A", "role-a", "SPEC005PQA Homónimo", "spec005pqa.vladimir.b", "Definido", "Activa", "SPEC005PQA_APP_A", null)
            }])!;
        var userRefs = homonyms.SelectableContent?.Items?.SelectMany(item => item)
            .Where(fragment => fragment.Entity?.EntityType == RagChatEntityType.USER).ToArray() ?? [];
        if (userRefs.Length != 2 || userRefs.Select(fragment => fragment.Entity!.EntityId).Distinct().Count() != 2 ||
            userRefs.Select(fragment => fragment.Entity!.InsertionText).Distinct(StringComparer.Ordinal).Count() != 2 ||
            !userRefs.Any(fragment => fragment.Entity!.InsertionText == "spec005pqa.vladimir.a") ||
            !userRefs.Any(fragment => fragment.Entity!.InsertionText == "spec005pqa.vladimir.b"))
            throw new Exception("Homonymous USER rows with structured usernames must produce distinct selectable references.");

        // HINEBA's synthetic homonyms have no assigned roles there, so the
        // ROLE_USER query is empty. The controller must still disambiguate from
        // active APPLICATION_USER rows scoped to the explicitly requested app.
        var roleLookup = homonymIntent with { SubjectQuery = "SPEC006QA_HOMONIMO", ApplicationQuery = "HINEBA" };
        var noRoleHomonyms = new RagExplorerRow[]
        {
            new("HINEBA", "HINEBA", "SPEC006 QA Homónimo", "qa.chat68.user01@example.test", "Activa", "Activa", "HINEBA", null),
            new("HINEBA", "HINEBA", "SPEC006 QA Homónimo", "qa.chat68.user02@example.test", "Activa", "Activa", "HINEBA", null)
        };
        var fallback = (RagChatPresentation?)typeof(RagMarVirtualController)
            .GetMethod("TryBuildRoleHomonymClarification", BindingFlags.NonPublic | BindingFlags.Static)!
            .Invoke(null, [roleLookup, noRoleHomonyms]);
        var fallbackRefs = fallback?.SelectableContent?.Items?.SelectMany(item => item)
            .Where(fragment => fragment.Entity?.EntityType == RagChatEntityType.USER).ToArray() ?? [];
        if (fallback is null || fallbackRefs.Length != 2 ||
            !fallbackRefs.Any(fragment => fragment.Entity!.InsertionText == "qa.chat68.user01@example.test") ||
            !fallbackRefs.Any(fragment => fragment.Entity!.InsertionText == "qa.chat68.user02@example.test"))
            throw new Exception("A role lookup with no assigned roles must still clarify scoped homonymous users using structured selectable references.");

        void CheckResolved(string query, string relation, string direction, string? subject, string? application,
            RagChatEntityType? source, RagChatEntityType? output, RagChatContext? context = null)
        {
            var intent = Resolve(query, context);
            if (intent is null || intent.RelationCode != relation || intent.DirectionCode != direction ||
                intent.SubjectQuery != subject || intent.ApplicationQuery != application ||
                intent.SourceEntityType != source || intent.OutputEntityType != output || intent.NeedsClarification)
                throw new Exception($"Chat68 resolver changed filters or direction for '{query}': " +
                    $"{intent?.RelationCode}/{intent?.DirectionCode}, subject={intent?.SubjectQuery}, app={intent?.ApplicationQuery}, " +
                    $"source={intent?.SourceEntityType}, output={intent?.OutputEntityType}.");
        }
    }
    private static void RelationalSelectableReference()
    {
        var row = new RagExplorerRow(
            "SPEC006CHAT68QA App A", "SPEC006CHAT68QA_APP_A",
            "SPEC006CHAT68QA_ADMIN", "qa-admin-id",
            "Activa", "Definido",
            "Aplicación SPEC006CHAT68QA_APP_A · Descripción: QA", null);
        var presentation = new RagChatPresentation(
            "results", "Roles",
            Groups: [new RagPresentationGroup("SPEC006CHAT68QA App A", ["SPEC006CHAT68QA_ADMIN · Descripción: QA"])]);
        var intent = new RagChatIntent("query", null, null, null)
        {
            RelationCode = "APPLICATION_ROLE",
            DirectionCode = "LEFT_TO_RIGHT",
            OutputEntityType = RagChatEntityType.ROLE,
            SourceEntityType = RagChatEntityType.APPLICATION,
            ApplicationQuery = "SPEC006CHAT68QA_APP_A"
        };

        var method = typeof(RagMarVirtualController).GetMethod(
            "AddSelectableContent", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Selectable presentation builder was not found.");
        var result = (RagChatPresentation?)method.Invoke(null,
            [presentation, intent, (IReadOnlyList<RagExplorerRow>)[row]])
            ?? throw new Exception("Selectable presentation builder returned null.");
        var reference = result.SelectableContent?.Groups?.Single().Items.Single().Single().Entity;
        if (reference is not { EntityType: RagChatEntityType.ROLE } || reference.EntityId == Guid.Empty)
            throw new Exception("The structured role row did not produce an opaque typed selection reference.");
    }
    private static void SupportedRelations()
    {
        Check("Dame los roles de la aplicación QA-App", "APPLICATION_ROLE", "LEFT_TO_RIGHT", RagChatEntityType.ROLE, RagChatEntityType.APPLICATION, application: "QA-App");
        Check("Pásame las aplicaciones del rol QA-Role", "APPLICATION_ROLE", "RIGHT_TO_LEFT", RagChatEntityType.APPLICATION, RagChatEntityType.ROLE, subject: "QA-Role");
        Check("Tráeme usuarios del rol QA-Role en la aplicación QA-App", "ROLE_USER", "LEFT_TO_RIGHT", RagChatEntityType.USER, RagChatEntityType.ROLE, subject: "QA-Role", application: "QA-App");
        Check("Dime roles del usuario qa.user@example.test en la aplicación QA-App", "ROLE_USER", "RIGHT_TO_LEFT", RagChatEntityType.ROLE, RagChatEntityType.USER, subject: "qa.user@example.test", application: "QA-App");
        Check("Muéstrame pantallas de la compañía QA-Company", "COMPANY_SCREEN", "LEFT_TO_RIGHT", RagChatEntityType.SCREEN, RagChatEntityType.COMPANY, company: "QA-Company");
        Check("Dime compañías de la pantalla QA-Screen", "COMPANY_SCREEN", "RIGHT_TO_LEFT", RagChatEntityType.COMPANY, RagChatEntityType.SCREEN, subject: "QA-Screen");
        Check("Dame roles de la compañía QA-Company", "COMPANY_ROLE", "LEFT_TO_RIGHT", RagChatEntityType.ROLE, RagChatEntityType.COMPANY, company: "QA-Company");
        Check("Dime compañías del rol QA-Role", "COMPANY_ROLE", "RIGHT_TO_LEFT", RagChatEntityType.COMPANY, RagChatEntityType.ROLE, subject: "QA-Role");
        Check("Dime usuarios de la pantalla QA-Screen en la aplicación QA-App", "USER_VISIBLE_SCREENS", "RIGHT_TO_LEFT", RagChatEntityType.USER, RagChatEntityType.SCREEN, subject: "QA-Screen", application: "QA-App");
        Check("Dime pantallas visibles del usuario qa.user@example.test en la aplicación QA-App", "USER_VISIBLE_SCREENS", "LEFT_TO_RIGHT", RagChatEntityType.SCREEN, RagChatEntityType.USER, subject: "qa.user@example.test", application: "QA-App");
    }

    private static void CompanyTransits()
    {
        Check("Dame pantallas de las aplicaciones de la compañía QA-Company", "COMPANY_SCREEN", "LEFT_TO_RIGHT", RagChatEntityType.SCREEN, RagChatEntityType.COMPANY, company: "QA-Company");
        Check("¿Cuáles son compañías de la aplicación de la pantalla QA-Screen?", "COMPANY_SCREEN", "RIGHT_TO_LEFT", RagChatEntityType.COMPANY, RagChatEntityType.SCREEN, subject: "QA-Screen");
        Check("Quiero ver roles de las aplicaciones de la compañía QA-Company", "COMPANY_ROLE", "LEFT_TO_RIGHT", RagChatEntityType.ROLE, RagChatEntityType.COMPANY, company: "QA-Company");
        Check("Dime compañías de la aplicación del rol QA-Role", "COMPANY_ROLE", "RIGHT_TO_LEFT", RagChatEntityType.COMPANY, RagChatEntityType.ROLE, subject: "QA-Role");
        Check("Traime usuarios habilitados en las aplicaciones de la compañía QA-Company", "COMPANY_APPLICATION_USER", "LEFT_TO_RIGHT", RagChatEntityType.USER, RagChatEntityType.COMPANY, company: "QA-Company");

        var unsafeMembership = RagChatCatalogLanguage.ParseRelation("Dame usuarios de la compañía QA-Company");
        if (unsafeMembership is not { RelationCode: "NONE", LocalMessage: not null })
            throw new Exception("Company user lookup must explain that membership is not modeled.");
    }

    private static void UnifiedVerbs()
    {
        var bodies = new[]
        {
            ("roles de la aplicación QA-App", "APPLICATION_ROLE", "LEFT_TO_RIGHT", RagChatEntityType.ROLE, RagChatEntityType.APPLICATION, (string?)null, (string?)null, (string?)"QA-App"),
            ("aplicaciones del rol QA-Role", "APPLICATION_ROLE", "RIGHT_TO_LEFT", RagChatEntityType.APPLICATION, RagChatEntityType.ROLE, (string?)"QA-Role", (string?)null, (string?)null),
            ("usuarios del rol QA-Role en la aplicación QA-App", "ROLE_USER", "LEFT_TO_RIGHT", RagChatEntityType.USER, RagChatEntityType.ROLE, (string?)"QA-Role", (string?)null, (string?)"QA-App"),
            ("roles del usuario qa.user@example.test en la aplicación QA-App", "ROLE_USER", "RIGHT_TO_LEFT", RagChatEntityType.ROLE, RagChatEntityType.USER, (string?)"qa.user@example.test", (string?)null, (string?)"QA-App"),
            ("pantallas de la compañía QA-Company", "COMPANY_SCREEN", "LEFT_TO_RIGHT", RagChatEntityType.SCREEN, RagChatEntityType.COMPANY, (string?)null, (string?)"QA-Company", (string?)null),
            ("compañías de la pantalla QA-Screen", "COMPANY_SCREEN", "RIGHT_TO_LEFT", RagChatEntityType.COMPANY, RagChatEntityType.SCREEN, (string?)"QA-Screen", (string?)null, (string?)null),
            ("roles de la compañía QA-Company", "COMPANY_ROLE", "LEFT_TO_RIGHT", RagChatEntityType.ROLE, RagChatEntityType.COMPANY, (string?)null, (string?)"QA-Company", (string?)null),
            ("compañías del rol QA-Role", "COMPANY_ROLE", "RIGHT_TO_LEFT", RagChatEntityType.COMPANY, RagChatEntityType.ROLE, (string?)"QA-Role", (string?)null, (string?)null),
            ("usuarios de la pantalla QA-Screen en la aplicación QA-App", "USER_VISIBLE_SCREENS", "RIGHT_TO_LEFT", RagChatEntityType.USER, RagChatEntityType.SCREEN, (string?)"QA-Screen", (string?)null, (string?)"QA-App"),
            ("pantallas visibles del usuario qa.user@example.test en la aplicación QA-App", "USER_VISIBLE_SCREENS", "LEFT_TO_RIGHT", RagChatEntityType.SCREEN, RagChatEntityType.USER, (string?)"qa.user@example.test", (string?)null, (string?)"QA-App")
        };
        var forms = new[]
        {
            "Tráeme {0}", "Traime {0}", "Dame {0}", "Dime {0}", "Pásame {0}", "Muéstrame {0}",
            "Enséñame {0}", "Lístame {0}", "Enumérame {0}", "Quiero ver {0}", "¿Qué {0} tenemos?",
            "¿Cuáles son {0}?", "¿Con qué {0} contamos?", "Lista de {0}", "Catálogo de {0}", "{0} disponibles", "{0}"
        };
        foreach (var body in bodies)
        foreach (var form in forms)
        foreach (var variant in new[] { form, form.ToUpperInvariant(), form.Replace("á", "a").Replace("é", "e").Replace("í", "i").Replace("ó", "o").Replace("ú", "u") })
        {
            var question = string.Format(variant, body.Item1);
            var intent = RagChatCatalogLanguage.ParseRelation(question);
            if (intent is null || intent.RelationCode != body.Item2 || intent.DirectionCode != body.Item3 || intent.OutputEntityType != body.Item4 ||
                intent.SourceEntityType != body.Item5 || intent.SubjectQuery != body.Item6 || intent.CompanyQuery != body.Item7 || intent.ApplicationQuery != body.Item8 || intent.NeedsClarification)
                throw new Exception("Common query form changed relation/direction/filter: " + question);
        }
    }

    private static void LimitsAndClarifications()
    {
        foreach (var prompt in new[]
        {
            "Dame roles del usuario qa.user@example.test",
            "Dame usuarios de la pantalla QA-Screen",
            "Dame pantallas visibles del usuario qa.user@example.test"
        })
        {
            var intent = RagChatCatalogLanguage.ParseRelation(prompt);
            if (intent is not { NeedsClarification: true, ClarificationText: not null })
                throw new Exception("Missing mandatory app should ask before SQL: " + prompt);
        }

        var unsupported = new (string Query, string Copy)[]
        {
            ("¿A qué usuario pertenece el dispositivo QA-device?", "Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo. Puedo mostrarte los registros de un usuario específico."),
            ("¿A qué usuario corresponde el registro de dispositivo QA-device?", "Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo. Puedo mostrarte los registros de un usuario específico."),
            ("Dime usuarios del registro de dispositivo QA-device", "Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo. Puedo mostrarte los registros de un usuario específico."),
            ("Dime usuario del dispositivo QA-device", "Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo. Puedo mostrarte los registros de un usuario específico."),
            ("Dime dispositivos con la pantalla QA-screen", "Faro no registra qué pantallas abre o puede ver un dispositivo."),
            ("Dime pantallas del dispositivo QA-device", "Faro no registra qué pantallas abre o puede ver un dispositivo."),
            ("Dime aplicaciones del dispositivo QA-device", "No puedo determinar qué aplicación usa un dispositivo. Faro solo registra dispositivos por usuario."),
            ("Dime dispositivo de la aplicación QA-App", "No puedo determinar qué aplicación usa un dispositivo. Faro solo registra dispositivos por usuario."),
            ("Dime dispositivos con el rol QA-role", "Los roles se asignan a usuarios dentro de una aplicación, no a dispositivos."),
            ("Dime roles del dispositivo QA-device", "Los roles se asignan a usuarios dentro de una aplicación, no a dispositivos."),
            ("Dime compañías del usuario qa.user@example.test", "Faro no tiene un registro de pertenencia de usuarios a compañías. Puedo mostrarte las aplicaciones en las que está habilitado, sin afirmar pertenencia."),
            ("Dime usuario de la compañía QA-Company", "Faro no tiene un registro de pertenencia de usuarios a compañías. Puedo mostrarte las aplicaciones en las que está habilitado, sin afirmar pertenencia."),
            ("Dime dispositivos de la compañía QA-Company", "Faro registra dispositivos por usuario, no por compañía. Puedo mostrarte los registros de un usuario específico."),
            ("Dime compañía del dispositivo QA-device", "Faro registra dispositivos por usuario, no por compañía. Puedo mostrarte los registros de un usuario específico.")
        };
        foreach (var item in unsupported)
        {
            var intent = RagChatCatalogLanguage.ParseRelation(item.Query);
            if (intent is not { RelationCode: "NONE", NeedsClarification: true } || intent.LocalMessage != item.Copy)
                throw new Exception("Unsupported relation did not return the approved local explanation: " + item.Query);
            var resolved = (RagChatIntent?)typeof(RagMarVirtualController).GetMethod("ResolveDeterministicIntent", BindingFlags.NonPublic | BindingFlags.Static)!.Invoke(null, [item.Query, null]);
            if (resolved is not { RelationCode: "NONE", NeedsClarification: true } || resolved.LocalMessage != item.Copy)
                throw new Exception("An older resolver intercepted a locally unsupported relationship: " + item.Query);
        }
        var reverseDevice = RagChatCatalogLanguage.ParseRelation("Dime usuarios del dispositivo versión QA-3.4");
        if (reverseDevice is not { RelationCode: "NONE", LocalMessage: not null })
            throw new Exception("Device version must never be used as a reverse lookup identifier.");
    }

    private static void CompanyUsersPresentation()
    {
        var intent = RagChatCatalogLanguage.ParseRelation("Traime usuarios habilitados en las aplicaciones de la compañía QA-Company")!;
        var rows = new[]
        {
            new RagExplorerRow("QA Company", "QA-COMP", "User A", "a@example.test", "Activa", "Activa", "Aplicación Alpha (ALPHA)", null, "company-id", "user-a"),
            new RagExplorerRow("QA Company", "QA-COMP", "User B", "b@example.test", "Activa", "Activa", "Aplicación Beta (BETA)", null, "company-id", "user-b")
        };
        var projection = (RagChatPresentation)typeof(RagMarVirtualController).GetMethod("ProjectAnswer", BindingFlags.NonPublic | BindingFlags.Static)!.Invoke(null, [intent, rows])!;
        if (projection.Groups?.Count != 2 || projection.Groups.Any(group => group.CommonAttributes is null || !group.CommonAttributes.Contains("no acredita pertenencia", StringComparison.OrdinalIgnoreCase)))
            throw new Exception("Enabled users must be grouped by app with the non-membership disclaimer.");
        var refs = projection.SelectableContent?.Groups?.SelectMany(group => group.Items).Select(fragments => fragments.Single().Entity).ToArray();
        if (refs is not { Length: 2 } || refs.Any(reference => reference?.EntityType != RagChatEntityType.USER))
            throw new Exception("Enabled users must retain selectable USER identities.");
    }

    private static void InverseRoleAppFilter()
    {
        const string role = "SPEC006CHAT68QA_ADMIN";
        const string app = "SPEC006CHAT68QA_APP_A";
        const string company = "SPEC006CHAT68QA Company";
        var malformedDetail = "AplicaciÃ³n " + app + " Â· Descripción: synthetic";

        var applicationIntent = RagChatCatalogLanguage.ParseRelation($"Dime la aplicación del rol {role} en la aplicación {app}")
            ?? throw new Exception("The inverse application-role query was not parsed.");
        if (applicationIntent is not { RelationCode: "APPLICATION_ROLE", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: role, ApplicationQuery: app })
            throw new Exception("The inverse application-role query lost its explicit source or app filter.");
        var applicationRows = new[]
        {
            new RagExplorerRow(role, "role-id", "SPEC006CHAT68QA App A", app, "Definido", "Activa", malformedDetail, null)
        };
        if (ValidateExplicitOrigin(applicationIntent, applicationRows) is not { Clarification: null, Rows.Count: 1 })
            throw new Exception("The SQL-filtered application-role row was rejected because Detail encoding was unreadable.");

        var companyIntent = RagChatCatalogLanguage.ParseRelation($"Dime las compañías de la aplicación del rol {role} en la aplicación {app}")
            ?? throw new Exception("The inverse company-role query was not parsed.");
        if (companyIntent is not { RelationCode: "COMPANY_ROLE", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: role, ApplicationQuery: app })
            throw new Exception("The inverse company-role query lost its explicit source or app filter.");
        var companyRows = new[]
        {
            new RagExplorerRow(role, "role-id", company, "QA-COMPANY", "Definido", "Activa", malformedDetail, null)
        };
        if (ValidateExplicitOrigin(companyIntent, companyRows) is not { Clarification: null, Rows.Count: 1 })
            throw new Exception("The SQL-filtered company-role row was rejected because Detail encoding was unreadable.");
    }

    private static (IReadOnlyList<RagExplorerRow> Rows, string? Clarification) ValidateExplicitOrigin(RagChatIntent intent, IReadOnlyList<RagExplorerRow> rows)
    {
        var method = typeof(RagMarVirtualController).GetMethod("ValidateExplicitOrigin", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Explicit origin validator was not found.");
        var result = method.Invoke(null, [intent, rows]) ?? throw new Exception("Origin validation returned no result.");
        return ((IReadOnlyList<RagExplorerRow>)result.GetType().GetProperty("Rows")!.GetValue(result)!,
            (string?)result.GetType().GetProperty("Clarification")!.GetValue(result));
    }
    private static void ExplorerRowDapperMapping()
    {
        // Mirrors the exact eight columns and CLR field types returned by
        // MARVIRTUAL.Chat_ExploreAccess for a relationship row.
        var table = new DataTable();
        table.Columns.Add("LeftName", typeof(string));
        table.Columns.Add("LeftCode", typeof(string));
        table.Columns.Add("RightName", typeof(string));
        table.Columns.Add("RightCode", typeof(string));
        table.Columns.Add("LeftStatus", typeof(string));
        table.Columns.Add("RightStatus", typeof(string));
        table.Columns.Add("Detail", typeof(string));
        table.Columns.Add("LastSeen", typeof(DateTime));
        var seen = new DateTime(2026, 12, 4, 14, 2, 9, DateTimeKind.Utc).AddMilliseconds(896);
        table.Rows.Add("SPEC006CHAT68QA App A", "SPEC006CHAT68QA_APP_A", "SPEC006CHAT68QA_ADMIN",
            "qa-admin-id", "Activa", "Definido", "Aplicación SPEC006CHAT68QA_APP_A · Descripción: QA", seen);

        using var reader = table.CreateDataReader();
        var map = reader.GetRowParser<RagExplorerRow>();
        if (!reader.Read()) throw new Exception("The synthetic result reader returned no row.");
        var row = map(reader);

        if (row.LeftName != "SPEC006CHAT68QA App A" || row.LeftCode != "SPEC006CHAT68QA_APP_A" ||
            row.RightName != "SPEC006CHAT68QA_ADMIN" || row.RightCode != "qa-admin-id" ||
            row.LeftStatus != "Activa" || row.RightStatus != "Definido" ||
            row.Detail != "Aplicación SPEC006CHAT68QA_APP_A · Descripción: QA" || row.LastSeen != seen)
            throw new Exception("Dapper did not map all returned Chat_ExploreAccess columns to RagExplorerRow.");

        if (row.LeftIdentity is not null || row.RightIdentity is not null || row.AppName is not null)
            throw new Exception("Fields absent from the stored procedure must remain unset by row mapping.");
    }

    private static void Check(string question, string relation, string direction, RagChatEntityType? output, RagChatEntityType? source,
        string? subject = null, string? company = null, string? application = null)
    {
        var intent = RagChatCatalogLanguage.ParseRelation(question);
        if (intent is null || intent.RelationCode != relation || intent.DirectionCode != direction || intent.OutputEntityType != output || intent.SourceEntityType != source ||
            intent.SubjectQuery != subject || intent.CompanyQuery != company || intent.ApplicationQuery != application || intent.CatalogEntityType is not null || intent.ListEntityOnly ||
            (relation == "NONE" && intent.LocalMessage is null))
            throw new Exception($"Unexpected parse for '{question}': {intent?.RelationCode}/{intent?.DirectionCode}, src={intent?.SourceEntityType}, target={intent?.OutputEntityType}, q={intent?.SubjectQuery}, c={intent?.CompanyQuery}, a={intent?.ApplicationQuery}, message={intent?.LocalMessage}");
        var resolved = (RagChatIntent?)typeof(RagMarVirtualController).GetMethod("ResolveDeterministicIntent", BindingFlags.NonPublic | BindingFlags.Static)!.Invoke(null, [question, null]);
        if (resolved is null || resolved.RelationCode != intent.RelationCode || resolved.DirectionCode != intent.DirectionCode ||
            resolved.OutputEntityType != intent.OutputEntityType || resolved.SourceEntityType != intent.SourceEntityType ||
            resolved.SubjectQuery != intent.SubjectQuery || resolved.CompanyQuery != intent.CompanyQuery || resolved.ApplicationQuery != intent.ApplicationQuery ||
            resolved.LocalMessage != intent.LocalMessage || resolved.NeedsClarification != intent.NeedsClarification)
            throw new Exception("A legacy resolver shadowed the central Q023 decision for: " + question);
    }
}
