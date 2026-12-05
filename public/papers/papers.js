// Paper map: pick a paper, see the papers most like it, read them without leaving the page.
// The data (data/papers.json) is built by analysis/papers/build.py. PDFs are loaded from their
// source in the reader's own browser; nothing is copied to this site.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const MAP_SIZE = 30;
  const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/";
  const app = $("app"), stage = $("stage");
  const narrow = () => window.matchMedia("(max-width: 1020px)").matches;

  let P = [], cites = [], near = [], meta = {}, abstracts = null, graph = null, yearColour = null, yearLo = 2014, yearHi = 2026;   // 2014: the year of the field's two big reviews
  const byId = new Map();
  const state = { origin: null, picked: null, tab: "similar", sort: "sim", reading: false, lay: "alike", from: null, to: null };
  let opened;
  try { opened = new Set(JSON.parse(localStorage.getItem("papers.opened") || "[]")); } catch { opened = new Set(); }

  // ---------- words ----------
  const surname = (name) => { const parts = name.trim().split(/\s+/); return parts[parts.length - 1]; };
  const byline = (p) => !p.a.length ? "" : p.n === 1 ? p.a[0] : p.n === 2 ? `${surname(p.a[0])} and ${surname(p.a[1])}` : `${surname(p.a[0])} and others`;
  const metaLine = (p) => [byline(p), p.y, p.v].filter(Boolean).join(", ");
  const label = (p) => `${p.a.length ? surname(p.a[0]) : "Unknown"} ${p.y || ""}`.trim();
  const count = (n, one, many) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
  const sourceOf = (p) => p.ax ? { name: "arXiv", url: `https://arxiv.org/abs/${p.ax}` }
    : p.doi ? { name: "the publisher", url: `https://doi.org/${p.doi}` }
    : { name: "Semantic Scholar", url: `https://www.semanticscholar.org/paper/${p.id}` };
  const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return "its source"; } };

  // ---------- years ----------
  const SLICE_LO = 2000;                         // the year bars lump everything before this into one bar
  const sliced = () => state.from != null || state.to != null;
  const inYears = (y) => (state.from == null || y >= state.from) && (state.to == null || y <= state.to);
  const yearWords = () => state.from != null && state.to != null ? (state.from === state.to ? `in ${state.from}` : `from ${state.from} to ${state.to}`)
    : state.from != null ? `from ${state.from} on` : `up to ${state.to}`;

  // ---------- the map's papers ----------
  function buildGraph(o) {
    const ok = (j) => inYears(P[j].y);          // the map draws only from the chosen years; its own paper always stays
    const simTo = new Map(near[o].filter(([j]) => ok(j)).slice(0, MAP_SIZE));
    if (simTo.size < 12) {                       // a thin neighbourhood: add the neighbours' neighbours
      const second = new Map();
      for (const [k, s] of near[o]) for (const [j, t] of near[k]) if (j !== o && !simTo.has(j) && ok(j)) second.set(j, Math.max(second.get(j) || 0, s * t));
      [...second].sort((a, b) => b[1] - a[1]).slice(0, 12 - simTo.size).forEach(([j, s]) => simTo.set(j, s));
    }
    const ids = [o, ...simTo.keys()], inSet = new Set(ids), all = [];
    for (const a of ids) for (const [b, s] of near[a]) if (a < b && inSet.has(b)) all.push({ a, b, s });
    const keep = new Set();                      // each paper's three strongest ties, and every tie to the map's paper
    for (const a of ids) all.filter((l) => l.a === a || l.b === a).sort((x, y) => y.s - x.s).slice(0, 3).forEach((l) => keep.add(l));
    for (const l of all) if (l.a === o || l.b === o) keep.add(l);
    const top = d3.max(keep, (l) => l.s) || 1, cmax = d3.max(ids, (i) => P[i].c) || 1;
    const nodes = ids.map((i) => ({ i, p: P[i], r: 5 + 17 * Math.sqrt(P[i].c / cmax) }));
    const at = new Map(nodes.map((n) => [n.i, n]));
    const links = [...keep].map((l) => ({ source: at.get(l.a), target: at.get(l.b), s: l.s, w: l.s / top }));
    const sim = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).distance((l) => 46 + 130 * (1 - l.w)).strength((l) => 0.12 + 0.7 * l.w))
      .force("charge", d3.forceManyBody().strength(-360))
      .force("collide", d3.forceCollide((n) => n.r + 18))
      .force("x", d3.forceX().strength(0.035)).force("y", d3.forceY().strength(0.06))
      .stop();
    for (let k = 0; k < 340; k++) sim.tick();
    for (const n of nodes) { n.ax = n.x; n.ay = n.y; }   // where each paper sits when the map is arranged by likeness
    const best = d3.max(simTo.values()) || 1;
    return { o, nodes, links, at, simTo, best, ids: inSet };
  }

  // The same papers in order of time: a column for each year, older on the left. Papers that are alike
  // settle at a similar height. A gap of more than two years is drawn as two, and marked on the axis.
  const yearPadX = () => narrow() ? 52 : 64;
  function layoutYear(g) {
    const years = [...new Set(g.nodes.map((n) => n.p.y))].sort(d3.ascending), at = [0];
    for (let k = 1; k < years.length; k++) at.push(at[k - 1] + Math.min(years[k] - years[k - 1], 2));
    const span = at[at.length - 1], W = span ? Math.max(stage.clientWidth - 2 * yearPadX(), 240) : 0, step = span ? W / span : 0;
    const X = new Map(years.map((y, k) => [y, span ? (at[k] / span - 0.5) * W : 0]));
    const perColumn = Math.max(4, Math.floor((stage.clientHeight - 260) / 44));
    const copies = g.nodes.map((n) => ({ n, r: n.r, y: n.ay * 0.7 }));
    for (const [y, group] of d3.group(copies, (c) => c.n.p.y)) {
      group.sort((a, b) => a.y - b.y);             // a crowded year spreads into side-by-side columns where there is room
      const cols = Math.min(Math.ceil(group.length / perColumn), years.length === 1 ? 6 : Math.max(1, Math.floor(step / 40)));
      group.forEach((c, k) => { c.fx = c.x = X.get(y) + (k % cols - (cols - 1) / 2) * 34; });
    }
    const copyOf = new Map(copies.map((c) => [c.n, c]));
    const links = g.links.map((l) => ({ source: copyOf.get(l.source), target: copyOf.get(l.target), w: l.w }));
    d3.forceSimulation(copies)
      .force("link", d3.forceLink(links).distance(30).strength((l) => 0.04 + 0.2 * l.w))
      .force("charge", d3.forceManyBody().strength(-140))
      .force("collide", d3.forceCollide((c) => c.r + 12).iterations(3))
      .force("y", d3.forceY(0).strength(0.04))
      .stop().tick(300);
    // Height carries no meaning in this arrangement, so stretch it (at most about twice) to use the room and let names show.
    const ys = d3.extent(copies, (c) => c.y), free = stage.clientHeight - (band + 46) - Math.max(104, $("legend").offsetHeight + 26) - 48;   // 48: the lowest dot and its name
    const stretch = Math.max(1, Math.min(2.2, free / Math.max(1, ys[1] - ys[0])));
    for (const c of copies) { c.n.yx = c.fx; c.n.yy = c.y * stretch; }
    g.axis = years.map((y, k) => {
      const wide = k > 0 && years[k] - years[k - 1] > 2, before = k > 0 ? X.get(years[k - 1]) : 0;
      return { y, x: X.get(y), gap: wide ? (X.get(y) + before) / 2 : null, half: wide ? (X.get(y) - before) / 2 : 0 };
    });
    g.squeezed = g.axis.some((d) => d.gap != null);
  }

  // ---------- drawing ----------
  const svg = d3.select("#map"), axisG = svg.append("g").attr("class", "axis"), linkG = svg.append("g"), nodeG = svg.append("g");
  let T = d3.zoomIdentity;
  const zoom = d3.zoom().scaleExtent([0.25, 6]).on("zoom", (e) => { T = e.transform; place(); });
  svg.call(zoom).on("dblclick.zoom", null);

  function place() {
    nodeG.selectAll("g.node").attr("transform", (n) => `translate(${T.applyX(n.x)},${T.applyY(n.y)})`);
    linkG.selectAll("line").attr("x1", (l) => T.applyX(l.source.x)).attr("y1", (l) => T.applyY(l.source.y))
      .attr("x2", (l) => T.applyX(l.target.x)).attr("y2", (l) => T.applyY(l.target.y));
    placeAxis();
    declutter();
  }
  function drawAxis() {
    const on = state.lay === "year" && graph.nodes.length > 1;
    axisG.attr("display", on ? null : "none");
    if (!on) return;
    axisG.selectAll("g.tick").data(graph.axis, (d) => d.y).join((enter) => { const e = enter.append("g").attr("class", "tick"); e.append("line"); e.append("text"); return e; })
      .select("text").text((d) => d.y);
    axisG.selectAll("text.gap").data(graph.axis.filter((d) => d.gap != null)).join("text").attr("class", "gap").text("\u00b7\u00b7\u00b7");
  }
  function placeAxis() {
    if (!graph || !graph.axis || state.lay !== "year") return;
    const top = band + 28, h = stage.clientHeight;
    let last = -Infinity;
    axisG.selectAll("g.tick").each(function (d) {
      const x = T.applyX(d.x), show = x - last >= 40;        // a year's name only where it fits
      if (show) last = x;
      const g = d3.select(this).attr("transform", `translate(${x},0)`);
      g.select("text").attr("y", top).style("display", show ? null : "none");
      g.select("line").attr("y1", top + 7).attr("y2", h);
    });
    axisG.selectAll("text.gap").attr("x", (d) => T.applyX(d.gap)).attr("y", top).style("display", (d) => T.k * d.half >= 30 ? null : "none");
  }
  // Show a name only where it fits: the map's paper first, then the chosen one, then the most cited.
  function declutter() {
    if (!graph) return;
    const taken = graph.nodes.map((n) => { const x = T.applyX(n.x), y = T.applyY(n.y), r = n.r - 1; return [x - r, y - r, x + r, y + r]; });
    const order = nodeG.selectAll("g.node").nodes().map((g) => ({ g, n: d3.select(g).datum() }))
      .sort((a, b) => (b.n.i === graph.o) - (a.n.i === graph.o) || (b.n.i === state.picked) - (a.n.i === state.picked) || b.n.r - a.n.r);
    for (const { g, n } of order) {
      const w = label(n.p).length * 6.3 + 6, x = T.applyX(n.x) - w / 2, y = T.applyY(n.y) + n.r + 3, box = [x, y, x + w, y + 14];
      const clash = n.i !== graph.o && taken.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]);
      g.querySelector("text").style.display = clash ? "none" : "";
      if (!clash) taken.push(box);
    }
  }
  let band = 0;                                  // the height the controls take above the map
  function fitTransform() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!graph || w < 60 || h < 60) return null;
    const year = state.lay === "year";
    band = $("tools").offsetHeight;
    const x = d3.extent(graph.nodes, (n) => n.x), y = d3.extent(graph.nodes, (n) => n.y);
    const padX = year ? yearPadX() : 64, padTop = band + (year ? 46 : 24), padBottom = Math.max(104, $("legend").offsetHeight + 26);
    const k = Math.max(0.25, Math.min(year ? 1 : 2.4, (w - padX * 2) / Math.max(1, x[1] - x[0]), (h - padTop - padBottom) / Math.max(1, y[1] - y[0])));
    return d3.zoomIdentity.translate(w / 2 - k * (x[0] + x[1]) / 2, padTop + (h - padTop - padBottom) / 2 - k * (y[0] + y[1]) / 2).scale(k);
  }
  function fit() { const t = fitTransform(); if (t) svg.call(zoom.transform, t); }
  // Put every paper where the chosen arrangement wants it, gliding there when the arrangement was just switched.
  let gliding = null;
  function arrange(glide) {
    const g = graph;
    if (!g) return;
    const year = state.lay === "year";
    for (const b of $("arrange").children) b.setAttribute("aria-pressed", b.dataset.lay === state.lay ? "true" : "false");
    drawLegend(); band = $("tools").offsetHeight;
    if (year) { layoutYear(g); drawLegend(); }   // again: the legend says whether long gaps were squeezed
    drawAxis();
    if (gliding) { gliding.stop(); gliding = null; }
    const start = g.nodes.map((n) => [n.x, n.y]), goal = g.nodes.map((n) => year ? [n.yx, n.yy] : [n.ax, n.ay]), T0 = T;
    g.nodes.forEach((n, k) => { [n.x, n.y] = goal[k]; });
    const T1 = fitTransform();
    if (!glide || !T1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { if (T1) svg.call(zoom.transform, T1); place(); return; }
    gliding = d3.timer((t) => {
      const u = Math.min(1, t / 650), e = d3.easeCubicInOut(u), mix = (a, b) => a + (b - a) * e;
      g.nodes.forEach((n, k) => { n.x = mix(start[k][0], goal[k][0]); n.y = mix(start[k][1], goal[k][1]); });
      T = d3.zoomIdentity.translate(mix(T0.x, T1.x), mix(T0.y, T1.y)).scale(mix(T0.k, T1.k));
      place();
      if (u === 1) { gliding.stop(); gliding = null; svg.call(zoom.transform, T1); }
    });
  }
  const refit = () => { if (state.lay === "year") arrange(false); else fit(); };
  function drawMap() {
    const g = graph;
    $("empty").hidden = g.nodes.length > 1;
    if (g.nodes.length < 2) $("empty").textContent = sliced() ? `No similar papers ${yearWords()} are in this collection for this paper. Choose more years above the map.`
      : "No similar papers are in this collection for this paper yet. It may be too new to have a reference list.";
    linkG.selectAll("line").data(g.links).join("line").attr("class", "link")
      .attr("stroke-width", (l) => 0.6 + 2.4 * l.w).attr("stroke-opacity", (l) => 0.14 + 0.5 * l.w);
    const node = nodeG.selectAll("g.node").data(g.nodes, (n) => n.i).join((enter) => {
      const e = enter.append("g").attr("class", "node");
      e.append("circle").attr("class", "hit").attr("fill", "transparent");
      e.append("circle").attr("class", "pick");
      e.append("circle").attr("class", "ring");
      e.append("circle").attr("class", "dot");
      e.append("text");
      e.on("pointerenter pointermove", (ev, n) => hover(ev, n)).on("pointerleave", () => hover(null))
        .on("click", (ev, n) => pick(n.i, true));
      return e;
    });
    node.classed("origin", (n) => n.i === g.o);
    node.select(".hit").attr("r", (n) => n.r + 8);
    node.select(".dot").attr("r", (n) => n.r).attr("fill", (n) => yearColour(n.p.y || yearLo));
    node.select(".ring").attr("r", (n) => n.r + 4).attr("display", (n) => n.i === g.o ? null : "none");
    node.select("text").attr("y", (n) => n.r + 14).text((n) => label(n.p));
    markPicked();
    arrange(false);
  }
  function markPicked() {
    nodeG.selectAll("g.node").select(".pick").attr("r", (n) => n.r + (n.i === graph.o ? 9 : 5))
      .attr("display", (n) => n.i === state.picked && n.i !== graph.o ? null : "none");
    declutter();
  }
  function hover(ev, n) {
    const tip = $("tip");
    if (!ev) { tip.hidden = true; nodeG.selectAll(".dim").classed("dim", false); linkG.selectAll(".dim").classed("dim", false); return; }
    const friends = new Set([n]);
    for (const l of graph.links) { if (l.source === n) friends.add(l.target); if (l.target === n) friends.add(l.source); }
    nodeG.selectAll("g.node").classed("dim", (m) => !friends.has(m));
    linkG.selectAll("line").classed("dim", (l) => l.source !== n && l.target !== n);
    if (ev.pointerType === "touch") return;
    tip.replaceChildren(el("b", null, n.p.t), el("span", null, metaLine(n.p)), el("span", null, `Cited ${count(n.p.c, "time", "times")}`));
    tip.hidden = false;
    const [x, y] = d3.pointer(ev, stage), w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(6, Math.min(stage.clientWidth - w - 6, x + 14)) + "px";
    tip.style.top = Math.max(6, Math.min(stage.clientHeight - h - 6, y + 14)) + "px";
  }
  function drawLegend() {
    const stops = d3.range(0, 1.01, 0.25).map((t) => yearColour(yearLo + t * (yearHi - yearLo))).join(",");
    const row = (...kids) => { const s = el("span"); s.append(...kids); return s; };
    const scale = el("i", "scale"); scale.style.background = `linear-gradient(90deg, ${stops})`;
    const dots = el("i", "dots"); for (const d of [6, 10, 15]) { const c = el("i"); c.style.width = c.style.height = d + "px"; dots.append(c); }
    $("legend").replaceChildren(
      row(scale, `${yearLo} or earlier to ${yearHi}`),
      row(dots, "Bigger means cited more"),
      row(el("i", "ring"), "The paper this map is drawn around"),
      row(state.lay === "year" ? `Left to right is older to newer. Lines join papers that are alike.${graph && graph.squeezed ? " Gaps of more than two years are squeezed (\u00b7\u00b7\u00b7)." : ""}`
        : "Lines join papers that are alike; closer means more alike."));
  }

  // ---------- the list ----------
  const HINTS = {
    similar: "The papers most like the one this map is drawn around. Two papers are alike when they cite the same work or are cited together.",
    prior: "Work that the papers on this map cite most. These are usually the field's foundations.",
    later: "Papers that cite the most papers on this map. These are usually reviews and recent work.",
  };
  function rowsFor(tab) {
    const g = graph, size = g.nodes.length;
    if (tab === "similar") {
      const rows = g.nodes.map((n) => ({ i: n.i, s: n.i === g.o ? Infinity : g.simTo.get(n.i) || 0 }));
      const order = { sim: (a, b) => b.s - a.s, year: (a, b) => (P[b.i].y || 0) - (P[a.i].y || 0) || b.s - a.s, old: (a, b) => (P[a.i].y || 0) - (P[b.i].y || 0) || b.s - a.s, cites: (a, b) => P[b.i].c - P[a.i].c }[state.sort];
      return rows.sort(order).map((r) => ({ i: r.i, bar: r.i === g.o ? null : r.s / g.best, text: `cited ${P[r.i].c.toLocaleString("en")}` }));
    }
    const tally = new Map();
    if (tab === "prior") { for (const n of g.nodes) for (const j of cites[n.i]) tally.set(j, (tally.get(j) || 0) + 1); }
    else { P.forEach((p, q) => { let k = 0; for (const j of cites[q]) if (g.ids.has(j)) k++; if (k) tally.set(q, k); }); }
    return [...tally].filter(([i, k]) => k >= 2).sort((a, b) => b[1] - a[1] || P[b[0]].c - P[a[0]].c).slice(0, 20)
      .map(([i, k]) => ({ i, text: tab === "prior" ? `${k} of ${size} cite it` : `cites ${k} of ${size}` }));
  }
  function renderList() {
    $("tab-hint").textContent = HINTS[state.tab] + (sliced() ? ` This map only draws papers ${yearWords()}.` : "");
    $("sort-wrap").hidden = state.tab !== "similar";
    const rows = rowsFor(state.tab), list = $("rows");
    list.replaceChildren(...rows.map((r) => {
      const p = P[r.i], li = el("li"), b = el("button"); b.type = "button"; li.dataset.i = r.i;
      const meta = el("span", "meta");
      if (r.i === graph.o) meta.append(el("span", "tag here", "This map's paper"));
      else if (state.tab !== "similar" && graph.ids.has(r.i)) meta.append(el("span", "tag", "On the map"));
      if (opened.has(p.id)) meta.append(el("span", "tag", "Opened"));
      else if (p.pdf) { const t = el("span", "tag", "PDF"); t.title = "Opens inside this page"; meta.append(t); }
      meta.append(metaLine(p));
      const num = el("span", "num", r.text);
      if (r.bar != null) { const bar = el("span", "bar"), fill = el("i"); fill.style.width = Math.max(4, Math.round(100 * r.bar)) + "%"; bar.title = "How alike it is to this map's paper, against the closest match"; bar.append(fill); num.append(bar); }
      b.append(el("span", "title", p.t), num, meta);
      b.addEventListener("click", () => pick(r.i, true));
      li.append(b); return li;
    }));
    if (!rows.length) list.append(el("li", null)).append(el("p", "hint", state.tab === "similar" ? "Nothing similar yet." : "Fewer than two papers on this map share one. Try a map with more papers."));
    markRow();
  }
  function markRow() {
    for (const li of $("rows").children) { const on = Number(li.dataset.i) === state.picked; li.dataset.on = on ? "1" : ""; if (on) li.scrollIntoView({ block: "nearest" }); }
  }

  // ---------- one paper ----------
  function renderDetail() {
    const box = $("detail"), i = state.picked;
    if (i == null) { box.replaceChildren(el("p", "note", "Choose a paper on the map or in the list.")); return; }
    const p = P[i], src = sourceOf(p), kids = [el("h2", null, p.t)];
    const names = p.a.join(", ") + (p.n > p.a.length ? `, and ${p.n - p.a.length} more` : "");
    if (names) kids.push(el("p", "who", names));
    kids.push(el("p", "where", [p.v, p.y].filter(Boolean).join(", ") + (p.v || p.y ? ". " : "") + `Cited ${count(p.c, "time", "times")}.`));
    const tags = el("p");
    if (i === state.origin) tags.append(el("span", "tag here", "This map's paper"));
    if (p.seed) tags.append(el("span", "tag", p.th ? `Starting paper: ${p.th}` : "Starting paper"));
    if (opened.has(p.id)) tags.append(el("span", "tag", "Opened"));
    if (tags.childNodes.length) kids.push(tags);
    const acts = el("div", "acts");
    if (p.pdf) { const read = el("button", "btn main", "Read here"); read.type = "button"; read.addEventListener("click", () => go({ reading: true })); acts.append(read); }
    if (i !== state.origin) { const redraw = el("button", "btn", "Draw the map around this paper"); redraw.type = "button"; redraw.addEventListener("click", () => go({ origin: i, picked: i })); acts.append(redraw); }
    kids.push(acts);
    const links = el("p", "links");
    const link = (text, url) => { const a = el("a", null, text); a.href = url; a.target = "_blank"; a.rel = "noopener"; links.append(a); };
    if (p.ax) link("arXiv page", `https://arxiv.org/abs/${p.ax}`);
    if (p.doi) link("Publisher's page", `https://doi.org/${p.doi}`);
    link("Semantic Scholar", `https://www.semanticscholar.org/paper/${p.id}`);
    kids.push(links);
    if (p.oa) { link(`Free copy at ${hostOf(p.oa)}`, p.oa); kids.push(el("p", "note", `A free copy exists, but ${hostOf(p.oa)} does not let other sites display it, so it opens in a new tab.`)); }
    else if (!p.pdf) kids.push(el("p", "note", `No free PDF was found for this paper. It opens at ${src.name}.`));
    const abs = el("p", "abstract");
    if (abstracts === null) { abs.classList.add("note"); abs.textContent = "Loading the abstract."; loadAbstracts(); }
    else if (abstracts[i]) abs.textContent = abstracts[i];
    else { abs.classList.add("note"); abs.textContent = "No abstract is kept for this paper. This page keeps abstracts from arXiv only."; }
    kids.push(abs);
    box.replaceChildren(...kids); box.scrollTop = 0;
  }
  let abstractsAsked = false;
  async function loadAbstracts() {
    if (abstractsAsked) return; abstractsAsked = true;
    try { abstracts = await (await fetch("data/abstracts.json")).json(); } catch { abstracts = {}; }
    renderDetail();
  }

  // ---------- the reader ----------
  let pdfjs = null, cur = null, readerRun = 0;
  function pageWidth() { return Math.round(Math.max(260, Math.min($("pages").clientWidth - 28, 900)) * (cur ? cur.zoom : 1)); }
  function sizePages() {
    if (!cur) return;
    const w = pageWidth();
    for (const d of $("pages").children) { d.style.width = w + "px"; d.style.height = Math.round(w * (cur.ratios.get(Number(d.dataset.n)) || cur.ratio)) + "px"; }
  }
  function queue(n) {
    if (!cur) return;
    const mine = cur;
    mine.chain = mine.chain.then(async () => {
      if (cur !== mine || !mine.visible.has(n)) return;
      const holder = $("pages").children[n - 1], w = pageWidth();
      if (mine.drawn.get(n) === w) return;
      const page = await mine.doc.getPage(n), base = page.getViewport({ scale: 1 });
      mine.ratios.set(n, base.height / base.width);
      holder.style.height = Math.round(w * base.height / base.width) + "px";
      const dpr = Math.min(window.devicePixelRatio || 1, 2), viewport = page.getViewport({ scale: (w / base.width) * dpr });
      const canvas = document.createElement("canvas"); canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height);
      await page.render({ canvasContext: canvas.getContext("2d"), canvas, viewport }).promise;
      if (cur !== mine) return;
      // The words again as invisible text over the picture, so they can be selected and copied.
      const words = el("div", "textLayer"), cssScale = w / base.width;
      words.style.setProperty("--total-scale-factor", cssScale);
      holder.replaceChildren(canvas, words); mine.drawn.set(n, w);
      try { await new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: words, viewport: page.getViewport({ scale: cssScale }) }).render(); } catch {}
    }).catch(() => {});
  }
  function pageNow() {
    if (!cur) return;
    const box = $("pages"), top = box.getBoundingClientRect().top + 60;
    let n = 1;
    for (const d of box.children) { if (d.getBoundingClientRect().bottom > top) { n = Number(d.dataset.n); break; } }
    $("reader-page").textContent = `Page ${n} of ${cur.doc.numPages}`;
  }
  async function showPdf(p) {
    const run = ++readerRun, pages = $("pages"), status = $("reader-status"), host = hostOf(p.pdf), src = sourceOf(p);
    dropPdf(); pages.replaceChildren(); $("reader-page").textContent = "";
    status.textContent = `Loading the PDF from ${host}.`;
    try {
      if (!pdfjs) { pdfjs = await import(PDFJS + "pdf.min.mjs"); pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs"; }
      const task = pdfjs.getDocument({ url: p.pdf });
      task.onProgress = ({ loaded, total }) => { if (run === readerRun && total) status.textContent = `Loading the PDF from ${host}: ${Math.min(100, Math.round(100 * loaded / total))}%`; };
      const doc = await task.promise;
      if (run !== readerRun) { task.destroy(); return; }
      const first = await doc.getPage(1), vp = first.getViewport({ scale: 1 });
      cur = { task, doc, ratio: vp.height / vp.width, ratios: new Map(), zoom: 1, drawn: new Map(), visible: new Set(), chain: Promise.resolve(), watch: null };
      for (let n = 1; n <= doc.numPages; n++) { const d = el("div", "page"); d.dataset.n = n; pages.append(d); }
      sizePages();
      const mine = cur;
      mine.watch = new IntersectionObserver((entries) => {
        for (const e of entries) {
          const n = Number(e.target.dataset.n);
          if (e.isIntersecting) { mine.visible.add(n); queue(n); }
          else { mine.visible.delete(n); if (mine.drawn.has(n)) { e.target.replaceChildren(); mine.drawn.delete(n); } }   // free pages far from view
        }
      }, { root: pages, rootMargin: "1200px 0px" });
      for (const d of pages.children) mine.watch.observe(d);
      status.textContent = ""; pages.scrollTop = 0; pageNow();
    } catch (err) {
      if (run !== readerRun) return;
      const a = el("a", null, `Open it at ${src.name}`); a.href = src.url; a.target = "_blank"; a.rel = "noopener";
      const second = el("p"); second.append(a, ".");
      status.replaceChildren(el("p", null, `This PDF could not be shown here. ${host} may not let other sites display its files.`), second);
    }
  }
  function dropPdf() {
    if (!cur) return;
    if (cur.watch) cur.watch.disconnect();
    try { cur.task.destroy(); } catch {}
    cur = null;
  }
  function rezoom(step) {
    if (!cur) return;
    cur.zoom = Math.max(0.6, Math.min(2.6, cur.zoom + step));
    sizePages(); for (const n of cur.visible) queue(n);
  }
  $("pages").addEventListener("scroll", () => requestAnimationFrame(pageNow), { passive: true });
  $("reader-in").addEventListener("click", () => rezoom(0.2));
  $("reader-out").addEventListener("click", () => rezoom(-0.2));
  $("reader-back").addEventListener("click", () => go({ reading: false }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.reading && document.activeElement !== $("q")) go({ reading: false }); });

  // ---------- choosing years ----------
  const BIN = 8, BAR_H = 26;
  let bins = 0, yearBrush = null;
  const binOf = (y) => y < SLICE_LO ? 0 : Math.min(bins - 1, y - SLICE_LO + 1);
  function setupYears() {
    bins = yearHi - SLICE_LO + 2;                // one bar for everything before 2000, then a bar a year
    const w = bins * BIN, bars = d3.select("#year-bars").attr("width", w).attr("height", BAR_H + 13);
    bars.append("title").text("Papers like this map's paper, by year. Drag across the bars to choose years.");
    bars.append("line").attr("class", "base").attr("x1", 0).attr("x2", w).attr("y1", BAR_H + 0.5).attr("y2", BAR_H + 0.5);
    bars.append("g").selectAll("rect").data(d3.range(bins)).join("rect").attr("class", "bar").attr("x", (k) => k * BIN + 1).attr("width", BIN - 2);
    bars.append("g").attr("class", "ticks").selectAll("text").data(d3.range(SLICE_LO, yearHi + 1).filter((y) => y % 10 === 0)).join("text")
      .attr("x", (y) => (binOf(y) + 0.5) * BIN).attr("y", BAR_H + 11).text((y) => y);
    const snap = ([x0, x1]) => { const a = Math.max(0, Math.min(bins - 1, Math.round(x0 / BIN))); return [a, Math.max(a + 1, Math.min(bins, Math.round(x1 / BIN)))]; };
    yearBrush = d3.brushX().extent([[0, 0], [w, BAR_H]]).handleSize(6)
      .on("brush", (e) => { if (!e.sourceEvent || !e.selection) return; const [a, b] = snap(e.selection); bars.selectAll(".bar").classed("in", (k) => k >= a && k < b); })
      .on("end", (e) => {
        if (!e.sourceEvent) return;
        if (!e.selection) go({ from: null, to: null });
        else { const [a, b] = snap(e.selection); go({ from: a === 0 ? null : SLICE_LO + a - 1, to: b === bins ? null : SLICE_LO + b - 2 }); }
        drawYears();                             // settle the frame on whole years
      });
    bars.append("g").attr("class", "brush").call(yearBrush);
    const from = $("year-from"), to = $("year-to");
    from.append(new Option("the start", ""));
    for (let y = SLICE_LO; y <= yearHi; y++) from.append(new Option(y, y));
    for (let y = SLICE_LO - 1; y < yearHi; y++) to.append(new Option(y, y));
    to.append(new Option("now", ""));
    from.addEventListener("change", () => { const f = from.value ? Number(from.value) : null; go({ from: f, to: f != null && state.to != null && state.to < f ? (f >= yearHi ? null : f) : state.to }); });
    to.addEventListener("change", () => { const t = to.value ? Number(to.value) : null; go({ to: t, from: t != null && state.from != null && state.from > t ? (t < SLICE_LO ? null : t) : state.from }); });
    $("year-all").addEventListener("click", () => go({ from: null, to: null }));
    for (const b of $("arrange").children) b.addEventListener("click", () => go({ lay: b.dataset.lay }));
  }
  // The bars count every paper like the map's paper, year by year; the frame over them is the years the map draws from.
  function drawYears() {
    const counts = new Array(bins).fill(0);
    for (const [j] of near[state.origin]) counts[binOf(P[j].y)]++;
    const top = Math.max(1, d3.max(counts)), tall = (k) => counts[k] ? Math.max(3, Math.round((BAR_H - 2) * counts[k] / top)) : 0;
    const a = state.from == null ? 0 : binOf(state.from), b = state.to == null ? bins : binOf(state.to) + 1, bars = d3.select("#year-bars");
    bars.selectAll(".bar").attr("y", (k) => BAR_H - tall(k)).attr("height", tall).classed("in", (k) => k >= a && k < b);
    bars.select(".brush").call(yearBrush.move, sliced() ? [a * BIN, b * BIN] : null);
    $("year-from").value = state.from == null ? "" : state.from;
    $("year-to").value = state.to == null ? "" : state.to;
    $("year-all").hidden = !sliced();
  }

  // ---------- moving around ----------
  function pick(i, fromUser) {
    hover(null);                                   // a tap leaves no pointer to clear the highlight
    go({ picked: i });
    if (fromUser && narrow()) setPane("paper");
  }
  // Every change goes through here, so the address always says what is on screen.
  function go(change, { push = true } = {}) {
    const before = { ...state };
    Object.assign(state, change);
    if (state.origin !== before.origin || state.from !== before.from || state.to !== before.to) {
      graph = buildGraph(state.origin); drawYears(); drawMap(); renderList(); $("sub").textContent = `Around: ${P[state.origin].t}`;
    } else if (state.lay !== before.lay) arrange(true);
    if (state.picked !== before.picked || state.origin !== before.origin) { markPicked(); markRow(); renderDetail(); }
    if (state.reading !== before.reading || (state.reading && state.picked !== before.picked)) {
      const p = P[state.picked];
      if (state.reading && p && p.pdf) {
        app.dataset.reading = "1"; $("reader").hidden = false;
        $("reader-title").textContent = p.t;
        const src = sourceOf(p), a = $("reader-source"); a.href = src.url; a.textContent = `Open at ${src.name}`;
        if (!opened.has(p.id)) { opened.add(p.id); try { localStorage.setItem("papers.opened", JSON.stringify([...opened])); } catch {} }
        showPdf(p);
      } else {
        state.reading = false; readerRun++; dropPdf(); $("pages").replaceChildren(); $("reader-status").textContent = "";
        app.dataset.reading = ""; $("reader").hidden = true;
        renderList(); renderDetail(); requestAnimationFrame(refit);
      }
    }
    if (push && location.hash !== address()) history.pushState(null, "", address());
  }
  function address() {
    const q = new URLSearchParams({ o: P[state.origin].id });
    if (state.picked != null && state.picked !== state.origin) q.set("p", P[state.picked].id);
    if (state.reading) q.set("read", "1");
    if (state.lay === "year") q.set("lay", "year");
    if (sliced()) q.set("y", `${state.from ?? ""}-${state.to ?? ""}`);
    return "#" + q;
  }
  function fromAddress() {
    const q = new URLSearchParams(location.hash.slice(1)), o = byId.get(q.get("o"));
    if (o == null) return null;
    const p = byId.get(q.get("p"));
    const y = /^(\d{4})?-(\d{4})?$/.exec(q.get("y") || "") || [];
    let from = y[1] ? Number(y[1]) : null, to = y[2] ? Number(y[2]) : null;      // kept to the years the controls can show
    if (from != null) from = from < SLICE_LO ? null : Math.min(from, yearHi);
    if (to != null) to = to >= yearHi ? null : Math.max(to, SLICE_LO - 1);
    if (from != null && to != null && from > to) to = from >= yearHi ? null : from;
    return { origin: o, picked: p == null ? o : p, reading: q.get("read") === "1", lay: q.get("lay") === "year" ? "year" : "alike", from, to };
  }
  window.addEventListener("popstate", () => { const next = fromAddress(); if (next) go(next, { push: false }); });

  function setPane(name) {
    app.dataset.pane = name;
    for (const b of $("panes").children) b.setAttribute("aria-pressed", b.dataset.pane === name ? "true" : "false");
    if (name === "map") requestAnimationFrame(refit);
  }
  for (const b of $("panes").children) b.addEventListener("click", () => setPane(b.dataset.pane));
  for (const b of $("tabs").children) b.addEventListener("click", () => {
    state.tab = b.dataset.tab;
    for (const x of $("tabs").children) x.setAttribute("aria-pressed", x === b ? "true" : "false");
    renderList();
  });
  $("sort").addEventListener("change", (e) => { state.sort = e.target.value; renderList(); });
  $("zoom-in").addEventListener("click", () => svg.call(zoom.scaleBy, 1.35));
  $("zoom-out").addEventListener("click", () => svg.call(zoom.scaleBy, 1 / 1.35));
  $("zoom-fit").addEventListener("click", fit);
  let resizing = 0;
  new ResizeObserver(() => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(() => { if (!state.reading) refit(); else { sizePages(); if (cur) for (const n of cur.visible) queue(n); } }); }).observe(document.body);

  // ---------- finding a paper ----------
  const q = $("q"), hits = $("hits");
  let hitAt = -1;
  function showHits() {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), kids = [];
    const option = (p) => { const b = el("button"); b.type = "button"; b.setAttribute("role", "option"); b.dataset.i = p.i; b.append(el("span", null, p.t), el("span", "meta", metaLine(p))); return b; };
    if (!words.length) {
      const groups = d3.group(P.filter((p) => p.seed), (p) => p.th || "Other starting papers");
      for (const [name, list] of groups) { kids.push(el("div", "group", name)); for (const p of list.sort((a, b) => b.c - a.c)) kids.push(option(p)); }
    } else {
      const found = P.filter((p) => { const hay = (p.t + " " + p.a.join(" ")).toLowerCase(); return words.every((w) => hay.includes(w)); })
        .sort((a, b) => b.c - a.c).slice(0, 14);
      if (found.length) kids.push(...found.map(option)); else kids.push(el("p", "none", "No paper in this collection matches. It holds papers on multilayer networks and the work around them."));
    }
    hits.replaceChildren(...kids); hits.hidden = false; hitAt = -1; q.setAttribute("aria-expanded", "true");
  }
  function hideHits() { hits.hidden = true; q.setAttribute("aria-expanded", "false"); }
  function choose(i) { hideHits(); q.value = ""; q.blur(); go({ origin: i, picked: i, reading: false }); if (narrow()) setPane("map"); }
  q.addEventListener("focus", showHits);
  q.addEventListener("click", () => { if (hits.hidden) showHits(); });
  q.addEventListener("input", showHits);
  q.addEventListener("blur", () => setTimeout(hideHits, 120));
  q.addEventListener("keydown", (e) => {
    const options = [...hits.querySelectorAll("button")];
    if (e.key === "Escape") { hideHits(); return; }
    if (e.key === "Enter") { const b = options[Math.max(0, hitAt)]; if (b && !hits.hidden) { e.preventDefault(); choose(Number(b.dataset.i)); } return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault(); if (hits.hidden) showHits();
    hitAt = Math.max(0, Math.min(options.length - 1, hitAt + (e.key === "ArrowDown" ? 1 : -1)));
    options.forEach((b, k) => b.setAttribute("aria-selected", k === hitAt ? "true" : "false"));
    if (options[hitAt]) options[hitAt].scrollIntoView({ block: "nearest" });
  });
  hits.addEventListener("pointerdown", (e) => e.preventDefault());
  hits.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) choose(Number(b.dataset.i)); });

  // ---------- start ----------
  async function start() {
    let d;
    try { d = await (await fetch("data/papers.json")).json(); }
    catch { $("empty").hidden = false; $("empty").textContent = "The paper data did not load. Reload the page to try again."; return; }
    P = d.papers; cites = d.cites; meta = d.meta || {};
    P.forEach((p, i) => { p.i = i; byId.set(p.id, i); });
    near = P.map(() => []);
    for (let k = 0; k < d.sim.length; k += 3) { const a = d.sim[k], b = d.sim[k + 1], s = d.sim[k + 2] / 1000; near[a].push([b, s]); near[b].push([a, s]); }
    for (const list of near) list.sort((x, y) => y[1] - x[1]);
    yearHi = Math.min(d3.max(P, (p) => p.y) || yearHi, new Date().getFullYear());   // a journal issue can be dated next year
    yearColour = d3.scaleSequential(d3.interpolateRgbBasis(["#d3ebe7", "#8fcdc7", "#21918c", "#156a69", "#0b4347"])).domain([yearLo, yearHi]).clamp(true);
    setupYears();
    const foot = $("foot"), s2 = el("a", null, "Semantic Scholar"), ax = el("a", null, "arXiv");
    s2.href = "https://www.semanticscholar.org"; ax.href = "https://arxiv.org"; s2.target = ax.target = "_blank"; s2.rel = ax.rel = "noopener";
    foot.append(`${count(P.length, "paper", "papers")}, grown from ${meta.seeds} starting papers on multilayer networks. Citation data from `, s2, ", abstracts from ", ax, `, built ${meta.built}. PDFs load from their source and are not stored here.`);
    const first = fromAddress() || (() => {
      const seeds = P.filter((p) => p.seed), pickOne = seeds.find((p) => p.ax === "2401.04589") || seeds.sort((a, b) => near[b.i].length - near[a.i].length)[0] || P[0];
      return { origin: pickOne.i, picked: pickOne.i, reading: false, lay: "alike", from: null, to: null };
    })();
    go(first, { push: false });
    history.replaceState(null, "", address());       // so Back from the next map returns to this one
  }
  start();
})();
