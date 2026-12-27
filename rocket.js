/* The turning rocket on the home page. Drag it to spin it, press it to open it. */
function Rocket(canvas, photo) {
  const { pen, CREAM, TAU } = Crayon, ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let rot = -.55, vel = 0, W = 0, H = 0, dpr = 1, boil = 0, drag = null, opening = 0, from = 0, to = 0, done, last = 0, bobT = 0, img = null;
  const im = new Image(); im.onload = () => { img = im; draw(); }; if (photo) im.src = photo;

  const TOP = 2.5, TIP = 3.95, PITCH = .2, sp = Math.sin(PITCH), cp = Math.cos(PITCH);
  const R = y => y <= TOP ? .9 + .13 * Math.sin(Math.min(1, Math.max(0, y / TOP)) * Math.PI * .86) : .953 * Math.pow(Math.cos(Math.min(1, (y - TOP) / (TIP - TOP)) * Math.PI / 2), .82);
  let S = 100, cx = 0, cy = 0;
  // A spot on the rocket's skin: angle around it, height, and distance off the skin
  const at = (t, y, off = 0) => { const r = R(y) + off, a = t + rot; return [cx + S * r * Math.sin(a), cy - S * y * cp + S * r * Math.cos(a) * sp]; };
  const face = t => Math.cos(t + rot);

  function fin(p, t, id) {
    const a = t + rot, prof = [[.86, 1.02], [1.28, .62], [1.66, -.1], [1.6, -.44], [1.3, -.2], [.84, .1]], th = .055;
    const pt = (r, y, s) => { const x = r * Math.sin(a) + s * th * Math.cos(a), z = r * Math.cos(a) - s * th * Math.sin(a); return [cx + S * x, cy - S * y * cp + S * z * sp]; };
    const near = -Math.sin(a) > 0 ? 1 : -1, A = prof.map(q => pt(...q, -near)), B = prof.map(q => pt(...q, near));
    p.shape(A, id, { fill: CREAM });
    for (let i = 0; i < prof.length - 1; i++) p.shape([A[i], A[i + 1], B[i + 1], B[i]], id + i + 1, { fill: CREAM, w: p.o.w * .8 });
    p.shape(B, id + 8, { fill: CREAM });
    if (Math.abs(Math.sin(a)) > .35) p.line([pt(1.02, .62, near), pt(1.3, .28, near), pt(1.5, -.12, near)], id + 9, { w: p.o.w * .7 });
  }
  const poly = (f, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));

  function draw() {
    if (!W) return;
    const k = Math.min(W / 3.9, H / 5.15), z = 1 + opening * .12; S = k * z; cx = W / 2; cy = H * .5 + S * 1.68 + (still.matches ? 0 : Math.sin(bobT / 1300) * 5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const p = pen(ctx, { boil: boil * 101, w: Math.max(2.5, S / 32), amp: Math.max(1.1, S / 72) }), lw = p.o.w;
    const fins = [0, 1, 2, 3].map(i => Math.PI / 4 + i * Math.PI / 2).map((t, i) => [t, i, face(t)]).sort((a, b) => a[2] - b[2]);
    fins.filter(f => f[2] < 0).forEach(f => fin(p, f[0], 200 + f[1] * 20));

    // engine
    const e = (r, y, a0, a1) => p.ell(cx, cy - S * y * cp, S * r, S * r * sp, a0, a1);
    p.shape([...e(.66, -.34, 0, Math.PI), ...e(.46, 0, Math.PI, 0).map(q => q)], 90, { fill: CREAM });
    p.line(e(.58, -.2, .1, Math.PI - .1), 91, { w: lw * .7 });

    // hull
    const side = s => poly(y => [cx + s * S * R(y), cy - S * y * cp], 0, TIP, 40);
    p.shape([...side(1), ...side(-1).reverse(), ...e(R(0), 0, Math.PI, 0)], 1, { fill: CREAM });
    p.line(e(R(.13), .13, .03, Math.PI - .03), 2, { w: lw * .8 });
    p.line(e(R(TOP), TOP, 0, Math.PI), 3); p.line(e(R(TOP + .1), TOP + .1, .05, Math.PI - .05), 4, { w: lw * .7 });

    const seen = t => face(t) > -.06;
    // two ribbons running up the sides to the tip
    for (const [i, t0] of [Math.PI / 2, -Math.PI / 2].entries()) {
      const hw = y => .13 / Math.max(.16, R(y));
      p.gingham((u, v) => { const y = .13 + u * (TIP - .4), t = t0 + (v * 2 - 1) * hw(y); return seen(t) ? at(t, y, .012) : null; }, 44, 3, 20 + i * 4);
    }
    // photo taped to the back
    let onTop;
    const P0 = Math.PI - .74, P1 = Math.PI + .74, Y0 = 1.34, Y1 = 2.32;
    if (face(Math.PI) > -.7) {
      const c = t => Math.max(-1, Math.min(1, t)), vis = [];
      for (let i = 0; i <= 28; i++) { const t = P0 + (P1 - P0) * i / 28; if (seen(t)) vis.push(t); }
      if (vis.length > 1) {
        const a = vis[0], b = vis[vis.length - 1];
        p.shape([...poly(t => at(t, Y1, .02), a, b), ...poly(t => at(t, Y0, .02), b, a)], 40, { fill: CREAM });
        // the picture itself goes on last, so no crayon flecks land on it
        onTop = () => {
          if (img) {
            const ia = P0 + .07, ib = P1 - .07, n = 40, ar = 1.32, ih = Math.min(img.height, img.width / ar), iw = ih * ar, sx = (img.width - iw) / 2, sy = (img.height - ih) * .35;
            for (let i = 0; i < n; i++) {
              const t0 = ia + (ib - ia) * i / n, t1 = ia + (ib - ia) * (i + 1) / n; if (!seen(t0) || !seen(t1)) continue;
              const [x0, y0] = at(t0, Y1 - .07, .02), [x1] = at(t1, Y1 - .07, .02), [, y1] = at(t0, Y0 + .1, .02);
              if (x1 > x0) ctx.drawImage(img, sx + iw * i / n, sy, iw / n, ih, x0 - .4, y0, x1 - x0 + 1, y1 - y0);
            }
          }
          if (seen(Math.PI)) p.gingham((u, v) => at(Math.PI + (u - .5) * .34, Y1 + .06 - v * .15, .03), 6, 2, 44);
        };
      }
    }
    // porthole and doors on the front
    const disc = (t, y, r, off = .01) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, yy = y + r * Math.sin(a); return at(t + r * Math.cos(a) / R(y), yy, off); });
    if (face(0) > .06) {
      p.shape(disc(0, 1.86, .43), 50, { fill: CREAM }); p.shape(disc(0, 1.86, .33), 51, { fill: "#f6d9d0" });
      const st = p.star(0, 0, .19).map(([x, y]) => at(x / R(1.86), 1.86 - y, .02)); p.shape(st, 52, { fill: CREAM });
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39; p.shape(disc(.38 * Math.cos(a) / R(1.86), 1.86 + .38 * Math.sin(a), .012), 53, { w: lw * .6, amp: 0 }); }
      const dw = .42, arch = [at(-dw, .14), ...poly(y => at(-dw, y), .14, .62, 6), ...Array.from({ length: 14 }, (_, i) => { const a = Math.PI - i / 13 * Math.PI; return at(Math.cos(a) * dw, .62 + Math.sin(a) * .3); }), ...poly(y => at(dw, y), .62, .14, 6)];
      p.shape(arch, 60, { fill: CREAM }); p.line(poly(y => at(0, y), .14, .92, 10), 61);
      for (const s of [-1, 1]) p.shape(disc(s * .09, .5, .03), 62 + s, { w: lw * .7, amp: .4 });
    }
    // ribbon around the middle
    p.gingham((u, v) => { const t = -rot - Math.PI / 2 + Math.PI * (((u * 26 + ((rot / TAU * 52) % 2 + 2) % 2 - 0) / 26)); const tt = Math.min(t, -rot + Math.PI / 2 + .02); return at(tt, 1.2 - v * .2, .02); }, 26, 3, 70);
    // bow over the doors
    if (face(0) > -.1) {
      const q = ([x, y]) => at(x / 1.02, 1.1 - y, .05 + Math.abs(x) * .12);
      const loop = s => p.bez([0, 0], [s * .12, -.3, s * .5, -.42, s * .56, -.16], [s * .58, .1, s * .2, .12, 0, 0]);
      const hole = s => p.bez([s * .1, -.05], [s * .2, -.22, s * .42, -.28, s * .45, -.13], [s * .44, .02, s * .22, .03, s * .1, -.05]);
      const tail = s => [...p.bez([0, .02], [s * .1, .2, s * .16, .4, s * .3, .58]), ...p.bez([s * .4, .5], [s * .28, .34, s * .18, .16, s * .06, 0])];
      for (const s of [-1, 1]) { p.shape(tail(s).map(q), 80 + s, { fill: "#f0b1a4" }); p.shape(loop(s).map(q), 83 + s, { fill: "#eda193" }); p.shape(hole(s).map(q), 86 + s, { fill: CREAM, w: lw * .7 }); }
      p.shape(p.ell(0, 0, .085, .075).map(q), 89, { fill: "#e58a79" });
    }
    fins.filter(f => f[2] >= 0).forEach(f => fin(p, f[0], 200 + f[1] * 20));
    // tag on a string
    const T = 1.0;
    if (face(T) > -.05) {
      const g = ([x, y]) => at(T + x, 1.12 - y, .1 + y * .06);
      p.line(p.bez([0, 0], [.02, .1, .1, .1, .13, .2]).map(g), 95, { w: lw * .6 });
      const c = Math.cos(.45), s = Math.sin(.45), r = (x, y) => [.13 + x * c + y * s, .2 - x * s + y * c];
      p.shape([r(-.08, 0), r(.08, 0), r(.17, .1), r(.17, .62), r(-.17, .62), r(-.17, .1)].map(g), 96, { fill: CREAM });
      p.shape(p.ell(0, .09, .03).map(q => g(r(...q))), 97, { w: lw * .6, amp: .3 });
      p.shape(p.bez([0, .5], [-.22, .34, -.1, .18, 0, .3], [.1, .18, .22, .34, 0, .5]).map(q => g(r(...q))), 98, { fill: p.o.color, w: 1 });
    }
    // little bow and star at the tip
    const [tx, ty] = [cx, cy - S * (TIP - .03) * cp], c = Math.cos(rot) * .7 + (Math.cos(rot) < 0 ? -.3 : .3);
    for (const s of [-1, 1]) {
      p.line(p.bez([tx, ty], [tx + s * c * S * .16, ty - S * .3, tx + s * c * S * .52, ty - S * .28, tx + s * c * S * .46, ty - S * .1], [tx + s * c * S * .4, ty + S * .03, tx + s * c * S * .14, ty - S * .04, tx, ty]), 100 + s);
      p.line(p.bez([tx, ty], [tx + s * c * S * .06, ty + S * .1, tx + s * c * S * .1, ty + S * .24, tx + s * c * S * .16, ty + S * .36]), 103 + s);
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
