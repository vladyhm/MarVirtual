[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateSet('Username', 'Password', 'Probe', 'Clear', 'SyntheticSelfTest')]
    [string]$Action,
    [ValidateSet('A-SIN-CHAT','A-SIN-CHAT')]
    [string]$Identity = 'A-SIN-CHAT'
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$secretPath = Join-Path $repoRoot '.secrets\Credenciales.env'
$sectionHeader = switch ($Identity) {
    'A-SIN-CHAT' { '# Usuario SIN ACCESOS portal FARO (QA)' }
    'A-SIN-CHAT' { '# Usuario SIN ACCEOS portal FARO (QA)' }
}

if (-not ('FaroQaClipboard.NativeClipboard' -as [type])) {
    Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

namespace FaroQaClipboard {
    public static class NativeClipboard {
        private const uint CF_UNICODETEXT = 13;
        private const uint GMEM_MOVEABLE = 0x0002;
        private const int ExcludeProcessing = 1;
        private const int NoHistory = 2;
        private const int NoCloud = 4;

        [DllImport("user32.dll", SetLastError=true)] private static extern bool OpenClipboard(IntPtr owner);
        [DllImport("user32.dll", SetLastError=true)] private static extern bool EmptyClipboard();
        [DllImport("user32.dll", SetLastError=true)] private static extern bool CloseClipboard();
        [DllImport("user32.dll", CharSet=CharSet.Unicode, SetLastError=true)] private static extern uint RegisterClipboardFormat(string name);
        [DllImport("user32.dll", SetLastError=true)] private static extern IntPtr SetClipboardData(uint format, IntPtr memory);
        [DllImport("user32.dll", SetLastError=true)] private static extern IntPtr GetClipboardData(uint format);
        [DllImport("user32.dll", SetLastError=true)] private static extern bool IsClipboardFormatAvailable(uint format);
        [DllImport("kernel32.dll", SetLastError=true)] private static extern IntPtr GlobalAlloc(uint flags, UIntPtr bytes);
        [DllImport("kernel32.dll", SetLastError=true)] private static extern IntPtr GlobalLock(IntPtr memory);
        [DllImport("kernel32.dll", SetLastError=true)] private static extern bool GlobalUnlock(IntPtr memory);
        [DllImport("kernel32.dll", SetLastError=true)] private static extern IntPtr GlobalFree(IntPtr memory);
        [DllImport("kernel32.dll")] private static extern IntPtr GetConsoleWindow();

        private static bool OpenWithRetry() {
            for (int i = 0; i < 20; i++) {
                if (OpenClipboard(GetConsoleWindow())) return true;
                System.Threading.Thread.Sleep(50);
            }
            return false;
        }

        private static IntPtr MakeGlobal(byte[] bytes) {
            IntPtr memory = GlobalAlloc(GMEM_MOVEABLE, (UIntPtr)bytes.Length);
            if (memory == IntPtr.Zero) return IntPtr.Zero;
            IntPtr pointer = GlobalLock(memory);
            if (pointer == IntPtr.Zero) { GlobalFree(memory); return IntPtr.Zero; }
            Marshal.Copy(bytes, 0, pointer, bytes.Length);
            GlobalUnlock(memory);
            return memory;
        }

        private static bool Put(uint format, byte[] bytes) {
            IntPtr memory = MakeGlobal(bytes);
            if (memory == IntPtr.Zero) return false;
            if (SetClipboardData(format, memory) != IntPtr.Zero) return true;
            GlobalFree(memory);
            return false;
        }

        private static bool PutDwordFormat(string name) {
            uint format = RegisterClipboardFormat(name);
            return format != 0 && Put(format, new byte[] { 0, 0, 0, 0 });
        }

        public static bool SetText(string text) {
            if (text == null) return false;
            if (!OpenWithRetry()) return false;
            try {
                if (!EmptyClipboard()) return false;
                if (!PutDwordFormat("ExcludeClipboardContentFromMonitorProcessing")) return false;
                if (!PutDwordFormat("CanIncludeInClipboardHistory")) return false;
                if (!PutDwordFormat("CanUploadToCloudClipboard")) return false;
                byte[] bytes = System.Text.Encoding.Unicode.GetBytes(text + "\0");
                return Put(CF_UNICODETEXT, bytes);
            }
            finally { CloseClipboard(); }
        }

        public static string ReadText() {
            if (!OpenWithRetry()) return null;
            try {
                IntPtr memory = GetClipboardData(CF_UNICODETEXT);
                if (memory == IntPtr.Zero) return null;
                IntPtr pointer = GlobalLock(memory);
                if (pointer == IntPtr.Zero) return null;
                try { return Marshal.PtrToStringUni(pointer); }
                finally { GlobalUnlock(memory); }
            }
            finally { CloseClipboard(); }
        }

        public static bool HasPrivacyFormats() {
            uint exclude = RegisterClipboardFormat("ExcludeClipboardContentFromMonitorProcessing");
            uint history = RegisterClipboardFormat("CanIncludeInClipboardHistory");
            uint cloud = RegisterClipboardFormat("CanUploadToCloudClipboard");
            return exclude != 0 && history != 0 && cloud != 0 &&
                IsClipboardFormatAvailable(exclude) &&
                IsClipboardFormatAvailable(history) &&
                IsClipboardFormatAvailable(cloud);
        }

        public static bool Clear() {
            if (!OpenWithRetry()) return false;
            try { return EmptyClipboard(); }
            finally { CloseClipboard(); }
        }

        public static bool IsUnicodeTextAvailable() { return IsClipboardFormatAvailable(CF_UNICODETEXT); }
    }
}
'@
}

function Read-QaFields {
    if (-not (Test-Path -LiteralPath $secretPath -PathType Leaf)) { throw ($Identity + '_SECRET_SOURCE_UNAVAILABLE') }
    $reader = [IO.File]::OpenText($secretPath)
    $found = $false
    $fields = @{}
    try {
        while (($line = $reader.ReadLine()) -ne $null) {
            if (-not $found) {
                if ($line.Trim() -ceq $sectionHeader) { $found = $true }
                continue
            }
            $trimmed = $line.Trim()
            if ($trimmed.StartsWith('#')) { break }
            if ($trimmed.Length -eq 0) { continue }
            $match = [regex]::Match($trimmed, '^([^=]+)=(.*)$')
            if (-not $match.Success) { continue }
            $key = $match.Groups[1].Value.Trim()
            if ($key -cnotin @('userName', 'password', 'applicationCode')) { continue }
            if ($fields.ContainsKey($key)) { throw ($Identity + '_SECRET_DUPLICATE_FIELD') }
            $value = $match.Groups[2].Value.Trim()
            if ($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length - 1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length - 1] -eq "'"))) {
                $value = $value.Substring(1, $value.Length - 2)
            }
            $fields[$key] = $value
        }
    }
    finally { $reader.Dispose() }

    if (-not $found) { throw ($Identity + '_SECRET_SECTION_NOT_FOUND') }
    foreach ($key in @('userName', 'password', 'applicationCode')) {
        if (-not $fields.ContainsKey($key) -or [string]::IsNullOrWhiteSpace([string]$fields[$key])) { throw ($Identity + '_SECRET_FIELD_MISSING') }
    }
    if ($fields['applicationCode'] -cne 'ELFARO') { throw ($Identity + '_APPLICATION_CODE_MISMATCH') }
    return $fields
}

switch ($Action) {
    'Clear' {
        if (-not [FaroQaClipboard.NativeClipboard]::Clear()) { throw 'CLIPBOARD_CLEAR_FAILED' }
        if ([FaroQaClipboard.NativeClipboard]::IsUnicodeTextAvailable()) { throw 'CLIPBOARD_NOT_EMPTY_AFTER_CLEAR' }
        'Clipboard cleared; no credential value emitted.'
        break
    }
    'SyntheticSelfTest' {
        $marker = 'SPEC007-CLIPBOARD-SYNTHETIC-CHECK'
        $set = [FaroQaClipboard.NativeClipboard]::SetText($marker)
        $roundTrip = if ($set) { [FaroQaClipboard.NativeClipboard]::ReadText() -ceq $marker } else { $false }
        $privacyFormats = [FaroQaClipboard.NativeClipboard]::HasPrivacyFormats()
        $cleared = [FaroQaClipboard.NativeClipboard]::Clear()
        $empty = -not [FaroQaClipboard.NativeClipboard]::IsUnicodeTextAvailable()
        if (-not ($roundTrip -and $privacyFormats -and $cleared -and $empty)) { throw 'SYNTHETIC_CLIPBOARD_SELF_TEST_FAILED' }
        'Synthetic native clipboard round-trip: PASS; history/cloud exclusion formats: present; clipboard cleared: PASS.'
        break
    }
    'Probe' {
        $marker = 'SPEC007-CLIPBOARD-PROBE'
        if (-not [FaroQaClipboard.NativeClipboard]::SetText($marker)) { throw 'SYNTHETIC_CLIPBOARD_PROBE_STAGE_FAILED' }
        if (-not [FaroQaClipboard.NativeClipboard]::HasPrivacyFormats()) {
            [FaroQaClipboard.NativeClipboard]::Clear() | Out-Null
            throw 'SYNTHETIC_CLIPBOARD_PRIVACY_FORMATS_MISSING'
        }
        'Synthetic probe staged; paste once into the observed IAB field, verify the fixed marker, clear that field, then run -Action Clear.'
        break
    }
    default {
        $fields = Read-QaFields
        $value = if ($Action -eq 'Username') { [string]$fields['userName'] } else { [string]$fields['password'] }
        if (-not [FaroQaClipboard.NativeClipboard]::SetText($value)) { throw ($Identity + '_CLIPBOARD_STAGE_FAILED') }
        if (-not [FaroQaClipboard.NativeClipboard]::HasPrivacyFormats()) {
            [FaroQaClipboard.NativeClipboard]::Clear() | Out-Null
            throw ($Identity + '_CLIPBOARD_PRIVACY_FORMATS_MISSING')
        }
        "$Identity $Action staged in native clipboard with history/cloud exclusion; paste once, then run -Action Clear. No value emitted."
        $fields.Clear()
        $value = $null
    }
}
