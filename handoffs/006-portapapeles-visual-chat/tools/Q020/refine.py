from pathlib import Path
import shutil
api=Path('D:/Proyectos/API_dev/Mantarraya.Auth.Api')
shutil.copyfile(Path(__file__).parent/'FoundryRagChatIntentClassifier.cs',api/'Services/FoundryRagChatIntentClassifier.cs')
p=api/'Program.cs'; s=p.read_text(encoding='utf-8-sig')
if 'builder.Services.AddHttpContextAccessor();' not in s: s=s.replace('builder.Services.AddSingleton<Azure.Core.TokenCredential>', 'builder.Services.AddHttpContextAccessor();\nbuilder.Services.AddSingleton<Azure.Core.TokenCredential>')
p.write_text(s,encoding='utf-8')
p=api/'Controllers/Rag/RagMarVirtualController.cs'; s=p.read_text(encoding='utf-8-sig')
s=s.replace('        if(Request.QueryString.HasValue)return BadRequest', '        if (HttpContext.RequestServices?.GetService<IHostEnvironment>()?.IsDevelopment() == true) Response.Headers["X-Faro-Agent-Calls"] = "0";\n        if(Request.QueryString.HasValue)return BadRequest',1)
s=s.replace('HasIncompleteExplicitUserIdentifier(effectiveQuestion, intent) || !IsGroundedIntent(question, intent)', 'HasIncompleteExplicitUserIdentifier(effectiveQuestion, intent) || !PreservesAgentIdentifiers(question, effectiveQuestion, intent)')
anchor='    private static bool IsGroundedIntent(string question, RagChatIntent intent)'
method='''    private static bool PreservesAgentIdentifiers(string original, string reformulated, RagChatIntent intent)
    {
        foreach (Match email in ExplicitEmail.Matches(original))
            if (!reformulated.Contains(email.Value, StringComparison.Ordinal) ||
                !string.Equals(intent.SubjectQuery?.Trim(), email.Value, StringComparison.OrdinalIgnoreCase)) return false;
        foreach (var app in new[] { "ELFARO", "HINEBAAPP", "HINEBA", "REVANNCHA", "TPREFACCIONES", "TURNNO" })
            if (Regex.IsMatch(original, $@"\\b{Regex.Escape(app)}\\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant) &&
                !string.Equals(CanonicalizeApplicationQuery(intent.ApplicationQuery), app, StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(CanonicalizeApplicationQuery(intent.CompanyQuery), app, StringComparison.OrdinalIgnoreCase)) return false;
        if (Regex.IsMatch(original, @"\\bel\\s*faro\\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant) &&
            !string.Equals(CanonicalizeApplicationQuery(intent.ApplicationQuery), "ELFARO", StringComparison.OrdinalIgnoreCase)) return false;
        return IsGroundedIntent(original, intent);
    }

'''
s=s.replace(anchor,method+anchor)
p.write_text(s,encoding='utf-8')
