/* The turning apartment building on the home page. Drag it to spin it, press it to open it. */
function House(canvas, photo) {
  const { pen, CREAM, TAU } = Crayon, ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let rot = -.55, vel = 0, W = 0, HH = 0, dpr = 1, boil = 0, drag = null, opening = 0, from = 0, to = 0, done, last = 0, bobT = 0, img = null, ajar = 0, doorway = null;
  const im = new Image(); im.onload = () => { img = im; draw(); }; if (photo) im.src = photo;

  const PITCH = .2, sp = Math.sin(PITCH), cp = Math.cos(PITCH), { hash } = Crayon;
  const H = 2.86, F = 1.42, RIM = .16, WALL = "#f8f3e7", LILAC = "#c3b1e0", LIME = "#c9d66e", WOOD = "#dba77f";
  const wx = v => .98 + .03 * v, dz = v => .78 + .03 * v;   // the walls lean out, a little; F is where the ground floor ends
  let S = 100, cx = 0, cy = 0;
  const spot = (x, y, z) => { const c = Math.cos(rot), s = Math.sin(rot); return [cx + S * (x * c + z * s), cy - S * y * cp + S * (z * c - x * s) * sp]; };
  const poly = (f, a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
  // each side of the house as F(u, v): u left to right as you look at it, v upwards
  const walls = [
    { k: "front", f: (u, v) => spot((u - .5) * 2 * wx(v), v * H, dz(v)), half: wx },
    { k: "right", f: (u, v) => spot(wx(v), v * H, (.5 - u) * 2 * dz(v)), half: dz, x: 1 },
    { k: "back", f: (u, v) => spot((.5 - u) * 2 * wx(v), v * H, -dz(v)), half: wx },
    { k: "left", f: (u, v) => spot(-wx(v), v * H, (u - .5) * 2 * dz(v)), half: dz, x: -1 }
  ];
  const faces = f => { const a = f(0, 0), b = f(1, 0), c = f(0, 1); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < -S * S * .02; };

  let full = 0, chew = 0, want = 0;
  let look = [0, 0], eye = null;   // they watch your pointer
  addEventListener("pointermove", e => { eye = [e.clientX, e.clientY, performance.now()]; }, { passive: true });
  const gaze = () => { let g = [Math.sin(bobT / 1700), Math.sin(bobT / 2600) * .4]; if (eye && performance.now() - eye[2] < 4000) { const r = canvas.getBoundingClientRect(); g = [(eye[0] - r.left - r.width / 2) / 220, (eye[1] - r.top - r.height * .6) / 200]; const l = Math.hypot(...g); if (l > 1) g = g.map(v => v / l); } look = look.map((v, i) => v + (g[i] - v) * .25); };

  // what you see through the balcony doors is aMiu's own home, from the photos: the dark frames, the grey-purple curtains, the red-brown carved wood, the yellow kitchen wall
  // downstairs are balconies with dark railings, upstairs deep white window ledges
  const HOME = { front: [["kitchen", "laundry"], ["ledge", "shelf"]], right: [["wardrobe"], ["roll"]], back: [["laundry", "kitchen"], ["roll", "bed"]], left: [["laundry"], ["shelf"]] }, FRAME = "#4f4d5a", MAUVE = "#8d8296", CARVED = "#b0603f", OAK = "#e6bf8c", PANEL = "#ee8350";
  function home(kind, m, x, y, id, lit, p) {
    const w = p.o.w, T = .52, q = l => l.map(([a, b]) => m([x + a, y + b])), R = (a, b, c, d, i, fill, k) => p.shape(q([[a, b], [c, b], [c, d], [a, d]]), id + i, { fill, w: w * .5, ...k }), L = (l, i, k) => p.line(q(l), id + i, { w: w * .45, ...k }), wall = lit ? "#fbe09a" : "#eef0ee", E = (a, b, r, s, i, fill, k) => p.shape(q(p.ell(a, b, r, s)), id + i, { fill, w: w * .45, ...k });
    p.o.fast = true;   // small things, drawn with plainer lines so the house keeps turning smoothly
    R(-.34, 0, .34, T + .03, 0, FRAME, { w: w * .8 }); R(-.3, 0, .3, T - .01, 1, wall, { w: w * .4 });
    if (kind === "kitchen") { R(-.3, .28, .1, T - .01, 2, "#f2c230"); R(-.3, 0, .3, .2, 3, "#cfd3da"); L([[.16, .2], [.16, .4]], 4, { w: w * .8, stroke: "#8b93a1" }); L(p.bez([.16, .4], [.16, .47, .06, .47, .06, .38]), 5, { w: w * .8, stroke: "#8b93a1" }); E(-.16, .27, .08, .08, 6, "#4f9a6c"); E(-.05, .26, .065, .065, 7, "#f0dfb8"); for (const d of [-.22, -.12, -.02]) L([[d, .2], [d, .31]], 9 + d * 20, { w: w * .4 }); }
    else if (kind === "bed") { for (const b of [.47, .43, .39]) L([[-.29, b], [.29, b]], 2 + b * 50, { stroke: "#b9bdc6", w: w * .7 }); R(-.28, .1, .28, .33, 30, CARVED); for (const a of [-.19, 0, .19]) R(a - .07, .2, a + .07, .29, 33 + a * 10, "#c4764f", { w: w * .35 }); p.shape(q(p.bez([-.3, 0], [-.3, .2, -.26, .22, -.16, .2], [-.02, .24, .14, .17, .3, .2], [.3, .1, .3, .05, .3, 0])), id + 38, { fill: "#ead9c8", w: w * .55 }); }
    else if (kind === "shelf") {   // the bookshelf, the red duster, and the cube in its checked cover he liked to sit on
      R(-.16, .24, .29, .49, 2, OAK); R(-.13, .27, .26, .46, 3, "#fdf9ef", { w: w * .35 }); for (const [n, a] of [-.11, -.065, -.02, .04, .09, .14, .2].entries()) R(a, .27, a + .042, .38 + (n * 7 % 4) * .018, 6 + n, ["#7fa9e0", "#f2bd4a", "#e58a79", CREAM, "#5f6b8c", "#a9c98f", "#c9584e"][n], { w: w * .3 });
      R(-.04, 0, .24, .18, 20, "#f4f1e8"); for (const a of [.03, .1, .17]) L([[a, .01], [a, .17]], 21 + a * 30, { stroke: "#3c3a44", w: w * .35 }); for (const b of [.06, .12]) L([[-.03, b], [.23, b]], 30 + b * 50, { stroke: "#3c3a44", w: w * .35 });
      L([[-.2, 0], [-.2, .34]], 40, { stroke: "#8b93a1", w: w * .8 }); p.shape(q(p.bez([-.22, .33], [-.3, .42, -.28, .5, -.2, .5], [-.12, .5, -.1, .42, -.18, .33])), id + 41, { fill: "#d2413f", w: w * .45 }); }
    else if (kind === "wardrobe") { R(-.28, 0, .06, .48, 2, "#a8502f"); L([[-.11, 0], [-.11, .47]], 3); for (const a of [-.22, -.03]) L([[a, .04], [a + .01, .43]], 5 + a * 20, { stroke: "#7f3820", w: w * .35 }); L([[-.085, .22], [-.085, .31]], 12, { stroke: "#e9ecf1", w: w * .9 }); R(.09, .13, .26, .42, 14, "#e2b04a"); R(.115, .165, .235, .385, 15, "#dcecf0", { w: w * .35 }); L([[.14, .22], [.19, .33]], 16, { stroke: "#fff", w: w * .7 }); }
    else if (kind === "ledge") {   // blinds half down, and the rubber duck on watch
      for (const b of [.47, .435, .4, .365, .33]) L([[-.29, b], [.29, b]], 2 + b * 50, { stroke: "#c2c6ce", w: w * .8 }); R(-.3, 0, .3, .11, 20, "#fffdf8"); p.shape(q(p.bez([-.02, .12], [-.05, .2, .02, .2, .06, .19], [.09, .21, .15, .22, .17, .2], [.17, .1, .02, .06, -.02, .12])), id + 21, { fill: "#f9cf3f", w: w * .5 }); E(.045, .235, .045, .045, 22, "#f9cf3f"); p.shape(q([[-.0, .24], [-.045, .225], [.0, .215]]), id + 23, { fill: "#ef8a3c", w: w * .35 }); }
    else if (kind === "laundry") { L([[-.28, .44], [.28, .44]], 2); for (const [n, [a, c, b]] of [[-.19, "#7fa9e0", .22], [-.03, "#f4f1e8", .2], [.1, "#e58a79", .26]].entries()) p.shape(q([[a - .06, .44], [a + .06, .44], [a + .065, b], [a - .055, b]]), id + 4 + n, { fill: c, w: w * .45 }); }
    else if (kind === "roll") {   // his Swiss roll bed, up above the curtains
      E(.07, .37, .13, .115, 2, "#9a6236"); E(.07, .345, .095, .082, 3, "#f8dd84"); L(p.ell(.07, .345, .05, .042, 0, TAU * .8), 4, { stroke: "#dba93f", w: w * .6 }); p.shape(q([[.07, .47], [.12, .515], [.13, .47]]), id + 5, { fill: "#4f9a6c", w: w * .4 }); }
    const open = kind === "roll" ? [[-.3, -.08], [.22, .3]] : kind === "ledge" ? [[.2, .3]] : kind === "laundry" ? [] : [[-.3, -.25], [.25, .3]]; for (const [s, [a, b]] of open.entries()) { const n = Math.max(1, Math.round((b - a) / .05)); p.shape(q([[a, 0], [b, 0], ...Array.from({ length: n * 2 + 1 }, (_, i) => [b + (a - b) * i / n / 2, T - (i % 2 ? 0 : .025)])]), id + 50 + s, { fill: MAUVE, w: w * .5 }); for (let i = 1; i < n; i++) L([[a + (b - a) * i / n, .02], [a + (b - a) * i / n, T - .03]], 54 + s * 10 + i, { stroke: "#6d6377", w: w * .5 }); }
    if (kind === "kitchen" || kind === "bed") L([[0, 0], [0, T - .01]], 80, { stroke: FRAME, w: w * .9 });
    p.o.fast = lite;
  }

  let lite = false, slow = 0;   // devices that struggle get plainer lines and fewer pixels
  function draw() {
    if (!W) return;
    const k = Math.min(W / 3.7, HH / 4.5), z = 1 + opening * .12; S = k * z; cx = W / 2; cy = HH * .5 + S * 1.86 + (still.matches ? 0 : Math.sin(bobT / 1300) * 1.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, HH);
    const p = pen(ctx, { boil: boil * 101, w: Math.max(2.2, S / 34), amp: Math.max(.9, S / 90) }), lw = (p.o.fast = lite, p.o.w), dark = document.documentElement.classList.contains("night"), him = Squirrel(p, { look, puff: Math.min(1, full + (performance.now() < chew ? .3 * Math.sin(bobT / 70) : 0)), tongue: performance.now() < want ? 1 : 0, sway: still.matches ? 0 : Math.sin(bobT / 420), breath: still.matches ? 0 : Math.sin(bobT / 560), ...(still.matches ? {} : { sniff: Math.sin(bobT / 47) * (.6 + .4 * Math.sin(bobT / 620)), whisk: Math.sin(bobT / 39), ear: [bobT % 2900 < 300 ? Math.sin(bobT % 2900 / 300 * TAU) : 0, bobT % 3700 < 300 ? Math.sin(bobT % 3700 / 300 * TAU) : 0] }) }), { bez, ell } = p;
    const blink = !still.matches && bobT % 3700 < 150, sway = still.matches ? 0 : Math.sin(bobT / 900);

    // the rug it stands on
    p.gingham((u, v) => spot((u - .5) * 3.1, -.02, (v - .5) * 2.7), 14, 12, 900); p.shape([[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => spot((u - .5) * 3.1, -.02, (v - .5) * 2.7)), 902, {});

    let onTop;
    for (const o of walls) {
      if (!faces(o.f)) continue;
      const q = [...poly(u => o.f(u, 0), 0, 1), ...poly(v => o.f(1, v), 0, 1), ...poly(v => o.f(0, v), 1, 0)], id = 20 + walls.indexOf(o) * 200;
      p.shape(q, id, { fill: WALL });
      // x across from the middle, y up from the floor
      const m = ([x, y]) => o.f(.5 + x / 2 / o.half(y / H), y / H), n = ([x, y]) => m([x, -y]), put = (x, y, s, r = 0) => him.at(n, x, -y, s, r);
      for (let i = 0; i < 16; i++) { const x = (hash(id + i) - .5) * o.half(.5) * 1.8, y = .12 + hash(id + i + .5) * 2.6; p.line([[x, y], [x + .12, y + .005]].map(m), id + 2 + i, { w: lw * .45 }); }   // bits of brick
      p.line(poly(u => o.f(u, .06), 0, 1), id + 19, { w: lw * .6 });
      if (o.k === "front") {
        const arch = (g, y0 = 0) => [[-.36 - g, y0], [-.36 - g, .82], ...ell(0, 0, .36 + g, .4 + g, Math.PI, TAU).map(([x, y]) => [x, .82 - y]), [.36 + g, .82], [.36 + g, y0]].map(m);
        p.shape(arch(.08), id + 20, { fill: WOOD }); const inside = arch(0); p.shape(inside, id + 21, { fill: "#7a4a43" });
        him.clip(inside, () => { him.fur(put(0, .5 - ajar * 1.25, .5), ell(0, 0, .5, .62), id + 22, { n: 40, dir: () => 1.5 }); him.face(put(sway * .015, .8 - ajar * 1.25, .54, sway * .04), id + 24, { shut: blink }); });
        doorway = arch(-.015, .015);   // the way in
        const swing = ([x, y]) => m([-.36 + (x + .36) * (1 - ajar * .96), y]);   // he ducks out of the way, and the half door opens
        const door = [[-.36, 0], [-.36, .5], [.36, .5], [.36, 0]].map(swing); p.shape(door, id + 80, { fill: CARVED }); for (const x of [-.17, .17]) { p.shape([[x - .13, .07], [x + .13, .07], [x + .13, .42], [x - .13, .42]].map(swing), id + 82 + x, { fill: "#c4764f", w: lw * .5 }); p.shape([[x, .13], [x + .07, .245], [x, .36], [x - .07, .245]].map(swing), id + 90 + x, { w: lw * .45 }); } p.shape(ell(.0, .27, .035).map(swing), id + 84, { fill: "#f4d28c", w: lw * .7 });
        if (!ajar) for (const x of [-.15, .15]) him.paw(put(x, .5, .6), id + 86 + x * 40);
        p.gingham((u, v) => m([(u - .5) * (1.0 + v * .16), 1.4 - v * .16]), 12, 3, id + 100, {});
        for (let i = 0; i < 8; i++) { const a = -.58 + i * .145; p.shape(ell(a + .0725, 1.24, .0725, .05, Math.PI, TAU).map(([x, y]) => m([x, y])), id + 104 + i, { fill: i % 2 ? CREAM : "#eda193", w: lw * .7 }); }
        for (const x of [-.72, .72]) { const h = .5 + hash(x) * .1; p.line([[x, .2], [x + .01, h]].map(m), id + 120 + x, { w: lw * .7 }); for (let a = 0; a < 6; a++) p.shape(ell(x + Math.cos(a * 1.05) * .07, h + .04 + Math.sin(a * 1.05) * .07, .045).map(m), id + 124 + a + x, { fill: x < 0 ? "#f4d28c" : LILAC, w: lw * .5 }); p.shape(ell(x, h + .04, .035).map(m), id + 131 + x, { fill: p.o.color, w: 1 }); p.shape([[x - .11, .24], [x + .11, .24], [x + .08, 0], [x - .08, 0]].map(m), id + 134 + x, { fill: "#e58a79", w: lw * .8 }); }
      } else if (o.k === "right") {   // washing day
        p.line(bez([-.7, 1.2], [-.3, 1.08, .3, 1.08, .7, 1.2]).map(m), id + 20, { w: lw * .8 });
        for (const [x, c, d] of [[-.36, LILAC, "#8f78bd"], [.3, LIME, "#8d9c3e"]]) { const j = [[-.12, 0], [-.3, -.1], [-.26, -.42], [-.18, -.4], [-.17, -.22], [-.17, -.62], [.17, -.62], [.17, -.22], [.18, -.4], [.26, -.42], [.3, -.1], [.12, 0], [0, -.05]].map(([a, b]) => [x + a + b * sway * .03, 1.1 + b]); him.knit(m, j, id + 30 + x * 10, c, d, .075); for (const a of [-.12, .12]) p.line([[x + a, 1.17], [x + a, 1.06]].map(m), id + 40 + x * 10 + a, { w: lw * 1.3, stroke: "#c98a62" }); }
        p.shape([[-.5, .3], [.0, .3], [-.05, .02], [-.45, .02]].map(m), id + 50, { fill: WOOD }); for (const y of [.1, .19]) p.line([[-.47, y], [-.03, y]].map(m), id + 51 + y * 9, { w: lw * .6 }); p.shape(bez([-.46, .3], [-.4, .44, -.1, .42, -.04, .3]).map(m), id + 54, { fill: "#7fa9e0" });
      } else if (o.k === "left") {   // his shelf
        p.shape([[-.68, .52], [.7, .52], [.7, .44], [-.68, .44]].map(m), id + 20, { fill: "#f0c98f" }); for (const x of [-.5, .5]) p.line([[x, .44], [x, .3], [x + .1, .44]].map(m), id + 22 + x, { w: lw * .8 });
        him.facing(put(-.28, .52, .5), id + 30, { shut: blink });
        for (const [i, x] of [-.4, -.22, -.04].entries()) p.shape([[x, 0], [x + .16, 0], [x + .16, .2 + i * .03], [x, .2 + i * .03]].map(m), id + 100 + i, { fill: [LILAC, "#f2bd4a", "#e58a79"][i], w: lw * .8 });
        p.shape(bez([.3, .0], [.2, .16, .3, .22, .4, .22], [.52, .22, .6, .14, .5, 0]).map(m), id + 106, { fill: "#dcecf0" });
      } else if (!img) {   // the way up
        him.flat(put(.05, .62, .34, -Math.PI / 2), id + 30); for (const [x, y] of [[-.7, .4], [-.62, .9], [.62, .5], [.7, 1.0]]) p.shape(bez([x, y - .09], [x - .2, y + .06, x - .08, y + .16, x, y + .06], [x + .08, y + .16, x + .2, y + .06, x, y - .09]).map(m), id + 100 + x * 20 + y * 5, { fill: "#f0b1a4", w: lw * .7 });
      } else {   // your picture, if you chose one
        p.shape([[-.66, .22], [.66, .22], [.66, 1.2], [-.66, 1.2]].map(m), id + 20, { fill: CREAM });
        onTop = () => { const n = 40, ar = 1.42, ih = Math.min(img.height, img.width / ar), iw = ih * ar, sx = (img.width - iw) / 2, sy = (img.height - ih) * .35; for (let i = 0; i < n; i++) { const a = -.6 + 1.2 * i / n, [x0, y0] = m([a, 1.14]), [x1] = m([a + 1.2 / n, 1.14]), [, y1] = m([a, .3]); if (x1 > x0) ctx.drawImage(img, sx + iw * i / n, sy, iw / n, ih, x0 - .4, y0, x1 - x0 + 1, y1 - y0); } };
      }
      // two floors of balconies, with everything people keep on balconies
      for (const x of o.x ? [-.53, .53] : [0]) for (const f of [0, 1]) { const y = F + .05 + f * .66, e = .062; p.shape([[x - e, y], [x + e, y], [x + e, y + .6], [x - e, y + .6]].map(m), id + 140 + f * 4 + x * 3, { fill: PANEL, w: lw * .7 }); for (const [b, t] of [[.17, .33], [.45, .54]]) p.shape([[x - e, y + b], [x + e, y + b], [x + e, y + t], [x - e, y + t]].map(m), id + 141 + f * 4 + b + x * 3, { fill: dark && b < .2 ? "#f7d27a" : FRAME, w: lw * .5 }); }
      const wide = o.half(.5), n0 = o.x ? 1 : 2; for (const f of [0, 1]) {
        const y = F + .1 + f * .66; p.line(poly(u => o.f(u, (y - .06) / H), 0, 1), id + 158 + f, { w: lw * .5 });
        for (let c = 0; c < n0; c++) {
          const x = n0 === 1 ? 0 : (c ? .47 : -.47), g = id + 160 + f * 16 + c * 8, a = hash(g); home(HOME[o.k][f][c], m, x, y, g * 7, dark && a > .3, p);
          if (!f) {   // a balcony: the machine that keeps everybody cool, dark bars, and something left to dry
            p.shape([[x + .12, y + .35], [x + .29, y + .35], [x + .29, y + .49], [x + .12, y + .49]].map(m), g + 2, { fill: CREAM, w: lw * .5 }); p.line(ell(x + .195, y + .42, .045).map(m), g + 3, { w: lw * .4 });
            p.shape([[x - .38, y - .06], [x + .38, y - .06], [x + .38, y], [x - .38, y]].map(m), g + 5, { fill: "#fffdf8", w: lw * .7 }); for (let d = -.34; d < .36; d += .085) p.line([[x + d, y], [x + d, y + .17]].map(m), g + 6 + d * 9, { w: lw * .5, stroke: FRAME }); p.line([[x - .37, y + .18], [x + .37, y + .18]].map(m), g + 15, { w: lw * 1.1, stroke: FRAME });
            const d = a > .5 ? -.2 : .04, W = sway * .012; p.shape([[x + d, y + .195], [x + d + .17, y + .195], [x + d + .17 + W, y + .03], [x + d + W, y + .03]].map(m), g + 16, { fill: [LILAC, LIME, "#f4d28c", "#f0b1a4"][(c + walls.indexOf(o)) % 4], w: lw * .6 });
          } else p.shape([[x - .38, y - .05], [x + .38, y - .05], [x + .38, y + .02], [x - .38, y + .02]].map(m), g + 5, { fill: "#fffdf8", w: lw * .7 });
        }
      }
    }

    // the flat roof, and what stands on it, the farthest first
    const X = wx(1) + .06, Z = dz(1) + .06, at3 = (x, y, z) => spot(x, H + y, z), slab = y => [[-X, -Z], [X, -Z], [X, Z], [-X, Z]].map(([x, z]) => at3(x, y, z)), depth = (x, z) => z * Math.cos(rot) - x * Math.sin(rot);
    const sides = [[[-X, Z], [X, Z]], [[X, Z], [X, -Z]], [[X, -Z], [-X, -Z]], [[-X, -Z], [-X, Z]]].map(([a, b], i) => ({ a, b, i, d: depth((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) })), wall = (e, y0, y1, fill, id) => p.shape([at3(e.a[0], y0, e.a[1]), at3(e.b[0], y0, e.b[1]), at3(e.b[0], y1, e.b[1]), at3(e.a[0], y1, e.a[1])], id + e.i, { fill });
    p.shape(slab(0), 1200, { fill: "#f3d6c0" }); for (const e of sides) if (e.d < 0) wall(e, 0, RIM, "#eab79b", 1204);
    const crate = (x, z, rx, rz, y0, y1, id, fill, top) => { const q = [[-rx, rz], [rx, rz], [rx, -rz], [-rx, -rz]].map(([a, b]) => [x + a, z + b]); q.forEach((a, i) => { const b = q[(i + 1) % 4]; if (depth((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z) > .001) p.shape([at3(a[0], y0, a[1]), at3(b[0], y0, b[1]), at3(b[0], y1, b[1]), at3(a[0], y1, a[1])], id + i, { fill }); }); p.shape(q.map(([a, b]) => at3(a, y1, b)), id + 5, { fill: top }); };
    const things = [
      { x: -.56, z: -.3, f() { crate(-.56, -.3, .3, .26, 0, .56, 1300, "#f3d6c0", "#e9a08f"); if (depth(0, 1) > .1) { p.shape([[-.68, 0], [-.44, 0], [-.44, .42], [-.68, .42]].map(([x, y]) => at3(x, y, -.04)), 1308, { fill: LIME, w: lw * .7 }); } const [x, y] = at3(-.6, .56, -.3); p.line([[x, y], [x, y - S * .34]], 1310, { w: lw * .7 }); for (const i of [0, 1, 2]) p.line([[x - S * (.13 - i * .03), y - S * (.32 - i * .07)], [x + S * (.13 - i * .03), y - S * (.32 - i * .07)]], 1311 + i, { w: lw * .6 }); } },
      { x: .54, z: -.26, f() { for (const [i, [a, b]] of [[-.2, -.12], [.2, -.12], [.2, .12], [-.2, .12]].entries()) p.line([at3(.54 + a, 0, -.26 + b), at3(.54 + a, .22, -.26 + b)], 1320 + i, { w: lw }); const [x, y] = at3(.54, .22, -.26), a = S * .31, b = S * .1, h = S * .42; p.shape([...ell(x, y, a, b, 0, Math.PI), ...ell(x, y - h, a, b, Math.PI, TAU)], 1326, { fill: "#dfe3ea" }); for (const v of [.33, .66]) p.line(ell(x, y - h * v, a, b, .1, Math.PI - .1), 1327 + v, { w: lw * .5, stroke: "#9aa3b5" }); p.shape(ell(x, y - h, a, b), 1330, { fill: "#eef0f4" }); p.shape(ell(x, y - h - S * .03, a * .34, b * .5), 1331, { fill: "#b9c0cd", w: lw * .7 }); } },
      { x: 0, z: .45, f() { const a = at3(-.62, .5, .45), b = at3(.62, .5, .45), rope = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * S * .07]; for (const [i, x] of [-.62, .62].entries()) p.line([at3(x, 0, .45), at3(x, .54, .45)], 1340 + i, { w: lw * .9 }); p.line([0, .2, .4, .6, .8, 1].map(rope), 1343, { w: lw * .6 }); const k = Math.abs(b[0] - a[0]) / S / 1.24; for (const [i, [t, c, l]] of [[.2, LILAC, .25], [.48, "#bfe0ea", .16], [.76, "#f4d28c", .22]].entries()) { const [x, y] = rope(t), d = S * .1 * Math.max(.12, k), w1 = sway * S * .02; p.shape([[x - d, y], [x + d, y], [x + d + w1, y + S * l], [x - d + w1, y + S * l]], 1345 + i, { fill: c, w: lw * .7 }); } } }
    ].sort((a, b) => depth(a.x, a.z) - depth(b.x, b.z)); things.forEach(t => t.f());
    for (const e of sides) if (e.d > 0) wall(e, -.1, RIM, "#e9a08f", 1210);
    p.flecks(W, HH, dpr);
    onTop?.();
  }

  function size() { const b = canvas.getBoundingClientRect(); if (!b.width) return; W = b.width; HH = b.height; dpr = Math.min(lite ? 1.25 : 2, devicePixelRatio || 1); canvas.width = W * dpr; canvas.height = HH * dpr; draw(); }
  new ResizeObserver(size).observe(canvas);

  let acc = 0, cost = 0;
  function tick(now) {
    const dt = Math.min(60, now - last || 16); last = now;
    if (canvas.offsetParent && !document.hidden) {
      acc += dt; bobT += dt; gaze();
      if (done) { if (opening < 1) opening = Math.min(1, opening + dt / 700); else ajar = Math.min(1, ajar + dt / 340); const u = 1 - (1 - opening) ** 3; rot = from + (to - from) * u; if (ajar === 1) { const f = done; done = null; f(); } }
      else if (!drag) { vel += ((still.matches ? 0 : .00042) - vel) * .03; rot += vel * dt; }
      if (acc > Math.max(30, Math.min(90, cost * 2))) { acc = 0; const t = performance.now(); // slower devices draw fewer frames
        const b = still.matches ? 0 : Math.floor(now / 260) % 3; boil = b; if (!still.matches || drag || opening || Math.abs(vel) > 1e-5) { draw(); cost = cost * .8 + (performance.now() - t) * .2; if (!lite && cost > 20 && ++slow > 12) { lite = true; size(); } } }
    }
    if (canvas.isConnected) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  let moved = 0, lastMove = 0;
  canvas.addEventListener("pointerdown", e => { drag = e.clientX; moved = 0; vel = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => { if (drag === null) return; const d = e.clientX - drag; drag = e.clientX; moved += Math.abs(d); rot += d * .011; vel = d * .011 / Math.max(8, e.timeStamp - lastMove); lastMove = e.timeStamp; });
  const up = () => { drag = null; };
  canvas.addEventListener("pointerup", () => { const tap = moved < 6; up(); if (tap) canvas.dispatchEvent(new Event("open")); });
  canvas.addEventListener("pointercancel", up);
  return {
    open(f) { if (still.matches) return f(); from = rot; to = Math.round(rot / TAU) * TAU; opening = 0; done = f; },
    reset() { opening = ajar = 0; rot = -.55; done = null; size(); },
    feed() { full = Math.min(1, full + .25); chew = performance.now() + 1500; }, beg() { want = performance.now() + 300; },
    door(k) { dpr = k; canvas.width = W * k; canvas.height = HH * k; draw(); return doorway; },   // one sharp picture of it for the flight in, and where the doorway is
    turn(r) { rot = r; vel = 0; draw(); }, draw
  };
}
