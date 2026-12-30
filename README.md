<p align="center"><img src="docs/icon.svg" width="140" alt="Smiling Neo X icon"> <img src="docs/icon-gtneo.svg" width="140" alt="Smiling GT Neo icon"></p>

# Neo SimHub Bridge

SimHub plugin that drives the LEDs of the **Simagic Neo X** and **GT Neo** through the **Alpha EVO wheelbase**, so the wheel needs no USB cable.

Out of the box, SimHub 9.13.8 controls the Neo X over USB only. It uses the route through the base for the Zeus and a few other wheels. The Neo X understands the same commands, so this plugin registers it as a separate device and uses the base driver that already ships with SimHub.

## Installation

1. Close SimHub.
2. Run `.\build.ps1` in PowerShell. If SimHub is installed elsewhere: `.\build.ps1 -SimHub "D:\SimHub"`.
3. Run `.\install.ps1` (same `-SimHub` option). It copies the plugin, the LED profiles and the device picture.
4. Start SimHub and add the device **Simagic Neo X (via base)** under *Devices*.
5. Disable the regular "Simagic Neo X" (USB) device.

To uninstall, close SimHub and delete `NeoXOverBase.dll` as well as the folders `6F0E2B1C-…`, `B3D94A77-…` and `D0AE0CD0-…` in `DevicesBuiltInProfiles`.

A SimPro wheel profile without effects is recommended.

## LED profiles

Ten themes, each with a button profile and a matching strip profile. The names are marked `[static]` (fixed button colours) or `[dynamic]` (animated). In the device's effects section choose *Built in profiles* and pick the same number twice. The files can also be imported by hand from `profiles/neo-x` and `profiles/gt-neo` (`S1` = buttons, `S2` = strip).

| Theme | Look |
|---|---|
| 01 Orange & Purple, 02 Ice, 03 Racing Red, 04 Mint | static colours |
| 05 Vice Sunset | moving Miami sunset inspired by GTA VI: orange, pink and magenta with teal accents |
| 06 Synthwave | breathing neon, scanner on the strip |
| 07 Lava | flickering embers |
| 08 Aurora | slow northern lights |
| 09 Rainbow | mirrored colour flow |
| 10 Heat | buttons change colour with the engine speed |

**Neo X**

![Preview of all themes on the Neo X](docs/themes.png)

**GT Neo**

![Preview of all themes on the GT Neo](docs/themes-gtneo.png)

All themes share the same signals:

| Event | Top strip | Buttons |
|---|---|---|
| RPM | fills from both ends to the centre from 75% of the shift RPM, then flashes | – |
| Flags | the outer LEDs (2 per side, GT Neo 3) blink in the flag colour (black flag = pink) | Neo X: top inner pair, GT Neo: third pair from the top blinks |
| Pit limiter | two theme colours alternating | top outer pair blinks |

### Alpha EVO base ring

The same ten themes exist for the 50-LED ring of the base (`profiles/evo-base`). SimHub supports the ring by itself, so only the profiles are needed: device *Simagic Alpha EVO Base*, *Built in profiles*.

| Event | Ring |
|---|---|
| RPM | rises on both sides from the bottom to the top, then flashes |
| Flags | the whole ring blinks in the flag colour |
| Pit limiter | two theme colours rotating |
| Car alongside | that side blinks red |

To check the alignment, select `00 Orientation test`: the orange LED must be exactly at 12 o'clock. If not, change `top` in `profiles/make.py`.

![Preview of all themes on the base](docs/themes-base.png)

To add a theme, copy a file in `profiles/themes` and run `python profiles/make.py`.

## Neo X LEDs

| Index | LEDs |
|---|---|
| 0–7 | buttons |
| 8–16 | top strip (9 LEDs) |
| 17–28 | encoder ring, SimHub button 10 |
| 29–40 | encoder ring, SimHub button 9 |

SimHub buttons 11 and 12 set the colour of the selected encoder position.

## GT Neo

The plugin also registers **Simagic GT Neo (via base)**: 73 LEDs (10 buttons, 4 encoder rings, 15-LED strip), mapping taken from SimHub.

| Index | LEDs |
|---|---|
| 0–4 | left buttons, top to bottom |
| 5–9 | right buttons, bottom to top |
| 10–21, 22–33 | upper left and upper right encoder ring (SimHub buttons 11, 12) |
| 34–45, 46–57 | lower left and lower right encoder ring (SimHub buttons 13, 14) |
| 58–72 | top strip (15 LEDs) |

SimHub buttons 15 to 18 set the colour of the selected encoder position.

The protocol is described in [docs/PROTOCOL.md](docs/PROTOCOL.md).

## Notes

- Tested with an Alpha EVO (PID 0x0500), SimHub 9.13.8 and SimPro 3.2.5.
- Unofficial project, not affiliated with Simagic or SimHub. Use at your own risk.
- A SimHub update can break the plugin, because it relies on SimHub's internal classes.

## License

Copyright (c) 2026 proelio57. Licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), full text in [LICENSE](LICENSE).

- **Attribution:** name proelio57, link to this repository and mark your changes.
- **NonCommercial:** no selling and no other commercial use.
- **ShareAlike:** if you share a modified version, it must use the same license.

The license covers only the files in this repository, not SimHub or any Simagic product.
