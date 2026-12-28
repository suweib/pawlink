@echo off
cd /d "%~dp0"
if not exist "admin\dist\index.html" (
  pushd admin
  call npm.cmd ci
  if errorlevel 1 goto fail
  call npm.cmd run build
  if errorlevel 1 goto fail
  popd
)
if not exist "server\target\pawlink-1.0.jar" (
  call mvn.cmd -B -ntp -f server\pom.xml package
  if errorlevel 1 goto fail
)
echo Open http://127.0.0.1:18765/ after startup. Press Ctrl+C to exit.
java -jar server\target\pawlink-1.0.jar
if not errorlevel 1 exit /b 0
:fail
pause