/* The crayon: every hand-drawn line on the site comes from here. */
const Crayon = (() => {
  const CREAM = "#fbfaf6", RED = "#dc624d", INK = "#1d1b19";
  const TAU = Math.PI * 2;
  const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (id, t) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return (hash(i + id * 57.3) * (1 - u) + hash(i + 1 + id * 57.3) * u) * 2 - 1; };

  // aMiu: "the colors are too much for me, i want it a bit more minimal". So every crayon in the box is calmed here: sky blue, cream, the red line and a soft orange.
  // Only Amiu keeps his own colours, and the red line. CALM: 0 is the old bright box, 1 is the calmest
  const CALM = 1, OWN = new Set("#dc624d #fbfaf6 #1d1b19 #bf9a6d #94714d #4b3324 #f8e6c4 #e6be7c #a98668 #ec9f7c #c4705f #2b1b16 #d8493b #b5352b".split(" ")), calmed = new Map();
  function calm(c) {
    if (!CALM || typeof c !== "string" || !/^#[0-9a-f]{6}$/i.test(c) || OWN.has(c)) return c; if (calmed.has(c)) return calmed.get(c);
    const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), hi = Math.max(...v), lo = Math.min(...v), d = hi - lo, l = (hi + lo) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    const h = !d ? 0 : 60 * (hi === v[0] ? ((v[1] - v[2]) / d + 6) % 6 : hi === v[1] ? (v[2] - v[0]) / d + 2 : (v[0] - v[1]) / d + 4);
    // what each family of colours becomes: [hue, strongest it may be, how pale]
    const [H, S, L] = s < .1 ? [204, .12, .88] : h < 14 || h > 335 ? [13, .62, .87] : h < 40 ? [25, .6, .87] : h < 70 ? [41, .68, .92] : h < 165 ? [168, .14, .86] : [l < .3 ? 222 : 202, .36, .88];
    const ns = Math.min(s, S), nl = l < .3 ? l + .08 : l > L ? l : l + (L - l) * .7, f = n => { const k = (n + H / 30) % 12; return nl - ns * Math.min(nl, 1 - nl) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    const out = "#" + [f(0), f(8), f(4)].map((q, i) => Math.round((v[i] + (q - v[i]) * CALM) * 255).toString(16).padStart(2, "0")).join("");
    calmed.set(c, out); return out;
  }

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
      if (fill) { ctx.fillStyle = calm(fill); ctx.fill(); }
      if (stroke) {
        ctx.lineJoin = ctx.lineCap = "round"; ctx.strokeStyle = calm(stroke); ctx.lineWidth = w; ctx.stroke(); if (o.fast) return;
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
        if (lv) { ctx.globalAlpha = lv === 2 ? .5 : .24; ctx.fillStyle = calm(c); ctx.fill(); ctx.globalAlpha = 1; }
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
    return { ctx, o, shape, line, ell, rect, bez, star, gingham, flecks, rough };
  }
  return { pen, calm, noise, hash, CREAM, RED, INK, TAU };
})();
