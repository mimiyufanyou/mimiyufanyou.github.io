// The multilayer post's model, in the browser. Same rules as analysis/lattice.py:
// a weak Prisoner's Dilemma (two cooperators get 1 each, a defector gets b from each
// cooperating neighbour, everything else 0) on L x L grids with four neighbours and
// wrapped edges. In each sub-step a random tenth of the players may copy one random
// neighbour, with probability 1 / (1 + exp((mine - theirs) / K)). Ten sub-steps = 1 step.
//
//   mode "single":          one grid; a player's score is its own payoff.
//   mode "interdependent":  two grids; score = (1 - alpha) * own payoff + alpha * partner's,
//                           the partner being the player in the same place on the other grid.
//   mode "multiplex":       the same players on `layers` grids, shuffled into different
//                           places on each; one choice per grid; score = total over all grids.
//
// ML_MODEL.create(options) returns a model: step(), reset(), share(layer), and the state
// in model.s[layer] (Uint8Array, 1 = cooperates) by position (row * L + column).
(function (root) {
  "use strict";

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function create(options) {
    const o = Object.assign({ mode: "single", L: 100, layers: 1, b: 1.1, alpha: 0, K: 0.1, seed: null }, options);
    const L = o.L, N = L * L;
    const M = o.mode === "interdependent" ? 2 : o.mode === "single" ? 1 : o.layers;
    const rand = o.seed == null ? Math.random : mulberry32(o.seed);

    // nbr[4 * i + k]: the four neighbours of position i (up, down, left, right), wrapped.
    const nbr = new Int32Array(4 * N);
    for (let i = 0; i < N; i++) {
      const r = (i / L) | 0, c = i % L;
      nbr[4 * i] = ((r + L - 1) % L) * L + c;
      nbr[4 * i + 1] = ((r + 1) % L) * L + c;
      nbr[4 * i + 2] = r * L + ((c + L - 1) % L);
      nbr[4 * i + 3] = r * L + ((c + 1) % L);
    }

    const make = (Type) => Array.from({ length: M }, () => new Type(N));
    let s = make(Uint8Array), next = make(Uint8Array);
    const pay = make(Float64Array), util = make(Float64Array);
    const total = new Float64Array(N);

    // Multiplex: seat[l][player] is where that player sits on layer l, who[l][position] is
    // the player sitting there. Layer 0 keeps everyone in order; the others are shuffled.
    const seat = [], who = [];
    for (let l = 0; l < M; l++) {
      const order = Int32Array.from({ length: N }, (_, i) => i);
      if (o.mode === "multiplex" && l > 0) {
        for (let i = N - 1; i > 0; i--) {
          const j = (rand() * (i + 1)) | 0;
          const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
        }
      }
      const back = new Int32Array(N);
      for (let i = 0; i < N; i++) back[order[i]] = i;
      who.push(order); seat.push(back);
    }

    const model = {
      mode: o.mode, L, N, M, b: o.b, alpha: o.alpha, K: o.K, t: 0, seat, who, nbr,
      get s() { return s; },
    };

    function scores() {
      const b = model.b;
      for (let l = 0; l < M; l++) {
        const sl = s[l], pl = pay[l];
        for (let i = 0; i < N; i++) {
          const n = sl[nbr[4 * i]] + sl[nbr[4 * i + 1]] + sl[nbr[4 * i + 2]] + sl[nbr[4 * i + 3]];
          pl[i] = sl[i] ? n : n * b;
        }
      }
      if (o.mode === "interdependent") {
        const a = model.alpha, p0 = pay[0], p1 = pay[1], u0 = util[0], u1 = util[1];
        for (let i = 0; i < N; i++) {
          u0[i] = (1 - a) * p0[i] + a * p1[i];
          u1[i] = (1 - a) * p1[i] + a * p0[i];
        }
      } else if (o.mode === "multiplex") {
        total.fill(0);
        for (let l = 0; l < M; l++) for (let i = 0; i < N; i++) total[who[l][i]] += pay[l][i];
        for (let l = 0; l < M; l++) for (let i = 0; i < N; i++) util[l][i] = total[who[l][i]];
      } else {
        util[0].set(pay[0]);
      }
    }

    function substep() {
      scores();
      const K = model.K;
      for (let l = 0; l < M; l++) {
        const sl = s[l], nl = next[l], ul = util[l];
        nl.set(sl);
        for (let i = 0; i < N; i++) {
          if (rand() >= 0.1) continue;
          const j = nbr[4 * i + ((rand() * 4) | 0)];
          if (sl[j] !== sl[i] && rand() < 1 / (1 + Math.exp((ul[i] - ul[j]) / K))) nl[i] = sl[j];
        }
      }
      const tmp = s; s = next; next = tmp;
    }

    model.step = function () {
      for (let k = 0; k < 10; k++) substep();
      model.t++;
    };
    model.reset = function () {
      for (let l = 0; l < M; l++) for (let i = 0; i < N; i++) s[l][i] = rand() < 0.5 ? 1 : 0;
      model.t = 0;
    };
    // Share of a layer cooperating (or of all layers, with no argument).
    model.share = function (layer) {
      let sum = 0;
      const from = layer == null ? 0 : layer, to = layer == null ? M : layer + 1;
      for (let l = from; l < to; l++) { const sl = s[l]; for (let i = 0; i < N; i++) sum += sl[i]; }
      return sum / (N * (to - from));
    };
    // True once every layer is all one choice: nobody different is left to copy.
    model.frozen = function () {
      for (let l = 0; l < M; l++) { const x = model.share(l); if (x > 0 && x < 1) return false; }
      return true;
    };
    model.reset();
    return model;
  }

  const api = { create };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ML_MODEL = api;
})(typeof window !== "undefined" ? window : globalThis);
