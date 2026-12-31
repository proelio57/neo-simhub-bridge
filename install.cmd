@echo off
rem Double-click this file to build and install the plugin.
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
