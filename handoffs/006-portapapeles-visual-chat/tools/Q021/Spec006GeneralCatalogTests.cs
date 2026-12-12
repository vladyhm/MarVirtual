using System.Reflection;
using Mantarraya.Auth.Api.Controllers.Rag;
using Mantarraya.Auth.Api.Models.RagMarVirtual;
using Mantarraya.Auth.Api.Services;

internal static class Spec006GeneralCatalogTests
{
    public static IEnumerable<(string Name, Action Test)> All =>
    [
        ("SPEC006 Q021 common patterns and aliases map six explicit global catalogs", PatternMatrix),
        ("SPEC006 Q021 catalog aliases have whole-word boundaries and preserve filters", Negatives),
        ("SPEC006 Q021 explicit catalogs outrank contextual selection without losing approved followups", ContextPrecedence),
        ("SPEC006 Q021 general catalogs project all six typed selectable entities", PresentationContract)
    ];
    private static void PatternMatrix()
    {
        var prefixes=new[]{"tráeme","traime","dame","dime","pásame","muéstrame","enséñame","lístame","enumérame","quiero ver","lista de","catálogo de"};
        foreach(var definition in RagChatCatalogLanguage.Entities)
        foreach(var alias in definition.SingularAliases.Concat(definition.PluralAliases))
        {
            var questions=prefixes.Select(prefix=>$"{prefix} {alias}").Concat(new[]{
                $"¿Qué {alias} tenemos?",$"¿Cuáles son {alias}?",$"¿Con qué {alias} contamos?",$"{alias} disponibles"});
            foreach(var q in questions)
            foreach(var variant in new[]{q,q.ToUpperInvariant(),q.Replace("á","a").Replace("é","e").Replace("í","i").Replace("ó","o").Replace("ñ","n")})
            {
                var request=RagChatCatalogLanguage.Parse(variant) ?? throw new Exception("Pattern missed: "+variant);
                var intent=request.ToIntent();
                if(request.Entity.Type!=definition.Type || !request.IsExplicit || intent.CatalogEntityType!=definition.Type ||
                    !intent.ListEntityOnly || intent.SubjectQuery is not null || intent.ApplicationQuery is not null || intent.CompanyQuery is not null)
                    throw new Exception("Catalog scope changed for "+variant);
            }
            foreach(var plural in definition.PluralAliases)
                if(RagChatCatalogLanguage.Parse(plural) is not { IsExplicit:false } bare || bare.Entity.Type!=definition.Type)
                    throw new Exception("Bare plural not recognized: "+plural);
        }
    }
    private static void Negatives()
    {
        foreach(var question in new[]{"permisos","dame permisos","dame superusuarios","dame los rolesextra","lista de appstore",
            "dame las aplicaciones de HINEBA","dame los usuarios de HINEBA","dame los roles de TURNNO",
            "dame las pantallas de HINEBA","compañías de la aplicación TURNNO","aplicaciones de la compañía HINEBA"})
            if(RagChatCatalogLanguage.Parse(question) is not null) throw new Exception("Generic catalog captured filter or partial alias: "+question);
        foreach(var singular in RagChatCatalogLanguage.Entities.SelectMany(x=>x.SingularAliases))
            if(RagChatCatalogLanguage.Parse(singular) is not null) throw new Exception("Bare singular must not become automatic global catalog.");
        var forward=Resolve("Dame las aplicaciones de la compañía HINEBA",null)!;
        var backward=Resolve("Compañías de la aplicación TURNNO",null)!;
        if(forward.CatalogEntityType is not null || forward.RelationCode!="COMPANY_APPLICATION" || forward.DirectionCode!="LEFT_TO_RIGHT" ||
            !string.Equals(forward.CompanyQuery,"HINEBA",StringComparison.OrdinalIgnoreCase) ||
            backward.CatalogEntityType is not null || backward.DirectionCode!="RIGHT_TO_LEFT" || backward.ApplicationQuery!="turnno")
            throw new Exception("Company/application relationship filters or direction changed.");
    }
    private static void ContextPrecedence()
    {
        var userContext=new RagChatContext("APPLICATION_USER","RIGHT_TO_LEFT","qa@example.test",null,"HINEBA",false,DateTime.UtcNow.AddMinutes(5));
        var listContext=userContext with{ListEntityOnly=true};
        foreach(var context in new RagChatContext?[]{null,userContext,listContext,userContext with{ExpiresAtUtc=DateTime.UtcNow.AddMinutes(-1)}})
        foreach(var entity in RagChatCatalogLanguage.Entities)
        {
            var intent=Resolve("Dame "+entity.Plural,context)!;
            if(intent.CatalogEntityType!=entity.Type || intent.SubjectQuery is not null || intent.ApplicationQuery is not null || intent.CompanyQuery is not null)
                throw new Exception("Explicit global catalog inherited selection/context filters.");
        }
        foreach(var followup in new[]{("Roles","ROLE_USER"),("Dispositivos","USER_DEVICE"),("Pantallas","USER_VISIBLE_SCREENS")})
        {
            var intent=Resolve(followup.Item1,userContext)!;
            if(intent.CatalogEntityType is not null || intent.RelationCode!=followup.Item2 || intent.SubjectQuery!=userContext.SubjectQuery || intent.ApplicationQuery!="HINEBA")
                throw new Exception("Approved followup lost contextual scope.");
        }
        var all=Resolve("Todas",userContext)!;
        if(all.CatalogEntityType is not null || all.RelationCode!=userContext.RelationCode || all.SubjectQuery!=userContext.SubjectQuery)
            throw new Exception("All-followup changed its relation.");
        var companies=Resolve("Empresas",listContext)!;
        if(companies.CatalogEntityType!=RagChatEntityType.COMPANY) throw new Exception("Alias without approved followup was treated as selected name.");
        var withoutContext=Resolve("Roles",null)!;
        if(withoutContext.CatalogEntityType!=RagChatEntityType.ROLE) throw new Exception("Bare plural without context did not become global.");
    }
    private static void PresentationContract()
    {
        foreach(var definition in RagChatCatalogLanguage.Entities)
        {
            var intent=new RagChatCatalogLanguage.Request(definition,true).ToIntent();
            var rows=new[]{new RagExplorerRow("Synthetic",definition.Type==RagChatEntityType.USER?"qa@example.test":"QA_CODE",null,null,"Activa",null,null,null,"123",null,"QAAPP")};
            var method=typeof(RagMarVirtualController).GetMethod("ProjectAnswer",BindingFlags.NonPublic|BindingFlags.Static)!;
            var presentation=(RagChatPresentation)method.Invoke(null,[intent,rows])!;
            var reference=presentation.SelectableContent?.Items?.Single().Single().Entity;
            if(presentation.Items?.Count!=1 || reference?.EntityType!=definition.Type || reference.EntityId==Guid.Empty || reference.EntityId.ToString()=="123")
                throw new Exception("Catalog selection projection invalid for "+definition.Type);
        }
    }
    private static RagChatIntent? Resolve(string question,RagChatContext? context) =>
        (RagChatIntent?)typeof(RagMarVirtualController).GetMethod("ResolveDeterministicIntent",BindingFlags.NonPublic|BindingFlags.Static)!.Invoke(null,[question,context]);
}
