/* The turning house on the home page. Drag it to spin it, press it to open it. */
function House(canvas, photo) {
  const { pen, CREAM, TAU } = Crayon, ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let rot = -.55, vel = 0, W = 0, HH = 0, dpr = 1, boil = 0, drag = null, opening = 0, from = 0, to = 0, done, last = 0, bobT = 0, img = null;
  const im = new Image(); im.onload = () => { img = im; draw(); }; if (photo) im.src = photo;

  const PITCH = .2, sp = Math.sin(PITCH), cp = Math.cos(PITCH), { hash } = Crayon;
  const H = 1.5, RH = 1.42, EAVE = 1.42, WALL = "#fcf0da", TILE = ["#e58a79", "#f0b1a4", "#e9a08f", "#dc7a6a"], LILAC = "#c3b1e0", LIME = "#c9d66e", WOOD = "#dba77f";
  const wx = v => 1.0 + .13 * v, dz = v => .8 + .1 * v, bend = v => Math.pow(Math.max(0, 1 - v), 1.3);   // walls lean out, the roof sags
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
  const roofs = [1, -1].map(s => ({ s, f: (u, v) => spot((u - .5) * 2 * 1.3 * s, EAVE + RH * v, s * 1.12 * bend(v)) }));
  const faces = f => { const a = f(0, 0), b = f(1, 0), c = f(0, 1); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < -S * S * .02; };

  let full = 0, chew = 0, want = 0;
  let look = [0, 0], eye = null;   // they watch your pointer
  addEventListener("pointermove", e => { eye = [e.clientX, e.clientY, performance.now()]; }, { passive: true });
  const gaze = () => { let g = [Math.sin(bobT / 1700), Math.sin(bobT / 2600) * .4]; if (eye && performance.now() - eye[2] < 4000) { const r = canvas.getBoundingClientRect(); g = [(eye[0] - r.left - r.width / 2) / 220, (eye[1] - r.top - r.height * .6) / 200]; const l = Math.hypot(...g); if (l > 1) g = g.map(v => v / l); } look = look.map((v, i) => v + (g[i] - v) * .25); };

  let lite = false, slow = 0;   // devices that struggle get plainer lines and fewer pixels
  function draw() {
    if (!W) return;
    const k = Math.min(W / 3.9, HH / 4.55), z = 1 + opening * .12; S = k * z; cx = W / 2; cy = HH * .5 + S * 1.62 + (still.matches ? 0 : Math.sin(bobT / 1300) * 1.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, HH);
    const p = pen(ctx, { boil: boil * 101, w: Math.max(2.2, S / 34), amp: Math.max(.9, S / 90) }), lw = (p.o.fast = lite, p.o.w), dark = document.documentElement.classList.contains("night"), him = Squirrel(p, { look, puff: Math.min(1, full + (performance.now() < chew ? .3 * Math.sin(bobT / 70) : 0)), tongue: performance.now() < want ? 1 : 0, sway: still.matches ? 0 : Math.sin(bobT / 420), breath: still.matches ? 0 : Math.sin(bobT / 560) }), { bez, ell } = p;
    const blink = !still.matches && bobT % 3700 < 150, sway = still.matches ? 0 : Math.sin(bobT / 900);

    // the rug it stands on
    p.gingham((u, v) => spot((u - .5) * 3.1, -.02, (v - .5) * 2.7), 14, 12, 900); p.shape([[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => spot((u - .5) * 3.1, -.02, (v - .5) * 2.7)), 902, {});

    for (const r of roofs) if (!faces(r.f)) p.shape([...poly(u => r.f(u, 0), 0, 1), ...poly(v => r.f(1, v), 0, 1), ...poly(v => r.f(0, v), 1, 0)], 910 + r.s, { fill: "#d79a7c" });   // underside of the roof
    let onTop;
    for (const o of walls) {
      if (!faces(o.f)) continue;
      const q = [...poly(u => o.f(u, 0), 0, 1), ...poly(v => o.f(1, v), 0, 1), ...(o.x ? [...poly(v => spot(o.x * 1.13, H + (RH - .1) * v, -o.x * .9 * bend(v)), 0, 1, 12), ...poly(v => spot(o.x * 1.13, H + (RH - .1) * v, o.x * .9 * bend(v)), 1, 0, 12)] : []), ...poly(v => o.f(0, v), 1, 0)], id = 20 + walls.indexOf(o) * 200;
      p.shape(q, id, { fill: WALL });
      // x across from the middle, y up from the floor
      const m = ([x, y]) => o.f(.5 + x / 2 / o.half(y / H), y / H), n = ([x, y]) => m([x, -y]), put = (x, y, s, r = 0) => him.at(n, x, -y, s, r);
      for (let i = 0; i < 16; i++) { const x = (hash(id + i) - .5) * o.half(.5) * 1.8, y = .12 + hash(id + i + .5) * 1.2; p.line([[x, y], [x + .12, y + .005]].map(m), id + 2 + i, { w: lw * .45 }); }   // bits of brick
      p.line(poly(u => o.f(u, .06), 0, 1), id + 19, { w: lw * .6 });
      if (o.k === "front") {
        const arch = (g, y0 = 0) => [[-.36 - g, y0], [-.36 - g, .82], ...ell(0, 0, .36 + g, .4 + g, Math.PI, TAU).map(([x, y]) => [x, .82 - y]), [.36 + g, .82], [.36 + g, y0]].map(m);
        p.shape(arch(.08), id + 20, { fill: WOOD }); const inside = arch(0); p.shape(inside, id + 21, { fill: "#7a4a43" });
        him.clip(inside, () => { him.fur(put(0, .5, .5), ell(0, 0, .5, .62), id + 22, { n: 40, dir: () => 1.5 }); him.face(put(sway * .015, .8, .54, sway * .04), id + 24, { shut: blink }); });
        const door = [[-.36, 0], [-.36, .5], [.36, .5], [.36, 0]].map(m); p.shape(door, id + 80, { fill: LIME }); for (const x of [-.12, .12]) p.line([[x, .02], [x, .48]].map(m), id + 82 + x, { w: lw * .6 }); p.shape(ell(.27, .27, .035).map(m), id + 84, { fill: "#f4d28c", w: lw * .7 });
        for (const x of [-.15, .15]) him.paw(put(x, .5, .6), id + 86 + x * 40);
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
      if (o.x) { const g = q => q.map(([a, b]) => spot(o.x * 1.14, 1.86 + b, -o.x * a)); p.shape(g(ell(0, 0, .17)), id + 150, { fill: "#f4d28c" }); p.line(g([[0, .11], [0, 0], [.08, -.03]]), id + 151, { w: lw * .8 }); for (let i = 0; i < 4; i++) p.shape(g(ell(Math.cos(i * TAU / 4) * .13, Math.sin(i * TAU / 4) * .13, .014)), id + 152 + i, { fill: p.o.color, w: 1 }); }
    }

    // roof: rows of scalloped tiles, the lowest first
    const tiles = r => {
      p.shape([...poly(u => r.f(u, 0), 0, 1), ...poly(v => r.f(1, v), 0, 1), ...poly(v => r.f(0, v), 1, 0)], 1200 + r.s, { fill: "#d9735f" });
      p.o.fast = true; const R = 9, C = 11;
      for (let j = 0; j < R; j++) for (let i = -(j % 2); i < C; i++) { const u0 = Math.max(0, (i + (j % 2) * .5) / C), u1 = Math.min(1, (i + 1 + (j % 2) * .5) / C), v0 = j / R - .02, v1 = Math.min(1, (j + 1.15) / R); if (u1 - u0 < .02) continue; const um = (u0 + u1) / 2, uh = (u1 - u0) / 2; p.shape([r.f(u0, v1), ...ell(0, 0, 1, 1, Math.PI, 0).map(([x, y]) => r.f(um + x * uh, v0 + .055 - y * .055)).filter((_, n) => n % 2 === 0), r.f(u1, v1)], 1210 + j * 13 + i + r.s * 300, { fill: TILE[Math.floor(hash(j * 13 + i + r.s) * 4)], w: lw * .7 }); }
      p.o.fast = lite;
    };
    const seen = roofs.filter(r => faces(r.f)).sort((a, b) => a.s * Math.cos(rot) - b.s * Math.cos(rot)); if (seen.length > 1) tiles(seen[0]);
    // chimney
    const TOP = EAVE + RH, cq = [[1, 1], [1, -1], [-1, -1], [-1, 1]], X = .72, prism = (r, a, b, id, fill) => { cq.forEach(([x, z], i) => { const [x2, z2] = cq[(i + 1) % 4], f = (u, v) => spot(X + r * (x + (x2 - x) * u), a + (b - a) * v, r * (z + (z2 - z) * u)); if (faces((u, v) => { const q = f(u, v), c = f(0, 0); return [c[0] + (q[0] - c[0]) * 6, c[1] + (q[1] - c[1]) * 6]; })) p.shape([f(0, 0), f(1, 0), f(1, 1), f(0, 1)], id + i, { fill }); }); p.shape(cq.map(([x, z]) => spot(X + r * x, b, r * z)), id + 5, { fill: "#7a4a43" }); };
    prism(.15, TOP - .5, TOP + .3, 1500, "#eab79b"); prism(.19, TOP + .28, TOP + .4, 1510, CREAM);
    for (let i = 0; i < 3; i++) { const t = still.matches ? i / 3 + .1 : (bobT / 5200 + i / 3) % 1, [x, y] = spot(X, TOP + .5 + t * .55, 0), s = S * (.05 + t * .07), X0 = x + Math.sin(t * 7 + i) * S * .07; ctx.globalAlpha = Math.min(1, (1 - t) * 1.6); p.shape(bez([X0, y + s], [X0 - s * 2, y - s * .4, X0 - s * .8, y - s * 1.7, X0, y - s * .5], [X0 + s * .8, y - s * 1.7, X0 + s * 2, y - s * .4, X0, y + s]), 1530 + i, { fill: CREAM, w: lw * .7 }); ctx.globalAlpha = 1; }
    if (seen.length) tiles(seen[seen.length - 1]);
    // the boards along the edge of the roof
    for (const o of walls) if (o.x && faces(o.f)) { const e = (g, d) => v => spot(o.x * 1.31, EAVE + RH * v - g, d * (1.12 * bend(v) - (v > .97 ? 0 : g * .2))), a = [...poly(e(0, 1), 0, 1, 14), ...poly(e(0, -1), 1, 0, 14)], b = [...poly(e(.13, -1), 0, 1, 14), ...poly(e(.13, 1), 1, 0, 14)]; p.shape([...a, ...b], 1560 + o.x, { fill: CREAM }); }

    // on the ridge, chin down, where he can see everything
    const c = Math.cos(rot), tw = (Math.abs(c) * .5 + .5) * (c < 0 ? -1 : 1), [rx, ry] = spot(-.3, TOP + .01, 0);
    him.lying(([x, y]) => [rx + S * .56 * (x + .55) * tw, ry + S * .56 * y], 1600, { shut: !still.matches && (dark || bobT % 9000 > 6500), tail: [[-1.0, -.24], [-1.4, -.2, -1.6, .1, -1.8, .3], [-1.9, .42, -1.94, .6, -1.9 + sway * .06, .78]] });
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
      if (done) { opening = Math.min(1, opening + dt / 750); const u = 1 - (1 - opening) ** 3; rot = from + (to - from) * u; if (opening === 1) { const f = done; done = null; f(); } }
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
    reset() { opening = 0; rot = -.55; done = null; size(); },
    feed() { full = Math.min(1, full + .25); chew = performance.now() + 1500; }, beg() { want = performance.now() + 300; },
    turn(r) { rot = r; vel = 0; draw(); }, draw
  };
}
