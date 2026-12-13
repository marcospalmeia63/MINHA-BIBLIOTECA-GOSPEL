Set-Location $PSScriptRoot
$arquivos = Get-ChildItem -Path ".\musicas" -Filter *.mp3 -Recurse

$lista = @()
foreach ($arq in $arquivos) {
    $nomeBase = $arq.BaseName -replace '"', ''
    $caminhoRelativo = $arq.FullName.Substring($PSScriptRoot.Length + 1).Replace("\", "/")
    
    # Separa Cantor e Título se o nome do arquivo tiver " - "
    if ($nomeBase -match " - ") {
        $partes = $nomeBase -split " - ", 2
        $artista = $partes[0].Trim()
        $titulo = $partes[1].Trim()
    } else {
        $artista = "Gospel"
        $titulo = $nomeBase
    }

    $pastaPai = $arq.Directory.Name
    $categoria = if ($pastaPai -eq "musicas") { "Geral" } else { $pastaPai }

    $item = @"
    {
        titulo: "$titulo",
        artista: "$artista",
        categoria: "$categoria",
        arquivo: "$caminhoRelativo"
    }
"@
    $lista += $item
}

$conteudoJs = @"
const biblioteca = [
$($lista -join ",`n")
];
"@

[System.IO.File]::WriteAllText("$PSScriptRoot\lista-musicas.js", $conteudoJs, [System.Text.Encoding]::UTF8)
Write-Host "SUCESSO! $($arquivos.Count) musicas atualizadas com cantor e titulo!" -ForegroundColor Green
