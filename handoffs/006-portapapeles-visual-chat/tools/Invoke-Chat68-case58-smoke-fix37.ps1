[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidatePattern('^[A-Fa-f0-9]{64}$')][string]$CandidateSha256,
    [string]$BaseUrl = 'http://127.0.0.1:15009'
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence = Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case58-fix37-api-smoke-20261206.json'
if (Test-Path -LiteralPath $evidence) { throw 'Evidence already exists; refusing to overwrite.' }
$report = [ordered]@{
    spec='SPEC006'; block='Chat68'; caseId='58'; candidateSha256=$CandidateSha256.ToUpperInvariant()
    target='Mantarraya DEV API normal; read-only synthetic query; no SQL writes'
    startedUtc=[DateTimeOffset]::UtcNow.ToString('O'); swaggerStatus=$null; loginStatus=$null
    setupHttpStatus=$null; setupFoundryCalls=$null; setupIntent=$null; setupUserReferenceFound=$false
    followupHttpStatus=$null; followupIntent=$null; followupFoundryCalls=$null; retry=$null
    resultGroups=0; resultItems=0; expectedRolePresent=$false; expectedAppPresent=$false
    logoutStatus=$null; outcome='BLOCKED'
}
$secretText=$null; $values=@{}; $access=$null; $refresh=$null; $tokens=$null; $conversationId=$null
try {
    $swagger=Invoke-WebRequest "$BaseUrl/swagger/index.html" -UseBasicParsing -TimeoutSec 20
    $report.swaggerStatus=[int]$swagger.StatusCode
    $secretPath=Join-Path $repo '.secrets/Credenciales.env'
    $secretText=[IO.File]::ReadAllText($secretPath)
    $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
    foreach($line in ($section.Groups['body'].Value -split "`r?`n")){
        if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}
    }
    if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
    $login=Invoke-WebRequest "$BaseUrl/api/Auth/login" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -TimeoutSec 30
    $report.loginStatus=[int]$login.StatusCode
    $tokens=$login.Content|ConvertFrom-Json
    $access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
    if(-not $access -or -not $refresh){throw 'QA_TOKEN_UNAVAILABLE'}
    $secretText=$null;$values.Clear();$tokens=$null;$login=$null

    $setupQuestion='Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'
    $setup=Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{Authorization="Bearer $access"} -Body (@{question=$setupQuestion;conversationId=$null}|ConvertTo-Json) -TimeoutSec 60
    $report.setupHttpStatus=[int]$setup.StatusCode
    $report.setupFoundryCalls=[string]$setup.Headers['X-Faro-Agent-Calls'];if([string]::IsNullOrWhiteSpace($report.setupFoundryCalls)){$report.setupFoundryCalls='0'}
    $setupData=$setup.Content|ConvertFrom-Json
    $report.setupIntent=[string]$setupData.intent
    $conversationId=[string]$setupData.conversationId
    $walk=$null
    $walk={param($value)
        if($null -eq $value){return}
        if($value -is [array]){foreach($child in $value){& $walk $child};return}
        if($value -is [System.Management.Automation.PSCustomObject]){
            if((@($value.PSObject.Properties.Name) -contains 'entityType') -and [string]$value.entityType -eq 'USER' -and [string]$value.insertionText -eq 'qa.chat68.vlady@example.test'){$report.setupUserReferenceFound=$true}
            foreach($property in $value.PSObject.Properties){& $walk $property.Value}
        }
    }
    & $walk $setupData.presentation.selectableContent
    $setupData=$null;$setup=$null

    $followupQuestion='Roles qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA App A'
    $followup=Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{Authorization="Bearer $access"} -Body (@{question=$followupQuestion;conversationId=$conversationId}|ConvertTo-Json) -TimeoutSec 60
    $report.followupHttpStatus=[int]$followup.StatusCode
    $report.followupFoundryCalls=[string]$followup.Headers['X-Faro-Agent-Calls'];if([string]::IsNullOrWhiteSpace($report.followupFoundryCalls)){$report.followupFoundryCalls='0'}
    $report.retry=[string]$followup.Headers['X-Faro-Catalog-Retry']
    $data=$followup.Content|ConvertFrom-Json
    $report.followupIntent=[string]$data.intent
    $groups=@($data.presentation.groups);$report.resultGroups=$groups.Count
    $report.resultItems=[int](@($groups|ForEach-Object{@($_.items).Count}|Measure-Object -Sum).Sum)
    foreach($item in @($groups|ForEach-Object{$_.items})){
        $json=$item|ConvertTo-Json -Depth 8 -Compress
        if($json -match 'SPEC006CHAT68QA_ADMIN'){$report.expectedRolePresent=$true}
        if($json -match 'SPEC006CHAT68QA App A|SPEC006CHAT68QA_APP_A'){$report.expectedAppPresent=$true}
    }
    $retryAllowed = $report.retry -eq 'NOT_REQUESTED' -or [string]::IsNullOrWhiteSpace($report.retry)
    $pass = $report.swaggerStatus -eq 200 -and $report.loginStatus -eq 200 -and
        $report.setupHttpStatus -eq 200 -and $report.setupFoundryCalls -eq '0' -and $report.setupUserReferenceFound -and
        $report.followupHttpStatus -eq 200 -and $report.followupIntent -eq 'ROLE_USER' -and $report.followupFoundryCalls -eq '0' -and
        $retryAllowed -and $report.resultGroups -eq 1 -and $report.resultItems -eq 1 -and
        $report.expectedRolePresent -and $report.expectedAppPresent
    $report.outcome=if($pass){'PASS_API_FOCAL'}else{'FAIL_API_FOCAL'}
    $data=$null;$followup=$null;$followupQuestion=$null;$setupQuestion=$null
}catch{
    $report.outcome='BLOCKED';$report.failureType=$_.Exception.GetType().Name
    if($_.Exception.Response){$report.followupHttpStatus=[int]$_.Exception.Response.StatusCode}
}finally{
    if($refresh){try{$logout=Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -TimeoutSec 20;$report.logoutStatus=[int]$logout.StatusCode}catch{$report.logoutStatus='UNVERIFIED'}}
    $report.finishedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    $secretText=$null;$values.Clear();$access=$null;$refresh=$null;$tokens=$null;$conversationId=$null
    $report|ConvertTo-Json -Depth 8|Set-Content -LiteralPath $evidence -Encoding utf8
    [ordered]@{CandidateSha256=$report.candidateSha256;SwaggerStatus=$report.swaggerStatus;LoginStatus=$report.loginStatus;SetupHttp=$report.setupHttpStatus;SetupFoundry=$report.setupFoundryCalls;SetupUserReference=$report.setupUserReferenceFound;FollowupHttp=$report.followupHttpStatus;Intent=$report.followupIntent;Foundry=$report.followupFoundryCalls;Retry=$report.retry;Groups=$report.resultGroups;Items=$report.resultItems;ExpectedRole=$report.expectedRolePresent;ExpectedApp=$report.expectedAppPresent;Outcome=$report.outcome;LogoutStatus=$report.logoutStatus;Evidence=$evidence}|ConvertTo-Json -Depth 4
}
if($report.outcome -ne 'PASS_API_FOCAL'){exit 1}
