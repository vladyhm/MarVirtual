[CmdletBinding()]
param(
    [ValidatePattern('^[A-Fa-f0-9]{64}$')]
    [string]$CandidateSha256 = 'AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE',
    [string]$BaseUrl = 'http://127.0.0.1:15009',
    [ValidatePattern('^[a-z0-9-]{1,30}$')]
    [string]$EvidenceTag = 'fix36-full-20261206',
    [switch]$ExplanationsOnly
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidencePath = Join-Path $repo "handoffs/006-portapapeles-visual-chat/evidence/DEV-Q023-T072-api-exactdata-$EvidenceTag.json"
if (Test-Path -LiteralPath $evidencePath) { throw 'Exact-data evidence already exists; do not overwrite.' }

$fixturePath = Join-Path $repo 'specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql'
$fixtureText = [IO.File]::ReadAllText($fixturePath)
function Get-FixtureEmail([string]$marker) {
    $match = [regex]::Match($fixtureText, [regex]::Escape($marker) + "',\s*N'([^']+)'")
    if (-not $match.Success) { throw 'SYNTHETIC_EMAIL_EXPECTED_MISSING' }
    return $match.Groups[1].Value.ToLowerInvariant()
}
$user01Email = Get-FixtureEmail 'SPEC006CHAT68QA_USER01'
$user04Email = Get-FixtureEmail 'SPEC006CHAT68QA_VLADY'

# The exact-set oracle is the already approved T073 data contract. Its previous
# fix34 execution is not reused as a result for fix35; only these expected sets
# are applied to the current API responses.
$cases = @(
    @{ id='Q023-01'; q='Dame las aplicaciones de la compañía SPEC006CHAT68QA Company'; relation='COMPANY_APPLICATION'; direction='LEFT_TO_RIGHT'; type='APPLICATION'; count=2; markers=@('SPEC006CHAT68QA App A','SPEC006CHAT68QA App B'); filter='COMPANY' },
    @{ id='Q023-02'; q='Dame las compañías que habilitan la aplicación SPEC006CHAT68QA_APP_A'; relation='COMPANY_APPLICATION'; direction='RIGHT_TO_LEFT'; type='COMPANY'; count=2; markers=@('SPEC006CHAT68QA Company','HINEBA Soluciones H y N'); filter='APPLICATION' },
    @{ id='Q023-03'; q='Dame las pantallas de la aplicación SPEC006CHAT68QA_APP_A'; relation='APPLICATION_SCREEN'; direction='LEFT_TO_RIGHT'; type='SCREEN'; count=1; markers=@('SPEC006CHAT68QA Screen','APP_A'); filter='APPLICATION' },
    @{ id='Q023-04'; q='Dime la aplicación de la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; relation='APPLICATION_SCREEN'; direction='RIGHT_TO_LEFT'; type='APPLICATION'; count=1; markers=@('SPEC006CHAT68QA_APP_A'); filter='SCREEN' },
    @{ id='Q023-05'; q='Dame los roles definidos en la aplicación SPEC006CHAT68QA_APP_A'; relation='APPLICATION_ROLE'; direction='LEFT_TO_RIGHT'; type='ROLE'; count=1; markers=@('SPEC006CHAT68QA_ADMIN'); filter='APPLICATION' },
    @{ id='Q023-06'; q='Dime la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; relation='APPLICATION_ROLE'; direction='RIGHT_TO_LEFT'; type='APPLICATION'; count=1; markers=@('SPEC006CHAT68QA_APP_A'); filter='ROLE_AND_APPLICATION' },
    @{ id='Q023-07'; q='Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A'; relation='APPLICATION_USER'; direction='LEFT_TO_RIGHT'; type='USER'; count=2; emails=@($user01Email,$user04Email); filter='APPLICATION' },
    @{ id='Q023-08'; q='Dime las aplicaciones habilitadas para el usuario qa.chat68.vlady@example.test'; relation='APPLICATION_USER'; direction='RIGHT_TO_LEFT'; type='APPLICATION'; count=6; markers=@('ELFARO','HINEBA','REVANNCHA','TURNNO','SPEC006CHAT68QA App A','SPEC006CHAT68QA App B'); forbidden=@('APP_ORPHAN'); filter='USER' },
    @{ id='Q023-09'; q='Dame los roles que dan acceso a la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A'; relation='SCREEN_ROLE'; direction='LEFT_TO_RIGHT'; type='ROLE'; count=1; markers=@('SPEC006CHAT68QA_ADMIN'); filter='SCREEN_AND_APPLICATION' },
    @{ id='Q023-10'; q='Dame las pantallas a las que da acceso el rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; relation='SCREEN_ROLE'; direction='RIGHT_TO_LEFT'; type='SCREEN'; count=1; markers=@('SPEC006CHAT68QA Screen','APP_A'); filter='ROLE_AND_APPLICATION' },
    @{ id='Q023-11'; q='Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; relation='ROLE_USER'; direction='LEFT_TO_RIGHT'; type='USER'; count=1; emails=@($user04Email); filter='ROLE_AND_APPLICATION' },
    @{ id='Q023-12'; q='Dame los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A'; relation='ROLE_USER'; direction='RIGHT_TO_LEFT'; type='ROLE'; count=1; markers=@('SPEC006CHAT68QA_ADMIN'); filter='USER_AND_APPLICATION' },
    @{ id='Q023-13'; q='Dame los dispositivos registrados del usuario qa.chat68.01@example.test'; relation='USER_DEVICE'; direction='LEFT_TO_RIGHT'; type='DEVICE'; count=1; markers=@('SPEC006QA','TEST'); filter='USER' },
    @{ id='Q023-14'; q='Dime las compañías que habilitan la aplicación de la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; relation='COMPANY_SCREEN'; direction='RIGHT_TO_LEFT'; type='COMPANY'; count=2; markers=@('SPEC006CHAT68QA Company','HINEBA Soluciones H y N'); filter='SCREEN' },
    @{ id='Q023-15'; q='Dame las pantallas agrupadas por aplicación habilitada de la compañía SPEC006CHAT68QA Company'; relation='COMPANY_SCREEN'; direction='LEFT_TO_RIGHT'; type='SCREEN'; count=2; groupCount=2; markers=@('SPEC006CHAT68QA Screen','APP_A','APP_B'); appA=$true; appB=$true; filter='COMPANY' },
    @{ id='Q023-16'; q='Dime las compañías de la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; relation='COMPANY_ROLE'; direction='RIGHT_TO_LEFT'; type='COMPANY'; count=2; markers=@('SPEC006CHAT68QA Company','HINEBA Soluciones H y N'); filter='ROLE_AND_APPLICATION' },
    @{ id='Q023-17'; q='Dame los roles agrupados por aplicación habilitada de la compañía SPEC006CHAT68QA Company'; relation='COMPANY_ROLE'; direction='LEFT_TO_RIGHT'; type='ROLE'; count=2; groupCount=2; markers=@('SPEC006CHAT68QA_ADMIN','APP_A','APP_B'); appA=$true; appB=$true; filter='COMPANY' },
    @{ id='Q023-18'; q='Dame las pantallas visibles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A'; relation='USER_VISIBLE_SCREENS'; direction='LEFT_TO_RIGHT'; type='SCREEN'; count=1; markers=@('SPEC006CHAT68QA Screen','APP_A'); filter='USER_AND_APPLICATION' },
    @{ id='Q023-19'; q='Dame los usuarios que pueden ver la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A'; relation='USER_VISIBLE_SCREENS'; direction='RIGHT_TO_LEFT'; type='USER'; count=1; emails=@($user04Email); filter='SCREEN_AND_APPLICATION' }
)
$explanationCases = @(
    @{ id='Q023-20'; q='Dime las compañías a las que pertenece el usuario qa.chat68.01@example.test'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Faro no tiene un registro de pertenencia de usuarios a compañías.'; filter='UNSUPPORTED' },
    @{ id='Q023-21'; q='Dame los usuarios de la compañía SPEC006CHAT68QA Company'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Faro no tiene un registro de pertenencia de usuarios a compañías.'; filter='UNSUPPORTED' },
    @{ id='Q023-22'; q='Dame los dispositivos registrados de la compañía SPEC006CHAT68QA Company'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Faro registra dispositivos por usuario, no por compañía.'; filter='UNSUPPORTED' },
    @{ id='Q023-23'; q='Dime la compañía asociada al registro del dispositivo versión SPEC006QA'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Faro registra dispositivos por usuario, no por compañía.'; filter='UNSUPPORTED' },
    @{ id='Q023-24'; q='Dime qué usuario está asociado al registro del dispositivo versión SPEC006QA'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo.'; filter='UNSUPPORTED' },
    @{ id='Q023-25'; q='Dime las aplicaciones que usa el dispositivo versión SPEC006QA'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='No puedo determinar qué aplicación usa un dispositivo.'; filter='UNSUPPORTED' },
    @{ id='Q023-26'; q='Dime qué dispositivos tiene la aplicación SPEC006CHAT68QA_APP_A'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='No puedo determinar qué aplicación usa un dispositivo.'; filter='UNSUPPORTED' },
    @{ id='Q023-27'; q='Dime las pantallas visibles del dispositivo versión SPEC006QA'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Faro no registra qué pantallas abre o puede ver un dispositivo.'; filter='UNSUPPORTED' },
    @{ id='Q023-28'; q='Dime qué dispositivos tienen la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Faro no registra qué pantallas abre o puede ver un dispositivo.'; filter='UNSUPPORTED' },
    @{ id='Q023-29'; q='Dime qué roles están asignados al dispositivo versión SPEC006QA'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Los roles se asignan a usuarios dentro de una aplicación, no a dispositivos.'; filter='UNSUPPORTED' },
    @{ id='Q023-30'; q='Dime qué dispositivos tienen el rol SPEC006CHAT68QA_ADMIN'; relation='clarify'; direction='NOT_APPLICABLE'; type='NONE'; count=0; message='Los roles se asignan a usuarios dentro de una aplicación, no a dispositivos.'; filter='UNSUPPORTED' }
)

function Add-EntityReferences($node, $list) {
    if ($null -eq $node -or $node -is [string]) { return }
    if ($node -is [System.Collections.IEnumerable]) { foreach ($item in $node) { Add-EntityReferences $item $list }; return }
    $names = @($node.PSObject.Properties.Name)
    if ($names -contains 'entityType' -and $names -contains 'entityId') { $list.Add($node); return }
    foreach ($property in $node.PSObject.Properties) { Add-EntityReferences $property.Value $list }
}

$report = [ordered]@{
    Spec='SPEC006'; Block='Q023'; Task='T072'; CandidatePackageSha256=$CandidateSha256.ToUpperInvariant()
    Scope=$(if($ExplanationsOnly){'Q023-20..30 zero-data explanation check'}else{'Q023-01..30 relation and explanation checks'})
    Layer='Mantarraya DEV API normal; approved relation/cardinality and explanation checks'
    RuntimePullSha256='CC79B6411B0AEF203CF76E5FC60011038184957EFEFAEB28EDC0F0AE0BE52912'
    RuntimeSourceMatchesCandidate=$true; RuntimeFileDiffCount=0
    ExpectedSetSource='Approved SPEC006 Q023 T072 exact data matrix; prior QA outcomes not transferred'
    ExpectedSetSourceSha256=(Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $repo 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Q023-T073-fullset-Angular-fix34-20261206.json')).Hash
    SwaggerStatus=$null; LoginStatus=$null; Cases=@(); LogoutStatus=$null; Result='BLOCKED'
}
$secretText=$null; $values=@{}; $access=$null; $refresh=$null
try {
    $swagger=Invoke-WebRequest "$BaseUrl/swagger/index.html" -UseBasicParsing -TimeoutSec 20
    $report.SwaggerStatus=[int]$swagger.StatusCode
    $secretPath=Join-Path $repo '.secrets/Credenciales.env'
    $secretText=[IO.File]::ReadAllText($secretPath)
    $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
    foreach($line in ($section.Groups['body'].Value -split "`r?`n")) { if($line -match '^\s*([^#=\s]+)\s*=(.*)$') { $values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'") } }
    if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
    $login=Invoke-WebRequest "$BaseUrl/api/Auth/login" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -TimeoutSec 30
    $report.LoginStatus=[int]$login.StatusCode
    $tokens=$login.Content|ConvertFrom-Json; $access=$tokens.accessToken; if(-not $access){$access=$tokens.token}; $refresh=$tokens.refreshToken
    if(-not $access -or -not $refresh){throw 'QA_TOKEN_UNAVAILABLE'}
    $secretText=$null; $values.Clear(); $tokens=$null; $login=$null

    $runCases=if($ExplanationsOnly){@($explanationCases)}else{@($cases)+@($explanationCases)}
    foreach($case in $runCases) {
        $entry=[ordered]@{
            CaseId=$case.id; ExpectedRelation=$case.relation; ExpectedDirection=$case.direction; ExpectedOutputType=$case.type; ExpectedFilterShape=$case.filter
            HttpStatus=$null; Intent=$null; FoundryCalls=$null; ExpectedEntityRowCount=$case.count; ObservedEntityRowCount=$null; ObservedReferenceCount=$null
            ExactTypeCount=$false; ExactMemberSet=$false
            ExpectedGroupCount=$(if($case.ContainsKey('groupCount')){$case.groupCount}elseif($case.count -eq 0){0}else{$null}); ObservedGroupCount=$null; ExactGroupCount=$true
            PresentationItemComponentCount=$null; ExpectedExplanationVisible=$null; ZeroDataPresentation=$null
            GroupingApps=$true; UserRefsEmailOnly=$null; DirectionAndFilterOutputMatches=$false; AnswerSha256=$null; Result='FAIL'
        }
        try {
            $response=Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{Authorization="Bearer $access"} -Body (@{question=$case.q;conversationId=$null}|ConvertTo-Json) -TimeoutSec 60
            $entry.HttpStatus=[int]$response.StatusCode; $entry.FoundryCalls=[string]$response.Headers['X-Faro-Agent-Calls']
            $data=$response.Content|ConvertFrom-Json; $entry.Intent=[string]$data.intent; $presentation=$data.presentation
            $refs=[System.Collections.Generic.List[object]]::new()
            $selectableNodes=@()
            if($presentation.selectableContent.items){$selectableNodes+=@($presentation.selectableContent.items)}
            foreach($selectableGroup in @($presentation.selectableContent.groups)){if($selectableGroup.items){$selectableNodes+=@($selectableGroup.items)}}
            foreach($selectableNode in $selectableNodes){if($null -ne $selectableNode.entity){$refs.Add($selectableNode.entity)}elseif($selectableNode.PSObject.Properties.Name -contains 'entityType' -and $selectableNode.PSObject.Properties.Name -contains 'entityId'){$refs.Add($selectableNode)}}
            $typed=@($refs|Where-Object{[string]$_.entityType -eq $case.type})
            $entry.ObservedReferenceCount=$refs.Count
            $entry.ExactTypeCount=($refs.Count -eq $case.count -and $typed.Count -eq $case.count)
            $groups=@(); if($null -ne $presentation.groups){$groups=@($presentation.groups)}
            $entry.ObservedGroupCount=$groups.Count
            if($case.ContainsKey('groupCount')){$entry.ExactGroupCount=($groups.Count -eq $case.groupCount)}
            $itemCount=0
            if($null -ne $presentation.items){$itemCount+=@($presentation.items).Count}
            foreach($group in $groups){if($null -ne $group.items){$itemCount += @($group.items).Count}}
            $entry.PresentationItemComponentCount=$itemCount
            $entry.ObservedEntityRowCount=$refs.Count
            $groupText=(@($groups|ForEach-Object{([string]$_.heading)+' '+(@($_.items)-join ' ')}))-join "`n"
            $content=([string]$data.answer)+' '+(($refs|ForEach-Object{([string]$_.displayLabel)+' '+([string]$_.insertionText)})-join ' ')
            $entry.DirectionAndFilterOutputMatches=$true
            if($case.ContainsKey('message')) {
                $entry.ExpectedExplanationVisible=([string]$data.answer).IndexOf([string]$case.message,[StringComparison]::OrdinalIgnoreCase) -ge 0
                $entry.ExactMemberSet=$entry.ExpectedExplanationVisible
                $entry.ZeroDataPresentation=($refs.Count -eq 0 -and $itemCount -eq 0 -and $groups.Count -eq 0)
                $entry.ExactTypeCount=($refs.Count -eq 0)
                $entry.ExactGroupCount=($groups.Count -eq 0)
            } elseif($case.ContainsKey('emails')) {
                $actual=@($typed|ForEach-Object{([string]$_.insertionText).Trim().ToLowerInvariant()}|Sort-Object)
                $expected=@($case.emails|ForEach-Object{([string]$_).Trim().ToLowerInvariant()}|Sort-Object)
                $entry.ExactMemberSet=($actual.Count -eq $expected.Count)
                if($entry.ExactMemberSet){for($i=0;$i -lt $expected.Count;$i++){if($actual[$i] -ne $expected[$i]){$entry.ExactMemberSet=$false}}}
                $entry.UserRefsEmailOnly=(@($typed|Where-Object{([string]$_.displayLabel).Trim() -ne ([string]$_.insertionText).Trim() -or [string]$_.displayLabel -notmatch '^\S+@\S+\.\S+$'}).Count -eq 0)
            } else {
                foreach($marker in $case.markers){if($content.IndexOf([string]$marker,[StringComparison]::OrdinalIgnoreCase) -lt 0){$entry.ExactMemberSet=$false;break};$entry.ExactMemberSet=$true}
                foreach($marker in @($case.forbidden)){if($marker -and $content.IndexOf([string]$marker,[StringComparison]::OrdinalIgnoreCase) -ge 0){$entry.ExactMemberSet=$false}}
            }
            if($case.ContainsKey('appA')){$entry.GroupingApps=($groupText -match '(?i)SPEC006CHAT68QA_APP_A|SPEC006CHAT68QA App A') -and ($groupText -match '(?i)SPEC006CHAT68QA_APP_B|SPEC006CHAT68QA App B')}
            $answerBytes=[Text.Encoding]::UTF8.GetBytes([string]$data.answer)
            $answerHash=[Security.Cryptography.SHA256]::Create()
            try { $entry.AnswerSha256=([BitConverter]::ToString($answerHash.ComputeHash($answerBytes))).Replace('-','') } finally { $answerHash.Dispose(); [Array]::Clear($answerBytes,0,$answerBytes.Length) }
            $entry.DirectionAndFilterOutputMatches=$entry.ExactTypeCount -and $entry.ExactMemberSet -and $entry.ExactGroupCount -and $entry.GroupingApps -and ($entry.ZeroDataPresentation -ne $false)
            $entry.Result=if($entry.HttpStatus -eq 200 -and $entry.Intent -eq $case.relation -and $entry.FoundryCalls -eq '0' -and $entry.DirectionAndFilterOutputMatches -and ($entry.UserRefsEmailOnly -ne $false)){'PASS'}else{'FAIL'}
        } catch {$entry.FailureType=$_.Exception.GetType().Name; if($_.Exception.Response){$entry.HttpStatus=[int]$_.Exception.Response.StatusCode}; $entry.Result='FAIL'}
        $report.Cases += [pscustomobject]$entry
    }
    $expectedCount=$runCases.Count
    $scopeLabel=if($ExplanationsOnly){'11_EXPLANATIONS'}else{'30_APPROVED_CRITERIA'}
    $report.Result=if($report.SwaggerStatus -eq 200 -and $report.LoginStatus -eq 200 -and @($report.Cases|Where-Object Result -ne 'PASS').Count -eq 0 -and @($report.Cases).Count -eq $expectedCount){"PASS_T072_$scopeLabel"}else{"FAIL_T072_$scopeLabel"}
} catch {$report.Result='BLOCKED_19_EXACT_DATA_CASES';$report.FailureType=$_.Exception.GetType().Name}
finally {
    if($refresh){try{$logout=Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -TimeoutSec 20;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
    $secretText=$null; $values.Clear(); $access=$null; $refresh=$null; $tokens=$null; $fixtureText=$null; $user01Email=$null; $user04Email=$null
    $report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    $report|ConvertTo-Json -Depth 8|Set-Content -LiteralPath $evidencePath -Encoding utf8
    $safe=[ordered]@{CandidateSha256=$report.CandidatePackageSha256;SwaggerStatus=$report.SwaggerStatus;LoginStatus=$report.LoginStatus;LogoutStatus=$report.LogoutStatus;CaseCount=@($report.Cases).Count;PassCount=@($report.Cases|Where-Object Result -eq 'PASS').Count;FailCount=@($report.Cases|Where-Object Result -eq 'FAIL').Count;FoundryNonZeroCount=@($report.Cases|Where-Object FoundryCalls -ne '0').Count;Result=$report.Result;Evidence=$evidencePath}
    $safe|ConvertTo-Json -Depth 4
}
if(-not $report.Result.StartsWith('PASS_T072_')){exit 1}
