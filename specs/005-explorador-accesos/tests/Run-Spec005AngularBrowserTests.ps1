[CmdletBinding()]
param(
    [string]$EvidenceDirectory = 'handoffs/005-explorador-accesos/evidence/angular-browser-tester-20261202-run1',
    [ValidateSet('Development', 'Tester')]
    [string]$Role = 'Tester',
    [switch]$VisualOnly
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$webRoot = Join-Path $repoRoot 'MarVirtualWeb'
$outputRoot = Join-Path $webRoot 'dist\spec005-harness\browser'
$evidenceRoot = [IO.Path]::GetFullPath((Join-Path $repoRoot $EvidenceDirectory))
$serverUrl = $null
$chromePath = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$python = Get-Command python.exe -ErrorAction Stop

if (-not (Test-Path -LiteralPath $chromePath)) { throw "Chrome no encontrado: $chromePath" }
if (Test-Path -LiteralPath $evidenceRoot) { throw "La carpeta de evidencia ya existe; usa una ruta nueva: $evidenceRoot" }
New-Item -ItemType Directory -Path $evidenceRoot -Force | Out-Null

function Get-FreeTcpPort {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    $listener.Start()
    try { return $listener.LocalEndpoint.Port }
    finally { $listener.Stop() }
}

function Send-CdpCommand {
    param([Parameter(Mandatory)][string]$Method, [hashtable]$Parameters = @{})
    $script:cdpMessageId++
    $messageId = $script:cdpMessageId
    $json = @{ id = $messageId; method = $Method; params = $Parameters } | ConvertTo-Json -Compress -Depth 30
    $payload = [Text.Encoding]::UTF8.GetBytes($json)
    $segment = [ArraySegment[byte]]::new($payload)
    $script:cdpSocket.SendAsync($segment, [Net.WebSockets.WebSocketMessageType]::Text, $true, [Threading.CancellationToken]::None).GetAwaiter().GetResult()

    $deadline = [DateTime]::UtcNow.AddSeconds(20)
    while ([DateTime]::UtcNow -lt $deadline) {
        $buffer = New-Object byte[] 32768
        $stream = [IO.MemoryStream]::new()
        do {
            $receiveSegment = [ArraySegment[byte]]::new($buffer)
            $result = $script:cdpSocket.ReceiveAsync($receiveSegment, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
            if ($result.MessageType -eq [Net.WebSockets.WebSocketMessageType]::Close) { throw 'Chrome cerró el canal DevTools inesperadamente.' }
            $stream.Write($buffer, 0, $result.Count)
        } while (-not $result.EndOfMessage)
        $response = [Text.Encoding]::UTF8.GetString($stream.ToArray()) | ConvertFrom-Json
        if ($response.id -ne $messageId) { continue }
        if ($response.error) { throw "CDP $Method falló: $($response.error.message)" }
        return $response.result
    }
    throw "Timeout esperando respuesta CDP para $Method."
}

function Invoke-PageExpression {
    param([Parameter(Mandatory)][string]$Expression)
    $result = Send-CdpCommand -Method 'Runtime.evaluate' -Parameters @{ expression = $Expression; awaitPromise = $true; returnByValue = $true }
    if ($result.exceptionDetails) { throw "Error en JavaScript de la prueba: $($result.exceptionDetails.text)" }
    return $result.result.value
}

$server = $null
$chrome = $null
$profile = Join-Path $env:TEMP ('spec005-chrome-' + [guid]::NewGuid().ToString('N'))
$cdpSocket = $null
$script:cdpMessageId = 0
$caseResults = [Collections.Generic.List[object]]::new()
$runError = $null

try {
    Push-Location $webRoot
    try {
        npm run build -- --configuration spec005-harness
        if ($LASTEXITCODE -ne 0) { throw "Angular build falló con código $LASTEXITCODE" }
    }
    finally { Pop-Location }

    $assetHashes = @{}
    foreach ($asset in @('index.html', 'main.js', 'styles.css')) {
        $path = Join-Path $outputRoot $asset
        if (-not (Test-Path -LiteralPath $path)) { throw "No se encontró el artefacto $path" }
        $assetHashes[$asset] = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash
    }

    $serverPort = Get-FreeTcpPort
    $serverUrl = "http://127.0.0.1:$serverPort/administracion-accesos"

    $serverOut = Join-Path $evidenceRoot 'server.stdout.log'
    $serverErr = Join-Path $evidenceRoot 'server.stderr.log'
    $serverArgs = '"' + (Join-Path $PSScriptRoot 'Serve-Spec005Harness.py') + '" "' + $outputRoot + '" ' + $serverPort
    $server = Start-Process -FilePath $python.Source -ArgumentList $serverArgs -WindowStyle Hidden -PassThru -RedirectStandardOutput $serverOut -RedirectStandardError $serverErr

    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        try { $null = Invoke-WebRequest -Uri $serverUrl -TimeoutSec 1; $ready = $true; break } catch { Start-Sleep -Milliseconds 300 }
    }
    if (-not $ready) { throw "El servidor sintético no respondió en $serverUrl" }

    $debugPort = Get-FreeTcpPort
    $chromeArgs = @(
        '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
        '--disable-background-networking', '--disable-gpu', '--remote-allow-origins=*',
        '--host-resolver-rules=MAP accounts.google.com ~NOTFOUND',
        "--remote-debugging-port=$debugPort", "--user-data-dir=$profile",
        '--window-size=1440,900', $serverUrl
    )
    $chromeArgLine = ($chromeArgs | ForEach-Object { if ($_ -match '\s') { '"' + $_ + '"' } else { $_ } }) -join ' '
    $chrome = Start-Process -FilePath $chromePath -ArgumentList $chromeArgLine -WindowStyle Hidden -PassThru

    $version = $null
    for ($i = 0; $i -lt 40; $i++) {
        try { $version = Invoke-RestMethod -Uri "http://127.0.0.1:$debugPort/json/version" -TimeoutSec 1; break } catch { Start-Sleep -Milliseconds 300 }
    }
    if (-not $version) { throw 'Chrome no abrió DevTools en el perfil temporal.' }
    $targets = $null
    for ($i = 0; $i -lt 30; $i++) {
        try { $targets = Invoke-RestMethod -Uri "http://127.0.0.1:$debugPort/json" -TimeoutSec 1; if ($targets.Count -gt 0) { break } } catch { Start-Sleep -Milliseconds 200 }
    }
    $target = $targets | Where-Object { $_.type -eq 'page' } | Select-Object -First 1
    if (-not $target) { throw 'Chrome no creó una pestaña para el harness.' }

    $cdpSocket = [Net.WebSockets.ClientWebSocket]::new()
    $cdpUri = [Uri]$target.webSocketDebuggerUrl
    $cdpSocket.ConnectAsync($cdpUri, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
    Send-CdpCommand -Method 'Page.enable' | Out-Null
    Send-CdpCommand -Method 'Runtime.enable' | Out-Null
    Send-CdpCommand -Method 'Emulation.setDeviceMetricsOverride' -Parameters @{ width = 1440; height = 900; deviceScaleFactor = 1; mobile = $false } | Out-Null

    $roleCase = @(
        @{ id = 'T005-33'; question = 'Dame la descripción del ROL User en EL FARO'; expected = @('Descripción del rol User en ELFARO', 'ELFARO', 'User — Descripción sintética del rol público.'); forbidden = @('cuentas que coinciden', 'SPEC005PQA_APP_A') },
        @{ id = 'T005-32'; question = 'Dame la descripción del ROL User'; expected = @('Descripción del rol User', 'SPEC005PQA_APP_A', 'User — Descripción sintética del rol público.'); forbidden = @('cuentas que coinciden') }
    )

    if ($VisualOnly) { $roleCase = @() }
    foreach ($case in $roleCase) {
        $nav = Send-CdpCommand -Method 'Page.navigate' -Parameters @{ url = $serverUrl }
        $ready = $false
        for ($i = 0; $i -lt 50; $i++) {
            try {
                $selectorJson = ConvertTo-Json -InputObject 'input[aria-label="Consulta para el asistente"]' -Compress
                $ready = Invoke-PageExpression -Expression "Boolean(document.querySelector($selectorJson)) && document.readyState === 'complete'"
                if ($ready) { break }
            } catch { }
            Start-Sleep -Milliseconds 250
        }
        if (-not $ready) { throw "La página no quedó lista para $($case.id)." }

        $questionJson = ConvertTo-Json -InputObject $case.question -Compress
        $enter = "(() => { const el=document.querySelector($selectorJson); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(el,$questionJson); el.dispatchEvent(new Event('input',{bubbles:true})); el.closest('form').requestSubmit(); return true; })()"
        Invoke-PageExpression -Expression $enter | Out-Null

        $responseJson = $null
        for ($i = 0; $i -lt 80; $i++) {
            $responseJson = Invoke-PageExpression -Expression "JSON.stringify({messages:[...document.querySelectorAll('.ai-assistant-message')].map(e=>e.innerText),pending:!!document.querySelector('[role=status]')})"
            $state = $responseJson | ConvertFrom-Json
            $allText = $state.messages -join "`n"
            if ($allText -and -not $state.pending) { break }
            Start-Sleep -Milliseconds 250
        }
        $missing = @($case.expected | Where-Object { $allText -notlike "*$_*" })
        $unexpected = @($case.forbidden | Where-Object { $allText -like "*$_*" })
        $passed = ($missing.Count -eq 0 -and $unexpected.Count -eq 0)
        $imageName = "$($case.id).png"
        $imagePath = Join-Path $evidenceRoot $imageName
        Invoke-PageExpression -Expression "(() => { const c=document.querySelector('.ai-chat'); if(c)c.scrollTop=c.scrollHeight; window.scrollTo(0,document.body.scrollHeight); return true; })()" | Out-Null
        Start-Sleep -Milliseconds 350
        $shot = Send-CdpCommand -Method 'Page.captureScreenshot' -Parameters @{ format = 'png'; fromSurface = $true; captureBeyondViewport = $false }
        [IO.File]::WriteAllBytes($imagePath, [Convert]::FromBase64String($shot.data))

        $caseResults.Add([pscustomobject]@{
            case = $case.id; question = $case.question; result = if ($passed) { 'PASS' } else { 'FAIL' }
            expectedFragments = $case.expected; missingFragments = $missing; unexpectedFragments = $unexpected
            observed = $allText; screenshot = $imagePath; screenshotSha256 = (Get-FileHash -LiteralPath $imagePath -Algorithm SHA256).Hash
        })
        if (-not $passed) { continue }
    }

    # Independent visual snapshots of the approved component at both web viewports.
    foreach ($viewport in @(@{ name = 'T028-desktop'; width = 1440; height = 900 }, @{ name = 'T028-narrow'; width = 390; height = 844 })) {
        Send-CdpCommand -Method 'Emulation.setDeviceMetricsOverride' -Parameters @{ width = $viewport.width; height = $viewport.height; deviceScaleFactor = 1; mobile = $false } | Out-Null
        Send-CdpCommand -Method 'Page.navigate' -Parameters @{ url = $serverUrl } | Out-Null
        $pageReady = $false
        for ($i = 0; $i -lt 60; $i++) {
            $pageReady = Invoke-PageExpression -Expression "document.readyState === 'complete' && Boolean(document.querySelector('.section-title'))"
            if ($pageReady) { break }
            Start-Sleep -Milliseconds 250
        }
        if (-not $pageReady) { throw "La vista del mapa no cargó en $($viewport.name)." }
        $visual = Invoke-PageExpression -Expression "(async()=>{await document.fonts.ready;const pick=s=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);return {selector:s,color:c.color,fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,lineHeight:c.lineHeight}};return JSON.stringify({viewport:{innerWidth,innerHeight,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth},diagram:{clientWidth:document.querySelector('.diagram-viewport')?.clientWidth,scrollWidth:document.querySelector('.diagram-viewport')?.scrollWidth},title:pick('.section-title'),relation:pick('.relation-chip'),entityTitle:pick('.entity-copy h3'),entityDetail:pick('.entity-copy p'),instrumentSansLoaded:document.fonts.check('500 12px Instrument Sans'),wixMadeforLoaded:document.fonts.check('600 15px Wix Madefor Display'),fontFaces:Array.from(document.fonts).map(x=>({family:x.family,status:x.status})),fontResources:performance.getEntriesByType('resource').map(x=>x.name).filter(x=>x.includes('fonts.googleapis.com')||x.includes('fonts.gstatic.com'))})})()"
        $visualJson = $visual | ConvertFrom-Json
        $visualPath = Join-Path $evidenceRoot ($viewport.name + '.png')
        $shot = Send-CdpCommand -Method 'Page.captureScreenshot' -Parameters @{ format = 'png'; fromSurface = $true; captureBeyondViewport = $false }
        [IO.File]::WriteAllBytes($visualPath, [Convert]::FromBase64String($shot.data))
        $caseResults.Add([pscustomobject]@{ case = $viewport.name; result = 'CAPTURED'; observed = $visualJson; screenshot = $visualPath; screenshotSha256 = (Get-FileHash -LiteralPath $visualPath -Algorithm SHA256).Hash })

        if ($viewport.name -eq 'T028-narrow') {
            $scrollJson = Invoke-PageExpression -Expression "(()=>{const v=document.querySelector('.diagram-viewport');v.scrollLeft=v.scrollWidth;const vr=v.getBoundingClientRect();const cards=[...document.querySelectorAll('.entity-card')];const last=cards[cards.length-1].getBoundingClientRect();return JSON.stringify({scrollLeft:v.scrollLeft,clientWidth:v.clientWidth,scrollWidth:v.scrollWidth,entityNames:cards.map(c=>c.querySelector('h3')?.innerText.trim()),lastEntityVisible:last.right<=vr.right+1})})()"
            $scrollResult = $scrollJson | ConvertFrom-Json
            $expectedEntities = @('Compañías', 'Aplicaciones', 'Pantallas', 'Roles', 'Usuarios', 'Dispositivos')
            if (@($scrollResult.entityNames).Count -ne 6 -or (@($scrollResult.entityNames) -join '|') -ne ($expectedEntities -join '|') -or -not $scrollResult.lastEntityVisible) {
                throw "El scroll del diagrama estrecho no expuso las seis entidades en orden: $scrollJson"
            }
            Start-Sleep -Milliseconds 250
            $scrollPath = Join-Path $evidenceRoot 'T028-narrow-end.png'
            $scrollShot = Send-CdpCommand -Method 'Page.captureScreenshot' -Parameters @{ format = 'png'; fromSurface = $true; captureBeyondViewport = $false }
            [IO.File]::WriteAllBytes($scrollPath, [Convert]::FromBase64String($scrollShot.data))
            $caseResults.Add([pscustomobject]@{ case = 'T028-narrow-end'; result = 'PASS'; observed = $scrollResult; screenshot = $scrollPath; screenshotSha256 = (Get-FileHash -LiteralPath $scrollPath -Algorithm SHA256).Hash })
        }
    }

    $report = [pscustomobject]@{
        spec = '005'; runAt = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss zzz'); role = $Role;
        browser = $version.Browser; url = $serverUrl; profile = 'temporal, aislado, eliminado al terminar';
        visualOnly = [bool]$VisualOnly;
        buildCommand = 'npm run build -- --configuration spec005-harness';
        runnerCommand = 'pwsh -NoProfile -File specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1';
        assetsSha256 = $assetHashes; cases = $caseResults
    }
    $reportPath = Join-Path $evidenceRoot 'report.json'
    $report | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath $reportPath -Encoding utf8
    $caseResults | ForEach-Object { "{0} {1} {2}" -f $_.result, $_.case, $_.screenshot }
    "Browser=$($version.Browser)"
    "Profile temporary: $profile"
    "Report=$reportPath"
    "Evidence=$evidenceRoot"
    if (@($caseResults | Where-Object { $_.result -eq 'FAIL' }).Count -gt 0) { exit 1 }
}
catch {
    $runError = $_.Exception.Message
    $failure = [pscustomobject]@{ spec = '005'; runAt = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss zzz'); role = $Role; result = 'FAIL'; error = $runError; casesCompleted = $caseResults }
    $failure | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $evidenceRoot 'failure.json') -Encoding utf8
    throw
}
finally {
    if ($cdpSocket -and $cdpSocket.State -eq [Net.WebSockets.WebSocketState]::Open) { $cdpSocket.Dispose() }
    if ($chrome -and -not $chrome.HasExited) { Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue }
    if ($server -and -not $server.HasExited) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Milliseconds 300
    if (Test-Path -LiteralPath $profile) {
        try { Remove-Item -LiteralPath $profile -Recurse -Force -ErrorAction Stop }
        catch { Set-Content -LiteralPath (Join-Path $evidenceRoot 'profile-cleanup-pending.txt') -Value "No se pudo borrar el perfil temporal $profile : $($_.Exception.Message)" -Encoding utf8 }
    }
}
