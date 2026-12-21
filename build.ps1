# Builds "Ollama Status.exe". Run with: npm run build
# The artwork is not in the repo, so the first build fetches Ollama's logo (logos.ollama in config.json)
# and makes ollama.png and ollama.ico from it. Put your own files there to use other artwork.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$dir = $PSScriptRoot
$png = Join-Path $dir 'ollama.png'
$ico = Join-Path $dir 'ollama.ico'

if (-not (Test-Path $png)) {
  $url = (Get-Content (Join-Path $dir 'config.json') -Raw | ConvertFrom-Json).logos.ollama
  if (-not $url) { throw 'No ollama.png and no logos.ollama link in config.json' }
  Invoke-WebRequest $url -OutFile $png -UseBasicParsing
}

if (-not (Test-Path $ico)) {
  $src = [System.Drawing.Image]::FromFile($png)
  $bmp = New-Object System.Drawing.Bitmap 256, 256
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.DrawImage($src, 0, 0, 256, 256)
  $g.Dispose(); $src.Dispose()
  $ms = New-Object System.IO.MemoryStream
  $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
  $data = $ms.ToArray()
  # An .ico holding one 256x256 PNG image (read by Windows Vista and later).
  $w = New-Object System.IO.BinaryWriter([System.IO.File]::Create($ico))
  $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]1)          # header: icon, 1 image
  $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0) # 256x256 (0 means 256), no palette
  $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$data.Length); $w.Write([uint32]22)
  $w.Write($data)
  $w.Close()
}

# csc.exe comes with the .NET Framework that every Windows 10/11 has.
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $csc /nologo /target:winexe "/win32icon:$ico" "/out:$(Join-Path $dir 'Ollama Status.exe')" (Join-Path $dir 'launcher.cs')
if ($LASTEXITCODE) { throw 'Building the exe failed' }
Write-Host 'Built Ollama Status.exe'
