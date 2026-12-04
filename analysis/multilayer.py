"""Cooperation on one, two and many layers: the multi-seed sweeps behind the multilayer post.

    python analysis/multilayer.py             # about 1,900 runs; SWEEP_PROCS sets how many at once (8)
    python analysis/multilayer.py --summary   # rebuild the summary from the saved runs

On the tower (32 cores), through its queue, with the render image's numpy:
    tower submit shell --ticket KEY --put lattice.py --put multilayer.py \
      --put results/multilayer_runs.jsonl=analysis/results/multilayer_runs.jsonl \
      --cmd "docker run --rm --init --user 1000:1000 -v ~/chan/{dir}:/w -w /w -e SWEEP_PROCS=20 render:local python3 multilayer.py"

Every finished run is appended to analysis/results/multilayer_runs.jsonl, so a sweep
that was stopped picks up where it left off. The charts read the summary,
analysis/results/multilayer.json. Model details are in lattice.py.

What is swept (60 x 60 grids, 1,500 Monte Carlo steps, last 300 averaged):
- single:         one grid, b = 1.00 to 1.10 in steps of 0.005, 10 runs a point.
- interdependent: two coupled grids, alpha = 0 to 1 in steps of 0.1, b = 1.00 to 1.40
                  in steps of 0.02, 5 runs a point. Also records how often the two
                  partners both cooperate, against what unrelated grids would give.
- multiplex:      1, 2, 3 and 5 layers, b = 1.00 to 1.40 in steps of 0.02, 5 runs a
                  point. Also records in how many layers each player cooperates.
- multiplex_avg:  the control. Same as multiplex with the noise K scaled by the number
                  of layers (average payoff in place of total), 3 runs a point.
- series:         cooperation step by step on 100 x 100 grids, 5 runs each.
"""

import json
import os
import random
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np

import lattice

RESULTS = Path(__file__).parent / "results"
RUNS = RESULTS / "multilayer_runs.jsonl"
OUT = RESULTS / "multilayer.json"

L, MCS, KEEP, K = 60, 1500, 300, 0.1
SEED = 2026
SAMPLE_EVERY = 10  # the extra measures are taken every tenth step of the last KEEP

B_SINGLE = [round(1 + 0.005 * i, 3) for i in range(21)]
ALPHAS = [round(0.1 * i, 1) for i in range(11)]
B_INTER = [round(1 + 0.02 * i, 2) for i in range(21)]
LAYERS = [1, 2, 3, 5]
B_MULTI = [round(1 + 0.02 * i, 2) for i in range(21)]
B_CONTROL = [round(1 + 0.04 * i, 2) for i in range(11)]
SERIES = {  # name: (mode, b, alpha)
    "single_low": ("single", 1.03, 0.0),
    "single_high": ("single", 1.10, 0.0),
    "coupled": ("interdependent", 1.10, 0.5),
}
SERIES_L, SERIES_MCS = 100, 1001
RUNS_PER_POINT = {"single": 10, "interdependent": 5, "multiplex": 5, "multiplex_avg": 3, "series": 5}


class Partners:
    """Two coupled grids: how often a player and its partner both cooperate."""

    def __init__(self):
        self.rows = []

    def __call__(self, t, strats, perms):
        if t < MCS - KEEP or (t - (MCS - KEEP)) % SAMPLE_EVERY:
            return
        a, c = strats[0].astype(bool), strats[1].astype(bool)
        both, neither = float((a & c).mean()), float((~a & ~c).mean())
        # What two unrelated grids with the same cooperation levels would give.
        chance = float(a.mean() * c.mean())
        corr = float(np.corrcoef(a.ravel(), c.ravel())[0, 1]) if a.min() != a.max() and c.min() != c.max() else None
        self.rows.append((both, 1 - both - neither, neither, chance, corr))

    def result(self):
        r = self.rows
        corr = [x[4] for x in r if x[4] is not None]
        return {"both": float(np.mean([x[0] for x in r])), "one": float(np.mean([x[1] for x in r])),
                "neither": float(np.mean([x[2] for x in r])), "both_chance": float(np.mean([x[3] for x in r])),
                "corr": float(np.mean(corr)) if corr else None}


class LayersPerPlayer:
    """Multiplex: in how many of its M layers each player cooperates."""

    def __init__(self, m):
        self.m, self.hist, self.chance = m, [], []

    def __call__(self, t, strats, perms):
        if t < MCS - KEEP or (t - (MCS - KEEP)) % SAMPLE_EVERY:
            return
        count = np.zeros(strats[0].size, dtype=int)
        for s, p in zip(strats, perms):
            count[p] += s.ravel()
        self.hist.append(np.bincount(count, minlength=self.m + 1) / count.size)
        # What M unrelated layers with the same cooperation levels would give.
        pmf = np.array([1.0])
        for s in strats:
            pmf = np.convolve(pmf, [1 - s.mean(), s.mean()])
        self.chance.append(pmf)

    def result(self):
        return {"hist": np.mean(self.hist, axis=0).tolist(), "hist_chance": np.mean(self.chance, axis=0).tolist()}


def key(kind, b, extra, seed):
    return f"{kind}|{b}|{extra}|{seed}"


def job(args):
    kind, b, extra, seed = args
    row = {"kind": kind, "b": b, "extra": extra, "seed": seed}
    if kind == "single":
        c, _, _ = lattice.run("single", b, L=L, mcs=MCS, seed=seed, keep=KEEP)
    elif kind == "interdependent":
        obs = Partners()
        c, _, _ = lattice.run("interdependent", b, L=L, mcs=MCS, alpha=extra, seed=seed, keep=KEEP, observe=obs)
        row.update(obs.result())
    elif kind in ("multiplex", "multiplex_avg"):
        obs = LayersPerPlayer(extra)
        noise = K * extra if kind == "multiplex_avg" else K
        c, _, _ = lattice.run("multiplex", b, L=L, mcs=MCS, layers=extra, seed=seed, keep=KEEP, K=noise, observe=obs)
        row.update(obs.result())
    else:  # series
        mode, b, alpha = SERIES[extra]
        c, h, _ = lattice.run(mode, b, L=SERIES_L, mcs=SERIES_MCS, alpha=alpha, seed=seed, keep=KEEP)
        row["history"] = [round(x, 4) for x in h]
    row["coop"] = c
    return row


def all_jobs():
    jobs = []
    for b in B_SINGLE:
        jobs += [("single", b, None, SEED + s) for s in range(RUNS_PER_POINT["single"])]
    for a in ALPHAS:
        for b in B_INTER:
            jobs += [("interdependent", b, a, SEED + s) for s in range(RUNS_PER_POINT["interdependent"])]
    for m in LAYERS:
        for b in B_MULTI:
            jobs += [("multiplex", b, m, SEED + s) for s in range(RUNS_PER_POINT["multiplex"])]
        if m > 1:
            for b in B_CONTROL:
                jobs += [("multiplex_avg", b, m, SEED + s) for s in range(RUNS_PER_POINT["multiplex_avg"])]
    for name in SERIES:
        jobs += [("series", SERIES[name][1], name, SEED + s) for s in range(RUNS_PER_POINT["series"])]
    return jobs


def load_runs():
    rows = {}
    if RUNS.exists():
        for line in RUNS.read_text().splitlines():
            if line.strip():
                r = json.loads(line)
                rows[key(r["kind"], r["b"], r["extra"], r["seed"])] = r
    return rows


def spread(values):
    return {"mean": float(np.mean(values)), "min": float(np.min(values)), "max": float(np.max(values))}


def summarise(rows):
    """Collapse the runs into means and spreads per point. Points with no runs yet are left out."""
    def at(kind, b, extra):
        return [r for r in rows.values() if r["kind"] == kind and r["b"] == b and r["extra"] == extra]

    def grid(kind, groups, bs, fields=()):
        out = {"b": bs, "mean": [], "min": [], "max": [], "runs": []}
        out.update({f: [] for f in fields})
        for g in groups:
            line = {k: [] for k in out if k != "b"}
            for b in bs:
                rs = at(kind, b, g)
                sp = spread([r["coop"] for r in rs]) if rs else {"mean": None, "min": None, "max": None}
                for k in ("mean", "min", "max"):
                    line[k].append(sp[k])
                line["runs"].append(len(rs))
                for f in fields:
                    vals = [r[f] for r in rs if r.get(f) is not None]
                    line[f].append(np.mean(vals, axis=0).tolist() if vals else None)
            for k in line:
                out[k].append(line[k])
        return out

    out = {"L": L, "mcs": MCS, "keep": KEEP, "K": K, "runs_per_point": RUNS_PER_POINT}
    single = grid("single", [None], B_SINGLE)
    out["single"] = {k: (v if k == "b" else v[0]) for k, v in single.items()}
    out["single"]["each"] = [[r["coop"] for r in sorted(at("single", b, None), key=lambda r: r["seed"])] for b in B_SINGLE]
    out["interdependent"] = {"alpha": ALPHAS, **grid("interdependent", ALPHAS, B_INTER, ("both", "one", "neither", "both_chance", "corr"))}
    out["multiplex"] = {"layers": LAYERS, **grid("multiplex", LAYERS, B_MULTI, ("hist", "hist_chance"))}
    out["multiplex_avg"] = {"layers": LAYERS[1:], **grid("multiplex_avg", LAYERS[1:], B_CONTROL)}

    # Step-by-step series, thinned to about 130 steps evenly spaced on a log axis.
    steps = sorted({int(round(x)) for x in np.logspace(0, np.log10(SERIES_MCS), 160)})
    out["series"] = {"steps": steps, "L": SERIES_L}
    for name, (mode, b, alpha) in SERIES.items():
        hs = [r["history"] for r in rows.values() if r["kind"] == "series" and r["extra"] == name]
        entry = {"mode": mode, "b": b, "alpha": alpha, "runs": len(hs)}
        if hs:
            h = np.array(hs)[:, [s - 1 for s in steps]]
            entry.update(mean=h.mean(axis=0).round(4).tolist(), min=h.min(axis=0).tolist(), max=h.max(axis=0).tolist())
            full = np.array(hs)
            entry["checkpoints"] = {str(s): spread(full[:, s - 1]) for s in (1, 10, 100, 1000)}
            entry["low"] = {"step": int(full.mean(axis=0)[:200].argmin()) + 1, "mean": float(full.mean(axis=0)[:200].min())}
            entry["extinct_by"] = [int(np.argmax(x == 0)) + 1 if (x == 0).any() else None for x in full]
        out["series"][name] = entry
    return out


def write_summary(rows):
    OUT.write_text(json.dumps(summarise(rows)))


def main():
    RESULTS.mkdir(parents=True, exist_ok=True)
    rows = load_runs()
    if "--summary" not in sys.argv:
        todo = [j for j in all_jobs() if key(*j) not in rows]
        random.Random(SEED).shuffle(todo)  # so a part-finished sweep covers every chart evenly
        print(f"{len(rows)} runs saved, {len(todo)} to go", flush=True)
        procs = int(os.environ.get("SWEEP_PROCS", "8"))
        with Pool(procs, initializer=os.nice, initargs=(10,)) as pool, RUNS.open("a") as f:
            for n, row in enumerate(pool.imap_unordered(job, todo, chunksize=1), 1):
                f.write(json.dumps(row) + "\n")
                f.flush()
                rows[key(row["kind"], row["b"], row["extra"], row["seed"])] = row
                if n % 25 == 0 or n == len(todo):
                    print(f"PROGRESS {n}/{len(todo)}", flush=True)  # the tower's queue reads this line
                if n % 100 == 0 or n == len(todo):
                    write_summary(rows)
    write_summary(rows)
    print("wrote", OUT)


if __name__ == "__main__":
    main()
