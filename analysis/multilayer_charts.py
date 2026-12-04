"""Data for the multilayer post's charts, from analysis/results/multilayer.json.

    python analysis/multilayer_charts.py   # writes public/charts/ml_data.js, prints the post's numbers

The chart pages themselves are hand-written and read that one data file:
public/charts/ml_*.html, with ml_kit.js and ml_kit.css (Observable Plot from a CDN).
ml_live.html is the live simulation; it runs the model in the browser and needs no data.
"""

import json
from pathlib import Path

ROOT = Path(__file__).parent.parent
DATA = json.loads((ROOT / "analysis" / "results" / "multilayer.json").read_text())
OUT = ROOT / "public" / "charts" / "ml_data.js"
ALIVE = 0.05  # "cooperation lasts" means more than 5% of the grid, averaged over the runs


def r(x, places=4):
    if isinstance(x, list):
        return [r(v, places) for v in x]
    return None if x is None else round(x, places)


def write_data():
    d = DATA
    out = {
        "meta": {k: d[k] for k in ("L", "mcs", "keep", "K", "runs_per_point")},
        "single": {k: r(d["single"][k]) for k in ("b", "mean", "min", "max", "each")},
        "inter": {k: r(d["interdependent"][k]) for k in ("alpha", "b", "mean", "min", "max", "both", "one", "neither", "both_chance", "corr", "runs")},
        "multi": {k: r(d["multiplex"][k]) for k in ("layers", "b", "mean", "min", "max", "hist", "hist_chance", "runs")},
        "multi_avg": {k: r(d["multiplex_avg"][k]) for k in ("layers", "b", "mean", "min", "max", "runs")},
        "series": {"steps": d["series"]["steps"], "L": d["series"]["L"]},
    }
    for name in ("single_low", "single_high", "coupled"):
        s = d["series"][name]
        out["series"][name] = {k: r(s.get(k)) for k in ("b", "alpha", "runs", "mean", "min", "max")}
    OUT.write_text("// Written by analysis/multilayer_charts.py. Do not edit by hand.\nwindow.ML = " + json.dumps(out, separators=(",", ":")) + ";\n")
    print("wrote", OUT.relative_to(ROOT), f"({OUT.stat().st_size / 1024:.0f} KB)")


def pct(x):
    return "none" if x is None else f"{x:.1%}"


def last_alive(bs, means):
    """Highest b whose average is still above ALIVE, and the next b up (where it is not)."""
    alive = [b for b, m in zip(bs, means) if m is not None and m > ALIVE]
    if not alive:
        return None, bs[0]
    top = max(alive)
    nxt = next((b for b in bs if b > top), None)
    return top, nxt


def at(bs, values, b):
    return values[bs.index(b)]


def numbers():
    """Every number the post quotes, so the text can be checked against the runs."""
    d = DATA
    s = d["single"]
    print("\nONE GRID (10 runs a point)")
    for b in (1.0, 1.02, 1.03, 1.035, 1.04, 1.045, 1.05):
        i = s["b"].index(b)
        print(f"  b = {b}: {pct(s['mean'][i])}  (runs {pct(s['min'][i])} to {pct(s['max'][i])})")
    top, nxt = last_alive(s["b"], s["mean"])
    gone = next((b for b, m in zip(s["b"], s["max"]) if m == 0), None)
    print(f"  over 5% up to b = {top}; under at {nxt}; no cooperators in any run from b = {gone}")
    single_edge = top

    i = d["interdependent"]
    print("\nTWO COUPLED GRIDS (5 runs a point)")
    for k, a in enumerate(i["alpha"]):
        top, nxt = last_alive(i["b"], i["mean"][k])
        m = at(i["b"], i["mean"][k], 1.1)
        lo, hi = at(i["b"], i["min"][k], 1.1), at(i["b"], i["max"][k], 1.1)
        edge = "past the sweep" if nxt is None else f"b = {top}"
        ratio = "" if top is None or single_edge is None else f"; (b - 1) is {(top - 1) / (single_edge - 1):.1f} times one grid's"
        print(f"  alpha = {a}: over 5% up to {edge}{ratio}; at b = 1.10: {pct(m)} (runs {pct(lo)} to {pct(hi)})")
    print("  partners both cooperating, against unrelated grids, at b = 1.10:")
    for k, a in enumerate(i["alpha"]):
        both, chance, corr = (at(i["b"], i[f][k], 1.1) for f in ("both", "both_chance", "corr"))
        print(f"    alpha = {a}: both {pct(both)}, chance {pct(chance)}, correlation {corr if corr is None else round(corr, 2)}")

    m = d["multiplex"]
    print("\nMULTIPLEX, total payoff (5 runs a point)")
    for k, n in enumerate(m["layers"]):
        top, nxt = last_alive(m["b"], m["mean"][k])
        vals = ", ".join(f"b = {b}: {pct(at(m['b'], m['mean'][k], b))} ({pct(at(m['b'], m['min'][k], b))} to {pct(at(m['b'], m['max'][k], b))})" for b in (1.04, 1.1, 1.2, 1.3))
        print(f"  {n} layer(s): over 5% up to b = {top}; {vals}")
    a = d["multiplex_avg"]
    print("MULTIPLEX, average payoff control (3 runs a point)")
    for k, n in enumerate(a["layers"]):
        top, nxt = last_alive(a["b"], a["mean"][k])
        vals = ", ".join(f"b = {b}: {pct(at(a['b'], a['mean'][k], b))}" for b in (1.04, 1.12, 1.2, 1.28))
        print(f"  {n} layers: over 5% up to b = {top}; {vals}")
    print("  layers each player cooperates in, at b = 1.10 (measured / unrelated layers):")
    for k, n in enumerate(m["layers"]):
        h, c = at(m["b"], m["hist"][k], 1.1), at(m["b"], m["hist_chance"][k], 1.1)
        if h:
            print(f"    {n} layer(s): " + "  ".join(f"{j}: {pct(x)} / {pct(y)}" for j, (x, y) in enumerate(zip(h, c))))

    print("\nSTEP BY STEP (100 x 100, 5 runs)")
    for name in ("single_low", "single_high", "coupled"):
        e = d["series"][name]
        if e.get("runs"):
            cp = ", ".join(f"step {k}: {pct(v['mean'])}" for k, v in e["checkpoints"].items())
            print(f"  {name} (b = {e['b']}, alpha = {e['alpha']}): {cp}; low {pct(e['low']['mean'])} at step {e['low']['step']}; extinct by {e['extinct_by']}")


if __name__ == "__main__":
    write_data()
    numbers()
