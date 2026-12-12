using System.Reflection;
using Mantarraya.Auth.Api.Controllers.Rag;
using Mantarraya.Auth.Api.Models.RagMarVirtual;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

internal static class Spec010ScreenRegistrationContractTests
{
    private static int _passed;
    private static int _failed;

    public static int Run(string apiRoot)
    {
        _passed = 0; _failed = 0;
        RequestShapeCases();
        EndpointPolicyCases();
        SourceContractCases(apiRoot);
        Console.WriteLine($"SPEC010 screen registration contract: {_passed} passed, {_failed} failed (model/source only; no SQL/API calls).");
        return _failed == 0 ? 0 : 1;
    }

    private static void RequestShapeCases()
    {
        var conversation = Guid.NewGuid(); var view = Guid.NewGuid(); var operation = Guid.NewGuid();
        Check("open-valid", new ScreenRegistrationOpenRequest(Guid.NewGuid()).HasValidShape());
        Check("open-first-capture-revision-one-valid", Capture("APPLICATION", Guid.NewGuid().ToString()).HasValidShape());
        Check("open-empty-key-rejected", !new ScreenRegistrationOpenRequest(Guid.Empty).HasValidShape());
        Check("view-valid", new ScreenRegistrationViewRequest(conversation, view, operation).HasValidShape());
        Check("capture-application-guid", Capture("APPLICATION", Guid.NewGuid().ToString()).HasValidShape());
        Check("capture-code-limit-80", Capture("CODE", new string('x', 80)).HasValidShape());
        Check("capture-code-over-limit", !Capture("CODE", new string('x', 81)).HasValidShape());
        Check("capture-route-limit-200", Capture("ROUTE", new string('/', 200)).HasValidShape());
        Check("capture-route-over-limit", !Capture("ROUTE", new string('/', 201)).HasValidShape());
        Check("capture-title-limit-120", Capture("TITLE", new string('x', 120)).HasValidShape());
        Check("capture-skip-title-null", Capture("SKIP_TITLE", null).HasValidShape());
        Check("capture-skip-sort-null", Capture("SKIP_SORT_ORDER", null).HasValidShape());
        Check("capture-sort-integer", Capture("SORT_ORDER", "0").HasValidShape());
        Check("capture-sort-invalid", !Capture("SORT_ORDER", "first").HasValidShape());
        Check("capture-skip-with-value-rejected", !Capture("SKIP_TITLE", "x").HasValidShape());
        Check("capture-unknown-field-rejected", !Capture("application", Guid.NewGuid().ToString()).HasValidShape());
        Check("capture-revision-zero-rejected", !new ScreenRegistrationCaptureRequest(conversation, view, operation, 0, "CODE", "A").HasValidShape());
        Check("action-revision-required", new ScreenRegistrationActionRequest(conversation, view, operation, 1).HasValidShape());
        Check("status-valid", new ScreenRegistrationStatusRequest(operation).HasValidShape());
        Check("cancel-valid", new ScreenRegistrationCancelRequest(conversation, view, operation).HasValidShape());
        Check("selector-search-valid", new ScreenApplicationSearchRequest("HINEBA").HasValidShape());
        Check("selector-search-empty-rejected", !new ScreenApplicationSearchRequest(" ").HasValidShape());
        Check("selector-search-over-limit-rejected", !new ScreenApplicationSearchRequest(new string('x', 101)).HasValidShape());
    }

    private static ScreenRegistrationCaptureRequest Capture(string field, string? value) =>
        new(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), 1, field, value);

    private static void EndpointPolicyCases()
    {
        var type = typeof(RagMarVirtualScreenRegistrationController);
        var route = type.GetCustomAttribute<RouteAttribute>();
        var authorize = type.GetCustomAttribute<AuthorizeAttribute>();
        Check("controller-route-versioned", route?.Template == "api/RAG-MarVirtual/screen-registration/v1");
        Check("controller-uses-faro-admin-policy", authorize?.Policy == Mantarraya.Auth.Api.Services.RagMarVirtualAccessPolicy.Name);
        foreach (var name in new[] { "Open", "View", "Capture", "Confirm", "Status", "Cancel" })
        {
            var method = type.GetMethod(name);
            Check($"{name.ToLowerInvariant()}-post-route", method?.GetCustomAttribute<HttpPostAttribute>() is not null);
        }
        var selectorType = typeof(RagMarVirtualApplicationSelectorController);
        Check("selector-route-versioned", selectorType.GetCustomAttribute<RouteAttribute>()?.Template == "api/RAG-MarVirtual/application-selector/v1");
        Check("selector-uses-faro-admin-policy", selectorType.GetCustomAttribute<AuthorizeAttribute>()?.Policy == Mantarraya.Auth.Api.Services.RagMarVirtualAccessPolicy.Name);
        Check("selector-search-post-route", selectorType.GetMethod("Search")?.GetCustomAttribute<HttpPostAttribute>()?.Template == "search");
    }

    private static void SourceContractCases(string apiRoot)
    {
        var repository = File.ReadAllText(Path.Combine(apiRoot, "Mantarraya.Auth.Api", "Data", "ScreenRegistrationRepository.cs"));
        var controller = File.ReadAllText(Path.Combine(apiRoot, "Mantarraya.Auth.Api", "Controllers", "Rag", "RagMarVirtualScreenRegistrationController.cs"));
        var models = File.ReadAllText(Path.Combine(apiRoot, "Mantarraya.Auth.Api", "Models", "RagMarVirtual", "ScreenRegistrationContracts.cs"));
        var selector = File.ReadAllText(Path.Combine(apiRoot, "Mantarraya.Auth.Api", "Controllers", "Rag", "RagMarVirtualApplicationSelectorController.cs"));
        foreach (var procedure in new[]
        {
            "ScreenRegistration_Open", "ScreenRegistration_Capture", "ScreenRegistration_View",
            "ScreenRegistration_Confirm", "ScreenRegistration_Status", "ScreenRegistration_Cancel"
        }) Check($"repository-calls-{procedure}", repository.Contains($"MARVIRTUAL.{procedure}", StringComparison.Ordinal));
        Check("repository-uses-parameterized-stored-procedure", repository.Contains("commandType: CommandType.StoredProcedure", StringComparison.Ordinal));
        Check("repository-sends-identity-and-session-claims", repository.Contains("OperatorUserId = userId", StringComparison.Ordinal) && repository.Contains("SessionApplicationId = sessionApplicationId", StringComparison.Ordinal));
        Check("controller-does-not-trust-request-actor", !models.Contains("UserId", StringComparison.Ordinal) && !models.Contains("SessionApplicationId", StringComparison.Ordinal));
        Check("controller-validates-elfaro-session-context", controller.Contains("applicationCode") && controller.Contains("\"ELFARO\"", StringComparison.Ordinal));
        Check("controller-maps-duplicate-and-unknown-confirm", controller.Contains("CODE_ALREADY_EXISTS", StringComparison.Ordinal) && controller.Contains("OPERATION_UNKNOWN", StringComparison.Ordinal));
        Check("controller-status-not-found-is-not-cancelled", controller.Contains("\"NOT_FOUND\"", StringComparison.Ordinal) && !controller.Contains("StatusCode(200, new ScreenRegistrationApiError(\"CANCELLED\"", StringComparison.Ordinal));
        Check("selector-calls-dedicated-search-method", repository.Contains("SearchActiveApplicationsAsync", StringComparison.Ordinal));
        Check("selector-repository-calls-dedicated-sp", repository.Contains("MARVIRTUAL.ScreenRegistration_SearchApplications", StringComparison.Ordinal));
        Check("selector-controller-enforces-policy", selector.Contains("RagMarVirtualAccessPolicy.Allows(User)", StringComparison.Ordinal));
    }

    private static void Check(string name, bool condition)
    {
        if (condition) { _passed++; return; }
        _failed++;
        Console.Error.WriteLine($"FAIL {name}");
    }
}
