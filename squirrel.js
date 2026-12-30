/* The squirrel of the house, drawn from his own photos. Squirrel(p) gives his poses; scenes are the twelve places he was caught in.
   m() places a drawing: it turns a point of the drawing into a point on the page. y runs down. */
const Squirrel = p => {
  const { ctx, o, shape, line, ell, bez, rect, gingham } = p, { hash, CREAM, TAU } = Crayon;
  const COAT = "#c8a07c", BACK = "#a77f5e", DARK = "#563727", PALE = "#f6e3c3", EAR = "#ec9f7c", NOSE = "#c4705f";
  const at = (m, x, y, s = 1, r = 0, fx = 1) => { const c = Math.cos(r) * s, n = Math.sin(r) * s; return ([a, b]) => m([x + a * fx * c - b * n, y + a * fx * n + b * c]); };
  const w = k => o.w * k, size = m => { const a = m([0, 0]), b = m([1, 0]), c = m([0, 1]); return Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1])); };
  const clip = (q, f) => { ctx.save(); ctx.beginPath(); q.forEach((a, i) => i ? ctx.lineTo(...a) : ctx.moveTo(...a)); ctx.closePath(); ctx.clip(); f(); ctx.restore(); };
  // loose hairs, drawn plainly so there can be plenty of them
  const hair = (a, b, color, k) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineCap = "round"; ctx.strokeStyle = color; ctx.lineWidth = w(k); ctx.stroke(); };
  // a patch of fur: fill, outline, then grizzled hairs lying in direction dir(x, y)
  function fur(m, q, id, { n = 60, dir = () => 0, len = .1, fill = COAT, edge = .8 } = {}) {
    const Q = q.map(m); shape(Q, id, { fill, w: w(edge), amp: o.amp * .4 });
    const xs = q.map(a => a[0]), ys = q.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    clip(Q, () => { for (let i = 0; i < n; i++) { const x = x0 + hash(id + i * 1.31) * (x1 - x0), y = y0 + hash(id + i * 2.17 + .5) * (y1 - y0), a = dir(x, y) + (hash(id + i + .3) - .5) * .7, L = len * (.6 + hash(id + i + .8) * .8); hair(m([x, y]), m([x + Math.cos(a) * L, y + Math.sin(a) * L]), [DARK, BACK, PALE, DARK, BACK][i % 5], i % 5 === 2 ? .42 : .36); } });
  }
  // a brush of a tail along a path
  function tail(m, path, hw, id, n = 150) {
    const N = path.length - 1, L = [], R = [], nor = i => { const a = path[Math.max(0, i - 1)], b = path[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const wide = u => hw * (.55 + .45 * Math.sin(Math.min(1, u * 1.25) * Math.PI * .6)) * (u > .86 ? Math.sqrt(Math.max(0, 1 - ((u - .86) / .15) ** 2)) : 1);
    path.forEach((c, i) => { const [a, b] = nor(i), k = wide(i / N) * (1 + (i % 2 ? .08 : -.05)); L.push([c[0] - b * k, c[1] + a * k]); R.push([c[0] + b * k, c[1] - a * k]); });
    shape([...L, ...R.reverse()].map(m), id, { fill: BACK, w: w(.6), amp: o.amp * .4 });
    for (let i = 0; i < n; i++) { const u = hash(id + i * 1.7), j = Math.min(N, Math.round(u * N)), c = path[j], [a, b] = nor(j), s = hash(id + i + .4) * 2 - 1, k = wide(u), e = k * (.5 + hash(id + i + .7) * .45), x = c[0] - b * s * k * .85, y = c[1] + a * s * k * .85, d = s * .9; hair(m([x, y]), m([x + (a * .8 - b * d) * e, y + (b * .8 + a * d) * e]), [DARK, PALE, COAT, DARK, PALE, "#d98f5f"][i % 6], i % 6 === 1 ? .5 : .42); }
  }
  // one long side stripe: dark, pale, dark
  const stripes = (m, q, k, id) => { const off = d => q.map(([x, y]) => m([x, y + d])); for (const d of [-1, 1]) line(off(d * k), id + d, { stroke: DARK, w: size(m) * k * 1.15, amp: .5 }); line(off(0), id + 3, { stroke: PALE, w: size(m) * k * .75, amp: .4 }); };
  function eye(m, id, shut) {
    if (shut) { shape(ell(0, 0, .1, .075).map(m), id, { fill: PALE, stroke: null, amp: .2 }); line(bez([-.085, -.01], [-.04, .045, .04, .045, .085, -.01]).map(m), id + 1, { stroke: DARK, w: w(.9), amp: .2 }); return; }
    shape(bez([-.12, .01], [-.09, -.1, .06, -.13, .115, -.02], [.1, .1, -.07, .12, -.12, .01]).map(m), id, { fill: PALE, stroke: null, amp: .2 });
    shape(bez([-.085, .01], [-.06, -.075, .05, -.09, .083, -.01], [.07, .075, -.05, .085, -.085, .01]).map(m), id + 1, { fill: "#2b1b16", stroke: null, amp: .1 }); shape(ell(.02, -.032, .021).map(m), id + 2, { fill: CREAM, stroke: null, amp: 0 });
  }
  const whiskers = (m, list, id) => list.forEach((c, i) => line(bez(...c).map(m), id + i, { stroke: DARK, w: w(.3), amp: .2 }));

  // his face, looking at you: broad flat head, round ears out to the sides, eyes far apart, pale muzzle
  function face(m, id, { shut, look = 0 } = {}) {
    for (const s of [-1, 1]) {
      const f = q => q.map(([x, y]) => m([x * s, y]));
      shape(f(bez([.2, -.33], [.22, -.52, .33, -.63, .44, -.6], [.53, -.55, .49, -.3, .35, -.2])), id + 1 + s, { fill: COAT, w: w(.8), amp: o.amp * .4 });
      shape(f(bez([.27, -.32], [.28, -.45, .35, -.55, .42, -.53], [.47, -.48, .43, -.32, .35, -.25])), id + 5 + s, { fill: EAR, stroke: null, amp: .3 });
    }
    const h = bez([0, -.42], [.2, -.43, .33, -.35, .37, -.16], [.43, .02, .37, .15, .27, .24], [.2, .36, .13, .43, 0, .43]);
    fur(m, [...h, ...h.map(([x, y]) => [-x, y]).reverse()], id + 9, { n: 90, len: .075, dir: x => -Math.PI / 2 + x * 1.6 });
    const z = bez([0, .1], [.07, .1, .1, .15, .2, .2], [.22, .32, .1, .415, 0, .415]);
    shape([...z, ...z.map(([x, y]) => [-x, y]).reverse()].map(m), id + 10, { fill: PALE, stroke: null, amp: .3 });
    for (const s of [-1, 1]) eye(at(m, s * .255, -.05, 1, s * 1.05, s), id + 20 + s * 4, shut);
    shape(bez([-.075, .19], [-.05, .13, .05, .13, .075, .19], [.06, .25, .02, .265, 0, .265], [-.02, .265, -.06, .25, -.075, .19]).map(m), id + 30, { fill: NOSE, stroke: DARK, w: w(.4), amp: .2 });
    line([[0, .265], [0, .315]].map(m), id + 31, { stroke: DARK, w: w(.45), amp: .1 }); line(bez([-.1, .325], [-.05, .355, -.02, .345, 0, .315], [.02, .345, .05, .355, .1, .325]).map(m), id + 32, { stroke: DARK, w: w(.45), amp: .1 });
    for (const s of [-1, 1]) whiskers(m, [[[s * .13, .24], [s * .3, .18, s * .45, .14, s * .62, .02]], [[s * .13, .27], [s * .3, .25, s * .48, .25, s * .66, .18]], [[s * .12, .3], [s * .28, .33, s * .44, .37, s * .58, .38]]], id + 40 + s * 4);
  }
  // his head from the side, nose to the right
  function profile(m, id, { shut } = {}) {
    shape(bez([-.16, -.3], [-.14, -.42, -.09, -.48, -.03, -.47], [.02, -.42, 0, -.34, -.03, -.27]).map(m), id, { fill: EAR, w: w(.7), amp: .3 });
    fur(m, bez([-.52, -.08], [-.42, -.28, -.2, -.36, .02, -.3], [.22, -.24, .4, -.1, .53, .03], [.58, .08, .56, .15, .5, .17], [.44, .23, .3, .25, .18, .25], [0, .3, -.2, .36, -.46, .32], [-.56, .2, -.58, .04, -.52, -.08]), id + 1, { n: 80, len: .08, dir: (x, y) => Math.PI + y * 1.4 });
    shape(bez([.5, .16], [.42, .08, .28, .1, .14, .18], [-.04, .22, -.22, .2, -.36, .3], [-.1, .33, .06, .27, .2, .245], [.34, .245, .45, .22, .5, .16]).map(m), id + 2, { fill: PALE, stroke: null, amp: .3 });
    shape(bez([-.4, -.16], [-.48, -.38, -.4, -.56, -.27, -.57], [-.12, -.55, -.11, -.32, -.19, -.17], [-.26, -.1, -.36, -.1, -.4, -.16]).map(m), id + 3, { fill: COAT, w: w(.8), amp: .4 }); shape(bez([-.34, -.2], [-.4, -.36, -.35, -.48, -.27, -.49], [-.19, -.46, -.18, -.32, -.24, -.2]).map(m), id + 4, { fill: EAR, stroke: null, amp: .3 });
    eye(at(m, .1, -.08, 1.05, .15), id + 6, shut);
    shape(ell(.515, .055, .045, .042).map(m), id + 10, { fill: NOSE, stroke: DARK, w: w(.4), amp: .2 }); line(bez([.52, .12], [.46, .17, .38, .16, .32, .17]).map(m), id + 11, { stroke: DARK, w: w(.45), amp: .2 });
    whiskers(m, [[[.4, .1], [.48, .02, .56, -.08, .62, -.2]], [[.4, .12], [.52, .12, .64, .08, .76, .02]], [[.38, .14], [.5, .22, .6, .26, .7, .28]]], id + 12);
  }
  // his head from above, nose to the right
  function crown(m, id, { shut } = {}) {
    for (const s of [-1, 1]) { shape(bez([-.36, s * .24], [-.42, s * .4, -.32, s * .5, -.2, s * .46], [-.12, s * .4, -.12, s * .3, -.16, s * .24]).map(m), id + s, { fill: EAR, w: w(.8), amp: .4 }); }
    const h = bez([-.5, 0], [-.52, .24, -.3, .32, -.1, .275], [.12, .24, .3, .15, .44, .11], [.53, .1, .56, .05, .56, 0]);
    fur(m, [...h, ...h.map(([x, y]) => [x, -y]).reverse()], id + 14, { n: 90, len: .08, dir: (x, y) => Math.PI + y * -1.5 });
    for (const s of [-1, 1]) eye(at(m, .08, s * .19, .95, s * .4), id + 20 + s * 4, shut);
    shape(bez([.38, .1], [.5, .11, .56, .06, .56, 0], [.56, -.06, .5, -.11, .38, -.1], [.42, -.04, .42, .04, .38, .1]).map(m), id + 28, { fill: PALE, stroke: null, amp: .2 }); shape(ell(.545, 0, .035, .05).map(m), id + 29, { fill: NOSE, stroke: DARK, w: w(.4), amp: .1 });
    for (const s of [-1, 1]) whiskers(m, [[[.38, s * .1], [.4, s * .2, .42, s * .3, .38, s * .42]], [[.42, s * .1], [.48, s * .2, .54, s * .28, .56, s * .38]]], id + 32 + s * 3);
  }
  // a hand with long fingers, pointing down
  function paw(m, id) { shape(bez([-.08, -.02], [-.09, -.14, .09, -.14, .08, -.02]).map(m), id, { fill: COAT, w: w(.6), amp: .3 }); for (const [i, x] of [-.07, -.024, .024, .07].entries()) shape(ell(x * 1.15, .03 - Math.abs(x) * .3, .022, .06).map(m), id + 1 + i, { fill: PALE, w: w(.5), amp: .2 }); }

  // lying flat with his chin down, seen from the side. Belly on y = 0, about 3.4 long
  function lying(m, id, k = {}) {
    tail(m, bez(...(k.tail || [[-1.0, -.24], [-1.4, -.16, -1.6, .02, -1.95, -.06], [-2.15, -.1, -2.25, -.16, -2.4, -.12]])), .17, id);
    fur(m, bez([-1.16, -.1], [-1.14, -.5, -.8, -.74, -.42, -.7], [-.1, -.66, .2, -.5, .5, -.48], [.64, -.4, .62, -.1, .5, .02], [.1, .06, -.7, .06, -1.0, .03], [-1.1, .02, -1.16, -.02, -1.16, -.1]), id + 10, { n: 150, len: .11, dir: (x, y) => Math.PI - .25 - x * .15 });
    stripes(m, bez([-.72, -.46], [-.45, -.53, -.2, -.44, .14, -.26]), .05, id + 12);
    line(bez([-.98, -.05], [-.98, -.3, -.7, -.4, -.52, -.22], [-.46, -.12, -.5, -.02, -.58, .02]).map(m), id + 16, { w: w(.6) });
    shape(bez([.1, -.02], [.06, -.24, .22, -.36, .38, -.28], [.5, -.2, .48, -.02, .42, .03], [.3, .06, .16, .05, .1, -.02]).map(m), id + 17, { fill: COAT, w: w(.7) });
    profile(at(m, .82, -.24, .82, .05), id + 20, k); paw(at(m, .36, .06, .9), id + 50);
  }
  // stretched out, seen from above, nose to the right. About 3.6 long
  function flat(m, id, k = {}) {
    tail(m, bez([-.95, 0], [-1.3, .02, -1.6, -.08, -2.1, .02]), .24, id, 190);
    for (const s of [-1, 1]) { shape(bez([-.72, s * .3], [-.6, s * .52, -.36, s * .5, -.3, s * .3]).map(m), id + 2 + s, { fill: COAT, w: w(.7) }); shape(bez([.42, s * .2], [.5, s * .4, .6, s * .46, .7, s * .47], [.72, s * .42, .62, s * .36, .58, s * .18]).map(m), id + 5 + s, { fill: COAT, w: w(.7) }); paw(at(m, .73, s * .46, .85, -Math.PI / 2), id + 130 + s * 7); }
    const b = bez([-1.02, 0], [-1.0, .3, -.8, .42, -.55, .37], [-.3, .33, -.1, .27, .12, .27], [.4, .3, .6, .26, .72, .2], [.8, .14, .8, .06, .8, 0]);
    fur(m, [...b, ...b.map(([x, y]) => [x, -y]).reverse()], id + 10, { n: 190, len: .11, dir: (x, y) => Math.PI + y * -.6 });
    for (const s of [-1, 1]) stripes(m, bez([-.42, s * .22], [-.2, s * .2, .05, s * .17, .34, s * .19]), .032, id + 14 + s * 4);
    shape(ell(-.02, 0, .13, .08).map(m), id + 24, { fill: DARK, stroke: null, amp: o.amp * .8 });
    crown(at(m, 1.12, k.turn ? .1 : 0, .8, k.turn || 0), id + 30, k);
  }
  // sitting up and facing you, tail along the shelf. Feet on y = 0, about 1.5 tall
  function facing(m, id, k = {}) {
    tail(m, bez([.3, -.17], [.7, -.3, 1.1, -.12, 1.75, -.22]), .19, id, 170);
    fur(m, bez([.05, -.78], [.4, -.76, .56, -.44, .52, -.12], [.5, .02, .3, .02, .1, .01]), id + 8, { n: 70, dir: () => 1.9 }); stripes(m, bez([.3, -.68], [.42, -.56, .46, -.4, .45, -.24]), .03, id + 10);
    fur(m, bez([-.3, -.86], [-.46, -.6, -.4, -.3, -.34, -.02], [-.1, .02, .1, .02, .26, -.02], [.34, -.3, .4, -.6, .28, -.86]), id + 14, { n: 90, dir: x => 1.57 - x * .6 });
    shape(bez([-.16, -.78], [-.24, -.5, -.18, -.2, -.1, -.03], [0, 0, .08, 0, .13, -.03], [.18, -.2, .22, -.5, .16, -.78]).map(m), id + 15, { fill: PALE, stroke: null });
    for (const s of [-1, 1]) { fur(m, bez([s * .36, -.6], [s * .42, -.4, s * .36, -.2, s * .33, -.03], [s * .28, 0, s * .22, 0, s * .19, -.03], [s * .2, -.24, s * .17, -.4, s * .15, -.56]), id + 18 + s, { n: 26, dir: () => 1.57 }); paw(at(m, s * .27, .0, 1), id + 24 + s * 7); }
    paw(at(m, .5, .0, .9), id + 40);
    face(at(m, -.02, -1.08, .92, -.03), id + 50, k);
  }
  // hunched over his dinner, seen from the side. Feet on y = 0, about 1.3 tall
  function eating(m, id, k = {}) {
    tail(m, bez([-.62, -.2], [-.94, -.02, -1.26, -.02, -1.26, -.36], [-1.26, -.66, -1.1, -.8, -1.12, -1.1]), .2, id, 200);
    fur(m, bez([-.78, -.2], [-.86, -.7, -.5, -1.02, -.1, -.98], [.2, -.94, .36, -.76, .34, -.5], [.32, -.2, .1, .02, -.2, .02], [-.5, .03, -.74, .02, -.78, -.2]), id + 10, { n: 160, len: .11, dir: (x, y) => 2.6 - x * .5 });
    stripes(m, bez([-.6, -.6], [-.45, -.76, -.2, -.72, .02, -.54]), .045, id + 12);
    line(bez([-.7, -.12], [-.66, -.44, -.36, -.54, -.18, -.34], [-.08, -.2, -.14, -.06, -.24, 0]).map(m), id + 16, { w: w(.6) }); shape(bez([-.4, .02], [-.3, -.06, -.02, -.07, .08, -.02], [.1, .03, .04, .05, -.02, .05], [-.2, .05, -.32, .05, -.4, .02]).map(m), id + 17, { fill: COAT, w: w(.6) });
    profile(at(m, .36, -.78, .8, .42), id + 20, k);
    fur(m, bez([.12, -.48], [.26, -.56, .42, -.44, .56, -.34], [.62, -.3, .58, -.22, .52, -.24], [.36, -.26, .2, -.26, .12, -.3]), id + 50, { n: 24, dir: () => .5 }); paw(at(m, .6, -.26, .9, -1), id + 52);
  }
  // fast asleep in a ball, tail over everything. About 2 across, centre at 0, 0
  function curled(m, id, breath = 0) {
    const b = 1 + breath * .02;
    fur(m, ell(.12, 0, .82 * b, .68 * b), id, { n: 190, len: .13, dir: (x, y) => Math.atan2(y, x - .1) + 1.7 });
    stripes(m, bez([.1, -.5], [.44, -.54, .72, -.3, .76, .06]), .05, id + 4);
    tail(m, bez([.6, .5], [.1, .74, -.5, .6, -.68, .2], [-.86, -.22, -.6, -.58, -.12, -.56], [.02, -.56, .12, -.5, .2, -.42]), .29, id + 10, 420);
  }

  // ----- things around the house. b() is a box 500 wide and 360 tall, standing on its bottom edge -----
  const WOOD = "#dba77f", PLUM = "#a593a8", LILAC = "#c3b1e0", LIME = "#c9d66e", BLUE = "#7fa9e0";
  const box = (b, x, y, W, H, id, fill, k) => shape(rect(x, y, W, H).map(b), id, { fill, ...k }), ln = (b, q, id, k) => line(q.map(b), id, k), sh = (b, q, id, fill, k) => shape(q.map(b), id, { fill, ...k });
  const grain = (b, x, y, W, H, id, n = 5) => { for (let i = 0; i < n; i++) { const a = x + hash(id + i) * W * .5, c = y + H * (i + .6) / n; ln(b, bez([a, c], [a + W * .15, c - 3, a + W * .3, c + 3, a + W * (.3 + hash(id + i + .5) * .2), c]), id + i, { w: w(.4), stroke: "#b06f4c" }); } };
  // knitted cloth: rows of little v stitches inside an outline
  const knit = (b, q, id, fill, ink, step = 15) => { sh(b, q, id, fill); const xs = q.map(a => a[0]), ys = q.map(a => a[1]); clip(q.map(b), () => { for (let y = Math.min(...ys), j = 0; y < Math.max(...ys); y += step * .8, j++) for (let x = Math.min(...xs) + (j % 2) * step / 2; x < Math.max(...xs); x += step) { hair(b([x, y]), b([x + step * .28, y + step * .5]), ink, .35); hair(b([x + step * .56, y]), b([x + step * .28, y + step * .5]), ink, .35); } }); };
  const curtain = (b, x, W, n, top, id) => { for (let i = 0; i < n; i++) { const a = x + W * i / n, d = W / n, y = top + hash(id + i) * 5; sh(b, [...bez([a, 372], [a + 3, 250, a - 2, 160, a + 2, y + 16], [a + 5, y - 4, a + d - 5, y - 4, a + d - 2, y + 16], [a + d + 2, 160, a + d - 3, 250, a + d, 372])], id + i, PLUM); ln(b, bez([a + d * .62, y + 20], [a + d * .56, 160, a + d * .7, 250, a + d * .64, 372]), id + 20 + i, { w: w(.5), stroke: "#6e5a74" }); ln(b, bez([a + d * .3, y + 30], [a + d * .34, 170, a + d * .26, 230, a + d * .3, 372]), id + 40 + i, { w: w(.35), stroke: "#6e5a74" }); } };
  const S = (b, x, y, s, r, f) => at(b, x, y, s, r, f);

  const scenes = {
    // napping along the curtain rail
    rail(b) { ln(b, [[4, 150], [496, 150]], 1, { w: w(2.4) }); for (const x of [6, 494]) sh(b, ell(x, 150, 11), 3 + x, "#f4d28c"); lying(S(b, 288, 142, 118), 30); curtain(b, 12, 476, 11, 134, 100); },
    // only his face above the curtains
    curtains(b) { ln(b, [[4, 150], [496, 150]], 1, { w: w(2.4) }); for (const x of [6, 494]) sh(b, ell(x, 150, 11), 3 + x, "#f4d28c"); const m = S(b, 306, 98, 112); fur(m, bez([-1.5, .5], [-1.2, -.1, -.6, -.28, 0, -.2], [.3, -.1, .4, .3, .4, .5]), 20, { n: 110, len: .11, dir: () => 2.9 }); tail(m, bez([-1.1, .25], [-1.4, .1, -1.7, .3, -1.95, .55]), .18, 25, 90); face(m, 30, { shut: 0 }); curtain(b, 12, 476, 11, 134, 100); },
    // in the roll of paper on top of the fridge
    tube(b) {
      box(b, 70, 168, 250, 210, 1, "#8c8a92"); box(b, 82, 180, 226, 64, 2, "#a3a1a9", { w: w(.7) }); ln(b, [[70, 254], [320, 254]], 3); ln(b, [[290, 272], [290, 330]], 4, { w: w(1.6) }); sh(b, ell(130, 306, 25), 5, "#f4d28c"); ln(b, bez([116, 306], [122, 318, 138, 318, 144, 306]), 6, { w: w(.7) }); box(b, 160, 200, 52, 26, 7, PALE, { w: w(.6) });
      sh(b, [...bez([210, 22], [300, 12, 430, 0, 486, 10]), ...bez([486, 150], [430, 164, 300, 172, 210, 172])], 10, CREAM); for (const y of [40, 148]) ln(b, bez([230, y], [320, y - 4, 420, y - 6, 480, y - 6]), 12 + y, { w: w(.5) });
      const h = ell(208, 97, 78, 76); sh(b, h, 14, "#4c3b3b"); clip(h.map(b), () => { fur(S(b, 214, 140, 100), ell(.1, .1, .6, .5), 16, { n: 60 }); face(S(b, 204, 98, 104, .1), 20); }); ln(b, ell(208, 97, 78, 76), 60, { w: w(1.1) }); ln(b, bez([262, 150], [286, 138, 292, 168, 270, 166]), 61, { stroke: "#e9e2d6", w: w(1.8) });
      box(b, 350, 300, 120, 66, 62, WOOD); ln(b, [[350, 318], [470, 318]], 63, { w: w(.6) });
    },
    // caught with the pumpkin squash
    dinner(b) {
      sh(b, bez([282, 338], [262, 300, 300, 268, 350, 262], [410, 254, 470, 270, 484, 300], [494, 330, 460, 352, 400, 356], [350, 360, 300, 360, 282, 338]), 1, "#5f9466"); for (const [x, c] of [[330, 268], [390, 262], [440, 270]]) ln(b, bez([x, c], [x - 18, 290, x - 18, 330, x + 4, 354]), x, { stroke: "#3f6d49", w: w(.6) });
      sh(b, bez([284, 330], [270, 302, 298, 280, 330, 276], [352, 286, 334, 306, 346, 322], [336, 344, 300, 350, 284, 330]), 5, "#d3e08a", { w: w(.7) }); for (const [i, [x, y]] of [[300, 300], [316, 318], [320, 292]].entries()) sh(b, ell(x, y, 6, 3.4, 0, TAU, i), 6 + i, "#f4d28c", { w: w(.4) });
      [[30, 352], [70, 340], [248, 352], [232, 338], [466, 352], [440, 358], [20, 330], [262, 358]].forEach(([x, y], i) => sh(b, bez([x, y], [x + 6, y - 12, x + 20, y - 10, x + 24, y - 2], [x + 18, y + 4, x + 8, y + 6, x, y]), 20 + i, i % 2 ? "#5f9466" : "#d3e08a", { w: w(.5) }));
      eating(S(b, 214, 352, 146), 40);
    },
    // stretched along the bed, next to somebody's homework
    bed(b) {
      sh(b, bez([20, 190], [140, 172, 340, 178, 480, 186], [488, 220, 490, 250, 486, 280], [340, 290, 160, 288, 14, 280], [10, 250, 14, 220, 20, 190]), 1, "#cfd0e6"); for (const x of [90, 420]) ln(b, bez([x, 192], [x + 14, 220, x - 10, 250, x + 8, 280]), x, { w: w(.4) });
      sh(b, [[250, 190], [430, 176], [446, 232], [262, 250]], 4, "#5d6068"); sh(b, [[276, 168], [408, 158], [424, 212], [286, 226]], 5, "#f2bd4a"); sh(b, [[286, 226], [424, 212], [426, 226], [288, 240]], 6, CREAM, { w: w(.7) }); sh(b, [[276, 168], [316, 165], [327, 222], [286, 226]], 7, "#6f7fc4", { w: w(.7) }); for (const y of [0, 14, 28]) ln(b, [[336, 182 + y], [394 - y, 177 + y]], 8 + y, { w: w(.7) });
      sh(b, bez([60, 196], [50, 170, 160, 160, 170, 186], [180, 222, 170, 236, 110, 238], [60, 238, 54, 222, 60, 196]), 40, CREAM); 
      box(b, 6, 256, 488, 44, 41, WOOD); grain(b, 10, 258, 480, 40, 42, 4); box(b, 22, 300, 456, 62, 50, "#cf9468"); for (const x of [40, 190, 340]) box(b, x, 312, 122, 38, 51 + x, WOOD, { w: w(.7) });
      flat(S(b, 262, 274, 116, 0), 60);
    },
    // draped over the arm of the desk chair
    armrest(b) {
      sh(b, bez([330, 372], [334, 300, 350, 270, 352, 240]), 1, null, { close: false, w: w(4.5), stroke: "#5b5560" }); sh(b, bez([40, 212], [60, 178, 420, 178, 462, 206], [480, 232, 450, 262, 400, 262], [280, 268, 120, 266, 70, 256], [36, 246, 30, 230, 40, 212]), 2, "#77707c");
      sh(b, bez([300, 372], [330, 330, 420, 320, 490, 340], [496, 350, 498, 362, 496, 372]), 4, BLUE); ln(b, bez([360, 372], [380, 350, 420, 344, 450, 350]), 5, { w: w(.5) });
      lying(S(b, 268, 206, 130), 30, { shut: 1, tail: [[-1.0, -.24], [-1.5, -.2, -1.86, .1, -1.74, .6], [-1.68, .86, -1.5, 1.04, -1.3, 1.06]] });
    },
    // hello, very close
    hello(b) {
      sh(b, bez([20, 372], [24, 300, 120, 268, 250, 268], [380, 268, 476, 300, 480, 372]), 1, "#77707c"); sh(b, bez([4, 372], [0, 200, 20, 60, 60, 20], [90, 90, 96, 220, 80, 372]), 2, LILAC);
      const m = S(b, 262, 166, 250); fur(m, bez([-.52, .5], [-.72, 0, -.52, -.56, -.1, -.62], [.4, -.62, .66, -.1, .56, .5]), 5, { n: 170, dir: x => 1.57 + x, len: .1 }); stripes(m, bez([-.55, .0], [-.52, -.24, -.42, -.4, -.3, -.48]), .03, 8);
      face(m, 20); for (const s of [-1, 1]) paw(S(b, 262 + s * 34, 292, 230, s * .5), 80 + s * 9);
    },
    // a head and two hands out of the wardrobe
    wardrobe(b) {
      ln(b, [[10, 26], [490, 26]], 1, { w: w(2) }); const cloth = (x, W, id, f, ink) => knit(b, bez([x + W * .3, 40], [x + W * .1, 60, x, 80, x, 120], [x - 6, 220, x + 4, 300, x - 4, 372], [x + W * .4, 366, x + W * .7, 376, x + W, 372], [x + W + 6, 280, x + W - 6, 200, x + W, 120], [x + W, 80, x + W * .9, 60, x + W * .7, 40]), id, f, ink);
      for (const x of [86, 226, 400]) ln(b, bez([x, 44], [x, 30, x + 12, 24, x + 4, 14]), 2 + x, { w: w(.9) });
      cloth(20, 130, 10, "#e6ded2", "#c9bba8"); cloth(336, 140, 14, LIME, "#8d9c3e");
      const m = S(b, 176, 196, 190, Math.PI - .35, 1); crown(at(m, .08, 0, 1, 0), 30); for (const [x, y, r] of [[96, 120, 1.7], [92, 262, 1.2]]) { sh(b, bez([190, y + 14], [160, y - 8, 130, y - 8, 106, y - 10], [100, y + 6, 104, y + 16, 110, y + 20], [140, y + 22, 170, y + 34, 190, y + 44]), 60 + y, COAT); paw(S(b, x + 6, y + 4, 170, r), 70 + y); }
      cloth(206, 148, 18, LILAC, "#8f78bd"); for (const y of [120, 200, 280]) sh(b, bez([210, y], [250, y + 12, 310, y + 10, 350, y - 2], [352, y + 12, 352, y + 20, 350, y + 26], [310, y + 38, 250, y + 40, 208, y + 28]), 90 + y, LIME, { w: w(.5) });
    },
    // guarding the shopping bag and the good jumper
    jumper(b) {
      knit(b, bez([300, 372], [290, 240, 320, 110, 380, 60], [440, 40, 480, 60, 496, 90], [500, 200, 498, 300, 496, 372]), 1, "#a9a65c", "#7a7838"); knit(b, bez([10, 372], [0, 230, 20, 110, 70, 50], [120, 60, 140, 160, 130, 372]), 3, LILAC, "#8f78bd");
      sh(b, bez([90, 250], [160, 276, 330, 280, 420, 262], [430, 310, 410, 350, 392, 374], [300, 376, 200, 376, 120, 374], [96, 340, 88, 290, 90, 250]), 5, LIME); ln(b, bez([92, 262], [170, 288, 330, 292, 420, 274]), 6, { w: w(1.8), stroke: "#8d9c3e" }); for (let i = 0; i < 12; i++) sh(b, ell(140 + (i % 4) * 26 + (i > 3 && i < 8) * 13, 306 + Math.floor(i / 4) * 20, 9, 8), 10 + i, CREAM, { w: w(.5) });
      const m = S(b, 270, 262, 170, 0, -1); fur(m, bez([-.95, 0], [-1.0, -.5, -.66, -.84, -.3, -.8], [0, -.76, .26, -.6, .3, -.34], [.3, -.1, .1, .02, -.1, .02]), 30, { n: 150, dir: () => 2.6, len: .1 }); stripes(m, bez([-.76, -.44], [-.6, -.62, -.4, -.6, -.2, -.46]), .04, 33); profile(at(m, .36, -.58, 1, .02), 40);
      knit(b, bez([250, 246], [330, 216, 420, 226, 470, 250], [476, 290, 440, 304, 400, 300], [340, 290, 280, 286, 246, 276]), 80, LILAC, "#8f78bd"); for (const x of [270, 226]) paw(S(b, x, 254, 150), 90 + x);
    },
    // sitting on the shelf, above the best vase
    shelf(b) {
      box(b, 6, 196, 488, 26, 1, "#f0c98f"); grain(b, 10, 198, 470, 22, 2, 3); box(b, 420, 222, 40, 144, 8, "#e5b77c"); sh(b, [[14, 196], [14, 60], [70, 104], [72, 196]], 9, "#7d7a86");
      facing(S(b, 206, 194, 128), 20); 
      sh(b, bez([112, 262], [118, 242, 130, 246, 136, 256], [148, 238, 166, 240, 172, 254], [184, 236, 204, 238, 210, 254], [222, 240, 238, 244, 242, 262], [236, 300, 222, 340, 216, 366], [190, 372, 160, 372, 138, 366], [130, 340, 116, 300, 112, 262]), 100, "#dcecf0"); for (const x of [146, 176, 206]) ln(b, bez([x, 262], [x + 12, 296, x - 12, 320, x, 360]), x + 1, { w: w(.6) }); for (const x of [126, 162, 192]) ln(b, bez([x, 276], [x + 14, 300, x + 18, 316, x + 24, 330]), x + 2, { w: w(.5) });
      for (const [i, x] of [280, 300, 322].entries()) { const h = 96 + i * 14; box(b, x, 366 - h, 20, h, 120 + i, [PLUM, "#f2bd4a", "#e58a79"][i]); }
    },
    // being petted on somebody's lap
    lap(b) {
      sh(b, bez([4, 372], [0, 300, 60, 240, 170, 226], [300, 212, 430, 230, 496, 268], [500, 310, 498, 344, 496, 372]), 1, "#77757c"); ln(b, bez([60, 372], [90, 310, 200, 280, 330, 290]), 2, { w: w(.6) }); ln(b, bez([250, 372], [310, 330, 420, 320, 494, 330]), 3, { w: w(.6) });
      const m = S(b, 268, 236, 168); tail(m, bez([-.7, -.1], [-1.1, .1, -1.4, -.1, -1.46, -.44]), .19, 5, 150); fur(m, bez([-.9, .06], [-1.0, -.46, -.64, -.78, -.26, -.76], [.1, -.72, .3, -.5, .3, -.26], [.3, 0, .1, .1, -.1, .1]), 10, { n: 150, dir: () => 2.7 }); stripes(m, bez([-.72, -.36], [-.56, -.54, -.34, -.54, -.14, -.4]), .04, 13);
      profile(at(m, .38, -.42, .96, .16), 20, { shut: 1 }); for (const x of [.16, .42]) paw(at(m, x, .1, .95), 50 + x * 40);
      sh(b, bez([20, 4], [70, 30, 110, 60, 150, 84], [186, 90, 224, 92, 252, 104], [262, 112, 254, 122, 240, 120], [250, 128, 242, 138, 228, 134], [232, 144, 222, 150, 208, 144], [180, 138, 150, 140, 120, 132], [70, 110, 20, 80, -6, 60]), 70, "#f3cdb0"); ln(b, bez([206, 108], [222, 110, 232, 114, 240, 120]), 71, { w: w(.6) }); ln(b, bez([200, 122], [212, 124, 222, 128, 228, 134]), 72, { w: w(.6) });
    },
    // lost in the blue blanket
    blanket(b) {
      sh(b, bez([6, 372], [0, 250, 50, 150, 150, 128], [240, 108, 330, 100, 390, 130], [470, 160, 500, 260, 494, 372]), 1, BLUE); for (const [i, c] of [[[60, 200], [110, 160, 180, 150, 230, 160]], [[420, 170], [450, 220, 450, 290, 430, 350]], [[30, 320], [80, 350, 140, 350, 200, 364]], [[330, 126], [360, 150, 390, 160, 420, 164]]].entries()) ln(b, bez(...c), 3 + i, { w: w(.7), stroke: "#4a74b4" });
      curled(S(b, 252, 226, 122, -.2), 20);
      sh(b, bez([40, 372], [90, 330, 170, 318, 250, 330], [330, 340, 400, 316, 460, 330], [480, 344, 486, 360, 486, 372]), 60, "#8fb6e8"); ln(b, bez([120, 366], [190, 340, 260, 350, 320, 362]), 61, { w: w(.6), stroke: "#4a74b4" });
    }
  };
  return { face, profile, crown, paw, lying, flat, facing, eating, curled, tail, fur, at, clip, knit, scenes };
};
