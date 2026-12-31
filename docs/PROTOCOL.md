# Protocol

Base: USB VID `0x3670`, PID `0x0500`. Commands are 64-byte output reports sent to the vendor interface (usage page `0xFF00`). Feedback arrives on the controller interface. Numbers are little endian unless noted otherwise.

## RGB control (used by the plugin)

| Report | Content |
|---|---|
| `80 58` | control: wheel PID (Neo X `08 08`, GT Neo `05 08`), VID (`70 36`), then `01` to take or `00` to release control |
| `80 54` | LEDs 0–40, R, G, B per LED with 4 bits each, low nibble first |
| `80 55` | LEDs 41–81, only needed for the GT Neo (the Neo X has 41 LEDs) |

Leave 5 ms between two reports.

## Wheel heartbeat

`02 1f 88 00 01 05`, then PID (2), VID (2), version (2), state (2), UUID (8), encoder positions (4). Sent about 1.5 times per second.

## SimPro telemetry (observed only)

`91 04`, about 30 times per second:

| Byte | Meaning |
|---|---|
| 3–4 | RPM, big endian |
| 5, high nibble | RPM stage: `a` = none, `0` = highest |
| 5, bit `04` | pit limiter |
| 6, high nibble | gear: 0 = R, 1 = N, 2 = 1st |
| 14 | RPM in percent |

SimPro sends the stored light profile as feature report `0x91` in four parts. It only supports 8 fixed colours.
