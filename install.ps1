# Copies the built plugin, the LED profiles and the device pictures into the SimHub folder.
param([string]$SimHub = 'C:\Program Files (x86)\SimHub')
$ErrorActionPreference = 'Stop'
# The first two ids are the DeviceTypeIDs in src\*.cs.
$devices = @(
    @{ Id = '6F0E2B1C-5C7B-4F0B-9B53-2056E0B0A5E1'; Profiles = 'neo-x';  Picture = 'icon.png' }
    @{ Id = 'B3D94A77-2E16-4C58-A0F4-2053E0B0A5E2'; Profiles = 'gt-neo'; Picture = 'icon-gtneo.png' }
    @{ Id = 'D0AE0CD0-EB60-4D21-B0D6-EA3202EE09F4'; Profiles = 'evo-base' }   # SimHub's own device, profiles only
)
if (Get-Process SimHubWPF -ErrorAction SilentlyContinue) { throw 'Please close SimHub first.' }
if (-not (Test-Path "$SimHub\SimHub.Plugins.dll")) { throw "SimHub not found in $SimHub" }
$plugin = "$PSScriptRoot\bin\NeoXOverBase.dll"
if (-not (Test-Path $plugin)) { throw 'Plugin not built yet. Run .\build.ps1 first.' }
Copy-Item $plugin $SimHub -Force
foreach ($device in $devices) {
    foreach ($slot in (Get-ChildItem "$PSScriptRoot\profiles\$($device.Profiles)" -Directory).Name) {
        $dir = "$SimHub\DevicesBuiltInProfiles\$($device.Id)\$slot"
        New-Item -ItemType Directory -Force $dir | Out-Null
        Copy-Item "$PSScriptRoot\profiles\$($device.Profiles)\$slot\*.ledsprofile" $dir -Force
    }
    if (-not $device.Picture) { continue }
    $logo = "$SimHub\DevicesLogos\$($device.Id).png"
    if (-not (Test-Path $logo)) { Copy-Item "$PSScriptRoot\docs\$($device.Picture)" $logo }   # keeps your own picture
}
'Installed.'
