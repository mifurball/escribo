/* Everything you can play with: he looks at you, gets petted, eats nuts and runs along while you read. */
function Play({ nut, heart }) {
  const { pen, hash, CREAM, RED, INK, TAU } = Crayon, root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), all = (q, f) => document.querySelectorAll(q).forEach(f), pick = a => a[Math.floor(Math.random() * a.length)];
  const main = document.querySelector("main"), here = () => main.isConnected, night = () => root.classList.contains("night");
  const pt = { x: innerWidth / 2, y: innerHeight / 2, t: -1e9 };   // where you are
  const stop = new AbortController(), on = (el, ev, f, o) => el.addEventListener(ev, f, { signal: stop.signal, ...o });
  on(window, "pointermove", e => { pt.x = e.clientX; pt.y = e.clientY; pt.t = performance.now(); }, { passive: true });
  on(window, "pointerdown", e => { pt.x = e.clientX; pt.y = e.clientY; pt.t = performance.now(); }, { passive: true });

  // ----- little things that fly about -----
  const sprite = (kind, s, i = 0) => {
    const c = document.createElement("canvas"), x = c.getContext("2d"), d = Math.min(2, devicePixelRatio || 1); c.className = "fly"; c.width = c.height = s * d; c.style.width = c.style.height = s + "px"; x.scale(d, d); c.setAttribute("aria-hidden", "true");
    const p = pen(x, { w: Math.max(1.6, s / 14), amp: .6 });
    kind === "heart" ? p.shape(heart(p, s / 2, s * .54, s * .22), i, { fill: "#f2a093" }) : kind === "nut" ? nut(p, s / 2, s * .5, s * .3, .3, i) : p.shape(p.ell(s / 2, s / 2, s * .16, s * .11), i, { fill: ["#e9b57f", "#c07c57", "#f4d28c"][i % 3], w: 1.2 });
    document.body.append(c); return c;
  };
  const burst = (x, y, kind, n) => { if (calm.matches) n = Math.min(n, 1); for (let i = 0; i < n; i++) { const s = kind === "crumb" ? 22 : 24 + Math.random() * 14, c = sprite(kind, s, i), a = -Math.PI / 2 + (Math.random() - .5) * (kind === "crumb" ? 2.6 : 1.7), r = 40 + Math.random() * 60, X = x - s / 2, Y = y - s / 2; c.animate([{ transform: `translate(${X}px,${Y}px) scale(.3)` }, { transform: `translate(${X + Math.cos(a) * r}px,${Y + Math.sin(a) * r}px) rotate(${(Math.random() - .5) * 90}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${X + Math.cos(a) * r * 1.3}px,${Y + Math.sin(a) * r + (kind === "crumb" ? 90 : -30)}px) rotate(${(Math.random() - .5) * 200}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 500, easing: "ease-out" }).onfinish = () => c.remove(); } };
  const say = (x, y, text) => { all(".say", e => e.remove()); const b = document.createElement("div"); b.className = "say"; b.textContent = text; b.setAttribute("aria-hidden", "true"); document.body.append(b); const w = b.offsetWidth; b.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + "px"; b.style.top = Math.max(8, y - 52) + "px"; b.animate([{ transform: "scale(.4) rotate(-8deg)", opacity: 0 }, { transform: "scale(1.08) rotate(2deg)", opacity: 1, offset: .12 }, { transform: "none", opacity: 1, offset: .82 }, { transform: "translateY(-10px)", opacity: 0 }], { duration: 1500 }).onfinish = () => b.remove(); };

  // ----- him, wherever he is: every canvas with a _stage gets redrawn while you can see it -----
  const WHERE = { rail: "napping along the curtain rail", tube: "looking out of a paper roll on top of the fridge", hello: "saying hello, very close", wardrobe: "climbing out of the jumpers in the wardrobe", bed: "stretched out on the bed beside a book", shelf: "sitting on the shelf above a vase", dinner: "eating a squash", blanket: "asleep in a ball on a blue blanket", curtains: "peeping over the curtains", jumper: "sitting in a jumper in a green bag", armrest: "asleep on the arm of the desk chair", lap: "being petted on a lap", held: "held in one hand", sofa: "on the sofa while somebody waves", towel: "asleep on a pink towel", highfive: "giving a high five", fleece: "being petted on a pink blanket", quilt: "tucked in under a flowery quilt", cap: "sitting on an orange cap with his tongue out", fruit: "walking past a bowl of fruit", glove: "on a boxing glove with his tongue out", hoodie: "living in a hoodie" };
  const rooms = [...document.querySelectorAll("canvas[data-scene]")], put = (el, s) => { el.dataset.scene = s; el.setAttribute("aria-label", "The squirrel, " + WHERE[s]); };
  const deck = Object.keys(WHERE).sort(() => Math.random() - .5); rooms.forEach((el, i) => put(el, deck[i % deck.length]));   // he is never where you left him
  const lives = new Map(), life = el => { if (!lives.has(el)) lives.set(el, { seed: Math.random() * 9e3, see: false, look: [0, 0], puff: 0, fed: 0, awake: 0, tongue: 0, hop: 0, pet: 0, petted: 0, chew: 0, cover: 0 }); return lives.get(el); };
  const mood = Squirrel(pen(document.createElement("canvas").getContext("2d"))).mood;
  const centre = el => { const r = el.getBoundingClientRect(), y = el.dataset.scene ? r.bottom - r.width * .42 : r.top + r.height * .5; return [r.left + r.width / 2, y, r]; };
  const how = (el, s, now) => {
    const m = mood[el.dataset.scene] || {}, k = calm.matches ? 0 : 1, [x, y] = centre(el), t = now + s.seed, near = now - pt.t < 5000;
    let g = near ? [(pt.x - x) / 230, (pt.y - y) / 200] : [Math.sin(t / 1900) * .9, Math.sin(t / 2700) * .4]; const l = Math.hypot(...g); if (l > 1) g = g.map(v => v / l);
    s.look = s.look.map((v, i) => v + (g[i] - v) * .35);
    const eating = now < s.chew, asleep = (m.shut || night()) && now > s.awake;
    return { look: s.look, shut: now < s.pet || (asleep && !eating) || (k && t % 4100 < 150), breath: k * Math.sin(t / (asleep ? 900 : 520)), sway: k * Math.sin(t / (now < s.pet || now < s.awake ? 130 : 620)), hop: k * Math.max(0, Math.sin(Math.min(1, (now - s.hop) / 420) * Math.PI)) * (now - s.hop < 420 ? 1 : 0),
      tongue: now < s.tongue ? 1 : asleep || eating ? 0 : m.tongue ? .55 + .45 * Math.sin(t / 380) : 0, puff: eating ? .5 + s.fed * .17 + k * .3 * Math.sin(now / 70) : Math.min(1, s.fed * .34), cover: s.cover, night: night() };
  };
  const drop = (el, s) => { if (s.busy) return; s.busy = 1; const t0 = performance.now(), T = calm.matches ? 1 : 520; const f = now => { const u = (now - t0) / T; s.cover = u < 1 ? u : u < 1.6 ? 1 : 2.6 - u; if (u >= 1.2 && s.busy === 1) { s.busy = 2; s.fed = 0; const used = rooms.map(r => r.dataset.scene); put(el, pick(deck.filter(d => !used.includes(d)))); } if (u < 2.6) requestAnimationFrame(f); else { s.cover = 0; s.busy = 0; s.hop = performance.now(); } }; requestAnimationFrame(f); };   // a cloth comes down, and he is somewhere else
  const feed = el => {
    const s = life(el), now = performance.now(), [x, y, r] = centre(el); if (s.busy) return; s.fed++; s.chew = now + 1500; s.awake = now + 4000; burst(x, y + 10, "crumb", 9);
    if (s.fed < 3) say(x, y - r.width * .26, pick(["crunch crunch", "nom nom nom", "more?", "mine!"])); else { say(x, y - r.width * .26, pick(["so full!", "no room left!", "best day ever"])); setTimeout(() => { burst(x, y, "heart", 7); if (el.dataset.scene) drop(el, s); else s.fed = 0; }, 1500); }
  };
  const poke = el => {
    const s = life(el), now = performance.now(), [x, y, r] = centre(el), asleep = (mood[el.dataset.scene]?.shut || night()) && now > s.awake; s.hop = now;
    if (asleep) { s.awake = now + 3500; say(x, y - r.width * .26, pick(["?!", "who's there?", "five more minutes"])); return; }
    s.awake = now + 3000; const what = pick([0, 1, 2]); if (what === 0) { s.tongue = now + 1200; say(x, y - r.width * .26, pick(["bleh!", "hehe"])); } else if (what === 1) { burst(x, y, "heart", 5); } else say(x, y - r.width * .26, pick(["chip!", "squeak!", "again!", "got nuts?"]));
  };
  const alive = [...rooms, ...document.querySelectorAll("canvas[data-draw=ridge], canvas[data-draw=jar]")];
  const eyes = new IntersectionObserver(es => es.forEach(e => life(e.target).see = e.isIntersecting));
  alive.forEach(el => {
    eyes.observe(el); const s = life(el); let px, py;
    el.addEventListener("click", () => poke(el));
    el.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; const d = Math.hypot(e.clientX - (px ?? e.clientX), e.clientY - (py ?? e.clientY)); px = e.clientX; py = e.clientY; const [x, y, r] = centre(el); if (Math.hypot(px - x, py - y) > r.width * .36) return; s.petted += d; if (s.petted > 420) { s.petted = 0; s.pet = performance.now() + 1100; burst(px, py - 10, "heart", 2); } });
    el.addEventListener("pointerleave", () => { px = py = undefined; s.petted = 0; });
  });

  // ----- the bowl of nuts: drag one to him, or press to throw one -----
  const bowl = document.querySelector(".treat");
  if (bowl) {
    let c, sx, sy, far; const S = 46, at = (x, y) => c.style.transform = `translate(${x - S / 2}px,${y - S / 2}px)`;
    const target = (x, y) => { const seen = alive.filter(el => life(el).see).map(el => [el, ...centre(el)]).filter(([, , cy]) => cy > 0 && cy < innerHeight); if (!seen.length) return; if (x === undefined) return pick(seen)[0]; return seen.sort((a, b) => Math.hypot(a[1] - x, a[2] - y) - Math.hypot(b[1] - x, b[2] - y))[0][0]; };
    const fly = (n, x, y, el) => { if (!el) return n.remove(); const [X, Y] = centre(el), q = (a, b, r) => `translate(${a - S / 2}px,${b - S / 2}px) rotate(${r}deg)`; n.animate([{ transform: q(x, y, 0) }, { transform: q((x + X) / 2, Math.min(y, Y) - 90, 220) }, { transform: q(X, Y + 12, 420) + " scale(.6)" }], { duration: calm.matches ? 1 : 520, easing: "ease-in-out" }).onfinish = () => { n.remove(); feed(el); }; };
    bowl.addEventListener("pointerdown", e => { bowl.setPointerCapture(e.pointerId); c = sprite("nut", S); [sx, sy, far] = [e.clientX, e.clientY, 0]; at(sx, sy); });
    bowl.addEventListener("pointermove", e => { if (!c) return; far = Math.max(far, Math.hypot(e.clientX - sx, e.clientY - sy)); at(e.clientX, e.clientY); const el = target(e.clientX, e.clientY); if (el) life(el).tongue = life(el).awake = performance.now() + 300; });
    const end = e => { if (!c) return; const n = c; c = null; e.type === "pointercancel" ? n.remove() : fly(n, e.clientX, e.clientY, far > 10 ? target(e.clientX, e.clientY) : target()); };
    bowl.addEventListener("pointerup", end); bowl.addEventListener("pointercancel", end);
    bowl.addEventListener("click", e => { if (e.detail) return; const r = bowl.getBoundingClientRect(); fly(sprite("nut", S), r.left + r.width / 2, r.top, target()); });   // from the keyboard
  }

  // ----- day and night -----
  all(".sky", b => b.addEventListener("click", () => { const n = root.classList.toggle("night"); all(".sky", e => { e.setAttribute("aria-pressed", n); e.querySelectorAll("canvas").forEach(c => c.animate([{ transform: "scale(.5) rotate(-120deg)" }, { transform: "none" }], { duration: calm.matches ? 1 : 600, easing: "cubic-bezier(.3,1.5,.5,1)" })); }); lives.forEach(s => s.awake = 0); }));

  // ----- pictures swing on their nails when you scroll or brush past -----
  const hangs = [...document.querySelectorAll(".hang")].map(el => { const h = { el, a: 0, v: 0, g: 1 + Math.random() * .5 }; el.closest("a").addEventListener("pointerenter", () => h.v += (Math.random() < .5 ? -1 : 1) * 2.6); return h; });
  let sy0 = scrollY;

  // ----- things floating round the closed house: they shy away, and you can throw them -----
  const bits = [...document.querySelectorAll(".bit")].map((el, i) => {
    const b = { el, x: 0, y: 0, vx: 0, vy: 0, r: 0, i, held: null };
    el.addEventListener("pointerdown", e => { el.setPointerCapture(e.pointerId); b.held = [e.clientX - b.x, e.clientY - b.y]; });
    el.addEventListener("pointermove", e => { if (!b.held) return; const x = e.clientX - b.held[0], y = e.clientY - b.held[1]; b.vx = b.vx * .5 + (x - b.x) * .5; b.vy = b.vy * .5 + (y - b.y) * .5; b.x = x; b.y = y; });
    const up = () => { if (b.held && Math.hypot(b.vx, b.vy) < 1) { b.vy = -14; b.vx = (Math.random() - .5) * 12; } b.held = null; }; el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); return b;
  });

  // ----- he runs along the bottom of the page while you read, towards a nut -----
  const track = document.querySelector(".track"), R = { x: 0, v: 0, dir: 1, step: 0, hop: 0, end: 0, w: 0 };
  if (track) { track.addEventListener("click", () => { R.hop = performance.now(); const r = track.getBoundingClientRect(); burst(R.px || 60, r.top + 10, "heart", 4); }); }
  function runner(now, dt) {
    const w = track.offsetWidth, h = track.offsetHeight, d = Math.min(2, devicePixelRatio || 1), ctx = track.getContext("2d"); if (!w) return; if (R.w !== w) { R.w = w; track.width = w * d; track.height = h * d; }
    const room = root.scrollHeight - innerHeight, goal = room < 40 ? 1 : Math.min(1, scrollY / (room - 4)), go = goal - R.x, S = h * .47;
    R.v = calm.matches ? go : Math.max(-.0011 * dt, Math.min(.0011 * dt, go * .09)); R.x += R.v; const fast = Math.abs(R.v) * w > .35; if (fast) R.dir = R.v > 0 ? 1 : -1; R.step += Math.abs(R.v) * w / (S * 1.7);
    if (R.x > .985) R.end ||= now; else R.end = 0; const ate = R.end && now - R.end > 500;
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h); const p = pen(ctx, { color: INK, w: 1.9, amp: .6, boil: calm.matches ? 0 : Math.floor(now / 260) % 3 * 101 }), y = h - 9;
    const X = R.px = S * 2.1 + (w - S * 4.7) * R.x, hop = now - R.hop < 420 ? Math.sin((now - R.hop) / 420 * Math.PI) * h * .3 : 0;
    p.line(Array.from({ length: Math.ceil(w / 14) + 1 }, (_, i) => [i * 14, y + 2 + Math.sin(i * .7) * 1.2]), 1, { w: 1.6 }); if (!ate) nut(p, w - S * .75, y - S * .34, S * .34, .2, 5);
    const him = Squirrel(p, { shut: !fast && now % 3900 < 150, puff: ate ? .6 + (now - R.end < 2600 ? .35 * Math.sin(now / 70) : .4) : 0, sway: calm.matches ? 0 : Math.sin(now / 300) }), m = him.at(q => q, X, y - hop, S * .8, 0, R.dir);
    fast ? him.run(m, 20, R.step) : him.lying(m, 20, { tail: [[-1.05, -.3], [-1.5, -.4, -1.3, -1.0, -1.7, -1.1], [-1.9, -1.14, -2.0, -1.0, -1.96, -.86]] });
  }

  // ----- one clock for all of it -----
  let last = 0, acc2 = 0, turn = 0;
  const tick = now => {
    if (!here()) return stop.abort(); requestAnimationFrame(tick); if (document.hidden) return;
    const dt = Math.min(50, now - last || 16); last = now; acc2 += dt;
    // a few drawings per frame, in turn, so scrolling stays smooth however many rooms you can see
    const t0 = performance.now(), b = calm.matches ? 0 : Math.floor(now / 260) % 3 * 101;
    for (let i = 0; i < alive.length && performance.now() - t0 < 4; i++) { const el = alive[turn = (turn + 1) % alive.length], s = life(el); if (!s.see || !el._stage || now - (s.drawn || 0) < (calm.matches ? 120 : 60)) continue; s.drawn = now; el._stage(how(el, s, now), b); }
    if (track && acc2 > 40) { runner(now, acc2); acc2 = 0; }
    if (calm.matches) return;
    if (hangs.length) { const d = Math.max(-60, Math.min(60, scrollY - sy0)); sy0 = scrollY; for (const h of hangs) { h.v += d * .012 * h.g; if (Math.abs(h.a) + Math.abs(h.v) < .02) { if (h.a) { h.a = h.v = 0; h.el.style.transform = ""; } continue; } h.v += -h.a * .028 * h.g; h.v *= .965; h.a = Math.max(-16, Math.min(16, h.a + h.v)); h.el.style.transform = `rotate(${h.a.toFixed(2)}deg)`; } }
    if (bits.length && bits[0].el.offsetParent) for (const b of bits) {
      if (!b.held) { const r = b.box ||= (() => { const q = b.el.getBoundingClientRect(); return [q.left + q.width / 2 - b.x, q.top + q.height / 2 - b.y]; })(), X = r[0] + b.x, Y = r[1] + b.y, dx = X - pt.x, dy = Y - pt.y, l = Math.hypot(dx, dy) || 1; if (l < 130 && l > 34 && now - pt.t < 400) { b.vx += dx / l * .5; b.vy += dy / l * .5; }
        b.vx += -b.x * .006; b.vy += (Math.sin(now / 900 + b.i * 2) * 9 - b.y) * .006; b.vx *= .97; b.vy *= .97; b.x += b.vx; b.y += b.vy; if (X < 20 && b.vx < 0 || X > innerWidth - 20 && b.vx > 0) b.vx *= -.9; if (Y < 20 && b.vy < 0 || Y > innerHeight - 20 && b.vy > 0) b.vy *= -.9; }
      b.r += b.vx * .9; b.r *= .985; b.el.style.translate = `${b.x.toFixed(1)}px ${b.y.toFixed(1)}px`; b.el.style.rotate = b.r.toFixed(1) + "deg";
    }
  };
  on(window, "resize", () => bits.forEach(b => b.box = null)); requestAnimationFrame(tick);
  return { burst, feed, poke, rooms };
}
