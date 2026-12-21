// Source of "Ollama Status.exe": starts tray.ps1 (next to the exe) with no console window.
// Rebuild: C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /target:winexe /win32icon:ollama.ico /out:"Ollama Status.exe" launcher.cs
using System.Diagnostics;
using System.IO;
using System.Reflection;

class Launcher {
  static void Main() {
    string dir = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
    Process.Start(new ProcessStartInfo {
      // Full path, so a planted powershell.exe next to this exe is never run.
      FileName = Path.Combine(System.Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"),
      Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File \"" + Path.Combine(dir, "tray.ps1") + "\"",
      WorkingDirectory = dir,
      UseShellExecute = false,
      CreateNoWindow = true,
    });
  }
}
