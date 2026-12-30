/* Draws the rooms and the frames that hold your writing, and opens the house. */
{
  const { pen, hash, CREAM, RED, INK, TAU } = Crayon;
  const root = document.documentElement;
  const dark = document.body.classList.contains("page");
  const color = dark ? INK : RED;

  const TILE = ["#e58a79", "#f0b1a4", "#e9a08f", "#dc7a6a"];
  const heart = (p, x, y, r) => p.bez([x, y + r], [x - r * 2, y - r * .3, x - r * .9, y - r * 1.7, x, y - r * .5], [x + r * .9, y - r * 1.7, x + r * 2, y - r * .3, x, y + r]);
  // an acorn, r = half its width
  const nut = (p, x, y, r, rot, id, z) => {
    const c = Math.cos(rot), s = Math.sin(rot), m = q => q.map(([a, b]) => [x + (a * c - b * s) * r, y + (a * s + b * c) * r]), k = { w: z || Math.max(1.6, r * .16), amp: Math.min(1, r * .06) };
    if (!z) p.line(m([[0, -.7], [.12, -1.25]]), id, { ...k, w: k.w * 1.5 });
    p.shape(m(p.bez([-.72, -.2], [-.76, .5, -.3, .9, 0, 1.15], [.3, .9, .76, .5, .72, -.2])), id + 1, { fill: "#e9b57f", ...k }); p.shape(m(p.bez([-.92, -.15], [-.95, -.7, -.4, -.86, 0, -.86], [.4, -.86, .95, -.7, .92, -.15], [.4, 0, -.4, 0, -.92, -.15])), id + 2, { fill: "#c07c57", ...k });
  };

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
    // little things that float about while the house turns
    yarn(p, w, h) { const r = w * .34, x = w * .44, y = h * .42; p.line(p.bez([x + r * .5, y + r * .8], [w * .9, h * .8, w * .5, h * .98, w * .96, h * .92]), 1, { w: 2.6 }); p.shape(p.ell(x, y, r), 2, { fill: "#c3b1e0", w: 3 }); for (const [a, k] of [[.5, .35], [.5, .7], [-.8, .5], [-.8, .15], [1.8, .6]]) p.line(p.ell(x, y, r * .96, r * k, .3, 2.8, a), 3 + a * 7 + k * 9, { w: 1.8, amp: .6 }); },
    key(p, w, h) { p.line([[w * .42, h * .5], [w * .94, h * .5]], 1, { w: 4 }); for (const x of [.76, .9]) p.line([[w * x, h * .5], [w * x, h * .7]], 2 + x, { w: 3.4 }); p.shape(p.bez([w * .24, h * .78], [-w * .1, h * .4, w * .1, h * .1, w * .24, h * .36], [w * .38, h * .1, w * .58, h * .4, w * .24, h * .78]), 4, { fill: "#f4d28c", w: 3 }); },
    mug(p, w, h) { p.line(p.ell(w * .7, h * .62, w * .17, h * .15, -1.6, 1.6), 1, { w: 4 }); p.shape(p.bez([w * .16, h * .4], [w * .18, h * .7, w * .2, h * .92, w * .3, h * .94], [w * .4, h * .96, w * .56, h * .96, w * .62, h * .92], [w * .7, h * .8, w * .7, h * .6, w * .72, h * .4]), 2, { fill: "#c9d66e", w: 3 }); for (const x of [.34, .52]) p.line(p.bez([w * x, h * .3], [w * (x - .08), h * .2, w * (x + .08), h * .14, w * x, h * .04]), 3 + x, { w: 2.2 }); },
    // sun and moon, the bowl of nuts, and the stars that come out at night
    sun(p, w, h) { const m = w / 2; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, r = i % 2 ? .47 : .43; p.line([[m + Math.cos(a) * w * .33, m + Math.sin(a) * w * .33], [m + Math.cos(a) * w * r, m + Math.sin(a) * w * r]], i, { w: 3 }); } p.shape(p.ell(m, m, w * .26), 20, { fill: "#f7d27a", w: 3 }); for (const s of [-1, 1]) { p.shape(p.ell(m + s * w * .09, m - w * .03, w * .02), 21 + s, { fill: color, w: 1 }); p.shape(p.ell(m + s * w * .15, m + w * .05, w * .035, w * .025), 25 + s, { fill: "#f2a093", stroke: null }); } p.line(p.bez([m - w * .06, m + w * .05], [m - w * .03, m + w * .1, m + w * .03, m + w * .1, m + w * .06, m + w * .05]), 30, { w: 2.2 }); },
    moon(p, w, h) { const m = w / 2; p.shape(p.bez([w * .6, h * .1], [w * .2, h * .06, w * .06, h * .5, w * .26, h * .76], [w * .44, h * .98, w * .8, h * .9, w * .88, h * .66], [w * .62, h * .74, w * .38, h * .5, w * .6, h * .1]), 1, { fill: "#f7e3a6", w: 3 }); p.line(p.bez([w * .24, h * .5], [w * .27, h * .54, w * .32, h * .54, w * .35, h * .5]), 3, { w: 2.2 }); p.shape(p.star(w * .8, h * .28, w * .09, .2), 5, { fill: "#f7e3a6", w: 2 }); },
    stars(p, w, h) { for (let i = 0; i < w * h / 9000; i++) { const x = hash(i) * w, y = hash(i + .5) * h, r = 2.5 + hash(i + .2) * 6; if (Math.abs(x - w / 2) < 270 && y < 140) continue; r > 6.5 ? p.shape(p.star(x, y, r, hash(i)), i, { fill: "#f7e3a6", w: 1.4, amp: .4 }) : p.shape(p.ell(x, y, r * .35), i, { fill: "#fbf3d2", stroke: null, amp: .2 }); } },
    treat(p, w, h) { for (const [x, y, r] of [[.3, .42, -.5], [.52, .34, .2], [.72, .43, .7], [.42, .5, .1], [.62, .52, -.3]]) nut(p, w * x, h * y, w * .13, r, 20 + x * 90); p.shape(p.bez([w * .08, h * .54], [w * .12, h * .8, w * .26, h * .94, w * .5, h * .94], [w * .74, h * .94, w * .88, h * .8, w * .92, h * .54], [w * .7, h * .62, w * .3, h * .62, w * .08, h * .54]), 1, { fill: "#e9eef8", w: 3 }); for (let i = 0; i < 26; i++) { const a = hash(i), b = hash(i + .5); p.shape(p.ell(w * (.2 + a * .6), h * (.66 + b * .2), 1.4 + hash(i + .2) * 2), 50 + i, { fill: "#5f7ec9", stroke: null, amp: 0 }); } },
    nut(p, w, h) { nut(p, w / 2, h * .5, w * .32, .3, 5); },
    // the roof, and the attic where every entry of the year becomes a nut in the jar
    roof(p, w, h, el) {
      const him = Squirrel(p), u = w / 1000, m = w / 2, T = 150 * u, D = Math.max(20, 58 * Math.sqrt(u)); p.o.w = Math.max(2, 4.2 * u);
      const L = s => p.bez([m, T], [m + s * w * .1, T + (h - T) * .42, m + s * w * .3, h * .8, m + s * (w / 2 - 6), h - 10]), side = d => L(d);
      const chim = [m + w * .2, T - 20 * u]; p.shape(p.rect(chim[0], chim[1], 74 * u, h * .5), 1, { fill: "#eab79b" }); for (let i = 0; i < 6; i++) p.line([[chim[0] + (12 + i % 2 * 26) * u, chim[1] + (34 + i * 22) * u], [chim[0] + (36 + i % 2 * 26) * u, chim[1] + (34 + i * 22) * u]], 2 + i, { w: p.o.w * .5 }); p.shape(p.rect(chim[0] - 9 * u, chim[1] - 16 * u, 92 * u, 26 * u), 9, { fill: CREAM });
      [[36, -44, 11], [58, -76, 15], [30, -114, 19]].forEach(([x, y, r], i) => p.shape(heart(p, chim[0] + x * u, chim[1] + y * u + 26 * u, r * u), 12 + i, { fill: CREAM, w: p.o.w * .7 }));
      const tri = [...side(-1).reverse(), ...side(1)]; p.shape(tri, 20, { fill: "#fbeec8" });
      him.clip(tri, () => { for (let y = T; y < h - (el.parentElement.querySelector("p")?.offsetHeight || 0) - 24; y += 34) for (let x = (y / 34 % 2) * 26; x < w; x += 52) p.shape(p.star(x, y, 4.5), 30 + x + y, { fill: "#f6d9d0", w: 1.2, amp: .3 }); });
      // tiles down both slopes, lowest first
      for (const s of [-1, 1]) { const q = L(s), n = q.length - 1, at = t => { const f = Math.min(n - .001, Math.max(0, t * n)), i = Math.floor(f), a = q[i], b = q[i + 1], k = f - i, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[1] - a[1]) / l * -s, (b[0] - a[0]) / l * s]; };
        const len = q.reduce((r, a, i) => i ? r + Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]) : 0, 0), N = Math.round(len / (D * .62));
        for (let i = N; i >= 0; i--) for (const row of [0, 1]) { const [x, y, nx, ny] = at(Math.min(1, (i + row * .5) / N)), a = Math.atan2(ny, nx) , r = D * .44, cx = x + nx * D * (.62 - row * .55), cy = y + ny * D * (.62 - row * .55); p.shape(p.ell(cx, cy, r * 1.02, r * .86, 0, TAU, a), 100 + i * 5 + row + s * 400, { fill: TILE[Math.floor(hash(i * 3 + row + s) * 4)], w: p.o.w * .8 }); }
        p.line(q.map(([x, y], i) => { const [, , nx, ny] = at(i / n); return [x - nx * D * .28, y - ny * D * .28]; }).filter((_, i) => i > 1), 90 + s, { w: p.o.w * 4.4 }); p.line(q.map(([x, y], i) => { const [, , nx, ny] = at(i / n); return [x - nx * D * .28, y - ny * D * .28]; }).filter((_, i) => i > 1), 90 + s, { w: p.o.w * 2.6, stroke: CREAM }); }
    },
    // him on the ridge of the roof
    ridge(p, w, h) { const u = w / 500; return (p, him) => { p.o.w = Math.max(2, 4.2 * u); him.lying(him.at(([x, y]) => [w / 2 - 6 * u + (x + .5) * 104 * u, h - 50 * u + y * 104 * u], 0, 0), 1600, { tail: [[-1.0, -.24], [-1.4, -.2, -1.6, .1, -1.75, .16], [-1.9, .2, -2.1, .0, -2.2, -.2]] }); }; },
    jar(p, w, h, el) {
      const n = +el.dataset.n, goal = Math.max(1, +el.dataset.goal), J = Math.min(h * .8, w * .5), x = w * .29, y0 = h - 8, top = y0 - J * 1.12; p.o.w = Math.max(2, w / 90);
      const glass = p.bez([x - J * .34, top], [x - J * .34, top + J * .1, x - J * .5, top + J * .1, x - J * .5, top + J * .3], [x - J * .5, y0 - J * .3, x - J * .5, y0 - J * .1, x - J * .46, y0 - 2], [x - J * .2, y0 + 3, x + J * .2, y0 + 3, x + J * .46, y0 - 2], [x + J * .5, y0 - J * .1, x + J * .5, y0 - J * .3, x + J * .5, top + J * .3], [x + J * .5, top + J * .1, x + J * .34, top + J * .1, x + J * .34, top]);
      p.shape(glass, 1, { fill: "#e6f2f4" });
      // the nuts lie in rows, sized so the jar is full on the day the goal is reached
      const r = Math.min(J * .13, Math.sqrt(J * J * .86 / (goal * 3.1))), cols = Math.floor(J * .94 / (r * 1.9)); p.o.fast = r < 9;
      Squirrel(p).clip(glass, () => { for (let i = 0; i < Math.min(n, goal * 1.1); i++) { const j = Math.floor(i / cols), k = i % cols; nut(p, x - (cols - 1) * r * .95 + k * r * 1.9 + (j % 2 ? r * .5 : -r * .4), y0 - r * 1.05 - j * r * 1.62 + (hash(i) - .5) * r * .4, r * .92, (hash(i + .5) - .5) * 2.4, 40 + i * 3, 1); } });
      p.o.fast = false; p.shape(glass, 1, {}); p.line([[x - J * .4, top + J * .34], [x - J * .4, top + J * .62]], 3, { w: p.o.w * 1.5, stroke: CREAM });
      p.gingham((a, b) => [x - J * .4 + a * J * .8 + (b - .5) * (a - .5) * J * .14, top - J * .13 + b * J * .2 + Math.sin(a * 9) * J * .012 * b], 9, 3, 7); p.shape(p.ell(x, top - J * .12, J * .38, J * .06), 8, { fill: "#eda193" });
      return (p, him, L) => { p.o.w = Math.max(2, w / 90); him.facing(([a, b]) => [w * .6 + a * h * .4, y0 - (L.hop || 0) * h * .1 + b * h * .4], 300); };
    },
    // one room of the house: wallpaper, floor and whatever he is up to in there
    room(p, w, h, el) {
      const i = +el.dataset.i, f = Math.max(12, w * .045), k = w / 500, wall = ["#f8ead8", "#dcecf0", "#f9e0d8", "#eef0d2", "#ece4f2", "#fbeec8"][i % 6]; p.o.w = Math.max(2, 5.4 * k);
      p.shape(p.rect(2, 2, w - 4, h - 4), 1, { fill: wall });
      p.ctx.globalAlpha = .42; const d = Math.max(34, w / 8.4), t = el.parentElement.querySelector(".piece h3"), t0 = t ? t.offsetTop + t.offsetParent.offsetTop - 12 : 0, t1 = t ? t.offsetParent.offsetTop + t.offsetParent.offsetHeight + 8 : 0;   // no pattern behind the words
      for (let b = 0, y = d * .5; y < h - f; y += d * .92, b++) if (y < t0 || y > t1) for (let x = (b % 2) * d / 2 + d * .3; x < w - 6; x += d) { const q = 900 + x + b * 9; i % 3 === 0 ? p.shape(heart(p, x, y, d * .1), q, { w: 1.6, amp: .3 }) : i % 3 === 1 ? p.shape(p.star(x, y, d * .11), q, { w: 1.4, amp: .3 }) : p.line([[x, y - d * .16], [x, y + d * .16]], q, { w: 1.8, amp: .6 }); }
      p.ctx.globalAlpha = 1;
      p.shape(p.rect(2, h - f, w - 4, f - 2), 5, { fill: "#dba77f" }); for (let x = w * .13; x < w; x += w * .19) p.line([[x + hash(x) * 14, h - f], [x + hash(x) * 14, h - 2]], 60 + x, { w: p.o.w * .5 });
      return (p, him, L) => {
        const g = h - f - 360 * k; p.o.w = Math.max(2, 5.4 * k); p.o.amp = 1.3; p.ctx.save(); p.ctx.beginPath(); p.ctx.rect(4, 0, w - 8, h - f); p.ctx.clip(); him.scenes[el.dataset.scene](([x, y]) => [x * k, h - f - (360 - y) * k]);
        if (L.cover) p.gingham((a, b) => [w * a, g + b * 360 * k * L.cover + Math.sin(a * 12) * 3 * b], 12, 9, 700); p.ctx.restore();
        if (L.night) { p.ctx.fillStyle = "rgba(52,50,120,.13)"; p.ctx.fillRect(3, 3, w - 6, h - 6); } p.o.amp = 1.5; p.shape(p.rect(2, 2, w - 4, h - 4), 1, {});
      };
    },
    // the ground floor step, the rug and the flowerpots
    step(p, w, h) {
      const u = Math.min(1, w / 760), m = w / 2; p.o.w = Math.max(2.2, 4 * u);
      p.shape(p.rect(4, 3, w - 8, h * .3), 1, { fill: "#eab79b" }); for (let x = 20, i = 0; x < w - 40; i++) { const l = 40 + hash(i) * 44; p.shape(p.ell(x + l / 2, h * .18, l / 2 - 4, h * .085), 3 + i, { fill: i % 3 ? "#f3d6c0" : "#e8a693", w: p.o.w * .6 }); x += l; }
      p.gingham((a, b) => [m + (a - .5) * (300 + b * 90) * u, h * .3 + b * h * .5], 16, 5, 60); for (let i = 0; i <= 26; i++) { const x = m + (i / 26 - .5) * 390 * u; p.line([[x, h * .8], [x + (hash(i) - .5) * 6, h * .9]], 80 + i, { w: p.o.w * .6 }); }
      for (const s of [-1, 1]) for (const [d, z, c] of [[300, 1, "#f4d28c"], [356, .74, "#c3b1e0"]]) { const x = m + s * d * u, y = h * .92, r = 24 * u * z + 4; if (x < 14 || x > w - 14) continue; p.line(p.bez([x, y - r * 1.5], [x - r * .3, y - r * 2, x + r * .2, y - r * 2.6, x, y - r * 3]), 120 + x, { w: p.o.w * .8 }); for (let a = 0; a < 6; a++) p.shape(p.ell(x + Math.cos(a * 1.05) * r * .5, y - r * 3.1 + Math.sin(a * 1.05) * r * .5, r * .33), 130 + a + x, { fill: c, w: p.o.w * .6 }); p.shape(p.ell(x, y - r * 3.1, r * .24), 140 + x, { fill: p.o.color, w: 1 }); p.shape([[x - r, y - r * 1.6], [x + r, y - r * 1.6], [x + r * .7, y], [x - r * .7, y]], 150 + x, { fill: "#e58a79" }); }
    },
    // what each piece of writing hangs in: a frame on a string, an embroidery hoop or a taped-up card
    hang(p, w, h, el) {
      const k = +el.dataset.kind, m = w / 2, cut = q => { p.ctx.save(); p.ctx.globalCompositeOperation = "destination-out"; p.ctx.beginPath(); q.forEach((a, i) => i ? p.ctx.lineTo(...a) : p.ctx.moveTo(...a)); p.ctx.closePath(); p.ctx.fill(); p.ctx.restore(); }, z = w / 200;
      if (k === 0) { p.line([[w * .16, h * .2], [m, h * .035], [w * .84, h * .2]], 1, { w: 2.4 }); p.shape(p.ell(m, h * .035, 4 * z), 2, { fill: "#f4d28c", w: 2 }); p.shape(p.rect(w * .04, h * .17, w * .92, h * .8), 3, { fill: "#dba77f" }); for (let i = 0; i < 22; i++) { const a = i / 22 * 4, s = Math.floor(a), t = a - s, [x, y] = [[t, .035], [.963, t], [1 - t, .965], [.037, 1 - t]][s]; p.shape(p.ell(w * (.04 + .92 * x), h * (.17 + .8 * y), 2.4 * z), 6 + i, { fill: "#f4d28c", w: 1.2, amp: .2 }); } const q = p.rect(w * .115, h * .237, w * .77, h * .666); cut(q); p.shape(q, 30, { w: 3 }); }
      else if (k === 1) { const c = h * .54, r = w * .46; p.shape(p.rect(m - 9 * z, h * .02, 18 * z, h * .075), 1, { fill: "#f4d28c", w: 2.6 }); p.shape(p.ell(m, c, r), 2, { fill: "#f0c98f" }); p.line(p.ell(m, c, r * .93), 3, { w: 1.8 }); const q = p.ell(m, c, r * .85); cut(q); p.shape(q, 5, { w: 2.8 }); }
      else { const q = p.rect(w * .12, h * .15, w * .76, h * .62), o = []; for (const [a, b] of [[[.05, .08], [.95, .08]], [[.95, .08], [.95, .96]], [[.95, .96], [.05, .96]], [[.05, .96], [.05, .08]]]) for (let i = 0; i < 8; i++) for (const t of [0, .5]) { const v = (i + t) / 8, out = t ? .016 : -.008; o.push([w * (a[0] + (b[0] - a[0]) * v + (b[1] - a[1]) * out * 1.1), h * (a[1] + (b[1] - a[1]) * v - (b[0] - a[0]) * out * 1.1)]); } p.shape(o, 1, { fill: CREAM, amp: .6 }); cut(q); p.shape(q, 3, { w: 3 }); p.shape(heart(p, m, h * .87, 8 * z), 4, { fill: "#eda193", w: 2 }); p.gingham((a, b) => [m + (a - .5) * 66 * z + b * 3, h * .035 + b * h * .09 - a * 5], 7, 2, 8); }
    },
    // frame around a photo on a reading page
    frame(p, w, h) { p.shape(p.rect(7, 13, w - 14, h - 20), 1, { w: 7, amp: 2.6 }); p.gingham((u, v) => [w / 2 - 52 + u * 104, 3 + v * 26 + u * 4 - 2], 12, 3, 9); },
    sheet(p, w, h) { p.shape(p.rect(6, 6, w - 12, h - 12), 1, { fill: CREAM, w: 4, amp: 2.4 }); },
    curl(p, w, h) { const y = h / 2; p.line(p.bez([w * .06, y], [w * .02, y - 9, w * .12, y - 11, w * .12, y], [w * .12, y + 12, w * .32, y + 8, w * .44, y]), 1, { w: 2.6 }); p.line(p.bez([w * .94, y], [w * .98, y - 9, w * .88, y - 11, w * .88, y], [w * .88, y + 12, w * .68, y + 8, w * .56, y]), 2, { w: 2.6 }); nut(p, w / 2, y - 1, 7, 0, 3); },
  };

  const play = Play({ nut, heart });
  const paint = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || (el._w === w && el._h === h)) return; el._w = w; el._h = h;
    const d = Math.min(2, devicePixelRatio || 1, 8000 / h); el.width = w * d; el.height = h * d;
    const ctx = el.getContext("2d"); ctx.setTransform(d, 0, 0, d, 0, 0);
    const p = pen(ctx, { color: el.dataset.ink === "red" ? RED : color, w: 3.4 }); p.ctx = ctx; const live = draws[el.dataset.draw](p, w, h, el); p.flecks(w, h, d); if (!live) return;
    // the parts that never move are kept as a picture; he is drawn on top of it, again and again
    const still = document.createElement("canvas"); still.width = el.width; still.height = el.height; still.getContext("2d").drawImage(el, 0, 0);
    el._stage = (L = {}, boil = 0) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, el.width, el.height); ctx.drawImage(still, 0, 0); ctx.setTransform(d, 0, 0, d, 0, 0); const p = pen(ctx, { color: RED, w: 3.4, boil }); p.ctx = ctx; live(p, Squirrel(p, L), L); p.flecks(w, h, d); };
    el._stage();
  };
  const ro = new ResizeObserver(es => es.forEach(e => paint(e.target)));
  document.querySelectorAll("canvas[data-draw]").forEach(c => ro.observe(c));

  // Finding one piece among many: type a few letters on the "all writings" page
  const find = document.querySelector(".find input");
  if (find) {
    const plain = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"), rows = [...document.querySelectorAll(".list li")].map(el => [el, plain(el.textContent)]);
    find.closest(".find").hidden = false;
    find.addEventListener("input", () => {
      const q = plain(find.value.trim()); let n = 0; rows.forEach(([el, t]) => { el.hidden = !t.includes(q); n += !el.hidden; });
      document.querySelectorAll(".month").forEach(m => m.hidden = !m.querySelector("li:not([hidden])")); document.querySelector(".none").hidden = !!n;
    });
  }

  document.querySelector(".jar")?.addEventListener("click", e => e.target.animate([{ rotate: "0deg" }, { rotate: "4deg" }, { rotate: "-4deg" }, { rotate: "2deg" }, { rotate: "0deg" }], 420));

  // ----- opening and closing the house (home page only) -----
  const hero = document.querySelector(".hero");
  if (hero) {
    const cv = hero.querySelector(".house"), house = window.house = House(cv, cv.dataset.photo);
    const show = open => { root.classList.toggle("open", open); scrollTo(0, 0); if (!open) house.reset(); };
    const isOpen = () => location.hash === "#open";
    let busy = false;
    const open = e => { e?.preventDefault(); if (busy) return; busy = true; const r = cv.getBoundingClientRect(); play.burst(r.left + r.width / 2, r.top + r.height * .6, "heart", 12); hero.classList.add("leaving"); house.open(() => { busy = false; hero.classList.remove("leaving"); location.hash = "open"; show(true); }); };
    cv.addEventListener("open", open);
    hero.querySelector(".cta").addEventListener("click", open);
    addEventListener("hashchange", () => show(isOpen()));
    show(isOpen());
  }
}
