param(
  [Parameter(Mandatory = $true)][string]$Scenario,
  [Parameter(Mandatory = $true)][int]$Width,
  [string]$Lang = "ar",
  [string]$Theme = "light",
  [int]$Height = 844,
  [int]$Budget = 25000
)

$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$root = "D:\athar phone app\athar-mobile"
$outDir = Join-Path $root ".verify\raw"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

# The export deletes dist on every build, so the harness and its label map are
# restored from source before each capture.
Copy-Item -LiteralPath (Join-Path $root ".verify\harness-src.html") -Destination (Join-Path $root "dist\__harness.html") -Force
& node (Join-Path $root ".verify\make-labels.js") | Out-Null

$winW = [Math]::Max(492, $Width)
$suffix = if ($Theme -eq "dark") { "-dark" } else { "" }
$name = "$Scenario-$Width-$Lang$suffix"
$raw = Join-Path $outDir "$name.png"
$profile = Join-Path $env:TEMP ("edge-v-" + [guid]::NewGuid().ToString("N").Substring(0, 8))

$url = "http://localhost:8090/__harness.html?s=$Scenario&w=$Width&lang=$Lang&theme=$Theme"
& $edge --headless=new --disable-gpu --no-first-run --no-default-browser-check --user-data-dir="$profile" --hide-scrollbars --force-device-scale-factor=1 --window-size="$winW,$Height" --virtual-time-budget=$Budget --screenshot="$raw" $url 2>$null | Out-Null

if (-not (Test-Path -LiteralPath $raw)) { throw "no screenshot produced for $name" }

Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile($raw)
$cropW = [Math]::Min($Width, $src.Width)
$cropH = [Math]::Min($Height, $src.Height)
$bmp = New-Object System.Drawing.Bitmap $cropW, $cropH
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $cropW, $cropH), (New-Object System.Drawing.Rectangle 0, 0, $cropW, $cropH), [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()
$final = Join-Path $root ".verify\$name.png"
$bmp.Save($final, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
$src.Dispose()

Remove-Item -LiteralPath $raw -Force
Remove-Item -LiteralPath $profile -Recurse -Force -ErrorAction SilentlyContinue
Get-Item -LiteralPath $final | Select-Object Name, Length
