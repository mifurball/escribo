/* The sky over the house: where the planets and the Moon really are, worked out from today's date. No pictures, no outside service.
   Orbits: approximate elements for 1800-2050 published by JPL. Moon phases: Meeus, "Astronomical Algorithms", ch. 49; they match all the 2027 phases in NASA's Science Planning Guide. */
const Almanac = (() => {
  const D = Math.PI / 180, DAY = 864e5, J2000 = Date.UTC(2000, 0, 1, 12);
  // a, e, mean longitude, its change per century, longitude of perihelion, its change
  const EL = { mercury: [.38709927, .20563593, 252.2503235, 149472.67411175, 77.45779628, .16047689], venus: [.72333566, .00677672, 181.9790995, 58517.81538729, 131.60246718, .00268329], earth: [1.00000261, .01671123, 100.46457166, 35999.37244981, 102.93768193, .32327364], mars: [1.52371034, .0933941, -4.55343205, 19140.30268499, -23.94362959, .44441088], jupiter: [5.202887, .04838624, 34.39644051, 3034.74612775, 14.72847983, .21252668], saturn: [9.53667594, .05386179, 49.95424423, 1222.49362201, 92.59887831, -.41897216], uranus: [19.18916464, .04725744, 313.23810451, 428.48202785, 170.9542763, .40805281], neptune: [30.06992276, .00859048, -55.12002969, 218.45945325, 44.96476227, -.32241464] };
  const where = (n, ms) => { const [a, e, L, dL, w, dw] = EL[n], T = (ms - J2000) / DAY / 36525, W = (w + dw * T) * D, M = (L + dL * T) * D - W; let E = M; for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); const v = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)); return { lon: v + W, r: a * (1 - e * Math.cos(E)) }; };
  const far = (n, ms) => { const p = where(n, ms), q = where("earth", ms); return Math.sqrt(p.r * p.r + q.r * q.r - 2 * p.r * q.r * Math.cos(p.lon - q.lon)); };   // in Sun-Earth distances
  const nearest = (n, ms) => { let i = 1, a = far(n, ms), b = far(n, ms + DAY); for (; i < 900; i++) { const c = far(n, ms + (i + 1) * DAY); if (b < a && b <= c) break; a = b; b = c; } return ms + i * DAY; };
  // k counts new moons since January 2000; +.25 first quarter, +.5 full, +.75 last quarter
  const phase = k => {
    const T = k / 1236.85, q = ((k % 1) + 1) % 1, s = x => Math.sin(x * D), E = 1 - .002516 * T, M = 2.5534 + 29.1053567 * k, m = 201.5643 + 385.81693528 * k + .0107582 * T * T, F = 160.7108 + 390.67050284 * k - .0016118 * T * T, O = 124.7746 - 1.56375588 * k; let c;
    if (q < .1 || q > .9 || Math.abs(q - .5) < .1) { const f = Math.abs(q - .5) < .1; c = (f ? -.40614 : -.4072) * s(m) + (f ? .17302 : .17241) * E * s(M) + (f ? .01614 : .01608) * s(2 * m) + (f ? .01043 : .01039) * s(2 * F) + .00739 * E * s(m - M) - .00514 * E * s(m + M) + .00208 * E * E * s(2 * M) - .00111 * s(m - 2 * F) - .00057 * s(m + 2 * F) + .00056 * E * s(2 * m + M) - .00042 * s(3 * m) + .00042 * E * s(M + 2 * F) + .00038 * E * s(M - 2 * F) - .00024 * E * s(2 * m - M) - .00017 * s(O); }
    else { c = -.62801 * s(m) + .17172 * E * s(M) - .01183 * E * s(m + M) + .00862 * s(2 * m) + .00804 * s(2 * F) + .00454 * E * s(m - M) + .00204 * E * E * s(2 * M) - .0018 * s(m - 2 * F) - .0007 * s(m + 2 * F) - .0004 * s(3 * m) - .00034 * E * s(2 * m - M) + .00032 * E * s(M + 2 * F) + .00032 * E * s(M - 2 * F) - .00028 * E * E * s(m + 2 * M) + .00027 * E * s(2 * m + M) - .00017 * s(O); const W = .00306 - .00038 * E * Math.cos(M * D) + .00026 * Math.cos(m * D) - .00002 * Math.cos((m - M) * D) + .00002 * Math.cos((m + M) * D) + .00002 * Math.cos(2 * F * D); c += q < .5 ? W : -W; }
    c += .000325 * s(299.77 + .107408 * k) + .000165 * s(251.88 + .016321 * k) + .000164 * s(251.83 + 26.651886 * k) + .000126 * s(349.42 + 36.412478 * k) + .00011 * s(84.66 + 18.206239 * k);
    return (2451550.09766 + 29.530588861 * k + .00015437 * T * T + c - 2440587.5) * DAY - 71e3;
  };
  const next = ms => { let k = Math.floor((ms - J2000) / DAY / 29.530588861 * 4) / 4 - 1; while (phase(k) <= ms) k += .25; return { k, t: phase(k), kind: Math.round((((k % 1) + 1) % 1) * 4) % 4 }; };
  // how far round the Moon is: 0 new, .25 first quarter, .5 full
  const moon = ms => { const n = next(ms), a = phase(n.k - .25), u = (((n.k - .25) % 1) + 1) % 1 + .25 * (ms - a) / (n.t - a); return u % 1; };
  return { where, far, nearest, phase, next, moon, names: Object.keys(EL) };
})();

/* The little solar system on top of the roof. */
function Sky(play) {
  const box = document.querySelector(".cosmos"); if (!box) return;
  const { pen, CREAM, RED, TAU } = Crayon, A = Almanac, DAY = 864e5, calm = matchMedia("(prefers-reduced-motion: reduce)");
  const SIZE = { mercury: 11, venus: 16, earth: 17, mars: 14, jupiter: 32, saturn: 27, uranus: 21, neptune: 20 }, RING = { mercury: .17, venus: .26, earth: .36, mars: .46, jupiter: .6, saturn: .75, uranus: .88, neptune: 1 };
  const inVietnam = (ms, o) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", ...o }).format(ms), date = ms => inVietnam(ms, { day: "numeric", month: "long", year: "numeric" });
  const paper = (el, s, f) => { const d = Math.min(2, devicePixelRatio || 1), c = el.querySelector("canvas"); c.width = c.height = s * d; c.style.width = c.style.height = s + "px"; const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); f(pen(x, { w: Math.max(1.3, s / 26), amp: .5 }), s / 2, x); };
  const PAINT = {
    mercury: (p, m, r) => { p.shape(p.ell(m, m, r), 1, { fill: "#c9bfb8" }); p.shape(p.ell(m - r * .3, m + r * .2, r * .22), 2, { fill: "#a89c96", stroke: null }); },
    venus: (p, m, r) => { p.shape(p.ell(m, m, r), 1, { fill: "#f4d9a0" }); p.line(p.bez([m - r * .7, m - r * .1], [m - r * .2, m - r * .4, m + r * .2, m + r * .2, m + r * .7, m - r * .1]), 2, { w: 1, stroke: "#dba75f" }); },
    earth: (p, m, r) => { p.shape(p.ell(m, m, r), 1, { fill: "#8fbfe0" }); p.shape(p.ell(m - r * .25, m - r * .25, r * .42, r * .34), 2, { fill: "#a9c98f", stroke: null }); p.shape(p.ell(m + r * .35, m + r * .35, r * .3, r * .24), 3, { fill: "#a9c98f", stroke: null }); },
    mars: (p, m, r) => { p.shape(p.ell(m, m, r), 1, { fill: "#e58a63" }); p.shape(p.ell(m, m - r * .72, r * .36, r * .16), 2, { fill: CREAM, stroke: null }); },
    jupiter: (p, m, r) => { p.shape(p.ell(m, m, r), 1, { fill: "#f1d3ab" }); for (const [i, y] of [-.42, -.02, .4].entries()) p.line([[m - r * Math.sqrt(1 - y * y) * .86, m + y * r], [m + r * Math.sqrt(1 - y * y) * .86, m + y * r]], 2 + i, { w: r * .16, stroke: ["#d99a72", "#e6b98c", "#d99a72"][i] }); p.shape(p.ell(m + r * .36, m + r * .4, r * .22, r * .15), 8, { fill: "#dc624d", stroke: null }); },
    saturn: (p, m, r) => { const q = r * .62, ring = p.ell(m, m, r * 1.16, r * .34, 0, TAU, -.3); p.line([...ring, ring[0]], 1, { w: 2.6, stroke: "#dba75f" }); p.shape(p.ell(m, m, q), 2, { fill: "#f4dca8" }); p.line(ring.slice(1, Math.floor(ring.length / 2)), 3, { w: 2.6, stroke: "#dba75f" }); },
    uranus: (p, m, r) => { const ring = p.ell(m, m, r * .3, r * 1.12, 0, TAU, .2); p.line([...ring, ring[0]], 1, { w: 1, stroke: "#7aa9b0" }); p.shape(p.ell(m, m, r * .74), 2, { fill: "#bfe3e0" }); },
    neptune: (p, m, r) => { p.shape(p.ell(m, m, r), 1, { fill: "#8a9fdc" }); p.line(p.bez([m - r * .5, m + r * .1], [m - r * .1, m - r * .1, m + r * .2, m + r * .3, m + r * .6, m + r * .05]), 2, { w: 1.2, stroke: CREAM }); }
  };
  const planets = A.names.map(n => { const el = document.createElement("button"); el.type = "button"; el.className = "planet"; el.append(document.createElement("canvas")); el.setAttribute("aria-label", n[0].toUpperCase() + n.slice(1)); box.append(el); return { n, el }; });
  const rings = box.querySelector(".rings"), when = box.querySelector(".when"), moonEl = document.querySelector(".luna"), comet = document.querySelector(".comet"), lines = new Map();
  let R = 0, tilt = .2, k = 1, shift = 0, drag = null, back = 0, shown = "";
  const place = () => {
    const now = Date.now() + shift * DAY; for (const p of planets) { const a = A.where(p.n, now).lon, r = R * RING[p.n]; p.x = Math.cos(a) * r; p.y = -Math.sin(a) * r * tilt; p.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; p.el.style.zIndex = p.y > 0 ? 5 : 3; }
    const t = Math.abs(shift) < 1 ? "" : date(now); if (t !== shown) { when.textContent = shown = t; when.classList.toggle("on", !!t); } luna(now);
  };
  // tonight's Moon: the lit part grows from the right and wanes to the left, the way it is seen from Vietnam and the rest of the north
  let lit = -1; const luna = ms => {
    const u = A.moon(ms), step = Math.round(u * 60); if (!moonEl || step === lit) return; lit = step; const s = moonEl.offsetWidth; if (!s) { lit = -1; return; }
    paper(moonEl, s, (p, m) => { const r = s * .38; p.shape(p.ell(m, m, r), 1, { fill: "#8f9bb8", w: 2.6 }); const c = Math.cos(u * TAU), side = u < .5 ? 1 : -1, q = []; for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + i / 24 * Math.PI; q.push([m + side * Math.cos(a) * r * .95, m + Math.sin(a) * r * .95]); } for (let i = 24; i >= 0; i--) { const a = -Math.PI / 2 + i / 24 * Math.PI; q.push([m + side * Math.cos(a) * r * .95 * c, m + Math.sin(a) * r * .95]); } if (u > .015 && u < .985) p.shape(q, 2, { fill: "#f7e3a6", stroke: null, amp: .2 }); for (const [x, y, z] of [[-.3, -.25, .16], [.25, .3, .2], [.3, -.35, .1], [-.2, .4, .1]]) p.shape(p.ell(m + x * r, m + y * r, z * r), 10 + x * 10, { fill: null, stroke: "#b98f4d", w: 1 }); });
  };
  const size = () => {
    const w = box.parentElement.offsetWidth; if (!w) return; const wide = innerWidth >= 760; k = wide ? 1 : .74; R = wide ? Math.min(420, innerWidth * .36) : innerWidth / 2 - 22; tilt = wide ? .21 : .3; lit = -1;
    for (const p of planets) { const s = Math.round(SIZE[p.n] * k * 1.35 + 6); if (p.n === "mercury") p.el.style.clipPath = "circle(11px)"; paper(p.el, s, (q, m) => PAINT[p.n](q, m, SIZE[p.n] * k / 2)); }
    const W = R * 2 + 20, H = R * tilt * 2 + 20, d = Math.min(2, devicePixelRatio || 1); rings.width = W * d; rings.height = H * d; rings.style.width = W + "px"; rings.style.height = H + "px"; const x = rings.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); const p = pen(x, { w: 1.3, amp: .8 });
    A.names.forEach((n, i) => { const r = R * RING[n], N = Math.round(r * .42); for (let j = 0; j < N; j++) { const a = j / N * TAU, b = a + TAU / N * .55; p.line([[W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r * tilt], [W / 2 + Math.cos(b) * r, H / 2 + Math.sin(b) * r * tilt]], i * 200 + j, { w: 1.3 }); } });
    if (comet?.offsetWidth) paper(comet, comet.offsetWidth, (p, m) => { const s = m * 2; for (const [i, [a, b]] of [[[.08, .2], [.6, .56]], [[.2, .1], [.66, .5]], [[.06, .38], [.54, .62]]].entries()) p.line(p.bez([a[0] * s, a[1] * s], [a[0] * s + s * .18, a[1] * s + s * .06, b[0] * s - s * .12, b[1] * s - s * .14, b[0] * s, b[1] * s]), i, { w: 2, stroke: ["#f2a093", "#f4d28c", "#8fbfe0"][i] }); p.shape(p.star(s * .7, s * .68, s * .2, .3), 9, { fill: "#f7d27a", w: 2.4 }); });
    place();
  };
  const tell = (el, t) => { const r = el.getBoundingClientRect(); play.note(r.left + r.width / 2, r.bottom + 60, t); el.setAttribute("aria-label", t); if (!calm.matches) el.querySelector("canvas").animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], { duration: 480, easing: "ease-out" }); };
  const turn = (key, list) => { const i = lines.get(key) || 0; lines.set(key, i + 1); return list[i % list.length]; };
  const about = n => {
    const now = Date.now(), N = n[0].toUpperCase() + n.slice(1); if (n === "earth") return turn(n, ["Earth. you are here.", `Earth is ${(A.where(n, now).r * 149.6).toFixed(1)} million km from the Sun today.`]);
    const au = A.far(n, now), min = au * 8.317, km = au * 149.6; const far = `${N} is ${km < 1000 ? Math.round(km) + " million" : (km / 1000).toFixed(1) + " billion"} km away today. its light takes ${min < 60 ? Math.round(min) + " minutes" : (min / 60).toFixed(1) + " hours"} to reach you.`;
    return turn(n, [far, `${N} comes closest to us around ${date(A.nearest(n, now))}.`]);
  };
  const NAME = ["new moon", "first quarter", "full moon", "last quarter"], ECLIPSE = { "2027-02-06": "it covers the Sun, all but a ring, for parts of South America and West Africa.", "2027-08-02": "it hides the whole Sun for parts of Spain, North Africa and Arabia." };
  const moonSays = () => {
    const now = Date.now(), u = A.moon(now), pct = Math.round((1 - Math.cos(u * TAU)) * 50), soon = A.next(now), was = A.next(now - DAY / 2), close = was.t <= now ? was : soon.t - now < DAY / 2 ? soon : null, name = close ? NAME[close.kind] : u < .25 ? "waxing crescent" : u < .5 ? "waxing gibbous" : u < .75 ? "waning gibbous" : "waning crescent";
    const n = close === soon ? A.next(soon.t + 1e6) : soon; let q = n; while (q.kind !== 2) q = A.next(q.t + 1e6); let e = n; while (e.kind !== 0) e = A.next(e.t + 1e6); const at = t => inVietnam(t, { weekday: "long", day: "numeric", month: "long" }), sun = ECLIPSE[new Date(e.t).toISOString().slice(0, 10)];
    return turn("moon", [`tonight: ${name}, ${pct}% lit.`, n.kind === 2 ? `next in Vietnam: full moon, ${at(n.t)}.` : `next in Vietnam: ${NAME[n.kind]}, ${at(n.t)}. full moon, ${at(q.t)}.`, ...(sun ? [`new moon, ${at(e.t)}: ${sun}`] : [])]);
  };
  // what NASA's Science Planning Guide puts on each page of 2027, in our own words
  const PAGE = ["newborn stars, 5,500 light-years away", "dust, sea salt and smoke, travelling between continents", "the wind that blows off the Sun", "green swirls of plankton near Iceland", "tiny balls, finding each other without gravity", "the whole sky, in 102 colours nobody can see", "an aurora, curled up like a cinnamon roll", "sand dunes on Mars", "a mountain peak, poking out of Antarctic ice", "how to make cement out of moon dust", "the Earth setting behind the Moon", "salt from old, old water, found on an asteroid"];
  const cometSays = () => { const now = Date.now(), y = +inVietnam(now, { year: "numeric" }), m = y < 2027 ? 0 : +inVietnam(now, { month: "numeric" }) - 1; return `${inVietnam(Date.UTC(2027, m, 15), { month: "long" })} 2027 in NASA's calendar: ${PAGE[m]}.`; };
  moonEl?.addEventListener("click", () => tell(moonEl, moonSays())); comet?.addEventListener("click", () => tell(comet, cometSays()));
  // pull a planet sideways and time goes with it; let go, and everything finds its way back to today
  for (const p of planets) {
    p.el.addEventListener("pointerdown", e => { p.el.setPointerCapture(e.pointerId); back = 0; drag = { x: e.clientX, from: shift, far: 0, per: 365.25 * Math.max(.24, { mercury: .24, venus: .62, earth: 1, mars: 1.88, jupiter: 11.9, saturn: 29.5, uranus: 84, neptune: 165 }[p.n]) / (TAU * Math.max(60, R * RING[p.n])) * (p.y > 0 ? 1 : -1) }; });
    p.el.addEventListener("pointermove", e => { if (!drag) return; const d = e.clientX - drag.x; drag.far = Math.max(drag.far, Math.abs(d)); if (drag.far > 6) { shift = Math.max(-36000, Math.min(8000, drag.from + d * drag.per)); place(); } });
    const up = () => { if (!drag) return; const far = drag.far; drag = null; if (far > 6) { p.dragged = performance.now(); home(); } }; p.el.addEventListener("pointerup", up); p.el.addEventListener("pointercancel", up);
    p.el.addEventListener("click", () => { if (performance.now() - (p.dragged || -1e9) > 80) tell(p.el, about(p.n)); });
  }
  const home = () => { const from = shift, t0 = back = performance.now(); if (calm.matches) { shift = 0; return place(); } const f = now => { if (back !== t0 || !box.isConnected) return; const u = Math.min(1, (now - t0) / 1500); shift = from * Math.pow(1 - u, 3); if (u === 1) shift = 0; place(); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const ro = new ResizeObserver(() => { if (!box.isConnected) return ro.disconnect(); size(); }); ro.observe(box.parentElement);
  const every = setInterval(() => { if (!box.isConnected) return clearInterval(every); if (!document.hidden && !drag && !shift && R) place(); }, 60000);
}
