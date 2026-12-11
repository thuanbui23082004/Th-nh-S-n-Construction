# Render the existing vector logo and wordmark at high resolution without JPEG compression.
Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot -Parent
$width = 3200
$height = 1032
$scale = $width / 211.0
$bitmap = New-Object System.Drawing.Bitmap $width,$height
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = 'AntiAlias'
$graphics.TextRenderingHint = 'AntiAliasGridFit'
$graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#10304E'))
[xml]$logo = Get-Content -Raw -Encoding utf8 -LiteralPath (Join-Path $projectRoot 'assets/thanh-son-logo-v2.svg')
# Match the reference lockup: icon at left, company name and spaced descriptor at right.
$iconScale = 50.0 / 507.0
foreach ($path in $logo.svg.path) {
    $tokens = [regex]::Matches($path.d, '[MLHVZ]|-?\d+(?:\.\d+)?')
    $points = New-Object 'System.Collections.Generic.List[System.Drawing.PointF]'
    $cursorX = 0.0; $cursorY = 0.0; $command = ''
    for ($i = 0; $i -lt $tokens.Count;) {
        $token = $tokens[$i].Value
        if ($token -match '^[MLHVZ]$') { $command = $token; $i++; if ($command -eq 'Z') { continue } }
        if ($i -ge $tokens.Count) { break }
        if ($command -eq 'M' -or $command -eq 'L') {
            $cursorX = [double]::Parse($tokens[$i].Value, [cultureinfo]::InvariantCulture)
            $cursorY = [double]::Parse($tokens[$i+1].Value, [cultureinfo]::InvariantCulture)
            $i += 2
        } elseif ($command -eq 'H') {
            $cursorX = [double]::Parse($tokens[$i].Value, [cultureinfo]::InvariantCulture); $i++
        } elseif ($command -eq 'V') {
            $cursorY = [double]::Parse($tokens[$i].Value, [cultureinfo]::InvariantCulture); $i++
        } else { throw 'Unsupported SVG command' }
        $points.Add([System.Drawing.PointF]::new((10 + $cursorX*$iconScale)*$scale,(9 + $cursorY*$iconScale)*$scale))
    }
    $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($path.fill))
    $graphics.FillPolygon($brush,$points.ToArray())
    $brush.Dispose()
}
$white = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
$muted = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#C8D8E1'))
$brand = [System.Drawing.Font]::new('Arial',20*$scale,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
$descriptor = [System.Drawing.Font]::new('Arial',9*$scale,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
$format = [System.Drawing.StringFormat]::GenericTypographic.Clone()
$graphics.DrawString('THÀNH SƠN',$brand,$white,69*$scale,14*$scale,$format)
$x = 70*$scale
foreach ($letter in 'CONSTRUCTION'.ToCharArray()) {
    $graphics.DrawString([string]$letter,$descriptor,$muted,$x,43*$scale,$format)
    $x += $graphics.MeasureString([string]$letter,$descriptor,1000,$format).Width + 1.8*$scale
}
$bitmap.Save((Join-Path $projectRoot 'assets/social-preview-logo.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$format.Dispose(); $descriptor.Dispose(); $brand.Dispose(); $muted.Dispose(); $white.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
