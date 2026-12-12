[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$CandidateSha256)

$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$base='http://localhost:4200'
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case48-direction-20261204.json'
$report=[ordered]@{
    StartedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    CandidateSha256=$CandidateSha256
    Target='Angular proxy -> Mantarraya DEV API'
    Case='48 follow-up USER + explicit application'
    LoginStatus=$null
    HttpStatus=$null
    Intent=$null
    AgentCalls=$null
    PresentationKind=$null
    GroupCount=0
    ItemCount=0
    ExpectedRoleVisible=$false
    ExpectedApplicationVisible=$false
    AnswerSha256=$null
    LogoutStatus=$null
    Result='BLOCKED'
}
$access=$null; $refresh=$null; $secretText=$null
try {
    $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
    $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
    $values=@{}
    foreach($line in ([regex]::Split($section.Groups['body'].Value,'\r?\n'))) {
        if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}
    }
    if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
    $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
    $report.LoginStatus=[int]$login.StatusCode
    if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
    $tokens=$login.Content|ConvertFrom-Json
    $access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
    if(-not $access){throw 'QA_TOKEN_UNAVAILABLE'}
    $secretText=$null;$values.Clear();$tokens=$null;$login=$null

    $question='¿Qué roles tiene qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA App A?'
    $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
    $report.HttpStatus=[int]$response.StatusCode
    $data=$response.Content|ConvertFrom-Json
    $report.Intent=[string]$data.intent
    $calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
    if([string]::IsNullOrEmpty($calls)){$calls='0'}
    $report.AgentCalls=$calls
    $report.PresentationKind=[string]$data.presentation.kind
    $groups=@($data.presentation.groups)
    $report.GroupCount=$groups.Count
    $report.ItemCount=@($groups|ForEach-Object{@($_.items).Count}|Measure-Object -Sum).Sum
    $serialized=$response.Content
    $report.ExpectedRoleVisible=$serialized.Contains('SPEC006CHAT68QA_ADMIN')
    $report.ExpectedApplicationVisible=$serialized.Contains('SPEC006CHAT68QA App A') -or $serialized.Contains('SPEC006CHAT68QA_APP_A')
    $hash=[Security.Cryptography.SHA256]::Create()
    try{$report.AnswerSha256=[Convert]::ToHexString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes([string]$data.answer)))}finally{$hash.Dispose()}
    $pass=$report.HttpStatus -eq 200 -and $report.Intent -eq 'ROLE_USER' -and $report.AgentCalls -eq '0' -and
        $report.PresentationKind -eq 'results' -and $report.GroupCount -eq 1 -and $report.ItemCount -eq 1 -and
        $report.ExpectedRoleVisible -and $report.ExpectedApplicationVisible
    $report.Result=if($pass){'PASS_API_FOCAL'}else{'FAIL'}
} catch {
    $report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name
} finally {
    if($refresh){
        try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}
        catch{$report.LogoutStatus='UNVERIFIED'}
    }
    $access=$null;$refresh=$null;$secretText=$null
    $report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    $report|ConvertTo-Json -Depth 6|Set-Content -LiteralPath $evidence -Encoding utf8
    $report|ConvertTo-Json -Depth 6
}
if($report.Result -ne 'PASS_API_FOCAL'){exit 1}
