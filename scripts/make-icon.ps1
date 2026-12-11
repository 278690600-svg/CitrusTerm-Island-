$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

function New-RoundedPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function New-TrayBitmap([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $scale = $size / 32.0
    if ($scale -ne 1) { $g.ScaleTransform($scale, $scale) }
    $g.Clear([System.Drawing.Color]::Transparent)

    $pill = New-RoundedPath 3 9 26 14 7
    $gradient = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF(3, 9)),
        (New-Object System.Drawing.PointF(29, 23)),
        [System.Drawing.Color]::FromArgb(255, 34, 211, 238),
        [System.Drawing.Color]::FromArgb(255, 167, 139, 250)
    )
    $g.FillPath($gradient, $pill)
    $g.DrawPath((New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(70, 255, 255, 255), 1)), $pill)

    $dotBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 8, 8, 12))
    $g.FillEllipse($dotBrush, 8, 13, 6, 6)
    $dotHi = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(230, 255, 255, 255))
    $g.FillEllipse($dotHi, 9.6, 14.6, 2.8, 2.8)

    $g.Dispose()
    return $bmp
}

function New-TemplateBitmap([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $scale = $size / 16.0
    if ($scale -ne 1) { $g.ScaleTransform($scale, $scale) }
    $g.Clear([System.Drawing.Color]::Transparent)

    $pill = New-RoundedPath 1 4 14 8 4
    $brush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::Black)
    $g.FillPath($brush, $pill)

    $g.Dispose()
    return $bmp
}

function New-AppBitmap([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $scale = $size / 256.0
    if ($scale -ne 1) { $g.ScaleTransform($scale, $scale) }
    $g.Clear([System.Drawing.Color]::Transparent)

    $shell = New-RoundedPath 8 8 240 240 56
    $shellBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF(8, 8)),
        (New-Object System.Drawing.PointF(248, 248)),
        [System.Drawing.Color]::FromArgb(255, 20, 20, 30),
        [System.Drawing.Color]::FromArgb(255, 6, 6, 10)
    )
    $g.FillPath($shellBrush, $shell)
    $g.DrawPath((New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(38, 255, 255, 255), 2)), $shell)

    $pillBig = New-RoundedPath 34 96 188 64 32
    $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 0, 0, 0))), $pillBig)
    $g.DrawPath((New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(40, 255, 255, 255), 2)), $pillBig)

    $accent = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF(50, 110)),
        (New-Object System.Drawing.PointF(90, 146)),
        [System.Drawing.Color]::FromArgb(255, 34, 211, 238),
        [System.Drawing.Color]::FromArgb(255, 167, 139, 250)
    )
    $g.FillEllipse($accent, 52, 116, 26, 26)
    $g.FillEllipse((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 255, 255, 255))), 59, 124, 8, 8)

    $barColors = @(
        [System.Drawing.Color]::FromArgb(255, 34, 211, 238),
        [System.Drawing.Color]::FromArgb(255, 129, 140, 248),
        [System.Drawing.Color]::FromArgb(255, 167, 139, 250),
        [System.Drawing.Color]::FromArgb(255, 240, 171, 252)
    )
    $barHeights = @(14, 26, 34, 20)
    for ($i = 0; $i -lt 4; $i++) {
        $h = $barHeights[$i]
        $x = 150 + ($i * 13)
        $y = 128 - ($h / 2)
        $barBrush = New-Object System.Drawing.SolidBrush $barColors[$i]
        $barPath = New-RoundedPath $x $y 7 $h 3.5
        $g.FillPath($barBrush, $barPath)
    }

    $g.Dispose()
    return $bmp
}

$root = Split-Path -Parent $PSScriptRoot
$assets = Join-Path $root "assets"
$build = Join-Path $root "build"
New-Item -ItemType Directory -Force -Path $assets | Out-Null
New-Item -ItemType Directory -Force -Path $build | Out-Null

$tray = New-TrayBitmap 32
$tray.Save((Join-Path $assets "tray.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$tray.Dispose()

$tray2x = New-TrayBitmap 64
$tray2x.Save((Join-Path $assets "tray@2x.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$tray2x.Dispose()

$template = New-TemplateBitmap 16
$template.Save((Join-Path $assets "trayTemplate.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$template.Dispose()

$template2x = New-TemplateBitmap 32
$template2x.Save((Join-Path $assets "trayTemplate@2x.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$template2x.Dispose()

$icon = New-AppBitmap 256
$icon.Save((Join-Path $assets "icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$icon.Dispose()

$installerIcon = New-AppBitmap 1024
$installerIcon.Save((Join-Path $build "icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$installerIcon.Dispose()

Write-Host "icons written to $assets and $build"
