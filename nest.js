/* The turning squirrel's nest on the home page. Drag it to spin it, press it to open it. */
function Nest(canvas, photo) {
  const { pen, CREAM, TAU } = Crayon, ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let rot = -.55, vel = 0, W = 0, H = 0, dpr = 1, boil = 0, drag = null, opening = 0, from = 0, to = 0, done, last = 0, bobT = 0, img = null;
  const im = new Image(); im.onload = () => { img = im; draw(); }; if (photo) im.src = photo;

  const PITCH = .2, sp = Math.sin(PITCH), cp = Math.cos(PITCH);
  const MID = 2.02, HALF = 1.06, LOW = MID - HALF, HIGH = MID + HALF;
  const R = y => 1.24 * Math.pow(Math.max(0, 1 - ((y - MID) / HALF) ** 2), .46);           // the round nest
  const trunk = y => .36 + .34 * Math.exp(-y * 5.5) + .16 * Math.exp((y - 1.25) * 5);      // the tree under it
  let S = 100, cx = 0, cy = 0;
  // Any spot in space: angle around the tree, distance from its middle, height
  const spot = (t, r, y) => [cx + S * r * Math.sin(t + rot), cy - S * y * cp + S * r * Math.cos(t + rot) * sp];
  const at = (t, y, off = 0) => spot(t, R(y) + off, y);
  const face = t => Math.cos(t + rot);
  const poly = (f, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));

  // Twigs are scattered once, then turn with the nest
  const { hash } = Crayon, twigs = Array.from({ length: 190 }, (_, i) => {
    const u = hash(i + .21) * 2 - 1, slope = (hash(i + .77) - .5) * 1.5;
    return { t: hash(i + .5) * TAU, y: MID + u * HALF * .97, a: slope, L: .22 + hash(i + .33) * .34, b: (hash(i + .9) - .5) * .16, off: .015 + hash(i + .63) * .05, w: .5 + hash(i + .1) * .4 };
  });
  const branches = [
    { t: 1.3, path: [[.2, .75], [.75, 1.02], [1.28, 1.42], [1.52, 2.0], [1.62, 2.55]], id: 300 },
    { t: -1.45, path: [[.2, .7], [.8, .95], [1.36, 1.3], [1.66, 1.75], [1.74, 2.2]], id: 340 },
    { t: 2.55, path: [[.2, .62], [.7, .8], [1.2, 1.0], [1.55, 1.3]], id: 380 }
  ];
  function branch(p, b) {
    const n = b.path.length, c = p.bez(b.path[0], ...b.path.slice(1).map((q, i) => { const a = b.path[i]; return [a[0] + (q[0] - a[0]) / 3, a[1] + (q[1] - a[1]) / 3, a[0] + (q[0] - a[0]) * 2 / 3, a[1] + (q[1] - a[1]) * 2 / 3, ...q]; })).map(([r, y]) => spot(b.t, r, y));
    const L = [], Q = [];
    c.forEach((q, i) => { const a = c[Math.max(0, i - 2)], d = c[Math.min(c.length - 1, i + 2)], l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1, w = S * (.115 - .085 * i / c.length), nx = -(d[1] - a[1]) / l * w, ny = (d[0] - a[0]) / l * w; L.push([q[0] + nx, q[1] + ny]); Q.push([q[0] - nx, q[1] - ny]); });
    const dir = Math.sin(b.t + rot), [ex, ey] = c[c.length - 1], [mx, my] = c[Math.round(c.length * .62)], tilt = dir * .9;
    p.leaf(mx, my, S * .34, -Math.PI / 2 + tilt * 1.5, b.id + 10, CREAM);
    p.shape([...L, ...[...Q].reverse()], b.id, { fill: CREAM, stroke: null }); p.line(L.slice(2), b.id + 1); p.line(Q.slice(2), b.id + 2); // open where it grows out of the trunk
    p.leaf(ex, ey, S * .42, -Math.PI / 2 + tilt * .35, b.id + 13); p.leaf(ex, ey, S * .36, -Math.PI / 2 + tilt + .75, b.id + 16, CREAM); p.leaf(ex, ey, S * .34, -Math.PI / 2 + tilt - .85, b.id + 19);
    p.line([[mx, my], [mx + dir * 2, my + S * .16]], b.id + 22, { w: p.o.w * .7 }); p.acorn(mx + dir * 2, my + S * .27, S * .095, 0, b.id + 23);
  }

  function draw() {
    if (!W) return;
    const k = Math.min(W / 4.1, H / 5.1), z = 1 + opening * .12; S = k * z; cx = W / 2; cy = H * .5 + S * 2.04 + (still.matches ? 0 : Math.sin(bobT / 1300) * 3);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const p = pen(ctx, { boil: boil * 101, w: Math.max(2.5, S / 32), amp: Math.max(1.1, S / 72) }), lw = p.o.w;
    const seen = (t, k = -.06) => face(t) > k;
    const br = [...branches].sort((a, b) => face(a.t) - face(b.t));

    // tail, curling up from behind
    const tc = Math.cos(rot + .5), tw = (Math.abs(tc) * .55 + .45) * (tc < 0 ? -1 : 1);
    const sway = still.matches ? 0 : Math.sin(bobT / 700) * .05;
    p.tail(([x, y]) => [cx + S * .86 * (x * tw + sway * y * y * .5), cy - S * (HIGH - .12) * cp + S * .8 * y], 400);
    br.filter(b => face(b.t) < 0).forEach(b => branch(p, b));

    // tree trunk
    const side = s => poly(y => [cx + s * S * trunk(y), cy - S * y * cp], 0, 1.25, 20), foot = p.ell(cx, cy, S * trunk(0), S * trunk(0) * sp, 0, Math.PI);
    p.shape([...side(1).reverse(), ...foot, ...side(-1)], 1, { fill: CREAM });
    for (let i = 0; i < 9; i++) { const t = i * TAU / 9 + .2, a = .06 + hash(i) * .25, b = .62 + hash(i + 3) * .5; if (seen(t, .12)) p.line(poly(y => spot(t + .06 * Math.sin(y * 9 + i), trunk(y), y), a, b, 8), 5 + i, { w: lw * .6 }); }
    for (let i = 0; i < 7; i++) { const t = i * TAU / 7, x = spot(t, .86 + hash(i) * .25, 0); if (Math.abs(Math.sin(t + rot)) > .3) for (const d of [-1, 0, 1]) p.line([x, [x[0] + d * S * .06, x[1] - S * (.13 - Math.abs(d) * .04)]], 30 + i * 3 + d, { w: lw * .6 }); }

    // the nest
    const edge = s => poly(y => [cx + s * S * R(y), cy - S * y * cp], LOW, HIGH, 40);
    p.shape([...edge(1), ...edge(-1).reverse()], 2, { fill: "#f8e9df" });
    const HY = 2.16, HR = .5, inHole = (t, y) => { const d = ((t + Math.PI) % TAU + TAU) % TAU - Math.PI; return Math.hypot(d * R(y), y - HY) < HR + .12; };
    twigs.forEach((g, i) => {
      const run = []; for (let k = 0; k <= 6; k++) { const u = k / 6 - .5, y = Math.max(LOW + .02, Math.min(HIGH - .02, g.y + u * g.L * g.a + g.b * (1 - 4 * u * u))), t = g.t + u * g.L * 2 / Math.max(.45, R(g.y)); if (!seen(t, -.02) || inHole(t, y)) { if (run.length > 2) break; run.length = 0; continue; } run.push(at(t, y, g.off)); }
      if (run.length > 2) p.line(run, 500 + i, { w: lw * g.w });
    });
    for (let i = 0; i < 11; i++) { const t = i * TAU / 11 + .28, y = MID - .55 + hash(i + 40) * 1.35; if (seen(t, .1) && !inHole(t, y) && !(Math.abs(t - Math.PI) < .85)) { const [x, yy] = at(t, y, .04); p.leaf(x, yy, S * .3 * (.55 + .45 * face(t)), -.6 + hash(i + 7) * 5, 700 + i * 3, i % 2 ? CREAM : "#f0b1a4"); } }

    // picture pinned to the back
    let onTop;
    const P0 = Math.PI - .62, P1 = Math.PI + .62, Y0 = 1.56, Y1 = 2.5, skin = y => (t => spot(t, 1.27, y));
    if (face(Math.PI) > -.6) {
      const vis = []; for (let i = 0; i <= 28; i++) { const t = P0 + (P1 - P0) * i / 28; if (seen(t)) vis.push(t); }
      if (vis.length > 1) {
        const a = vis[0], b = vis[vis.length - 1];
        p.shape([...poly(skin(Y1), a, b), ...poly(skin(Y0), b, a)], 40, { fill: CREAM });
        // the picture itself goes on last, so no crayon flecks land on it
        onTop = () => {
          if (img) {
            const ia = P0 + .06, ib = P1 - .06, n = 40, ar = 1.42, ih = Math.min(img.height, img.width / ar), iw = ih * ar, sx = (img.width - iw) / 2, sy = (img.height - ih) * .35;
            for (let i = 0; i < n; i++) {
              const t0 = ia + (ib - ia) * i / n, t1 = ia + (ib - ia) * (i + 1) / n; if (!seen(t0) || !seen(t1)) continue;
              const [x0, y0] = skin(Y1 - .07)(t0), [x1] = skin(Y1 - .07)(t1), [, y1] = skin(Y0 + .09)(t0);
              if (x1 > x0) ctx.drawImage(img, sx + iw * i / n, sy, iw / n, ih, x0 - .4, y0, x1 - x0 + 1, y1 - y0);
            }
          }
          if (seen(Math.PI, .2)) p.gingham((u, v) => spot(Math.PI + (u - .5) * .32, 1.29, Y1 + .07 - v * .15), 6, 2, 44);
        };
      }
    }

    // front door: a round hole with someone in it
    const flat = off => ([x, y]) => at(x / R(HY), HY - y, off);
    if (face(0) > .05) {
      const ringed = Array.from({ length: 44 }, (_, i) => { const a = i / 44 * TAU; return flat(.02)([Math.cos(a) * (HR + .07), Math.sin(a) * (HR + .07)]); });
      const hole = Array.from({ length: 44 }, (_, i) => { const a = i / 44 * TAU; return flat(.01)([Math.cos(a) * HR, Math.sin(a) * HR]); });
      p.shape(ringed, 50, { fill: CREAM }); p.shape(hole, 51, { fill: "#d9735f" });
      ctx.save(); ctx.beginPath(); hole.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.clip();
      const peek = still.matches ? 0 : Math.max(0, Math.sin(bobT / 2600) - .82) * 1.6, tilt = still.matches ? 0 : Math.sin(bobT / 1900) * .05;
      p.squirrel(([x, y]) => flat(.05)([(x * Math.cos(tilt) - y * Math.sin(tilt)) * .82, (y * Math.cos(tilt) + x * Math.sin(tilt)) * .82 + .1 + peek]), 60, !still.matches && bobT % 3700 < 150);
      ctx.restore();
      for (const s of [-1, 1]) { p.shape(p.ell(s * .2, HR - .02, .095, .075).map(flat(.09)), 96 + s, { fill: "#f0b1a4", w: lw * .8 }); for (const f of [-.03, .03]) p.line([[s * .2 + f, HR], [s * .2 + f, HR + .05]].map(flat(.09)), 98 + s + f * 10, { w: lw * .5, amp: .3 }); }
    }
    // ribbon around the nest
    const BY = 1.42;
    p.gingham((u, v) => { const t = -rot - Math.PI / 2 + Math.PI * (u * 26 + ((rot / TAU * 52) % 2 + 2) % 2) / 26; return at(Math.min(t, -rot + Math.PI / 2 + .02), BY - v * .19, .05); }, 26, 3, 170);
    if (face(0) > -.1) {
      const q = ([x, y]) => spot(x / 1.12, 1.13 + Math.abs(x) * .12, BY - .1 - y);
      const loop = s => p.bez([0, 0], [s * .12, -.3, s * .5, -.42, s * .56, -.16], [s * .58, .1, s * .2, .12, 0, 0]);
      const hole = s => p.bez([s * .1, -.05], [s * .2, -.22, s * .42, -.28, s * .45, -.13], [s * .44, .02, s * .22, .03, s * .1, -.05]);
      const end = s => [...p.bez([0, .02], [s * .1, .2, s * .16, .4, s * .3, .58]), ...p.bez([s * .4, .5], [s * .28, .34, s * .18, .16, s * .06, 0])];
      const k = ([x, y]) => q([x * .82, y * .82]);
      for (const s of [-1, 1]) { p.shape(end(s).map(k), 180 + s, { fill: "#f0b1a4" }); p.shape(loop(s).map(k), 183 + s, { fill: "#eda193" }); p.shape(hole(s).map(k), 186 + s, { fill: "#f8e9df", w: lw * .7 }); }
      p.shape(p.ell(0, 0, .085, .075).map(q), 189, { fill: "#e58a79" });
    }
    br.filter(b => face(b.t) >= 0).forEach(b => branch(p, b));
    // tag on a string
    const T = .78;
    if (face(T) > .1) {
      const g = ([x, y]) => spot(T + x, 1.16 + y * .1, BY - .1 - y), c = Math.cos(.35), s = Math.sin(.35), r = (x, y) => [.1 + x * c + y * s, .16 - x * s + y * c];
      p.line(p.bez([0, 0], [.02, .06, .06, .1, .1, .18]).map(g), 195, { w: lw * .6 });
      p.shape([r(-.08, 0), r(.08, 0), r(.17, .1), r(.17, .58), r(-.17, .58), r(-.17, .1)].map(g), 196, { fill: CREAM });
      p.shape(p.ell(0, .09, .03).map(q => g(r(...q))), 197, { w: lw * .6, amp: .3 });
      p.shape(p.bez([0, .5], [-.22, .34, -.1, .18, 0, .3], [.1, .18, .22, .34, 0, .5]).map(q => g(r(...q))), 198, { fill: p.o.color, w: 1 });
    }
    p.flecks(W, H, dpr);
    onTop?.();
  }

  function size() { const b = canvas.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; dpr = Math.min(2, devicePixelRatio || 1); canvas.width = W * dpr; canvas.height = H * dpr; draw(); }
  new ResizeObserver(size).observe(canvas);

  let acc = 0;
  function tick(now) {
    const dt = Math.min(60, now - last || 16); last = now;
    if (canvas.offsetParent && !document.hidden) {
      acc += dt; bobT += dt;
      if (done) { opening = Math.min(1, opening + dt / 750); const u = 1 - (1 - opening) ** 3; rot = from + (to - from) * u; if (opening === 1) { const f = done; done = null; f(); } }
      else if (!drag) { vel += ((still.matches ? 0 : .00042) - vel) * .03; rot += vel * dt; }
      if (acc > 30) { acc = 0; const b = still.matches ? 0 : Math.floor(now / 260) % 3; boil = b; if (!still.matches || drag || opening || Math.abs(vel) > 1e-5) draw(); }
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
