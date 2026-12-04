/* Strata: draw a multilayer network as stacked, tilted layers. No dependencies.
 *
 * First round (SPIKE-12). Plain Canvas 2D: a flat layer seen from an angle is an affine
 * map of the flat layer, so one setTransform draws a whole picture onto its plane and
 * no WebGL is needed.
 *
 *   const view = Strata.create(canvas, {
 *     layers: [
 *       // a network layer: nodes placed from 0 to 1 across the plane, and links by id
 *       { label: "Work", nodes: [{ id: "ana", x: 0.2, y: 0.7 }, ...], links: [["ana", "ben"], ...] },
 *       // or a picture layer: any canvas or image, stretched over the plane
 *       { label: "Home", image: someCanvas,
 *         seat: (id) => [x, y],      // where a player sits on this layer, 0 to 1 (optional)
 *         pick: (x, y) => id,        // which player is at a point (optional, for hover)
 *         neighbours: (id) => [ids]  // who it touches on this layer (optional)
 *       },
 *     ],
 *     turn: -0.55,        // spin of the stack about its upright axis, in radians
 *     tilt: 0.42,         // 0 = seen edge on, 1 = seen from straight above
 *     gap: 0.5,           // space between layers, as a share of a layer's width
 *     joins: "focus",     // lines joining one player's copies on neighbouring layers:
 *                         //   "all", "focus" (only the player pointed at) or "none"
 *     nodeRadius: 4,
 *     nodeColor: (node, layerIndex) => "#21918c",
 *     onFocus: (id) => {},   // called with a player's id, or null, as the pointer moves
 *     interactive: true,     // drag to turn and tilt, arrow keys too, hover to focus
 *   });
 *   view.draw()                  // after the data changed (node colours, pictures)
 *   view.set({ gap: 0.8 })       // change any option and redraw
 *   view.focus(id)               // light one player up on every layer (null clears)
 *   view.project(layer, x, y)    // -> [px, py] on the canvas, for your own overlays
 *   view.destroy()
 *
 * Nodes with the same id on different layers are the same player.
 */
(function (root) {
  "use strict";

  const DEFAULTS = {
    layers: [], turn: -0.55, tilt: 0.42, gap: 0.5, joins: "focus", nodeRadius: 4, interactive: true,
    nodeColor: () => "#21918c", onFocus: null,
    plane: "rgba(255,255,255,0.86)", planeEdge: "#c2c2c2", link: "rgba(60,60,60,0.22)",
    join: "rgba(60,60,60,0.10)", focusColor: "#111", ink: "#6b6b6b", font: "11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    padding: 14,
  };

  function create(canvas, options) {
    const o = Object.assign({}, DEFAULTS, options);
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1, geo = null, focused = null, index = [], drag = null;

    // Look-up tables per layer: node by id, and who each node links to.
    function reindex() {
      index = o.layers.map((layer) => {
        const byId = new Map(), near = new Map();
        for (const n of layer.nodes || []) byId.set(n.id, n);
        for (const [a, b] of layer.links || []) {
          if (!near.has(a)) near.set(a, []);
          if (!near.has(b)) near.set(b, []);
          near.get(a).push(b); near.get(b).push(a);
        }
        return { byId, near };
      });
    }

    function measure() {
      const box = canvas.getBoundingClientRect();
      dpr = root.devicePixelRatio || 1;
      W = box.width; H = box.height;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      }
    }

    // Work out the size of a layer so the whole stack fits the canvas at this turn and tilt.
    function layout() {
      const M = Math.max(1, o.layers.length);
      const cos = Math.cos(o.turn), sin = Math.sin(o.turn);
      const sinE = Math.max(0.05, Math.min(1, o.tilt)), cosE = Math.sqrt(1 - sinE * sinE);
      const reach = Math.abs(cos) + Math.abs(sin);          // half-width of a turned unit square
      // Labels sit to the left of the stack when there is room, and on the planes when not.
      ctx.font = o.font;
      const widest = Math.max(0, ...o.layers.map((layer) => (layer.label ? ctx.measureText(layer.label).width : 0)));
      const labelRoom = widest && W > 420 ? widest + 12 : 0;
      const wide = W - 2 * o.padding - labelRoom, high = H - 2 * o.padding;
      // For half-size s: width = 2 s reach, height = 2 s reach sinE + (M - 1) * gap * 2 s * cosE.
      const perS = 2 * reach * sinE + (M - 1) * o.gap * 2 * cosE;
      const s = Math.max(4, Math.min(wide / (2 * reach), high / perS));
      const rise = o.gap * 2 * s * cosE;                    // screen distance between layers
      const stack = s * perS;
      const bottom = o.padding + (high - stack) / 2 + stack - s * reach * sinE;  // centre of layer 0
      geo = { M, cos, sin, sinE, s, rise, cx: o.padding + labelRoom + wide / 2, bottom, labelRoom };
    }

    function project(layer, x, y) {
      const g = geo, px = (x - 0.5) * 2 * g.s, py = (y - 0.5) * 2 * g.s;
      return [g.cx + px * g.cos - py * g.sin, g.bottom - layer * g.rise + (px * g.sin + py * g.cos) * g.sinE];
    }
    // The reverse: which point of a layer is under a canvas position.
    function unproject(layer, X, Y) {
      const g = geo, dx = X - g.cx, dz = (Y - (g.bottom - layer * g.rise)) / g.sinE;
      const px = dx * g.cos + dz * g.sin, py = -dx * g.sin + dz * g.cos;
      return [px / (2 * g.s) + 0.5, py / (2 * g.s) + 0.5];
    }

    function seat(l, id) {
      const layer = o.layers[l], node = index[l].byId.get(id);
      if (node) return [node.x, node.y];
      return layer.seat ? layer.seat(id) : null;
    }
    function neighbours(l, id) {
      const layer = o.layers[l];
      return layer.neighbours ? layer.neighbours(id) : index[l].near.get(id) || [];
    }

    function plane(l) {
      const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => project(l, x, y));
      ctx.beginPath();
      corners.forEach(([X, Y], i) => (i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y)));
      ctx.closePath();
      return corners;
    }

    function drawJoin(l, id, style, width) {
      const a = seat(l - 1, id), b = seat(l, id);
      if (!a || !b) return;
      const p = project(l - 1, a[0], a[1]), q = project(l, b[0], b[1]);
      ctx.strokeStyle = style; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    }

    function draw() {
      measure();
      if (W < 20 || H < 20) return;
      layout();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      const g = geo;

      for (let l = 0; l < o.layers.length; l++) {
        const layer = o.layers[l];

        // Joins come up from the layer below, so they are drawn before this layer covers them.
        if (l > 0 && o.joins === "all") {
          const ids = layer.nodes ? layer.nodes.map((n) => n.id) : layer.ids || [];
          for (const id of ids) drawJoin(l, id, o.join, 1);
        }
        if (l > 0 && focused != null && o.joins !== "none") drawJoin(l, focused, o.focusColor, 1.6);

        const corners = plane(l);
        ctx.fillStyle = o.plane; ctx.fill();

        if (layer.image) {
          const iw = layer.image.width, ih = layer.image.height, s2 = 2 * g.s;
          const [ox, oy] = project(l, 0, 0);
          ctx.save();
          ctx.setTransform(dpr * s2 * g.cos / iw, dpr * s2 * g.sin * g.sinE / iw, -dpr * s2 * g.sin / ih, dpr * s2 * g.cos * g.sinE / ih, dpr * ox, dpr * oy);
          ctx.imageSmoothingEnabled = false;
          ctx.globalAlpha = layer.alpha == null ? 0.94 : layer.alpha;
          ctx.drawImage(layer.image, 0, 0);
          ctx.restore();
        }
        plane(l); ctx.strokeStyle = o.planeEdge; ctx.lineWidth = 1; ctx.stroke();

        if (layer.links && layer.links.length) {
          ctx.strokeStyle = o.link; ctx.lineWidth = 1;
          ctx.beginPath();
          for (const [a, b] of layer.links) {
            const p = index[l].byId.get(a), q = index[l].byId.get(b);
            if (!p || !q) continue;
            const P = project(l, p.x, p.y), Q = project(l, q.x, q.y);
            ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]);
          }
          ctx.stroke();
        }

        const friends = focused != null ? new Set(neighbours(l, focused)) : null;
        if (layer.nodes) {
          const r = o.nodeRadius;
          for (const n of layer.nodes) {
            const [X, Y] = project(l, n.x, n.y);
            const lit = focused == null || n.id === focused || friends.has(n.id);
            ctx.globalAlpha = lit ? 1 : 0.28;
            ctx.beginPath(); ctx.ellipse(X, Y, r, Math.max(1.2, r * (0.55 + 0.45 * g.sinE)), 0, 0, 6.2832);
            ctx.fillStyle = o.nodeColor(n, l); ctx.fill();
            ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        // The focused player and the players it touches on this layer.
        if (focused != null) {
          const here = seat(l, focused);
          if (here) {
            const ring = (pos, radius, width) => {
              const [X, Y] = project(l, pos[0], pos[1]);
              ctx.beginPath(); ctx.ellipse(X, Y, radius, Math.max(2, radius * (0.55 + 0.45 * g.sinE)), 0, 0, 6.2832);
              ctx.lineWidth = width + 2; ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.stroke();
              ctx.lineWidth = width; ctx.strokeStyle = o.focusColor; ctx.stroke();
            };
            for (const id of friends) { const pos = seat(l, id); if (pos) ring(pos, o.nodeRadius + 2, 1); }
            ring(here, o.nodeRadius + 4, 2);
          }
        }

        if (layer.label) {
          // The label hangs off the plane's left-most corner.
          const left = corners.reduce((a, b) => (b[0] < a[0] ? b : a));
          ctx.font = o.font; ctx.fillStyle = o.ink; ctx.textBaseline = "middle";
          if (g.labelRoom) {
            ctx.textAlign = "right";
            ctx.fillText(layer.label, left[0] - 8, left[1]);
          } else {
            ctx.textAlign = "left";
            ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,0.9)";
            ctx.strokeText(layer.label, left[0] + 4, left[1] - 12);
            ctx.fillText(layer.label, left[0] + 4, left[1] - 12);
          }
        }
      }
    }

    // Which player is under the pointer: the top layer wins.
    function pickAt(X, Y) {
      for (let l = o.layers.length - 1; l >= 0; l--) {
        const layer = o.layers[l];
        if (layer.nodes) {
          let best = null, bestD = (o.nodeRadius + 9) ** 2;
          for (const n of layer.nodes) {
            const [px, py] = project(l, n.x, n.y), d = (px - X) ** 2 + (py - Y) ** 2;
            if (d < bestD) { bestD = d; best = n.id; }
          }
          if (best != null) return best;
        } else if (layer.pick) {
          const [x, y] = unproject(l, X, Y);
          if (x >= 0 && x <= 1 && y >= 0 && y <= 1) return layer.pick(x, y);
        }
      }
      return null;
    }

    function setFocus(id) {
      if (id === focused) return;
      focused = id;
      draw();
      if (o.onFocus) o.onFocus(id);
    }

    const where = (e) => { const box = canvas.getBoundingClientRect(); return [e.clientX - box.left, e.clientY - box.top]; };
    const handlers = {
      pointerdown(e) { drag = { x: e.clientX, y: e.clientY, turn: o.turn, tilt: o.tilt, moved: false }; canvas.setPointerCapture(e.pointerId); },
      pointermove(e) {
        if (drag) {
          const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
          if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
          o.turn = drag.turn + dx * 0.008;
          o.tilt = Math.max(0.16, Math.min(0.95, drag.tilt + dy * 0.004));
          draw();
        } else if (geo) setFocus(pickAt(...where(e)));
      },
      pointerup(e) { if (drag && !drag.moved && geo) setFocus(pickAt(...where(e))); drag = null; },
      pointerleave() { if (!drag) setFocus(null); },
      keydown(e) {
        const step = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[e.key];
        if (!step) return;
        e.preventDefault();
        o.turn += step[0]; o.tilt = Math.max(0.16, Math.min(0.95, o.tilt + step[1]));
        draw();
      },
    };
    if (o.interactive) {
      for (const [name, fn] of Object.entries(handlers)) canvas.addEventListener(name, fn);
      canvas.style.touchAction = "pan-y";   // a sideways drag turns the stack; up and down still scrolls the page
      canvas.style.cursor = "grab";
      if (!canvas.hasAttribute("tabindex")) canvas.tabIndex = 0;
    }
    const watcher = new ResizeObserver(() => draw());
    watcher.observe(canvas);

    reindex();
    draw();
    return {
      draw, project: (l, x, y) => project(l, x, y),
      set(changes) { Object.assign(o, changes); if (changes.layers) reindex(); draw(); },
      get: (name) => o[name],
      focus: setFocus,
      destroy() { watcher.disconnect(); for (const [name, fn] of Object.entries(handlers)) canvas.removeEventListener(name, fn); },
    };
  }

  // A square grid as a network layer: L x L nodes with links to the right and down.
  // seats[id] gives the position (row * L + column) of each player; leave it out for 0, 1, 2...
  // The grid's edges wrap round: those links are not drawn, but a focused player's
  // neighbours across the edge still light up.
  function gridLayer(L, seats, label) {
    const nodes = [], links = [], at = new Array(L * L);
    for (let id = 0; id < L * L; id++) {
      const pos = seats ? seats[id] : id, r = (pos / L) | 0, c = pos % L;
      nodes.push({ id, x: (c + 0.5) / L, y: (r + 0.5) / L });
      at[pos] = id;
    }
    for (let r = 0; r < L; r++) for (let c = 0; c < L; c++) {
      if (c + 1 < L) links.push([at[r * L + c], at[r * L + c + 1]]);
      if (r + 1 < L) links.push([at[r * L + c], at[(r + 1) * L + c]]);
    }
    const neighbours = (id) => {
      const pos = seats ? seats[id] : id, r = (pos / L) | 0, c = pos % L;
      return [at[((r + L - 1) % L) * L + c], at[((r + 1) % L) * L + c], at[r * L + ((c + L - 1) % L)], at[r * L + ((c + 1) % L)]];
    };
    return { label, nodes, links, neighbours };
  }

  root.Strata = { create, gridLayer };
})(typeof window !== "undefined" ? window : globalThis);
