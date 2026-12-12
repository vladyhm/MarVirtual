[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'Spec007ExactUsernameLookup.ps1')
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('spec007-secret-canary-' + [guid]::NewGuid().ToString('N') + '.env')
try {
    [IO.File]::WriteAllText($tmp, "# decoy`nuserName=other@example.test`npassword=CANARY_DECOY_SECRET`n# target`nuserName=`"mfrios@gmail.com`"`npassword=CANARY_TARGET_SECRET`n", [Text.UTF8Encoding]::new($false))
    $found = Find-Spec007ExactUsernameInSecret -Path $tmp -ExpectedUserName 'mfrios@gmail.com'
    if ($found['userName'] -cne 'mfrios@gmail.com') { throw 'SECRET_LOOKUP_MATCH_REGRESSION' }
    try { Find-Spec007ExactUsernameInSecret -Path $tmp -ExpectedUserName 'missing@example.test' | Out-Null; throw 'SECRET_LOOKUP_MISSING_ACCEPTED' } catch { if ($_.Exception.Message -ne 'SECRET_LOOKUP_NOT_FOUND') { throw } }
    [IO.File]::WriteAllText($tmp, "userName=mfrios@gmail.com`npassword=CANARY_ONE`n# second`nuserName=mfrios@gmail.com`npassword=CANARY_TWO`n", [Text.UTF8Encoding]::new($false))
    try { Find-Spec007ExactUsernameInSecret -Path $tmp -ExpectedUserName 'mfrios@gmail.com' | Out-Null; throw 'SECRET_LOOKUP_DUPLICATE_ACCEPTED' } catch { if ($_.Exception.Message -ne 'SECRET_LOOKUP_DUPLICATE') { throw } }
    'PASS: unique match, missing and duplicate fail closed; synthetic canaries not emitted.'
} finally {
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
}
