function Find-Spec007ExactUsernameInSecret {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)][string]$Path,
        [Parameter(Mandatory=$true)][string]$ExpectedUserName
    )
    if ([string]::IsNullOrWhiteSpace($ExpectedUserName)) { throw 'SECRET_LOOKUP_INVALID' }
    $reader = $null
    $line = $null
    $text = $null
    $match = $null
    $value = $null
    $matches = 0
    try {
        $reader = [IO.File]::OpenText($Path)
        while (($line = $reader.ReadLine()) -ne $null) {
            $text = $line.Trim()
            if ($text.StartsWith('#')) { continue }
            $match = [regex]::Match($text, '^userName\s*=(.*)$')
            if (-not $match.Success) { continue }
            $value = $match.Groups[1].Value.Trim()
            if ($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length-1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length-1] -eq "'"))) {
                $value = $value.Substring(1, $value.Length - 2)
            }
            if ([string]::Equals($value, $ExpectedUserName, [StringComparison]::OrdinalIgnoreCase)) { $matches++ }
            $value = $null
            if ($matches -gt 1) { throw 'SECRET_LOOKUP_DUPLICATE' }
        }
    } catch {
        if ($_.Exception.Message -eq 'SECRET_LOOKUP_DUPLICATE') { throw }
        throw 'SECRET_LOOKUP_READ_FAILED'
    } finally {
        if ($reader) { $reader.Dispose() }
        $line = $null; $text = $null; $match = $null; $value = $null
    }
    if ($matches -eq 0) { throw 'SECRET_LOOKUP_NOT_FOUND' }
    return @{ userName = $ExpectedUserName }
}
