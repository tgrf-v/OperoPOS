# Skrip Pembawa Jendela Antigravity ke Depan (Focus Window Across Desktop Sessions)
$code = @"
using System;
using System.Text;
using System.Threading;
using System.Runtime.InteropServices;

public class AntigravityFocuser {
    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr OpenDesktop(string lpszDesktop, uint dwFlags, bool fInherit, uint dwDesiredAccess);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool SetThreadDesktop(IntPtr hDesktop);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool CloseDesktop(IntPtr hDesktop);

    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern bool EnumDesktopWindows(IntPtr hDesktop, EnumWindowsProc lpfn, IntPtr lParam);

    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, IntPtr ProcessId);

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

    public static bool FocusWindow() {
        bool success = false;

        // Wajib menggunakan Thread baru tanpa windows/hooks agar SetThreadDesktop tidak error 170 (ERROR_BUSY)
        Thread t = new Thread(() => {
            IntPtr hDefault = OpenDesktop("default", 0, false, 0x01FF);
            if (hDefault == IntPtr.Zero) {
                hDefault = OpenDesktop("default", 0, false, 0x0040 | 0x0001);
            }

            if (hDefault == IntPtr.Zero) return;

            // Berpindah dari desktop sandbox (exebox) ke desktop interaktif pengguna
            if (!SetThreadDesktop(hDefault)) {
                CloseDesktop(hDefault);
                return;
            }

            IntPtr targetHWnd = IntPtr.Zero;

            EnumDesktopWindows(hDefault, (hWnd, lParam) => {
                if (IsWindowVisible(hWnd)) {
                    var sb = new StringBuilder(512);
                    GetWindowText(hWnd, sb, 512);
                    string title = sb.ToString();

                    // Cocokkan judul jendela kerja Antigravity
                    if (title.IndexOf("PosApotek", StringComparison.OrdinalIgnoreCase) >= 0 ||
                        title.IndexOf("OperoPOS", StringComparison.OrdinalIgnoreCase) >= 0 ||
                        title.IndexOf("Antigravity", StringComparison.OrdinalIgnoreCase) >= 0) {
                        if (title.IndexOf("Google Chrome", StringComparison.OrdinalIgnoreCase) < 0 &&
                            title.IndexOf("Edge", StringComparison.OrdinalIgnoreCase) < 0) {
                            targetHWnd = hWnd;
                            return false; // Berhenti mencari
                        }
                    }
                }
                return true;
            }, IntPtr.Zero);

            if (targetHWnd == IntPtr.Zero) {
                CloseDesktop(hDefault);
                return;
            }

            // Dapatkan thread jendela yang sedang aktif di layar (misal Roblox atau game lain)
            IntPtr fgHwnd = GetForegroundWindow();
            uint fgThread = GetWindowThreadProcessId(fgHwnd, IntPtr.Zero);
            uint curThread = GetCurrentThreadId();

            // Hubungkan input queue untuk merebut izin fokus
            if (fgThread != curThread && fgThread != 0) {
                AttachThreadInput(curThread, fgThread, true);
            }

            // 9 = SW_RESTORE (pulihkan jika jendela diminimize)
            ShowWindow(targetHWnd, 9);
            BringWindowToTop(targetHWnd);

            // Simulasi ALT key down & up untuk membypass Foreground Lock Timeout Windows
            keybd_event(0x12, 0, 0, 0);
            keybd_event(0x12, 0, 2, 0);

            SetForegroundWindow(targetHWnd);
            SwitchToThisWindow(targetHWnd, true);

            // Lepaskan kaitan input queue
            if (fgThread != curThread && fgThread != 0) {
                AttachThreadInput(curThread, fgThread, false);
            }

            CloseDesktop(hDefault);
            success = true;
        });

        t.SetApartmentState(ApartmentState.STA);
        t.Start();
        t.Join();

        return success;
    }
}
"@

if (-not ([System.Management.Automation.PSTypeName]'AntigravityFocuser').Type) {
    Add-Type -TypeDefinition $code
}

# Jalankan fokus jendela
[AntigravityFocuser]::FocusWindow() | Out-Null
