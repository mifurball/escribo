/* The crayon: every hand-drawn line on the site comes from here. */
const Crayon = (() => {
  const CREAM = "#fbfaf6", RED = "#dc624d", INK = "#1d1b19";
  const TAU = Math.PI * 2;
  const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (id, t) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return (hash(i + id * 57.3) * (1 - u) + hash(i + 1 + id * 57.3) * u) * 2 - 1; };

  // The pale flecks that make a line look like wax on rough paper
  let grain;
  function fleckTile() {
    if (grain) return grain;
    const n = 320, c = document.createElement("canvas"); c.width = c.height = n;
    const x = c.getContext("2d"); x.fillStyle = CREAM;
    for (let i = 0; i < 5200; i++) {
      const a = hash(i) * n, b = hash(i + .37) * n, r = .35 + hash(i + .71) ** 4 * 1.25;
      x.globalAlpha = .45 + hash(i + .13) * .5;
      x.beginPath(); x.ellipse(a, b, r * (.6 + hash(i + .9)), r, hash(i + .5) * 3, 0, TAU); x.fill();
    }
    return grain = c;
  }

  function pen(ctx, opt = {}) {
    const o = { color: RED, w: 3.4, amp: 1.5, boil: 0, ...opt };
    // Resample a list of points and nudge each one, so nothing is ruler-straight
    function rough(pts, id, close, amp = o.amp) {
      const p = close ? [...pts, pts[0]] : pts, out = []; let s = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const [ax, ay] = p[i], [bx, by] = p[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / 9));
        for (let k = 0; k < n; k++) {
          const t = k / n, q = s + L * t;
          out.push([ax + (bx - ax) * t + noise(id + o.boil, q * .035) * amp, ay + (by - ay) * t + noise(id + 9 + o.boil, q * .035) * amp]);
        }
        s += L;
      }
      if (!close) out.push(p[p.length - 1]);
      return out;
    }
    function trace(q, close) {
      ctx.beginPath(); ctx.moveTo(...q[0]);
      for (let i = 1; i < q.length - 1; i++) ctx.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
      ctx.lineTo(...q[q.length - 1]); if (close) ctx.closePath();
    }
    function shape(pts, id, { fill, stroke = o.color, w = o.w, close = true, amp } = {}) {
      const q = rough(pts, id, close, amp);
      trace(q, close);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) {
        ctx.lineJoin = ctx.lineCap = "round"; ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke();
        trace(rough(pts, id + 31, close, amp ?? o.amp * .9), close); ctx.lineWidth = w * .45; ctx.stroke();
      }
    }
    const line = (pts, id, k) => shape(pts, id, { close: false, ...k });
    const ell = (x, y, rx, ry = rx, a0 = 0, a1 = TAU, rot = 0) => {
      const n = Math.max(10, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 7)), r = [];
      const full = Math.abs(a1 - a0) > 6.28;
      for (let i = 0; i < (full ? n : n + 1); i++) { const a = a0 + (a1 - a0) * i / n, c = Math.cos(a) * rx, s = Math.sin(a) * ry; r.push([x + c * Math.cos(rot) - s * Math.sin(rot), y + c * Math.sin(rot) + s * Math.cos(rot)]); }
      return r;
    };
    const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    // Points along a chain of bezier curves: start point, then [c1x,c1y,c2x,c2y,x,y] pieces
    const bez = (p, ...segs) => { const r = [p]; let [x, y] = p; for (const [a, b, c, d, e, f] of segs) { for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; r.push([u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f]); } x = e; y = f; } return r; };
    const star = (x, y, r, rot = 0, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = rot - Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * .46 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
    // Gingham cloth: P(u,v) maps the unit strip to the page
    function gingham(P, cols, rows, id, k = {}) {
      const c = k.color || o.color;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const lv = (i % 2 ? 0 : 1) + (j % 2 ? 0 : 1), a = P(i / cols, j / rows), b = P((i + 1) / cols, j / rows), d = P((i + 1) / cols, (j + 1) / rows), e = P(i / cols, (j + 1) / rows);
        if (!a || !b || !d || !e) continue;
        ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...d); ctx.lineTo(...e); ctx.closePath();
        ctx.fillStyle = CREAM; ctx.fill();
        if (lv) { ctx.globalAlpha = lv === 2 ? .82 : .45; ctx.fillStyle = c; ctx.fill(); ctx.globalAlpha = 1; }
      }
      for (const v of [0, 1]) {
        let run = [];
        const flush = () => { if (run.length > 1) line(run, id + v, { w: o.w * .8, color: c }); run = []; };
        for (let i = 0; i <= cols; i++) { const p = P(i / cols, v); p ? run.push(p) : flush(); }
        flush();
      }
    }
    function flecks(W, H, dpr = 1) {
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = ctx.createPattern(fleckTile(), "repeat"); ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    // ----- woodland things. m() places a drawing made around 0,0 (y runs down) -----
    const mirror = q => q.map(([x, y]) => [-x, y]).reverse();
    function leaf(x, y, L, rot, id, fill = "#f0b1a4") {
      const c = Math.cos(rot), s = Math.sin(rot), m = q => q.map(([a, b]) => [x + (a * c - b * s) * L, y + (a * s + b * c) * L]);
      const half = bez([0, 0], [.1, -.05, .1, -.2, .22, -.2], [.34, -.2, .3, -.08, .38, -.1], [.46, -.3, .62, -.28, .64, -.13], [.76, -.22, .92, -.12, 1, 0]);
      shape(m([...half, ...half.map(([a, b]) => [a, -b]).reverse()]), id, { fill, w: o.w * .8, amp: o.amp * .5 });
      line(m([[-.2, .02], [.4, 0], [.86, 0]]), id + 1, { w: o.w * .6, amp: o.amp * .4 });
    }
    function acorn(x, y, r, rot, id) {
      const c = Math.cos(rot), s = Math.sin(rot), m = q => q.map(([a, b]) => [x + (a * c - b * s) * r, y + (a * s + b * c) * r]);
      shape(m(bez([-.72, -.1], [-.78, .62, -.3, 1, 0, 1.25], [.3, 1, .78, .62, .72, -.1])), id, { fill: CREAM, w: o.w * .85, amp: o.amp * .5 });
      shape(m(bez([-.92, -.02], [-1, -.75, -.4, -.95, 0, -.95], [.4, -.95, 1, -.75, .92, -.02], [.5, .16, -.5, .16, -.92, -.02])), id + 1, { fill: "#eda193", w: o.w * .85, amp: o.amp * .5 });
      line(m([[0, -.95], [.08, -1.35]]), id + 2, { w: o.w });
      if (r > 11) for (const k of [-.45, 0, .45]) line(m([[k - .16, -.62], [k + .1, -.2]]), id + 4 + k, { w: o.w * .5, amp: .4 });
    }
    function squirrel(m, id, blink) {
      const d = (q, i, k) => shape(q.map(m), id + i, { w: o.w * .85, amp: o.amp * .6, ...k }), fur = "#f0b1a4";
      for (const s of [1, -1]) {
        const e = bez([.12, -.3], [.14, -.5, .2, -.64, .27, -.74], [.36, -.58, .42, -.4, .4, -.16]).map(([x, y]) => [x * s, y]);
        d(e, 1 + s, { fill: fur }); d(bez([.2, -.32], [.21, -.46, .25, -.54, .27, -.58], [.32, -.48, .34, -.36, .33, -.24]).map(([x, y]) => [x * s, y]), 4 + s, { fill: "#fbe3dc", w: o.w * .5 });
      }
      const h = bez([0, -.4], [.28, -.42, .4, -.22, .43, 0], [.52, .22, .34, .42, 0, .43]); d([...h, ...mirror(h)], 7, { fill: fur });
      for (const s of [1, -1]) d(ell(s * .13, .19, .17, .15), 9 + s, { fill: CREAM, stroke: null });
      d(ell(0, .27, .12, .1), 12, { fill: CREAM, stroke: null });
      for (const s of [1, -1]) {
        if (blink) line(bez([s * .12, -.03], [s * .16, .03, s * .24, .03, s * .28, -.03]).map(m), id + 14 + s, { w: o.w * .8, amp: .3 });
        else { d(ell(s * .2, -.04, .07, .085), 14 + s, { fill: "#7d2417", stroke: null, amp: .2 }); d(ell(s * .2 + .025, -.075, .024), 17 + s, { fill: CREAM, stroke: null, amp: 0 }); }
        d(ell(s * .335, .14, .06, .042), 20 + s, { fill: "#e58a79", stroke: null, amp: .2 });
        line([[s * .22, .2], [s * .5, .14]].map(m), id + 23 + s, { w: o.w * .4, amp: .4 }); line([[s * .22, .25], [s * .5, .27]].map(m), id + 26 + s, { w: o.w * .4, amp: .4 });
      }
      d([[-.055, .1], [.055, .1], [0, .165]], 29, { fill: o.color, w: o.w * .6, amp: .2 });
      d([[-.045, .235], [.045, .235], [.04, .325], [-.04, .325]], 30, { fill: CREAM, w: o.w * .45, amp: .2 });
      line(bez([-.12, .2], [-.09, .26, -.02, .26, 0, .19], [.02, .26, .09, .26, .12, .2]).map(m), id + 31, { w: o.w * .55, amp: .3 });
    }
    function tail(m, id) {
      const q = bez([-.2, .1], [-.2, -.2, -.86, -.5, -.82, -1.06], [-.78, -1.74, .4, -1.92, .56, -1.3], [.64, -.94, .26, -.78, .12, -.98], [.18, -1.14, .06, -1.24, -.02, -1.1], [-.12, -.8, .44, -.5, .28, .1]);
      shape(q.map(m), id, { fill: "#f0b1a4" });
      // fur
      [[[-.02, 0], [-.06, -.35, -.5, -.6, -.48, -1.05], [-.44, -1.44, .14, -1.56, .32, -1.28]], [[-.5, -.5], [-.62, -.66, -.7, -.84, -.69, -1.02]], [[-.6, -1.3], [-.46, -1.54, -.2, -1.66, .06, -1.62]], [[.12, -.02], [.12, -.36, -.26, -.6, -.28, -.96]], [[-.26, -1.14], [-.2, -1.32, -.04, -1.38, .1, -1.34]], [[-.26, -.24], [-.34, -.34, -.42, -.42, -.48, -.46]]]
        .forEach((c, i) => line(bez(...c).map(m), id + 1 + i, { w: o.w * (i ? .5 : .65) }));
    }
    return { o, shape, line, ell, rect, bez, star, gingham, flecks, rough, leaf, acorn, squirrel, tail };
  }
  return { pen, noise, hash, CREAM, RED, INK, TAU };
})();
