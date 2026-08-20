using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Threading;
using System.Windows.Forms;

namespace HisoraOffline
{
    static class Program
    {
        private static Process serverProcess = null;
        private static NotifyIcon trayIcon;
        private static ContextMenu trayMenu;

        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            string appDir = AppDomain.CurrentDomain.BaseDirectory;
            Directory.SetCurrentDirectory(appDir);

            // 1. Ensure required directories exist
            EnsureDirectories(appDir);

            // 2. Start background server if not already answering
            StartServerIfNeeded(appDir);

            // 3. Open Browser
            OpenApplication();

            // 4. Setup Tray Icon for convenient background control
            trayMenu = new ContextMenu();
            trayMenu.MenuItems.Add("🌐 HISORA Öffnen", (s, e) => OpenApplication());
            trayMenu.MenuItems.Add("📁 Rechnungsordner öffnen (invoices/)", (s, e) => OpenFolder(Path.Combine(appDir, "invoices")));
            trayMenu.MenuItems.Add("💾 Datenordner öffnen (data/)", (s, e) => OpenFolder(Path.Combine(appDir, "data")));
            trayMenu.MenuItems.Add("-");
            trayMenu.MenuItems.Add("❌ Beenden", (s, e) => ExitApp());

            trayIcon = new NotifyIcon();
            trayIcon.Text = "HISORA – Rechnungsverwaltung & Faktura (Offline)";
            string icoPath = Path.Combine(appDir, "app.ico");
            if (File.Exists(icoPath))
            {
                try { trayIcon.Icon = new Icon(icoPath); }
                catch { trayIcon.Icon = SystemIcons.Application; }
            }
            else
            {
                trayIcon.Icon = SystemIcons.Application;
            }
            trayIcon.ContextMenu = trayMenu;
            trayIcon.Visible = true;
            trayIcon.DoubleClick += (s, e) => OpenApplication();

            trayIcon.ShowBalloonTip(3000, "HISORA Offline", "Die Rechnungsverwaltung läuft offline auf http://localhost:3001", ToolTipIcon.Info);

            Application.Run();
        }

        static void EnsureDirectories(string baseDir)
        {
            try
            {
                string[] dirs = new string[] { "data", "invoices", "backups", "assets" };
                foreach (string d in dirs)
                {
                    string path = Path.Combine(baseDir, d);
                    if (!Directory.Exists(path))
                    {
                        Directory.CreateDirectory(path);
                    }
                }
            }
            catch { }
        }

        static bool IsServerRunning()
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:3001/api/health");
                req.Timeout = 1000;
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    return resp.StatusCode == HttpStatusCode.OK;
                }
            }
            catch
            {
                return false;
            }
        }

        static string FindNodeExecutable(string baseDir)
        {
            // 1. Check local portable binary in bin/ or root
            string[] localCandidates = new string[]
            {
                Path.Combine(baseDir, "bin", "node.exe"),
                Path.Combine(baseDir, "node.exe"),
            };

            foreach (string candidate in localCandidates)
            {
                if (File.Exists(candidate)) return candidate;
            }

            // 2. Check standard installation directories
            string[] systemCandidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"nodejs\node.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"nodejs\node.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Programs\nodejs\node.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), @"npm\node.exe"),
            };

            foreach (string candidate in systemCandidates)
            {
                if (File.Exists(candidate)) return candidate;
            }

            // 3. Fallback to system PATH
            return "node.exe";
        }

        static void StartServerIfNeeded(string baseDir)
        {
            if (IsServerRunning()) return;

            try
            {
                string nodePath = FindNodeExecutable(baseDir);

                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = nodePath;
                psi.Arguments = "--import tsx server/index.ts";
                psi.WorkingDirectory = baseDir;
                psi.CreateNoWindow = true;
                psi.UseShellExecute = false;
                psi.WindowStyle = ProcessWindowStyle.Hidden;

                serverProcess = Process.Start(psi);

                // Wait up to 5 seconds for health check
                for (int i = 0; i < 25; i++)
                {
                    Thread.Sleep(200);
                    if (IsServerRunning()) break;
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show("Node.js Laufzeitumgebung konnte nicht gestartet werden:\n\n" + ex.Message + "\n\nTipp: Stellen Sie sicher, dass der 'bin'-Ordner mit 'node.exe' vorhanden ist.", "HISORA Startfehler", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        static void OpenApplication()
        {
            string url = "http://localhost:3001";
            try
            {
                // Try launching Chrome or Edge in app-window mode
                string edgePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe");
                if (!File.Exists(edgePath))
                {
                    edgePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe");
                }

                if (File.Exists(edgePath))
                {
                    Process.Start(edgePath, "--app=" + url);
                    return;
                }

                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch
            {
                try
                {
                    Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
                }
                catch { }
            }
        }

        static void OpenFolder(string path)
        {
            try
            {
                if (Directory.Exists(path))
                {
                    Process.Start("explorer.exe", path);
                }
            }
            catch { }
        }

        static void ExitApp()
        {
            if (trayIcon != null)
            {
                trayIcon.Visible = false;
                trayIcon.Dispose();
            }

            try
            {
                if (serverProcess != null && !serverProcess.HasExited)
                {
                    serverProcess.Kill();
                }
            }
            catch { }

            Application.Exit();
        }
    }
}
