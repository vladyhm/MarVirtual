from pathlib import Path
import shutil
root=Path('D:/Proyectos/API_dev');api=root/'Mantarraya.Auth.Api';staged=Path(__file__).parent
shutil.copyfile(staged/'RagChatCatalogLanguage.cs',api/'Services/RagChatCatalogLanguage.cs')
p=api/'Models/RagMarVirtual/RagChatContracts.cs';s=p.read_text(encoding='utf-8-sig')
anchor='public sealed record RagChatIntent(string Intent, string? ApplicationCode, string? SubjectQuery, string? ScreenQuery)\n{'
assert anchor in s
s=s.replace(anchor,anchor+'\n    public RagChatEntityType? CatalogEntityType { get; init; }',1)
p.write_text(s,encoding='utf-8')
p=api/'Data/RagMarVirtualRepository.cs';s=p.read_text(encoding='utf-8-sig')
anchor='    public async Task<IReadOnlyList<RagExplorerRow>> ExploreAsync'
i=s.index(anchor)
new='''    public async Task<IReadOnlyList<RagExplorerRow>> ListEntitiesAsync(Guid userId, Guid appId, RagChatEntityType entityType, CancellationToken ct)
    {
        if (!Enum.IsDefined(entityType)) throw new ArgumentOutOfRangeException(nameof(entityType));
        await using var db = CreateConnection(); await db.OpenAsync(ct);
        var rows = await db.QueryAsync<RagExplorerRow>(new CommandDefinition("MARVIRTUAL.Chat_ListEntities",
            new { OperatorUserId = userId, OperatorApplicationId = appId, EntityType = entityType.ToString() },
            commandType: CommandType.StoredProcedure, cancellationToken: ct));
        return rows.AsList();
    }

'''
s=s[:i]+new+s[i:];p.write_text(s,encoding='utf-8')
p=api/'Controllers/Rag/RagMarVirtualController.cs';s=p.read_text(encoding='utf-8-sig')
s=s.replace('        TryResolveVisibilityDiagnosisQuestion(question)','        TryResolveExplicitCatalogQuestion(question)\n        ?? TryResolveVisibilityDiagnosisQuestion(question)',1)
s=s.replace('        ?? TryResolveCompanyApplicationsQuestion(question)','        ?? TryResolveApplicationCompaniesQuestion(question)\n        ?? TryResolveCompanyApplicationsQuestion(question)',1)
start=s.index('    private static RagChatIntent? TryResolveEntityCatalogListingQuestion')
end=s.index('    private static RagChatIntent? TryResolveRoleUserQuestion',start)
s=s[:start]+'''    private static RagChatIntent? TryResolveExplicitCatalogQuestion(string question) =>
        RagChatCatalogLanguage.Parse(question) is { IsExplicit: true } catalog ? catalog.ToIntent() : null;

    private static RagChatIntent? TryResolveEntityCatalogListingQuestion(string question) =>
        RagChatCatalogLanguage.Parse(question)?.ToIntent();
'''+s[end:]
start=s.index('    private static IEnumerable<string> EntityTokens')
end=s.index('    private static bool QuestionMentionsEntity',start)
s=s[:start]+'''    private static IEnumerable<string> EntityTokens(string entity) => RagChatCatalogLanguage.AliasesForName(entity);

'''+s[end:]
anchor='            intent = WithRequestedDetails(intent, question);'
branch='''            if (intent.CatalogEntityType is { } catalogType)
            {
                var catalogRows = await _repository.ListEntitiesAsync(userId, appId, catalogType, ct);
                var catalogPresentation = ProjectAnswer(WithRequestedDetails(intent, question), catalogRows);
                return await SaveAnswer(userId, appId, request.ConversationId, question,
                    PresentationText(catalogPresentation), intent.RelationCode, intent, ct, catalogPresentation);
            }
'''
assert anchor in s;s=s.replace(anchor,branch+anchor,1)
anchor='        var term = question.Trim().TrimEnd(\'.\', \'?\', \'!\').Trim();'
assert anchor in s;s=s.replace(anchor,'''        if (RagChatCatalogLanguage.Parse(question) is { IsExplicit: true }) return null;
'''+anchor,1)
anchor='        if (context.RelationCode == "USER_VISIBLE_SCREENS" && string.IsNullOrWhiteSpace(context.SubjectQuery) &&'
assert anchor in s;s=s.replace(anchor,'''        // Un alias de catálogo sin seguimiento aprobado no es un nombre seleccionado.
        if (RagChatCatalogLanguage.Parse(question) is not null) return null;
'''+anchor,1)
anchor='    private static RagChatIntent? TryResolveCompanyApplicationsQuestion(string question)'
i=s.index(anchor)
new='''    private static RagChatIntent? TryResolveApplicationCompaniesQuestion(string question)
    {
        var normalized = RagChatCatalogLanguage.Normalize(question);
        var companies = RagChatCatalogLanguage.For(RagChatEntityType.COMPANY);
        var applications = RagChatCatalogLanguage.For(RagChatEntityType.APPLICATION);
        var companyAlias = string.Join("|", companies.SingularAliases.Concat(companies.PluralAliases).Select(Regex.Escape));
        var appAlias = string.Join("|", applications.SingularAliases.Select(Regex.Escape));
        var match = Regex.Match(normalized, @"^(?:(?:dame|muestra|muestrame|lista|listame|trae|traeme)\\s+)?(?:(?:las|la)\\s+)?(?:"+companyAlias+@")\\s+(?:de|en)\\s+(?:(?:la|el)\\s+)?(?:"+appAlias+@")\\s+(?<application>.+)$");
        if (!match.Success) return null;
        var application = match.Groups["application"].Value.Trim();
        if (application.Length is 0 or > 100) return null;
        return new("query", null, null, null)
        {
            RelationCode = "COMPANY_APPLICATION", DirectionCode = "RIGHT_TO_LEFT",
            ApplicationQuery = CanonicalizeApplicationQuery(application)
        };
    }

'''
s=s[:i]+new+s[i:]
old='        var company = match.Groups["company"].Value.Trim().TrimEnd(\'.\', \'?\', \'!\');'
assert old in s;s=s.replace(old,old+'''\n        company = Regex.Replace(company, @"^(?:(?:la|el)\\s+)?(?:compania|empresa)\\s+", "", RegexOptions.CultureInvariant);''',1)
p.write_text(s,encoding='utf-8')
p=api/'Controllers/Rag/RagMarVirtualPresentation.cs';s=p.read_text(encoding='utf-8-sig')
anchor='        if (intent.RelationCode is "USER_EMAIL" or "USER_PHONE")'
new='''        if (intent.CatalogEntityType is { } catalogType)
        {
            var definition = Mantarraya.Auth.Api.Services.RagChatCatalogLanguage.For(catalogType);
            return AddSelectableContent(new("results", $"{definition.Plural} disponibles",
                Items: ProjectItems(rows, intent, definition.Name, useLeft: true)), intent, rows);
        }

'''
assert anchor in s;s=s.replace(anchor,new+anchor,1)
p.write_text(s,encoding='utf-8')
