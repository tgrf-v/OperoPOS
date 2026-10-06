# Skrip Pembawa Jendela Antigravity ke Depan (Focus Window)
$code = @"
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;

public class WinUtil {
    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [DllImport("user32.dll")]
    public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);

    [DllImport("user32.dll")]
    public static extern bool SwitchToThisWindow(IntPtr hWnd, bool fAltTab);

    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);

    public static void ForceForeground(IntPtr hWnd) {
        if (hWnd == IntPtr.Zero) return;

        // 9 = SW_RESTORE (kembalikan jika di-minimize)
        ShowWindow(hWnd, 9);

        // Simulasi keypress ALT untuk bypass Foreground Lock Timeout di Windows
        keybd_event(0, 0, 0, 0);
        SetForegroundWindow(hWnd);
        SwitchToThisWindow(hWnd, true);
    }
}
"@

if (-not ([System.Management.Automation.PSTypeName]'WinUtil').Type) {
    Add-Type -TypeDefinition $code
}

$focused = $false

# 1. Cari via Get-Process (nama proses Antigravity atau Antigravity IDE yang memiliki MainWindowHandle)
$proc = Get-Process -Name "*antigravity*", "*Antigravity IDE*" -ErrorAction SilentlyContinue |
    Where-Object { $_.MainWindowHandle -ne 0 } |
    Select-Object -First 1

if ($proc -and $proc.MainWindowHandle -ne 0) {
    [WinUtil]::ForceForeground($proc.MainWindowHandle)
    $focused = $true
}

# 2. Jika belum ditemukan (misal di beberapa versi Electron), cari via EnumWindows judul jendela
if (-not $focused) {
    $targetHWnd = [IntPtr]::Zero

    [WinUtil]::EnumWindows({
        param($hWnd, $lParam)
        $sb = New-Object System.Text.StringBuilder 512
        [WinUtil]::GetWindowText($hWnd, $sb, 512) | Out-Null
        $title = $sb.ToString()
        
        if (![string]::IsNullOrWhiteSpace($title)) {
            if ($title -like "*Antigravity*" -or $title -like "*PosApotek*" -or $title -like "*OperoPOS*") {
                if ([WinUtil]::IsWindowVisible($hWnd)) {
                    $script:targetHWnd = $hWnd
                    return $false # Stop enumerating
                }
            }
        }
        return $true
    }, [IntPtr]::Zero) | Out-Null

    if ($targetHWnd -ne [IntPtr]::Zero) {
        [WinUtil]::ForceForeground($targetHWnd)
        $focused = $true
    }
}

# 3. Fallback ketiga: WScript.Shell AppActivate
try {
    $wsh = New-Object -ComObject WScript.Shell
    $wsh.AppActivate("Antigravity") | Out-Null
    $wsh.AppActivate("Antigravity IDE") | Out-Null
} catch {}
