@echo off
rem Double-click this file to build and install the plugin.
rem It asks for administrator rights and then runs setup.ps1,
rem which calls build.ps1 and install.ps1. The script permission
rem (ExecutionPolicy Bypass) applies to that one run only.
setlocal

rem Running from inside the ZIP only extracts this one file.
if not exist "%~dp0setup.ps1" goto notextracted

rem Ask for administrator rights, needed to write into Program Files.
net session >nul 2>&1
if not errorlevel 1 goto admin
set "SELF=%~f0"
powershell -NoProfile -Command "Start-Process -FilePath $env:SELF -Verb RunAs"
if errorlevel 1 goto noadmin
exit /b

:admin
echo ============================================================
echo  Neo SimHub Bridge - installer
echo ============================================================
echo.
echo This will:
echo   1. Find your SimHub folder: running SimHub, list of
echo      installed programs, default folders. Else it asks you.
echo   2. Wait until SimHub is closed. It is only forced to close
echo      if you type F.
echo   3. Build NeoXOverBase.dll from the source code in "src",
echo      using the compiler that comes with Windows.
echo   4. Copy into the SimHub folder:
echo        - NeoXOverBase.dll
echo        - LED profiles to DevicesBuiltInProfiles
echo          [existing files with the same name are replaced]
echo        - device pictures to DevicesLogos, only if missing
echo   5. Ask whether to start SimHub.
echo.
echo It downloads nothing and changes no Windows settings.
echo Administrator rights are needed to write into Program Files.
echo You can read all steps in setup.ps1, build.ps1, install.ps1.
echo.
echo Close this window to cancel, or
pause
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup.ps1"
pause
exit /b

:notextracted
echo Please extract the whole ZIP first (right-click, "Extract All"), then start install.cmd again.
pause
exit /b 1

:noadmin
echo Administrator rights are required. Start install.cmd again and click "Yes".
pause
exit /b 1
