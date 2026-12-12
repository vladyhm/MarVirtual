using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using Mantarraya.Auth.Api.Models.RagMarVirtual;

namespace Mantarraya.Auth.Api.Services;

/// <summary>Vocabulario de catálogos. Nunca reescribe nombres/IDs de consultas filtradas.</summary>
public static class RagChatCatalogLanguage
{
    public sealed record Definition(RagChatEntityType Type, string Name, string Plural, string Relation, string Direction,
        string[] SingularAliases, string[] PluralAliases);
    public sealed record Request(Definition Entity, bool IsExplicit)
    {
        public RagChatIntent ToIntent() => new("query", null, null, null)
        {
            RelationCode = Entity.Relation, DirectionCode = Entity.Direction,
            CatalogEntityType = Entity.Type, ListEntityOnly = true
        };
    }
    public static IReadOnlyList<Definition> Entities { get; } = new Definition[]
    {
        new(RagChatEntityType.COMPANY,"Compañía","Compañías","COMPANY_APPLICATION","LEFT_TO_RIGHT",["compania","empresa"],["companias","empresas"]),
        new(RagChatEntityType.APPLICATION,"Aplicación","Aplicaciones","COMPANY_APPLICATION","RIGHT_TO_LEFT",["aplicacion","app"],["aplicaciones","apps"]),
        new(RagChatEntityType.SCREEN,"Pantalla","Pantallas","APPLICATION_SCREEN","RIGHT_TO_LEFT",["pantalla","vista"],["pantallas","vistas"]),
        new(RagChatEntityType.ROLE,"Rol","Roles","ROLE_DESCRIPTION","LEFT_TO_RIGHT",["rol"],["roles"]),
        new(RagChatEntityType.USER,"Usuario","Usuarios","APPLICATION_USER","RIGHT_TO_LEFT",["usuario","cuenta"],["usuarios","cuentas"]),
        new(RagChatEntityType.DEVICE,"Dispositivo","Dispositivos","USER_DEVICE","RIGHT_TO_LEFT",["dispositivo","dispositivo registrado"],["dispositivos","dispositivos registrados"])
    };
    public static IEnumerable<string> AliasesForName(string name) => Entities.FirstOrDefault(x => x.Name == name) is { } entity
        ? entity.SingularAliases.Concat(entity.PluralAliases) : [Normalize(name)];
    public static Definition For(RagChatEntityType type) => Entities.Single(x => x.Type == type);
    public static string Normalize(string text)
    {
        var value = new string(text.Normalize(NormalizationForm.FormD)
            .Where(c => CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark).ToArray()).ToLowerInvariant();
        return Regex.Replace(Regex.Replace(value,@"[¿?¡!.,;:]+"," "),@"\s+"," ").Trim();
    }
    public static Request? Parse(string question)
    {
        var normalized = Normalize(question);
        foreach (var entity in Entities)
        {
            var plurals = "(?:"+string.Join("|",entity.PluralAliases.Select(Regex.Escape))+")";
            if (Regex.IsMatch(normalized,@"^(?:(?:los|las)\s+)?"+plurals+"$",RegexOptions.CultureInvariant)) return new(entity,false);
            if (Regex.IsMatch(normalized,@"^(?:todos|todas)\s+(?:(?:los|las)\s+)?"+plurals+"$",RegexOptions.CultureInvariant)) return new(entity,true);
            if (entity.SingularAliases.Contains(normalized, StringComparer.Ordinal)) continue;
            var aliases = string.Join("|",entity.SingularAliases.Concat(entity.PluralAliases).OrderByDescending(x => x.Length).Select(Regex.Escape));
            var noun = "(?:"+aliases+")";
            const string articles = @"(?:(?:todos?|todas?)\s+)?(?:(?:el|la|los|las)\s+)?";
            const string suffix = @"(?:\s+(?:que tenemos|registrad[oa]s?|disponibles?|activ[oa]s?))?";
            var patterns = new[]
            {
                @"^(?:trae(?:me)?|traime|dame|dime|pasame|muestra(?:me)?|ensename|lista(?:me)?|enumerame|quiero ver|lista de|catalogo de)\s+"+articles+noun+suffix+"$",
                @"^que\s+"+articles+noun+@"\s+tenemos$",
                @"^cuales son\s+"+articles+noun+suffix+"$",
                @"^con que\s+"+noun+@"\s+contamos$",
                "^"+articles+noun+@"\s+(?:disponibles?|registrad[oa]s?|activ[oa]s?)$"
            };
            if (patterns.Any(pattern => Regex.IsMatch(normalized,pattern,RegexOptions.CultureInvariant))) return new(entity,true);
        }
        return null;
    }
}
