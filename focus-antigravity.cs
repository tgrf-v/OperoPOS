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

        Thread t = new Thread(() => {
            IntPtr hDefault = OpenDesktop("default", 0, false, 0x01FF);
            if (hDefault == IntPtr.Zero) {
                hDefault = OpenDesktop("default", 0, false, 0x0040 | 0x0001);
            }

            if (hDefault == IntPtr.Zero) return;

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

                    if (title.IndexOf("PosApotek", StringComparison.OrdinalIgnoreCase) >= 0 ||
                        title.IndexOf("OperoPOS", StringComparison.OrdinalIgnoreCase) >= 0 ||
                        title.IndexOf("Antigravity", StringComparison.OrdinalIgnoreCase) >= 0) {
                        if (title.IndexOf("Google Chrome", StringComparison.OrdinalIgnoreCase) < 0 &&
                            title.IndexOf("Edge", StringComparison.OrdinalIgnoreCase) < 0) {
                            targetHWnd = hWnd;
                            return false;
                        }
                    }
                }
                return true;
            }, IntPtr.Zero);

            if (targetHWnd == IntPtr.Zero) {
                CloseDesktop(hDefault);
                return;
            }

            IntPtr fgHwnd = GetForegroundWindow();
            uint fgThread = GetWindowThreadProcessId(fgHwnd, IntPtr.Zero);
            uint curThread = GetCurrentThreadId();

            if (fgThread != curThread && fgThread != 0) {
                AttachThreadInput(curThread, fgThread, true);
            }

            ShowWindow(targetHWnd, 9);
            BringWindowToTop(targetHWnd);

            keybd_event(0x12, 0, 0, 0);
            keybd_event(0x12, 0, 2, 0);

            SetForegroundWindow(targetHWnd);
            SwitchToThisWindow(targetHWnd, true);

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
