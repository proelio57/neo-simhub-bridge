"""Builds one button (S1) and one strip (S2) .ledsprofile per theme and wheel, one ring (S2) for the base."""
import json, pathlib, uuid

# Positions: x = distance from the centre line, y = top to bottom. Mirrored buttons share a position.
WHEELS = {
    "neo-x": {
        "strip": 9, "flagLeds": 2, "flagPair": [0, 7], "limiterPair": [1, 6],
        "buttons": [[.7, .1], [1, .2], [.7, .7], [1, .95], [1, .95], [.7, .7], [1, .2], [.7, .1]],
        "rings": [[.4, .85]] * 2},
    "gt-neo": {
        "strip": 15, "flagLeds": 3, "flagPair": [2, 7], "limiterPair": [0, 9],
        "buttons": [[1, .1], [.8, .15], [.7, .3], [.7, .7], [1, .95], [1, .95], [.7, .7], [.7, .3], [.8, .15], [1, .1]],
        "rings": [[.35, .3], [.35, .3], [.35, .9], [.35, .9]]},
    # top = LED at 12 o'clock, counted from 0, clockwise
    "evo-base": {"ring": 50, "top": 21},
}

here = pathlib.Path(__file__).parent
effect = (here / "effect.js").read_text("utf-8")
for wheel, layout in WHEELS.items():
    themes = sorted((here / "themes").glob("*.js"))
    if wheel == "evo-base":
        themes.insert(0, here / "00-orientation-test.js")
    for theme in themes:
        code = theme.read_text("utf-8")
        title = theme.stem[:2] + " " + code.splitlines()[0][3:].split(" (")[0]
        title += " [dynamic]" if "f.t" in code or "f.ratio" in code else " [static]"  # moves with time or RPM
        if "ring" in layout:
            parts = [("ring", "S2", layout["ring"])]
        else:
            parts = [("buttons", "S1", len(layout["buttons"]) + 2 * len(layout["rings"])), ("strip", "S2", layout["strip"])]
        for part, slot, count in parts:
            body = effect.replace("@PART@", part).replace("@WHEEL@", json.dumps(layout))
            script = {"ContentFormula": {"JSExt": 0, "Interpreter": 1, "Expression": code + "\n" + body},
                      "LedCount": count, "ContainerType": "ScriptedContent", "Description": title}
            seed = theme.stem if wheel == "neo-x" else f"{wheel}/{theme.stem}"
            profile = {"CarChoices": [], "UseStrictJSIsolation": True, "EmbeddedJavascript": None,
                       "GlobalBrightness": 100.0, "LedContainers": [script], "UseProfileBrightness": False,
                       "Name": title, "ProfileId": str(uuid.uuid5(uuid.NAMESPACE_URL, f"neo-simhub-bridge/{seed}/{part}")),
                       "GameCode": None, "CarChoice": None}
            out = here / wheel / slot / f"{theme.stem}.ledsprofile"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(json.dumps(profile, indent=2), "utf-8")
    print(wheel, "done")
