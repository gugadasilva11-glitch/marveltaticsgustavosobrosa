using System;
using System.Drawing;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyProduct("Marvel Tatics")]
[assembly: System.Reflection.AssemblyTitle("Marvel Tatics")]

sealed class Janela : Form
{
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr value);
    [DllImport("shell32.dll")] static extern int SetCurrentProcessExplicitAppUserModelID(string id);
    readonly Uri home;
    readonly WebView2 view = new WebView2();
    readonly Label loading = new Label();
    readonly Process parent;
    Rectangle oldBounds;
    FormWindowState oldState;
    bool fullscreen;
    bool exiting;

    Janela(Uri origin, Process host)
    {
        home = origin;
        parent = host;
        Text = "Marvel Tatics";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(10, 16, 27);
        StartPosition = FormStartPosition.CenterScreen;
        Rectangle area = Screen.PrimaryScreen.WorkingArea;
        ClientSize = new Size(Math.Min(1440, (int)(area.Width * .9)), Math.Min(900, (int)(area.Height * .86)));
        MinimumSize = new Size(Math.Min(960, area.Width), Math.Min(600, area.Height));
        WindowState = FormWindowState.Maximized;
        loading.Text = "Marvel Tatics";
        loading.Font = new Font("Segoe UI", 22, FontStyle.Bold | FontStyle.Italic);
        loading.ForeColor = Color.FromArgb(255, 207, 106);
        loading.Dock = DockStyle.Fill;
        loading.TextAlign = ContentAlignment.MiddleCenter;
        view.DefaultBackgroundColor = BackColor;
        view.AllowExternalDrop = false;
        view.Dock = DockStyle.Fill;
        Controls.Add(loading);
        Controls.Add(view);
        loading.BringToFront();
        Shown += Start;
        FormClosed += delegate { exiting = true; view.Dispose(); };
    }

    void ToggleFullscreen()
    {
        if (!fullscreen) {
            oldState = WindowState;
            oldBounds = oldState == FormWindowState.Normal ? Bounds : RestoreBounds;
            var screen = Screen.FromControl(this);
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = screen.Bounds;
        } else {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = oldBounds;
            WindowState = oldState;
        }
        fullscreen = !fullscreen;
        view.Focus();
    }

    bool Local(string address)
    {
        Uri u;
        return Uri.TryCreate(address, UriKind.Absolute, out u) && u.Scheme == home.Scheme &&
               u.Host == home.Host && u.Port == home.Port;
    }

    async void Start(object sender, EventArgs e)
    {
        try {
            // Se o servidor for encerrado externamente, a janela também precisa fechar.
            var timer = new System.Windows.Forms.Timer { Interval = 1000 };
            timer.Tick += delegate { if (parent.HasExited) Close(); };
            FormClosed += delegate { timer.Dispose(); };
            timer.Start();
            string folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                         "Marvel Tatics", "WebView2");
            var env = await CoreWebView2Environment.CreateAsync(null, folder);
            if (exiting) return;
            await view.EnsureCoreWebView2Async(env);
            if (exiting) return;
            var core = view.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsSwipeNavigationEnabled = false;
            core.Settings.AreHostObjectsAllowed = false;
            core.NavigationStarting += (s, args) => { if (!Local(args.Uri)) args.Cancel = true; };
            core.NewWindowRequested += (s, args) => {
                args.Handled = true;
                // Somente links de créditos abertos de propósito pelo jogador.
                Uri dest;
                if (args.IsUserInitiated && Uri.TryCreate(args.Uri, UriKind.Absolute, out dest)
                    && dest.Scheme == "https" && (dest.Host == "avengersalliance.fandom.com" || dest.Host == "snap.fan")) {
                    try { Process.Start(new ProcessStartInfo(dest.AbsoluteUri) { UseShellExecute = true }); }
                    catch { MessageBox.Show(this, dest.AbsoluteUri, "Créditos"); }
                }
            };
            core.WebMessageReceived += (s, args) => {
                if (!Local(args.Source)) return;
                if (args.WebMessageAsJson == "\"fullscreen\"") ToggleFullscreen();
            };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(
                "window.addEventListener('keydown',e=>{if(e.key==='F11'){e.preventDefault();if(!e.repeat)chrome.webview.postMessage('fullscreen')}},true)");
            if (exiting) return;
            core.NavigationCompleted += (s, args) => {
                if (exiting) return;
                if (!args.IsSuccess) {
                    loading.Text = "Não foi possível carregar o jogo. Feche e tente novamente.";
                    loading.BringToFront();
                    return;
                }
                loading.Hide();
                view.Focus();
            };
            core.Navigate(home.AbsoluteUri);
        } catch (WebView2RuntimeNotFoundException) {
            MessageBox.Show(this, "Instale o Microsoft Edge WebView2 Runtime e abra o jogo novamente.\n\nwinget install Microsoft.EdgeWebView2Runtime", Text);
            Close();
        } catch (Exception err) {
            if (!exiting) {
                MessageBox.Show(this, "Não foi possível iniciar a janela do jogo.\n" + err.Message, Text);
                Close();
            }
        }
    }

    [STAThread]
    static int Main(string[] args)
    {
        Uri url;
        if (args.Length != 2 || !Uri.TryCreate(args[0], UriKind.Absolute, out url)
            || url.Scheme != "http" || url.Host != "127.0.0.1") return 2;
        try {
            try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch (EntryPointNotFoundException) {}
            SetCurrentProcessExplicitAppUserModelID("MarvelTatics.Windows");
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            using (var host = Process.GetProcessById(int.Parse(args[1])))
            using (var form = new Janela(url, host)) Application.Run(form);
            return 0;
        } catch (Exception err) {
            MessageBox.Show(err.Message, "Marvel Tatics");
            return 1;
        }
    }
}
