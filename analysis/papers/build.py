#!/usr/bin/env python3
"""Build the paper navigator's data (public/papers/data/) from Semantic Scholar and arXiv.

  python3 analysis/papers/build.py            # uses the cache where it can
  python3 analysis/papers/build.py --stats    # stop after printing the candidate pool's size

Seeds are in seeds.txt (ARXIV:<id> or DOI:<doi>, one a line). The corpus is the seeds plus the
papers most tied to them (cited by, or citing, several seeds). Similarity between two papers is
shared references (bibliographic coupling) plus shared citers inside the pool (co-citation), each
as a cosine. Raw answers are cached in cache/ (not in git); delete it to fetch afresh.
No key, no account: requests carry a plain client name and nothing about the site's owner.
"""
import hashlib, json, math, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache")
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "public", "papers", "data"))
UA = {"User-Agent": "research-client", "Content-Type": "application/json"}
S2 = "https://api.semanticscholar.org/graph/v1"
CORPUS_MAX = 700          # papers kept, seeds included
SIM_MIN = 0.05            # weakest similarity written to the page's data
DETAIL = "paperId,title,year,venue,externalIds,citationCount,openAccessPdf,authors.name"
GENERIC_OVER = 20000      # a candidate cited this often ...
GENERIC_SHARE = 0.0005    # ... is dropped when under this share of its citations comes from the pool
NEIGHBOURS = 40           # similar pairs kept per paper


def cached(name, fetch):
    path = os.path.join(CACHE, name)
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    data = fetch()
    os.makedirs(CACHE, exist_ok=True)
    with open(path, "w") as f:
        json.dump(data, f)
    return data


def http(url, body=None, tries=40, pause=1.2, raw=False):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, data=body, headers=UA, method="POST" if body else "GET")
            with urllib.request.urlopen(req, timeout=120) as r:
                text = r.read().decode("utf-8", "replace")
            time.sleep(pause)
            return text if raw else json.loads(text)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504):
                raise
        except Exception:
            pass
        time.sleep(2.5 + (k % 4))            # the keyless pool is shared, so a refusal is usually brief
    raise SystemExit("gave up on " + url[:90])


def ask(ids, fields, tag):
    key = hashlib.sha1((fields + "|" + ",".join(ids)).encode()).hexdigest()[:16]
    return cached(f"{tag}_{key}.json", lambda: http(f"{S2}/paper/batch?fields={fields}", json.dumps({"ids": ids}).encode()))


def details(ids, tag, size=400):
    out = []
    for n in range(0, len(ids), size):
        out += ask(ids[n:n + size], DETAIL, tag)
        print(f"  {tag}: {min(n + size, len(ids))} of {len(ids)}", flush=True)
    return out


def lists(ids, field, count_field, tag):
    """The papers each paper cites (field 'references') or is cited by ('citations').

    A batch answer silently drops nested lists once it grows large, so every list is checked
    against the paper's own count and the short ones are asked again in smaller batches. A list
    still short when asked almost alone is one Semantic Scholar does not give out (some
    publishers withhold theirs); a paper with over 1,000 citers is paged instead.
    """
    out, todo = {}, list(ids)
    for size in (50, 12, 3, 1):
        short, grew, asked, settled = [], 0, 0, False
        for n in range(0, len(todo), size):
            chunk = todo[n:n + size]
            for cid, p in zip(chunk, ask(chunk, f"paperId,{count_field},{field}.paperId", f"{tag}{size}")):
                raw = (p or {}).get(field) or []         # entries without a paperId still count as given
                got = [x["paperId"] for x in raw if x and x.get("paperId")]
                want = (p or {}).get(count_field) or 0
                if cid in out and len(got) > len(out[cid]):
                    grew += 1
                if len(got) >= len(out.get(cid, ())):
                    out[cid] = got
                if want > len(raw) + max(3, want // 10):
                    short.append(cid)
            asked += len(chunk)
            if n % (size * 10) == 0:
                print(f"  {tag} in batches of {size}: {min(n + size, len(todo))} of {len(todo)}", flush=True)
            if size < 50 and asked >= 36 and grew == 0 and field == "references":
                short += [c for c in todo[n + size:]]     # asking again changes nothing: these lists are withheld
                settled = True
                break
        todo = short
        if not todo or settled:
            break
    if field == "citations":
        for cid in todo:                     # more citers than one answer holds: page through them
            got, offset = [], 0
            while offset < 9000:
                page = cached(f"cite_{hashlib.sha1(cid.encode()).hexdigest()[:12]}_{offset}.json",
                              lambda: http(f"{S2}/paper/{urllib.parse.quote(cid, safe=':')}/citations?fields=paperId&limit=1000&offset={offset}"))
                rows = page.get("data") or []
                got += [r["citingPaper"]["paperId"] for r in rows if r.get("citingPaper") and r["citingPaper"].get("paperId")]
                if len(rows) < 1000:
                    break
                offset += 1000
            if len(got) > len(out.get(cid, ())):
                out[cid] = got
        todo = []
    return out, todo


def main():
    seed_rows = [l.rstrip("\n").split("\t") for l in open(os.path.join(HERE, "seeds.txt")) if l.strip() and not l.startswith("#")]
    seed_ids = [r[0] for r in seed_rows]
    seeds, theme = {}, {}
    for row, p in zip(seed_rows, details(seed_ids, "seed")):
        if p and p.get("paperId"):
            seeds.setdefault(p["paperId"], p)          # a preprint and its journal version are one paper
            if len(row) > 1 and row[1]:
                theme.setdefault(p["paperId"], row[1])
    print(f"seeds: {len(seed_ids)} ids, {len(seeds)} distinct papers")
    seed_refs, _ = lists(list(seeds), "references", "referenceCount", "sref")
    seed_cits, _ = lists(list(seeds), "citations", "citationCount", "scit")

    cited_by_seed, citing_seed = Counter(), Counter()
    for pid in seeds:
        for r in set(seed_refs.get(pid, ())): cited_by_seed[r] += 1
        for c in set(seed_cits.get(pid, ())): citing_seed[c] += 1
    links = Counter()
    for k, v in cited_by_seed.items(): links[k] += v
    for k, v in citing_seed.items(): links[k] += v
    for pid in seeds: links.pop(pid, None)
    print(f"candidates: {len(links)} (cited by a seed: {len(cited_by_seed)}, citing a seed: {len(citing_seed)})")
    dist = Counter(min(v, 6) for v in links.values())
    print("tied to n seeds:", {("6+" if k == 6 else k): dist[k] for k in sorted(dist)})
    if "--stats" in sys.argv:
        return

    # Every candidate's details and reference list.
    pool = dict(seeds)
    for p in details(sorted(links), "pool"):
        if p and p.get("paperId") and p.get("title"):
            pool.setdefault(p["paperId"], p)
    ref_lists, withheld = lists(sorted(pool), "references", "referenceCount", "ref")
    refs = {pid: set(ref_lists.get(pid, ())) for pid in pool}
    citers = defaultdict(set)                           # who in the pool cites each paper
    for pid, rs in refs.items():
        for r in rs:
            citers[r].add(pid)
    print(f"pool: {len(pool)} papers with details, {sum(1 for r in refs.values() if r)} with a reference list, {len(withheld)} whose list is withheld or short")

    # The corpus: seeds, then candidates by ties to seeds, ties inside the pool, citations.
    def pool_degree(pid):
        return len(citers.get(pid, ())) + len(refs[pid] & pool.keys())
    def generic(pid):
        c = pool[pid].get("citationCount") or 0
        return c > GENERIC_OVER and len(citers.get(pid, ())) / c < GENERIC_SHARE
    dropped = [pid for pid in pool if pid not in seeds and generic(pid)]
    print("left out as general references:", "; ".join(f"{pool[pid]['title'][:38]} ({pool[pid].get('citationCount')})" for pid in sorted(dropped, key=lambda x: -(pool[x].get('citationCount') or 0))[:12]), f"... {len(dropped)} in all")
    ranked = sorted((pid for pid in pool if pid not in seeds and pool[pid].get("year") and not generic(pid)),
                    key=lambda pid: (-links[pid], -pool_degree(pid), -(pool[pid].get("citationCount") or 0)))
    corpus = list(seeds) + ranked[:max(0, CORPUS_MAX - len(seeds))]
    index = {pid: i for i, pid in enumerate(corpus)}
    weakest = corpus[-1]
    print(f"corpus: {len(corpus)} papers; the last one in has {links[weakest]} seed tie(s) and {pool_degree(weakest)} ties in the pool")

    # Similarity: shared references plus shared citers, each as a cosine.
    def cosine_pairs(sets):
        inv = defaultdict(list)
        for pid in corpus:
            for x in sets.get(pid, ()):
                inv[x].append(index[pid])
        shared = Counter()
        for members in inv.values():
            if len(members) < 2: continue
            members.sort()
            for a in range(len(members)):
                for b in range(a + 1, len(members)):
                    shared[(members[a], members[b])] += 1
        return {k: v / math.sqrt(len(sets[corpus[k[0]]]) * len(sets[corpus[k[1]]])) for k, v in shared.items()}
    coupling = cosine_pairs(refs)
    cocite = cosine_pairs(citers)
    sim = Counter()
    for k, v in coupling.items(): sim[k] += v
    for k, v in cocite.items(): sim[k] += v
    best = defaultdict(list)
    for (a, b), v in sim.items():
        if v >= SIM_MIN:
            best[a].append((v, b)); best[b].append((v, a))
    kept = {}
    for a, row in best.items():                          # a pair stays when it is among either paper's closest
        for v, b in sorted(row, reverse=True)[:NEIGHBOURS]:
            kept[(min(a, b), max(a, b))] = v
    print(f"similar pairs: {len(sim)} in all, {sum(len(r) for r in best.values()) // 2} at or above {SIM_MIN}, {len(kept)} kept ({NEIGHBOURS} closest a paper)")

    # Abstracts come from arXiv only: its metadata is CC0.
    def arxiv_of(p):
        return ((p.get("externalIds") or {}).get("ArXiv") or "").strip()
    ax_ids = [arxiv_of(pool[pid]) for pid in corpus if arxiv_of(pool[pid])]
    abstracts = {}
    for n in range(0, len(ax_ids), 40):
        chunk = ax_ids[n:n + 40]
        key = hashlib.sha1(",".join(chunk).encode()).hexdigest()[:16]
        xml = cached(f"arxiv_{key}.json", lambda: http("https://export.arxiv.org/api/query?max_results=40&id_list=" + ",".join(chunk), raw=True, pause=3.2))
        for entry in re.findall(r"<entry>(.*?)</entry>", xml, flags=re.S):
            m = re.search(r"<id>https?://arxiv\.org/abs/([^<]+?)(v\d+)?</id>", entry)
            s = re.search(r"<summary>(.*?)</summary>", entry, flags=re.S)
            if m and s:
                text = re.sub(r"\s+", " ", s.group(1)).strip()
                for a, b in (("&lt;", "<"), ("&gt;", ">"), ("&quot;", '"'), ("&apos;", "'"), ("&amp;", "&")):
                    text = text.replace(a, b)
                abstracts[m.group(1)] = text
        print(f"  abstracts: {min(n + 40, len(ax_ids))} of {len(ax_ids)}", flush=True)

    papers, abs_out = [], {}
    for i, pid in enumerate(corpus):
        p = pool[pid]
        ext = p.get("externalIds") or {}
        ax = arxiv_of(p)
        oa = ((p.get("openAccessPdf") or {}).get("url") or "").strip()
        names = [a.get("name") for a in (p.get("authors") or []) if a and a.get("name")]
        row = {"id": pid, "t": re.sub(r"\s+", " ", p["title"]).strip(), "a": names[:6], "n": len(names),
               "y": p.get("year"), "v": (p.get("venue") or "").replace("&amp;", "&"), "c": p.get("citationCount") or 0}
        if ax: row["ax"] = ax
        if ext.get("DOI"): row["doi"] = ext["DOI"]
        # "pdf" is a copy another site may display (arXiv and Europe PMC send the open cross-site
        # header; publishers checked on 2026-12-04 do not). "oa" is a free copy that only opens at its host.
        pmc = str(ext.get("PubMedCentral") or "").replace("PMC", "")
        if not pmc:                                      # the free copy's address can name the PMC record
            m = re.search(r"ncbi\.nlm\.nih\.gov/(?:pmc/)?articles/PMC(\d+)", oa)
            pmc = m.group(1) if m else ""
        pdf = f"https://arxiv.org/pdf/{ax}" if ax else (f"https://europepmc.org/api/getPdf?pmcid=PMC{pmc}" if pmc else "")
        if pdf: row["pdf"] = pdf
        elif oa: row["oa"] = oa
        if pid in seeds: row["seed"] = 1
        if pid in theme: row["th"] = theme[pid]
        papers.append(row)
        if ax and ax in abstracts: abs_out[i] = abstracts[ax]
    cites = [sorted(index[r] for r in refs[pid] if r in index) for pid in corpus]
    flat = []
    for (a, b), v in sorted(kept.items()):
        flat += [a, b, round(v * 1000)]
    os.makedirs(OUT, exist_ok=True)
    meta = {"built": time.strftime("%Y-%m-%d"), "seeds": len(seeds), "pool": len(pool), "sim_min": SIM_MIN, "no_refs": sum(1 for pid in corpus if not refs[pid])}
    with open(os.path.join(OUT, "papers.json"), "w") as f:
        json.dump({"meta": meta, "papers": papers, "cites": cites, "sim": flat}, f, separators=(",", ":"), ensure_ascii=False)
    with open(os.path.join(OUT, "abstracts.json"), "w") as f:
        json.dump(abs_out, f, separators=(",", ":"), ensure_ascii=False)
    with_pdf = sum(1 for r in papers if r.get("pdf")); on_arxiv = sum(1 for r in papers if r.get("ax")); free_elsewhere = sum(1 for r in papers if r.get("oa"))
    print(f"wrote {len(papers)} papers: {with_pdf} readable in the page ({on_arxiv} from arXiv, {with_pdf - on_arxiv} from Europe PMC), {free_elsewhere} free at another host, {len(papers) - with_pdf - free_elsewhere} with no free copy found; {len(abs_out)} abstracts, {sum(len(c) for c in cites)} citations inside the corpus")
    for name in ("papers.json", "abstracts.json"):
        print(f"  {name}: {os.path.getsize(os.path.join(OUT, name)) // 1024} KB")
    years = Counter(r["y"] for r in papers)
    print("  years:", {y: years[y] for y in sorted(years) if y and y >= 2018}, "before 2018:", sum(v for y, v in years.items() if y and y < 2018))


if __name__ == "__main__":
    main()
