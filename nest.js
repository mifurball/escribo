/* The turning squirrel's nest on the home page. Drag it to spin it, press it to open it. */
function Nest(canvas, photo) {
  const { pen, BARK, CREAM, TAU } = Crayon, ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let rot = -.55, vel = 0, W = 0, H = 0, dpr = 1, boil = 0, drag = null, opening = 0, from = 0, to = 0, done, last = 0, bobT = 0, img = null;
  const im = new Image(); im.onload = () => { img = im; draw(); }; if (photo) im.src = photo;

  const PITCH = .2, sp = Math.sin(PITCH), cp = Math.cos(PITCH), { hash } = Crayon;
  const LOW = 1.0, HIGH = 3.02, MID = 1.92, HY = 2.1, HR = .5, GROUND = -.62;
  const R = y => y < MID ? 1.12 * Math.pow(Math.max(0, 1 - ((MID - y) / (MID - LOW)) ** 2), .5) : 1.12 * Math.pow(Math.max(0, 1 - ((y - MID) / (HIGH - MID)) ** 2), .62); // a heap of leaves, narrower at the top
  const trunk = y => .4 + .3 * Math.exp(-(y - GROUND) * 5) + .12 * Math.exp((y - 1.15) * 5);
  let S = 100, cx = 0, cy = 0;
  // Any spot in space: angle around the tree, distance from its middle, height
  const spot = (t, r, y) => [cx + S * r * Math.sin(t + rot), cy - S * y * cp + S * r * Math.cos(t + rot) * sp];
  const at = (t, y, off = 0) => spot(t, R(y) + off, y);
  const face = t => Math.cos(t + rot);
  const poly = (f, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
  const DRY = ["#ecd0b4", "#e8b79c", "#f3e4d0", "#e39a82", "#ecd0b4", "#f4d28c", "#deb491"], FRESH = ["#f4d28c", "#f7dfa8", "#e8a07f", "#f4d28c", "#f0b1a4"];
  const inHole = (t, y, k = 0) => { const d = ((t + Math.PI) % TAU + TAU) % TAU - Math.PI; return Math.abs(d) < 1.4 && Math.hypot(d * R(y), (y - HY) * .88) < HR + k; };

  // Leaves and twigs are heaped up once, then turn with the nest. Lower ones first, so each row hangs over the last
  const leaves = Array.from({ length: 330 }, (_, i) => { const u = (i + hash(i)) / 330; return { t: i * 2.39996 + hash(i + .3) * .5, y: LOW + .05 + u * (HIGH - LOW - .08), L: .3 + hash(i + .6) * .2, a: (hash(i + .8) - .5) * 1.5, c: DRY[Math.floor(hash(i + .15) * DRY.length)], fresh: hash(i + .45) < .06, id: 1000 + i * 4 }; }).filter(l => !inHole(l.t, l.y, -.04));
  const twigs = Array.from({ length: 64 }, (_, i) => ({ t: hash(i + .5) * TAU, y: LOW + .12 + hash(i + .21) ** 1.4 * 1.5, a: (hash(i + .77) - .6) * 2.4, L: .3 + hash(i + .33) * .5, w: .55 + hash(i + .1) * .45, id: 3000 + i })).filter(l => !inHole(l.t, l.y, .2));
  // Limbs that hold the nest: [distance, height] along each
  const limbs = [
    { t: 1.12, path: [[.1, .5], [.62, .86], [1.22, 1.3], [1.4, 1.95], [1.32, 2.6], [1.5, 3.1]], w: .17 },
    { t: -1.2, path: [[.1, .45], [.7, .8], [1.3, 1.2], [1.52, 1.75], [1.46, 2.35], [1.2, 2.95], [.95, 3.3]], w: .18 },
    { t: 2.75, path: [[.1, .5], [.6, .84], [1.24, 1.25], [1.42, 1.9], [1.3, 2.5]], w: .15 },
    { t: -2.65, path: [[.1, .4], [.7, .66], [1.3, .95], [1.66, 1.35]], w: .12 },
    { t: .2, path: [[.1, .3], [.6, .5], [1.15, .72], [1.5, 1.02]], w: .1 }
  ].map((b, i) => ({ ...b, id: 300 + i * 40 }));
  const smooth = (p, q) => p.bez(q[0], ...q.slice(1).map((b, i) => { const a = q[i], z = q[i + 2] || b, y = q[i - 1] || a; return [a[0] + (b[0] - y[0]) / 6, a[1] + (b[1] - y[1]) / 6, b[0] - (z[0] - a[0]) / 6, b[1] - (z[1] - a[1]) / 6, ...b]; }));

  function branch(p, b) {
    const c3 = smooth(p, b.path), c = c3.filter((_, i) => i % 2 === 0).map(([r, y]) => spot(b.t, r, y)), n = c.length - 1, dir = Math.sin(b.t + rot) < 0 ? -1 : 1, thin = p.o.w * .7;
    // side twigs with their leaves, then the limb over their roots
    [.42, .54, .66, .76, .86, .94].forEach((u, i) => {
      const [x, y] = c[Math.round(u * n)], s = (i % 2 ? -1 : 1) * dir, a = -Math.PI / 2 + s * (.75 + hash(b.id + i) * .5), L = S * (.26 + hash(b.id + i + .5) * .3), e = [x + Math.cos(a) * L, y + Math.sin(a) * L];
      p.line(p.bez([x, y], [x + (e[0] - x) * .3, y + (e[1] - y) * .5, x + (e[0] - x) * .7, y + (e[1] - y) * .75, ...e]), b.id + 5 + i, { w: thin * 1.3 });
      const F = k => FRESH[(b.id / 20 + i + k) % FRESH.length | 0];
      p.birch(...e, S * .32, a + .1, b.id + 200 + i * 9, F(0), S > 110); p.birch(x + (e[0] - x) * .7, y + (e[1] - y) * .74, S * .27, a + 1.15, b.id + 203 + i * 9, F(1), 0); if (i % 2) p.birch(x + (e[0] - x) * .55, y + (e[1] - y) * .6, S * .25, a - 1.1, b.id + 206 + i * 9, F(2), 0);
    });
    p.limb(c, u => S * b.w * (1 - .8 * u) + 1.2, b.id, { ends: 2, bark: 1 });
    const [x, y] = c[n], [q, r] = c[n - 2], a = Math.atan2(y - r, x - q);
    [[.55, 1], [-.6, 2], [0, 0]].forEach(([k, i]) => p.birch(x, y, S * (.36 - Math.abs(k) * .08), a + k, b.id + 280 + i * 9, FRESH[(b.id / 40 + i) % FRESH.length | 0], S > 110));
  }

  function draw() {
    if (!W) return;
    const k = Math.min(W / 4.3, H / 5.5), z = 1 + opening * .12; S = k * z; cx = W / 2; cy = H * .5 + S * 1.84 + (still.matches ? 0 : Math.sin(bobT / 1300) * 1.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const p = pen(ctx, { boil: boil * 101, w: Math.max(2.3, S / 36), amp: Math.max(1, S / 80) }), lw = p.o.w;
    const br = [...limbs].sort((a, b) => face(a.t) - face(b.t));
    const tc = Math.cos(rot + .5), tw = (Math.abs(tc) * .55 + .45) * (tc < 0 ? -1 : 1), sway = still.matches ? 0 : Math.sin(bobT / 700) * .025;
    br.filter(b => face(b.t) < 0).forEach(b => branch(p, b));

    // tree trunk, its roots and the bark that turns with it
    for (let i = 0; i < 7; i++) { const t = i * TAU / 7 + .3; p.limb(poly(u => spot(t + .12 * Math.sin(u * 5 + i), .34 + u * .72, GROUND + .3 * (1 - u) ** 2 - .02), 0, 1, 8), u => S * (.13 - .1 * u), 60 + i * 9, { ends: 1, bark: .6 }); }
    const side = s => poly(y => [cx + s * S * trunk(y), cy - S * y * cp], GROUND + .06, 1.2, 26);
    p.shape([...side(1).reverse(), ...side(-1)], 1, { fill: BARK, stroke: null }); for (const s of [1, -1]) p.line(side(s).slice(3), 3 + s);
    p.barkOn((u, v) => { const t = v * Math.PI / .95 + .03 * Math.sin(u * 20), y = GROUND + .04 + u * 1.75; return face(t) > .08 ? spot(t, trunk(y), y) : null; }, 130, 170, .13, null, .3);
    for (let i = 0; i < 9; i++) { const t = i * TAU / 9, x = spot(t, 1.0 + hash(i) * .4, GROUND - .02); if (i % 3) for (const d of [-1, 0, 1]) p.line([x, [x[0] + d * S * .05, x[1] - S * (.13 - Math.abs(d) * .04)]], 30 + i * 3 + d, { w: lw * .6 }); else p.dry(...x, S * .26, hash(i + .4) * 6, 930 + i * 3, DRY[i % 7]); }

    // the nest: a heap of dry leaves stuffed with twigs
    p.o.fast = true; // one stroke per leaf is enough in a heap this big
    const leafy = l => {
      const [x, y] = at(l.t, l.y, .03), sx = Math.sin(l.t + rot), up = (l.y - LOW) / (HIGH - LOW), a = Math.atan2(1.05 - (up > .9 ? 1.5 : 0), sx * 1.25) + l.a * .75;
      const X = x - Math.cos(a) * S * l.L * .35, Y = y - Math.sin(a) * S * l.L * .35;
      l.fresh ? p.birch(X, Y, S * l.L * 1.05, a, l.id, "#f4d28c", 0) : p.dry(X, Y, S * l.L * 1.1, a, l.id, l.c);
    };
    const twig = g => { const sx = Math.sin(g.t + rot), [x, y] = at(g.t, g.y, .06), a = g.a + (sx > 0 ? 0 : Math.PI), L = S * g.L * (.45 + .3 * Math.abs(sx)), e = [x + Math.cos(a) * L, y + Math.sin(a) * L * .7]; p.line(p.bez([x - (e[0] - x) * .5, y - (e[1] - y) * .5], [x, y - 4, x, y - 3, ...e]), g.id, { w: lw * g.w }); };
    leaves.forEach(l => { const f = face(l.t); if (f > -.4 && f <= 0) leafy(l); });
    twigs.forEach(g => { const f = face(g.t); if (f > -.3 && f <= .1) twig(g); });
    const edge = s => poly(y => [cx + s * S * R(y) * .97, cy - S * y * cp], LOW, HIGH, 30);
    p.shape([...edge(1), ...edge(-1).reverse()], 2, { fill: "#cf8168", stroke: null });
    leaves.forEach(l => { if (face(l.t) > 0) leafy(l); });
    twigs.forEach(g => { if (face(g.t) > .1) twig(g); });

    p.o.fast = false;

    // your picture tucked into the back, if you chose one
    let onTop;
    const P0 = Math.PI - .62, P1 = Math.PI + .62, Y0 = 1.5, Y1 = 2.42, skin = y => (t => spot(t, 1.2, y)), seen = (t, k = -.06) => face(t) > k;
    if (img && face(Math.PI) > -.6) {
      const vis = []; for (let i = 0; i <= 28; i++) { const t = P0 + (P1 - P0) * i / 28; if (seen(t)) vis.push(t); }
      if (vis.length > 1) {
        p.shape([...poly(skin(Y1), vis[0], vis[vis.length - 1]), ...poly(skin(Y0), vis[vis.length - 1], vis[0])], 40, { fill: CREAM });
        onTop = () => { // goes on last, so no crayon flecks land on it
          const ia = P0 + .06, ib = P1 - .06, n = 40, ar = 1.42, ih = Math.min(img.height, img.width / ar), iw = ih * ar, sx = (img.width - iw) / 2, sy = (img.height - ih) * .35;
          for (let i = 0; i < n; i++) {
            const t0 = ia + (ib - ia) * i / n, t1 = ia + (ib - ia) * (i + 1) / n; if (!seen(t0) || !seen(t1)) continue;
            const [x0, y0] = skin(Y1 - .07)(t0), [x1] = skin(Y1 - .07)(t1), [, y1] = skin(Y0 + .09)(t0);
            if (x1 > x0) ctx.drawImage(img, sx + iw * i / n, sy, iw / n, ih, x0 - .4, y0, x1 - x0 + 1, y1 - y0);
          }
          if (seen(Math.PI, .2)) p.birch(...spot(Math.PI - .1, 1.24, Y1 + .1), S * .34, .9, 44, "#f4d28c");
        };
      }
    }

    // the way in, with someone looking out
    const flat = off => ([x, y]) => at(x / R(HY), HY - y, off);
    if (face(0) > .05) {
      const rim = Array.from({ length: 44 }, (_, i) => { const a = i / 44 * TAU, q = Math.sin(a) < 0 ? 1.16 : 1; return [Math.cos(a) * HR * (.96 - .1 * Math.max(0, -Math.sin(a))), Math.sin(a) * HR * q]; }), hole = rim.map(flat(.02));
      p.shape(hole, 51, { fill: "#8f3826", w: lw * .8 });
      ctx.save(); ctx.beginPath(); hole.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.clip();
      const peek = still.matches ? 0 : Math.max(0, Math.sin(bobT / 2600) - .82) * 1.6, tilt = still.matches ? 0 : Math.sin(bobT / 1900) * .05;
      p.squirrel(([x, y]) => flat(.05)([(x * Math.cos(tilt) - y * Math.sin(tilt)) * .9, (y * Math.cos(tilt) + x * Math.sin(tilt)) * .9 + .1 + peek]), 60, !still.matches && bobT % 3700 < 150);
      ctx.restore();
      // leaves round the edge of the hole
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + hash(i) * .2, q = rim[Math.round(a / TAU * 44) % 44], [x, y] = flat(.05)([q[0] * 1.05, q[1] * 1.05]), [X, Y] = flat(.05)([q[0] * 1.6, q[1] * 1.6]); if (Math.abs(a - Math.PI / 2) < .62) continue; p.dry(x, y, S * (.27 + hash(i + .3) * .12), Math.atan2(Y - y, X - x) + (hash(i + .7) - .5) * 1.1, 1400 + i * 4, DRY[(i * 3) % 7]); }
      for (const s of [-1, 1]) p.paw(([x, y]) => flat(.09)([s * .2 + x * 1.1, HR - .01 + y * 1.1]), 90 + s * 6);
    }
    p.sitting(([x, y]) => [cx + S * .84 * (x + .22) * tw, cy - S * (HIGH - .1) * cp + S * .84 * y], 400, sway);
    for (let i = 0; i < 6; i++) p.dry(cx + S * (-.5 + i * .17) , cy - S * (HIGH - .14 - Math.abs(i - 2.5) * .035) * cp, S * .3, (i % 2 ? .4 : 2.7) + hash(i) * .4, 1600 + i * 4, DRY[(i + 2) % 7]);
    br.filter(b => face(b.t) >= 0).forEach(b => branch(p, b));
    p.flecks(W, H, dpr);
    onTop?.();
  }

  function size() { const b = canvas.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; dpr = Math.min(2, devicePixelRatio || 1); canvas.width = W * dpr; canvas.height = H * dpr; draw(); }
  new ResizeObserver(size).observe(canvas);

  let acc = 0, cost = 0;
  function tick(now) {
    const dt = Math.min(60, now - last || 16); last = now;
    if (canvas.offsetParent && !document.hidden) {
      acc += dt; bobT += dt;
      if (done) { opening = Math.min(1, opening + dt / 750); const u = 1 - (1 - opening) ** 3; rot = from + (to - from) * u; if (opening === 1) { const f = done; done = null; f(); } }
      else if (!drag) { vel += ((still.matches ? 0 : .00042) - vel) * .03; rot += vel * dt; }
      if (acc > Math.max(30, Math.min(90, cost * 2))) { acc = 0; const t = performance.now(); // slower devices draw fewer frames
        const b = still.matches ? 0 : Math.floor(now / 260) % 3; boil = b; if (!still.matches || drag || opening || Math.abs(vel) > 1e-5) { draw(); cost = cost * .8 + (performance.now() - t) * .2; } }
    }
    requestAnimationFrame(tick);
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
    turn(r) { rot = r; vel = 0; draw(); }, draw
  };
}
