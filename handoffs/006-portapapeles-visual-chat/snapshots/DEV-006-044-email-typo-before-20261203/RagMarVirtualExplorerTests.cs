using System.Reflection;
using Mantarraya.Auth.Api.Controllers.Rag;
using Mantarraya.Auth.Api.Models.RagMarVirtual;

internal static class RagMarVirtualExplorerTests
{
    public static IEnumerable<(string Name, Action Test)> All =>
    [
        ("SPEC005 followup Roles retains selected user without Foundry classification", RolesFollowupRetainsUser),
        ("SPEC005 Faro screens clarification preserves application and accepts username", FaroScreensClarification),
        ("SPEC005 followup Pantallas on a user resolves effective screens", ScreensFollowupResolvesVisibleScreens),
        ("SPEC005 entity choice refines stored relation without Foundry classification", EntitySelectionUsesContext),
        ("SPEC005 followup expired context requires a new selection", ExpiredContextIsIgnored),
        ("SPEC005 listing applications uses plural related entity", ApplicationListUsesPluralRelatedEntity),
        ("SPEC005 all-applications list clears only a generic model filter", AllApplicationsListClearsGenericFilter),
        ("SPEC005 presentation groups by identity, separates states and filters technical detail", PresentationUsesSafeGrouping),
        ("SPEC005 named lookup ignores connector de and asks which account", NamedUserLookupIgnoresConnector),
        ("SPEC005 role lookup keeps email and canonicalizes El Faro", RoleLookupParsesEmailAndApplication),
        ("SPEC005 role description query is resolved as a role and presented by application", RoleDescriptionQueryIsResolvedAndPresented),
        ("SPEC006 role searches preserve screen/application scope", RoleQueriesResolveDeterministically),
        ("SPEC006 full chat resolver preserves role/app/screen intents and safe diagnostic handling", FullChat68PhrasesResolveDeterministically),
        ("SPEC006 application user and role listings resolve deterministically", ApplicationUserAndRoleListingsResolveDeterministically),
        ("SPEC006 homonym clarification provides selectable user references", HomonymClarificationProvidesSelectableUsers),
        ("SPEC005 named user search preserves filter and asks to resolve homonyms", NamedUserSearchPreservesFilterAndAsksToResolveHomonyms),
        ("SPEC005 explicit user contact questions resolve email and phone without Foundry", UserContactQuestionsResolveDeterministically),
        ("SPEC005 contact presentation distinguishes accounts and omits missing values", UserContactPresentationIsAccountSpecific)
    ];

    private static void FaroScreensClarification()
    {
        var controller = typeof(RagMarVirtualController);
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var resolve = controller.GetMethod("TryResolveApplicationScreensQuestion", flags)!;
        var clarify = controller.GetMethod("Clarification", flags)!;

        foreach (var app in new[] { "E FARO", "ELFARO", "El Faro" })
        {
            var question = $"Muéstrame las pantallas de {app} a las cuales tiene acceso";
            var intent = (RagChatIntent?)resolve.Invoke(null, [question]);
            if (intent is not { RelationCode: "USER_VISIBLE_SCREENS", ApplicationQuery: "ELFARO", SubjectQuery: null, NeedsClarification: true })
                throw new Exception("An access request without a user must ask for clarification.");
            var answer = (string?)clarify.Invoke(null, [intent]);
            if (answer is null || !answer.Contains("¿De qué usuario") || !answer.Contains("ELFARO"))
                throw new Exception("Clarification must ask for the missing user and name the application.");

            var context = new RagChatContext(intent.RelationCode, intent.DirectionCode, null, null, intent.ApplicationQuery, false, DateTime.UtcNow.AddMinutes(2));
            var followUp = Resolve("ana.qa@example.test", context);
            if (followUp is not { RelationCode: "USER_VISIBLE_SCREENS", ApplicationQuery: "ELFARO", SubjectQuery: "ana.qa@example.test", NeedsClarification: false })
                throw new Exception("The username must complete the existing application query.");
        }

        foreach (var question in new[] { "que pantallas tiene revancha", "¿Qué pantallas tiene REVANNCHA?", "Muéstrame las pantallas de REVANNCHA" })
        {
            var app = (RagChatIntent?)resolve.Invoke(null, [question]);
            if (app is not { RelationCode: "APPLICATION_SCREEN", DirectionCode: "LEFT_TO_RIGHT",
                ApplicationQuery: "REVANNCHA", SubjectQuery: null, NeedsClarification: false })
                throw new Exception("Expected the REVANNCHA application catalog without a user filter.");
        }

        if (resolve.Invoke(null, ["¿Qué pantallas tiene Ana en REVANNCHA?"]) is not null)
            throw new Exception("An explicit user query must remain eligible for effective-screen classification.");

        var catalog = (RagChatIntent?)resolve.Invoke(null, ["Muéstrame las pantallas de ELFARO"]);
        if (catalog is not { RelationCode: "APPLICATION_SCREEN", ApplicationQuery: "ELFARO", NeedsClarification: false })
            throw new Exception("An application catalog request must continue to work without a username.");
    }

    private static void RolesFollowupRetainsUser()
    {
        var context = new RagChatContext("ROLE_USER", "RIGHT_TO_LEFT", "Vladimir", null, null, false, DateTime.UtcNow.AddMinutes(2));
        var intent = Resolve("Roles", context);
        if (intent is null || intent.RelationCode != "ROLE_USER" || intent.SubjectQuery != "Vladimir" || intent.DirectionCode != "RIGHT_TO_LEFT")
            throw new Exception("The followup did not preserve its user context and role direction.");
    }

    private static void ScreensFollowupResolvesVisibleScreens()
    {
        var context = new RagChatContext("APPLICATION_USER", "RIGHT_TO_LEFT", "Vladimir", null, "HINEBA", false, DateTime.UtcNow.AddMinutes(2));
        var intent = Resolve("Pantallas", context);
        if (intent is null || intent.RelationCode != "USER_VISIBLE_SCREENS" || intent.SubjectQuery != "Vladimir" || intent.ApplicationQuery != "HINEBA")
            throw new Exception("The followup did not resolve the canonical effective-screen traversal.");
    }

    private static void EntitySelectionUsesContext()
    {
        var context = new RagChatContext("COMPANY_APPLICATION", "LEFT_TO_RIGHT", null, null, null, true, DateTime.UtcNow.AddMinutes(2));
        var intent = Resolve("MarVirtual", context);
        if (intent is null || intent.RelationCode != "COMPANY_APPLICATION" || intent.CompanyQuery != "MarVirtual" || intent.ListEntityOnly)
            throw new Exception("The selected entity was not applied to the stored relation.");
    }

    private static void AllApplicationsListClearsGenericFilter()
    {
        var intent = new RagChatIntent("query", null, null, null)
        {
            RelationCode = "APPLICATION_USER", DirectionCode = "LEFT_TO_RIGHT",
            ApplicationQuery = "todas las aplicaciones activas"
        };
        var method = typeof(RagMarVirtualController).GetMethod("NormalizeEntityListing", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Entity list normalizer was not found.");
        var normalized = (RagChatIntent?)method.Invoke(null, ["Lista todas las aplicaciones activas", intent])
            ?? throw new Exception("The normalized intent was null.");
        if (!normalized.ListEntityOnly || normalized.ApplicationQuery is not null)
            throw new Exception("A generic application listing filter was not cleared.");
        var explicitFilter = intent with { ApplicationQuery = "HINEBA" };
        var preserved = (RagChatIntent?)method.Invoke(null, ["Lista todas las aplicaciones activas", explicitFilter])
            ?? throw new Exception("The explicit-filter intent was null.");
        if (preserved.ListEntityOnly || preserved.ApplicationQuery != "HINEBA")
            throw new Exception("The normalizer broadened a query with an explicit application filter.");
    }
    private static void NamedUserSearchPreservesFilterAndAsksToResolveHomonyms()
    {
        var intent = new RagChatIntent("query", null, null, null)
        {
            RelationCode = "APPLICATION_USER", DirectionCode = "RIGHT_TO_LEFT", ListEntityOnly = true
        };
        var normalize = typeof(RagMarVirtualController).GetMethod("NormalizeNamedUserLookup", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Named-user normalizer was not found.");
        var normalized = (RagChatIntent?)normalize.Invoke(null, ["Busca al usuario vladyhm", intent])
            ?? throw new Exception("The normalized user search was null.");
        if (normalized.RelationCode != "APPLICATION_USER" || normalized.DirectionCode != "RIGHT_TO_LEFT"
            || normalized.SubjectQuery != "vladyhm" || normalized.ListEntityOnly || normalized.NeedsClarification)
            throw new Exception($"The named user filter was discarded or broadened to a listing.");

        var rows = new[]
        {
            new RagExplorerRow("Vladimir", "vladyhm", "HINEBA", "HINEBA", "Activa", "Activa", null, null),
            new RagExplorerRow("Test de usuario", "testdeusuario", "HINEBA", "HINEBA", "Activa", "Activa", null, null)
        };
        var homonyms = typeof(RagMarVirtualController).GetMethod("FindHomonyms", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Homonym resolver was not found.");
        var answer = (string?)homonyms.Invoke(null, [normalized, rows]) ?? string.Empty;
        var expected = "Encontré varias cuentas que coinciden. Indica el nombre de usuario:" + Environment.NewLine
            + "• vladyhm (Vladimir)" + Environment.NewLine
            + "• testdeusuario (Test de usuario)";
        if (answer != expected)
            throw new Exception("The ambiguous user search did not return the expected account choices.");
    }

    private static void UserContactQuestionsResolveDeterministically()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var resolve = typeof(RagMarVirtualController).GetMethod("TryResolveUserContactQuestion", flags)
            ?? throw new Exception("User-contact resolver was not found.");
        foreach (var (question, relation, subject) in new[]
        {
            ("Dame el telefono de vladyhm@gmail.com", "USER_PHONE", "vladyhm@gmail.com"),
            ("Dame el email de vladyhm@gmail.com", "USER_EMAIL", "vladyhm@gmail.com"),
            ("Dame el teléfono de Vladimir QA", "USER_PHONE", "vladimir qa"),
            ("Dame el correo electrónico del usuario vladyhm", "USER_EMAIL", "vladyhm")
        })
        {
            var intent = (RagChatIntent?)resolve.Invoke(null, [question]);
            if (intent is not { Intent: "query", DirectionCode: "LEFT_TO_RIGHT" } ||
                intent.RelationCode != relation || intent.SubjectQuery != subject)
                throw new Exception($"Contact question was not deterministically resolved: {question}");
        }

        if (resolve.Invoke(null, ["Dame el teléfono de los usuarios"]) is not null)
            throw new Exception("Bulk contact lookup must not be accepted by the specific-user resolver.");
    }

    private static void UserContactPresentationIsAccountSpecific()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var project = typeof(RagMarVirtualController).GetMethod("ProjectAnswer", flags)
            ?? throw new Exception("Answer projector was not found.");
        foreach (var (relation, detail, expected) in new[]
        {
            ("USER_EMAIL", "vladyhm@example.test", "Correo electrónico: vladyhm@example.test"),
            ("USER_PHONE", "+52 555 010 2020", "Teléfono: +52 555 010 2020"),
            ("USER_PHONE", (string?)null, "Teléfono no registrado.")
        })
        {
            var intent = new RagChatIntent("query", null, "vladyhm@example.test", null)
            {
                RelationCode = relation,
                DirectionCode = "LEFT_TO_RIGHT"
            };
            var response = (RagChatPresentation)project.Invoke(null,
                [intent, new[] { new RagExplorerRow("Vladimir", "vladyhm", "Correo electrónico", relation, "Activa", null, detail, null, "user-guid", null) }])!;
            if (response.Groups is not { Count: 1 } groups || groups[0].Heading != "vladyhm (Vladimir)" ||
                groups[0].CommonAttributes != expected || groups[0].Items.Count != 0)
                throw new Exception("Contact details must be presented under the distinguishable account and only when requested.");
        }

        var homonyms = new[]
        {
            new RagExplorerRow("Cuenta uno", "user.one", "Teléfono", "Phone", "Activa", null, "+52 555 010 1111", null, "user-1"),
            new RagExplorerRow("Cuenta dos", "user.two", "Teléfono", "Phone", "Activa", null, "+52 555 010 2222", null, "user-2")
        };
        var grouped = (RagChatPresentation)project.Invoke(null,
            [new RagChatIntent("query", null, "usuario", null) { RelationCode = "USER_PHONE", DirectionCode = "LEFT_TO_RIGHT" }, homonyms])!;
        if (grouped.Groups is not { Count: 2 } choices || choices.Select(group => group.Heading).Distinct().Count() != 2)
            throw new Exception("Homonymous account contacts must remain distinguishable by username.");
    }
    private static void NamedUserLookupIgnoresConnector()
    {
        var controller = typeof(RagMarVirtualController);
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var normalize = controller.GetMethod("NormalizeNamedUserLookup", flags)!;
        var homonyms = controller.GetMethod("FindHomonyms", flags)!;
        var modelIntent = new RagChatIntent("query", null, null, null) { ListEntityOnly = true };
        var lookup = (RagChatIntent)normalize.Invoke(null, ["busca al usuario de Carlos Delgado", modelIntent])!;
        if (lookup is not { SubjectQuery: "Carlos Delgado", RelationCode: "APPLICATION_USER", DirectionCode: "RIGHT_TO_LEFT", ListEntityOnly: false })
            throw new Exception("Expected the subject without the connector.");

        var compound = (RagChatIntent)normalize.Invoke(null, ["Busca al usuario de Ana de la Cruz", modelIntent])!;
        if (compound.SubjectQuery != "Ana de la Cruz")
            throw new Exception("The lookup removed a preposition inside the name.");

        var rows = new[]
        {
            new RagExplorerRow("Juan Carlos Delgado", "qa-a@example.test", "Faro", "ELFARO", "Activa", "Activa", null, null),
            new RagExplorerRow("Carlos Delgado", "qa-b@example.test", "Faro", "ELFARO", "Activa", "Activa", null, null)
        };
        var reply = (string?)homonyms.Invoke(null, [lookup, rows]);
        if (reply is null || !reply.StartsWith("Encontré varias cuentas que coinciden.") ||
            rows.Any(row => !reply.Contains(row.LeftCode!)))
            throw new Exception("Expected a clarification listing both distinct accounts.");
    }

    private static void RoleLookupParsesEmailAndApplication()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var normalize = typeof(RagMarVirtualController).GetMethod("NormalizeRoleUserLookup", flags)
            ?? throw new Exception("Role lookup normalizer was not found.");
        var classified = new RagChatIntent("query", null, null, null)
        {
            RelationCode = "ROLE_USER", DirectionCode = "LEFT_TO_RIGHT"
        };
        var normalized = (RagChatIntent)normalize.Invoke(null,
            ["Del usuario vladyhm@gmail.com que roles tiene en la aplicacion EL FARO", classified])!;
        if (normalized is not { RelationCode: "ROLE_USER", DirectionCode: "RIGHT_TO_LEFT",
            SubjectQuery: "vladyhm@gmail.com", ApplicationQuery: "ELFARO", ListEntityOnly: false, NeedsClarification: false })
            throw new Exception("The role lookup must preserve the email and resolve EL FARO to its catalog code.");

        var nameQuery = (RagChatIntent)normalize.Invoke(null,
            ["¿Qué roles tiene el usuario Ana en la aplicación El Faro?", classified])!;
        if (nameQuery.SubjectQuery != "ana" || nameQuery.ApplicationQuery != "ELFARO")
            throw new Exception("The alternate role question form was not normalized.");

        foreach (var (question, expectedApplication) in new[]
        {
            ("que roles tiene vladyhm@gmail.com en REVANNCHA", "REVANNCHA"),
            ("que roles tiene vladyhm@gmail.com en la aplicacion REVANNCHA", "REVANNCHA")
        })
        {
            var scoped = (RagChatIntent)normalize.Invoke(null, [question, classified])!;
            if (scoped.RelationCode != "ROLE_USER" || scoped.DirectionCode != "RIGHT_TO_LEFT" ||
                scoped.SubjectQuery != "vladyhm@gmail.com" || scoped.ApplicationQuery != expectedApplication)
                throw new Exception("A role lookup must keep the exact user and requested application scope.");
        }
    }

    private static void RoleQueriesResolveDeterministically()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var controller = typeof(RagMarVirtualController);
        var companyResolver = controller.GetMethod("TryResolveCompanyApplicationsQuestion", flags)!;
        var company = (RagChatIntent?)companyResolver.Invoke(null, ["Dame las aplicaciones de HINEBA"]);
        if (company is not { RelationCode: "COMPANY_APPLICATION", DirectionCode: "LEFT_TO_RIGHT", CompanyQuery: "hineba", ApplicationQuery: null })
            throw new Exception("Company application lookup did not keep HINEBA in the company filter.");

        var catalogResolver = controller.GetMethod("TryResolveRoleCatalogQuestion", flags)!;
        var catalog = (RagChatIntent?)catalogResolver.Invoke(null, ["Dime los roles disponibles para HINEBA"]);
        var turnno = (RagChatIntent?)catalogResolver.Invoke(null, ["Los roles de la aplicación TURNNO"]);
        if (turnno is not { RelationCode: "ROLE_DESCRIPTION", DirectionCode: "LEFT_TO_RIGHT", SubjectQuery: null, ApplicationQuery: "turnno" })
            throw new Exception("Application roles for TURNNO must resolve to the existing role catalog and preserve its application filter.");
        if (catalog is not { RelationCode: "ROLE_DESCRIPTION", DirectionCode: "LEFT_TO_RIGHT", SubjectQuery: null, ApplicationQuery: "hineba" })
            throw new Exception("Role catalog lookup did not keep HINEBA in the application filter.");

        var screenResolver = controller.GetMethod("TryResolveScreenRolesQuestion", flags)!;
        var screenOnly = (RagChatIntent?)screenResolver.Invoke(null, ["Los roles de ConsultaCatalogo"]);
        if (screenOnly is not { RelationCode: "SCREEN_ROLE", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "consultacatalogo", ApplicationQuery: null })
            throw new Exception("Screen role lookup did not resolve to reverse SCREEN_ROLE.");

        var screenAndApp = (RagChatIntent?)screenResolver.Invoke(null, ["¿Qué roles dan acceso a ConsultaCatalogo en HINEBA?"]);
        if (screenAndApp is not { RelationCode: "SCREEN_ROLE", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "consultacatalogo", ApplicationQuery: "hineba" })
            throw new Exception("Screen role lookup did not preserve both screen and application filters.");
        if (screenResolver.Invoke(null, ["Dime los roles disponibles para HINEBA"]) is not null)
            throw new Exception("An application role catalog lookup must not be mistaken for a screen lookup.");
    }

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
        var compositeRoleWithAccess = Resolve("¿A qué pantallas tiene acceso con el rol FARO_ADMIN-ELFARO?");
        if (compositeRoleWithAccess is not { RelationCode: "SCREEN_ROLE", DirectionCode: "LEFT_TO_RIGHT", SubjectQuery: "faro_admin", ApplicationQuery: "ELFARO" })
            throw new Exception("Role-to-screen lookup failed to parse the 'con el rol FARO_ADMIN-ELFARO' phrasing.");
        var compositeRoleBeforeQuestion = Resolve("El rol FARO_ADMIN-ELFARO a qué pantallas tiene acceso?");
        if (compositeRoleBeforeQuestion is not { RelationCode: "SCREEN_ROLE", DirectionCode: "LEFT_TO_RIGHT", SubjectQuery: "faro_admin", ApplicationQuery: "ELFARO" })
            throw new Exception("Role-to-screen lookup failed when the composite role precedes the question.");
        var syntheticCompositeRoleWithAccess = Resolve("¿A qué pantallas tiene acceso con el rol SPEC006CHAT68QA_ADMIN-ELFARO?");
        if (syntheticCompositeRoleWithAccess is not { RelationCode: "SCREEN_ROLE", DirectionCode: "LEFT_TO_RIGHT", SubjectQuery: "spec006chat68qa_admin", ApplicationQuery: "ELFARO" })
            throw new Exception("The DEV synthetic composite role did not retain its ELFARO scope.");
        var userAccess = Resolve("¿Qué accesos tiene el usuario Vlady QA SPEC006CHAT68QA en HINEBA?");
        if (userAccess is not { RelationCode: "APPLICATION_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "vlady qa spec006chat68qa", ApplicationQuery: "HINEBA" })
            throw new Exception("User access lookup dropped the explicit HINEBA filter.");
        if (Resolve("¿Por qué Vlady QA SPEC006CHAT68QA no ve Inventario?") is not { Intent: "out_of_scope" })
            throw new Exception("Visibility diagnosis must not invent a cause from access data.");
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
        if (deviceOwner is not { RelationCode: "USER_DEVICE", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "spec006chat68qa_device01" })
            throw new Exception("Explicit synthetic device reference did not resolve its owner relation.");
        var byEmail = Resolve("Dime los roles de qa.chat68.vlady@example.test.");
        if (byEmail is not { RelationCode: "ROLE_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "qa.chat68.vlady@example.test" })
            throw new Exception("Roles-by-email regression: email query was mistaken for a screen query.");
    }

    private static void ApplicationUserAndRoleListingsResolveDeterministically()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var controller = typeof(RagMarVirtualController);
        var usersResolver = controller.GetMethod("TryResolveApplicationUserListingQuestion", flags)
            ?? throw new Exception("Application-user listing resolver was not found.");
        foreach (var question in new[]
        {
            "Tráeme todos los usuarios de HINEBA",
            "Lista los usuarios de la aplicación HINEBA",
            "Tráeme los usuarios de HINEBA y a qué tienen acceso"
        })
        {
            var users = (RagChatIntent?)usersResolver.Invoke(null, [question]);
            if (users is not { RelationCode: "APPLICATION_USER", DirectionCode: "RIGHT_TO_LEFT", ApplicationQuery: "hineba", SubjectQuery: null, ListEntityOnly: true })
                throw new Exception($"Application user listing resolved to the wrong relation or filter: {question}");
        }

        var namedUserResolver = controller.GetMethod("TryResolveNamedUserQuestion", flags)
            ?? throw new Exception("Deterministic named-user resolver was not found.");
        var namedUser = (RagChatIntent?)namedUserResolver.Invoke(null, ["Busca al usuario de Carlos Delgado"]);
        if (namedUser is not { RelationCode: "APPLICATION_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "Carlos Delgado", ListEntityOnly: false })
            throw new Exception("The named-user query must resolve without classifier-dependent wording or discard the de connector.");
        if (namedUserResolver.Invoke(null, ["Tráeme los usuarios de HINEBA"]) is not null)
            throw new Exception("An application-user list must not be captured as a named-user search.");

        var roleUserResolver = controller.GetMethod("TryResolveRoleUserQuestion", flags)
            ?? throw new Exception("Role-user question resolver was not found.");
        var roleUser = (RagChatIntent?)roleUserResolver.Invoke(null, ["El usuario vladyhm@gmail.com, ¿qué roles tiene en la aplicación EL FARO?"]);
        if (roleUser is not { RelationCode: "ROLE_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "vladyhm@gmail.com", ApplicationQuery: "ELFARO" })
            throw new Exception("The prefixed user-role question did not retain the exact email and canonical ELFARO filter.");
        var roleListingResolver = controller.GetMethod("TryResolveUserRoleListingQuestion", flags)
            ?? throw new Exception("User-role listing resolver was not found.");
        var roleListing = (RagChatIntent?)roleListingResolver.Invoke(null, ["Qué roles tiene vladyhm@gmail.com en REVANNCHA"]);
        if (roleListing is not { RelationCode: "ROLE_USER", DirectionCode: "RIGHT_TO_LEFT", SubjectQuery: "vladyhm@gmail.com", ApplicationQuery: "REVANNCHA", ListEntityOnly: false })
            throw new Exception("The email role query must resolve directly and preserve the REVANNCHA filter.");
        if (roleListingResolver.Invoke(null, ["Qué roles tiene TURNNO?"]) is not null)
            throw new Exception("An application-role catalog question must not be captured as a user-role query.");

        var roleResolver = controller.GetMethod("TryResolveRoleCatalogQuestion", flags)
            ?? throw new Exception("Application role catalog resolver was not found.");
        var roles = (RagChatIntent?)roleResolver.Invoke(null, ["¿Qué roles tiene TURNNO?"]);
        if (roles is not { RelationCode: "ROLE_DESCRIPTION", DirectionCode: "LEFT_TO_RIGHT", ApplicationQuery: "turnno", SubjectQuery: null })
            throw new Exception("The direct roles-by-application question must retain the TURNNO catalog filter.");

        if (usersResolver.Invoke(null, ["Dame las aplicaciones de HINEBA"]) is not null)
            throw new Exception("Application listing must not be mistaken for an application-user listing.");
    }

    private static void HomonymClarificationProvidesSelectableUsers()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var build = typeof(RagMarVirtualController).GetMethod("BuildHomonymClarificationPresentation", flags)
            ?? throw new Exception("Selectable homonym clarification builder was not found.");
        var intent = new RagChatIntent("query", null, "vladyhm", null)
        {
            RelationCode = "APPLICATION_USER",
            DirectionCode = "RIGHT_TO_LEFT"
        };
        var rows = new[]
        {
            new RagExplorerRow("Vladyhm", "vladyhm@gmail.com", "HINEBA", "HINEBA", "Activa", "Activa", null, null,
                "00000000-0000-4000-8000-000000000101", "00000000-0000-4000-8000-000000000201", "HINEBA"),
            new RagExplorerRow("testdeusuario", "vladyhm@hotmail.com", "HINEBA", "HINEBA", "Activa", "Activa", null, null,
                "00000000-0000-4000-8000-000000000102", "00000000-0000-4000-8000-000000000201", "HINEBA")
        };
        var presentation = (RagChatPresentation)build.Invoke(null, [intent, rows])!;
        var fragments = presentation.SelectableContent?.Items?.SelectMany(item => item).ToArray() ?? [];
        var references = fragments.Where(fragment => fragment.Entity is not null).Select(fragment => fragment.Entity!).ToArray();
        if (presentation.Kind != "clarification" || presentation.SelectionVersion != 1 ||
            references.Length != 2 || references.Any(reference => reference.EntityType != RagChatEntityType.USER) ||
            references.Select(reference => reference.EntityId).Distinct().Count() != 2 ||
            references.Select(reference => reference.DisplayLabel).Distinct(StringComparer.OrdinalIgnoreCase).Count() != 2 ||
            !references.Any(reference => reference.DisplayLabel == "vladyhm@gmail.com (Vladyhm)") ||
            !references.Any(reference => reference.DisplayLabel == "vladyhm@hotmail.com (testdeusuario)"))
            throw new Exception("Homonym clarification must expose two distinct, selectable USER identities.");
    }
    private static void RoleDescriptionQueryIsResolvedAndPresented()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var resolve = typeof(RagMarVirtualController).GetMethod("TryResolveRoleDescriptionQuestion", flags)
            ?? throw new Exception("Role-description resolver was not found.");
        var intent = (RagChatIntent?)resolve.Invoke(null, ["Dame la descripcion del ROL User"]);
        if (intent is not { RelationCode: "ROLE_DESCRIPTION", DirectionCode: "LEFT_TO_RIGHT", SubjectQuery: "user", ApplicationQuery: null })
            throw new Exception("A role-description request must resolve to the role catalog, not a user lookup.");

        var appScoped = (RagChatIntent?)resolve.Invoke(null, ["Dame la descripcion del ROL User en la aplicacion EL FARO"]);
        if (appScoped is not { RelationCode: "ROLE_DESCRIPTION", SubjectQuery: "user", ApplicationQuery: "ELFARO" })
            throw new Exception("The optional application filter must be canonicalized.");
        var appScopedAlias = (RagChatIntent?)resolve.Invoke(null, ["Dame la descripcion del ROL User en EL FARO"]);
        if (appScopedAlias is not { RelationCode: "ROLE_DESCRIPTION", SubjectQuery: "user", ApplicationQuery: "ELFARO" })
            throw new Exception("The role description resolver must accept the direct EL FARO application alias.");

        var project = typeof(RagMarVirtualController).GetMethod("ProjectAnswer", flags)
            ?? throw new Exception("Answer projector was not found.");
        var rows = new[]
        {
            new RagExplorerRow("User", "1", null, null, null, null, "Rol para uso del público de la aplicación", null, "1", null, "El Faro"),
            new RagExplorerRow("User", "2", null, null, null, null, "Rol público de otra aplicación", null, "2", null, "HINEBA")
        };
        var response = (RagChatPresentation)project.Invoke(null, [intent!, rows])!;
        if (response.Heading != "Descripciones de roles" || response.Groups is not { Count: 2 } groups ||
            groups[0].CommonAttributes != "Descripción: Rol para uso del público de la aplicación" ||
            groups[1].CommonAttributes != "Descripción: Rol público de otra aplicación" ||
            groups.Any(group => group.Items.Count != 0))
            throw new Exception("The answer must show the role description once per application-specific role.");

        var rolesByUser = (RagChatPresentation)project.Invoke(null, [new RagChatIntent("query", null, null, null)
        {
            RelationCode = "ROLE_USER", DirectionCode = "RIGHT_TO_LEFT"
        }, new[] { new RagExplorerRow("Vladimir", "vladyhm@example.test", "ADMIN", "ADMIN", null, null, "Rol para uso del público de la aplicación", null, "u1", "r1", "TURNNO") }])!;
        if (rolesByUser.Groups is not { Count: 1 } roleGroups ||
            roleGroups[0].CommonAttributes is not null ||
            roleGroups[0].Items is not [var roleItem] ||
            !roleItem.Contains("Descripción: Rol para uso del público de la aplicación", StringComparison.Ordinal) ||
            roleItem.Contains("Estado de los resultados", StringComparison.Ordinal))
            throw new Exception("Role results must retain their content and omit empty result-state headings.");

        var roleReference = rolesByUser.SelectableContent?.Groups?.FirstOrDefault()?.Items.FirstOrDefault()?.FirstOrDefault()?.Entity;
        if (roleReference is not { EntityType: RagChatEntityType.ROLE, DisplayLabel: "ADMIN-TURNNO", InsertionText: "ADMIN-TURNNO" } ||
            roleReference.EntityId == Guid.Empty)
            throw new Exception("Selecting a role must expose its application-scoped box and insertion label.");
    }

    private static void PresentationUsesSafeGrouping()
    {
        var method = typeof(RagMarVirtualController).GetMethod("ProjectAnswer", BindingFlags.NonPublic | BindingFlags.Static)!;
        var intent = new RagChatIntent("query", null, null, null) { RelationCode = "APPLICATION_SCREEN" };
        var rows = new[]
        {
            new RagExplorerRow("Mismo nombre", "APP_A", "Inventario", "INV", "Activa", "Activa", "/inventario", null, "a", "1"),
            new RagExplorerRow("Mismo nombre", "APP_A", "Inventario", "INV2", "Activa", "Inactiva", "/inventario-2", null, "a", "2"),
            new RagExplorerRow("Mismo nombre", "APP_B", "Caja", "CAJA", "Activa", "Activa", "/caja", null, "b", "3")
        };
        RagChatPresentation Project(RagChatIntent request, RagExplorerRow[] input) =>
            (RagChatPresentation)method.Invoke(null, [request, input])!;

        var result = Project(intent, rows);
        if (result.Groups is not { Count: 2 } groups || groups[0].Items.Count != 2 ||
            groups[0].CommonAttributes is not null || groups[1].CommonAttributes is not null ||
            groups.Any(group => group.Heading.Contains("(Activa)", StringComparison.OrdinalIgnoreCase)) ||
            groups.SelectMany(group => group.Items).Any(item => item.Contains(" · Activa", StringComparison.OrdinalIgnoreCase)) ||
            !groups[0].Items[1].Contains("Inactiva") || groups.SelectMany(g => g.Items).Any(i => i.Contains('/')))
            throw new Exception("Grouping, states or default field filtering differed from the contract.");

        var detailed = Project(intent with { IncludeCodes = true, IncludeRoutes = true }, rows);
        if (!detailed.Groups![0].Items[0].Contains("(INV)") || !detailed.Groups[0].Items[0].Contains("/inventario"))
            throw new Exception("Permitted requested screen details were omitted.");

        if (Project(intent, []) is not { Kind: "empty", Groups: null, Items: null })
            throw new Exception("Empty response should have no result heading groups.");

        var usersIntent = new RagChatIntent("query", null, null, null)
        {
            RelationCode = "APPLICATION_USER", DirectionCode = "LEFT_TO_RIGHT"
        };
        var users = Project(usersIntent,
        [new RagExplorerRow("HINEBA", "HINEBA", "Humberto", "gerencia@hineba.com", "Activa", "Activa", null, null)]);
        if (users.Groups is not { Count: 1 } userGroups || userGroups[0].Items is not ["gerencia@hineba.com (Humberto)"])
            throw new Exception("User results must use UserName followed by Name in parentheses.");
    }

    private static void ApplicationListUsesPluralRelatedEntity()
    {
        var intent = new RagChatIntent("query", null, null, null)
        {
            RelationCode = "APPLICATION_USER", DirectionCode = "LEFT_TO_RIGHT", ListEntityOnly = true
        };
        var rows = new[] { new RagExplorerRow("HINEBA", "HINEBA", "Usuario demo", "demo", "Activa", "Activa", null, null) };
        var method = typeof(RagMarVirtualController).GetMethod("FormatAnswer", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Answer formatter was not found.");
        var answer = (string?)method.Invoke(null, [intent, rows]) ?? string.Empty;
        if (!answer.Contains("¿De cuál quieres consultar usuarios?", StringComparison.Ordinal))
            throw new Exception("The application list follow-up must refer to users in plural.");
    }
    private static void ExpiredContextIsIgnored()
    {
        var context = new RagChatContext("ROLE_USER", "RIGHT_TO_LEFT", "Vladimir", null, null, false, DateTime.UtcNow.AddSeconds(-1));
        if (Resolve("Roles", context) is not null) throw new Exception("Expired context was reused.");
    }

    private static RagChatIntent? Resolve(string question, RagChatContext context)
    {
        var method = typeof(RagMarVirtualController).GetMethod("TryFollowUp", BindingFlags.NonPublic | BindingFlags.Static)
            ?? throw new Exception("Followup resolver was not found.");
        return (RagChatIntent?)method.Invoke(null, [question, context]);
    }
}


