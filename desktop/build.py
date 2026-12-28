"""Builds the downloads with what Windows already has: python desktop/build.py

public/downloads/AuraBio.exe            the Windows app, from desktop/
public/downloads/aurabio-extension.zip  the browser extension, from extension/
src/lib/downloads.json                  their sizes and SHA-256, shown on /download
"""
import hashlib, json, os, struct, subprocess, zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
os.chdir(root)
out = root / "public/downloads"
build = root / "desktop/build"
build.mkdir(exist_ok=True)
out.mkdir(exist_ok=True)

# An .ico is a small header in front of the PNG files.
pngs = [(48, Path("public/favicon-48.png").read_bytes()), (96, Path("public/favicon-96.png").read_bytes())]
ico, offset = struct.pack("<HHH", 0, 1, len(pngs)), 6 + 16 * len(pngs)
for size, data in pngs:
    ico += struct.pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(data), offset)
    offset += len(data)
(build / "app.ico").write_bytes(ico + b"".join(data for _, data in pngs))

net = Path(os.environ["WINDIR"]) / "Microsoft.NET/Framework64/v4.0.30319"
exe = out / "AuraBio.exe"
subprocess.run([
    str(net / "csc.exe"), "/nologo", "/target:winexe", "/optimize+", "/warnaserror", f"/out:{exe}", f"/lib:{net / 'WPF'}",
    "/r:PresentationFramework.dll", "/r:PresentationCore.dll", "/r:WindowsBase.dll", "/r:System.Xaml.dll",
    "/r:System.Windows.Forms.dll", "/r:System.Drawing.dll", "/r:System.Web.Extensions.dll", "/r:System.Security.dll",
    f"/win32icon:{build / 'app.ico'}", "/win32manifest:desktop\\app.manifest",
    "/res:desktop\\ui.xaml,ui.xaml", "/res:public\\favicon-96.png,logo.png",
    "desktop\\App.cs", "desktop\\Client.cs", "desktop\\Watcher.cs",
], check=True)

archive = out / "aurabio-extension.zip"
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
    for file in sorted(Path("extension").iterdir()):
        info = zipfile.ZipInfo(f"aurabio-extension/{file.name}", (2026, 1, 1, 0, 0, 0))  # same input, same hash
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, file.read_bytes())

files = {name: {"bytes": path.stat().st_size, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()} for name, path in (("windows", exe), ("extension", archive))}
Path("src/lib/downloads.json").write_text(json.dumps(files, indent=2) + "\n")
print(json.dumps(files, indent=2))
