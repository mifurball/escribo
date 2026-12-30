/* The crayon: every hand-drawn line on the site comes from here. */
const Crayon = (() => {
  const BARK = "#e9d0b8", CREAM = "#fbfaf6", RED = "#dc624d", INK = "#1d1b19";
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
        ctx.lineJoin = ctx.lineCap = "round"; ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); if (o.fast) return;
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
    // a birch-like leaf: pointed, with small teeth and veins
    function birch(x, y, L, rot, id, fill = "#f4d28c", detail = 1) {
      const c = Math.cos(rot), s = Math.sin(rot), m = ([a, b]) => [x + (a * c - b * s) * L, y + (a * s + b * c) * L];
      const half = [[0, 0], [.08, -.13], [.17, -.22], [.2, -.2], [.3, -.29], [.34, -.26], [.45, -.29], [.49, -.25], [.6, -.24], [.64, -.19], [.75, -.16], [.79, -.11], [.9, -.05], [1.04, 0]];
      shape([...half, ...half.slice(1, -1).map(([a, b]) => [a, -b]).reverse()].map(m), id, { fill, w: o.w * .7, amp: o.amp * .4 });
      line([[-.22, .03], [.3, 0], [.88, 0]].map(m), id + 1, { w: o.w * .5, amp: o.amp * .3 });
      if (detail) for (const a of [.2, .42, .62]) for (const k of [-1, 1]) line([[a, 0], [a + .14, k * (.2 - a * .12)]].map(m), id + 2 + a, { w: o.w * .32, amp: .2 });
    }
    // a dry, curled-up leaf, the kind a nest is made of
    function dry(x, y, L, rot, id, fill = "#ecd0b4") {
      const c = Math.cos(rot), s = Math.sin(rot), k = hash(id) < .5 ? 1 : -1, f = .75 + hash(id + .4) * .5, m = ([a, b]) => [x + (a * c - b * k * f * s) * L, y + (a * s + b * k * f * c) * L];
      shape(bez([0, 0], [.12, -.3, .42, -.36, .66, -.24], [.8, -.2, .92, -.1, 1.05, -.14], [.96, .04, .8, .14, .6, .17], [.36, .22, .12, .18, 0, 0]).map(m), id, { fill, w: o.w * .62, amp: o.amp * .4 });
      line(bez([.02, 0], [.24, -.1, .5, .04, .92, -.08]).map(m), id + 1, { w: o.w * .45, amp: .3 });
      if (hash(id + .8) < .55) line(bez([.2, -.18], [.4, -.24, .6, -.12, .78, -.16]).map(m), id + 2, { w: o.w * .35, amp: .3 });
    }
    // a limb of a tree along a path, with rough bark. hw(u) is half its width at u = 0..1
    function limb(c, hw, id, { fill = BARK, bark = 1, ends = 0 } = {}) {
      const n = c.length - 1, A = [], B = [];
      c.forEach((q, i) => { const a = c[Math.max(0, i - 2)], d = c[Math.min(n, i + 2)], l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1, w = hw(i / n) * (1 + noise(id + 3, i * .55) * .13), nx = -(d[1] - a[1]) / l, ny = (d[0] - a[0]) / l; A.push([q[0] + nx * w, q[1] + ny * w]); B.push([q[0] - nx * w, q[1] - ny * w]); });
      shape([...A, ...[...B].reverse()], id, { fill, stroke: null });
      line(A.slice(ends), id + 1); line(B.slice(ends), id + 2);
      const at = (u, v) => { const f = Math.max(0, Math.min(n - .001, u * n)), i = Math.floor(f), t = f - i, g = (P, k) => P[i][k] * (1 - t) + P[i + 1][k] * t; return [0, 1].map(k => g(A, k) * (1 + v) / 2 + g(B, k) * (1 - v) / 2); };
      barkOn(at, id + 5, Math.round(bark * n * .9), Math.min(.12, 7 / n));
      return at;
    }
    // rough bark: broken, wandering ridges. P(u, v) with u along the wood and v across it, -1..1
    function barkOn(P, id, n, span, skip, wig = 1) {
      for (let i = 0; i < n; i++) {
        const v = hash(id + i * 1.7) * 1.8 - .9, u = hash(id + i * 2.3 + .4) ** 1.35, L = span * (.4 + hash(id + i + .6) * 1.1), k = (hash(id + i + .2) - .5) * .22 * wig;
        if (u + L > 1) continue;
        const q = []; for (let j = 0; j <= 7; j++) { const t = j / 7, p = P(u + L * t, Math.max(-.95, Math.min(.95, v + k * Math.sin(t * 5 + i)))); if (!p || skip?.(p)) { q.length = 0; break; } q.push(p); }
        if (q.length < 3) continue;
        if (i % 4 === 0) { const r = []; for (let j = 7; j >= 0; j--) { const t = j / 7, p = P(u + L * t, Math.max(-.97, Math.min(.97, v + k * Math.sin(t * 5 + i) + .13 * wig * Math.sin(t * Math.PI)))); if (p) r.push(p); } shape([...q, ...r], id + i, { fill: "#d3a384", w: o.w * .5, amp: o.amp * .5 }); }
        else line(q, id + i, { w: o.w * (.42 + hash(id + i + .9) * .4), amp: o.amp * .6 });
      }
    }
    // a hole in a tree: wood grain swirling round a dark hollow. inside(x, y, r) draws who lives there
    function hollow(x, y, rx, ry, id, inside) {
      const ring = (g, k) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, w = 1 + g + noise(id + k, i % 48 * .22 + (i > 40 ? 0 : 0)) * (.03 + g * .16) * Math.sin(i / 48 * Math.PI) ** .3; return [x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w * (Math.sin(a) > 0 ? 1.04 : 1)]; });
      shape(ring(.5, 1), id, { fill: BARK, stroke: null });
      [[.52, 0, .55], [.4, 1, .6], [.29, 2, .7], [.18, 3, .6]].forEach(([g, k, w]) => { const q = ring(g, k); for (let j = 0; j < 3; j++) { const a = Math.floor(hash(id + k + j * .3) * 9) + j * 16; line(Array.from({ length: 13 }, (_, i) => q[(a + i) % 48]), id + 4 + k * 3 + j, { w: o.w * w }); } });
      shape(ring(.1, 4), id + 20, { fill: "#f3e4d0" }); const h = ring(0, 5); shape(h, id + 21, { fill: "#a8452f" });
      ctx.save(); ctx.beginPath(); h.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.clip(); inside?.(); ctx.restore();
      line(h, id + 22, { w: o.w * .8 });
    }
    // fast asleep, curled up with the tail over its toes. About 2 wide, 1.3 tall
    function sleeping(m, id, breath = 0) {
      const d = (q, i, k) => shape(q.map(m), id + i, { w: o.w * .85, amp: o.amp * .5, ...k }), coat = "#eda193", b = 1 + breath * .03;
      d(bez([-.75, .4], [-.8, -.2, -.3, -.62 * b, .15, -.62 * b], [.7, -.62 * b, 1, -.2, .98, .15], [.95, .5, .5, .58, 0, .58], [-.4, .58, -.7, .55, -.75, .4]), 0, { fill: coat });
      line(bez([.1, .3], [.1, -.1, .5, -.22, .72, .02]).map(m), id + 1, { w: o.w * .6 });
      fur(m, id + 60, [[.1, -.5, .2, -.44], [.35, -.46, .45, -.38], [.58, -.34, .66, -.25], [-.1, -.42, .02, -.38], [.25, -.3, .35, -.26], [.75, -.12, .8, 0]]);
      // head, resting
      fur(m, id + 80, [[-.05, -.63, -.02, -.8], [-.03, -.62, .03, -.76], [-.08, -.63, -.08, -.77]], .6);
      d(bez([-.3, -.42], [-.24, -.6, -.12, -.68, -.02, -.66], [-.0, -.5, -.05, -.36, -.14, -.26]), 3, { fill: coat }); d(bez([-.24, -.42], [-.2, -.52, -.13, -.58, -.07, -.58], [-.07, -.48, -.1, -.4, -.16, -.33]), 4, { fill: "#f6d9d0", stroke: null });
      d(bez([-.02, -.02], [-.1, -.36, -.4, -.46, -.62, -.32], [-.82, -.2, -.96, .02, -.98, .16], [-.98, .28, -.84, .32, -.7, .32], [-.4, .36, -.04, .3, -.02, -.02]), 5, { fill: coat });
      d(bez([-.95, .2], [-.84, .06, -.66, .1, -.5, .2], [-.4, .3, -.6, .32, -.72, .31], [-.86, .31, -.95, .28, -.95, .2]), 6, { fill: CREAM, stroke: null });
      line(bez([-.7, -.06], [-.64, .03, -.54, .03, -.46, -.05]).map(m), id + 7, { w: o.w * .9, amp: .3 });
      d(ell(-.965, .15, .04, .035), 8, { fill: "#b9402f", stroke: null, amp: .2 });
      line(bez([-.93, .22], [-.86, .25, -.8, .22, -.76, .2]).map(m), id + 9, { w: o.w * .45, amp: .2 });
      for (const [i, y] of [.1, .22, .34].entries()) line([[-.8, .18], [-1.0, y + .04], [-1.16, y + .1]].map(m), id + 10 + i, { w: o.w * .3, amp: .3 });
      // tail wrapped round the front
      const edge = bez([.96, .02], [1.12, .42, .7, .76, .15, .72], [-.25, .7, -.5, .74, -.68, .56], [-.76, .42, -.5, .3, -.25, .36], [.15, .44, .55, .4, .7, .14], [.76, 0, .9, -.08, .96, .02]);
      const rag = edge.map((p, i) => i % 2 || i > edge.length - 10 ? p : [p[0] + (p[0] - .1) * .045, p[1] + (p[1] - .35) * .12]);
      d(rag, 14, { fill: "#f0b1a4" });
      line(bez([.86, .2], [.7, .6, .1, .56, -.5, .5]).map(m), id + 15, { w: o.w * .5 }); line(bez([.6, .42], [.3, .56, 0, .62, -.3, .6]).map(m), id + 16, { w: o.w * .45 });
    }
    // short fur strokes: pairs of points
    const fur = (m, id, list, w = .45) => list.forEach(([a, b, c, d], i) => line([[a, b], [(a + c) / 2 + .012, (b + d) / 2], [c, d]].map(m), id + i, { w: o.w * w, amp: o.amp * .3 }));
    // looking straight out: wide-set dark eyes, small tufted ears, narrow muzzle
    function squirrel(m, id, blink) {
      const d = (q, i, k) => shape(q.map(m), id + i, { w: o.w * .8, amp: o.amp * .45, ...k }), coat = "#eda193", two = [1, -1], f = (q, s) => q.map(([x, y]) => [x * s, y]);
      const chest = bez([0, .2], [.3, .22, .44, .5, .5, .95]); d([...chest, ...mirror(chest)], 0, { fill: coat });
      const bib = bez([0, .28], [.2, .34, .24, .6, .26, .95]); d([...bib, ...mirror(bib)], 1, { fill: CREAM, stroke: null });
      for (const s of two) {
        d(f(bez([.13, -.32], [.13, -.46, .18, -.58, .25, -.64], [.33, -.56, .37, -.42, .35, -.24]), s), 3 + s, { fill: coat });
        d(f(bez([.19, -.32], [.19, -.43, .22, -.5, .255, -.54], [.3, -.47, .32, -.38, .3, -.27]), s), 6 + s, { fill: "#f6d9d0", stroke: null });
        fur(m, id + 60 + s * 5, [[.22 * s, -.6, .235 * s, -.74], [.25 * s, -.62, .275 * s, -.77], [.28 * s, -.59, .32 * s, -.71]], .6);
      }
      const h = bez([0, -.39], [.2, -.4, .34, -.3, .385, -.1], [.42, .06, .33, .16, .22, .24], [.17, .32, .1, .37, 0, .375]); d([...h, ...mirror(h)], 9, { fill: coat });
      const z = bez([0, .06], [.08, .06, .1, .14, .19, .17], [.2, .24, .12, .35, 0, .355]); d([...z, ...mirror(z)], 10, { fill: CREAM, stroke: null });
      fur(m, id + 70, [[-.05, -.33, -.045, -.24], [.04, -.34, .045, -.23], [0, -.26, 0, -.16], [-.12, -.3, -.11, -.22], [.12, -.29, .11, -.21], [-.33, .06, -.27, .12], [.33, .06, .27, .12]]);
      for (const s of two) {
        const tilt = ([x, y]) => [s * (.225 + x * .95 - y * .3), -.045 + y + x * .28];
        d(ell(0, 0, .09, .086).map(tilt), 12 + s, { fill: CREAM, stroke: null, amp: .2 });
        if (blink) line(bez([-.08, 0], [-.04, .05, .04, .05, .08, 0]).map(tilt).map(m), id + 15 + s, { w: o.w * .8, amp: .3 });
        else { d(ell(0, 0, .07, .07).map(tilt), 15 + s, { fill: "#5e180e", stroke: null, amp: .15 }); const [ex, ey] = tilt([0, 0]); d(ell(ex + .022, ey - .03, .02), 18 + s, { fill: CREAM, stroke: null, amp: 0 }); }
        for (const [y, Y] of [[.17, .08], [.2, .19], [.23, .3]]) line(bez([s * .11, y], [s * .24, y - .03, s * .38, (y + Y) / 2 - .02, s * .5, Y]).map(m), id + 21 + s + y * 20, { w: o.w * .32, amp: .3 });
      }
      d(bez([-.05, .13], [-.03, .1, .03, .1, .05, .13], [.04, .175, .01, .19, 0, .19], [-.01, .19, -.04, .175, -.05, .13]), 29, { fill: "#b9402f", w: o.w * .4, amp: .15 });
      line([[0, .19], [0, .235]].map(m), id + 30, { w: o.w * .5, amp: .2 });
      line(bez([-.085, .25], [-.05, .275, -.02, .265, 0, .235], [.02, .265, .05, .275, .085, .25]).map(m), id + 31, { w: o.w * .5, amp: .2 });
    }
    // a little hand with long fingers, resting on an edge
    function paw(m, id) {
      shape(bez([-.09, .02], [-.12, -.12, .12, -.12, .09, .02]).map(m), id, { fill: "#eda193", w: o.w * .7, amp: .5 });
      for (const [i, x] of [-.075, -.025, .025, .075].entries()) shape(ell(x * 1.15, .045 - Math.abs(x) * .3, .026, .062).map(m), id + 1 + i, { fill: "#f0b1a4", w: o.w * .55, amp: .3 });
    }
    // the whole animal from the side, sitting up with an acorn. Feet on y = 0, about 1.4 tall
    function sitting(m, id, sway = 0) {
      const d = (q, i, k) => shape(q.map(m), id + i, { w: o.w * .85, amp: o.amp * .5, ...k }), coat = "#eda193";
      const tm = ([x, y]) => m([x + sway * y * y, y]);
      // tail: brush of fur up the back, tip flicked outward, with a ragged edge
      const edge = [...bez([-.16, .0], [-.5, .06, -.84, -.02, -.82, -.42], [-.8, -.68, -.8, -.8, -.92, -.94], [-1.0, -1.04, -1.12, -1.1, -1.16, -1.22], [-1.06, -1.5, -.6, -1.56, -.44, -1.2], [-.32, -.92, -.42, -.66, -.36, -.42], [-.33, -.3, -.26, -.22, -.18, -.18])];
      const rag = edge.map((p, i) => { if (i < 4 || i > edge.length - 8) return p; const a = edge[i - 1], b = edge[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = i % 2 ? .03 : -.008; return [p[0] + (b[1] - a[1]) / l * -k, p[1] + (b[0] - a[0]) / l * k]; });
      shape(rag.map(tm), id, { fill: "#f0b1a4", w: o.w * .8, amp: o.amp * .4 });
      [[[-.3, -.06], [-.62, -.08, -.66, -.3, -.64, -.55], [-.62, -.85, -.72, -.95, -.86, -1.12]], [[-.3, -.2], [-.52, -.26, -.54, -.5, -.52, -.7], [-.5, -.96, -.6, -1.12, -.78, -1.24]], [[-.42, -.6], [-.4, -.84, -.42, -1.06, -.58, -1.26]], [[-.72, -.3], [-.74, -.5, -.72, -.66, -.76, -.78]], [[-.88, -1.28], [-.96, -1.3, -1.02, -1.28, -1.07, -1.22]]]
        .forEach((c, i) => line(bez(...c).map(tm), id + 1 + i, { w: o.w * .5 }));
      // far ear, body, pale front
      d(bez([.13, -1.13], [.14, -1.24, .17, -1.3, .2, -1.33], [.25, -1.25, .24, -1.16, .22, -1.1]), 8, { fill: "#e58a79" });
      d(bez([-.02, -.9], [-.2, -.8, -.38, -.6, -.38, -.3], [-.38, -.08, -.26, 0, -.1, 0], [.05, .0, .16, .0, .22, -.02], [.3, -.2, .32, -.42, .24, -.62], [.22, -.7, .2, -.74, .2, -.8]), 9, { fill: coat });
      d(bez([.16, -.74], [.22, -.66, .3, -.4, .24, -.12], [.16, -.1, .12, -.2, .12, -.34], [.12, -.5, .08, -.62, .16, -.74]), 10, { fill: CREAM, stroke: null });
      // hind leg and long foot
      d(bez([-.04, -.02], [.1, -.05, .3, -.08, .4, -.035], [.43, .0, .4, .02, .34, .02], [.2, .025, .05, .03, -.04, -.02]), 11, { fill: "#f0b1a4" });
      line(bez([-.2, -.4], [-.02, -.5, .16, -.38, .16, -.2], [.16, -.1, .1, -.04, .02, -.03]).map(m), id + 12, { w: o.w * .7 });
      line([[.34, -.03], [.4, -.01]].map(m), id + 13, { w: o.w * .45, amp: .3 });
      // head
      d(bez([-.04, -.9], [-.08, -1.06, .02, -1.17, .14, -1.17], [.26, -1.17, .31, -1.08, .38, -1.02], [.44, -.98, .475, -.94, .465, -.905], [.45, -.86, .38, -.84, .3, -.81], [.2, -.76, .06, -.74, -.04, -.9]), 14, { fill: coat });
      d(bez([.44, -.885], [.36, -.92, .28, -.92, .2, -.87], [.16, -.83, .18, -.79, .22, -.79], [.32, -.81, .4, -.84, .44, -.885]), 15, { fill: CREAM, stroke: null });
      // near ear with its tuft
      d(bez([-.03, -1.07], [-.05, -1.2, -.02, -1.3, .03, -1.35], [.1, -1.28, .12, -1.18, .1, -1.09]), 16, { fill: coat }); d(bez([.01, -1.12], [0, -1.2, .01, -1.25, .035, -1.28], [.07, -1.22, .08, -1.17, .07, -1.12]), 17, { fill: "#f6d9d0", stroke: null });
      fur(m, id + 60, [[.01, -1.32, -.01, -1.45], [.03, -1.34, .03, -1.47], [.05, -1.32, .075, -1.42], [.19, -1.32, .2, -1.41]], .55);
      // eye, nose, mouth, whiskers
      d(ell(.215, -1.005, .066, .06), 18, { fill: CREAM, stroke: null, amp: .2 }); d(ell(.218, -1.003, .046, .044), 19, { fill: "#5e180e", stroke: null, amp: .1 }); d(ell(.232, -1.02, .013), 20, { fill: CREAM, stroke: null, amp: 0 });
      d(ell(.455, -.925, .024, .022), 21, { fill: "#b9402f", stroke: null, amp: .1 }); line(bez([.44, -.89], [.41, -.87, .38, -.88, .35, -.89]).map(m), id + 22, { w: o.w * .45, amp: .2 });
      for (const [i, y] of [-.96, -.88, -.8].entries()) line(bez([.37, -.905], [.44, -.93, .52, (y - .9) / 2 - .02, .6, y]).map(m), id + 23 + i, { w: o.w * .3, amp: .3 });
      fur(m, id + 70, [[-.2, -.66, -.26, -.56], [-.1, -.7, -.15, -.6], [-.24, -.48, -.29, -.38], [-.12, -.5, -.16, -.42], [.02, -.86, -.04, -.78], [-.28, -.24, -.3, -.14], [0, -.3, -.02, -.22], [.08, -.24, .07, -.16]]);
      // the acorn, held in both hands
      const [ax, ay] = m([.41, -.66]), [bx, by] = m([.41, -.56]), r = Math.hypot(bx - ax, by - ay); acorn(ax, ay, r, 0, id + 30);
      d(bez([.02, -.62], [.1, -.7, .2, -.68, .3, -.64], [.37, -.65, .4, -.62, .38, -.585], [.3, -.55, .18, -.54, .1, -.5], [.02, -.48, -.02, -.54, .02, -.62]), 40, { fill: coat });
      for (const [i, y] of [-.645, -.612, -.58].entries()) line([[.33, y + .005], [.4, y - .012]].map(m), id + 41 + i, { w: o.w * .5, amp: .2 });
    }
    return { o, shape, line, ell, rect, bez, star, gingham, flecks, rough, leaf, birch, dry, limb, barkOn, hollow, acorn, squirrel, sitting, sleeping, paw };
  }
  return { pen, noise, hash, BARK, CREAM, RED, INK, TAU };
})();
