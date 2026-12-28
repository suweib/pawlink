$ErrorActionPreference='Stop'
$Root=Split-Path $PSScriptRoot -Parent
$Run=Join-Path $Root '.runtime'
[void](New-Item -ItemType Directory -Force -Path $Run)
$bin=if ($env:PAW_MYSQL_BIN) {$env:PAW_MYSQL_BIN} else {'C:\Program Files\MySQL\MySQL Server 8.0\bin'}
$exe=Join-Path $bin 'mysqld.exe'
$data=Join-Path $Run 'mysql'
$key=Join-Path $Run 'db.key'
$pidfile=Join-Path $Root 'mysql.pid'
$initfile=Join-Path $Run 'first.sql'
function Test-PawDb {
  $client=New-Object Net.Sockets.TcpClient
  try { $client.Connect('127.0.0.1',13316); return $true } catch { return $false } finally {$client.Dispose()}
}
if(Test-PawDb){
  if(!(Test-Path $pidfile) -or !(Test-Path $key) -or (Get-Process -Id ([int](Get-Content $pidfile)) -ErrorAction SilentlyContinue).ProcessName -ne 'mysqld'){throw 'Port 13316 in use'}
} else {
  if(!(Test-Path $data)){
    $pw=[guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N')
    [IO.File]::WriteAllText($key,$pw)
    $admin=[guid]::NewGuid().ToString('N')+'!K4'
    [IO.File]::WriteAllText((Join-Path $Run 'root.key'),$admin)
    [IO.File]::WriteAllText($initfile,"ALTER USER 'root'@'localhost' IDENTIFIED BY '$admin';"+[Environment]::NewLine+"CREATE DATABASE IF NOT EXISTS pawlink CHARACTER SET utf8mb4;"+[Environment]::NewLine+"CREATE USER IF NOT EXISTS 'paw'@'127.0.0.1' IDENTIFIED BY '$pw';"+[Environment]::NewLine+"GRANT ALL ON pawlink.* TO 'paw'@'127.0.0.1';"+[Environment]::NewLine)
    & $exe --no-defaults --initialize-insecure "--datadir=$data" "--log-error=$Run\init.log"
    if ($LASTEXITCODE -ne 0) {throw 'See .runtime/init.log'}
  }
  $params=@('--no-defaults','--datadir=./mysql','--port=13316','--bind-address=127.0.0.1','--mysqlx=OFF','--skip-log-bin','--secure-file-priv=NULL','--pid-file=../mysql.pid','--log-error=../mysql.log')
  if(Test-Path $initfile){$params+='--init-file=../first.sql'}
  $proc=Start-Process -FilePath $exe -ArgumentList $params -WorkingDirectory $Run -WindowStyle Hidden -PassThru
  for($i=0;$i -lt 80 -and !(Test-PawDb);$i++){Start-Sleep -Milliseconds 400;if($proc.HasExited){throw 'See .runtime/mysql.log'}}
  if(!(Test-PawDb)){throw 'DB startup timeout'}
  if(Test-Path $initfile){Remove-Item -LiteralPath $initfile}
}
$env:SPRING_DATASOURCE_URL='jdbc:mysql://127.0.0.1:13316/pawlink?useSSL=false&allowPublicKeyRetrieval=true&characterEncoding=UTF-8&serverTimezone=Asia/Shanghai&rewriteBatchedStatements=true'
$env:SPRING_DATASOURCE_USERNAME='paw'
$env:SPRING_DATASOURCE_PASSWORD=[IO.File]::ReadAllText($key)
Write-Host 'Pawlink MySQL 127.0.0.1:13316'
