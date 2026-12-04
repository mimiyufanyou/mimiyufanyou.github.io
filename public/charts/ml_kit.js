// Shared pieces for the multilayer post's chart pages. Each page draws with Observable
// Plot into #plot, sized to whatever room the iframe gives it, and can show the same
// numbers as a table.
const ML_KIT = (() => {
  "use strict";
  const css = getComputedStyle(document.documentElement);
  const color = (name) => css.getPropertyValue(name).trim();
  const pct = (v, places = 0) => (v == null ? "none" : (100 * v).toFixed(places) + "%");
  const fixed = (v, places = 2) => (v == null ? "" : v.toFixed(places));

  const style = { fontFamily: "inherit", fontSize: "11px", color: color("--ink-2"), background: "transparent", overflow: "visible" };
  const tip = { fontSize: 12, lineHeight: 1.35, fill: "#fff", stroke: color("--axis"), textPadding: 9 };

  function tableEl({ columns, rows }) {
    const table = document.createElement("table");
    table.className = "data";
    const head = table.createTHead().insertRow();
    for (const c of columns) { const th = document.createElement("th"); th.textContent = c; head.appendChild(th); }
    const body = table.createTBody();
    for (const r of rows) { const tr = body.insertRow(); for (const v of r) tr.insertCell().textContent = v; }
    return table;
  }

  // draw(width, height) returns the chart element; table() returns { columns, rows }.
  function mount({ draw, table }) {
    const el = document.getElementById("plot");
    const toggle = document.getElementById("toggle");
    let asTable = false, pending = 0;
    function render() {
      el.classList.toggle("table", asTable);
      const w = el.clientWidth, h = el.clientHeight;
      if (w < 40 || h < 40) return;
      el.replaceChildren(asTable ? tableEl(table()) : draw(w, h));
    }
    new ResizeObserver(() => { cancelAnimationFrame(pending); pending = requestAnimationFrame(render); }).observe(el);
    if (toggle) toggle.addEventListener("click", () => {
      asTable = !asTable;
      toggle.textContent = asTable ? "Show the chart" : "Show as a table";
      render();
    });
    return { render };
  }

  // A row of buttons where one is pressed. onPick(value) runs on a change.
  function segmented(el, options, onPick) {
    el.classList.add("seg");
    el.setAttribute("role", "group");
    options.forEach(([value, label], i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.dataset.value = value;
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", () => {
        for (const x of el.children) x.setAttribute("aria-pressed", x === b ? "true" : "false");
        onPick(value);
      });
      el.appendChild(b);
    });
  }

  function legend(el, items) {
    el.replaceChildren(...items.map(([kind, colour, label]) => {
      const s = document.createElement("span"), k = document.createElement("i");
      k.className = "key-" + kind;
      if (kind === "line") k.style.borderTopColor = colour; else if (kind !== "tick" && kind !== "ring") k.style.background = colour;
      s.append(k, document.createTextNode(label));
      return s;
    }));
  }

  return { color, pct, fixed, style, tip, mount, segmented, legend, tableEl };
})();
