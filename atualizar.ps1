Set-Location $PSScriptRoot
$arquivos = Get-ChildItem -Path ".\musicas" -Filter *.mp3 -Recurse

$lista = @()
foreach ($arq in $arquivos) {
    $nomeLimpo = $arq.BaseName -replace '"', ''
    $caminhoRelativo = $arq.FullName.Substring($PSScriptRoot.Length + 1).Replace("\", "/")
    
    $pastaPai = $arq.Directory.Name
    $categoria = if ($pastaPai -eq "musicas") { "Geral" } else { $pastaPai }

    $item = @"
    {
        titulo: "$nomeLimpo",
        artista: "Minha Biblioteca",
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
Write-Host "SUCESSO! $($arquivos.Count) musicas foram adicionadas!" -ForegroundColor Green
