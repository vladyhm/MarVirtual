[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'Spec007FixtureStamp.ps1')

$cases = @(
    @{ Json = '{"seedJoinedAtUtc":"2026-12-08T05:08:35.1360835Z"}'; Expected = [DateTime]::ParseExact('2026-12-08T05:08:35.1360835Z', "yyyy-MM-dd'T'HH:mm:ss.fffffff'Z'", [Globalization.CultureInfo]::InvariantCulture, ([Globalization.DateTimeStyles]::AssumeUniversal -bor [Globalization.DateTimeStyles]::AdjustToUniversal)) },
    @{ Json = '{"seedJoinedAtUtc":"2030-01-02T03:04:05.0000001Z"}'; Expected = [DateTime]::ParseExact('2030-01-02T03:04:05.0000001Z', "yyyy-MM-dd'T'HH:mm:ss.fffffff'Z'", [Globalization.CultureInfo]::InvariantCulture, ([Globalization.DateTimeStyles]::AssumeUniversal -bor [Globalization.DateTimeStyles]::AdjustToUniversal)) }
)

$passed = 0
foreach ($case in $cases) {
    $actual = ConvertFrom-Spec007FixtureSeedStamp -ManifestJson $case.Json
    if ($actual.Ticks -ne $case.Expected.Ticks -or $actual.Kind -ne [DateTimeKind]::Utc) { throw 'FIXTURE_STAMP_TICKS_REGRESSION' }
    $passed++
}
try { ConvertFrom-Spec007FixtureSeedStamp -ManifestJson '{"seedJoinedAtUtc":"not-a-timestamp"}' | Out-Null; throw 'FIXTURE_STAMP_INVALID_ACCEPTED' } catch { if ($_.Exception.Message -ne 'FIXTURE_MANIFEST_STAMP_INVALID') { throw } }
try { ConvertFrom-Spec007FixtureSeedStamp -ManifestJson '{}' | Out-Null; throw 'FIXTURE_STAMP_MISSING_ACCEPTED' } catch { if ($_.Exception.Message -ne 'FIXTURE_MANIFEST_STAMP_MISSING') { throw } }
[PSCustomObject]@{ status='PASS'; precisionCases=$passed; malformedRejected=$true; missingRejected=$true; powershell=$PSVersionTable.PSVersion.ToString() }
