# Skrip Pembawa Jendela Antigravity ke Depan (Focus Window)
$code = @"
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;

public class WinUtil {
    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, IntPtr ProcessId);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    [DllImport("kernel32.dll")]
    public static extern uint GetCurrentThreadId();

    [DllImport("user32.dll")]
    public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);

    [DllImport("user32.dll")]
    public static extern bool BringWindowToTop(IntPtr hWnd);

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
    public static extern bool IsWindowVisible(IntPtr hWnd);

    public static void ForceForeground(IntPtr hWnd) {
        if (hWnd == IntPtr.Zero) return;

        IntPtr fgHwnd = GetForegroundWindow();
        uint fgThread = GetWindowThreadProcessId(fgHwnd, IntPtr.Zero);
        uint curThread = GetCurrentThreadId();

        // Hubungkan thread input untuk merebut fokus dari aplikasi/game aktif (seperti Roblox)
        if (fgThread != curThread && fgThread != 0) {
            AttachThreadInput(curThread, fgThread, true);
        }

        // 9 = SW_RESTORE (kembalikan jika di-minimize)
        ShowWindow(hWnd, 9);
        BringWindowToTop(hWnd);

        // Simulasi keypress ALT (0x12) untuk bypass Foreground Lock Timeout di Windows
        keybd_event(0x12, 0, 0, 0); // ALT key down
        keybd_event(0x12, 0, 2, 0); // ALT key up

        SetForegroundWindow(hWnd);
        SwitchToThisWindow(hWnd, true);

        if (fgThread != curThread && fgThread != 0) {
            AttachThreadInput(curThread, fgThread, false);
        }
    }
}
"@

if (-not ([System.Management.Automation.PSTypeName]'WinUtil').Type) {
    Add-Type -TypeDefinition $code
}

$focused = $false

# 1. Cari via Get-Process (nama proses Antigravity atau Antigravity IDE)
$procs = Get-Process -Name "*antigravity*", "*Antigravity IDE*" -ErrorAction SilentlyContinue |
    Where-Object { $_.MainWindowHandle -ne 0 }

foreach ($p in $procs) {
    if ($p.MainWindowHandle -ne 0) {
        [WinUtil]::ForceForeground($p.MainWindowHandle)
        $focused = $true
        break
    }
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

# 3. Fallback ketiga: WScript.Shell AppActivate (sangat handal merebut fokus judul jendela)
try {
    $wsh = New-Object -ComObject WScript.Shell
    $wsh.AppActivate("Antigravity") | Out-Null
    $wsh.AppActivate("Antigravity IDE") | Out-Null
    $wsh.AppActivate("PosApotek") | Out-Null
    $wsh.AppActivate("OperoPOS") | Out-Null
} catch {}
