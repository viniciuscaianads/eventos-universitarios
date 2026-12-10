# Liga tudo neste PC: MySQL portátil (C:\dev\mysql), API e site.
# Uso: clique com o botão direito > "Executar com o PowerShell"  (ou: powershell -File iniciar.ps1)
$raiz = $PSScriptRoot
$mysql = 'C:\dev\mysql'

if (-not (Get-Process mysqld -ErrorAction SilentlyContinue)) {
    Write-Host 'Ligando o MySQL...'
    Start-Process "$mysql\bin\mysqld.exe" -ArgumentList "--defaults-file=$mysql\my.ini" -WindowStyle Hidden
    Start-Sleep -Seconds 5
}

# Na primeira vez, cria o banco a partir do banco.sql
$existe = & "$mysql\bin\mysql.exe" -uroot -N -e "SHOW DATABASES LIKE 'eventos_universitarios'"
if (-not $existe) {
    Write-Host 'Criando o banco...'
    $OutputEncoding = New-Object System.Text.UTF8Encoding $false   # mantém os acentos
    Get-Content "$raiz\backend\banco.sql" -Raw -Encoding UTF8 | & "$mysql\bin\mysql.exe" -uroot --default-character-set=utf8mb4
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$raiz\backend'; npm start"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$raiz\frontend'; npm run dev"
Start-Sleep -Seconds 4
Start-Process 'http://localhost:5173'
