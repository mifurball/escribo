/* Draws the tree, the nest and the nuts that hold your writing, and opens the nest. */
{
  const { pen, BARK, CREAM, RED, INK, TAU } = Crayon;
  const root = document.documentElement;
  const dark = document.body.classList.contains("page");
  const color = dark ? INK : RED;

  // ----- drawings, chosen with data-draw="name" -----
  const draws = {
    // hand-lettered name. Used only while the site is called aMiu.
    name(p, w, h) {
      const s = h / 128, m = q => q.map(([x, y]) => [x * s + (w - 366 * s) / 2, y * s + 6 * s]), k = { w: 5.2 * s, amp: 1.1 * s };
      const L = (i, ...a) => p.line(m(p.bez(...a)), i, k);
      L(1, [62, 58], [42, 38, 12, 50, 12, 78], [12, 106, 48, 106, 60, 74]); L(2, [63, 50], [60, 76, 58, 102, 76, 101], [90, 100, 90, 84, 79, 86]);
      L(3, [108, 88], [96, 84, 92, 104, 106, 104], [124, 104, 122, 54, 128, 18], [136, 46, 146, 70, 155, 86], [166, 66, 176, 42, 186, 16], [190, 52, 188, 80, 197, 97], [206, 110, 222, 98, 211, 88]);
      L(4, [236, 58], [226, 52, 232, 42, 240, 49], [240, 74, 232, 100, 250, 101], [264, 101, 264, 86, 253, 87]);
      p.shape(m(p.star(241, 24, 11, .2)), 5, { fill: color, w: 1.5 * s, amp: .5 });
      L(6, [280, 60], [268, 60, 272, 42, 285, 51], [292, 66, 280, 101, 304, 101], [324, 100, 331, 72, 331, 50]); L(7, [331, 50], [330, 76, 328, 101, 345, 101], [360, 100, 358, 84, 347, 87]);
    },
    wave(p, w, h) { const n = Math.round(w / 9), q = []; for (let i = 0; i <= n * 4; i++) q.push([2 + (w - 4) * i / n / 4, h / 2 + Math.sin(i / 4 * TAU) * h * .26]); p.line(q, 3, { w: 2.2, amp: .5 }); },
    leaf(p, w, h) { p.birch(w * .2, h * .76, w * .72, -.65, +(w * 7).toFixed(), w % 2 ? "#e8a07f" : "#f4d28c"); },
    acorn(p, w, h) { p.acorn(w / 2, h * .5, w * .32, .3, 5); },
    // the tree that holds the open nest: two limbs that grow up both sides, roots, and a hollow with a sleeper
    tree(p, w, h, el) {
      const sw = el.parentElement.offsetWidth, m = w / 2, fh = el.parentElement.querySelector(".foot").offsetHeight, yb = h - fh, u = sw / 640, G = h - 50 * u; p.o.w = Math.max(1.8, 3.2 * u);
      const grow = q => p.bez(q[0], ...q.slice(1).map((b, i) => { const a = q[i], z = q[i + 2] || b, y = q[i - 1] || a; return [a[0] + (b[0] - y[0]) / 6, a[1] + (b[1] - y[1]) / 6, b[0] - (z[0] - a[0]) / 6, b[1] - (z[1] - a[1]) / 6, ...b]; }));
      const top = 150 * u, rise = Math.max(3, Math.round((yb - top) / (230 * u)));
      for (const s of [-1, 1]) {
        const X = x => m + s * x * u, side = [];
        for (let i = 1; i <= rise; i++) side.push([X(352 + (hash(i + s) - .5) * 26 - (i === rise ? 46 : 0)), yb - 150 * u - (yb - 150 * u - top) * i / rise]);
        const c = grow([[X(62), G], [X(56), h - fh * .5], [X(118), yb + 34 * u], [X(270), yb - 42 * u], [X(346), yb - 170 * u], ...side]), n = c.length - 1;
        // twigs first, so the limb covers where they start
        for (let i = 0; i < rise * 2; i++) {
          const [x, y] = c[Math.round(n * (.46 + .52 * i / (rise * 2 - 1)))], out = i % 3 === 2 ? -1 : 1, a = -Math.PI / 2 + s * out * (.7 + hash(i + .2) * .6), L = (70 + hash(i + s) * 60) * u, e = [x + Math.cos(a) * L, y + Math.sin(a) * L];
          p.line(p.bez([x, y], [x + (e[0] - x) * .25, y + (e[1] - y) * .5, x + (e[0] - x) * .7, y + (e[1] - y) * .7, ...e]), 600 + i * 7 + s, { w: 5 * u + 1 });
          for (const [k, t] of [[1.1, .45], [-1.1, .6], [.9, .8], [0, 1]]) p.birch(x + (e[0] - x) * t, y + (e[1] - y) * t, (44 + hash(i + k) * 22) * u, a + k, 700 + i * 31 + t * 20 + s * 9, AUTUMN[(i + Math.round(t * 10)) % 5]);
        }
        p.limb(c, t => (62 * (1 - t) ** 1.5 + 9) * u, 20 + s * 9, { bark: 1.35 });
        const [x, y] = c[n]; for (const k of [-.9, -.3, .35, .95]) p.birch(x, y, 62 * u, -Math.PI / 2 - s * .5 + k, 900 + k * 20 + s, AUTUMN[Math.round(k * 5 + 9) % 5]);
      }
      // roots
      for (const [x, d, i] of [[-40, -270, 0], [-46, -180, 1], [40, 280, 2], [46, 190, 3], [-26, -58, 4], [30, 70, 5]]) p.limb(p.bez([m + x * u, G - 84 * u], [m + (x + d * .12) * u, G - 20 * u, m + (x + d * .5) * u, G - 34 * u, m + (x + d) * u, G + 8 * u]), t => (36 * (1 - t) + 5) * u, 60 + i * 11, { ends: 2, bark: 1.2 });
      p.shape(p.rect(m - 62 * u, yb - 30 * u, 124 * u, fh * .84), 9, { fill: BARK, stroke: null });
      p.barkOn((a, b) => [m + b * 84 * u, h - fh * .4 + a * fh * .3], 230, 34, .3, null, .5);
      p.barkOn((a, b) => [m + b * 66 * u, yb - 10 * u + a * fh * .34], 270, 26, .45, null, .5);
      p.hollow(m, h - fh * .46, 74 * u, 58 * u, 140, () => p.sleeping(([x, y]) => [m + 6 * u + x * 68 * u, h - fh * .46 + 22 * u + y * 62 * u], 160));
      // the ground
      const tuft = (x, y, i) => { for (const d of [-1, 0, 1]) p.line([[x + d * 5 * u, y], [x + d * 13 * u, y - (d ? 17 : 26) * u]], i + d, { w: 2.6, amp: .8 }); };
      [-300, -205, -92, 8, 112, 214, 318].forEach((x, i) => tuft(m + x * u, G + (8 + i % 3 * 6) * u, 300 + i * 4));
      const cap = (x, y, r, i) => { p.shape([[x - r * .28, y], [x - r * .22, y - r], [x + r * .22, y - r], [x + r * .28, y]], i, { fill: CREAM, w: 3 }); p.shape(p.bez([x - r, y - r * .9], [x - r * .9, y - r * 2.1, x + r * .9, y - r * 2.1, x + r, y - r * .9], [x + r * .4, y - r * .7, x - r * .4, y - r * .7, x - r, y - r * .9]), i + 1, { fill: "#eda193", w: 3 }); for (const [a, b] of [[-.4, 1.25], [.15, 1.5], [.5, 1.15]]) p.shape(p.ell(x + a * r, y - b * r, r * .12), i + 2 + a, { fill: CREAM, stroke: null, amp: .3 }); };
      cap(m + 172 * u, G + 12 * u, 24 * u, 330); cap(m + 206 * u, G + 18 * u, 16 * u, 336);
      p.acorn(m - 150 * u, G + 2 * u, 15 * u, -.5, 340); p.acorn(m - 118 * u, G + 8 * u, 14 * u, 1.1, 346);
      for (let i = 0; i < 38; i++) { const x = (i / 37 - .5) * (i % 3 ? 330 : 700); p.dry(m + x * u, G + (4 + hash(i + .5) * 20) * u, (32 + hash(i) * 14) * u, (hash(i + .3) < .5 ? 0 : Math.PI) + (hash(i + .2) - .5) * 1.4, 360 + i * 4, DRY[i % 6]); }
    },
    // the open nest, seen from above: leaves and twigs outside, soft dry grass inside
    bowl(p, w, h) {
      const T = (w - 88) * .083, E = 44 + T * .3, x0 = E, y0 = E, x1 = w - E, y1 = h - E, r = Math.min(w * .3, h * .3), fine = Math.max(.55, Math.min(1, T / 50)); p.o.w = 3.2 * fine;
      const path = []; // walk round the rim
      const arc = (cx, cy, a) => { const n = Math.ceil(r * 1.57 / 6); for (let i = 0; i < n; i++) { const t = a + i / n * TAU / 4; path.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r, t]); } };
      const run = (ax, ay, bx, by, a) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 6); for (let i = 0; i < n; i++) path.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n, a]); };
      arc(x0 + r, y0 + r, -Math.PI); run(x0 + r, y0, x1 - r, y0, -Math.PI / 2); arc(x1 - r, y0 + r, -Math.PI / 2); run(x1, y0 + r, x1, y1 - r, 0); arc(x1 - r, y1 - r, 0); run(x1 - r, y1, x0 + r, y1, Math.PI / 2); arc(x0 + r, y1 - r, Math.PI / 2); run(x0, y1 - r, x0, y0 + r, Math.PI);
      const N = path.length, at = (i, d) => { const [x, y, a] = path[((i % N) + N) % N]; d += Math.sin(i / N * TAU * Math.round(N / 60)) * T * .1; return [x + Math.cos(a) * d, y + Math.sin(a) * d, a]; };
      p.shape(path.map((_, i) => at(i, T * .25)).filter((_, i) => i % 3 === 0), 1, { fill: "#cf8168", stroke: null });
      const twig = (i, d, spread, id) => { const [x, y, a] = at(i, d), t = a + Math.PI / 2 * (hash(id) < .5 ? 1 : -1) + (hash(id + .3) - .5) * spread, L = T * (.7 + hash(id + .6) * 1.1); p.line(p.bez([x, y], [x + Math.cos(t - .15) * L * .4, y + Math.sin(t - .15) * L * .4, x + Math.cos(t + .1) * L * .7, y + Math.sin(t + .1) * L * .7, x + Math.cos(t) * L, y + Math.sin(t) * L]), id, { w: (1.8 + hash(id + .8) * 1.8) * fine, amp: 1 }); };
      // sticks poking out, then leaves in rows from the outside in
      for (let i = 0; i < N; i += 7) twig(i, T * .15, 1.9, 5000 + i);
      const step = 6 * Math.max(1, 5.2 * T / 74) / 6;
      [[.12, 1], [-.12, .95], [-.34, .85]].forEach(([d, k], row) => { for (let f = 0; f < N; f += step * (.9 + row * .12)) { const i = Math.round(f), id = 6000 + row * 2000 + i, [x, y, a] = at(i, T * (d + (hash(id) - .5) * .16)), L = T * (.62 + hash(id + .2) * .4) * k, t = a + (hash(id + .5) - .5) * 2.3; hash(id + .7) < .09 ? p.birch(x, y, L, t, id, AUTUMN[id % 5], 0) : p.dry(x, y, L, t, id, DRY[Math.floor(hash(id + .9) * 6)]); } });
      for (let i = 0; i < N; i += 6) twig(i, -T * (.1 + hash(i) * .3), .9, 12000 + i);
      // lining
      const inner = path.map((_, i) => at(i, -T * (.55 + Crayon.noise(77, i * .09) * .07))).filter((_, i) => i % 3 === 0);
      p.shape(inner, 2, { fill: "#fbf3e4", w: 3 });
      p.ctx.save(); p.ctx.beginPath(); inner.forEach((q, i) => i ? p.ctx.lineTo(q[0], q[1]) : p.ctx.moveTo(q[0], q[1])); p.ctx.clip();
      p.ctx.strokeStyle = "#e3b48e"; p.ctx.globalAlpha = .13; for (let i = 1; i < 9; i++) { p.ctx.lineWidth = T * .24 * i; p.ctx.stroke(); } p.ctx.restore();
      for (let i = 0; i < N * 1.5; i++) { const id = 20000 + i, d = hash(id) ** 1.6, k = hash(id + .4) * N, [x, y, a] = at(Math.floor(k), -T * (.5 + d * .55)), t = a + Math.PI / 2 * (hash(id + .1) < .5 ? 1 : -1) + (hash(id + .3) - .5) * 1.1, L = T * (.4 + hash(id + .6) * .7); p.line(p.bez([x, y], [x + Math.cos(t - .3) * L * .4, y + Math.sin(t - .3) * L * .4, x + Math.cos(t + .3) * L * .7, y + Math.sin(t + .3) * L * .7, x + Math.cos(t) * L, y + Math.sin(t) * L]), id, { w: (1 + hash(id + .8) * 1.1) * fine, amp: .8, color: 0, stroke: hash(id + .2) < .6 ? "#c98a62" : p.o.color }); }
    },
    // whoever is home: one on the rim with an acorn, two young ones looking over the edge
    family(p, w, h) {
      const u = w / 640; p.o.w = Math.max(1.8, 3.4 * u);
      p.ctx.save(); p.ctx.beginPath(); p.ctx.rect(0, 0, w, 238 * u); p.ctx.clip();
      for (const [x, y, s, i] of [[236, 178, 112, 20], [164, 192, 104, 120]]) { p.squirrel(([a, b]) => [(x + a * s) * u, (y + b * s) * u], i); }
      p.sitting(([x, y]) => [(430 + x * 128) * u, (212 + y * 128) * u], 300); p.ctx.restore();
      for (let i = 0; i < 64; i++) p.dry((84 + (i * 37 % 64) * 7.2) * u, (232 + (i % 4) * 7 + Math.abs((i * 37 % 64) - 32) * .4) * u, 42 * u, -Math.PI / 2 + (hash(i) - .5) * 2.6, 500 + i * 4, DRY[Math.floor(hash(i + .5) * 6)]);
      for (const [x, y, i] of [[262, 214, 700], [212, 216, 710], [190, 220, 720], [140, 222, 730]]) p.paw(([a, b]) => [(x + a * 130) * u, (y + b * 130) * u], i);
    },
    // frame around a photo on a reading page
    frame(p, w, h) { p.shape(p.rect(7, 13, w - 14, h - 20), 1, { w: 7, amp: 2.6 }); p.gingham((u, v) => [w / 2 - 52 + u * 104, 3 + v * 26 + u * 4 - 2], 12, 3, 9); },
    sheet(p, w, h) { p.shape(p.rect(6, 6, w - 12, h - 12), 1, { fill: CREAM, w: 4, amp: 2.4 }); },
    curl(p, w, h) { const y = h / 2; p.line(p.bez([w * .06, y], [w * .02, y - 9, w * .12, y - 11, w * .12, y], [w * .12, y + 12, w * .32, y + 8, w * .44, y]), 1, { w: 2.6 }); p.line(p.bez([w * .94, y], [w * .98, y - 9, w * .88, y - 11, w * .88, y], [w * .88, y + 12, w * .68, y + 8, w * .56, y]), 2, { w: 2.6 }); p.acorn(w / 2, y - 1, 7, 0, 3); },
    // the leaf that covers a nut until you get near it
    cover(p, w, h, el) { const s = el.dataset.side === "r"; p.birch(w / 2, h * .97, h * .9, -Math.PI / 2, s ? 7 : 3, s ? "#f4d28c" : "#e8a07f"); },
    // what each piece of writing sits in: a walnut, an acorn or a slice of a log
    nut(p, w, h, el) {
      const k = +el.dataset.kind, ctx = p.ctx, z = w / 215; ctx.scale(z, z); h /= z; w = 215; const m = w / 2, c = h * .52;
      const cut = q => { ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); q.forEach((a, i) => i ? ctx.lineTo(...a) : ctx.moveTo(...a)); ctx.closePath(); ctx.fill(); ctx.restore(); p.shape(q, 9, { w: 3 }); };
      const blob = (rx, ry, b, id, n = 60) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, g = 1 + b * (Math.sin(a * 5 + id) * .5 + Math.sin(a * 9 + id * 2) * .5); return [m + Math.cos(a) * rx * g, c + Math.sin(a) * ry * g]; });
      if (k === 0) { // half a walnut
        const q = blob(w * .45, h * .43, .018, 1); q[45][1] -= h * .025; q[15][1] += h * .02;
        p.shape(q, 1, { fill: "#ecd0b4" });
        for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + hash(i) * .1, r0 = .375 + hash(i + .2) * .02, r1 = r0 + .025 + hash(i + .5) * .035, t = a + (hash(i + .7) - .5) * .22; p.line(p.bez([m + Math.cos(a) * w * r0, c + Math.sin(a) * h * r0 * .96], [m + Math.cos(t) * w * (r0 + .02), c + Math.sin(t) * h * (r0 + .01) * .96, m + Math.cos(t) * w * r1, c + Math.sin(t) * h * r1 * .96, m + Math.cos(t + .06) * w * r1, c + Math.sin(t + .06) * h * r1 * .96]), 20 + i, { w: 2.2, amp: .8 }); }
        const e = blob(w * .345, h * .325, .02, 3); for (const y of [15, 45]) e[y][1] += (y === 15 ? -1 : 1) * h * .03; cut(e);
      } else if (k === 1) { // acorn
        const body = f => p.bez([m - w * .37 * f, h * .34], [m - w * .4 * f, h * .66, m - w * .2 * f, h * (.62 + .24 * f), m, h * (.7 + .25 * f)], [m + w * .2 * f, h * (.62 + .24 * f), m + w * .4 * f, h * .66, m + w * .37 * f, h * .34]);
        p.birch(m + w * .06, h * .1, w * .34, -.25, 60, "#f4d28c"); p.shape(body(1), 1, { fill: "#f3e0c4" }); cut(body(.84));
        p.line(p.bez([m, h * .1], [m - 2, h * .06, m + 4, h * .03, m + 10, h * .005]), 4, { w: 7 });
        const cap = p.bez([m - w * .45, h * .33], [m - w * .46, h * .14, m - w * .2, h * .07, m, h * .07], [m + w * .2, h * .07, m + w * .46, h * .14, m + w * .45, h * .33], [m + w * .25, h * .41, m - w * .25, h * .41, m - w * .45, h * .33]);
        p.shape(cap, 2, { fill: "#e8b79c" }); ctx.save(); ctx.beginPath(); cap.forEach((a, i) => i ? ctx.lineTo(...a) : ctx.moveTo(...a)); ctx.clip();
        for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { const x = m + (i - 5.5 + (j % 2) * .5) * w * .082, y = h * (.115 + j * .056) - Math.abs(x - m) * -.06; p.line(p.bez([x - w * .036, y], [x - w * .03, y + h * .045, x + w * .03, y + h * .045, x + w * .036, y]), 70 + j * 12 + i, { w: 2, amp: .6 }); } ctx.restore(); p.shape(cap, 2, {});
      } else { // slice of a log
        p.birch(m + w * .2, h * .88, w * .26, .2, 60, "#e8a07f"); p.birch(m + w * .22, h * .87, w * .24, -.5, 66, "#f4d28c");
        p.shape(blob(w * .46, h * .44, .03, 4), 1, { fill: "#e8b79c" }); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + hash(i) * .1; p.line([[m + Math.cos(a) * w * .425, c + Math.sin(a) * h * .405], [m + Math.cos(a + .05) * w * .452, c + Math.sin(a + .05) * h * .43]], 20 + i, { w: 2.4, amp: .5 }); }
        p.shape(blob(w * .42, h * .4, .02, 4), 2, { fill: "#fbf0dd", w: 3 }); p.line(blob(w * .393, h * .374, .02, 5), 3, { w: 1.8 }); p.line(blob(w * .368, h * .35, .018, 6), 4, { w: 1.8 });
        cut(blob(w * .342, h * .325, .014, 6));
      }
    }
  };
  const { hash } = Crayon;
  const DRY = ["#ecd0b4", "#e8b79c", "#f3e4d0", "#e39a82", "#deb491", "#ecd0b4"], AUTUMN = ["#f4d28c", "#e8a07f", "#f7dfa8", "#f0b1a4", "#f4d28c"];

  const paint = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || (el._w === w && el._h === h)) return; el._w = w; el._h = h;
    const d = Math.min(2, devicePixelRatio || 1, 8000 / h); el.width = w * d; el.height = h * d;
    const ctx = el.getContext("2d"); ctx.setTransform(d, 0, 0, d, 0, 0);
    const p = pen(ctx, { color: el.dataset.ink === "red" ? RED : color, w: 3.4 }); p.ctx = ctx; draws[el.dataset.draw](p, w, h, el); p.flecks(w, h, d);
  };
  const ro = new ResizeObserver(es => es.forEach(e => paint(e.target)));
  document.querySelectorAll("canvas[data-draw]").forEach(c => ro.observe(c));

  // The cover leaves swing aside while a nut is near the middle of the screen
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("ajar", e.isIntersecting)), { rootMargin: "-22% 0px -26% 0px" });
  document.querySelectorAll(".piece").forEach(a => io.observe(a));

  // ----- opening and closing the nest (home page only) -----
  const hero = document.querySelector(".hero");
  if (hero) {
    const cv = hero.querySelector(".nest"), nest = window.nest = Nest(cv, cv.dataset.photo);
    const show = open => { root.classList.toggle("open", open); scrollTo(0, 0); if (!open) nest.reset(); };
    const isOpen = () => location.hash === "#open";
    let busy = false;
    const open = e => { e?.preventDefault(); if (busy) return; busy = true; hero.classList.add("leaving"); nest.open(() => { busy = false; hero.classList.remove("leaving"); location.hash = "open"; show(true); }); };
    cv.addEventListener("open", open);
    hero.querySelector(".cta").addEventListener("click", open);
    addEventListener("hashchange", () => show(isOpen()));
    show(isOpen());
  }
}
