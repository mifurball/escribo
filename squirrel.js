/* The squirrel of the house, drawn from his own photos. Squirrel(p) gives his poses; scenes are the places he was caught in.
   m() places a drawing: it turns a point of the drawing into a point on the page. y runs down. */
// L is how he is right now: shut (eyes), look [x, y], tongue, puff (full cheeks), breath, sway (tail), hop, sniff (nose), whisk (whiskers), ear [left, right], flick (tail), fright, all about -1 to 1
const Squirrel = (p, L = {}) => {
  const { ctx, o, shape, line, ell, bez, rect, gingham } = p, { hash, CREAM, TAU } = Crayon;
  const COAT = "#bf9a6d", BACK = "#94714d", DARK = "#4b3324", PALE = "#f8e6c4", GOLD = "#e6be7c", HAND = "#a98668", EAR = "#ec9f7c", NOSE = "#c4705f";
  const at = (m, x, y, s = 1, r = 0, fx = 1) => { const c = Math.cos(r) * s, n = Math.sin(r) * s; return ([a, b]) => m([x + a * fx * c - b * n, y + a * fx * n + b * c]); };
  const w = k => o.w * k, size = m => { const a = m([0, 0]), b = m([1, 0]), c = m([0, 1]); return Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1])); };
  const clip = (q, f) => { ctx.save(); ctx.beginPath(); q.forEach((a, i) => i ? ctx.lineTo(...a) : ctx.moveTo(...a)); ctx.closePath(); ctx.clip(); f(); ctx.restore(); };
  // loose hairs, drawn plainly so there can be plenty of them
  const hair = (a, b, color, k) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineCap = "round"; ctx.strokeStyle = Crayon.calm(color); ctx.lineWidth = w(k); ctx.stroke(); };
  // a soft one, that bends over at its end
  const lock = (a, c, b, color, k) => { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...c, ...b); ctx.lineCap = "round"; ctx.strokeStyle = Crayon.calm(color); ctx.lineWidth = w(k); ctx.stroke(); };
  // a patch of fur: fill, outline, then grizzled hairs lying in direction dir(x, y)
  function fur(m, q, id, { n = 60, dir = () => 0, len = .1, fill = COAT, edge = .8, close = true } = {}) { if (L.gone) return;
    const Q = q.map(m); shape(Q, id, { fill, w: w(edge), amp: o.amp * .4, close });
    const xs = q.map(a => a[0]), ys = q.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    clip(Q, () => { for (let i = 0; i < n; i++) { const x = x0 + hash(id + i * 1.31) * (x1 - x0), y = y0 + hash(id + i * 2.17 + .5) * (y1 - y0), a = dir(x, y) + (hash(id + i + .3) - .5) * .7, L = len * (.6 + hash(id + i + .8) * .8); hair(m([x, y]), m([x + Math.cos(a) * L, y + Math.sin(a) * L]), [DARK, BACK, GOLD, DARK, GOLD][i % 5], i % 5 === 2 ? .42 : .36); } });
  }
  // his nerves: a nose that never rests, ears that turn by themselves, and all of him stiff when something moves
  const sn = L.sniff || 0, wh = L.whisk || 0, [e0, e1] = L.ear || [0, 0], scare = L.fright || 0, tilt = (q, e, base, k = .3, up = .05) => q.map(([x, y]) => { const h = Math.max(0, -y - base) / k; return [x + e * .08 * h, y - Math.abs(e) * up * h]; });
  // a big soft bottle brush of a tail along a path: narrow where it leaves him, widest past the middle, with pale frosted tips. aMiu: "he's squirrel not a rat". It stands on end when he is frightened.
  // hw is how wide the scenes ask for; FLUFF makes all of them bushier at once
  const FLUFF = 1.85;
  function tail(m, path, hw, id, n = 150) { if (L.gone) return; const wag = (L.sway || 0) + (L.flick || 0) * 1.7, big = hw > 3 ? hw / 128 : hw;
    hw *= FLUFF * Math.min(1, .2 / big) ** .75 * (1 + scare * .3); n = Math.round(n * 2.1);
    if (wag) path = path.map(([x, y], i) => { const u = (i / (path.length - 1)) ** 2 * wag * hw * .6; return [x + u * .7, y - u * 1.3]; });
    // even steps, so the fluff is as thick in a bend as on a straight piece
    const far = [0]; path.forEach((q, i) => i && far.push(far[i - 1] + Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]))); const all = far[far.length - 1] || 1, N = 44;
    const P = Array.from({ length: N + 1 }, (_, i) => { const d = all * i / N; let k = 1; while (k < path.length - 1 && far[k] < d) k++; const u = (d - far[k - 1]) / (far[k] - far[k - 1] || 1), a = path[k - 1], b = path[k]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; });
    const nor = i => { const a = P[Math.max(0, i - 2)], b = P[Math.min(N, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, tip = Math.min(.45, hw * 1.5 / all);
    const wide = u => hw * (.42 + .58 * Math.sin(Math.min(1, u / .62) * Math.PI / 2)) * (u > 1 - tip ? Math.sqrt(Math.max(0, 1 - ((u - 1 + tip) / tip) ** 2)) : 1);
    // tufts all along the edge, leaning towards the tip
    const A = [], R = []; for (let i = 0; i <= N; i++) { const [a, b] = nor(i), c = P[i]; for (const [s, q] of [[1, A], [-1, R]]) { const t = i % 3 === 2 ? 1.06 + hash(id + i * 3.1 + s) * .1 : .94, k = wide(i / N) * t, f = i % 3 === 2 ? hw * .12 : 0; q.push([c[0] - b * s * k + a * f, c[1] + a * s * k + b * f]); } }
    shape([...A, ...R.reverse()].map(m), id, { fill: BACK, w: w(.55), amp: o.amp * .35 });
    for (let i = 0; i < n; i++) { const u = .02 + hash(id + i * 1.7) * .97, j = Math.min(N, Math.round(u * N)), c = P[j], [a, b] = nor(j), s = hash(id + i + .4) * 2 - 1, k = Math.max(wide(u), hw * .3), rim = Math.abs(s) > .55, e = k * (rim ? .36 + hash(id + i + .7) * .24 : .36 + hash(id + i + .7) * .26), x = c[0] - b * s * wide(u) * .84, y = c[1] + a * s * wide(u) * .84, d = s * 1.05;
      lock(m([x, y]), m([x + (a * .15 - b * d) * e * .6, y + (b * .15 + a * d) * e * .6]), m([x + (a * .95 - b * d * .8) * e, y + (b * .95 + a * d * .8) * e]), (rim ? [PALE, DARK, PALE, COAT, DARK] : [DARK, COAT, DARK, "#d98f5f", PALE])[i % 5], rim ? .46 : .42); }
  }
  // one long side stripe: dark, pale, dark
  const stripes = (m, q, k, id) => { if (L.gone) return; const off = d => q.map(([x, y]) => m([x, y + d])); for (const d of [-1, 1]) line(off(d * k), id + d, { stroke: DARK, w: size(m) * k * 1.15, amp: .5 }); line(off(0), id + 3, { stroke: PALE, w: size(m) * k * .75, amp: .4 }); };
  function eye(m, id, shut, [dx, dy] = [0, 0]) { if (L.gone) return; if (scare && !shut) m = at(m, 0, 0, 1 + scare * .2);
    if (shut) { shape(ell(0, 0, .1, .075).map(m), id, { fill: PALE, stroke: null, amp: .2 }); line(bez([-.085, -.01], [-.04, .045, .04, .045, .085, -.01]).map(m), id + 1, { stroke: DARK, w: w(.9), amp: .2 }); return; }
    shape(bez([-.12, .01], [-.09, -.1, .06, -.13, .115, -.02], [.1, .1, -.07, .12, -.12, .01]).map(m), id, { fill: PALE, stroke: null, amp: .2 }); m = at(m, dx, dy);
    shape(bez([-.085, .01], [-.06, -.075, .05, -.09, .083, -.01], [.07, .075, -.05, .085, -.085, .01]).map(m), id + 1, { fill: "#2b1b16", stroke: null, amp: .1 }); shape(ell(.02, -.032, .021).map(m), id + 2, { fill: CREAM, stroke: null, amp: 0 });
  }
  const whiskers = (m, list, id) => !L.gone && list.forEach((c, i) => line(bez(...c).map(([x, y], j, q) => m([x, y + wh * .05 * (j / (q.length - 1)) * (i % 2 ? 1 : .7)])), id + i, { stroke: DARK, w: w(.3), amp: .2 }));

  // his face, looking at you: broad flat head, round ears out to the sides, eyes far apart, pale muzzle
  function face(m, id, k = {}) { if (L.gone) return;
    const { shut, look, tongue, puff } = { look: [0, 0], tongue: 0, puff: 0, ...L, ...k }, [lx, ly] = look, C = .1 + puff * .15;
    for (const s of [-1, 1]) {
      const f = q => tilt(q, s < 0 ? e0 : e1, .25).map(([x, y]) => m([x * s - lx * .02, y - ly * .02]));
      shape(f(bez([.21, -.32], [.24, -.48, .34, -.58, .44, -.56], [.52, -.51, .49, -.3, .36, -.2])), id + 1 + s, { fill: k.coat || COAT, w: w(.8), amp: o.amp * .4 });
      shape(f(bez([.28, -.31], [.29, -.42, .35, -.51, .42, -.5], [.46, -.45, .43, -.32, .36, -.24])), id + 5 + s, { fill: EAR, stroke: null, amp: .3 });
    }
    // narrow on top, wide at the cheeks
    const h = bez([0, -.41], [.2, -.42, .33, -.36, .37, -.2], [.41, -.1, .43 + C, -.02, .43 + C, .16], [.43 + C, .37, .26, .46, 0, .46]);
    fur(m, [...h, ...h.map(([x, y]) => [-x, y]).reverse()], id + 9, { n: 130, len: .07, dir: x => -Math.PI / 2 + x * 1.6, fill: k.coat || COAT });
    const M = at(m, lx * .045, ly * .035), z = bez([0, .1], [.07, .1, .1, .16, .2, .19], [.3, .2, .36 + C, .2, .34 + C, .29], [.3 + C, .4, .14, .437, 0, .437]);
    shape([...z, ...z.map(([x, y]) => [-x, y]).reverse()].map(m), id + 10, { fill: PALE, stroke: null, amp: .3 });
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (.26 + hash(id + i) * (.06 + C)), y = .24 + hash(id + i + .4) * .13; hair(m([x, y]), m([x + s * .05, y + .025]), i % 3 ? GOLD : BACK, .36); }
    for (const s of [-1, 1]) { const g = s * 1.05, c = Math.cos(g), n = Math.sin(g), X = lx * .026, Y = ly * .022; eye(at(M, s * .265, -.07, 1, g, s), id + 20 + s * 4, shut, [s * (X * c + Y * n), Y * c - X * n]); }
    if (tongue > .05) { shape(bez([-.075, .33], [-.07, .4, .07, .4, .085, .33]).map(M), id + 35, { fill: "#a8483f", stroke: DARK, w: w(.4), amp: .1 }); shape(bez([-.035, .34], [-.04, .37 + tongue * .1, .0, .39 + tongue * .13, .03, .37 + tongue * .12], [.07, .36 + tongue * .08, .06, .35, .055, .34]).map(M), id + 36, { fill: "#f08a7c", stroke: DARK, w: w(.35), amp: .1 }); }
    const nose = q => q.map(([x, y]) => M([x * (1 + sn * .17), y - .02 * sn + (y - .265) * sn * -.1]));
    shape(nose(bez([-.075, .19], [-.05, .13, .05, .13, .075, .19], [.06, .25, .02, .265, 0, .265], [-.02, .265, -.06, .25, -.075, .19])), id + 30, { fill: NOSE, stroke: DARK, w: w(.4), amp: .2 }); if (L.sniff !== undefined) for (const x of [-.034, .034]) shape(ell(0, 0, .013, .009 + Math.max(0, sn) * .007).map(([a, b]) => nose([[x + a, .222 + b]])[0]), id + 33 + x, { fill: DARK, stroke: null, amp: 0 });
    line([[0, .265 - .02 * sn], [0, .315]].map(M), id + 31, { stroke: DARK, w: w(.45), amp: .1 }); line(bez([-.1, .325], [-.05, .355, -.02, .345, 0, .315], [.02, .345, .05, .355, .1, .325]).map(M), id + 32, { stroke: DARK, w: w(.45), amp: .1 });
    if (k.grump) { for (const s of [-1, 1]) if (!shut) { shape(bez([s * .13, -.1], [s * .2, -.095, s * .3, -.085, s * .4, -.06], [s * .44, -.2, s * .16, -.26, s * .13, -.1]).map(M), id + 64 + s, { fill: k.coat || COAT, stroke: null, amp: .2 }); line(bez([s * .145, -.1], [s * .21, -.098, s * .3, -.088, s * .39, -.062]).map(M), id + 67 + s, { stroke: DARK, w: w(.8), amp: .2 }); } shape(ell(0, .334, .115, .042).map(M), id + 70, { fill: PALE, stroke: null, amp: .1 }); line([[0, .265], [0, .3]].map(M), id + 71, { stroke: DARK, w: w(.45), amp: .1 }); line(bez([-.085, .355], [-.05, .305, .05, .305, .085, .355]).map(M), id + 72, { stroke: DARK, w: w(.55), amp: .1 }); }
    const yawn = k.yawn ?? 0; if (yawn > .05) { const Y = at(M, 0, .19), a = .08 + yawn * .07, d = .05 + yawn * .3; shape(bez([0, .08], [a, .08, a * 1.35, .1 + d * .5, a, .08 + d], [a * .5, .14 + d, -a * .5, .14 + d, -a, .08 + d], [-a * 1.35, .1 + d * .5, -a, .08, 0, .08]).map(Y), id + 60, { fill: "#f0a094", stroke: DARK, w: w(.6), amp: .2 }); shape(ell(0, .1 + d * .5, a * .56, d * .4).map(Y), id + 61, { fill: "#4b2420", stroke: null, amp: .2 }); shape(ell(0, .06 + d * .92, a * .6, d * .17).map(Y), id + 62, { fill: "#f08a7c", stroke: DARK, w: w(.35), amp: .1 }); for (const s of [-.035, .035]) shape(rect(s - .018, .1, .036, .06).map(Y), id + 63 + s, { fill: CREAM, stroke: null, amp: 0 }); }
    for (const s of [-1, 1]) whiskers(M, [[[s * .13, .24], [s * .3, .18, s * .5, .14, s * .74, .02]], [[s * .13, .27], [s * .3, .25, s * .54, .25, s * .78, .18]], [[s * .12, .3], [s * .28, .33, s * .5, .37, s * .7, .38]]], id + 40 + s * 4);
  }
  // his head from the side, nose to the right. aMiu: "in some pictures you draw him like a mouse which he is not". So: a high round forehead, a short blunt muzzle, full cheeks, small ears in the colour of his fur
  function profile(m, id, k = {}) { if (L.gone) return;
    const { shut, tongue, puff } = { tongue: 0, puff: 0, ...L, ...k }, C = puff * .12; if (sn) m = at(m, 0, 0, 1, sn * -.028);
    shape(tilt(bez([-.19, -.34], [-.19, -.5, -.12, -.59, -.03, -.57], [.05, -.53, .05, -.42, .01, -.33]), e0, .32).map(m), id, { fill: COAT, w: w(.7), amp: .3 });
    const q = bez([-.56, -.06], [-.5, -.32, -.3, -.44, -.06, -.425], [.16, -.42, .3, -.37, .38, -.25], [.42, -.17, .49, -.145, .53, -.08], [.57, -.01, .575, .1, .555, .17], [.52, .28, .43, .35, .3, .39 + C * .5], [.12, .46 + C, -.2, .52 + C, -.44, .42], [-.6, .3, -.62, .08, -.56, -.06]), Q = q.map(m);
    fur(m, q, id + 1, { n: 110, len: .075, dir: (x, y) => Math.PI + y * 1.4 });
    // pale chin and cheek, with the fur of his face falling over it
    clip(Q, () => { shape(bez([.6, .1], [.5, .1, .42, .11, .34, .15], [.24, .2, .12, .19, .02, .24], [-.1, .3, -.2, .36, -.26, .5], [-.1, .7, .4, .6, .7, .3], [.7, .2, .66, .14, .6, .1]).map(m), id + 2, { fill: PALE, stroke: null, amp: .3 }); for (let i = 0; i < 9; i++) { const x = .3 - i * .055, y = .165 + i * .018 + hash(id + i) * .02; hair(m([x, y - .02]), m([x - .045, y + .035]), i % 3 ? GOLD : BACK, .4); } });
    ctx.save(); shape(Q, id + 1, { w: w(.8), amp: o.amp * .4 }); ctx.restore();
    shape(tilt(bez([-.36, -.17], [-.42, -.34, -.38, -.48, -.28, -.49], [-.17, -.48, -.14, -.32, -.19, -.19], [-.24, -.12, -.32, -.11, -.36, -.17]), e1, .2).map(m), id + 3, { fill: COAT, w: w(.8), amp: .4 }); shape(tilt(bez([-.31, -.2], [-.345, -.32, -.325, -.4, -.275, -.41], [-.215, -.4, -.205, -.3, -.235, -.21]), e1, .2).map(m), id + 4, { fill: EAR, stroke: null, amp: .3 }); for (const [x, y] of [[-.315, -.24], [-.325, -.31], [-.3, -.36]]) hair(m(tilt([[x, y]], e1, .2)[0]), m(tilt([[x + .05, y - .03]], e1, .2)[0]), GOLD, .4);
    eye(at(m, .15, -.085, 1.18, .12), id + 6, shut);
    if (tongue > .05) shape(bez([.4, .22], [.4, .26 + tongue * .1, .46, .26 + tongue * .12, .48, .2]).map(m), id + 9, { fill: "#f08a7c", stroke: DARK, w: w(.4), amp: .1 });
    // his nose sits on the flat front of the muzzle, not at the end of a point
    shape(bez([.475, -.035], [.51, -.065, .56, -.02, .562, .03], [.56, .075, .525, .08, .51, .055], [.5, .03, .475, .01, .475, -.035]).map(([x, y]) => m([x + sn * .008, y - sn * .022])), id + 10, { fill: NOSE, stroke: DARK, w: w(.4), amp: .1 }); line(bez([.535, .075], [.53, .13, .5, .16, .46, .165], [.42, .17, .39, .16, .36, .14]).map(m), id + 11, { stroke: DARK, w: w(.45), amp: .1 });
    whiskers(m, [[[.4, .08], [.47, .0, .54, -.09, .6, -.2]], [[.4, .1], [.52, .1, .64, .07, .76, .02]], [[.38, .12], [.5, .2, .6, .25, .7, .27]]], id + 12);
  }
  // his head from above, nose to the right: broad, with full cheeks and a short round muzzle
  function crown(m, id, k = {}) { if (L.gone) return;
    const { shut, puff } = { puff: 0, ...L, ...k };
    for (const s of [-1, 1]) { const e = q => q.map(([x, y]) => m([x + (s < 0 ? e0 : e1) * .22 * Math.max(0, Math.abs(y) - .24), y])); shape(e(bez([-.36, s * .26], [-.42, s * .42, -.34, s * .51, -.23, s * .49], [-.13, s * .45, -.12, s * .34, -.15, s * .26])), id + s, { fill: COAT, w: w(.8), amp: .4 }); shape(e(bez([-.3, s * .31], [-.34, s * .4, -.3, s * .45, -.24, s * .44], [-.18, s * .42, -.17, s * .36, -.19, s * .31])), id + 4 + s, { fill: EAR, stroke: null, amp: .3 }); }
    const h = bez([-.5, 0], [-.54, .3, -.34, .42 + puff * .1, -.06, .41 + puff * .1], [.14, .4 + puff * .08, .28, .33, .38, .235], [.48, .17, .555, .11, .555, 0]), H = [...h, ...h.map(([x, y]) => [x, -y]).reverse()];
    fur(m, H, id + 14, { n: 90, len: .08, dir: (x, y) => Math.PI + y * -1.5 });
    for (const s of [-1, 1]) eye(at(m, .1, s * .235, 1.02, s * .5), id + 20 + s * 4, shut);
    clip(H.map(m), () => { shape(bez([.41, .3], [.44, .14, .47, .07, .47, 0], [.47, -.07, .44, -.14, .41, -.3], [.6, -.3, .6, .3, .41, .3]).map(m), id + 28, { fill: PALE, stroke: null, amp: .2 }); for (let i = 0; i < 7; i++) { const y = (i - 3) * .045; hair(m([.47 - Math.abs(y) * .2, y]), m([.42 - Math.abs(y) * .2, y * 1.2]), i % 2 ? GOLD : BACK, .4); } }); shape(H.map(m), id + 14, { w: w(.8), amp: o.amp * .4 });
    shape(bez([.535 + sn * .012, -.055], [.575 + sn * .012, -.05, .575 + sn * .012, .05, .535 + sn * .012, .055], [.515, .03, .515, -.03, .535 + sn * .012, -.055]).map(m), id + 29, { fill: NOSE, stroke: DARK, w: w(.4), amp: .1 });
    for (const s of [-1, 1]) whiskers(m, [[[.4, s * .16], [.44, s * .28, .46, s * .38, .42, s * .5]], [[.45, s * .14], [.52, s * .24, .58, s * .32, .6, s * .42]]], id + 32 + s * 3);
  }
  // a furry brown hand with short soft fingers, pointing down
  function hand(m, id) { if (L.gone) return; const q = bez([-.085, -.07], [-.095, -.13, .095, -.13, .085, -.07], [.105, -.02, .115, .02, .1, .045], [.085, .062, .068, .045, .06, .018], [.06, .055, .05, .082, .032, .08], [.014, .078, .01, .045, .004, .02], [0, .052, -.012, .082, -.03, .08], [-.048, .078, -.052, .045, -.052, .016], [-.06, .045, -.082, .064, -.098, .046], [-.114, .02, -.098, -.02, -.085, -.07]); shape(q.map(m), id, { fill: HAND, w: w(.6), amp: .2 }); for (const [x, y] of [[-.05, -.075], [-.01, -.09], [.035, -.08], [-.03, -.03], [.02, -.035], [.06, -.03]]) hair(m([x, y - .02]), m([x * 1.1, y + .022]), x > 0 ? GOLD : DARK, .36); }
  // a hand with long fingers, pointing down
  function paw(m, id) { if (L.gone) return; shape(bez([-.08, -.02], [-.09, -.14, .09, -.14, .08, -.02]).map(m), id, { fill: HAND, w: w(.6), amp: .3 }); for (const [i, x] of [-.07, -.024, .024, .07].entries()) shape(ell(x * 1.15, .03 - Math.abs(x) * .3, .024, .06).map(m), id + 1 + i, { fill: "#cdb195", w: w(.5), amp: .2 }); }

  // lying flat with his chin down, seen from the side. Belly on y = 0, about 3.4 long
  function lying(m, id, k = {}) { if (L.gone) return;
    tail(m, bez(...(k.tail || [[-1.0, -.24], [-1.4, -.16, -1.6, .02, -1.95, -.06], [-2.15, -.1, -2.25, -.16, -2.4, -.12]])), .17, id);
    fur(m, bez([-1.2, -.12], [-1.26, -.68, -.88, -.98, -.42, -.94], [-.02, -.9, .26, -.66, .5, -.54], [.68, -.42, .66, -.08, .52, .03], [.2, .1, -.7, .1, -1.02, .05], [-1.14, .03, -1.2, -.02, -1.2, -.12]), id + 10, { n: 150, len: .11, dir: (x, y) => Math.PI - .25 - x * .15 });
    stripes(m, bez([-.82, -.56], [-.5, -.7, -.16, -.6, .18, -.36]), .055, id + 12);
    line(bez([-1.02, -.05], [-1.04, -.38, -.7, -.5, -.48, -.28], [-.38, -.14, -.42, -.02, -.52, .03]).map(m), id + 16, { w: w(.6) });
    shape(bez([.1, -.02], [.06, -.24, .22, -.36, .38, -.28], [.5, -.2, .48, -.02, .42, .03], [.3, .06, .16, .05, .1, -.02]).map(m), id + 17, { fill: COAT, w: w(.7) });
    profile(at(m, .82, -.24, .82, .05), id + 20, k); hand(at(m, .36, .06, .9), id + 50);
  }
  // stretched out, seen from above, nose to the right. About 3.6 long
  function flat(m, id, k = {}) { if (L.gone) return;
    tail(m, bez([-.95, 0], [-1.3, .02, -1.6, -.08, -2.1, .02]), .24, id, 190);
    for (const s of [-1, 1]) { shape(bez([-.8, s * .42], [-.66, s * .7, -.38, s * .68, -.3, s * .46]).map(m), id + 2 + s, { fill: COAT, w: w(.7) }); shape(bez([.42, s * .2], [.5, s * .4, .6, s * .46, .7, s * .47], [.72, s * .42, .62, s * .36, .58, s * .18]).map(m), id + 5 + s, { fill: COAT, w: w(.7) }); hand(at(m, .73, s * .46, .85, -Math.PI / 2), id + 130 + s * 7); }
    const b = bez([-1.02, 0], [-1.04, .42, -.8, .58, -.5, .55], [-.2, .53, .0, .42, .2, .39], [.44, .38, .62, .32, .74, .24], [.8, .14, .8, .06, .8, 0]);
    fur(m, [...b, ...b.map(([x, y]) => [x, -y]).reverse()], id + 10, { n: 190, len: .11, dir: (x, y) => Math.PI + y * -.6 });
    for (const s of [-1, 1]) stripes(m, bez([-.52, s * .3], [-.24, s * .3, .05, s * .24, .36, s * .22]), .032, id + 14 + s * 4);
    shape(ell(-.02, 0, .13, .08).map(m), id + 24, { fill: DARK, stroke: null, amp: o.amp * .8 });
    crown(at(m, 1.14, k.turn ? .1 : 0, .96, k.turn || 0), id + 30, k);
  }
  // sitting up and facing you, tail along the shelf. Feet on y = 0, about 1.5 tall
  function facing(m, id, k = {}) { if (L.gone) return;
    tail(m, k.tail ? bez(...k.tail) : bez([.3, -.14], [.62, -.02, .96, -.12, 1.0, -.5], [1.03, -.84, .84, -1.02, 1.0, -1.32], [1.06, -1.42, 1.14, -1.5, 1.26, -1.56]), .19, id, 170);
    fur(m, bez([.05, -.82], [.5, -.8, .8, -.44, .74, -.14], [.7, .03, .4, .03, .1, .02]), id + 8, { n: 70, dir: () => 1.9 }); stripes(m, bez([.42, -.66], [.58, -.54, .63, -.38, .6, -.2]), .035, id + 10);
    fur(m, bez([-.32, -.88], [-.6, -.68, -.68, -.2, -.44, -.01], [-.1, .04, .12, .04, .42, -.01], [.64, -.2, .56, -.68, .3, -.88]), id + 14, { n: 130, dir: x => 1.57 - x * .6 });
    shape(bez([-.18, -.78], [-.32, -.5, -.36, -.16, -.2, -.02], [-.06, .02, .08, .02, .2, -.02], [.36, -.16, .3, -.5, .16, -.78]).map(m), id + 15, { fill: PALE, stroke: null });
    for (const s of [-1, 1]) { fur(m, bez([s * .46, -.52], [s * .5, -.34, s * .42, -.18, s * .37, -.03], [s * .32, 0, s * .26, 0, s * .23, -.03], [s * .24, -.2, s * .24, -.36, s * .22, -.48]), id + 18 + s, { n: 26, dir: () => 1.57 }); paw(at(m, s * .3, .0, 1), id + 24 + s * 7); }
    paw(at(m, .58, .0, .9), id + 40);
    face(at(m, -.02, -1.08, .92, -.03), id + 50, k);
  }
  // a loaf: flopped down facing you, round back behind his head. Chin on y = .46
  function loaf(m, id, k = {}) { if (L.gone) return;
    fur(m, bez([-.7, .44], [-1.0, .1, -.84, -.62, -.2, -.72], [.5, -.8, .98, -.16, .76, .44]), id, { n: 150, dir: x => Math.PI / 2 + x, len: .11 }); stripes(m, bez([.5, -.42], [.68, -.24, .76, -.02, .74, .2]), .045, id + 4); stripes(m, bez([-.5, -.46], [-.66, -.3, -.76, -.1, -.76, .12]), .04, id + 8);
    face(at(m, 0, 0, 1, k.tilt || 0), id + 20, k);
  }
  // running, seen from the side. Feet on y = 0, t is how far through his stride he is
  function run(m, id, t = 0, k = {}) { if (L.gone) return;
    const c = Math.cos(t * TAU), u = -Math.abs(Math.sin(t * Math.PI)) * .1; m = at(m, 0, u);
    tail(m, bez([-.8, -.42], [-1.1, -.5, -1.4, -.8 - c * .1, -1.7, -.6], [-1.9, -.5, -2.1, -.7 + c * .12, -2.3, -.66]), .19, id, 110);
    const leg = (x, y, a, i) => { shape(bez([x - .12, y], [x - .1 + a * .2, y + .2, x - .06 + a * .5, -.1, x - .04 + a * .62, -.02 - u], [x + .06 + a * .62, .02 - u, x + .1 + a * .6, -.04 - u, x + .1 + a * .5, -.1], [x + .1 + a * .3, y + .2, x + .16, y + .1, x + .14, y]).map(m), i, { fill: HAND, w: w(.7), amp: .3 }); };
    leg(.42, -.3, -c, id + 5); leg(-.6, -.3, c, id + 6);
    fur(m, bez([-.95, -.4], [-1.0, -.86, -.66, -1.02, -.24, -1.0], [.14, -.98, .5, -.86, .6, -.6], [.6, -.3, .4, -.14, 0, -.12], [-.5, -.1, -.92, -.14, -.95, -.4]), id + 10, { n: 100, dir: () => Math.PI, len: .11 }); stripes(m, bez([-.66, -.7], [-.4, -.82, -.1, -.78, .2, -.6]), .05, id + 12);
    leg(.36, -.3, c, id + 7); leg(-.66, -.34, -c, id + 8);
    profile(at(m, .76, -.78, .82, -.04), id + 20, k);
  }
  // hunched over his dinner, seen from the side. Feet on y = 0, about 1.3 tall
  function eating(m, id, k = {}) { if (L.gone) return;
    tail(m, bez([-.62, -.2], [-.94, -.02, -1.26, -.02, -1.26, -.36], [-1.26, -.66, -1.1, -.8, -1.12, -1.1]), .2, id, 200);
    fur(m, bez([-.86, -.22], [-.98, -.82, -.58, -1.14, -.1, -1.08], [.26, -1.02, .44, -.8, .44, -.5], [.44, -.16, .2, .04, -.2, .04], [-.54, .05, -.8, .02, -.86, -.22]), id + 10, { n: 160, len: .11, dir: (x, y) => 2.6 - x * .5 });
    stripes(m, bez([-.68, -.62], [-.5, -.84, -.2, -.82, .06, -.6]), .05, id + 12);
    line(bez([-.7, -.12], [-.66, -.44, -.36, -.54, -.18, -.34], [-.08, -.2, -.14, -.06, -.24, 0]).map(m), id + 16, { w: w(.6) }); shape(bez([-.4, .02], [-.3, -.06, -.02, -.07, .08, -.02], [.1, .03, .04, .05, -.02, .05], [-.2, .05, -.32, .05, -.4, .02]).map(m), id + 17, { fill: COAT, w: w(.6) });
    profile(at(m, .36, -.78, .8, .42), id + 20, k);
    fur(m, bez([.12, -.48], [.26, -.56, .42, -.44, .56, -.34], [.62, -.3, .58, -.22, .52, -.24], [.36, -.26, .2, -.26, .12, -.3]), id + 50, { n: 24, dir: () => .5, close: false }); hand(at(m, .6, -.26, .9, -1), id + 52);
  }
  // fast asleep in a ball, tail over everything. About 2 across, centre at 0, 0
  function curled(m, id, breath = L.breath || 0) { if (L.gone) return;
    const b = 1 + breath * .02;
    fur(m, ell(.12, -.02, .88 * b, .76 * b), id, { n: 190, len: .13, dir: (x, y) => Math.atan2(y, x - .1) + 1.7 });
    stripes(m, bez([.1, -.5], [.44, -.54, .72, -.3, .76, .06]), .05, id + 4);
    tail(m, bez([.6, .5], [.1, .74, -.5, .6, -.68, .2], [-.86, -.22, -.6, -.58, -.12, -.56], [.02, -.56, .12, -.5, .2, -.42]), .29, id + 10, 420);
  }

  // ----- things around the house. b() is a box 500 wide and 360 tall, standing on its bottom edge -----
  const WOOD = "#dba77f", PLUM = "#a593a8", LILAC = "#c3b1e0", LIME = "#c9d66e", BLUE = "#7fa9e0", SKIN = "#f3cdb0";
  const box = (b, x, y, W, H, id, fill, k) => shape(rect(x, y, W, H).map(b), id, { fill, ...k }), ln = (b, q, id, k) => line(q.map(b), id, k), sh = (b, q, id, fill, k) => shape(q.map(b), id, { fill, ...k });
  const grain = (b, x, y, W, H, id, n = 5) => { for (let i = 0; i < n; i++) { const a = x + hash(id + i) * W * .5, c = y + H * (i + .6) / n; ln(b, bez([a, c], [a + W * .15, c - 3, a + W * .3, c + 3, a + W * (.3 + hash(id + i + .5) * .2), c]), id + i, { w: w(.4), stroke: "#b06f4c" }); } };
  // knitted cloth: rows of little v stitches inside an outline
  const knit = (b, q, id, fill, ink, step = 15) => { sh(b, q, id, fill); const xs = q.map(a => a[0]), ys = q.map(a => a[1]); clip(q.map(b), () => { for (let y = Math.min(...ys), j = 0; y < Math.max(...ys); y += step * .8, j++) for (let x = Math.min(...xs) + (j % 2) * step / 2; x < Math.max(...xs); x += step) { hair(b([x, y]), b([x + step * .28, y + step * .5]), ink, .35); hair(b([x + step * .56, y]), b([x + step * .28, y + step * .5]), ink, .35); } }); };
  const curtain = (b, x, W, n, top, id) => { for (let i = 0; i < n; i++) { const a = x + W * i / n, d = W / n, y = top + hash(id + i) * 5; sh(b, [...bez([a, 372], [a + 3, 250, a - 2, 160, a + 2, y + 16], [a + 5, y - 4, a + d - 5, y - 4, a + d - 2, y + 16], [a + d + 2, 160, a + d - 3, 250, a + d, 372])], id + i, PLUM); ln(b, bez([a + d * .62, y + 20], [a + d * .56, 160, a + d * .7, 250, a + d * .64, 372]), id + 20 + i, { w: w(.5), stroke: "#6e5a74" }); ln(b, bez([a + d * .3, y + 30], [a + d * .34, 170, a + d * .26, 230, a + d * .3, 372]), id + 40 + i, { w: w(.35), stroke: "#6e5a74" }); } };
  const S = (b, x, y, s, r, f) => at(b, x, y - (L.hop || 0) * 34, s * (1 + (L.breath || 0) * .012), r, f);

  // a heap of pink fleece
  const fluff = (b, y, id) => { sh(b, bez([-10, 376], [-10, y + 90, 60, y + 10, 200, y], [330, y - 8, 440, y + 30, 510, y + 80], [512, y + 110, 510, 360, 510, 376]), id, "#f3cfc4"); for (let i = 0; i < 90; i++) { const x = 10 + hash(id + i) * 470, z = y + 36 + Math.abs(x - 220) * .16 + hash(id + i + .5) * (320 - y); ln(b, bez([x, z], [x + 3, z - 8, x + 12, z - 7, x + 11, z + 2]), 300 + i, { w: w(.35), stroke: "#d69a8c" }); } };

  const pic = (b, n, x, y, r, t, f) => { const q = b([x, y]); return Food.draw(ctx, n, q[0], q[1], r * (b([1, 0])[0] - b([0, 0])[0]), t, f); };   // a photo of real food, if there is one
  const thing = (b, n, x, y, r, t = 0, i = 0) => { const q = b([x, y]); Things(p)[n](q[0], q[1], r * (b([1, 0])[0] - b([0, 0])[0]), t, i); };
  // pulled-out stuffing: one lumpy cloud, then little curls
  const stuffing = (b, list, id, c, ink) => { for (const k of [1, 0]) list.forEach(([x, y, r], i) => sh(b, ell(x, y, k ? r : r - 1.6, k ? r * .84 : r * .84 - 1.6, 0, TAU, i), id + i, typeof c === "string" ? c : c[i % c.length], k ? { w: w(1.3) } : { stroke: null })); list.forEach(([x, y, r], i) => { for (let j = 0; j < 4; j++) { const X = x + (hash(id + i * 4 + j) - .5) * r * 1.3, Y = y + (hash(id + i * 4 + j + .5) - .3) * r; ln(b, bez([X, Y], [X + 3, Y - 8, X + 13, Y - 7, X + 11, Y + 2]), id + 40 + i * 4 + j, { w: w(.35), stroke: ink }); } }); };

  const shelves = b => { box(b, 40, 166, 420, 216, 1, WOOD); box(b, 58, 184, 384, 84, 2, "#7d5646"); box(b, 58, 286, 384, 96, 3, "#7d5646"); for (const y of [268, 380]) for (let i = 0, x = 66; x < 414; i++) { const W = 16 + hash(i + y) * 14, h = 50 + hash(i + y + .5) * 24; if (hash(i * 3 + y) > .12) box(b, x, y - h, W, h, 10 + i + y, [PLUM, "#f2bd4a", "#e58a79", BLUE, LIME, CREAM][Math.floor(hash(i + y + .2) * 6)], { w: w(.6) }); x += W + 2; } };
  // the round mesh bed that hangs above the curtains
  const hoop = (b, inside) => {
    ln(b, bez([330, -10], [326, 6, 330, 20, 334, 34]), 1, { w: w(1.2) }); sh(b, ell(296, 130, 128, 112), 2, "#e9eef2"); ln(b, ell(296, 130, 128, 112), 3, { stroke: "#77757c", w: w(3) }); const c = ell(330, 200, 146, 140); sh(b, c, 4, "#f4f3ee"); clip(c.map(b), inside);
    clip(c.map(b), () => { for (let i = -22; i < 24; i++) { hair(b([330 + i * 14 - 150, 50]), b([330 + i * 14 + 150, 350]), "#b9bcc2", .32); hair(b([330 + i * 14 + 150, 50]), b([330 + i * 14 - 150, 350]), "#b9bcc2", .32); } }); ln(b, [...c, c[0]], 90, { stroke: "#77757c", w: w(3.4) }); ln(b, bez([420, 74], [432, 84, 440, 92, 448, 104]), 91, { w: w(1.6) });
    curtain(b, -6, 206, 5, 60, 110);
  };
  // a strip of toilet paper along a line, with its perforations
  const strip = (b, q, hw, id) => { const N = q.length - 1, nor = i => { const a = q[Math.max(0, i - 1)], c = q[Math.min(N, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [-(c[1] - a[1]) / l * hw, (c[0] - a[0]) / l * hw]; }, A = q.map((c, i) => { const [x, y] = nor(i); return [c[0] + x, c[1] + y]; }), B = q.map((c, i) => { const [x, y] = nor(i); return [c[0] - x, c[1] - y]; }); sh(b, [...A, ...B.slice().reverse()], id, CREAM, { w: w(.7) }); for (let i = 5; i < N - 1; i += 5) ln(b, [A[i], B[i]], id + i, { w: w(.35), stroke: "#d9a79a" }); };
  // aMiu's own window, from the photos: dark frames, white blinds, the tower next door with its orange panels, and the low city far below. All of it behind closed glass
  const FRAMES = "#55525f", duckie = (b, x, y, s, id) => { sh(b, bez([x - s, y - s * .5], [x - s * 1.1, y + s * .5, x - s * .6, y + s * .62, x, y + s * .6], [x + s * .8, y + s * .62, x + s * 1.1, y, x + s * 1.2, y - s * .7], [x + s * .7, y - s * .3, x + s * .3, y - s * .5, x - s, y - s * .5]), id, "#f9cf3f"); sh(b, ell(x - s * .5, y - s * .95, s * .58, s * .55), id + 1, "#f9cf3f"); sh(b, bez([x - s * .98, y - s * 1.06], [x - s * 1.3, y - s * 1.1, x - s * 1.55, y - s * .95, x - s * 1.5, y - s * .84], [x - s * 1.3, y - s * .72, x - s * 1.1, y - s * .74, x - s * .96, y - s * .8]), id + 2, "#ef8a3c", { w: w(.7) }); sh(b, ell(x - s * .66, y - s * 1.08, s * .08, s * .1), id + 3, "#2d2624", { stroke: null }); ln(b, bez([x, y - s * .1], [x + s * .2, y + s * .26, x + s * .6, y + s * .2, x + s * .76, y - s * .16]), id + 4, { w: w(.6) }); };
  const tower = (b, x, W, y0, y1, id, night) => { box(b, x, y0 - 20, W, y1 - y0 + 40, id, night ? "#8f9aa0" : "#f6f1e6", { w: w(.7) }); const k = W / 100; for (let y = y0 + 6, i = 0; y < y1; y += 62 * k, i++) { box(b, x + 12 * k, y, 30 * k, 44 * k, id + 4 + i * 9, night && hash(id + i) > .5 ? "#f6dc8c" : FRAMES, { w: w(.45) }); ln(b, [[x + 12 * k, y + 30 * k], [x + 42 * k, y + 30 * k]], id + 5 + i * 9, { w: w(.4), stroke: "#c9ced6" }); box(b, x + 60 * k, y - 8 * k, 20 * k, 58 * k, id + 6 + i * 9, night ? "#b06a4c" : "#ee8350", { w: w(.45) }); box(b, x + 60 * k, y + 8 * k, 20 * k, 20 * k, id + 7 + i * 9, night && hash(id + i + .5) > .4 ? "#f6dc8c" : FRAMES, { w: w(.4) }); } };
  const town = (b, x0, x1, y, h, id) => { for (let row = 0; row < 3; row++) for (let x = x0 - row * 9, i = 0; x < x1; i++) { const q = id + row * 50 + i, W = 20 + hash(q) * 20, H = 12 + hash(q + .5) * 16, Y = y + row * h / 3; box(b, x, Y - H, W, h - row * h / 3 + H, q, hash(q + .2) > .82 ? "#b9c79a" : ["#f1ece2", "#dfe3e6", "#eed9cc", "#cfd9df"][i % 4], { w: w(.4) }); if (i % 3 === row) box(b, x - 2, Y - H - 5, W + 4, 6, q + 400, i % 2 ? "#e58a79" : "#b9c4cc", { w: w(.35) }); x += W; } };
  const blinds = (b, x, y, W, n, id) => { for (let i = 0; i < n; i++) box(b, x, y + i * 17, W, 9, id + i, "#fbfaf6", { w: w(.45) }); box(b, x, y + n * 17, W, 11, id + n, "#8b8894", { w: w(.5) }); for (const u of [.2, .8]) box(b, x + W * u, y, 11, n * 17 + 14, id + 20 + u, "#d9d8dc", { w: w(.4) }); };
  // a heap of it, n = how much he has brought home so far, 0 to 1
  const heap = (b, x, y, W, H, n, id) => { if (n < .04) return; const k = Math.sqrt(n); for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, X = x + u * W * k * .8, h = H * k * (1 - u * u * .6), a = (hash(id + i) - .5) * 1.6; strip(b, bez([X - W * .26 * k, y - 2], [X - W * .24 * k + a * 8, y - h * 1.1, X + W * .2 * k, y - h * 1.35 + a * 8, X + W * .27 * k, y - h * .2]), 10, id + i * 40); } };

  const scenes = {
    // on the patterned bolster by the window, with the rubber duck for company
    duck(b) {
      box(b, 6, 6, 400, 196, 1, FRAMES); const g = rect(20, 20, 372, 168); sh(b, g, 2, "#dfe8ee"); clip(g.map(b), () => { town(b, 20, 400, 128, 70, 300); tower(b, 232, 120, -10, 190, 60); blinds(b, 18, 22, 376, 3, 150); }); ln(b, [...g, g[0]], 190, { w: w(.9) });
      box(b, -10, 202, 426, 50, 191, "#fffdf8"); box(b, 416, 6, 100, 246, 192, "#8b8894"); duckie(b, 92, 212, 26, 194); for (const [x, y] of [[232, 226], [262, 234]]) sh(b, ell(x, y, 4, 2.6), 200 + x, "#4a3a34", { stroke: null });
      sh(b, bez([-10, 250], [120, 244, 300, 258, 510, 248], [512, 300, 510, 350, 510, 376], [300, 378, 120, 378, -10, 376]), 210, "#c9c7ce"); for (const [x, y] of [[40, 290], [120, 330], [30, 346]]) ln(b, bez([x, y], [x + 40, y - 12, x + 60, y + 8, x + 100, y - 8]), 212 + x, { w: w(.5), stroke: "#8f8c98" });
      const q = bez([196, 376], [214, 310, 256, 262, 330, 250], [400, 240, 470, 262, 486, 310], [492, 340, 486, 364, 480, 376]); sh(b, q, 220, "#f7f4ec"); clip(q.map(b), () => { for (const [i, [x, y]] of [[268, 330], [352, 300], [436, 330], [310, 380], [398, 376]].entries()) { sh(b, [0, 1, 2, 3, 4, 5].map(k => [x + Math.cos(k * 1.047) * 38, y + Math.sin(k * 1.047) * 30]), 224 + i * 9, i % 2 ? "#dbe7ee" : "#5fb0d0", { w: w(.5), stroke: "#4a6f9c" }); for (let k = 0; k < 5; k++) sh(b, ell(x + Math.cos(k * 1.257) * 9, y + Math.sin(k * 1.257) * 8, 5.5, 5), 226 + i * 9 + k, i % 2 ? "#4a6f9c" : "#fffdf8", { stroke: null }); } }); ln(b, q, 220, {});
      lying(S(b, 356, 247, 94), 300);
    },
    // on top of the cube in its checked cover, under the bookshelf
    cube(b) {
      box(b, 120, 12, 360, 14, 1, WOOD); box(b, 120, 26, 360, 100, 2, "#efe9dd"); for (const x of [120, 466]) box(b, x, 12, 14, 126, 3 + x, WOOD); box(b, 112, 124, 376, 15, 5, WOOD);
      const C = [PLUM, "#f2bd4a", "#e58a79", BLUE, "#f7f4ec", LIME, "#5f6b8c", "#c9584e"]; for (let i = 0, x = 142; x < 446; i++) { const W = 13 + hash(i + 3) * 13, h = 54 + hash(i + 3.5) * 32, t = i > 9 ? .12 : 0; sh(b, [[x + t * h, 124 - h], [x + W + t * h, 124 - h], [x + W, 124], [x, 124]], 10 + i, C[Math.floor(hash(i + .2) * 8)], { w: w(.6) }); x += W + 1.5; }
      ln(b, [[62, 372], [64, 92]], 50, { w: w(2), stroke: "#8b93a1" }); box(b, 55, 66, 18, 40, 51, "#8fc07a", { w: w(.7) }); sh(b, bez([56, 68], [34, 54, 8, 38, 10, 16], [40, 4, 90, 4, 116, 16], [112, 38, 96, 54, 74, 68]), 52, "#d2413f"); for (let i = 0; i < 16; i++) ln(b, [[62 + (i - 7.5) * .9, 62], [62 + (i - 7.5) * 6, 20 + Math.abs(i - 7.5) * 1.5]], 54 + i, { w: w(.4), stroke: "#a02c30" });
      const q = bez([182, 376], [178, 330, 176, 280, 184, 244], [250, 226, 370, 226, 432, 242], [440, 290, 438, 340, 434, 376]); sh(b, q, 80, "#f4f1e8"); clip(q.map(b), () => { for (let x = 206; x < 434; x += 30) ln(b, bez([x, 236], [x - 3, 290, x + 3, 330, x, 376]), 82 + x, { w: w(.7), stroke: "#3c3a44" }); for (let y = 272; y < 376; y += 30) ln(b, bez([180, y], [260, y + 9, 350, y + 9, 438, y]), 320 + y, { w: w(.7), stroke: "#3c3a44" }); }); ln(b, q, 80, {}); sh(b, [[236, 286], [258, 284], [260, 318], [240, 320]], 440, "#5f6b8c", { w: w(.6) });
      facing(S(b, 300, 238, 112), 200);
    },
    // flat on the towel at night, with the whole city lit up outside
    lights(b) {
      box(b, -10, 8, 520, 238, 1, FRAMES); const g = rect(-10, 22, 520, 206), t = L.t ?? 1400; sh(b, g, 2, "#2f3658"); clip(g.map(b), () => {
        for (let i = 0; i < 90; i++) { const x = 150 + hash(i) * 350, d = hash(i + .4), y = 112 + d * d * 104, a = 3.5 + d * 6.5 + hash(i + .7) * 3; p.ctx.globalAlpha = .55 + .35 * Math.sin(t / 700 + i * 2.1); sh(b, ell(x, y, a, a), 20 + i, ["#f9cf6a", "#ffe6a8", "#f2a25c", "#bcd6ee", "#fffdf0", "#f9cf6a"][i % 6], { stroke: null }); } p.ctx.globalAlpha = 1; tower(b, 20, 124, -20, 240, 130, true); });
      box(b, -10, 226, 520, 18, 180, FRAMES); ln(b, [[330, 22], [330, 228]], 181, { w: w(2), stroke: FRAMES });
      sh(b, bez([-10, 262], [80, 244, 200, 258, 300, 248], [380, 242, 460, 256, 510, 248], [512, 300, 510, 350, 510, 376], [300, 378, 120, 378, -10, 376]), 190, "#f3e6cf"); clip(rect(-10, 240, 520, 136).map(b), () => { for (let i = 0; i < 70; i++) { const x = hash(i + 9) * 500, y = 268 + hash(i + 9.5) * 100; ln(b, bez([x, y], [x + 2, y - 7, x + 10, y - 6, x + 9, y + 2]), 200 + i, { w: w(.35), stroke: "#d3b995" }); } ln(b, bez([-10, 312], [80, 306, 150, 322, 200, 372]), 280, { w: w(4), stroke: "#d9744a" }); });
      lying(S(b, 290, 270, 128), 300);
    },
    // napping along the curtain rail
    rail(b) { ln(b, [[4, 150], [496, 150]], 1, { w: w(2.4) }); for (const x of [6, 494]) sh(b, ell(x, 150, 11), 3 + x, "#f4d28c"); lying(S(b, 288, 142, 118), 30); curtain(b, 12, 476, 11, 134, 100); },
    // only his face above the curtains
    curtains(b) { ln(b, [[4, 150], [496, 150]], 1, { w: w(2.4) }); for (const x of [6, 494]) sh(b, ell(x, 150, 11), 3 + x, "#f4d28c"); const m = S(b, 306, 98, 112); fur(m, bez([-1.5, .5], [-1.2, -.1, -.6, -.28, 0, -.2], [.3, -.1, .4, .3, .4, .5]), 20, { n: 110, len: .11, dir: () => 2.9 }); tail(m, bez([-1.1, .25], [-1.4, .1, -1.7, .3, -1.95, .55]), .18, 25, 90); face(m, 30); curtain(b, 12, 476, 11, 134, 100); },
    // in the roll of paper on top of the fridge
    tube(b) {
      box(b, 70, 168, 250, 210, 1, "#8c8a92"); box(b, 82, 180, 226, 64, 2, "#a3a1a9", { w: w(.7) }); ln(b, [[70, 254], [320, 254]], 3); ln(b, [[290, 272], [290, 330]], 4, { w: w(1.6) }); sh(b, ell(130, 306, 25), 5, "#f4d28c"); ln(b, bez([116, 306], [122, 318, 138, 318, 144, 306]), 6, { w: w(.7) }); box(b, 160, 200, 52, 26, 7, PALE, { w: w(.6) });
      sh(b, [...bez([210, 22], [300, 12, 430, 0, 486, 10]), ...bez([486, 150], [430, 164, 300, 172, 210, 172])], 10, CREAM); for (const y of [40, 148]) ln(b, bez([230, y], [320, y - 4, 420, y - 6, 480, y - 6]), 12 + y, { w: w(.5) });
      const h = ell(208, 97, 78, 76); sh(b, h, 14, "#4c3b3b"); clip(h.map(b), () => { fur(S(b, 214, 140, 100), ell(.1, .1, .6, .5), 16, { n: 60 }); face(S(b, 204, 98, 104, .1), 20); }); ln(b, ell(208, 97, 78, 76), 60, { w: w(1.1) }); ln(b, bez([262, 150], [286, 138, 292, 168, 270, 166]), 61, { stroke: "#e9e2d6", w: w(1.8) });
      box(b, 350, 300, 120, 66, 62, WOOD); ln(b, [[350, 318], [470, 318]], 63, { w: w(.6) });
    },
    // caught with the pumpkin squash
    dinner(b) {
      if (!pic(b, "squash", 388, 312, 100)) { sh(b, bez([282, 338], [262, 300, 300, 268, 350, 262], [410, 254, 470, 270, 484, 300], [494, 330, 460, 352, 400, 356], [350, 360, 300, 360, 282, 338]), 1, "#5f9466"); for (const [x, c] of [[330, 268], [390, 262], [440, 270]]) ln(b, bez([x, c], [x - 18, 290, x - 18, 330, x + 4, 354]), x, { stroke: "#3f6d49", w: w(.6) });
      sh(b, bez([284, 330], [270, 302, 298, 280, 330, 276], [352, 286, 334, 306, 346, 322], [336, 344, 300, 350, 284, 330]), 5, "#d3e08a", { w: w(.7) }); for (const [i, [x, y]] of [[300, 300], [316, 318], [320, 292]].entries()) sh(b, ell(x, y, 6, 3.4, 0, TAU, i), 6 + i, "#f4d28c", { w: w(.4) }); }
      [[30, 352], [70, 340], [248, 352], [232, 338], [466, 352], [440, 358], [20, 330], [262, 358]].forEach(([x, y], i) => sh(b, bez([x, y], [x + 6, y - 12, x + 20, y - 10, x + 24, y - 2], [x + 18, y + 4, x + 8, y + 6, x, y]), 20 + i, i % 2 ? "#5f9466" : "#d3e08a", { w: w(.5) }));
      eating(S(b, 214, 352, 146), 40);
    },
    // stretched along the bed, next to somebody's homework
    bed(b) {
      sh(b, bez([20, 190], [140, 172, 340, 178, 480, 186], [488, 220, 490, 250, 486, 280], [340, 290, 160, 288, 14, 280], [10, 250, 14, 220, 20, 190]), 1, "#cfd0e6"); for (const x of [90, 420]) ln(b, bez([x, 192], [x + 14, 220, x - 10, 250, x + 8, 280]), x, { w: w(.4) });
      sh(b, [[250, 190], [430, 176], [446, 232], [262, 250]], 4, "#5d6068"); sh(b, [[276, 168], [408, 158], [424, 212], [286, 226]], 5, "#f2bd4a"); sh(b, [[286, 226], [424, 212], [426, 226], [288, 240]], 6, CREAM, { w: w(.7) }); sh(b, [[276, 168], [316, 165], [327, 222], [286, 226]], 7, "#6f7fc4", { w: w(.7) }); for (const y of [0, 14, 28]) ln(b, [[336, 182 + y], [394 - y, 177 + y]], 8 + y, { w: w(.7) });
      sh(b, bez([60, 196], [50, 170, 160, 160, 170, 186], [180, 222, 170, 236, 110, 238], [60, 238, 54, 222, 60, 196]), 40, CREAM); 
      box(b, 6, 256, 488, 44, 41, WOOD); grain(b, 10, 258, 480, 40, 42, 4); box(b, 22, 300, 456, 62, 50, "#cf9468"); for (const x of [40, 190, 340]) box(b, x, 312, 122, 38, 51 + x, WOOD, { w: w(.7) });
      if (!L.gone) flat(S(b, 262, 274, 116, 0), 60);
    },
    // draped over the arm of the desk chair
    armrest(b) {
      sh(b, bez([330, 372], [334, 300, 350, 270, 352, 240]), 1, null, { close: false, w: w(4.5), stroke: "#5b5560" }); sh(b, bez([40, 212], [60, 178, 420, 178, 462, 206], [480, 232, 450, 262, 400, 262], [280, 268, 120, 266, 70, 256], [36, 246, 30, 230, 40, 212]), 2, "#77707c");
      sh(b, bez([300, 372], [330, 330, 420, 320, 490, 340], [496, 350, 498, 362, 496, 372]), 4, BLUE); ln(b, bez([360, 372], [380, 350, 420, 344, 450, 350]), 5, { w: w(.5) });
      lying(S(b, 268, 206, 130), 30, { tail: [[-1.0, -.24], [-1.5, -.2, -1.86, .1, -1.74, .6], [-1.68, .86, -1.5, 1.04, -1.3, 1.06]] });
    },
    // hello, very close
    hello(b) {
      sh(b, bez([20, 372], [24, 300, 120, 268, 250, 268], [380, 268, 476, 300, 480, 372]), 1, "#77707c"); sh(b, bez([4, 372], [0, 200, 20, 60, 60, 20], [90, 90, 96, 220, 80, 372]), 2, LILAC);
      const m = S(b, 272, 176, 232); fur(m, bez([-.66, .5], [-.86, 0, -.6, -.6, -.1, -.64], [.5, -.64, .84, -.1, .7, .5]), 5, { n: 170, dir: x => 1.57 + x, len: .1 }); stripes(m, bez([-.66, .0], [-.64, -.26, -.5, -.44, -.36, -.52]), .03, 8);
      face(m, 20); for (const s of [-1, 1]) paw(S(b, 262 + s * 34, 292, 230, s * .5), 80 + s * 9);
    },
    // a head and two hands out of the wardrobe
    wardrobe(b) {
      ln(b, [[10, 26], [490, 26]], 1, { w: w(2) }); const cloth = (x, W, id, f, ink) => knit(b, bez([x + W * .3, 40], [x + W * .1, 60, x, 80, x, 120], [x - 6, 220, x + 4, 300, x - 4, 372], [x + W * .4, 366, x + W * .7, 376, x + W, 372], [x + W + 6, 280, x + W - 6, 200, x + W, 120], [x + W, 80, x + W * .9, 60, x + W * .7, 40]), id, f, ink);
      for (const x of [86, 226, 400]) ln(b, bez([x, 44], [x, 30, x + 12, 24, x + 4, 14]), 2 + x, { w: w(.9) });
      cloth(20, 130, 10, "#e6ded2", "#c9bba8"); cloth(336, 140, 14, LIME, "#8d9c3e");
      const m = S(b, 176, 190, 168, -.1); fur(m, bez([-.34, .2], [-.5, .5, -.52, .9, -.46, 1.3], [0, 1.3, .3, 1.3, .6, 1.3], [.6, .9, .5, .4, .3, .2]), 30, { n: 90, dir: () => 1.57 }); shape(bez([-.16, .36], [-.24, .6, -.26, .9, -.2, 1.3], [0, 1.3, .1, 1.3, .2, 1.3], [.22, .9, .2, .6, .16, .36]).map(m), 32, { fill: PALE, stroke: null }); face(m, 40);
      cloth(206, 148, 18, LILAC, "#8f78bd"); for (const y of [120, 200, 280]) sh(b, bez([210, y], [250, y + 12, 310, y + 10, 350, y - 2], [352, y + 12, 352, y + 20, 350, y + 26], [310, y + 38, 250, y + 40, 208, y + 28]), 90 + y, LIME, { w: w(.5) });
      for (const [y, i] of [[254, 0], [306, 1]]) hand(S(b, 212, y, 190, -1.35), 130 + i * 9);
    },
    // guarding the shopping bag and the good jumper
    jumper(b) {
      knit(b, bez([300, 372], [290, 240, 320, 110, 380, 60], [440, 40, 480, 60, 496, 90], [500, 200, 498, 300, 496, 372]), 1, "#a9a65c", "#7a7838"); knit(b, bez([10, 372], [0, 230, 20, 110, 70, 50], [120, 60, 140, 160, 130, 372]), 3, LILAC, "#8f78bd");
      sh(b, bez([90, 250], [160, 276, 330, 280, 420, 262], [430, 310, 410, 350, 392, 374], [300, 376, 200, 376, 120, 374], [96, 340, 88, 290, 90, 250]), 5, LIME); ln(b, bez([92, 262], [170, 288, 330, 292, 420, 274]), 6, { w: w(1.8), stroke: "#8d9c3e" }); for (let i = 0; i < 12; i++) sh(b, ell(140 + (i % 4) * 26 + (i > 3 && i < 8) * 13, 306 + Math.floor(i / 4) * 20, 9, 8), 10 + i, CREAM, { w: w(.5) });
      const m = S(b, 270, 262, 170, 0, -1); fur(m, bez([-1.0, 0], [-1.1, -.6, -.74, -.98, -.3, -.92], [.06, -.86, .34, -.66, .36, -.34], [.3, -.1, .1, .02, -.1, .02]), 30, { n: 150, dir: () => 2.6, len: .1 }); stripes(m, bez([-.76, -.44], [-.6, -.62, -.4, -.6, -.2, -.46]), .04, 33); profile(at(m, .36, -.58, 1, .02), 40);
      knit(b, bez([250, 246], [330, 216, 420, 226, 470, 250], [476, 290, 440, 304, 400, 300], [340, 290, 280, 286, 246, 276]), 80, LILAC, "#8f78bd"); for (const x of [270, 226]) hand(S(b, x, 254, 150), 90 + x);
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
      const m = S(b, 268, 236, 168); tail(m, bez([-.7, -.1], [-1.1, .1, -1.4, -.1, -1.46, -.44]), .19, 5, 150); fur(m, bez([-.96, .06], [-1.1, -.54, -.7, -.9, -.26, -.86], [.14, -.8, .36, -.54, .36, -.26], [.3, 0, .1, .1, -.1, .1]), 10, { n: 150, dir: () => 2.7 }); stripes(m, bez([-.72, -.36], [-.56, -.54, -.34, -.54, -.14, -.4]), .04, 13);
      profile(at(m, .38, -.42, .96, .16), 20); for (const x of [.16, .42]) hand(at(m, x, .1, .95), 50 + x * 40);
      sh(b, bez([20, 4], [70, 30, 110, 60, 150, 84], [186, 90, 224, 92, 252, 104], [262, 112, 254, 122, 240, 120], [250, 128, 242, 138, 228, 134], [232, 144, 222, 150, 208, 144], [180, 138, 150, 140, 120, 132], [70, 110, 20, 80, -6, 60]), 70, "#f3cdb0"); ln(b, bez([206, 108], [222, 110, 232, 114, 240, 120]), 71, { w: w(.6) }); ln(b, bez([200, 122], [212, 124, 222, 128, 228, 134]), 72, { w: w(.6) });
    },
    // lost in the blue blanket
    blanket(b) {
      sh(b, bez([6, 372], [0, 250, 50, 150, 150, 128], [240, 108, 330, 100, 390, 130], [470, 160, 500, 260, 494, 372]), 1, BLUE); for (const [i, c] of [[[60, 200], [110, 160, 180, 150, 230, 160]], [[420, 170], [450, 220, 450, 290, 430, 350]], [[30, 320], [80, 350, 140, 350, 200, 364]], [[330, 126], [360, 150, 390, 160, 420, 164]]].entries()) ln(b, bez(...c), 3 + i, { w: w(.7), stroke: "#4a74b4" });
      curled(S(b, 252, 226, 122, -.2), 20);
      sh(b, bez([40, 372], [90, 330, 170, 318, 250, 330], [330, 340, 400, 316, 460, 330], [480, 344, 486, 360, 486, 372]), 60, "#8fb6e8"); ln(b, bez([120, 366], [190, 340, 260, 350, 320, 362]), 61, { w: w(.6), stroke: "#4a74b4" });
    },
    // a whole squirrel in one hand
    held(b) {
      const m = S(b, 250, 160, 178); tail(b, bez([150, 200], [120, 250, 130, 300, 150, 356]), 24, 1, 120); loaf(m, 10);
      sh(b, bez([282, 372], [280, 326, 240, 306, 190, 292], [110, 270, 84, 220, 82, 160], [80, 124, 116, 122, 122, 154], [130, 210, 170, 232, 240, 240], [330, 246, 384, 250, 404, 290], [424, 330, 430, 350, 434, 372]), 90, SKIN); ln(b, bez([190, 292], [230, 296, 262, 286, 290, 268]), 91, { w: w(.5) }); sh(b, bez([88, 160], [86, 132, 110, 130, 114, 154]), 92, "#dfe9ea", { w: w(.5) });
      paw(S(b, 292, 246, 160, -.5), 93); paw(S(b, 392, 262, 160, -.3), 98);
    },
    // on the sofa, with somebody waving
    sofa(b) {
      const G = "#a8a6a8"; sh(b, bez([-10, 372], [0, 200, 10, 130, 60, 120], [200, 108, 400, 112, 470, 126], [510, 150, 510, 260, 510, 372]), 1, "#bdbbbd"); sh(b, bez([330, 172], [380, 146, 450, 150, 486, 164], [494, 210, 490, 260, 484, 300], [430, 306, 370, 300, 336, 296], [326, 250, 322, 210, 330, 172]), 2, "#6f93b8");
      const h = at(b, 120, 226, 1, (L.wave ?? L.sway ?? 0) * .22); sh(h, [[-24, 80], [-20, -10], [22, -10], [28, 80]], 3, SKIN); for (const [i, [x, y, l, r]] of [[-34, -74, 28, -.5], [-14, -92, 34, -.2], [8, -96, 36, .04], [28, -84, 32, .3], [44, -40, 26, .95]].entries()) sh(h, ell(x, y, 10, l, 0, TAU, r), 4 + i, SKIN); sh(h, bez([-32, -10], [-44, -60, -30, -76, 0, -76], [34, -76, 46, -40, 26, -6], [10, 6, -16, 6, -32, -10]), 10, SKIN); shape(ell(0, -44, 26, 24).map(h), 11, { fill: SKIN, stroke: null });
      sh(b, bez([-10, 372], [20, 310, 90, 288, 200, 286], [330, 284, 430, 290, 510, 316], [512, 340, 510, 360, 510, 372]), 12, G); clip(rect(0, 300, 500, 72).map(b), () => { for (let y = 306; y < 372; y += 13) for (let x = (y % 2) * 9; x < 500; x += 19) hair(b([x, y]), b([x + 9, y]), "#d5d3d3", .8); }); facing(S(b, 262, 300, 146), 20);
    },
    // in a ball on the pink towel
    towel(b) { fluff(b, 220, 1); curled(S(b, 226, 208, 118, .1), 20); face(S(b, 318, 236, 128, .22), 50); },
    // high five
    highfive(b) {
      sh(b, bez([40, 250], [40, 100, 60, 40, 90, 30], [240, 20, 400, 24, 440, 36], [456, 100, 460, 200, 456, 290]), 1, "#8d8b93"); sh(b, [[-10, 262], [510, 290], [510, 344], [-10, 316]], 2, "#f0c98f"); grain(b, 10, 276, 470, 40, 3, 3);
      facing(S(b, 262, 282, 156), 20); const y = -8 - Math.max(0, L.hop || 0) * 26; sh(b, bez([186, 380 + y], [186, 330 + y, 188, 300 + y, 206, 292 + y], [226, 292 + y, 232, 330 + y, 238, 380 + y]), 90, SKIN); ln(b, bez([196, 312 + y], [202, 304 + y, 212, 304 + y, 218, 312 + y]), 91, { w: w(.5) });
    },
    // a pat before bed
    fleece(b) {
      box(b, -8, 90, 516, 170, 1, "#b9805e"); box(b, -8, 74, 516, 22, 2, "#9c6a4c"); for (const x of [16, 138, 260, 382]) box(b, x, 114, 100, 76, 3 + x, WOOD, { w: w(.7) }); fluff(b, 236, 5);
      tail(S(b, 214, 236, 140), bez([-.5, .1], [-1.0, .2, -1.2, -.2, -.9, -.46]), .2, 30, 130); loaf(S(b, 238, 208, 150), 40);
      const y = (L.sway || 0) * 6; sh(b, bez([510, 190], [440, 180, 400, 150, 350, 122 + y], [320, 104 + y, 280, 100 + y, 244, 110 + y], [230, 118 + y, 240, 130 + y, 262, 130 + y], [300, 136 + y, 330, 170, 370, 214], [420, 250, 470, 256, 510, 256]), 100, SKIN); for (const d of [0, 11]) ln(b, bez([252 + d, 112 + d + y], [274, 110 + d + y, 290, 114 + d + y, 304, 122 + d + y]), 101 + d, { w: w(.5) });
    },
    // tucked in
    quilt(b) {
      sh(b, bez([-10, 330], [30, 160, 120, 62, 250, 60], [390, 60, 460, 180, 510, 300], [510, 330, 510, 350, 510, 372], [300, 372, 100, 372, -10, 372]), 1, "#d6e5c8"); sh(b, bez([14, 340], [50, 180, 130, 84, 250, 82], [376, 84, 440, 190, 484, 310], [480, 330, 470, 350, 460, 372], [300, 372, 100, 372, 14, 340]), 2, "#dfe6f2");
      for (const [i, [x, y, a]] of [[80, 220, -.8], [120, 150, -.5], [190, 112, -.2], [270, 104, .2], [346, 132, .6], [400, 200, .9], [442, 280, 1.1], [54, 300, -1.1]].entries()) { const m = at(b, x, y, 1, a); ln(m, bez([-26, 10], [-10, -4, 10, 6, 26, -8]), 10 + i * 7, { stroke: "#5268ad", w: w(.7) }); for (const [q, z, t] of [[-14, -8, .5], [4, -10, -.4], [16, 8, .7], [-6, 13, -.5]]) shape(ell(q, z, 10, 5, 0, TAU, t).map(m), 11 + i * 7 + q, { fill: "#5268ad", stroke: null }); }
      const c = bez([100, 350], [104, 230, 170, 158, 256, 158], [350, 158, 400, 250, 410, 350]); sh(b, c, 80, "#4c3b3b"); clip(c.map(b), () => loaf(S(b, 254, 256, 170), 84)); ln(b, c, 81, { w: w(1.4) });
      sh(b, bez([-10, 340], [100, 316, 180, 330, 250, 336], [340, 330, 420, 312, 510, 336], [512, 350, 510, 366, 510, 376], [300, 376, 100, 376, -10, 376]), 130, "#8b8389"); for (const s of [-1, 1]) paw(S(b, 254 + s * 74, 330, 150, s * .4), 134 + s * 9);
    },
    // king of the orange cap
    cap(b) {
      box(b, 10, 20, 480, 352, 1, WOOD); grain(b, 14, 24, 470, 24, 2, 2); box(b, 40, 52, 420, 262, 3, "#7d5646"); facing(S(b, 250, 262, 152), 20);
      sh(b, bez([70, 316], [90, 260, 170, 240, 250, 240], [330, 240, 410, 262, 430, 316], [400, 300, 330, 272, 250, 272], [170, 272, 110, 294, 70, 316]), 90, "#f07f50"); sh(b, bez([112, 314], [150, 284, 200, 276, 250, 276], [300, 276, 350, 284, 388, 314]), 91, "#4c3b3b"); sh(b, bez([200, 314], [204, 292, 230, 284, 250, 284], [280, 284, 300, 292, 304, 314]), 92, "#c9563a", { w: w(.6) }); ln(b, bez([90, 296], [130, 264, 190, 254, 250, 254], [310, 254, 370, 266, 412, 298]), 93, { w: w(.5) });
      for (const s of [-1, 1]) paw(S(b, 250 + s * 54, 250, 158, s * .3), 100 + s * 9); box(b, 10, 312, 480, 60, 120, WOOD); grain(b, 14, 316, 470, 50, 121, 4); sh(b, ell(250, 346, 17, 16), 130, "#d9735f");
    },
    // just passing the fruit
    fruit(b) {
      sh(b, [[-10, 230], [510, 230], [510, 376], [-10, 376]], 1, WOOD); for (const x of [40, 180, 320, 460]) sh(b, [[x, 230], [x + 24, 230], [x + 60, 374], [x + 16, 374]], 2 + x, "#8a5d4b", { stroke: null });
      const d = bez([210, 244], [214, 110, 300, 50, 390, 50], [470, 50, 510, 100, 516, 244]); sh(b, d, 3, CREAM); clip(d.map(b), () => { for (let x = 210; x < 520; x += 15) hair(b([x + 6, 60]), b([x, 236]), "#c9c4bd", .9); }); for (const y of [146, 240]) ln(b, bez([y < 200 ? 226 : 204, y], [300, y + 14, 420, y + 14, 516, y]), y, { w: w(1.7), stroke: "#e9e4dc" }); ln(b, bez([204, 246], [300, 262, 420, 262, 516, 248]), 5, { w: w(.8) });
      const m = S(b, 96, 262, 158); fur(m, bez([-.9, -.1], [-.9, -.8, -.5, -1.02, -.1, -.98], [.3, -.92, .52, -.7, .5, -.4], [.5, -.1, .2, .02, -.1, .02]), 30, { n: 140, dir: () => Math.PI, len: .11 }); stripes(m, bez([-.7, -.54], [-.4, -.7, -.1, -.66, .16, -.44]), .05, 34); hand(at(m, .38, .02, 1), 36); hand(at(m, .1, .04, 1), 46); profile(at(m, .56, -.72, .98, .1), 50);
      sh(b, bez([236, 300], [246, 352, 290, 370, 350, 370], [410, 370, 456, 352, 466, 300]), 80, "#e9eef8"); sh(b, ell(351, 300, 116, 30), 84, "#e9eef8"); for (let i = 0; i < 70; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + .5)); shape(ell(351 + Math.cos(a) * r * 104, 300 + Math.sin(a) * r * 24, 2 + hash(i + .2) * 4, 2 + hash(i + .7) * 2).map(b), 90 + i, { fill: "#5f7ec9", stroke: null, amp: 0 }); }
      if (!pic(b, "slice", 372, 296, 84, -.04)) { sh(b, bez([286, 280], [340, 266, 420, 266, 476, 262], [470, 296, 420, 316, 370, 314], [324, 312, 296, 304, 286, 280]), 170, "#f2a65a"); ln(b, bez([300, 290], [350, 300, 420, 296, 466, 276]), 171, { stroke: "#a9b45c", w: w(1.6) }); }
    },
    // tongue out on the boxing glove
    glove(b) {
      loaf(S(b, 266, 142, 176, -.04), 20); tail(b, bez([384, 206], [440, 220, 470, 256, 486, 316]), 24, 10, 110);
      const g = bez([20, 372], [40, 280, 130, 214, 250, 212], [380, 212, 460, 280, 484, 372]); sh(b, g, 90, "#5f5b66"); clip(g.map(b), () => sh(b, bez([0, 380], [30, 270, 120, 190, 262, 204], [200, 240, 170, 300, 164, 380]), 91, "#a65aa6")); ln(b, g, 90); ln(b, bez([276, 216], [220, 250, 190, 310, 184, 372]), 93, { stroke: "#e3a5dd", w: w(.7) }); for (const [x, y] of [[84, 300], [120, 330], [150, 262], [70, 350], [330, 250], [410, 300]]) sh(b, ell(x, y, 7, 3, 0, TAU, x), 100 + x, "#efe9e4", { w: w(.4) });
      for (const s of [-1, 1]) paw(S(b, 262 + s * 62, 226, 168, s * .2), 110 + s * 9);
    },
    // living in the hoodie
    hoodie(b) {
      box(b, 10, 8, 480, 372, 1, "#4c3b3b"); sh(b, bez([250, 8], [330, 0, 420, 20, 496, 8], [500, 120, 500, 260, 496, 376], [400, 370, 330, 376, 260, 372], [300, 260, 310, 160, 250, 8]), 2, "#f3ead0"); for (const [i, q] of [bez([270, 20], [330, 10, 420, 20, 480, 30], [470, 90, 420, 100, 380, 120], [340, 100, 310, 80, 270, 20]), bez([310, 300], [360, 260, 440, 280, 490, 270], [494, 320, 490, 350, 488, 372], [420, 366, 350, 370, 300, 366])].entries()) sh(b, q, 3 + i, "#7fae7a"); for (let i = 0; i < 60; i++) { const x = 320 + hash(i) * 160, y = 20 + hash(i + .5) * 340; ln(b, bez([x, y], [x + 4, y - 8, x + 12, y - 6, x + 11, y + 2]), 200 + i, { w: w(.35), stroke: "#cdbf98" }); }
      sh(b, bez([130, 100], [230, 60, 330, 110, 330, 200], [330, 290, 230, 320, 130, 300]), 6, "#4c3b3b"); const m = S(b, 214, 196, 176, -.34); fur(m, bez([-.8, -.4], [-.4, -.5, .1, -.4, .2, 0], [.2, .4, -.2, .6, -.7, .6]), 30, { n: 80, dir: () => Math.PI }); profile(at(m, .14, 0, 1.12), 40);
      sh(b, bez([-10, 4], [60, 0, 110, 4, 170, 8], [150, 130, 130, 250, 126, 376], [80, 374, 30, 376, -10, 374]), 90, "#76917f"); ln(b, bez([134, 8], [112, 130, 94, 250, 92, 372]), 91, { stroke: "#d8d3dc", w: w(3) }); for (let i = 0; i < 24; i++) { const u = i / 23, x = 172 - 44 * u - Math.sin(u * 3) * 6, y = 14 + u * 352; hair(b([x - 5, y]), b([x + 6, y + 2]), "#efe6cf", 1.5); }
      const y = (L.sway || 0) * 7; sh(b, bez([190, 380], [180, 340, 160, 320, 168, 292 + y], [174, 262 + y, 196, 246 + y, 212, 238 + y], [228, 236 + y, 230, 250 + y, 222, 262 + y], [246, 250 + y, 260, 262 + y, 250, 282 + y], [280, 310, 300, 340, 310, 380]), 120, SKIN); ln(b, bez([222, 262 + y], [212, 274 + y, 206, 286 + y, 206, 300 + y]), 121, { w: w(.5) });
    },
    // the nest he built out of everything that went missing
    nest(b) {
      const T = Things(p), th = (n, x, y, r, t, i) => { const q = b([x, y]); T[n](q[0], q[1], r * (b([1, 0])[0] - b([0, 0])[0]), t, i); };
      sh(b, bez([20, 360], [-10, 270, 60, 190, 160, 176], [300, 156, 440, 190, 476, 270], [496, 320, 486, 350, 470, 366]), 1, LILAC); sh(b, bez([50, 300], [90, 200, 240, 170, 330, 196], [420, 214, 460, 260, 456, 310]), 2, "#6b4a43"); loaf(S(b, 256, 204, 156), 10);
      sh(b, bez([10, 372], [10, 300, 60, 262, 130, 276], [170, 290, 210, 306, 240, 304], [250, 330, 250, 350, 246, 372]), 80, BLUE); sh(b, bez([200, 372], [200, 320, 260, 286, 330, 296], [390, 262, 470, 268, 492, 330], [494, 350, 492, 360, 488, 372]), 82, LIME); sh(b, bez([110, 372], [120, 330, 170, 312, 230, 318], [290, 322, 320, 340, 330, 372]), 84, "#f2a59a"); for (const [i, q] of [[[40, 330], [70, 300, 110, 300, 150, 312]], [[300, 330], [340, 310, 400, 306, 450, 326]], [[150, 352], [190, 336, 240, 338, 290, 356]]].entries()) ln(b, bez(...q), 86 + i, { w: w(.6) });
      sh(b, bez([396, 316], [370, 330, 330, 318, 300, 336], [270, 352, 230, 340, 190, 356], [194, 366, 200, 368, 206, 370], [250, 356, 290, 366, 316, 350], [346, 336, 380, 346, 404, 332]), 90, CREAM, { w: w(.7) }); th("roll", 420, 306, 40, .3, 92); th("mask", 92, 300, 46, -.3, 100); th("sock", 262, 334, 36, .35, 110); th("mask", 330, 282, 32, .2, 130); for (const x of [-60, 64]) paw(S(b, 254 + x, 282, 140, -x * .005), 120 + x);
    },
    // on top of the door, where nobody can reach him
    door(b) { box(b, 108, 132, 284, 250, 1, WOOD); grain(b, 112, 136, 270, 230, 2, 5); for (const x of [148, 262]) for (const [y, h] of [[172, 84], [272, 120]]) box(b, x, y, 90, h, 3 + x + y, "#cf9468", { w: w(.7) }); sh(b, ell(362, 268, 12), 5, "#f4d28c"); lying(S(b, 262, 128, 118), 20, { tail: [[-1.0, -.24], [-1.4, -.24, -1.62, .1, -1.6, .5], [-1.58, .8, -1.46, 1.0, -1.3, 1.1]] }); },
    // on top of the books
    bookcase(b) { shelves(b); facing(S(b, 236, 164, 108), 200); },
    // asleep beside you while you work
    desk(b) {
      sh(b, [[-10, 262], [510, 262], [510, 376], [-10, 376]], 1, WOOD); grain(b, 10, 276, 480, 90, 2, 4); sh(b, [[24, 96], [206, 84], [222, 244], [46, 254]], 6, "#6d6a75"); sh(b, [[40, 110], [194, 100], [207, 230], [58, 238]], 7, "#dcecf0", { w: w(.7) }); for (let i = 0; i < 6; i++) ln(b, [[66 + i * 2, 132 + i * 15], [66 + i * 2 + 50 + hash(i) * 66, 128 + i * 15]], 8 + i, { w: w(.6), stroke: "#7f8db5" });
      sh(b, [[42, 256], [226, 246], [262, 296], [58, 312]], 16, "#8d8a95"); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = 66 + i * 17 + j * 6, y = 264 + j * 12 - i; box(b, x, y, 12, 7, 20 + j * 9 + i, CREAM, { stroke: null }); }
      const y = Math.abs(L.sway || 0) * 6; sh(b, bez([60, 382], [70, 344, 96, 318 - y, 120, 296 - y], [130, 284 - y, 142, 288 - y, 140, 298 - y], [150, 284 - y, 164, 288 - y, 160, 300 - y], [172, 290 - y, 184, 296 - y, 176, 308 - y], [166, 330, 158, 350, 160, 382]), 60, SKIN); curled(S(b, 372, 236, 92), 80); face(S(b, 314, 258, 104, -.2), 120, { look: [0, 0] });
    },
    // chomp
    bite(b) {
      sh(b, bez([-10, 372], [0, 300, 120, 270, 260, 276], [400, 282, 480, 310, 510, 340], [510, 350, 510, 366, 510, 376]), 1, LILAC); const m = S(b, 176, 306, 158); tail(m, bez([-.6, -.2], [-.9, -.2, -1.04, -.5, -.86, -.92]), .19, 5, 130); fur(m, bez([-.8, -.12], [-.92, -.78, -.52, -1.08, -.06, -1.02], [.34, -.94, .5, -.6, .46, -.3], [.42, .02, .1, .08, -.2, .06], [-.6, .06, -.78, .04, -.8, -.12]), 10, { n: 150, dir: () => 2.6 }); stripes(m, bez([-.6, -.56], [-.42, -.78, -.12, -.74, .1, -.54]), .05, 13);
      const g = Math.abs(L.sway || 0) * 5; sh(b, bez([510, 104], [450, 130, 410, 150, 380, 168], [350, 176, 330, 186 + g, 308, 194 + g], [296, 202 + g, 300, 216 + g, 316, 216 + g], [346, 212, 360, 212, 372, 214], [350, 226, 352, 240, 368, 240], [360, 254, 370, 264, 386, 258], [420, 256, 470, 240, 510, 226]), 60, SKIN); for (const y of [214, 240]) ln(b, bez([372, y], [388, y - 4, 400, y - 4, 412, y - 8]), 61 + y, { w: w(.5) });
      profile(at(m, .4, -.72, 1, .12), 80); hand(S(b, 306, 236, 150, -1.1), 110);
    },
    // the biggest yawn in the house
    yawn(b) {
      box(b, 20, -10, 460, 390, 1, "#c9814f"); grain(b, 24, 0, 450, 280, 2, 6); for (const x of [150, 172]) ln(b, [[x, -10], [x, 290]], 10 + x, { w: w(.8) }); ln(b, bez([116, 126], [94, 130, 94, 206, 116, 210]), 14, { stroke: "#8c8a92", w: w(2.6) }); sh(b, ell(116, 238, 9), 15, "#dcd8d2", { w: w(.6) });
      const m = S(b, 296, 296, 168); tail(m, bez([.4, -.2], [.8, -.1, 1.06, -.3, .98, -.7], [.94, -.92, .96, -1.06, 1.1, -1.24]), .17, 20, 130); fur(m, bez([-.36, -.9], [-.86, -.72, -.94, -.2, -.6, 0], [-.2, .05, .2, .05, .6, 0], [.94, -.2, .86, -.72, .36, -.9]), 24, { n: 170, dir: x => 1.57 - x * .6 }); for (const s of [-1, 1]) stripes(m, bez([s * .62, -.68], [s * .76, -.5, s * .78, -.34, s * .7, -.16]), .035, 28 + s * 4);
      shape(bez([-.22, -.76], [-.42, -.46, -.36, -.12, -.16, -.02], [-.06, .02, .06, .02, .16, -.02], [.36, -.12, .42, -.46, .22, -.76]).map(m), 36, { fill: PALE, stroke: null });
      box(b, 60, 292, 460, 34, 40, "#a35f4a"); for (const s of [-1, 1]) paw(at(m, s * .2, .04, 1.1), 44 + s * 8); face(at(m, 0, -.96, .98, .02), 60, { yawn: L.yawn ?? 1, shut: L.shut || (L.yawn ?? 1) > .45, tongue: 0, puff: 0 });
    },
    // flat out on the green mat, surrounded by things he has torn up
    mat(b) {
      const q = [[96, 40], [410, 40], [486, 268], [14, 268]]; box(b, 14, 264, 472, 118, 1, "#d8d6da"); box(b, 190, 296, 120, 30, 2, "#8c8a92", { w: w(.7) }); for (const x of [50, 82, 114, 350, 382, 414]) box(b, x, 304, 20, 10, 4 + x, CREAM, { w: w(.5) }); sh(b, q, 6, "#5f9466"); clip(q.map(b), () => { for (let i = -20; i < 44; i++) hair(b([252 + i * 9, 36]), b([250 + i * 13.5, 272]), i % 2 ? "#8fb86a" : "#3f6d49", .5); });
      sh(b, bez([296, 34], [300, 78, 392, 78, 398, 34]), 20, "#dcecf0"); sh(b, ell(347, 34, 52, 13), 21, "#8fa7b5"); for (const [i, [x, c]] of [[326, "#f2a59a"], [350, CREAM], [370, "#f4d28c"]].entries()) sh(b, ell(x, 28 - i % 2 * 6, 13, 11), 22 + i, c, { w: w(.6) });
      for (const [i, [x, y]] of [[128, 84], [196, 66], [262, 98], [84, 214], [204, 246], [330, 240], [428, 214], [404, 124]].entries()) sh(b, [[x, y], [x + 18, y - 9], [x + 26, y + 6], [x + 9, y + 13]], 30 + i, CREAM, { w: w(.5) });
      flat(S(b, 256, 166, 104, .1), 60);
    },
    // moved into the Swiss roll, and moved its filling out
    log(b) {
      sh(b, bez([150, 330], [130, 150, 210, 50, 330, 48], [430, 50, 480, 150, 486, 300]), 1, "#8a5a41"); ln(b, bez([330, 52], [340, 120, 344, 180, 340, 262]), 2, { w: w(.6) }); for (let i = 0; i < 40; i++) { const x = 220 + hash(i) * 230, y = 100 + hash(i + .5) * 150; hair(b([x, y]), b([x + 7, y + 3]), "#6b4030", .5); }
      sh(b, bez([322, 56], [270, 44, 262, 10, 276, -4], [306, 0, 330, 24, 330, 54]), 4, "#5f9466"); sh(b, bez([328, 56], [330, 20, 366, 2, 392, 8], [394, 36, 366, 58, 328, 56]), 5, "#8fb86a");
      sh(b, bez([140, 330], [150, 262, 260, 236, 340, 240], [440, 244, 494, 270, 490, 316], [488, 372, 380, 384, 300, 382], [200, 382, 140, 372, 140, 330]), 6, "#f6dc8c"); ln(b, bez([180, 330], [200, 280, 300, 264, 366, 270], [440, 278, 456, 310, 430, 332], [390, 356, 270, 352, 250, 330], [246, 306, 320, 298, 370, 306]), 7, { stroke: "#c9973f", w: w(1.2) });
      sh(b, ell(226, 172, 78, 72), 10, "#4c3b3b"); const m = S(b, 236, 178, 112, .06, -1); fur(m, bez([-.8, -.2], [-.7, -.5, -.2, -.5, .0, -.2], [.1, .2, -.1, .5, -.6, .5]), 12, { n: 60, dir: () => Math.PI }); profile(m, 20);
      stuffing(b, [[300, 158, 20], [322, 186, 26], [286, 214, 30], [244, 236, 30], [312, 228, 30], [206, 248, 26], [268, 262, 26], [336, 212, 20], [228, 270, 22]], 50, CREAM, "#c9bba8");
      curtain(b, 8, 144, 4, 6, 110); hand(S(b, 152, 214, 130, .9), 170);
    },
    // in the hanging basket, on top of the curtains
    basket(b) { hoop(b, () => loaf(S(b, 326, 244, 138, -.05), 10)); },
    // headfirst down the backpack
    backpack(b) {
      sh(b, bez([60, 376], [40, 240, 50, 90, 110, 30], [180, -6, 330, -6, 396, 30], [456, 90, 466, 240, 446, 376]), 1, "#77707c"); sh(b, bez([112, 376], [100, 260, 110, 130, 150, 76], [200, 50, 310, 50, 356, 76], [396, 130, 406, 260, 394, 376]), 2, "#5f5b66"); clip(bez([112, 376], [100, 260, 110, 130, 150, 76], [200, 50, 310, 50, 356, 76], [396, 130, 406, 260, 394, 376]).map(b), () => { for (let y = 60; y < 376; y += 13) for (let x = 104 + (y % 2) * 7; x < 400; x += 14) hair(b([x, y]), b([x + 3, y + 1]), "#8f8a98", .9); });
      ln(b, bez([222, 8], [226, -16, 280, -16, 286, 8]), 5, { w: w(2.6) }); flat(S(b, 214, 178, 100, Math.PI / 2 + .1), 20);
      const s = bez([300, 26], [356, 60, 392, 150, 372, 240], [356, 300, 320, 340, 300, 380], [340, 380, 360, 380, 372, 380], [420, 300, 440, 220, 424, 130], [410, 70, 380, 36, 346, 18]); sh(b, s, 200, "#8b8391"); ln(b, bez([334, 40], [390, 90, 410, 180, 394, 250], [384, 300, 350, 346, 336, 378]), 201, { stroke: "#5f5b66", w: w(1.4) }); box(b, 366, 214, 50, 22, 202, "#4c4850");
    },
    // one squirrel, one very large cucumber
    cucumber(b) {
      sh(b, [[-10, 268], [510, 268], [510, 376], [-10, 376]], 1, WOOD); grain(b, 10, 280, 480, 90, 2, 4); sh(b, bez([40, 212], [60, 256, 200, 256, 222, 212]), 6, "#e9eef8"); sh(b, ell(131, 212, 92, 17), 7, "#e9eef8"); ln(b, ell(131, 212, 80, 12), 8, { stroke: "#5f7ec9", w: w(.7) }); if (!pic(b, "potato", 132, 192, 56, -.62)) { sh(b, bez([96, 206], [90, 170, 104, 146, 124, 146], [160, 144, 182, 160, 180, 206]), 9, PLUM); sh(b, ell(154, 178, 28, 30), 10, "#f6ecc4"); for (const [x, y] of [[146, 168], [160, 170], [152, 186], [166, 188]]) sh(b, ell(x, y, 2.6, 4), 11 + x, "#c9a45c", { stroke: null }); }
      const m = S(b, 398, 300, 176, 0, -1); tail(m, bez([-.5, -.3], [-.7, -.6, -.66, -1.0, -.5, -1.3]), .17, 20, 90); fur(m, bez([-.8, .1], [-.86, -.7, -.5, -1.0, -.1, -.96], [.26, -.9, .44, -.6, .4, -.3], [.36, -.06, .2, .1, 0, .1]), 24, { n: 150, dir: () => 2.4 }); shape(bez([.1, -.6], [.36, -.6, .42, -.3, .3, .04], [.16, .1, .06, -.2, .1, -.6]).map(m), 26, { fill: PALE, stroke: null }); stripes(m, bez([-.6, -.5], [-.44, -.7, -.2, -.66, 0, -.5]), .045, 28);
      if (!pic(b, "halfcucumber", 232, 300, 222)) { sh(b, bez([10, 296], [30, 262, 120, 262, 190, 276], [280, 288, 340, 262, 420, 268], [452, 274, 452, 316, 420, 324], [300, 346, 120, 346, 50, 332], [16, 324, 2, 310, 10, 296]), 40, "#5f9466"); sh(b, bez([20, 294], [44, 270, 120, 272, 190, 286], [280, 298, 340, 274, 410, 278], [430, 284, 426, 304, 400, 308], [300, 322, 130, 322, 60, 314], [26, 308, 14, 302, 20, 294]), 41, "#dcebb0", { w: w(.7) }); sh(b, bez([60, 296], [130, 284, 180, 300, 230, 300], [290, 300, 340, 290, 376, 292], [340, 306, 200, 314, 120, 308], [90, 306, 60, 304, 60, 296]), 42, "#b9d67e", { stroke: null }); for (let i = 0; i < 15; i++) sh(b, ell(80 + i * 20, 299 + hash(i) * 6 - (i > 9 ? 3 : 0), 6, 2.6, 0, TAU, .1), 50 + i, "#f6f3d4", { w: w(.35) }); }
      for (const [x, y] of [[352, 278], [390, 290]]) { sh(b, bez([x + 40, y - 46], [x + 20, y - 34, x + 4, y - 24, x - 8, y - 12], [x - 6, y + 2, x + 8, y + 6, x + 16, y + 2], [x + 30, y - 6, x + 48, y - 14, x + 60, y - 20]), 70 + x, COAT, { close: false }); hand(S(b, x - 2, y, 160, .7), 74 + x); } profile(at(m, .4, -.86, 1.06, .1), 80);
    },
    // on his hind legs, with a chestnut
    nut(b) {
      sh(b, bez([110, 376], [104, 330, 104, 300, 116, 286], [170, 262, 330, 262, 386, 284], [398, 300, 396, 340, 392, 376]), 1, "#e6ded2"); ln(b, bez([112, 306], [190, 326, 310, 326, 392, 304]), 2, { w: w(.6) }); for (const x of [150, 206, 300, 352]) ln(b, bez([x, 322], [x + 2, 340, x - 2, 356, x, 376]), 3 + x, { w: w(.9), stroke: "#6f7fc4" });
      const m = S(b, 226, 294, 158); tail(m, bez([.3, -.12], [.7, -.5, 1.0, -.34, 1.14, -.02], [1.16, .06, 1.12, .1, 1.06, .12]), .19, 20, 150);
      fur(m, bez([-.26, -1.2], [-.54, -1.0, -.62, -.3, -.46, -.04], [-.1, .03, .1, .03, .46, -.04], [.62, -.3, .54, -1.0, .26, -1.2]), 24, { n: 150, dir: x => 1.57 - x * .5 }); shape(bez([-.16, -1.0], [-.36, -.7, -.38, -.2, -.22, -.04], [-.06, 0, .06, 0, .22, -.04], [.38, -.2, .36, -.7, .16, -1.0]).map(m), 26, { fill: PALE, stroke: null });
      for (const s of [-1, 1]) { shape(bez([s * .46, -.1], [s * .52, .04, s * .3, .08, s * .16, .04], [s * .14, -.02, s * .24, -.08, s * .46, -.1]).map(m), 30 + s, { fill: HAND, w: w(.7) }); for (const d of [0, .07, .14]) line([[s * (.2 + d), .0], [s * (.17 + d), .05]].map(m), 34 + s * 5 + d * 10, { w: w(.5) }); }
      face(at(m, 0, -1.4, .9, .03), 50, { look: [.1, .5] }); const q = m([0, -.8]), r = Math.hypot(m([.23, 0])[0] - m([0, 0])[0], m([.23, 0])[1] - m([0, 0])[1]); Things(p).nut(q[0], q[1], r, .3, 90);
      for (const s of [-1, 1]) { fur(m, bez([s * .5, -.86], [s * .52, -.62, s * .34, -.6, s * .16, -.7], [s * .1, -.76, s * .12, -.84, s * .2, -.84], [s * .3, -.84, s * .34, -.98, s * .4, -1.04]), 100 + s * 4, { n: 22, dir: () => 1.57 - s }); hand(at(m, s * .16, -.8, .9, s * 1.1), 110 + s * 9); }
    },
    // deep inside the fuzzy blanket
    fuzzy(b) {
      const band = (q, id, c, i) => { sh(b, q, id, c); const xs = q.map(a => a[0]), ys = q.map(a => a[1]); clip(q.map(b), () => { for (let j = 0; j < 70; j++) { const x = Math.min(...xs) + hash(id + j) * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + hash(id + j + .5) * (Math.max(...ys) - Math.min(...ys)), a = hash(id + j + .2) * TAU; hair(b([x, y]), b([x + Math.cos(a) * 12, y + Math.sin(a) * 8]), i, .5); } }); }, G = [LIME, "#8d9c3e"], V = [LILAC, "#8f78bd"];
      band(bez([-10, 376], [-10, 200, 60, 60, 240, 52], [420, 50, 500, 180, 510, 376]), 1, ...G); sh(b, bez([60, 250], [100, 150, 180, 112, 250, 112], [340, 112, 410, 160, 440, 246], [330, 300, 160, 300, 60, 250]), 3, "#4c3b3b"); loaf(S(b, 252, 206, 142), 10);
      band(bez([20, 236], [60, 130, 150, 74, 250, 74], [360, 74, 440, 140, 478, 230], [420, 160, 340, 118, 250, 118], [160, 118, 90, 160, 20, 236]), 60, ...V);
      band(bez([-10, 376], [-10, 280, 40, 230, 110, 240], [180, 262, 210, 276, 252, 276], [310, 276, 350, 252, 410, 236], [480, 236, 510, 280, 510, 376]), 70, ...V); band(bez([-10, 330], [60, 262, 150, 280, 220, 312], [300, 344, 400, 300, 510, 276], [512, 300, 512, 316, 510, 326], [400, 340, 300, 380, 210, 350], [140, 322, 60, 312, -10, 366]), 72, ...G);
      for (let i = 0; i < 46; i++) { const a = Math.PI + (i + .5) / 46 * Math.PI, x = 250 + Math.cos(a) * 246, y = 290 + Math.sin(a) * 240; hair(b([x, y]), b([x + Math.cos(a) * 13 + 5 * hash(i), y + Math.sin(a) * 13]), i % 3 ? "#8d9c3e" : LIME, .7); }
    },
    // the felt tent, redecorated
    tent(b) {
      box(b, -8, 306, 516, 70, 1, WOOD); grain(b, 10, 316, 480, 56, 2, 4); for (const [i, [x, a]] of [[384, -.24], [398, -.08], [410, .06], [424, .2]].entries()) ln(b, bez([402, 90], [402 + a * 90, 40, x + a * 60, 10, x + a * 150, -14]), 4 + i, { stroke: "#a5703f", w: w(1.1) });
      for (const [x, r] of [[196, -.03], [218, .07]]) sh(b, [[x - 9, 100], [x + 9, 100], [x + 9 + r * 220, 4], [x - 7 + r * 220, 4]], 10 + x, "#e0ad6c"); sh(b, [[160, 84], [476, 84], [494, 312], [142, 312]], 14, "#4f8a5c"); sh(b, [[160, 84], [196, 84], [182, 312], [142, 312]], 15, "#6fa567"); 
      sh(b, [[156, 78], [480, 78], [484, 112], [448, 134], [408, 110], [368, 136], [328, 110], [288, 136], [248, 110], [208, 134], [156, 108]], 16, LIME); for (const [i, [x, c]] of [[248, "#f2a59a"], [328, "#f2bd4a"], [408, LILAC]].entries()) sh(b, ell(x, 116, 15, 14), 17 + i, c);
      const c = ell(326, 216, 78, 76); sh(b, ell(326, 216, 98, 94), 24, "#6fa567"); sh(b, c, 25, "#4c3b3b"); clip(c.map(b), () => { fur(S(b, 330, 300, 120), ell(0, 0, .7, .6), 26, { n: 60 }); face(S(b, 324, 220, 110, -.08), 30); }); ln(b, [...c, c[0]], 70, { w: w(1.1) }); for (const s of [-1, 1]) paw(S(b, 324 + s * 38, 292, 130, s * .3), 74 + s * 9);
      ln(b, bez([206, 100], [214, 120, 206, 136, 212, 158]), 90, { stroke: CREAM, w: w(1.8) }); sh(b, bez([-10, 330], [0, 284, 90, 278, 130, 300], [150, 316, 140, 336, 110, 340], [60, 346, 0, 346, -10, 330]), 91, "#f6dc8c");
      stuffing(b, [[132, 176, 24], [108, 208, 28], [150, 214, 28], [90, 246, 30], [134, 252, 34], [64, 274, 26], [168, 276, 26], [112, 292, 30], [152, 312, 22], [128, 330, 18]], 100, "#e4e1e3", "#a29da6");
    },
    // nose to nose with that handsome squirrel in the mirror
    mirror(b) {
      const g = bez([262, 330], [258, 130, 262, 20, 370, 16], [478, 20, 484, 130, 480, 330]); sh(b, bez([242, 344], [238, 120, 244, -4, 370, -6], [498, -4, 504, 120, 500, 344]), 1, "#f2bd4a"); sh(b, g, 2, "#dcecf0"); for (const [i, [x, y]] of [[252, 90], [292, 14], [370, 4], [448, 14], [490, 90], [252, 210], [490, 210]].entries()) sh(b, ell(x, y, 7, 7), 3 + i, "#f4d28c", { w: w(.6) });
      const half = (fx, X, id) => { const m = S(b, X, 336, 150, 0, fx); tail(m, bez([-.7, -.2], [-1.0, -.1, -1.2, -.4, -1.06, -.9]), .19, id, 130); fur(m, bez([-.86, -.1], [-.96, -.74, -.56, -1.04, -.1, -.98], [.3, -.92, .5, -.62, .44, -.3], [.4, .02, .1, .06, -.2, .05], [-.6, .05, -.84, .04, -.86, -.1]), id + 10, { n: 140, dir: () => 2.7 }); stripes(m, bez([-.66, -.5], [-.46, -.74, -.14, -.72, .1, -.5]), .05, id + 12); hand(at(m, .34, .03, 1), id + 16); hand(at(m, .06, .05, 1), id + 26); profile(at(m, .44, -.74, .96, -.06), id + 40); };
      clip(g.map(b), () => { half(-1, 408, 20); for (const x of [300, 330]) ln(b, [[x + 70, 40], [x, 150]], 90 + x, { stroke: "#ffffff", w: w(1.5) }); }); ln(b, [...g, g[0]], 95, { w: w(1.1) });
      sh(b, [[-10, 334], [510, 334], [510, 376], [-10, 376]], 96, WOOD); grain(b, 10, 340, 480, 34, 97, 3); half(1, 118, 120);
    },
    // standing at the window, watching the rain come down over the city
    rain(b) {
      const t = L.t ?? 1400, g = rect(186, 14, 292, 272); box(b, 168, -4, 328, 308, 1, FRAMES); sh(b, g, 2, "#a9bccb");
      clip(g.map(b), () => {
        for (const [i, [x, y, r]] of [[220, 40, 44], [290, 26, 52], [370, 38, 50], [450, 28, 48]].entries()) sh(b, ell(x, y, r, r * .5), 3 + i, "#c6d3dd", { stroke: null });
        town(b, 184, 480, 226, 66, 20); tower(b, 384, 100, 4, 290, 500);
        for (let i = 0; i < 110; i++) { const x = 182 + hash(i) * 310, v = .2 + hash(i + .3) * .12, y = (hash(i + .6) * 320 + t * v) % 320 - 20; hair(b([x, y]), b([x - 4, y + 17]), i % 3 ? "#eef4f8" : "#5f7890", .8); }
        for (let i = 0; i < 9; i++) { const x = 200 + hash(i + 70) * 264, y = (hash(i + 80) * 300 + t * (.008 + hash(i) * .012)) % 300 - 4; shape(ell(x, y, 3.4, 5.4).map(b), 300 + i, { fill: "#eef4f8", stroke: "#6d86a0", w: w(.35), amp: .2 }); hair(b([x, y - 6]), b([x, y - 22]), "#dfe9ef", .4); }
      });
      ln(b, [...g, g[0]], 310, { w: w(1) }); box(b, 326, 14, 12, 272, 311, FRAMES, { w: w(.8) }); blinds(b, 186, 10, 292, 2, 800); box(b, -10, 296, 520, 26, 312, "#fffdf8"); duckie(b, 436, 298, 17, 820); box(b, -10, 322, 520, 60, 313, "#e9d9bd"); sh(b, bez([-10, -10], [40, 0, 80, -4, 110, -10], [104, 100, 70, 170, 26, 226], [40, 260, 40, 280, 34, 296], [20, 298, 0, 298, -10, 296]), 314, PLUM); for (const x of [16, 50, 80]) ln(b, bez([x, -8], [x, 80, x * .6, 150, x * .3 + 4, 214]), 315 + x, { w: w(.5), stroke: "#6e5a74" }); ln(b, bez([-10, 226], [6, 234, 18, 234, 30, 226]), 400, { stroke: "#f2bd4a", w: w(1.8) });
      const m = S(b, 142, 298, 150); tail(m, bez([-.3, -.12], [-.6, -.02, -.8, .1, -.84, .4]), .18, 410, 120);
      fur(m, bez([-.42, -.06], [-.66, -.5, -.5, -1.0, -.16, -1.24], [.1, -1.3, .3, -1.16, .3, -.96], [.4, -.6, .4, -.24, .28, -.04], [.1, .03, -.3, .03, -.42, -.06]), 420, { n: 150, dir: () => 1.7 }); shape(bez([.2, -1.0], [.38, -.66, .38, -.26, .26, -.06], [.12, -.1, .1, -.7, .2, -1.0]).map(m), 422, { fill: PALE, stroke: null }); stripes(m, bez([-.3, -.94], [-.46, -.7, -.46, -.44, -.36, -.22]), .045, 424);
      shape(bez([-.3, -.02], [-.34, -.34, .06, -.4, .1, -.1], [.2, -.04, .3, -.02, .3, .03], [.1, .06, -.2, .06, -.3, -.02]).map(m), 430, { fill: COAT, w: w(.7) });
      fur(m, bez([.06, -.88], [.2, -.94, .4, -.9, .54, -.86], [.58, -.8, .54, -.74, .48, -.76], [.34, -.74, .16, -.7, .06, -.74]), 434, { n: 20, dir: () => 0, close: false }); hand(at(m, .56, -.84, .9, Math.PI + .3), 436); profile(at(m, .1, -1.4, .86, -.2), 450);
    },
    // corn out of somebody's hands, one kernel at a time
    kernels(b) {
      const T = 2400, t = L.t ?? 500, u = (t % T) / T, n = 13 - Math.floor(t / T) % 11, chew = u > .5 ? .55 + .3 * Math.sin(t / 60) : .15;
      sh(b, bez([-10, 344], [120, 330, 380, 334, 510, 344], [510, 376, 510, 376, 510, 376], [300, 380, 100, 380, -10, 376]), 1, LILAC); const m = S(b, 132, 346, 142), K = (x, y, i, r = 0) => { if (pic(b, "kernel", x, y, 12, r)) return; const k = at(b, x, y, 1, r); shape(bez([-6, 7], [-11, -4, -7, -10, 0, -10], [7, -10, 11, -4, 6, 7], [3, 10, -3, 10, -6, 7]).map(k), i, { fill: "#f6cf4f", w: w(.6), amp: .3 }); shape(bez([-3, 8], [-3, 4, 3, 4, 3, 8]).map(k), i + 1, { fill: CREAM, stroke: null, amp: 0 }); };
      tail(m, bez([-.62, -.2], [-.94, -.02, -1.0, -.2, -.96, -.5], [-.94, -.8, -.8, -.94, -.82, -1.2]), .19, 5, 160); fur(m, bez([-.8, -.16], [-.92, -.8, -.54, -1.12, -.08, -1.08], [.3, -1.02, .5, -.76, .46, -.4], [.42, -.02, .1, .06, -.2, .05], [-.6, .05, -.78, .04, -.8, -.16]), 10, { n: 150, dir: () => 2.6 }); stripes(m, bez([-.62, -.6], [-.44, -.82, -.14, -.8, .1, -.58]), .05, 13);
      // the far hand, the corn, then the near hand
      sh(b, bez([510, 214], [450, 210, 400, 214, 352, 236], [316, 244, 268, 244, 252, 262], [250, 280, 290, 300, 330, 306], [400, 316, 470, 300, 510, 290]), 30, SKIN); for (let i = 0; i < n; i++) { const r = i < 6 ? 0 : i < 11 ? 1 : 2, k = i - [0, 6, 11][r]; K(292 + r * 11 + k * 21, 262 - r * 13 + hash(i) * 4, 40 + i * 3, hash(i + .4) - .5); }
      sh(b, bez([510, 268], [470, 262, 440, 262, 410, 268], [360, 280, 300, 276, 256, 266], [240, 264, 234, 276, 244, 286], [270, 316, 330, 340, 390, 344], [440, 348, 480, 346, 510, 350]), 90, SKIN); for (const [x, y] of [[276, 284], [300, 296]]) ln(b, bez([x, y], [x + 26, y + 6, x + 52, y + 7, x + 76, y + 4]), 91 + x, { w: w(.5) }); sh(b, bez([474, 254], [490, 250, 500, 250, 512, 252], [512, 300, 512, 330, 512, 366], [500, 366, 484, 364, 470, 360], [464, 320, 466, 284, 474, 254]), 96, "#76917f");
      const e = u < .25 ? 0 : u < .5 ? (u - .25) / .25 : 1, X = 262 + (246 - 262) * e, Y = 250 + (236 - 250) * e; fur(b, bez([168, 286], [196, 290, 222, Y + 18, X - 4, Y + 2], [X + 2, Y + 10, X - 4, Y + 16, X - 10, Y + 16], [224, Y + 38, 200, 322, 168, 318]), 180, { n: 14, len: 12, dir: () => 0 }); 
      profile(at(m, .42, -.78, .98, .16), 100, { puff: L.puff > .2 ? L.puff : chew });
      if (u < .62) K(X + 4, Y, 170, .3); hand(at(b, X - 4, Y + 10, 126, -1.2), 184);
    },
    // half past five: time to get up! (nobody gets up)
    morning(b) {
      const t = L.t ?? 6900, q = L.night ? 11000 : t % 15000, W = 3000, top = x => 226 - 86 * Math.exp(-(((x - 214) / 92) ** 2)) - 48 * Math.exp(-(((x - 380) / 70) ** 2));
      sh(b, ell(420, 58, 40, 38), 1, CREAM); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ln(b, [[420 + Math.cos(a) * 30, 58 + Math.sin(a) * 29], [420 + Math.cos(a) * 34, 58 + Math.sin(a) * 33]], 2 + i, { w: w(.5) }); } const C = L.clock ?? 330, hand = (a, r, i, v) => ln(b, [[420, 58], [420 + Math.sin(a * TAU) * r, 58 - Math.cos(a * TAU) * r * .97]], i, { w: w(v) }); hand(C % 60 / 60, 26, 15, .9); hand(C % 720 / 720, 18, 16, 1.4);   // the real time in Vietnam; half past five in the pictures that don't move
      box(b, -8, 90, 60, 292, 20, WOOD); grain(b, -6, 100, 54, 260, 21, 4); sh(b, bez([40, 250], [30, 190, 50, 170, 100, 176], [150, 180, 160, 210, 150, 256]), 24, CREAM);
      const c = [[44, 376], [46, 300], ...Array.from({ length: 24 }, (_, i) => { const x = 66 + i * 18.6; return [x, top(x) + (i ? 0 : 34)]; }), [506, 250], [508, 376]]; sh(b, c, 26, BLUE); clip(c.map(b), () => { for (let i = 0; i < 26; i++) { const x = 70 + hash(i) * 420, y = top(x) + 24 + hash(i + .5) * 130; for (let k = 0; k < 5; k++) shape(ell(x + Math.cos(k / 5 * TAU) * 5, y + Math.sin(k / 5 * TAU) * 5, 3.4, 3.4).map(b), 30 + i * 6 + k, { fill: CREAM, stroke: null, amp: 0 }); shape(ell(x, y, 2.6, 2.6).map(b), 200 + i, { fill: "#f2bd4a", stroke: null, amp: 0 }); } });
      for (const [i, k] of [[[140, 246], [170, 270, 190, 300, 186, 350]], [[290, 230], [280, 270, 300, 310, 290, 360]], [[420, 220], [430, 260, 420, 300, 440, 350]]].entries()) ln(b, bez(...k), 230 + i, { w: w(.6), stroke: "#4a74b4" });
      for (const x of [98, 112, 126, 140]) sh(b, ell(x, top(x) + 22, 7, 12, 0, TAU, .2), 240 + x, SKIN, { w: w(.6) });
      const P = [104, 420], run_ = (a, z, u) => { const x = a + (z - a) * u; run(S(b, x, top(x) + 3, 62, 0, z > a ? 1 : -1), 300, Math.abs(z - a) * u / 105); }, sit = x => facing(S(b, x, top(x) + 3, 70), 300);
      if (q < W) run_(P[0], P[1], q / W); else if (q < W + 900) sit(P[1]); else if (q < W * 2 + 900) run_(P[1], P[0] + 60, (q - W - 900) / W); else if (q < W * 2 + 2300) sit(P[0] + 60); else if (q < W * 2 + 2900) run_(P[0] + 60, 226, (q - W * 2 - 2300) / 600); else lying(S(b, 232, top(224) + 2, 68), 300, { shut: !(L.puff > .2), tongue: 0 });
    },
    // where the toilet paper went: a nest on top of the bookshelf
    shelfnest(b) {
      const n = L.nest ?? 1; shelves(b); heap(b, 250, 168, 108, 92, n, 500); if (!L.gone) loaf(S(b, 250, 98, 96), 10); heap(b, 250, 172, 124, 30, n, 1000);
      if (n > .5) { strip(b, bez([150, 158], [120, 170, 128, 210, 116, 240], [108, 264, 126, 280, 118, 310 - (1 - n) * 100]), 10, 1500); strip(b, bez([352, 160], [382, 176, 366, 200, 378, 236 - (1 - n) * 60]), 10, 1560); }
    },
    // ...or in his bed, hung up above the curtains
    hangnest(b) {
      const n = L.nest ?? 1; hoop(b, () => { heap(b, 330, 318, 126, 130, n, 500); if (!L.gone) loaf(S(b, 330, 232, 112, -.05), 10); heap(b, 330, 344, 140, 76, n, 1000); });
      if (n > .5) strip(b, bez([392, 306], [420, 318, 440, 300, 446, 330], [450, 350, 436, 356, 442, 376]), 10, 1500);
    },
    // salmon and shrimp, which he is not allowed to have
    thief(b) {
      const t = (L.t ?? 2900) % 7600, ease = (a, z) => { const u = Math.max(0, Math.min(1, (t - a) / (z - a))); return u * u * (3 - 2 * u); }, up = L.night ? .12 : t < 4000 ? .12 + .88 * ease(1500, 2300) - ease(3500, 3900) * 1.6 : -.6 + .72 * ease(6500, 7400), reach = ease(2300, 2700) - ease(3100, 3500), got = !L.night && t > 2800 && t < 6500;
      const m = S(b, 214, 268 - up * 88, 122); if (up > -.55) { fur(m, bez([-.5, .3], [-.8, .6, -.8, 1.2, -.7, 1.6], [-.2, 1.6, .2, 1.6, .7, 1.6], [.8, 1.2, .8, .6, .5, .3]), 5, { n: 70, dir: () => 1.57 }); face(m, 10, { look: [.8, .7], puff: L.puff || (got ? .3 : 0) }); }
      sh(b, [[-10, 254], [510, 254], [510, 376], [-10, 376]], 60, WOOD); grain(b, 10, 268, 480, 100, 61, 4);
      sh(b, bez([244, 288], [262, 322, 430, 322, 450, 288]), 70, "#e9eef8"); sh(b, ell(347, 286, 106, 22), 71, "#e9eef8"); ln(b, ell(347, 286, 92, 16), 72, { stroke: "#5f7ec9", w: w(.7) }); thing(b, "salmon", 398, 272, 40, -.1, 80); thing(b, "salmon", 366, 280, 38, .1, 90); thing(b, "shrimp", 324, 278, 24, .2, 100); if (!got) thing(b, "shrimp", 288, 276, 24, -.2, 120);
      if (up > .3) { const X = 236 + reach * 44, Y = 240 + reach * 14 - (up - 1) * -60; if (reach > .02 || up > .8) { sh(b, bez([204, 262], [214, 236, X - 26, Y - 12, X - 6, Y - 8], [X + 4, Y, X, Y + 12, X - 8, Y + 12], [X - 28, Y + 12, 236, 256, 232, 270]), 130, COAT, { close: false }); hand(S(b, X, Y, 124, -1.1), 134); } if (got && t < 3900) thing(b, "shrimp", X + 12, Y - 4, 24, -.5, 150); }
    },
    // one little sip. then another. then all of it
    soda(b) {
      const t = L.t ?? 2200, full = L.t === undefined ? .7 : 1 - (t % 11000) / 11000 * .86, top = 142, low = 296;
      sh(b, [[-10, 296], [510, 296], [510, 376], [-10, 376]], 1, WOOD); grain(b, 10, 306, 480, 60, 2, 4); thing(b, "can", 436, 256, 52, 0, 8); sh(b, bez([356, 318], [370, 306, 420, 304, 440, 318], [430, 330, 372, 330, 356, 318]), 9, "#e6f2f4", { w: w(.5) });
      const m = S(b, 152, 300, 150); tail(m, bez([-.3, -.12], [-.7, -.06, -.9, -.3, -.8, -.8]), .19, 20, 140); fur(m, bez([-.42, -.06], [-.66, -.5, -.5, -1.0, -.16, -1.24], [.1, -1.3, .3, -1.16, .3, -.96], [.4, -.6, .4, -.24, .28, -.04], [.1, .03, -.3, .03, -.42, -.06]), 30, { n: 150, dir: () => 1.7 }); shape(bez([.2, -1.0], [.38, -.66, .38, -.26, .26, -.06], [.12, -.1, .1, -.7, .2, -1.0]).map(m), 32, { fill: PALE, stroke: null }); stripes(m, bez([-.3, -.94], [-.46, -.7, -.46, -.44, -.36, -.22]), .045, 34); shape(bez([-.3, -.02], [-.34, -.34, .06, -.4, .1, -.1], [.2, -.04, .3, -.02, .3, .03], [.1, .06, -.2, .06, -.3, -.02]).map(m), 38, { fill: COAT, w: w(.7) });
      const g = bez([282, 130], [282, 152, 250, 156, 250, 190], [246, 230, 246, 270, 252, 298], [276, 304, 324, 304, 348, 298], [354, 270, 354, 230, 350, 190], [350, 156, 318, 152, 318, 130]); sh(b, g, 50, "#eef6f8"); clip(g.map(b), () => { const y = low - (low - top) * full; sh(b, [[240, y], [360, y], [360, 310], [240, 310]], 51, "#cfe6f2", { w: w(.6) }); for (let i = 0; i < 9; i++) { const Y = 294 - (hash(i) * 150 + t * .03) % Math.max(20, 290 - y); if (Y > y + 6) shape(ell(262 + hash(i + .5) * 76, Y, 3, 3).map(b), 52 + i, { fill: CREAM, stroke: null, amp: 0 }); } sh(b, [[240, 204], [360, 204], [360, 266], [240, 266]], 66, "#5f7ec9"); ln(b, bez([246, 244], [280, 204, 312, 268, 354, 226]), 67, { stroke: CREAM, w: w(1.9) }); }); ln(b, [...g, g[0]], 68);
      ln(b, bez([302, 280], [300, 200, 300, 140, 298, 92], [294, 78, 270, 84, 234, 100]), 70, { w: w(2.6) }); ln(b, bez([302, 280], [300, 200, 300, 140, 298, 92], [294, 78, 270, 84, 234, 100]), 70, { w: w(1.5), stroke: "#f2a59a" });
      fur(m, bez([.02, -.84], [.24, -.9, .46, -.8, .64, -.7], [.7, -.62, .64, -.56, .56, -.58], [.36, -.62, .16, -.64, .02, -.7]), 80, { n: 20, dir: () => .3, close: false }); hand(at(m, .68, -.64, .95, -1.3), 84); profile(at(m, .06, -1.42, .86, .06), 100, { puff: L.puff || .35 + .3 * Math.sin(t / 170) });
    },
    // washed in the bathroom sink, in two careful hands. He does not like it. Then a soft towel, then the hair dryer, and then he is off. step says how far they are, st for how long
    shower(b) {
      const n = L.gone ? -1 : L.step ?? 0, t = L.t === undefined ? 1400 : L.st ?? 1400, soft = v => v * v * (3 - 2 * v), k = (a, z) => soft(Math.max(0, Math.min(1, (t - a) / (z - a)))), STEEL = "#c3c9d4", TOWEL = "#f3cfc4", WHITE = "#fdfbf5";
      // tiles, a mirror, and the counter he sits on, which is low
      for (const y of [70, 128, 186, 244]) ln(b, [[-10, y], [510, y]], 1 + y, { w: w(.35), stroke: "#b9cfdc" }); for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) ln(b, [[x * 70 + (y % 2) * 35 - 8, 12 + y * 58], [x * 70 + (y % 2) * 35 - 8, 70 + y * 58]], 300 + y * 9 + x, { w: w(.3), stroke: "#b9cfdc" });
      sh(b, ell(310, 84, 92, 80), 3, WOOD); sh(b, ell(310, 84, 80, 69), 4, "#e6f2f4", { w: w(.7) }); for (const d of [0, 14]) ln(b, [[258 + d, 98], [292 + d, 48]], 5 + d, { stroke: CREAM, w: w(1.3) });
      box(b, 158, 306, 360, 74, 8, WOOD); for (const x of [176, 346]) { box(b, x, 318, 156, 52, 9 + x, "#cf9468", { w: w(.7) }); sh(b, ell(x === 176 ? 318 : 360, 344, 5.5), 11 + x, "#f4d28c", { w: w(.6) }); } box(b, 144, 292, 370, 18, 14, "#f4f1e8");
      // a thick soft mat on the floor
      sh(b, bez([2, 352], [0, 334, 16, 328, 36, 329], [70, 325, 100, 327, 126, 330], [150, 334, 152, 352, 144, 358], [100, 364, 40, 364, 2, 352]), 16, "#a9c98f"); for (let i = 0; i < 26; i++) { const x = 12 + (i % 13) * 10, y = 340 + (i % 2) * 9 + hash(i + .2) * 3; ln(b, bez([x, y], [x + 1, y - 6, x + 8, y - 6, x + 8, y]), 360 + i, { w: w(.4), stroke: "#6d8f55" }); }
      // the tap, behind the basin
      const basin = back => back ? (sh(b, bez([404, 292], [404, 230, 404, 176, 386, 168], [366, 160, 354, 176, 354, 192], [354, 198, 340, 198, 340, 192], [340, 156, 366, 142, 392, 150], [420, 160, 420, 230, 420, 292]), 20, STEEL, { w: w(.8) }), sh(b, ell(435, 286, 9, 8), 21, STEEL, { w: w(.7) }), sh(b, ell(310, 242, 112, 15), 22, "#dfe9ea")) : sh(b, bez([198, 240], [200, 262, 380, 300 - 38, 422, 240], [424, 274, 396, 298, 350, 298], [320, 300, 290, 300, 268, 298], [224, 298, 196, 274, 198, 240]), 23, WHITE);
      const bottle = () => { box(b, 462, 256, 28, 38, 26, BLUE, { w: w(.8) }); box(b, 471, 242, 10, 14, 27, CREAM, { w: w(.6) }); sh(b, bez([462, 242], [462, 236, 486, 234, 490, 240], [488, 246, 470, 246, 462, 242]), 28, CREAM, { w: w(.6) }); };
      // a hand from the side, s is -1 for the left one. Open, with the thumb on top
      const arm = (x, y, s, i, r = 0) => { const q = at(b, x, y, 1, r * s, s); sh(q, bez([290, -26], [180, -26, 110, -22, 62, -18], [30, -16, 6, -12, -2, 0], [2, 16, 26, 24, 56, 25], [110, 26, 190, 26, 290, 28]), i, SKIN); for (const [j, d] of [[0, -2], [1, 8], [2, 17]]) sh(q, bez([40, d - 7], [16, d - 8, -12, d - 7, -16, d], [-12, d + 7, 16, d + 7, 40, d + 6]), i + 2 + j, SKIN, { w: w(.7) }); sh(q, bez([62, -18], [46, -30, 22, -38, 8, -36], [0, -32, 4, -25, 14, -23], [28, -20, 38, -12, 46, -6]), i + 6, SKIN, { w: w(.7) }); sh(q, bez([150, -34], [180, -36, 220, -36, 290, -36], [290, 0, 290, 20, 290, 38], [220, 38, 180, 36, 150, 34], [156, 12, 156, -12, 150, -34]), i + 8, LILAC); };
      const drop = (x, y, r, i) => sh(b, bez([x, y - r * 1.9], [x + r * .5, y - r, x + r, y - r * .4, x + r, y + r * .2], [x + r, y + r * 1.3, x - r, y + r * 1.3, x - r, y + r * .2], [x - r, y - r * .4, x - r * .5, y - r, x, y - r * 1.9]), i, "#a9d3ea", { stroke: "#6fa3c0", w: w(.45) });
      const towel = (q, i) => { sh(b, q, i, TOWEL); clip(q.map(b), () => { const xs = q.map(a => a[0]), ys = q.map(a => a[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), X = Math.max(...xs) - x0, Y = Math.max(...ys) - y0; for (let j = 0; j < 46; j++) { const x = x0 + hash(i + j) * X, y = y0 + hash(i + j + .5) * Y; ln(b, bez([x, y], [x + 1, y - 6, x + 8, y - 6, x + 8, y]), 400 + j, { w: w(.35), stroke: "#d69a8c" }); } }); };
      const dryer = (x, y, r) => { const q = at(b, x, y, 1, r); sh(q, [[10, 12], [34, 12], [30, 66], [12, 66]], 240, LILAC); sh(q, bez([-44, -17], [-20, -24, 20, -28, 40, -22], [58, -14, 58, 14, 40, 20], [20, 25, -20, 20, -44, 15]), 241, LILAC); sh(q, [[-58, -19], [-42, -19], [-42, 17], [-58, 17]], 242, "#8d8296", { w: w(.8) }); sh(q, ell(34, -1, 11), 243, CREAM, { w: w(.6) }); return q; };
      basin(true); bottle();
      if (n < 0 || n === 3) { basin(false); towel(bez([196, 286], [200, 270, 250, 268, 276, 274], [290, 280, 288, 292, 284, 298], [250, 304, 210, 302, 196, 286]), 200); }
      if (n < 0) return;
      if (n === 0) {
        // wet, and not amused
        const sink = Math.sin(t / 900) * 2, WET = "#a98668", m = S(b, 306, 286 + sink, 122, Math.sin(t / 1300) * .02); ln(b, [[347, 196], [346 + Math.sin(t / 90), 246]], 30, { stroke: "#a9d3ea", w: w(2.6) }); ln(b, [[347, 198], [347 + Math.sin(t / 90), 244]], 31, { stroke: "#eef7fb", w: w(.9) });
        fur(m, bez([-.24, -.84], [-.44, -.6, -.5, -.3, -.5, .1], [-.2, .14, .2, .14, .5, .1], [.5, -.3, .44, -.6, .24, -.84]), 40, { n: 70, len: .16, dir: x => 1.57 - x * .3, fill: WET }); shape(bez([-.15, -.76], [-.24, -.5, -.26, -.2, -.24, .1], [0, .12, .1, .12, .24, .1], [.26, -.2, .24, -.5, .15, -.76]).map(m), 42, { fill: PALE, stroke: null }); for (const [i, x] of [-.13, 0, .12].entries()) line(bez([x, -.56], [x * .9, -.5, x * .7, -.44, x * .5, -.4]).map(m), 43 + i, { stroke: GOLD, w: w(.6), amp: .2 });
        const f = at(m, 0, -1.06, .95, Math.sin(t / 700) * .03); face(f, 50, { coat: WET, grump: 1, tongue: 0, look: [-.1, .5], puff: .25 });
        // his fur stuck together in points
        for (const [i, [x, y, a, l]] of [[-.16, -.37, -.5, .17], [-.03, -.4, -.1, .2], [.1, -.39, .4, .18]].entries()) shape(bez([x - .05, y + .05], [x - .03, y - l * .5, x + a * .1, y - l * .8, x + a * .22, y - l], [x + .05 + a * .05, y - l * .4, x + .06, y - .02, x + .06, y + .05]).map(f), 130 + i, { fill: WET, stroke: DARK, w: w(.4), amp: .2 });
        for (const [i, [x, y, X, Y]] of [[-.2, -.28, -.16, -.16], [-.06, -.33, -.05, -.2], [.08, -.33, .06, -.19], [.2, -.27, .17, -.15], [-.37, .1, -.33, .22], [.38, .1, .33, .22]].entries()) line(bez([x, y], [x, y + .04, X, Y - .04, X, Y]).map(f), 136 + i, { stroke: BACK, w: w(.8), amp: .2 });
        arm(276, 232 + sink, -1, 150); arm(338, 232 + sink, 1, 165);
        basin(false); for (const [i, [x, y, r]] of [[232, 240, 11], [250, 234, 15], [272, 241, 10], [352, 242, 12], [372, 236, 16], [394, 241, 10], [318, 244, 8]].entries()) sh(b, ell(x, y + Math.sin(t / 500 + i) * 1.6, r, r * .92), 180 + i, "#eef7fb", { stroke: "#8fb6cc", w: w(.5) });
        for (let i = 0; i < 5; i++) { const v = (t / 1300 + i * .23) % 1; if (v < .8) drop([252, 362, 270, 346, 306][i], [206, 204, 226, 224, 216][i] + v * v * 40, 3.4, 190 + i); } for (let i = 0; i < 3; i++) { const v = (t / 4200 + i / 3) % 1, x = 228 + i * 84; if (v > .05 && v < .9) sh(b, ell(x + Math.sin(v * 7 + i) * 9, 220 - v * 130, 5 + i * 2), 196 + i, "#eef7fb", { stroke: "#8fb6cc", w: w(.45) }); }
      } else if (n === 1) {
        // a parcel of towel with a face in it, rubbed very softly
        basin(false); const rub = Math.sin(t / 210) * (t % 2600 < 1700 ? 1 : .15), B = b; b = at(B, 306 + rub * 3, 292, 1, rub * .022); b = (q => ([x, y]) => q([x - 306, y - 292]))(b);
        towel(bez([222, 292], [196, 236, 204, 150, 250, 104], [282, 76, 332, 76, 362, 104], [410, 150, 416, 236, 392, 292], [350, 306, 262, 306, 222, 292]), 200); sh(b, ell(306, 170, 66, 64), 205, "#dca99b", { w: w(.7) });
        face(S(b, 306, 176, 124, rub * .05), 50, { shut: L.shut || t % 2600 < 1500, grump: 1, puff: .5, tongue: 0, look: [0, .3] }); towel(bez([216, 210], [250, 236, 360, 238, 398, 208], [412, 240, 408, 270, 392, 292], [350, 306, 262, 306, 222, 292], [206, 264, 206, 236, 216, 210]), 210); ln(b, bez([306, 234], [296, 252, 300, 274, 290, 296]), 216, { w: w(.7), stroke: "#d69a8c" });
        b = B; arm(238 + rub * 5, 244 - rub * 4, -1, 150); arm(376 + rub * 5, 244 + rub * 4, 1, 165);
      } else if (n === 2) {
        // warm air, and he grows, and grows
        basin(false); towel(bez([170, 292], [200, 280, 420, 280, 436, 292], [440, 302, 400, 306, 300, 306], [220, 306, 176, 304, 170, 292]), 200); const g = .25 + .75 * k(0, 3600), blow = Math.sin(t / 60) * .03, lean = -.05 - .02 * Math.sin(t / 300), m = S(b, 272, 294, 96 + g * 10, lean);
        // all of it on end: a ball of fluff, combed by the wind
        const ball = (q, rx, ry, N, l, i, fill) => { const Q = []; for (let j = 0; j < N * 2; j++) { const a = j / N * Math.PI, e = j % 2 ? 1 + l * (.75 + hash(i + j) * .5) * .5 : 1; Q.push([Math.cos(a) * rx * e - (j % 2 ? .07 * g + blow : 0), Math.sin(a) * ry * e]); } Q.push(Q[0]); fur(q, Q, i, { n: 210, len: .15, fill, edge: .5, dir: (x, y) => Math.atan2(y / ry, x / rx) + .15 }); for (let j = 0; j < N * 11; j++) { const a = (j + hash(i + j)) / (N * 11) * TAU, c = Math.cos(a), d = Math.sin(a), e = .84 + hash(i + j + .3) * .16, z = .07 + g * (.05 + hash(i + j + .6) * .12); lock(q([c * rx * e, d * ry * e]), q([c * (rx * e + z * .6), d * (ry * e + z * .5) - .02]), q([c * (rx * e + z) - .1 * g - blow, d * (ry * e + z) + .02]), [COAT, BACK, COAT, GOLD, BACK, COAT, PALE, DARK][Math.floor(hash(i + j * 1.7) * 8)], .5); } };
        tail(m, bez([-.5, -.16], [-.9, .0, -1.3, -.3, -1.22, -.8], [-1.16, -1.16, -1.3, -1.3, -1.36, -1.46]), .17 + g * .12, 20, 190); ball(at(m, 0, -.56), .56 + g * .34, .58 + g * .08, 30, .1 + g * .1, 40, COAT); shape(ell(0, -.4, .26 + g * .1, .36).map(m), 42, { fill: PALE, stroke: null, amp: .6 }); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, x = Math.cos(a) * (.26 + g * .1), y = -.4 + Math.sin(a) * .36; hair(m([x, y]), m([x * 1.22, y + Math.sin(a) * .07]), i % 2 ? PALE : GOLD, .7); }
        for (const s of [-1, 1]) hand(at(m, s * .24, -.02, .95), 46 + s * 3); const f = at(m, 0, -1.2, 1, lean); ball(at(f, 0, .06), .44 + g * .2, .42 + g * .14, 28, .1 + g * .1, 48, COAT); face(at(f, 0, .02, .94), 60, { shut: L.shut || t % 3000 < 1300, tongue: 0, puff: .35, look: [.7, 0] });
        for (let i = 0; i < 26; i++) { const a = Math.PI * (.95 + i / 26 * 1.1), x = Math.cos(a) * .37, y = Math.sin(a) * .36; hair(f([x, y]), f([x * 1.3 - .06 - blow, y * 1.32]), [DARK, GOLD, BACK, PALE][i % 4], .6); }
        const wob = Math.sin(t / 420) * 8, q = dryer(430, 156 + wob, .1); arm(446, 200 + wob, 1, 165, -.1); for (let i = 0; i < 4; i++) { const v = (t / 520 + i * .25) % 1, y = -16 + i * 10, x = -66 - v * 46; if (v < .85) ln(q, bez([x, y], [x - 8, y - 6, x - 14, y + 6, x - 24, y]), 250 + i, { stroke: "#f2a093", w: w(.8) }); }
      } else {
        // dry. gone. down to the mat, a small hop for him, and out of the door
        arm(430, 250, 1, 165, -.1); const u = Math.max(0, Math.min(1, (t - 250) / 520)), run_ = Math.max(0, (t - 1100) / 1000), F = f => { const v = f < 1 ? f : 1; return [236 - 160 * v, 292 + 56 * v * v - Math.sin(v * Math.PI) * 46]; };
        if (L.t === undefined || u > 0 && u < 1) { const [x, y] = F(L.t === undefined ? .45 : u); run(at(b, x, y, 92, -.1, -1), 100, .1); for (let i = 1; i < 5; i++) { const [X, Y] = F(Math.max(0, (L.t === undefined ? .45 : u) - i * .1)); shape(ell(X + 30, Y - 50, 2.6).map(b), 90 + i, { fill: "#dc624d", stroke: null, amp: 0 }); } }
        else if (u === 0) facing(S(b, 250, 294, 92), 100, { look: [-.9, .6] });
        else if (!run_) { const q = Math.sin((t - 770) / 330 * Math.PI); facing(S(b, 76, 350 + q * 5, 96), 100, { look: [.7, -.4], tongue: .8 }); }
        else if (run_ < 1.1) run(at(b, 76 - 330 * run_, 350, 100, 0, -1), 100, run_ * 3.2);
      }
    },
    // the game: from the top of the closet to a waiting arm, and again, and again
    leap(b) {
      const T = 8200, t = (L.t ?? 1750) % T, k = (a, z) => Math.max(0, Math.min(1, (t - a) / (z - a))), out = k(1500, 2050), soft = v => v * v * (3 - 2 * v), up = soft(k(3500, 4900)), off = soft(k(4950, 5350)), away = soft(k(5300, 6300)), there = out === 1 && off === 0, lift = up - away, ax = -205 * lift, ay = -100 * Math.sin(lift * Math.PI / 2) - 16 * Math.sin(lift * Math.PI), bump = out === 1 ? Math.sin(Math.min(1, k(2050, 2500)) * Math.PI) * 12 : 0;
      box(b, 18, 160, 176, 218, 1, WOOD); box(b, 6, 146, 200, 20, 2, WOOD); for (const x of [30, 110]) { box(b, x, 178, 72, 186, 3 + x, "#cf9468", { w: w(.7) }); sh(b, ell(x === 30 ? 90 : 122, 270, 6), 5 + x, "#f4d28c", { w: w(.6) }); } grain(b, 34, 192, 60, 160, 9, 3);
      const y = 268 + bump, B = b; b = at(B, ax, ay); sh(b, bez([510, y - 34], [440, y - 34, 380, y - 26, 330, y - 14], [300, y - 18, 272, y - 14, 258, y - 4], [254, y + 8, 280, y + 12, 306, y + 12], [340, y + 26, 440, y + 36, 510, y + 40]), 30, SKIN); for (const [i, d] of [[0, 0], [1, 9], [2, 17]]) sh(b, bez([300, y - 8 + d], [276, y - 10 + d, 250, y - 6 + d, 246, y + 1 + d], [250, y + 8 + d, 280, y + 6 + d, 302, y + 4 + d]), 32 + i, SKIN, { w: w(.7) }); sh(b, bez([430, y - 44], [450, y - 46, 480, y - 46, 780, y - 46], [780, y + 10, 780, y + 40, 780, y + 52], [480, y + 52, 450, y + 48, 426, y + 42], [434, y + 14, 436, y - 16, 430, y - 44]), 38, LILAC);
      b = B; if (out > 0 && out < 1) { const f = out, X = 120 + 250 * f, Y = 144 + (y - 28 - 144) * f - Math.sin(f * Math.PI) * 46; run(at(b, X, Y, 78, (f - .5) * .9), 100, .1); for (let i = 1; i < 6; i++) { const g = Math.max(0, f - i * .1); shape(ell(120 + 250 * g, 124 + (y - 172) * g - Math.sin(g * Math.PI) * 46, 2.6).map(b), 90 + i, { fill: "#dc624d", stroke: null, amp: 0 }); } }
      else { const wig = !there && t > 900 && t < 1500 ? Math.sin(t / 38) * 5 : 0, held = out === 1 ? 1 - off : 0, X = 104 + (372 - 205 - 104) * held, Y = 148 + (y - 28 - 100 - 148) * held - Math.sin(off * Math.PI) * 14; facing(S(b, there ? 372 + ax : X + wig, there ? y - 28 + ay : Y, 80 - (wig ? 4 : 0)), 100, { look: there ? [.6, -.5] : [.9, .4], tongue: there ? .7 : 0 }); }
      if (there) { const h = k(2150, 3300); if (h > 0 && h < 1) for (const [i, [x, d]] of [[300, 0], [330, .25], [440, .12]].entries()) { const q = Math.max(0, h - d); if (q > 0) shape(bez([0, 9], [-18, -3, -8, -15, 0, -5], [8, -15, 18, -3, 0, 9]).map(at(b, x, 196 - q * 60, 1.1)), 180 + i, { fill: "#f2a093", w: w(.6) }); } }
    },
    // somebody comes home: he is at the door before it has opened all the way
    welcome(b) {
      const T = 6800, t = (L.t ?? 3600) % T, k = (a, z) => Math.max(0, Math.min(1, (t - a) / (z - a))), open = k(300, 1100) - k(6300, 6800), come = k(900, 1750), glad = t > 1750 && t < 6200;
      box(b, 306, 66, 176, 312, 1, WOOD); box(b, 324, 84, 140, 294, 2, "#fbe6a4"); if (open > .3) for (const [i, y] of [130, 180, 230].entries()) ln(b, [[340, y], [340 + 60 * open, y - 6]], 3 + i, { w: w(.4), stroke: "#e9c069" });
      const e = 464 - 140 * (1 - open * .62), d = 26 * open; sh(b, [[464, 84], [e, 84 - d * .4], [e, 378 + d], [464, 378]], 8, "#cf9468"); ln(b, [[464 - (464 - e) * .2, 108], [464 - (464 - e) * .8, 106 - d * .2], [464 - (464 - e) * .8, 216], [464 - (464 - e) * .2, 214], [464 - (464 - e) * .2, 108]], 10, { w: w(.6) }); sh(b, ell(e + 14, 246, 7), 12, "#f4d28c", { w: w(.7) });
      sh(b, bez([20, 366], [90, 348, 250, 348, 300, 364], [280, 380, 60, 382, 20, 366]), 14, "#a9c98f"); ln(b, bez([52, 366], [110, 356, 220, 356, 268, 366]), 15, { w: w(.5), stroke: "#6d8f55" });
      const h = open * (1 - k(5600, 6200)); if (h > .02) { const x = 60 * (1 - h) - 40; sh(b, bez([e + 6 + x, 150], [386 + x, 156, 344 + x, 164, 322 + x, 176], [306 + x, 184, 310 + x, 202, 330 + x, 202], [354 + x, 204, 384 + x, 196, e + 6 + x, 192]), 16, SKIN); for (const [i, d] of [[0, 0], [1, 9]]) ln(b, bez([318 + x, 186 + d], [328 + x, 182 + d, 338 + x, 182 + d, 348 + x, 186 + d]), 18 + i, { w: w(.5) }); const j = Math.sin(t / 90) * 3 * (t < 2600 ? 1 : .2); ln(b, ell(318 + x + j * .4, 212, 9), 20, { stroke: "#a9853c", w: w(.8) }); sh(b, [[314 + x + j, 220], [321 + x + j, 220], [321 + x + j, 246], [327 + x + j, 246], [327 + x + j, 252], [314 + x + j, 252]], 21, "#f4d28c", { w: w(.6) }); }
      if (t < 900) { if (t > 200) ln(b, bez([20, 330], [34, 322, 44, 338, 58, 330]), 24, { w: w(.5) }); } else if (come < 1) run(at(b, -110 + 290 * come, 354, 118), 100, come * 3.4); else { const up = glad ? Math.abs(Math.sin((t - 1750) / 210)) * Math.max(0, 1 - (t - 1750) / 1900) * 22 : 0; facing(S(b, 180, 358 - up, 134), 100, { look: [.75, -.55], tongue: glad ? .6 : 0 }); }
      for (const [i, [x, z]] of [[96, 0], [262, 260], [150, 520]].entries()) { const q = k(1900 + z, 3500 + z); if (q > 0 && q < 1) shape(bez([0, 9], [-18, -3, -8, -15, 0, -5], [8, -15, 18, -3, 0, 9]).map(at(b, x, 210 - q * 64, 1.4)), 180 + i, { fill: "#f2a093", w: w(.6) }); }
    },
    // before work: he is still half asleep, and gets a stroke and a kiss
    goodbye(b) {
      const T = 8600, t = (L.t ?? 3300) % T, k = (a, z) => Math.max(0, Math.min(1, (t - a) / (z - a))), hand = Math.sin(k(700, 1500) * Math.PI / 2) * (1 - k(4600, 5400)), stroke = t > 1500 && t < 4600 ? Math.sin((t - 1500) / 330) : 0;
      sh(b, bez([-10, 250], [80, 226, 420, 226, 510, 250], [512, 300, 512, 340, 512, 376], [340, 376, 160, 376, -10, 376]), 1, "#dfe6f2"); for (const [i, x] of [40, 130, 330, 430].entries()) ln(b, bez([x, 262], [x + 8, 300, x - 8, 336, x + 4, 372]), 2 + i, { w: w(.4), stroke: "#9fb0cf" });
      sh(b, bez([60, 292], [40, 232, 90, 214, 170, 222], [260, 214, 360, 212, 424, 228], [462, 246, 456, 300, 428, 312], [320, 330, 160, 328, 60, 292]), 10, "#f3cfc4"); ln(b, bez([96, 292], [180, 312, 320, 312, 404, 294]), 11, { w: w(.5), stroke: "#d69a8c" });
      const awake = t > 2100 && t < 5600; if (awake && !L.night) L.shut = (t > 3300 && t < 4300) || L.t % 4100 < 150; L.look = awake ? [.5, -.6] : L.look; lying(S(b, 236, 284, 158), 30);
      sh(b, bez([-10, 326], [60, 300, 150, 318, 214, 306], [250, 312, 262, 340, 258, 376], [170, 376, 80, 376, -10, 376]), 90, "#a9bfe0"); for (const y of [336, 356]) ln(b, bez([-6, y], [70, y - 16, 160, y + 2, 250, y - 8]), 91 + y, { w: w(.45), stroke: "#6f8cba" });
      if (hand > .02) { const X = 190 * (1 - hand) + stroke * 13, Y = -120 * (1 - hand) + Math.abs(stroke) * 4, m = at(b, X, Y); sh(m, bez([512, 26], [460, 60, 420, 88, 384, 112], [352, 120, 322, 134, 306, 156], [300, 170, 316, 176, 330, 166], [352, 176, 392, 172, 412, 154], [446, 134, 486, 106, 520, 84]), 120, SKIN); for (const [i, [x, y]] of [[318, 152], [334, 158], [352, 162]].entries()) ln(m, bez([x, y], [x + 8, y - 12, x + 18, y - 18, x + 30, y - 22]), 124 + i, { w: w(.5) }); sh(m, [[424, 70], [452, 126], [530, 84], [530, -10]], 130, CREAM); sh(m, [[414, 78], [428, 70], [456, 126], [442, 134]], 131, "#7fa9e0", { w: w(.7) }); }
      if (t > 3300 && t < 7600) { const m = at(b, 342, 254, 1.05, .22); sh(m, bez([-19, 0], [-12, -9, -6, -12, 0, -7], [6, -12, 12, -9, 19, 0], [10, 13, -10, 13, -19, 0]), 140, "#dc624d", { stroke: null }); ln(m, bez([-15, 0], [-6, 3, 6, 3, 15, 0]), 141, { w: w(.6), stroke: "#8f2f22" }); }
      for (const [i, [x, z]] of [[262, 0], [300, 420], [236, 800]].entries()) { const q = k(3300 + z, 5100 + z); if (q > 0 && q < 1) shape(bez([0, 9], [-18, -3, -8, -15, 0, -5], [8, -15, 18, -3, 0, 9]).map(at(b, x, 150 - q * 60, 1.2)), 180 + i, { fill: "#f2a093", w: w(.6) }); }
    },
    // the patch of sun on the floor: he moves when it moves
    sunbath(b) {
      const g = (L.sway || 0) * 3; sh(b, [[-10, 300], [510, 300], [510, 376], [-10, 376]], 1, "#eac7a0"); for (const y of [322, 348]) ln(b, [[-6, y], [506, y]], 2 + y, { w: w(.4), stroke: "#b06f4c" });
      const beam = [[6, -10], [150, -10], [470 + g, 366], [70 + g, 366]]; sh(b, beam, 5, L.dusk ? "#cdd5ee" : "#fdf0b8", { stroke: null }); clip(beam.map(b), () => { for (let i = 0; i < 16; i++) { const v = ((L.t ?? 0) / 9000 + hash(i)) % 1, x = 60 + hash(i + .4) * 330 + Math.sin(v * 6 + i) * 10, y = 340 - v * 330; shape(ell(x, y, 2.4 + hash(i) * 2).map(b), 10 + i, { fill: L.dusk ? CREAM : "#f7d27a", stroke: null, amp: .2 }); } });
      sh(b, bez([452, 300], [440, 268, 450, 236, 470, 216], [486, 236, 492, 268, 480, 300]), 30, "#a9c98f"); sh(b, bez([462, 300], [430, 280, 420, 262, 416, 244], [440, 248, 458, 268, 466, 300]), 31, "#a9c98f"); sh(b, [[436, 296], [496, 296], [488, 342], [444, 342]], 32, "#e58a79");
      sh(b, bez([72, 352], [60, 322, 110, 306, 240, 306], [380, 306, 420, 322, 408, 352], [330, 368, 150, 368, 72, 352]), 34, "#f4c9a4"); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) if (i < 4) ln(b, [[240 + s * 172, 326 + i * 8], [240 + s * 186, 328 + i * 8]], 36 + i * 2 + s, { w: w(.5) });
      lying(S(b, 232, 342, 138), 100, { shut: L.wide ? L.shut : true });
    },
    // somebody closed that drawer. it has never stopped him
    drawer(b) {
      const T = 9400, t = L.gone ? 3300 : (L.t ?? 5200) % T, k = (a, z) => { const u = Math.max(0, Math.min(1, (t - a) / (z - a))); return u * u * (3 - 2 * u); }, tug = t > 900 && t < 2300 ? Math.abs(Math.sin((t - 900) / 190)) * .16 : 0, open = tug + k(2300, 2800) - k(8500, 9100), take = k(3300, 4000), gnaw = t > 4000 && t < 7900 ? Math.sin(t / 62) : 0, fall = k(7900, 8300);
      sh(b, ell(362, 74, 40, 46), 1, "#f2bd4a"); sh(b, ell(362, 74, 30, 36), 2, "#dcecf0", { w: w(.7) }); ln(b, [[350, 86], [370, 58]], 3, { stroke: CREAM, w: w(1.2) }); box(b, 350, 118, 24, 14, 4, "#f2bd4a");
      box(b, 232, 142, 240, 226, 5, WOOD); box(b, 220, 128, 264, 20, 6, WOOD); for (const y of [156, 302]) { box(b, 246, y, 212, y > 200 ? 56 : 50, 7 + y, "#cf9468", { w: w(.8) }); for (const x of [300, 404]) sh(b, ell(x, y + 26, 7), 9 + y + x, "#f4d28c", { w: w(.6) }); }
      // the middle one, on its way out
      box(b, 246, 218, 212, 59, 400, "#4c3b3b", { w: w(.8) }); if (open > .25) { const stick = (x, c, i) => { const y = 252 - open * 4; box(b, x - 8, y - 6, 16, 40, 402 + i, "#3f3a44", { w: w(.6) }); sh(b, bez([x - 6, y - 6], [x - 6, y - 20, x - 2, y - 24, x + 2, y - 20], [x + 6, y - 22, x + 6, y - 12, x + 6, y - 6]), 410 + i, c, { w: w(.6) }); }; stick(310, "#f2a093", 0); stick(392, "#a5324a", 1); if (take < .05 || L.gone) stick(272, "#d6405a", 2); box(b, 338, 240, 32, 30, 416, LILAC, { w: w(.6) }); }
      const g = open * 9, y = 218 + open * 38; box(b, 246 - g, y, 212 + g * 2, 58 + g * .8, 420, "#cf9468"); for (const x of [300, 404]) sh(b, ell(x + (x < 352 ? -g : g) * .5, y + 30, 8), 422 + x, "#f4d28c", { w: w(.7) });
      const lean = (t < 4000 ? Math.min(1, k(300, 900)) * (1 - take) : 0) + k(8900, 9400) * 0, m = S(b, 118 + lean * 26 - tug * 60, 366, 146, lean * .06);
      if (lean > .3 && !L.gone) { sh(b, bez([170 + lean * 4, 282], [200, 262, 232, y + 2, 252 - g, y], [262 - g, y + 12, 260 - g, y + 24, 250 - g, y + 27], [232, y + 42, 214, 312, 186, 322]), 180, COAT, { w: w(.8), close: false }); hand(at(b, 254 - g, y + 14, 130, 1.3), 184); }
      eating(m, 100, { puff: L.puff > .2 ? L.puff : gnaw ? .32 + .2 * gnaw : .06 });
      if (take > 0 && !L.gone) { const [cx, cy] = [.78, -.42], h = at(at(q => q, 118, 366, 146), cx, cy)([0, 0]), X = 272 + (h[0] - 272) * take, Y = 252 + (h[1] - 252) * take - Math.sin(take * Math.PI) * 30 + fall * 74, q = at(b, X + fall * 20, Y + gnaw * 1.6, 1.4, .1 + gnaw * .05 + fall * 1.5); sh(q, [[-13, -4], [13, -4], [13, 34], [-13, 34]], 190, "#3f3a44"); sh(q, [[-10, -14], [10, -14], [10, -4], [-10, -4]], 191, "#f2bd4a"); sh(q, bez([-9, -14], [-9, -28, -6, -30, -2, -26], [2, -32, 8, -26, 9, -14]), 192, "#d6405a"); if (!fall) hand(at(m, .6, -.26, .9, -1), 196); }
      if (t > 4300 && t < 8900) sh(m, ell(.7, -.62, .05, .034), 198, "#d6405a", { stroke: null });
      if (gnaw) for (let i = 0; i < 6; i++) { const v = (t / 700 + hash(i)) % 1; shape(ell(226 + hash(i + .3) * 24 + (hash(i + .7) - .5) * 30 * v, 306 + v * v * 56, 3.6, 3).map(b), 200 + i, { fill: ["#d6405a", "#f2a0ac"][i % 2], w: w(.35), amp: .1 }); }
    },
    // nothing in the house is safe from his teeth: a lipstick, an earbud, a key off the keyboard, the bag, the hat
    chewer(b) {
      const t = L.t ?? 700, T = 5200, n = 1 + Math.floor(t / T) % 2, u = (t % T) / T, eat = u < .82, gnaw = eat ? Math.sin(t / 62) : 0;
      sh(b, [[-10, 292], [510, 292], [510, 376], [-10, 376]], 1, WOOD); grain(b, 10, 300, 480, 66, 2, 4);
      // the small brown bag on its hook, the strap bitten through
      const B = b; b = at(B, 78, -134, .98);
      for (const q of [bez([52, 234], [40, 190, 60, 150, 92, 158]), bez([146, 234], [168, 214, 176, 188, 158, 172])]) ln(b, q, 8, { w: w(1.7), stroke: "#7d4a30" }); for (const [i, [x, y, d]] of [[92, 158, .4], [92, 158, 1], [158, 172, 3.4], [158, 172, 4]].entries()) hair(b([x, y]), b([x + Math.cos(d - .7) * 9, y + Math.sin(d - .7) * 9]), "#7d4a30", .6);
      sh(b, bez([44, 236], [70, 228, 128, 228, 154, 236], [160, 262, 160, 284, 158, 304], [128, 310, 70, 310, 40, 304], [38, 284, 38, 262, 44, 236]), 9, "#8a5434"); sh(b, bez([44, 236], [70, 228, 128, 228, 154, 236], [152, 262, 130, 274, 99, 275], [66, 274, 46, 262, 44, 236]), 10, "#9f6540"); sh(b, ell(99, 272, 7, 6.5), 11, "#f4d28c", { w: w(.6) });
      box(b, 48, 146, 90, 14, 14, WOOD, { w: w(.8) }); sh(b, ell(76, 156, 8), 15, "#f4d28c", { w: w(.8) }); sh(b, ell(116, 153, 7), 16, "#f4d28c", { w: w(.7) });
      b = B;
      // the black cap, with a bite out of the brim
      sh(b, bez([372, 286], [362, 236, 392, 208, 426, 210], [462, 212, 482, 244, 476, 288], [440, 296, 404, 296, 372, 286]), 20, "#35313a"); ln(b, bez([426, 212], [418, 238, 416, 264, 418, 290]), 21, { stroke: "#6b6572", w: w(.5) }); ln(b, bez([428, 212], [448, 232, 456, 260, 454, 290]), 22, { stroke: "#6b6572", w: w(.5) }); sh(b, ell(426, 210, 6, 4.4), 23, "#35313a", { w: w(.6) });
      sh(b, bez([376, 280], [356, 280, 334, 288, 326, 298], [334, 304, 342, 296, 346, 302], [350, 310, 358, 302, 362, 308], [390, 306, 420, 302, 440, 294], [418, 292, 396, 288, 376, 280]), 24, "#46414c");
      // the keyboard, with some keys missing
      sh(b, [[190, 326], [470, 322], [496, 366], [176, 370]], 30, "#d9dbe2"); for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++) { const x = 198 - r * 5 + c * (24.4 + r * .9), y = 331 + r * 12, gone = [3, 4, 9, 14, 19, 27, 28].includes(r * 11 + c); gone ? hair(b([x + 7, y + 5]), b([x + 13, y + 5]), "#8a8c96", .6) : sh(b, [[x, y], [x + 19, y], [x + 20, y + 9], [x - .5, y + 9]], 31 + r * 11 + c, CREAM, { w: w(.35), amp: .2 }); }
      for (const [i, [x, y, r]] of [[96, 340, .4], [140, 354, -.3], [482, 312, .2]].entries()) { const k = at(b, x, y, 1, r); sh(k, [[-9, -8], [9, -8], [9, 8], [-9, 8]], 70 + i, CREAM, { w: w(.5) }); }
      const m = S(b, 236, 326, 134); eating(m, 100, { puff: L.puff > .2 ? L.puff : eat ? .3 + .2 * gnaw : .1 });
      const q = at(m, .78, -.42 + gnaw * .012 + (eat ? 0 : Math.min(1, (u - .82) / .08) * .5), .0108, .1 + gnaw * .05);
      // the earbuds: their case was left out, wide open
      { const q = at(b, -122, 26, 1.06); sh(q, bez([160, 306], [162, 294, 206, 294, 208, 306], [212, 326, 204, 330, 184, 330], [164, 330, 156, 326, 160, 306]), 80, CREAM, { w: w(.7) }); sh(q, bez([160, 304], [156, 284, 166, 276, 184, 276], [202, 276, 212, 284, 208, 304], [196, 308, 172, 308, 160, 304]), 81, "#e4e1dc", { w: w(.7) }); sh(q, ell(174, 305, 6, 5), 82, n === 1 ? "#77757c" : CREAM, { w: w(.45) }); sh(q, ell(194, 305, 6, 5), 83, CREAM, { w: w(.45) }); }
      if (L.gone) return;
      if (n === 1) { sh(q, bez([-4, -4], [-6, 14, -5, 26, -3, 32], [0, 35, 5, 34, 6, 30], [7, 18, 8, 8, 8, -2]), 180, CREAM); sh(q, ell(3, -12, 15, 13), 181, CREAM); sh(q, ell(-5, -13, 5, 7), 182, "#77757c", { w: w(.5) }); }
      else { sh(q, [[-15, -18], [13, -18], [15, 12], [-15, 12]], 180, CREAM); ln(q, bez([-5, 4], [-2, -12, 2, -12, 5, 4]), 181, { w: w(.8) }); }
      hand(at(m, .6, -.26, .9, -1), 190);
      if (eat) for (let i = 0; i < 6; i++) { const v = (t / 700 + hash(i)) % 1, X = 330 + hash(i + .3) * 34, c = [[], [CREAM, "#dcd8d2"], [CREAM, "#d9dbe2"]][n][i % 2]; shape(ell(X + (hash(i + .7) - .5) * 30 * v, 284 + v * v * 46, 3.6, 3).map(b), 200 + i, { fill: c, w: w(.35), amp: .1 }); }
    },
    // somebody did not close the cricket box properly
    crickets(b) {
      const t = L.t ?? 900; box(b, 30, 70, 440, 74, 1, "#cf9468"); sh(b, bez([20, 178], [30, 124, 90, 112, 200, 116], [320, 104, 400, 112, 440, 128], [470, 140, 476, 170, 476, 204], [320, 214, 160, 212, 20, 204]), 2, BLUE); for (const [x, r] of [[418, -.2], [450, .16]]) { sh(b, bez([x - 14, 132], [x - 18, 96, x - 14, 72, x, 70], [x + 16, 70, x + 18, 98, x + 14, 132]), 4 + x, SKIN); for (let i = 0; i < 4; i++) sh(b, ell(x - 9 + i * 7, 72 - (i === 0 ? 3 : 0), 4.6, 6), 6 + x + i, SKIN, { w: w(.4) }); } sh(b, bez([380, 142], [420, 122, 470, 124, 486, 146], [488, 170, 486, 190, 484, 206], [440, 212, 400, 210, 376, 206]), 16, BLUE); ln(b, bez([120, 130], [150, 150, 140, 180, 160, 206]), 17, { stroke: "#4a74b4", w: w(.6) }); sh(b, bez([24, 132], [22, 100, 60, 92, 100, 100], [116, 110, 112, 134, 104, 144], [70, 150, 40, 146, 24, 132]), 18, CREAM); box(b, 14, 204, 472, 34, 19, WOOD);
      sh(b, [[-10, 262], [510, 262], [510, 376], [-10, 376]], 22, "#eac7a0"); for (const y of [292, 328]) ln(b, [[-6, y], [506, y]], 23 + y, { w: w(.4), stroke: "#b06f4c" });
      const c = at(b, 398, 318, 1, .5); sh(c, [[-54, -30], [44, -30], [44, 34], [-54, 34]], 26, "#e0ad6c"); sh(c, ell(-54, 2, 16, 32), 27, "#7d5646"); for (const x of [-20, 4, 28]) sh(c, ell(x, -14, 4, 4), 28 + x, "#7d5646", { stroke: null }); sh(b, [[306, 350], [352, 338], [366, 354], [318, 366]], 34, "#eac28c");
      const cric = (x0, y0, j, id, r = 17) => { const T = 1500 + j * 260, u = (t + j * 700) % T, k = u < 420 ? u / 420 : 0, n = Math.floor((t + j * 700) / T), dx = (hash(n + j * 9) - .5) * 26; thing(b, "cricket", x0 + dx + (L.t === undefined ? 0 : 0), y0 - Math.sin(k * Math.PI) * 46, r, k ? -.4 + k * .7 : 0, id); };
      cric(448, 58, 5, 40, 14); cric(200, 108, 3, 60, 15); cric(300, 194, 1, 80); run(S(b, 150, 348, 104), 100, L.t === undefined ? .1 : .1 + (t % 2600 < 520 ? (t % 2600) / 520 : 0), { puff: L.puff || .4 }); cric(306, 300, 2, 200); cric(270, 346, 0, 220); cric(470, 356, 4, 240); cric(62, 356, 6, 260, 15);
    }
  };
  // who is asleep, and who has his tongue out, until something happens
  const mood = { sunbath: { shut: 1 }, goodbye: { shut: 1 }, armrest: { shut: 1 }, lap: { shut: 1 }, towel: { shut: 1 }, blanket: { shut: 1 }, cap: { tongue: 1 }, glove: { tongue: 1 }, desk: { shut: 1 }, shower: { awake: 1 } };
  return { mood, face, profile, crown, paw, lying, flat, facing, loaf, run, eating, curled, tail, fur, at, clip, knit, scenes };
};
