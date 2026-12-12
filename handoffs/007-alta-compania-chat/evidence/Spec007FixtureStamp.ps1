function ConvertFrom-Spec007FixtureSeedStamp {
    [CmdletBinding()]
    param([Parameter(Mandatory=$true)][string]$ManifestJson)

    $match = [regex]::Match($ManifestJson, '"seedJoinedAtUtc"\s*:\s*"(?<stamp>[^"]+)"')
    if (-not $match.Success) { throw 'FIXTURE_MANIFEST_STAMP_MISSING' }
    $literal = $match.Groups['stamp'].Value
    $format = "yyyy-MM-dd'T'HH:mm:ss.fffffff'Z'"
    try {
        return [DateTime]::ParseExact(
            $literal,
            $format,
            [Globalization.CultureInfo]::InvariantCulture,
            ([Globalization.DateTimeStyles]::AssumeUniversal -bor [Globalization.DateTimeStyles]::AdjustToUniversal)
        )
    } catch {
        throw 'FIXTURE_MANIFEST_STAMP_INVALID'
    }
}
