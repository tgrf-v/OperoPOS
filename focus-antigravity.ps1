# Skrip Pembawa Jendela Antigravity ke Depan (Focus Window Across Desktop Sessions)
$dllPath = Join-Path $PSScriptRoot "focus-antigravity.dll"

if (-not ([System.Management.Automation.PSTypeName]'AntigravityFocuser').Type) {
    if (Test-Path $dllPath) {
        [System.Reflection.Assembly]::LoadFrom($dllPath) | Out-Null
    } else {
        # Fallback jika DLL belum ada
        & "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /target:library /out:$dllPath (Join-Path $PSScriptRoot "focus-antigravity.cs") | Out-Null
        [System.Reflection.Assembly]::LoadFrom($dllPath) | Out-Null
    }
}

# Jalankan fokus jendela
[AntigravityFocuser]::FocusWindow() | Out-Null
