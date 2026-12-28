using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Reflection;
using System.Runtime.Versioning;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using Microsoft.Win32;
using Forms = System.Windows.Forms;

[assembly: AssemblyTitle("AuraBio")]
[assembly: AssemblyProduct("AuraBio")]
[assembly: AssemblyDescription("Shows what you are doing on your AuraBio page")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: TargetFramework(".NETFramework,Version=v4.8")]

namespace AuraBio
{
    public class Program
    {
        [STAThread]
        public static void Main(string[] args)
        {
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            bool first;
            using (new Mutex(true, "AuraBio.App", out first))
            using (var show = new EventWaitHandle(false, EventResetMode.AutoReset, "AuraBio.Show"))
            {
                if (!first) { show.Set(); return; } // already running: bring that one up
                var app = new Application { ShutdownMode = ShutdownMode.OnExplicitShutdown };
                var window = new MainWindow();
                ThreadPool.RegisterWaitForSingleObject(show, delegate { app.Dispatcher.BeginInvoke(new Action(window.Open)); }, null, -1, false);
                if (!args.Contains("--quiet")) window.Open();
                app.Run();
            }
        }
    }

    public class MainWindow : Window
    {
        const int AwayMinutes = 5, RepeatSeconds = 120;
        const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";

        readonly Config config = Config.Load();
        readonly DispatcherTimer timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(3) };
        readonly Forms.NotifyIcon tray = new Forms.NotifyIcon();
        readonly FrameworkElement ui;
        string pending, link;      // the key that waits for a yes in the browser, and the page that asks
        DateTime pendingUntil;
        string lastSent, nowKey;
        DateTime sentAt, nowSince, retryAt;
        bool busy, toldAboutTray;

        T Get<T>(string name) where T : class { return (T)ui.FindName(name); }

        public MainWindow()
        {
            Title = "AuraBio"; Width = 400; Height = 620; ResizeMode = ResizeMode.CanMinimize;
            WindowStartupLocation = WindowStartupLocation.CenterScreen;
            Background = new SolidColorBrush(Color.FromRgb(11, 20, 55));
            var exe = Assembly.GetExecutingAssembly();
            using (var xaml = exe.GetManifestResourceStream("ui.xaml")) ui = (FrameworkElement)XamlReader.Load(xaml);
            using (var png = exe.GetManifestResourceStream("logo.png"))
            {
                var logo = BitmapFrame.Create(png, BitmapCreateOptions.None, BitmapCacheOption.OnLoad);
                Icon = logo;
                Get<Image>("Logo").Source = logo;
            }
            Content = ui;

            Get<Button>("Connect").Click += delegate { StartConnect(); };
            Get<Button>("CopyLink").Click += delegate { Clipboard.SetDataObject(link, true); Get<Button>("CopyLink").Content = "Link copied"; };
            Get<Button>("CancelConnect").Click += delegate { pending = null; Refresh(); };
            Get<Button>("Pause").Click += delegate { TogglePause(); };
            Get<Button>("OpenPage").Click += delegate { Browse(Client.Site + "/" + config.Username); };
            Get<Button>("Disconnect").Click += delegate { Disconnect(); };
            Bind("Songs", config.Songs, delegate(bool on) { config.Songs = on; });
            Bind("Games", config.Games, delegate(bool on) { config.Games = on; });
            Bind("Project", config.Project, delegate(bool on) { config.Project = on; });
            Bind("Startup", StartsWithWindows(), SetStartup);

            tray.Icon = System.Drawing.Icon.ExtractAssociatedIcon(exe.Location);
            tray.Text = "AuraBio";
            tray.Visible = true;
            tray.MouseClick += delegate(object s, Forms.MouseEventArgs e) { if (e.Button == Forms.MouseButtons.Left) Open(); };
            tray.ContextMenuStrip = new Forms.ContextMenuStrip();
            tray.ContextMenuStrip.Items.Add("Open", null, delegate { Open(); });
            tray.ContextMenuStrip.Items.Add("Pause or resume", null, delegate { TogglePause(); });
            tray.ContextMenuStrip.Items.Add("Quit", null, delegate { Quit(); });

            timer.Tick += delegate { Tick(); };
            timer.Start();
            Refresh();
            DrawApps();
        }

        protected override void OnSourceInitialized(EventArgs e)
        {
            base.OnSourceInitialized(e);
            int dark = 1; // dark title bar
            DwmSetWindowAttribute(new WindowInteropHelper(this).Handle, 20, ref dark, 4);
        }

        [System.Runtime.InteropServices.DllImport("dwmapi.dll")]
        static extern int DwmSetWindowAttribute(IntPtr window, int attribute, ref int value, int size);

        public void Open() { Show(); WindowState = WindowState.Normal; Activate(); }

        protected override void OnClosing(System.ComponentModel.CancelEventArgs e)
        {
            e.Cancel = true; // the cross hides the window; Quit is in the tray menu
            Hide();
            if (toldAboutTray) return;
            toldAboutTray = true;
            tray.ShowBalloonTip(4000, "AuraBio still runs", "Click its icon near the clock to open or quit it.", Forms.ToolTipIcon.None);
        }

        async void Quit()
        {
            timer.Stop();
            tray.Visible = false;
            Hide();
            var token = config.Token;
            if (token != null) await Task.WhenAny(Send("POST", token, new Dictionary<string, object>()), Task.Delay(3000));
            Application.Current.Shutdown();
        }

        static void Browse(string url) { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); }

        static Task<Tuple<int, Dictionary<string, object>>> Send(string method, string token, object body)
        {
            return Task.Run(delegate
            {
                Dictionary<string, object> answer;
                var status = Client.Call(method, token, body, out answer);
                return Tuple.Create(status, answer);
            });
        }

        // ---- Connecting ----

        void StartConnect()
        {
            pending = Client.NewToken();
            pendingUntil = DateTime.UtcNow.AddMinutes(10);
            var device = Client.DeviceId(pending);
            Get<Button>("CopyLink").Content = "Copy the link instead";
            Get<TextBlock>("Code").Text = (device.Substring(0, 3) + "-" + device.Substring(3, 3)).ToUpperInvariant();
            link = Client.Site + "/connect?source=pc&device=" + device;
            Browse(link);
            Refresh();
        }

        async Task CheckConnect()
        {
            var token = pending;
            if (DateTime.UtcNow > pendingUntil) { pending = null; Refresh(); return; }
            var result = await Send("GET", token, null);
            if (pending != token || result.Item1 != 200) return;
            pending = null;
            config.SetToken(token);
            config.Username = (string)result.Item2["username"];
            config.Save();
            lastSent = null;
            Refresh();
            Open();
        }

        async void Disconnect()
        {
            var token = config.Token;
            Forget();
            if (token != null) await Send("DELETE", token, null);
        }

        void Forget() { config.SetToken(null); config.Username = ""; config.Save(); Refresh(); }

        // ---- Watching ----

        async void Tick()
        {
            if (busy) return;
            busy = true;
            try
            {
                if (pending != null) await CheckConnect();
                else if (config.Token != null) await Update();
            }
            finally { busy = false; }
        }

        bool Shown(Found found)
        {
            bool show;
            if (!config.Show.TryGetValue(found.Exe, out show))
            {
                show = found.Known || found.Game; // anything unknown stays private until it is switched on
                config.Show[found.Exe] = show;
                config.Names[found.Exe] = found.Name;
                config.Save();
                DrawApps();
            }
            return show && (config.Games || !found.Game);
        }

        async Task Update()
        {
            var front = Watcher.Front(config.Project);
            // This window or the desktop in front: keep what was there.
            if (front == null && !config.Paused && !Watcher.Away(AwayMinutes) && lastSent != null && (DateTime.UtcNow - sentAt).TotalSeconds < RepeatSeconds) return;

            var body = new Dictionary<string, object>();
            if (!config.Paused)
            {
                if (front != null && !Watcher.Away(AwayMinutes) && Shown(front))
                {
                    if (nowKey != front.Exe) { nowKey = front.Exe; nowSince = DateTime.UtcNow; }
                    body["app"] = front.App; body["name"] = front.Name;
                    if (front.Detail != null) body["detail"] = front.Detail;
                }
                var song = config.Songs ? Watcher.Song() : null;
                if (song != null)
                {
                    body["music"] = song;
                    if (!body.ContainsKey("name")) { body["app"] = "spotify"; if (nowKey != song) { nowKey = song; nowSince = DateTime.UtcNow; } }
                }
                if (body.Count > 0) body["since"] = (long)(nowSince - new DateTime(1970, 1, 1)).TotalMilliseconds;
            }

            ShowNow(body);
            var text = string.Join("|", body.Values);
            if (DateTime.UtcNow < retryAt || (text == lastSent && (body.Count == 0 || (DateTime.UtcNow - sentAt).TotalSeconds < RepeatSeconds))) return;

            var result = await Send("POST", config.Token, body);
            if (result.Item1 == 200) { lastSent = text; sentAt = DateTime.UtcNow; Status(null); }
            else if (result.Item1 == 401) Forget(); // removed in the dashboard
            else { retryAt = DateTime.UtcNow.AddSeconds(20); Status("Cannot reach AuraBio. Trying again soon."); }
        }

        void TogglePause()
        {
            config.Paused = !config.Paused;
            config.Save();
            Refresh();
            Tick();
        }

        // ---- Drawing ----

        void Refresh()
        {
            var connected = config.Token != null;
            Get<UIElement>("Welcome").Visibility = !connected && pending == null ? Visibility.Visible : Visibility.Collapsed;
            Get<UIElement>("Waiting").Visibility = pending != null ? Visibility.Visible : Visibility.Collapsed;
            Get<UIElement>("Main").Visibility = connected && pending == null ? Visibility.Visible : Visibility.Collapsed;
            Get<TextBlock>("User").Text = connected ? "aurabio.app/" + config.Username : "";
            Get<Button>("Pause").Content = config.Paused ? "Resume" : "Pause";
        }

        void Status(string problem) { Get<TextBlock>("Problem").Text = problem ?? ""; }

        void ShowNow(Dictionary<string, object> body)
        {
            object name, detail, music;
            body.TryGetValue("name", out name); body.TryGetValue("detail", out detail); body.TryGetValue("music", out music);
            var title = config.Paused ? "Paused" : (string)(name ?? music ?? "Nothing right now");
            var more = string.Join("\n", new[] { (string)detail, name != null && music != null ? "\u266A " + music : null }.Where(delegate(string line) { return line != null; }));
            var box = Get<TextBlock>("NowTitle");
            var changed = box.Text != title;
            box.Text = title;
            Get<TextBlock>("NowMore").Text = more;
            if (changed && SystemParameters.ClientAreaAnimation)
                Get<UIElement>("Now").BeginAnimation(OpacityProperty, new DoubleAnimation(0.2, 1, TimeSpan.FromMilliseconds(260)) { EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } });
        }

        void Bind(string name, bool on, Action<bool> set)
        {
            var box = Get<CheckBox>(name);
            box.IsChecked = on;
            OnSwitch(box, delegate { set(box.IsChecked == true); });
        }

        /// <summary>Takes the old activity off the page at once, in case it was just switched off.</summary>
        void SettingChanged() { config.Save(); lastSent = null; Tick(); }

        // Checked and Unchecked, not Click: screen readers switch without a click.
        void OnSwitch(CheckBox box, Action change)
        {
            RoutedEventHandler handler = delegate { change(); SettingChanged(); };
            box.Checked += handler;
            box.Unchecked += handler;
        }

        void DrawApps()
        {
            var list = Get<StackPanel>("Apps");
            list.Children.Clear();
            foreach (var exe in config.Show.Keys.OrderBy(delegate(string key) { return config.Names[key]; }).ToList())
            {
                var id = exe;
                var box = new CheckBox { Content = config.Names[id], IsChecked = config.Show[id], Style = (Style)ui.FindResource(typeof(CheckBox)) };
                OnSwitch(box, delegate { config.Show[id] = box.IsChecked == true; });
                list.Children.Add(box);
            }
            Get<UIElement>("NoApps").Visibility = list.Children.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        }

        // ---- Start with Windows ----

        static bool StartsWithWindows()
        {
            using (var key = Registry.CurrentUser.OpenSubKey(RunKey)) return key != null && key.GetValue("AuraBio") != null;
        }

        /// <summary>Uses a copy in AppData, so it still starts when the download is deleted.</summary>
        static void SetStartup(bool on)
        {
            using (var key = Registry.CurrentUser.CreateSubKey(RunKey))
            {
                if (!on) { key.DeleteValue("AuraBio", false); return; }
                var copy = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "AuraBio", "AuraBio.exe");
                var self = Assembly.GetExecutingAssembly().Location;
                if (!string.Equals(self, copy, StringComparison.OrdinalIgnoreCase))
                {
                    Directory.CreateDirectory(Path.GetDirectoryName(copy));
                    File.Copy(self, copy, true);
                }
                key.SetValue("AuraBio", "\"" + copy + "\" --quiet");
            }
        }
    }
}
