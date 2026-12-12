[CmdletBinding()]
param(
    [ValidatePattern('^[A-Fa-f0-9]{64}$')]
    [string]$CandidateSha256 = '9176F6556871AF57658562AB742283EDF017ED57088CBA7A4C6FA61ADF1E3448',
    [string]$BaseUrl = 'http://127.0.0.1:15009',
    [ValidatePattern('^[a-z0-9-]{1,30}$')]
    [string]$EvidenceTag = 'retest2'
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidencePath = Join-Path $repo "handoffs/006-portapapeles-visual-chat/evidence/DEV-Q023-T072-api-matrix-$EvidenceTag-20261204.json"
if (Test-Path -LiteralPath $evidencePath) { throw 'T072 matrix evidence already exists; do not overwrite.' }

$cases = @(
    @{ id='Q023-01'; q='Dame las aplicaciones de la compañía SPEC006CHAT68QA Company'; intent='COMPANY_APPLICATION'; marker='SPEC006CHAT68QA App A' },
    @{ id='Q023-02'; q='Dame las compañías que habilitan la aplicación SPEC006CHAT68QA_APP_A'; intent='COMPANY_APPLICATION'; marker='SPEC006CHAT68QA Company' },
    @{ id='Q023-03'; q='Dame las pantallas de la aplicación SPEC006CHAT68QA_APP_A'; intent='APPLICATION_SCREEN'; marker='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A' },
    @{ id='Q023-04'; q='Dime la aplicación de la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; intent='APPLICATION_SCREEN'; marker='SPEC006CHAT68QA_APP_A' },
    @{ id='Q023-05'; q='Dame los roles definidos en la aplicación SPEC006CHAT68QA_APP_A'; intent='APPLICATION_ROLE'; marker='SPEC006CHAT68QA_ADMIN' },
    @{ id='Q023-06'; q='Dime la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; intent='APPLICATION_ROLE'; marker='SPEC006CHAT68QA_APP_A' },
    @{ id='Q023-07'; q='Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A'; intent='APPLICATION_USER'; marker='Vlady QA SPEC006CHAT68QA' },
    @{ id='Q023-08'; q='Dime las aplicaciones habilitadas para el usuario qa.chat68.vlady@example.test'; intent='APPLICATION_USER'; marker='SPEC006CHAT68QA App A' },
    @{ id='Q023-09'; q='Dame los roles que dan acceso a la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A'; intent='SCREEN_ROLE'; marker='SPEC006CHAT68QA_ADMIN' },
    @{ id='Q023-10'; q='Dame las pantallas a las que da acceso el rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; intent='SCREEN_ROLE'; marker='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A' },
    @{ id='Q023-11'; q='Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; intent='ROLE_USER'; marker='Vlady QA SPEC006CHAT68QA' },
    @{ id='Q023-12'; q='Dame los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A'; intent='ROLE_USER'; marker='SPEC006CHAT68QA_ADMIN' },
    @{ id='Q023-13'; q='Dame los dispositivos registrados del usuario qa.chat68.01@example.test'; intent='USER_DEVICE'; marker='SPEC006QA' },
    @{ id='Q023-14'; q='Dime las compañías que habilitan la aplicación de la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; intent='COMPANY_SCREEN'; marker='SPEC006CHAT68QA Company' },
    @{ id='Q023-15'; q='Dame las pantallas agrupadas por aplicación habilitada de la compañía SPEC006CHAT68QA Company'; intent='COMPANY_SCREEN'; marker='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A' },
    @{ id='Q023-16'; q='Dime las compañías de la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; intent='COMPANY_ROLE'; marker='SPEC006CHAT68QA Company' },
    @{ id='Q023-17'; q='Dame los roles agrupados por aplicación habilitada de la compañía SPEC006CHAT68QA Company'; intent='COMPANY_ROLE'; marker='SPEC006CHAT68QA_ADMIN' },
    @{ id='Q023-18'; q='Dame las pantallas visibles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A'; intent='USER_VISIBLE_SCREENS'; marker='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A' },
    @{ id='Q023-19'; q='Dame los usuarios que pueden ver la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A'; intent='USER_VISIBLE_SCREENS'; marker='Vlady QA SPEC006CHAT68QA' },
    @{ id='Q023-20'; q='Dime las compañías a las que pertenece el usuario qa.chat68.01@example.test'; intent='clarify'; message='Faro no tiene un registro de pertenencia de usuarios a compañías.' },
    @{ id='Q023-21'; q='Dame los usuarios de la compañía SPEC006CHAT68QA Company'; intent='clarify'; message='Faro no tiene un registro de pertenencia de usuarios a compañías.' },
    @{ id='Q023-22'; q='Dame los dispositivos registrados de la compañía SPEC006CHAT68QA Company'; intent='clarify'; message='Faro registra dispositivos por usuario, no por compañía.' },
    @{ id='Q023-23'; q='Dime la compañía asociada al registro del dispositivo versión SPEC006QA'; intent='clarify'; message='Faro registra dispositivos por usuario, no por compañía.' },
    @{ id='Q023-24'; q='Dime qué usuario está asociado al registro del dispositivo versión SPEC006QA'; intent='clarify'; message='Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo.' },
    @{ id='Q023-25'; q='Dime las aplicaciones que usa el dispositivo versión SPEC006QA'; intent='clarify'; message='No puedo determinar qué aplicación usa un dispositivo.' },
    @{ id='Q023-26'; q='Dime qué dispositivos tiene la aplicación SPEC006CHAT68QA_APP_A'; intent='clarify'; message='No puedo determinar qué aplicación usa un dispositivo.' },
    @{ id='Q023-27'; q='Dime las pantallas visibles del dispositivo versión SPEC006QA'; intent='clarify'; message='Faro no registra qué pantallas abre o puede ver un dispositivo.' },
    @{ id='Q023-28'; q='Dime qué dispositivos tienen la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; intent='clarify'; message='Faro no registra qué pantallas abre o puede ver un dispositivo.' },
    @{ id='Q023-29'; q='Dime qué roles están asignados al dispositivo versión SPEC006QA'; intent='clarify'; message='Los roles se asignan a usuarios dentro de una aplicación, no a dispositivos.' },
    @{ id='Q023-30'; q='Dime qué dispositivos tienen el rol SPEC006CHAT68QA_ADMIN'; intent='clarify'; message='Los roles se asignan a usuarios dentro de una aplicación, no a dispositivos.' }
)

$report = [ordered]@{
    Spec='SPEC006'; Block='Q023'; Task='T072'; CandidateSha256=$CandidateSha256.ToUpperInvariant()
    Layer='Mantarraya DEV API → MarVirtualDb_Dev; fixture sintético verificado read-only'
    StartedUtc=[DateTimeOffset]::UtcNow.ToString('O'); LoginStatus=$null; SwaggerStatus=$null
    Cases=@(); LogoutStatus=$null; Result='BLOCKED'
}
$secretText=$null; $values=@{}; $access=$null; $refresh=$null
try {
    $swagger=Invoke-WebRequest "$BaseUrl/swagger/index.html" -UseBasicParsing -TimeoutSec 20
    $report.SwaggerStatus=[int]$swagger.StatusCode

    $secretPath=Join-Path $repo '.secrets/Credenciales.env'
    $secretText=[IO.File]::ReadAllText($secretPath)
    $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
    foreach($line in ($section.Groups['body'].Value -split "`r?`n")){
        if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}
    }
    if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
    $login=Invoke-WebRequest "$BaseUrl/api/Auth/login" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -TimeoutSec 30
    $report.LoginStatus=[int]$login.StatusCode
    $tokens=$login.Content|ConvertFrom-Json
    $access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
    if(-not $access -or -not $refresh){throw 'QA_TOKEN_UNAVAILABLE'}
    $secretText=$null;$values.Clear();$tokens=$null;$login=$null

    foreach($case in $cases){
        $entry=[ordered]@{caseId=$case.id;httpStatus=$null;intent=$null;foundryCalls=$null;expectedMarkerVisible=$null;expectedExplanationVisible=$null;answerSha256=$null;result='BLOCKED'}
        try{
            $response=Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{Authorization="Bearer $access"} -Body (@{question=$case.q;conversationId=$null}|ConvertTo-Json) -TimeoutSec 60
            $entry.httpStatus=[int]$response.StatusCode
            $entry.foundryCalls=[string]$response.Headers['X-Faro-Agent-Calls']
            $data=$response.Content|ConvertFrom-Json
            $entry.intent=[string]$data.intent
            $answer=[string]$data.answer
            $sha=[Security.Cryptography.SHA256]::Create()
            try{$entry.answerSha256=([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($answer)))).Replace('-','')}finally{$sha.Dispose()}
            if($case.ContainsKey('marker')){$entry.expectedMarkerVisible=$answer.IndexOf($case.marker,[StringComparison]::OrdinalIgnoreCase)-ge 0}
            if($case.ContainsKey('message')){$entry.expectedExplanationVisible=$answer.IndexOf($case.message,[StringComparison]::OrdinalIgnoreCase)-ge 0}
            $expectedVisible=if($case.ContainsKey('marker')){$entry.expectedMarkerVisible}else{$entry.expectedExplanationVisible}
            if($entry.httpStatus-eq 200 -and $entry.intent-eq $case.intent -and $entry.foundryCalls-eq '0' -and $expectedVisible){$entry.result='PASS'}else{$entry.result='FAIL'}
        }catch{
            $entry.result='FAIL'
            $entry.failureType=$_.Exception.GetType().Name
            if($_.Exception.Response){$entry.httpStatus=[int]$_.Exception.Response.StatusCode}
        }
        $report.Cases += [pscustomobject]$entry
    }
    $report.Result=if($report.SwaggerStatus-eq 200 -and $report.LoginStatus-eq 200 -and @($report.Cases|Where-Object result -ne 'PASS').Count-eq 0){'PASS_T072_API_MATRIX'}else{'FAIL_T072_API_MATRIX'}
}
catch{
    $report.Result='BLOCKED_T072_API_MATRIX'
    $report.FailureType=$_.Exception.GetType().Name
}
finally{
    if($refresh){try{$logout=Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -TimeoutSec 20;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
    $report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    $secretText=$null;$values.Clear();$access=$null;$refresh=$null
    $report|ConvertTo-Json -Depth 8|Set-Content -LiteralPath $evidencePath -Encoding utf8
    $safe=[ordered]@{Spec=$report.Spec;Block=$report.Block;Task=$report.Task;CandidateSha256=$report.CandidateSha256;SwaggerStatus=$report.SwaggerStatus;LoginStatus=$report.LoginStatus;CaseCount=@($report.Cases).Count;PassCount=@($report.Cases|Where-Object result -eq 'PASS').Count;FailCount=@($report.Cases|Where-Object result -eq 'FAIL').Count;FoundryNonZeroCount=@($report.Cases|Where-Object foundryCalls -ne '0').Count;LogoutStatus=$report.LogoutStatus;Result=$report.Result;Evidence=$evidencePath}
    $safe|ConvertTo-Json -Depth 4
}
if($report.Result-ne 'PASS_T072_API_MATRIX'){exit 1}
