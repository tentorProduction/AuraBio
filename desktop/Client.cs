using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;

namespace AuraBio
{
    /// <summary>Settings on disk. Windows encrypts the key, so only this Windows user can read it.</summary>
    public class Config
    {
        public string Key = "", Username = "";
        public bool Songs = true, Games = true, Project, Paused;
        /// <summary>True once "Start with Windows" was set the first time, so a later "off" is kept.</summary>
        public bool StartupSet;
        /// <summary>Every app seen so far: exe name to shown or hidden, and exe name to its name.</summary>
        public Dictionary<string, bool> Show = new Dictionary<string, bool>();
        public Dictionary<string, string> Names = new Dictionary<string, string>();

        static readonly string Folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), Client.Name);
        static readonly string FilePath = Path.Combine(Folder, "settings.json");

        public static Config Load()
        {
            try { return new JavaScriptSerializer().Deserialize<Config>(File.ReadAllText(FilePath)) ?? new Config(); }
            catch (Exception) { return new Config(); } // first run or a damaged file
        }

        public void Save()
        {
            Directory.CreateDirectory(Folder);
            File.WriteAllText(FilePath, new JavaScriptSerializer().Serialize(this));
        }

        [ScriptIgnore] // never on disk as plain text
        public string Token
        {
            get
            {
                try { return Key == "" ? null : Encoding.UTF8.GetString(ProtectedData.Unprotect(Convert.FromBase64String(Key), null, DataProtectionScope.CurrentUser)); }
                catch (Exception) { return null; } // settings copied from another PC
            }
        }

        public void SetToken(string token)
        {
            Key = token == null ? "" : Convert.ToBase64String(ProtectedData.Protect(Encoding.UTF8.GetBytes(token), null, DataProtectionScope.CurrentUser));
        }
    }

    static class Client
    {
        /// <summary>A test build keeps its own name, settings and start-up entry, so it never touches the real app.</summary>
#if TEST
        public const string Name = "AuraBio-Test";
#else
        public const string Name = "AuraBio";
#endif
        public static readonly string Site = SiteUrl();

        // Tests may point the app at a server on this same PC, and nowhere else.
        static string SiteUrl()
        {
            var test = Environment.GetEnvironmentVariable("AURABIO_URL");
            return test != null && test.StartsWith("http://localhost:") ? test : "https://aurabio.app";
        }

        static string Hex(byte[] bytes) { return BitConverter.ToString(bytes).Replace("-", "").ToLowerInvariant(); }

        public static string NewToken()
        {
            var bytes = new byte[32];
            using (var random = RandomNumberGenerator.Create()) random.GetBytes(bytes);
            return Hex(bytes);
        }

        public static string DeviceId(string token)
        {
            using (var sha = SHA256.Create()) return Hex(sha.ComputeHash(Encoding.UTF8.GetBytes(token)));
        }

        /// <summary>Returns the status, or 0 when the site cannot be reached.</summary>
        public static int Call(string method, string token, object body, out Dictionary<string, object> answer)
        {
            answer = null;
            try
            {
                var request = (HttpWebRequest)WebRequest.Create(Site + "/api/activity");
                request.Method = method;
                request.Timeout = 15000;
                request.UserAgent = "AuraBio-Windows/1.1";
                request.AllowAutoRedirect = false;
                request.Headers["Authorization"] = "Bearer " + token;
                if (body != null)
                {
                    var bytes = Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(body));
                    request.ContentType = "application/json";
                    request.ContentLength = bytes.Length;
                    using (var stream = request.GetRequestStream()) stream.Write(bytes, 0, bytes.Length);
                }
                using (var response = (HttpWebResponse)request.GetResponse())
                using (var reader = new StreamReader(response.GetResponseStream()))
                {
                    answer = new JavaScriptSerializer().Deserialize<Dictionary<string, object>>(reader.ReadToEnd());
                    return (int)response.StatusCode;
                }
            }
            catch (WebException error)
            {
                using (var response = error.Response as HttpWebResponse) return response == null ? 0 : (int)response.StatusCode;
            }
            catch (Exception) { return 0; } // an answer that is not JSON, such as a Wi-Fi sign-in page
        }
    }
}
