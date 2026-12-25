"""Films every move in the game as it looks in play, one GIF each, into docs/look/gif/moves/.

    python tools/mkmoves.py            (all of them)
    python tools/mkmoves.py heartfire  (only those whose file name contains the word)

- The hero's moves: the command menu is worked as a player works it, then the move plays with clean
  presses, against the Sparring Golem.
- The enemies' attacks: the enemy goes first, every blow is blocked perfectly, and the hero counters.

Each film is the whole screen at the game's own 640x360 pixels, 30 frames a second, with the slow
motion of a counter kept. Opens the page from disk (no server needed); ffmpeg makes them smaller. See
tools/mkgif.py. The mage's moves are filmed beside the hero, and once with every key missed.
When a move is added to js/moves.js, add it to the lists below.
"""
import os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "docs", "look", "gif", "moves")
BASE = "skill=1&live=1&warm=1&real=1&hud=1&crop=0,0,1280,720&from=0&to=20"
HERO = [("hero-1-three-cuts", "heroChain"), ("hero-2-quick-slash", "quickSlash"), ("hero-3-rising-ember", "risingEmber"),
        ("hero-4-heartfire", "heartfire"), ("hero-5-last-ember", "lastEmber"), ("hero-6-brace", "brace"), ("hero-7-cinder-wheel", "cinderWheel")]
# the mage's moves: she goes first beside the hero (party), Focus full, every key clean. Each spell is
# filmed twice more: "-one-missed" with its first key missed (film.html's &mfail=0), "-failed" with
# every key missed (&mfail=all), to show the release sized by how the charge went (v0.14.4).
MAGE = [("mage-1-wisp-bolts", "wispBolts", ""), ("mage-7-spiral-weave", "spiralWeave", "")]
for n, slug, mv in [(2, "frost-lance", "frostLance"), (3, "storm-lattice", "stormLattice"), (4, "tidemend", "mend"),
                    (5, "stone-ward", "stoneWard"), (6, "tailwind", "tailwind")]:
    MAGE += [(f"mage-{n}-{slug}", mv, ""), (f"mage-{n}-{slug}-one-missed", mv, "&mfail=0"), (f"mage-{n}-{slug}-failed", mv, "&mfail=all")]
# (v0.17.0) her spells with an Echo for their twist (film.html's &echoes=): "-echo"
MAGE += [("mage-2-frost-lance-echo", "frostLance", "&echoes=water,wind"), ("mage-3-storm-lattice-echo", "stormLattice", "&echoes=water&fight=pack"),
         ("mage-4-tidemend-echo", "mend", "&echoes=earth&hp=0.5"), ("mage-5-stone-ward-echo", "stoneWard", "&echoes=frost"),
         ("mage-6-tailwind-echo", "tailwind", "&echoes=storm"), ("mage-7-spiral-weave-echo", "spiralWeave", "&echoes=frost,storm,water,earth")]
FOES = [("golem", "golem", [("haymaker", "slam"), ("overhead-smash", "smash"), ("ground-pound", "pound"), ("one-two-and-the-hammer", "barrage")]),
        ("tusker", "showTusker", [("gore", "gore"), ("charge", "charge"), ("frenzy", "frenzy")]),
        ("duskwing", "showDusk", [("rake", "rake"), ("dive", "dive"), ("flurry", "flurry")])]


def main():
    only = sys.argv[1] if len(sys.argv) > 1 else ""
    os.makedirs(OUT, exist_ok=True)
    jobs = [(name, f"fight=golem&play={mv}&spend=1&gap=0.3&pad=0.6&{BASE}") for name, mv in HERO]
    # Last Ember with both charge keys missed (film.html's &hfail=0,1): the cuts burn thin (v0.15.4)
    # Heartfire with full Heat (film.html's &heat=10): the sword ablaze, the thrust's fire bigger (v0.16.4)
    jobs += [("hero-4-heartfire-full-heat", f"fight=golem&play=heartfire&heat=10&spend=1&gap=0.3&pad=0.6&{BASE}")]
    jobs += [("hero-5-last-ember-charge-missed", f"fight=golem&play=lastEmber&hfail=0,1&spend=1&gap=0.3&pad=0.6&{BASE}")]
    jobs += [(name, ("" if "fight=" in extra else "fight=golem&") + f"party=1&mfirst=1&mmove={mv}{extra}&gap=0.3&pad=0.6&{BASE}") for name, mv, extra in MAGE]
    for who, fight, moves in FOES:
        jobs += [(f"counter-{who}-{name}", f"fight={fight}&emove={mv}&late=1&think=1&gap=0.4&pad=0.9&{BASE}") for name, mv in moves]
    failed = []
    for name, q in jobs:
        if only in name:
            # the headless capture now and then comes back empty: try again after a pause
            for tries in range(6):
                if subprocess.run([sys.executable, os.path.join(HERE, "mkgif.py"), os.path.join(OUT, name + ".gif"), q, "0.5"]).returncode == 0:
                    break
                time.sleep(4)
            else:
                failed.append(name)
    if failed:
        sys.exit("not filmed: " + ", ".join(failed))


if __name__ == "__main__":
    main()
