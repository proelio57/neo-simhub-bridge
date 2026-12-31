# Guided installer, started by install.cmd: finds SimHub, waits until it is closed, builds and installs.
param([string]$SimHub)
$ErrorActionPreference = 'Stop'

function Test-SimHubFolder($path) {
    [bool]($path -and (Test-Path -LiteralPath (Join-Path $path 'SimHub.Plugins.dll')))
}

function Find-SimHub {
    # 1. a running SimHub, 2. the Windows list of installed programs, 3. the default folders
    $candidates = @(Get-Process SimHubWPF -ErrorAction SilentlyContinue |
        Where-Object { $_.Path } | ForEach-Object { Split-Path $_.Path })
    $keys = 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
            'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
            'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*'
    $candidates += Get-ItemProperty $keys -ErrorAction SilentlyContinue |
        Where-Object { $_.DisplayName -like 'SimHub*' } | ForEach-Object { $_.InstallLocation }
    $candidates += "${env:ProgramFiles(x86)}\SimHub", "$env:ProgramFiles\SimHub"
    foreach ($candidate in $candidates) {
        if (Test-SimHubFolder $candidate) { return $candidate.TrimEnd('\') }
    }
}

try {
    if (-not $SimHub) { $SimHub = Find-SimHub }
    while (-not (Test-SimHubFolder $SimHub)) {
        Write-Host 'SimHub was not found.' -ForegroundColor Yellow
        Write-Host 'Right-click your SimHub shortcut, choose "Open file location" and copy the path.'
        $SimHub = (Read-Host 'Paste the SimHub folder here and press Enter').Trim(' "').TrimEnd('\')
    }
    Write-Host "SimHub found: $SimHub"

    while (Get-Process SimHubWPF -ErrorAction SilentlyContinue) {
        Write-Host 'SimHub is still running.' -ForegroundColor Yellow
        Write-Host 'Exit it completely (also the icon next to the clock), then press Enter.'
        $answer = Read-Host 'Or type F and press Enter to force it to close (unsaved changes are lost)'
        if ($answer -eq 'F') {
            Get-Process SimHubWPF -ErrorAction SilentlyContinue | Stop-Process -Force
            Start-Sleep -Seconds 2
        }
    }

    Write-Host 'Building...'
    & "$PSScriptRoot\build.ps1" -SimHub $SimHub
    Write-Host 'Installing...'
    & "$PSScriptRoot\install.ps1" -SimHub $SimHub

    Write-Host ''
    Write-Host 'Done. In SimHub, add your wheel "(via base)" under Devices.' -ForegroundColor Green
    $exe = Join-Path $SimHub 'SimHubWPF.exe'
    if ((Read-Host 'Start SimHub now? (y/n)') -in 'y', 'j') {
        # through Explorer, so SimHub does not run as administrator
        Start-Process explorer.exe "`"$exe`""
    }
}
catch {
    Write-Host ''
    Write-Host "Installation failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
