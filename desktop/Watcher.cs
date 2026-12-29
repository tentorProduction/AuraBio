using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;

namespace AuraBio
{
    public class Found { public string Exe, App, Name, Detail; public bool Known, Game; }

    /// <summary>Finds the window in front. Window titles are read only for Spotify and code editors.</summary>
    static class Watcher
    {
        [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr window, StringBuilder text, int max);
        [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LastInput info);
        [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(int access, bool inherit, uint pid);
        [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool QueryFullProcessImageName(IntPtr process, int flags, StringBuilder name, ref int size);
        struct LastInput { public uint Size, Time; }

        // exe name = icon id | name on the page
        static readonly Dictionary<string, string> Known = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            {"code","vscode|Visual Studio Code"}, {"cursor","cursor|Cursor"}, {"devenv","visualstudio|Visual Studio"},
            {"idea64","jetbrains|IntelliJ IDEA"}, {"pycharm64","jetbrains|PyCharm"}, {"webstorm64","jetbrains|WebStorm"}, {"rider64","jetbrains|Rider"},
            {"studio64","androidstudio|Android Studio"}, {"windowsterminal","terminal|Terminal"},
            {"figma","figma|Figma"}, {"photoshop","photoshop|Photoshop"}, {"illustrator","illustrator|Illustrator"},
            {"adobe premiere pro","premiere|Premiere Pro"}, {"afterfx","aftereffects|After Effects"}, {"resolve","davinci|DaVinci Resolve"},
            {"blender","blender|Blender"}, {"unity","unity|Unity"}, {"unrealeditor","unreal|Unreal Editor"}, {"obs64","obs|OBS Studio"},
            {"notion","notion|Notion"}, {"obsidian","obsidian|Obsidian"}, {"winword","word|Word"}, {"excel","excel|Excel"}, {"powerpnt","powerpoint|PowerPoint"},
            {"discord","discord|Discord"}, {"telegram","telegram|Telegram"}, {"slack","slack|Slack"},
            {"steam","steam|Steam"}, {"steamwebhelper","steam|Steam"}, {"epicgameslauncher","epic|Epic Games"},
            {"spotify","spotify|Spotify"}, {"vlc","vlc|VLC"},
            {"chrome","chrome|Chrome"}, {"msedge","edge|Edge"}, {"firefox","firefox|Firefox"}, {"brave","brave|Brave"}, {"opera","opera|Opera"},
            {"valorant-win64-shipping","valorant|VALORANT"}, {"league of legends","league|League of Legends"}, {"cs2","counterstrike|Counter-Strike 2"},
            {"robloxplayerbeta","roblox|Roblox"}, {"minecraft.windows","minecraft|Minecraft"}, {"fortniteclient-win64-shipping","fortnite|Fortnite"},
        };
        static readonly HashSet<string> Games = new HashSet<string> { "valorant", "league", "counterstrike", "roblox", "minecraft", "fortnite" };
        static readonly HashSet<string> Editors = new HashSet<string> { "vscode", "cursor" };
        // Parts of Windows, and this app.
        static readonly HashSet<string> Skip = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        { "explorer", "applicationframehost", "searchhost", "startmenuexperiencehost", "shellexperiencehost", "lockapp", "logonui", "textinputhost", "consent", "openwith", "aurabio" };
        static readonly Regex GameFolder = new Regex(@"\\(?:steamapps\\common|Epic Games)\\([^\\]+)\\", RegexOptions.IgnoreCase);

        public static bool Away(int minutes)
        {
            var info = new LastInput();
            info.Size = (uint)Marshal.SizeOf(info);
            return GetLastInputInfo(ref info) && unchecked((uint)Environment.TickCount - info.Time) > minutes * 60000;
        }

        static string Title(IntPtr window)
        {
            var text = new StringBuilder(512);
            GetWindowText(window, text, text.Capacity);
            return text.ToString();
        }

        static string PathOf(uint pid)
        {
            var process = OpenProcess(0x1000, false, pid); // limited information only
            if (process == IntPtr.Zero) return null;
            try
            {
                var name = new StringBuilder(1024);
                int size = name.Capacity;
                return QueryFullProcessImageName(process, 0, name, ref size) ? name.ToString() : null;
            }
            finally { CloseHandle(process); }
        }

        /// <summary>The app in front, or null for Windows itself.</summary>
        public static Found Front(bool project)
        {
            var window = GetForegroundWindow();
            uint pid;
            if (window == IntPtr.Zero || GetWindowThreadProcessId(window, out pid) == 0) return null;
            var path = PathOf(pid);
            if (path == null) return null;
            var exe = Path.GetFileNameWithoutExtension(path);
            if (Skip.Contains(exe) || exe.StartsWith("aurabio", StringComparison.OrdinalIgnoreCase)) return null;

            var found = new Found { Exe = exe.ToLowerInvariant() };
            string entry;
            if (Known.TryGetValue(exe, out entry))
            {
                var parts = entry.Split('|');
                found.App = parts[0]; found.Name = parts[1]; found.Known = true; found.Game = Games.Contains(parts[0]);
                if (project && Editors.Contains(found.App)) found.Detail = Project(Title(window));
                return found;
            }
            var game = GameFolder.Match(path);
            if (game.Success && !game.Groups[1].Value.Equals("Launcher", StringComparison.OrdinalIgnoreCase))
            {
                found.App = "game"; found.Name = game.Groups[1].Value; found.Game = true;
                return found;
            }
            found.App = "";
            found.Name = Description(path) ?? exe;
            return found;
        }

        // "file - project - Visual Studio Code": the project is next to last, and the file is never sent.
        static string Project(string title)
        {
            var parts = title.Split(new[] { " - " }, StringSplitOptions.None);
            return parts.Length >= 3 ? "Project: " + parts[parts.Length - 2] : null;
        }

        static string Description(string path)
        {
            try
            {
                var text = FileVersionInfo.GetVersionInfo(path).FileDescription;
                return string.IsNullOrWhiteSpace(text) ? null : text.Trim();
            }
            catch (IOException) { return null; }
        }

        /// <summary>Spotify's window is called "Artist - Song" while it plays, and "Spotify ..." when it does not.</summary>
        public static string Song()
        {
            string song = null;
            foreach (var process in Process.GetProcessesByName("Spotify"))
            {
                using (process)
                {
                    try
                    {
                        var title = process.MainWindowTitle;
                        if (title.Contains(" - ") && !title.StartsWith("Spotify")) song = title;
                    }
                    catch (InvalidOperationException) { } // it closed just now
                }
            }
            return song;
        }
    }
}
