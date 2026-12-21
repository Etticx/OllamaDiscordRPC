# Ollama Status: small window + tray icon that runs rpc.js.
# Closing the window hides it to the tray; tray menu "Quit" stops everything and clears the Discord status.
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$dir = $PSScriptRoot

# Only one copy at a time: a second launch just exits.
$mutex = New-Object System.Threading.Mutex($false, 'OllamaDiscordStatusTray')
if (-not $mutex.WaitOne(0)) { exit }

# Stop a leftover background process from an earlier crash (only if that PID is really node).
$pidFile = Join-Path $dir 'daemon.pid'
if (Test-Path $pidFile) {
  $old = Get-Process -Id ([int](Get-Content $pidFile)) -ErrorAction SilentlyContinue
  if ($old -and $old.ProcessName -eq 'node') { Stop-Process -Id $old.Id -Force }
}
$daemon = Start-Process (Get-Command node).Source -ArgumentList "--experimental-sqlite --no-warnings `"$dir\rpc.js`"" -WindowStyle Hidden -PassThru

# Icon and window picture: ollama.png (bring your own, see README).
$img = [System.Drawing.Bitmap]::new((Join-Path $dir 'ollama.png'))
$icon = [System.Drawing.Icon]::FromHandle(([System.Drawing.Bitmap]::new($img, 64, 64)).GetHicon())

# Window
$form = New-Object System.Windows.Forms.Form -Property @{
  Text = 'Ollama Status'; Icon = $icon; ClientSize = '380,150'; FormBorderStyle = 'FixedSingle'
  MaximizeBox = $false; StartPosition = 'CenterScreen'; BackColor = [System.Drawing.Color]::FromArgb(24, 24, 27)
  ForeColor = [System.Drawing.Color]::White; Font = New-Object System.Drawing.Font('Segoe UI', 10)
}
$pic = New-Object System.Windows.Forms.PictureBox -Property @{ Image = $img; SizeMode = 'Zoom'; Bounds = '12,12,80,80' }
$status = New-Object System.Windows.Forms.Label -Property @{ Bounds = '104,14,264,20'; ForeColor = [System.Drawing.Color]::FromArgb(87, 242, 135) }
$text = New-Object System.Windows.Forms.Label -Property @{ Bounds = '104,38,264,56' }
$hint = New-Object System.Windows.Forms.Label -Property @{
  Bounds = '12,104,250,36'; ForeColor = [System.Drawing.Color]::Gray; Font = New-Object System.Drawing.Font('Segoe UI', 8)
  Text = "Closing this window keeps it running.`nQuit from the tray icon (bottom right)."
}
$quitBtn = New-Object System.Windows.Forms.Button -Property @{
  Text = 'Quit'; Bounds = '288,108,80,30'; FlatStyle = 'Flat'; BackColor = [System.Drawing.Color]::FromArgb(63, 63, 70)
}
$form.Controls.AddRange(@($pic, $status, $text, $hint, $quitBtn))

# Tray icon
$menu = New-Object System.Windows.Forms.ContextMenuStrip
$tray = New-Object System.Windows.Forms.NotifyIcon -Property @{ Icon = $icon; Text = 'Ollama Status'; Visible = $true; ContextMenuStrip = $menu }
$script:quitting = $false
$script:hintShown = $false

function Show-Window { $form.Show(); $form.WindowState = 'Normal'; $form.Activate() }
function Quit-App {
  $script:quitting = $true
  if (-not $daemon.HasExited) { Stop-Process -Id $daemon.Id -Force } # Discord clears the status when it disconnects
  Remove-Item $pidFile -ErrorAction SilentlyContinue
  $tray.Visible = $false
  [System.Windows.Forms.Application]::Exit()
}
[void]$menu.Items.Add('Open', $null, { Show-Window })
[void]$menu.Items.Add('Quit', $null, { Quit-App })
$tray.add_DoubleClick({ Show-Window })
$quitBtn.add_Click({ Quit-App })

$form.add_FormClosing({
  param($s, $e)
  if ($script:quitting) { return }
  $e.Cancel = $true
  $form.Hide()
  if (-not $script:hintShown) {
    $tray.ShowBalloonTip(3000, 'Ollama Status', 'Still running here. Right-click this icon to quit.', 'Info')
    $script:hintShown = $true
  }
})

# Refresh the window from what rpc.js is showing on Discord.
$timer = New-Object System.Windows.Forms.Timer -Property @{ Interval = 1000 }
$timer.add_Tick({
  if ($daemon.HasExited) { $status.Text = 'Stopped (background process exited)'; $status.ForeColor = 'Tomato'; return }
  $status.Text = 'Running'
  $t = Get-Content (Join-Path $dir 'display.txt') -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
  if ($t) { $text.Text = $t }
})
$timer.Start()

$form.Show()
[System.Windows.Forms.Application]::Run()
