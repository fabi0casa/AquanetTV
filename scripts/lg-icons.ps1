param(
    [Parameter(Mandatory = $true)][string]$Source,
    [Parameter(Mandatory = $true)][string]$OutDir
)

Add-Type -AssemblyName System.Drawing

$origem = [System.Drawing.Image]::FromFile((Resolve-Path $Source))

foreach ($spec in @(@{ Nome = 'icon.png'; Tamanho = 80 }, @{ Nome = 'largeIcon.png'; Tamanho = 130 })) {
    $bmp = New-Object System.Drawing.Bitmap($spec.Tamanho, $spec.Tamanho)
    $grafico = [System.Drawing.Graphics]::FromImage($bmp)
    $grafico.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $grafico.DrawImage($origem, 0, 0, $spec.Tamanho, $spec.Tamanho)
    $grafico.Dispose()

    $destino = Join-Path $OutDir $spec.Nome
    $bmp.Save($destino, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()

    Write-Host "[lg-icons] $($spec.Nome) $($spec.Tamanho)x$($spec.Tamanho)"
}

$origem.Dispose()
