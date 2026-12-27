/* Draws the frames, windows and ribbons around your writing, and opens the rocket. */
{
  const { pen, CREAM, RED, INK, TAU } = Crayon;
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
    star(p, w, h) { p.shape(p.star(w / 2, h / 2 + 2, w * .4, .15), +(w * 7).toFixed(), { fill: CREAM, w: 2.6 }); },
    moon(p, w, h) { p.shape(p.bez([w * .62, h * .1], [w * .1, h * .12, w * .06, h * .82, w * .66, h * .9], [w * .36, h * .7, w * .36, h * .32, w * .62, h * .1]), 5, { fill: CREAM, w: 2.8 }); },
    nose(p, w, h) {
      const m = w / 2, a = 6, q = p.bez([a, h - 4], [a + w * .06, h * .5, m - w * .13, h * .28, m, h * .16], [m + w * .13, h * .28, w - a - w * .06, h * .5, w - a, h - 4]);
      p.shape(q, 1, { fill: CREAM, w: 4 });
      p.line(p.bez([a + 14, h - 5], [a + w * .1, h * .55, m - w * .1, h * .34, m, h * .22], [m + w * .1, h * .34, w - a - w * .1, h * .55, w - a - 14, h - 5]), 2, { w: 2.6 });
      const y = h * .69, r = Math.min(h * .15, 44); p.shape(p.ell(m, y, r), 3, { fill: CREAM }); p.shape(p.ell(m, y, r * .74), 4, { fill: "#f6d9d0" }); p.shape(p.star(m, y + 1, r * .48), 5, { fill: CREAM, w: 2.6 });
      const ty = h * .165, b = Math.min(w * .14, 70);
      for (const s of [-1, 1]) { p.line(p.bez([m, ty], [m + s * b * .3, ty - b * .75, m + s * b * 1.1, ty - b * .7, m + s * b, ty - b * .2], [m + s * b * .8, ty + b * .1, m + s * b * .3, ty - b * .08, m, ty]), 6 + s, { w: 4 }); p.line(p.bez([m, ty], [m + s * b * .1, ty + b * .3, m + s * b * .2, ty + b * .5, m + s * b * .34, ty + b * .85]), 10 + s, { w: 3.6 }); }
    },
    hull(p, w, h) {
      p.shape([[6, 3], [w - 6, 3], [w - 8, h * .5], [w - 5, h - 3], [6, h - 3], [8, h * .5]], 1, { fill: "#f5f2ea", w: 4, amp: 2.4 });
    },
    flapL(p, w, h) { p.shape([[w - 2, 6], [w - 2, h - 8], [5, h - 3 + 0], [8, h * .5], [4, 36]], 2, { fill: CREAM, w: 4, amp: 2.4 }); },
    flapR(p, w, h) { p.shape([[2, 6], [2, h - 8], [w - 5, h - 3], [w - 8, h * .5], [w - 4, 36]], 3, { fill: CREAM, w: 4, amp: 2.4 }); },
    ribbon(p, w, h) { p.gingham((u, v) => [3 + u * (w - 6), 4 + v * (h - 8) + Math.sin(u * 9) * 1.2], Math.round(w / ((h - 8) / 3)), 3, 5); },
    base(p, w, h) {
      const m = w / 2, l = w * .088, r = w - l;
      p.shape([[l, 3], [r, 3], [r - w * .05, h * .3], [l + w * .05, h * .3]], 1, { fill: CREAM, w: 4 }); p.line([[l + 8, h * .12], [r - 8, h * .12]], 2, { w: 2.8 });
      p.shape([[m - w * .12, h * .32], [m + w * .12, h * .32], [m + w * .17, h * .52], [m - w * .17, h * .52]], 3, { fill: CREAM, w: 4 });
      for (const s of [-1, 1]) { const X = x => m + s * x, b = w * .4; p.shape([[X(b - 8), 4], [X(b + w * .045), h * .14], [X(w * .49), h * .44], [X(w * .488), h * .72], [X(w * .42), h * .54], [X(b - w * .06), h * .44]], 4 + s, { fill: CREAM, w: 4 }); p.line([[X(b + w * .01), h * .14], [X(w * .445), h * .38], [X(w * .46), h * .56]], 8 + s, { w: 2.8 }); }
      const c = [[-.36, .86, .07], [-.24, .77, .08], [-.1, .7, .085], [.06, .69, .09], [.2, .76, .08], [.34, .85, .075]];
      c.forEach(([x, y, q], i) => p.shape(p.ell(m + x * w, y * h, q * w, q * w * .8), 20 + i, { fill: CREAM, w: 3.6 }));
      ctxFill(p, m, w, h);
    },
    // frame around a photo on a reading page
    frame(p, w, h) { p.shape(p.rect(7, 13, w - 14, h - 20), 1, { w: 7, amp: 2.6 }); p.gingham((u, v) => [w / 2 - 52 + u * 104, 3 + v * 26 + u * 4 - 2], 12, 3, 9); },
    sheet(p, w, h) { p.shape(p.rect(6, 6, w - 12, h - 12), 1, { fill: CREAM, w: 4, amp: 2.4 }); },
    curl(p, w, h) { const y = h / 2; p.line(p.bez([w * .06, y], [w * .02, y - 9, w * .12, y - 11, w * .12, y], [w * .12, y + 12, w * .32, y + 8, w * .44, y]), 1, { w: 2.6 }); p.line(p.bez([w * .94, y], [w * .98, y - 9, w * .88, y - 11, w * .88, y], [w * .88, y + 12, w * .68, y + 8, w * .56, y]), 2, { w: 2.6 }); p.shape(p.star(w / 2, y + 1, 8, .1), 3, { fill: color, w: 1.5, amp: .4 }); },
    shutter(p, w, h, el) {
      const s = el.dataset.side === "r", rd = el.dataset.round;
      if (rd) { p.shape(s ? [[2, 3], ...p.ell(2, h / 2, w - 4, h / 2 - 4, -Math.PI / 2, Math.PI / 2), [2, h - 3]] : [[w - 2, 3], ...p.ell(w - 2, h / 2, w - 4, h / 2 - 4, -Math.PI / 2, -Math.PI * 1.5), [w - 2, h - 3]], 2, { fill: CREAM, w: 3 }); return; }
      p.shape(p.rect(2, 2, w - 4, h - 4), 1 + s, { fill: CREAM, w: 3 }); p.line([[3, h * .46], [w - 3, h * .46]], 5 + s, { w: 2.8 });
    },
    window(p, w, h, el) {
      const k = +el.dataset.kind, ctx = p.ctx, x0 = w * .16, x1 = w * .84, y0 = h * .2, y1 = h * .84, m = w / 2;
      const hole = f => { ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "#000"; const q = f; ctx.beginPath(); q.forEach((a, i) => i ? ctx.lineTo(...a) : ctx.moveTo(...a)); ctx.closePath(); ctx.fill(); ctx.restore(); };
      const box = p.rect(x0, y0, x1 - x0, y1 - y0);
      const cut = q => { hole(q); p.shape(q, 9, { w: 3.2 }); };
      const sill = () => { p.shape(p.rect(w * .05, y1 + 2, w * .9, h * .055), 11, { fill: CREAM }); p.shape(p.rect(w * .14, y1 + 2 + h * .055, w * .1, h * .035), 12, { fill: CREAM, w: 2.8 }); p.shape(p.rect(w * .76, y1 + 2 + h * .055, w * .1, h * .035), 13, { fill: CREAM, w: 2.8 }); };
      const flower = (x, y, s, i) => { p.line([[x, y], [x + s * 3, y - 15], [x - s * 2, y - 30]], i, { w: 2.6, amp: 1 }); p.shape(p.ell(x + s * 8, y - 14, 6, 3, 0, TAU, -.6 * s), i + 1, { fill: p.o.color, w: 1.4, amp: .5 }); for (let a = 0; a < 5; a++) p.shape(p.ell(x - s * 2 + Math.cos(a * 1.26) * 5.5, y - 35 + Math.sin(a * 1.26) * 5.5, 4.4), i + 2 + a, { fill: p.o.color, w: 1.2, amp: .4 }); p.shape(p.ell(x - s * 2, y - 35, 2.6), i + 8, { fill: CREAM, w: .1, amp: 0, stroke: null }); };
      if (k === 0) { // arch with a fan
        const ry = h * .135, arch = (g, t) => [[x0 - g, y1], [x0 - g, y0], ...p.ell(m, y0, (x1 - x0) / 2 + g, ry + g, Math.PI, TAU), [x1 + g, y0], [x1 + g, y1]];
        p.shape(arch(w * .06), 1, { fill: CREAM }); p.shape([[x0, y0], ...p.ell(m, y0, (x1 - x0) / 2, ry, Math.PI, TAU)], 2, { fill: CREAM, w: 3 });
        for (const a of [-1, 0, 1]) p.shape(p.ell(m + a * w * .13, y0 - ry * (a ? .4 : .5), w * .055, ry * .4, 0, TAU, a * .85), 4 + a, { fill: CREAM, w: 2.8 });
        cut(box); sill();
      } else if (k === 1) { // porthole
        const r = w * .34, cy = (y0 + y1) / 2; p.shape(p.ell(m, cy, r + w * .09), 1, { fill: CREAM }); for (let i = 0; i < 10; i++) p.shape(p.ell(m + Math.cos(i * TAU / 10) * (r + w * .046), cy + Math.sin(i * TAU / 10) * (r + w * .046), 2.4), 20 + i, { fill: p.o.color, w: 1, amp: .3 });
        cut(p.ell(m, cy, r));
      } else if (k === 2) { // columns and a star plaque
        p.shape(p.rect(x0 - w * .075, y0, x1 - x0 + w * .15, y1 - y0), 1, { fill: CREAM }); cut(box);
        for (const s of [0, 1]) { const x = s ? x1 : x0 - w * .075; p.shape(p.rect(x - 2, y0 + h * .13, w * .075 + 4, h * .03), 4 + s, { fill: CREAM, w: 2.8 }); }
        p.shape(p.rect(w * .04, h * .105, w * .92, h * .09), 2, { fill: CREAM }); p.shape(p.ell(m, h * .15, w * .15, h * .055), 3, { fill: CREAM, w: 2.8 }); p.shape(p.star(m, h * .152, h * .03), 7, { fill: p.o.color, w: 1, amp: .3 }); sill();
      } else if (k === 3) { // wavy top, flowers on the sill
        p.shape([[x0 - w * .07, y1], ...p.bez([x0 - w * .07, y0 - h * .07], [w * .3, y0 - h * .12, w * .4, y0 - h * .02, m, y0 - h * .03], [w * .6, y0 - h * .02, w * .7, y0 - h * .12, x1 + w * .07, y0 - h * .07]), [x1 + w * .07, y1]], 1, { fill: CREAM }); cut(box); sill(); el.flowers = 1;
        flower(w * .1, y1 + 2, 1, 40); flower(w * .9, y1 + 2, -1, 60);
      } else if (k === 4) { // gingham awning
        p.shape(p.rect(x0 - w * .06, y0, x1 - x0 + w * .12, y1 - y0), 1, { fill: CREAM }); cut(box); sill();
        const T = h * .09, B = h * .235; p.gingham((u, v) => [w * .1 + u * w * .8 + (u - .5) * v * w * .16, T + v * (B - T)], 14, 4, 30);
        for (let i = 0; i < 7; i++) { const a = w * .02 + i * w * .96 / 7, d = w * .96 / 7; p.shape([[a, B], ...p.ell(a + d / 2, B, d / 2, h * .032, Math.PI, 0), [a + d, B]], 34 + i, { fill: i % 2 ? CREAM : "#eda193", w: 2.6, amp: .7 }); }
      } else { // plain frame with a heart
        p.shape(p.rect(x0 - w * .07, y0 - h * .05, x1 - x0 + w * .14, y1 - y0 + h * .09), 1, { fill: CREAM }); cut(box);
        for (const [a, b, c, d] of [[x0, y0, -1, -1], [x1, y0, 1, -1], [x0, y1, -1, 1], [x1, y1, 1, 1]]) p.line([[a, b], [a + c * w * .07, b + d * h * .045]], 5 + a, { w: 2.8 });
        const hy = y0 - h * .05; p.shape(p.bez([m, hy + 14], [m - 34, hy - 8, m - 14, hy - 26, m, hy - 10], [m + 14, hy - 26, m + 34, hy - 8, m, hy + 14]), 8, { fill: "#eda193", w: 3 });
      }
    }
  };
  function ctxFill(p, m, w, h) { const c = p.ctx; c.fillStyle = CREAM; p.shape([...p.bez([m - w * .3, h * .925], [m - w * .12, h * .965, m + w * .1, h * .965, m + w * .28, h * .925]), [m + w * .28, h * .8], [m + w * .07, h * .75], [m - w * .11, h * .75], [m - w * .3, h * .8]], 42, { fill: CREAM, stroke: null }); p.line(p.bez([m - w * .3, h * .925], [m - w * .12, h * .965, m + w * .1, h * .965, m + w * .28, h * .925]), 42, { w: 3.6 }); p.line(p.bez([m - w * .2, h * .84], [m - w * .16, h * .78, m - w * .1, h * .8, m - w * .09, h * .86]), 40, { w: 3 }); p.line(p.bez([m + w * .08, h * .82], [m + w * .12, h * .76, m + w * .19, h * .79, m + w * .19, h * .85]), 41, { w: 3 }); }

  const paint = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || (el._w === w && el._h === h)) return; el._w = w; el._h = h;
    const d = Math.min(2, devicePixelRatio || 1, 8000 / h); el.width = w * d; el.height = h * d;
    const ctx = el.getContext("2d"); ctx.setTransform(d, 0, 0, d, 0, 0);
    const p = pen(ctx, { color: el.dataset.ink === "red" ? RED : color, w: 3.4 }); p.ctx = ctx; draws[el.dataset.draw](p, w, h, el); p.flecks(w, h, d);
  };
  const ro = new ResizeObserver(es => es.forEach(e => paint(e.target)));
  document.querySelectorAll("canvas[data-draw]").forEach(c => ro.observe(c));

  // Shutters swing open while a window is near the middle of the screen
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("ajar", e.isIntersecting)), { rootMargin: "-22% 0px -26% 0px" });
  document.querySelectorAll(".window").forEach(a => io.observe(a));

  // ----- opening and closing the rocket (home page only) -----
  const hero = document.querySelector(".hero");
  if (hero) {
    const cv = hero.querySelector(".rocket"), rocket = window.rocket = Rocket(cv, cv.dataset.photo);
    const show = open => { root.classList.toggle("open", open); scrollTo(0, 0); if (!open) rocket.reset(); };
    const isOpen = () => location.hash === "#open";
    let busy = false;
    const open = e => { e?.preventDefault(); if (busy) return; busy = true; hero.classList.add("leaving"); rocket.open(() => { busy = false; hero.classList.remove("leaving"); location.hash = "open"; show(true); }); };
    cv.addEventListener("open", open);
    hero.querySelector(".cta").addEventListener("click", open);
    addEventListener("hashchange", () => show(isOpen()));
    show(isOpen());
  }
}
