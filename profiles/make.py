"""Builds one button (S1) and one strip (S2) .ledsprofile per theme and wheel, one ring (S2) for the base."""
import json
import pathlib
import re
import uuid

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

HERE = pathlib.Path(__file__).parent


def title_of(theme, code):
    """Number from the file name, name from the first comment line, plus whether the colours move."""
    name = code.splitlines()[0].removeprefix("// ").split(" (")[0]
    moves = re.search(r"\bf\.(t|ratio)\b", code)  # uses time or RPM
    return f"{theme.stem[:2]} {name} [{'dynamic' if moves else 'static'}]"


def parts_of(layout):
    """(part, SimHub profile slot, LED count) for each profile a wheel needs."""
    if "ring" in layout:
        return [("ring", "S2", layout["ring"])]
    # one colour per button, then one per encoder ring, then one per selected encoder position
    buttons = len(layout["buttons"]) + 2 * len(layout["rings"])
    return [("buttons", "S1", buttons), ("strip", "S2", layout["strip"])]


def build_profile(title, expression, led_count, profile_id):
    script = {"ContentFormula": {"JSExt": 0, "Interpreter": 1, "Expression": expression},
              "LedCount": led_count, "ContainerType": "ScriptedContent", "Description": title}
    return {"CarChoices": [], "UseStrictJSIsolation": True, "EmbeddedJavascript": None,
            "GlobalBrightness": 100.0, "LedContainers": [script], "UseProfileBrightness": False,
            "Name": title, "ProfileId": profile_id, "GameCode": None, "CarChoice": None}


def main():
    effect = (HERE / "effect.js").read_text("utf-8")
    for wheel, layout in WHEELS.items():
        themes = sorted((HERE / "themes").glob("*.js"))
        if "ring" in layout:
            themes.insert(0, HERE / "00-orientation-test.js")
        for theme in themes:
            code = theme.read_text("utf-8")
            # The ids must stay the same between versions. The Neo X came first, so its seed has no wheel name.
            seed = theme.stem if wheel == "neo-x" else f"{wheel}/{theme.stem}"
            for part, slot, led_count in parts_of(layout):
                body = effect.replace("@PART@", part).replace("@WHEEL@", json.dumps(layout))
                profile_id = str(uuid.uuid5(uuid.NAMESPACE_URL, f"neo-simhub-bridge/{seed}/{part}"))
                profile = build_profile(title_of(theme, code), code + "\n" + body, led_count, profile_id)
                out = HERE / wheel / slot / f"{theme.stem}.ledsprofile"
                out.parent.mkdir(parents=True, exist_ok=True)
                out.write_text(json.dumps(profile, indent=2), "utf-8")
        print(wheel, "done")


if __name__ == "__main__":
    main()
