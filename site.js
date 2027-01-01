/* Draws the rooms and the frames that hold your writing, and opens the house. */
const drawSite = () => {
  const { pen, hash, CREAM, RED, INK, TAU } = Crayon;
  const root = document.documentElement;
  const dark = document.body.classList.contains("page");
  const color = dark ? INK : RED;

  const heart = (p, x, y, r) => p.bez([x, y + r], [x - r * 2, y - r * .3, x - r * .9, y - r * 1.7, x, y - r * .5], [x + r * .9, y - r * 1.7, x + r * 2, y - r * .3, x, y + r]);
  // a chestnut, r = half its width
  const nut = (p, x, y, r, rot, id) => Things(p).nut(x, y, r, rot, id);

  // ----- drawings, chosen with data-draw="name" -----
  const draws = {
    wave(p, w, h) { const n = Math.round(w / 9), q = []; for (let i = 0; i <= n * 4; i++) q.push([2 + (w - 4) * i / n / 4, h / 2 + Math.sin(i / 4 * TAU) * h * .26]); p.line(q, 3, { w: 2.2, amp: .5 }); },
    snack(p, w, h, el) { const all = Object.keys(SNACKS); Things(p)[el.dataset.snack || all[el.dataset.n % all.length]](w / 2, h * .52, w * .4, 0, 5); },
    ticket(p, w, h) { p.o.w = 3; const r = 9, m = h / 2; p.shape(p.bez([6, 6], [w * .3, 4, w * .7, 7, w - 6, 5], [w - 5, m - r, w - 5, m - r, w - 5, m - r], [w - 5 - r * 1.3, m - r * .6, w - 5 - r * 1.3, m + r * .6, w - 5, m + r], [w - 5, h - 6, w - 5, h - 6, w - 6, h - 6], [w * .7, h - 4, w * .3, h - 7, 6, h - 5], [5, m + r, 5, m + r, 5, m + r], [5 + r * 1.3, m + r * .6, 5 + r * 1.3, m - r * .6, 5, m - r], [6, 6, 6, 6, 6, 6]), 1, { fill: "#fdf3dc" }); Things(p).nut(38, m, 13, -.2, 20); },
    pencil(p, w, h) { const q = (x, y) => [w * .5 + (x * .72 - y * .69) * w, h * .5 + (x * .69 + y * .72) * w], s = l => l.map(a => q(...a)); p.o.w = 2.1; p.shape(s([[-.4, -.1], [.24, -.1], [.24, .1], [-.4, .1]]), 1, { fill: "#f4d28c" }); p.line(s([[-.38, 0], [.22, 0]]), 2, { w: 1.6 }); p.shape(s([[-.52, -.09], [-.4, -.1], [-.4, .1], [-.52, .09]]), 3, { fill: "#e58a79" }); p.shape(s([[.24, -.1], [.46, 0], [.24, .1]]), 4, { fill: "#fdf3dc" }); p.shape(s([[.37, -.04], [.47, 0], [.37, .04]]), 5, { fill: color, w: 1.6 }); },
    crate(p, w, h) { Things(p).crate(w * .5, h * .5, w * .44, 0, 5); },
    sock(p, w, h) { Things(p).sock(w * .5, h * .5, w * .44, 0, 5); },
    tp(p, w, h) { Things(p).roll(w * .44, h * .52, w * .42, 0, 5); },
    ears(p, w, h) { p.ctx.save(); p.ctx.beginPath(); p.ctx.rect(0, 0, w, h * .8); p.ctx.clip(); p.o.w = 2.6; Squirrel(p).face(([x, y]) => [w / 2 + x * w * .8, h * .72 + y * w * .8], 5); p.ctx.restore(); },
    // sun and moon, the bowl of nuts, and the stars that come out at night
    sun(p, w, h) { const m = w / 2; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, r = i % 2 ? .47 : .43; p.line([[m + Math.cos(a) * w * .33, m + Math.sin(a) * w * .33], [m + Math.cos(a) * w * r, m + Math.sin(a) * w * r]], i, { w: 3 }); } p.shape(p.ell(m, m, w * .26), 20, { fill: "#f7d27a", w: 3 }); for (const s of [-1, 1]) { p.shape(p.ell(m + s * w * .09, m - w * .03, w * .02), 21 + s, { fill: color, w: 1 }); p.shape(p.ell(m + s * w * .15, m + w * .05, w * .035, w * .025), 25 + s, { fill: "#f2a093", stroke: null }); } p.line(p.bez([m - w * .06, m + w * .05], [m - w * .03, m + w * .1, m + w * .03, m + w * .1, m + w * .06, m + w * .05]), 30, { w: 2.2 }); },
    moon(p, w, h) { const m = w / 2; p.shape(p.bez([w * .6, h * .1], [w * .2, h * .06, w * .06, h * .5, w * .26, h * .76], [w * .44, h * .98, w * .8, h * .9, w * .88, h * .66], [w * .62, h * .74, w * .38, h * .5, w * .6, h * .1]), 1, { fill: "#f7e3a6", w: 3 }); p.line(p.bez([w * .24, h * .5], [w * .27, h * .54, w * .32, h * .54, w * .35, h * .5]), 3, { w: 2.2 }); p.shape(p.star(w * .8, h * .28, w * .09, .2), 5, { fill: "#f7e3a6", w: 2 }); },
    stars(p, w, h) { for (let i = 0; i < w * h / 9000; i++) { const x = hash(i) * w, y = hash(i + .5) * h, r = 2.5 + hash(i + .2) * 6; if (Math.abs(x - w / 2) < 270 && y < 140) continue; r > 6.5 ? p.shape(p.star(x, y, r, hash(i)), i, { fill: "#f7e3a6", w: 1.4, amp: .4 }) : p.shape(p.ell(x, y, r * .35), i, { fill: "#fbf3d2", stroke: null, amp: .2 }); } },
    treat(p, w, h, el) { const c = p.ctx, real = Food.has("corn"); p.shape(p.bez([w * .08, h * .54], [w * .12, h * .8, w * .26, h * .94, w * .5, h * .94], [w * .74, h * .94, w * .88, h * .8, w * .92, h * .54], [w * .7, h * .62, w * .3, h * .62, w * .08, h * .54]), 1, { fill: "#e9eef8", w: 3 }); for (let i = 0; i < 26; i++) { const a = hash(i), b = hash(i + .5); p.shape(p.ell(w * (.2 + a * .6), h * (.66 + b * .2), 1.4 + hash(i + .2) * 2), 50 + i, { fill: "#5f7ec9", stroke: null, amp: 0 }); } if (real) p.flecks(w, h, el.width / w); c.save(); c.globalCompositeOperation = "destination-over"; const T = Things(p); for (const [n, x, y, r, t] of [["corn", .28, .3, .2, -.5], ["watermelon", .7, .36, .2, .4], ["mango", .5, .26, .17, 0], ["nut", .36, .5, .13, .1], ["rambutan", .6, .5, .15, 0]].reverse()) T[n](w * x, h * y, w * r, t, 20 + x * 900); c.restore(); },
    // the roof, and the attic where every entry of the year becomes a nut in the jar
    roof(p, w, h, el) {
      const him = Squirrel(p), wide = w > 600, u = wide ? w / 1000 : w / 560, tall = (el.parentElement.querySelector(".count")?.offsetHeight || 30) + (wide ? 34 : 26), y0 = h - tall; p.o.w = Math.max(2, 4.2 * w / 1000);
      const R = (x, y, a, b, id, fill, k) => p.shape(p.rect(x * u, y0 - (y + b) * u, a * u, b * u), id, { fill, ...k }), X = x => x * u, Y = y => y0 - y * u, thin = { w: p.o.w * .6 }, end = w / u;
      // the way up: a little room at the top of the stairs, with its aerial
      p.line([[X(74), Y(160)], [X(74), Y(236)]], 1, thin); for (const [i, y] of [232, 216, 200].entries()) p.line([[X(74 - 26 + i * 5), Y(y)], [X(74 + 26 - i * 5), Y(y)]], 2 + i, thin);
      R(34, 0, 130, 158, 6, "#f3d6c0"); R(24, 156, 150, 16, 7, "#e9a08f"); R(74, 0, 58, 112, 8, "#a9c98f"); for (const x of [92, 112]) p.line([[X(x), Y(10)], [X(x), Y(100)]], 9 + x, { w: p.o.w * .4 }); p.shape(p.ell(X(122), Y(54), 4 * u), 12, { fill: "#f4d28c", w: p.o.w * .5 }); for (const [i, [x, y]] of [[44, 128], [142, 118], [46, 44], [140, 26]].entries()) p.line([[X(x), Y(y)], [X(x + 16), Y(y)]], 14 + i, { w: p.o.w * .4 });
      if (wide) {   // washing day, for the things he has not stolen yet
        p.line([[X(338), Y(0)], [X(338), Y(150)]], 20, { w: p.o.w * 1.2 }); const rope = t => [X(170 + 168 * t), Y(142 - Math.sin(t * Math.PI) * 16)]; p.line([0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map(rope), 21, thin);
        const hang = (t, q, id, fill) => { const [x, y] = rope(t); p.shape(q.map(([a, b]) => [x + a * u, y + b * u]), id, { fill, w: p.o.w * .7 }); };
        hang(.24, [[-20, 0], [20, 0], [21, 50], [-19, 52]], 24, "#c3b1e0"); hang(.52, [[-15, 0], [15, 0], [15, 26], [0, 32], [-15, 26]], 26, "#bfe0ea"); hang(.8, [[-12, 0], [6, 0], [7, 28], [20, 36], [16, 46], [-6, 42], [-12, 30]], 28, "#f4d28c");
      }
      // the water tank every rooftop has
      const t = end - (wide ? 214 : 150), k = wide ? 1 : .82; for (const x of [18, 128]) { p.line([[X(t + x * k), Y(0)], [X(t + (x + 12) * k), Y(48 * k)]], 30 + x, thin); p.line([[X(t + (x + 24) * k), Y(0)], [X(t + (x + 12) * k), Y(48 * k)]], 31 + x, thin); }
      R(t + 4 * k, 44 * k, 162 * k, 10 * k, 34, "#dba77f"); p.shape(p.bez([X(t + 14 * k), Y(54 * k)], [X(t - 4 * k), Y(74 * k), X(t - 4 * k), Y(120 * k), X(t + 14 * k), Y(138 * k)], [X(t + 60 * k), Y(142 * k), X(t + 110 * k), Y(142 * k), X(t + 156 * k), Y(138 * k)], [X(t + 174 * k), Y(120 * k), X(t + 174 * k), Y(74 * k), X(t + 156 * k), Y(54 * k)], [X(t + 110 * k), Y(51 * k), X(t + 60 * k), Y(51 * k), X(t + 14 * k), Y(54 * k)]), 35, { fill: "#dfe3ea" }); for (const x of [40, 84, 128]) p.line(p.bez([X(t + x * k), Y(54 * k)], [X(t + (x - 6) * k), Y(80 * k), X(t + (x - 6) * k), Y(112 * k), X(t + x * k), Y(139 * k)]), 36 + x, { w: p.o.w * .5, stroke: "#9aa3b5" }); R(t + 70 * k, 139 * k, 30 * k, 10 * k, 38, "#b9c0cd", thin);
      // pots along the edge
      for (const [i, [x, z, c]] of (wide ? [[262, 1, "#f4d28c"], [716, 1.1, "#e58a79"], [748, .8, "#c3b1e0"]] : [[end - 172, .8, "#f4d28c"]]).entries()) { for (const d of [-1, 0, 1]) p.shape(p.bez([X(x), Y(24 * z)], [X(x + d * 20 * z - 7), Y(40 * z), X(x + d * 24 * z), Y(56 * z), X(x + d * 22 * z), Y((62 - Math.abs(d) * 12) * z)], [X(x + d * 12 * z + 8), Y(50 * z), X(x + 6), Y(34 * z), X(x), Y(24 * z)]), 60 + i * 9 + d, { fill: "#a9c98f", w: p.o.w * .6 }); p.shape([[X(x - 15 * z), Y(26 * z)], [X(x + 15 * z), Y(26 * z)], [X(x + 11 * z), Y(0)], [X(x - 11 * z), Y(0)]], 66 + i * 9, { fill: c, w: p.o.w * .7 }); }
      // the wall round the roof
      p.shape(p.rect(8, y0 + 4, w - 16, tall - 14), 80, { fill: "#fbeec8" }); him.clip(p.rect(8, y0 + 4, w - 16, tall - 14), () => { for (let i = 0; i < w / 30; i++) { const x = hash(i) * w, y = y0 + 16 + hash(i + .5) * (tall - 34); if (Math.abs(x - w / 2) < (wide ? 190 : 110)) continue; p.line([[x, y], [x + 16, y + 1]], 82 + i, { w: p.o.w * .4, stroke: "#e2b48f" }); } });
      p.shape(p.rect(3, y0 - 6, w - 6, 14), 98, { fill: "#e9a08f" }); p.shape(p.rect(3, h - 14, w - 6, 10), 99, { fill: "#eab79b" });
    },
    // the lantern on the roof: it puts the whole house to bed
    lantern(p, w, h) { const m = w / 2; p.line(p.bez([m - w * .16, h * .2], [m - w * .14, h * .0, m + w * .14, h * .0, m + w * .16, h * .2]), 1, { w: 2 }); p.shape(p.rect(m - w * .22, h * .18, w * .44, h * .1), 2, { fill: "#e58a79", w: 2.2 }); p.shape(p.bez([m - w * .24, h * .28], [m - w * .42, h * .44, m - w * .42, h * .66, m - w * .24, h * .8], [m - w * .1, h * .82, m + w * .1, h * .82, m + w * .24, h * .8], [m + w * .42, h * .66, m + w * .42, h * .44, m + w * .24, h * .28], [m + w * .1, h * .27, m - w * .1, h * .27, m - w * .24, h * .28]), 3, { fill: "#f7d27a", w: 2.4 }); for (const s of [-1, 1]) p.line(p.bez([m + s * w * .1, h * .29], [m + s * w * .2, h * .44, m + s * w * .2, h * .64, m + s * w * .1, h * .8]), 4 + s, { w: 1.2 }); p.shape(p.rect(m - w * .22, h * .8, w * .44, h * .12), 8, { fill: "#e58a79", w: 2.2 }); },
    telescope(p, w, h) { const m = w * .5; for (const x of [.24, .5, .76]) p.line([[m, h * .5], [w * x, h * .97]], 1 + x * 9, { w: 2.4 }); const c = Math.cos(-.62), s = Math.sin(-.62), q = (x, y) => [m + (x * c - y * s) * w, h * .46 + (x * s + y * c) * w]; p.shape([q(-.34, -.05), q(-.1, -.065), q(-.1, .065), q(-.34, .05)], 11, { fill: "#f4d28c", w: 2.2 }); p.shape([q(-.12, -.09), q(.3, -.115), q(.3, .115), q(-.12, .09)], 12, { fill: "#8a9fdc", w: 2.4 }); p.shape([q(.28, -.145), q(.42, -.15), q(.42, .15), q(.28, .145)], 13, { fill: "#e58a79", w: 2.4 }); p.shape(p.ell(m, h * .5, w * .05), 14, { fill: CREAM, w: 2 }); },
    jar(p, w, h, el) {
      const n = +el.dataset.n, goal = Math.max(1, +el.dataset.goal), J = Math.min(h * .8, w * .5), x = w * .29, y0 = h - 8, top = y0 - J * 1.12; p.o.w = Math.max(2, w / 90);
      const glass = p.bez([x - J * .34, top], [x - J * .34, top + J * .1, x - J * .5, top + J * .1, x - J * .5, top + J * .3], [x - J * .5, y0 - J * .3, x - J * .5, y0 - J * .1, x - J * .46, y0 - 2], [x - J * .2, y0 + 3, x + J * .2, y0 + 3, x + J * .46, y0 - 2], [x + J * .5, y0 - J * .1, x + J * .5, y0 - J * .3, x + J * .5, top + J * .3], [x + J * .5, top + J * .1, x + J * .34, top + J * .1, x + J * .34, top]);
      p.shape(glass, 1, { fill: "#e6f2f4" });
      // the nuts lie in rows, sized so the jar is full on the day the goal is reached
      const r = Math.min(J * .13, Math.sqrt(J * J * .86 / (goal * 3.1))), cols = Math.floor(J * .94 / (r * 1.9)); p.o.fast = r < 9;
      Squirrel(p).clip(glass, () => { for (let i = 0; i < Math.min(n, goal * 1.1); i++) { const j = Math.floor(i / cols), k = i % cols; nut(p, x - (cols - 1) * r * .95 + k * r * 1.9 + (j % 2 ? r * .5 : -r * .4), y0 - r * 1.05 - j * r * 1.62 + (hash(i) - .5) * r * .4, r * .92, (hash(i + .5) - .5) * 2.4, 40 + i * 3, 1); } });
      p.o.fast = false; p.shape(glass, 1, {}); p.line([[x - J * .4, top + J * .34], [x - J * .4, top + J * .62]], 3, { w: p.o.w * 1.5, stroke: CREAM });
      p.gingham((a, b) => [x - J * .4 + a * J * .8 + (b - .5) * (a - .5) * J * .14, top - J * .13 + b * J * .2 + Math.sin(a * 9) * J * .012 * b], 9, 3, 7); p.shape(p.ell(x, top - J * .12, J * .38, J * .06), 8, { fill: "#eda193" });
      // while the sun is up he lies in it, on the warm edge of the roof; after dark he sits up and looks at the sky
      return (p, him, L) => { p.o.w = Math.max(2, w / 90); const m = ([a, b]) => [w * .6 + a * h * .4, y0 - (L.hop || 0) * h * .1 + b * h * .4], up = document.documentElement.classList.contains("night") || L.wide; up ? him.facing(m, 300, { look: L.night || L.wide ? L.look : [(L.look?.[0] || 0) * .6, -.9] }) : him.lying(([a, b]) => [w * .755 + a * h * .37, y0 - (L.hop || 0) * h * .1 + b * h * .37], 300, { shut: true }); };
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
        const g = h - f - 360 * k; p.o.w = Math.max(2, 5.4 * k); p.o.amp = 1.3; p.ctx.save(); p.ctx.beginPath(); p.ctx.rect(4, 0, w - 8, h - f); p.ctx.clip(); if (L.hide) { const T = Things(p), y = h - f; for (const [i, [a, b, r]] of (L.hide === "nut" || L.hide === "corn" ? [[.28, .11, .11], [.5, .12, .12], [.72, .11, .11], [.4, .29, .11], [.6, .29, .11]] : L.hide === "poop" ? [[.3, .04, .05], [.52, .05, .06], [.7, .04, .05]] : [[.5, .16, .17]]).entries()) T[L.hide](w * a, y - w * b, w * r, (i - 2) * .16, 40 + i * 60); }
        else him.scenes[el.dataset.scene](([x, y]) => [x * k, h - f - (360 - y) * k]);
        if (L.cover) p.gingham((a, b) => [w * a + (L.rustle || 0) * b * 9 * Math.sin(a * 3 + 1), g + b * 360 * k * L.cover + Math.sin(a * 12 + (L.rustle || 0) * 2) * (3 + Math.abs(L.rustle || 0) * 5) * b], 12, 9, 700); p.ctx.restore();
        if (L.night) { p.ctx.fillStyle = "rgba(52,50,120,.13)"; p.ctx.fillRect(3, 3, w - 6, h - 6); } p.o.amp = 1.5; p.shape(p.rect(2, 2, w - 4, h - 4), 1, {});
      };
    },
    letter(p, w, h) { p.o.w = 1.7; p.o.amp = .5; p.shape(p.rect(2, 3, w - 4, h - 6), 1, { fill: "#fbeec8" }); p.line([[3, 4], [w / 2, h * .58], [w - 3, 4]], 2); },
    // the about page: a cupboard that opens (el._open: 0 shut, 1 wide open), with your picture inside
    cupboard(p, w, h, el) {
      const u = w / 500, P = q => q.map(([x, y]) => [x * u, y * u]), W = 6.4 * u, sh = (q, i, fill = CREAM, k) => p.shape(P(q), i, { fill, w: W, amp: 1.9, ...k });
      for (const x of [112, 344]) sh(p.bez([x, 640], [x - 6, 668, x + 2, 684, x + 14, 686], [x + 22, 688, x + 34, 684, x + 44, 640]), 2 + x);
      sh([[84, 176], [416, 176], [420, 646], [80, 646]], 1); sh(p.bez([60, 176], [58, 150, 70, 146, 96, 146], [150, 148, 200, 132, 250, 134], [300, 132, 350, 148, 404, 146], [430, 146, 442, 150, 440, 176], [320, 182, 180, 170, 60, 176]), 4);
      sh([[104, 518], [396, 516], [394, 616], [106, 618]], 6); sh(p.ell(250, 568, 11), 8, "#f4d28c", { w: W * .8 }); p.line(P([[80, 646], [420, 646]]), 9, { w: W });
      p.line(P([[16, 690], [130, 687], [260, 691], [390, 687], [486, 690]]), 12, { w: W * .8 });
      const hole = P([[102, 190], [398, 190], [398, 492], [102, 492]]); p.ctx.save(); p.ctx.globalCompositeOperation = "destination-out"; p.ctx.beginPath(); hole.forEach((a, i) => i ? p.ctx.lineTo(...a) : p.ctx.moveTo(...a)); p.ctx.fill(); p.ctx.restore(); p.shape(hole, 14, { w: W, amp: 1.9 });
      return (p, him, L) => {
        // something of his, caught in the drawer: it stirs in the draught, and now and then something tugs at it from inside
        const V = L.sway || 0, U = 1 - (L.tug || 0) * .62; p.gingham((a, b) => [(306 + a * 62 + b * (5 + V * 7)) * u, (508 + b * 44 * U + Math.sin(a * 6 + V * 1.6) * 5 * b) * u], 5, 4, 30, { color: "#dc624d" });
        const beat = 1 + (L.beat || 0) * .16, a = (el._open ?? .3) * 2.06, c = Math.cos(a), f = Math.sin(a) * 24;
        for (const s of [-1, 1]) {
          const H = 250 + s * 148, at = (x, y) => { const k = f * x * (y * 2 - 1); return [H - s * 148 * c * x, 190 + 302 * y + k]; }, box = (x0, y0, x1, y1) => P([at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)]), k = { w: W * .62, amp: 1.2 };
          p.shape(box(0, 0, 1, 1), 60 + s, { fill: CREAM, w: W, amp: 1.7 }); if (Math.abs(c) < .12) continue;
          p.shape(box(.16, .07, .84, .46), 64 + s, k); p.shape(box(.16, .54, .84, .93), 68 + s, k);
          const [hx, hy] = at(.5, .27), r = 15; p.shape(P(heart(p, 0, 0, r * beat).map(([x, y]) => [hx + x * Math.abs(c), hy + y])), 72 + s, { fill: "#eda193", w: W * .5, amp: .8 });
          const [lx, ly] = at(.5, .74); for (let i = 0; i < 5; i++) { const t = i * 1.2566 - 1.5708 + s * (L.turn || 0); p.shape(P(p.ell(lx + Math.cos(t) * 12 * Math.abs(c), ly + Math.sin(t) * 12, 8 * Math.abs(c), 8)), 76 + s + i * 2, { fill: "#f4d9ec", w: W * .45, amp: .6 }); } p.shape(P(p.ell(lx, ly, 6 * Math.abs(c), 6)), 88 + s, { fill: "#f4d28c", w: W * .45, amp: .4 });
          const [kx, ky] = at(.92, .5); p.shape(P(p.ell(kx, ky, 7 * Math.max(.4, Math.abs(c)), 7)), 90 + s, { fill: "#f4d28c", w: W * .5, amp: .5 });
        }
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
    curl(p, w, h) { const y = h / 2; p.line(p.bez([w * .06, y], [w * .02, y - 9, w * .12, y - 11, w * .12, y], [w * .12, y + 12, w * .32, y + 8, w * .44, y]), 1, { w: 2.6 }); p.line(p.bez([w * .94, y], [w * .98, y - 9, w * .88, y - 11, w * .88, y], [w * .88, y + 12, w * .68, y + 8, w * .56, y]), 2, { w: 2.6 }); nut(p, w / 2, y - 1, 8, 0, 3); },
  };

  const play = Play({ nut, heart }); Sky(play);
  const paint = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || (el._w === w && el._h === h)) return; el._w = w; el._h = h;
    const d = Math.min(2, devicePixelRatio || 1, 8000 / h); el.width = w * d; el.height = h * d;
    const ctx = el.getContext("2d"); ctx.setTransform(d, 0, 0, d, 0, 0);
    const p = pen(ctx, { color: el.dataset.ink === "red" ? RED : color, w: 3.4 }); p.ctx = ctx; const live = draws[el.dataset.draw](p, w, h, el); if (!(el.dataset.draw === "snack" && Food.has(el.dataset.snack)) && !(el.dataset.draw === "treat" && Food.has("corn"))) p.flecks(w, h, d); if (!live) return;
    // the parts that never move are kept as a picture; he is drawn on top of it, again and again
    const still = document.createElement("canvas"); still.width = el.width; still.height = el.height; still.getContext("2d").drawImage(el, 0, 0);
    el._stage = (L = {}, boil = 0) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, el.width, el.height); ctx.drawImage(still, 0, 0); ctx.setTransform(d, 0, 0, d, 0, 0); const p = pen(ctx, { color, w: 3.4, boil }); p.ctx = ctx; live(p, Squirrel(p, L), L); p.flecks(w, h, d); };
    el._stage();
  };
  const ro = new ResizeObserver(es => es.forEach(e => paint(e.target)));
  document.querySelectorAll("canvas[data-draw]").forEach(c => ro.observe(c));
  Food.ready(() => document.querySelectorAll("canvas[data-draw]").forEach(c => { if (c._w) { c._w = 0; paint(c); } }));   // the photos of his food have arrived

  // how many visits so far, once there are more than a hundred (GoatCounter keeps the total up to four hours old)
  const vis = document.querySelector(".visits");
  if (vis) fetch(vis.dataset.from, { credentials: "omit" }).then(r => r.ok ? r.json() : 0).then(d => { const n = +String(d.count || "").replace(/\D/g, ""); if (n > +vis.dataset.after) { vis.querySelector("span").textContent = n.toLocaleString("en") + " visits"; vis.hidden = false; } }).catch(() => {});

  // the cupboard on the about page: it stands ajar, and a tap opens or shuts it. It is never quite still: the doors breathe, the hearts beat,
  // the flowers turn, and every now and then something in there gives them a nudge. aMiu wants this page calm, so all of it is slow and small
  const cup = document.querySelector(".cupboard"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  if (cup) {
    const c = cup.querySelector("canvas"), b = cup.querySelector("button"); let wide = false, base = .3, from = .3, to = .3, t0 = -1e9, knock = performance.now() + 4500, drawn = 0, seen = true; c._open = .3;
    const swing = x => { from = base; to = x; t0 = performance.now(); if (calm.matches) { base = c._open = to; c._stage?.(); } };
    const tick = now => {
      if (!c.isConnected) return; requestAnimationFrame(tick);
      if (calm.matches || !seen || document.hidden || !c._stage || now - drawn < 30) return; drawn = now;
      const t = Math.min(1, (now - t0) / 900); base = t === 1 ? to : from + (to - from) * (1 - Math.exp(-5.5 * t) * Math.cos(t * 8));
      if (wide && now > knock) knock = now + 4000;
      const k = (now - knock) / 1000, on = k > 0 && k < 2.6, nudge = on ? .085 * Math.exp(-2.6 * k) * Math.abs(Math.sin(k * 9)) : 0, tug = on ? Math.sin(Math.min(1, k / .35) * Math.PI / 2) * (k < 1.1 ? 1 : Math.exp(-4 * (k - 1.1)) * Math.cos((k - 1.1) * 9)) : 0; if (k >= 2.6) knock = now + 7000 + Math.random() * 6000;
      c._open = Math.max(.02, base + (wide ? .012 : .035) * Math.sin(now / 1500) + nudge); const q = now / 1000 % 2.4;
      c._stage({ sway: Math.sin(now / 1100) * .8 + Math.sin(now / 430) * .2, tug, beat: q < .22 ? Math.sin(q / .22 * Math.PI) : q > .3 && q < .56 ? .6 * Math.sin((q - .3) / .26 * Math.PI) : 0, turn: now / 5200 }, Math.floor(now / 480) % 3 * 101);
    }; requestAnimationFrame(tick);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(cup);
    b.addEventListener("click", () => { wide = !wide; b.setAttribute("aria-pressed", wide); b.setAttribute("aria-label", wide ? "Shut the cupboard doors" : "Open the cupboard doors"); swing(wide ? 1 : 0); if (wide) { const r = cup.getBoundingClientRect(); play.burst(r.left + r.width / 2, r.top + r.height * .45, "heart", 7); } });
    b.addEventListener("pointerenter", () => { if (!wide) swing(.42); }); b.addEventListener("pointerleave", () => { if (!wide) swing(.3); });
  }
  // the contact line: the address only appears when somebody asks for it, and goes away on the next click
  document.querySelectorAll(".contact").forEach(box => { const b = box.querySelector("button"), out = box.querySelector("span"); b.addEventListener("click", () => {
    if (out.firstChild) { out.textContent = ""; b.setAttribute("aria-expanded", "false"); return; }
    const to = atob([...b.dataset.to].reverse().join("")), a = document.createElement("a"); a.href = "mailto:" + to; a.textContent = to; out.append(a); b.setAttribute("aria-expanded", "true"); }); });
  // the title's letters bob like little boats, and hop when you touch them. Read aloud, it is still one title
  const name = document.querySelector(".me h1");
  if (name && !name.querySelector("b")) {
    const text = name.textContent.trim(); let i = 0; name.setAttribute("aria-label", text); name.textContent = "";
    text.split(/\s+/).forEach((word, n) => { if (n) name.append(" "); const q = document.createElement("span"); q.setAttribute("aria-hidden", "true"); for (const l of word) { const e = document.createElement("b"); e.textContent = l; e.style.setProperty("--i", i++); q.append(e); } name.append(q); });
    name.addEventListener("pointerover", e => { if (e.target.tagName === "B" && !calm.matches) e.target.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "0 -12px", rotate: "-9deg", offset: .35 }, { translate: "0 2px", rotate: "4deg", offset: .7 }, { translate: "0 0", rotate: "0deg" }], { duration: 620, easing: "ease-out" }); });
  }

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
    const cv = hero.querySelector(".house"), house = window.house = House(cv, cv.dataset.photo); play.house = house;
    const show = open => { root.classList.toggle("open", open); scrollTo(0, 0); if (!open) { house.reset(); rooms.classList.remove("flown"); } };
    // coming in: the house grows until you are through its front door, and the rooms were behind it all along
    const rooms = document.querySelector(".inside"), paper = new Image(); paper.src = new URL("art/paper.jpg", document.querySelector('link[href*="style.css"]').href);
    const fly = then => {
      const r = cv.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, k = Math.min(2.5, Math.sqrt(4e6 / (vw * vh))), way = house.door(Math.min(2.5, k * 1.2)).map(([x, y]) => [x + r.left, y + r.top]);
      const xs = way.map(q => q[0]), ys = way.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), x = (x0 + x1) / 2, y = (y0 + y1) / 2;
      const front = document.createElement("canvas"), dusk = document.createElement("div"), g = front.getContext("2d"), look = getComputedStyle(document.body); front.className = dusk.className = "flight"; front.width = vw * k; front.height = vh * k; g.scale(k, k);
      g.fillStyle = look.backgroundColor; g.fillRect(0, 0, vw, vh);
      if (paper.naturalWidth) { const t = g.createPattern(paper, "repeat"), z = 560 / paper.naturalWidth; t.setTransform(new DOMMatrix([z, 0, 0, z, 0, -scrollY])); if (look.backgroundBlendMode === "multiply") g.globalCompositeOperation = "multiply"; g.fillStyle = t; g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = "source-over"; }
      for (const c of [hero.querySelector(".stars"), cv]) { const b = c.getBoundingClientRect(); if (!b.width || !c.width) continue; g.globalAlpha = +getComputedStyle(c).opacity; g.drawImage(c, b.left, b.top, b.width, b.height); } g.globalAlpha = 1;
      g.globalCompositeOperation = "destination-out"; g.beginPath(); way.forEach(q => g.lineTo(...q)); g.fill();
      dusk.style.background = Crayon.calm("#7a4a43"); front.style.transformOrigin = `${x}px ${y}px`; document.body.append(dusk, front); rooms.classList.add("flown"); then();
      const far = 1.5 * Math.max(x / (x1 - x), (vw - x) / (x1 - x), y / (y1 - y), (vh - y) / (y1 - y)), T = 1700, near = .4, ease = u => u * u * (3 - 2 * u), steps = Array.from({ length: 25 }, (_, i) => i / 24), top = rooms.getBoundingClientRect().top;
      rooms.style.transformOrigin = `${x}px ${y - top}px`;
      const runs = [rooms.animate(steps.map(u => ({ transform: `scale(${near ** (1 - ease(u))})` })), { duration: T, fill: "backwards" }), front.animate(steps.map(u => ({ transform: `scale(${far ** ease(u)})`, opacity: u > .85 ? (1 - u) / .15 : 1 })), { duration: T, fill: "both" }), dusk.animate([{ opacity: 1 }, { opacity: 0, offset: .55 }, { opacity: 0 }], { duration: T, fill: "both" })];
      const land = () => { removeEventListener("pointerdown", land, true); removeEventListener("keydown", land, true); runs.forEach(a => a.cancel()); front.remove(); dusk.remove(); rooms.style.transformOrigin = ""; };
      addEventListener("pointerdown", land, true); addEventListener("keydown", land, true); runs[1].finished.then(land, () => {});   // a tap skips it
    };
    const isOpen = () => location.hash === "#open";
    let busy = false;
    const open = e => { e?.preventDefault(); if (busy) return; busy = true; const r = cv.getBoundingClientRect(); play.burst(r.left + r.width / 2, r.top + r.height * .6, "heart", 12); hero.classList.add("leaving"); house.open(() => { busy = false; const inside = () => { hero.classList.remove("leaving"); location.hash = "open"; show(true); }; calm.matches || !hero.isConnected ? inside() : fly(inside); }); };
    cv.addEventListener("open", open);
    hero.querySelector(".cta").addEventListener("click", open);
    const turned = () => hero.isConnected ? show(isOpen()) : removeEventListener("hashchange", turned); addEventListener("hashchange", turned);
    show(isOpen());
  }
};
drawSite();
