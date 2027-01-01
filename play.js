/* Everything you can play with: Amiu watches you, gets petted, eats, plays hide-and-seek, does parkour and runs along while you read. */
function Play({ nut, heart }) {
  const { pen, hash, CREAM, RED, INK, TAU } = Crayon, root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), all = (q, f) => document.querySelectorAll(q).forEach(f), pick = a => a[Math.floor(Math.random() * a.length)];
  const main = document.querySelector("main"), here = () => main.isConnected, night = () => root.classList.contains("lights-out");
  const fx = n => typeof Sound !== "undefined" && Sound.fx(n);   // his noises, when the music is on; his real voice: "called", two or three times, only when somebody presses "Miumiu!" to play hide and seek (aMiu asked for it nowhere else)
  const pt = { x: innerWidth / 2, y: innerHeight / 2, t: -1e9, v: 0 };   // where you are
  const stop = new AbortController(), on = (el, ev, f, o) => el.addEventListener(ev, f, { signal: stop.signal, ...o });
  on(window, "pointermove", e => { const now = performance.now(), dt = now - pt.t; if (e.pointerType !== "touch" && dt > 0 && dt < 80) { pt.v = pt.v * .6 + Math.hypot(e.clientX - pt.x, e.clientY - pt.y) / dt * .4; if (pt.v > 2.2) danger(e.clientX, e.clientY); else if (pt.v > 1.1) flinch(e.clientX, e.clientY); } else pt.v = 0; pt.x = e.clientX; pt.y = e.clientY; pt.t = now; }, { passive: true });
  on(window, "pointerdown", e => { flinch(e.clientX, e.clientY, true); pt.x = e.clientX; pt.y = e.clientY; pt.t = performance.now(); }, { passive: true });

  // ----- little things that fly about -----
  const sprite = (kind, s, i = 0) => {
    const c = document.createElement("canvas"), x = c.getContext("2d"), d = Math.min(2, devicePixelRatio || 1); c.className = "fly"; c.width = c.height = s * d; c.style.width = c.style.height = s + "px"; x.scale(d, d); c.setAttribute("aria-hidden", "true");
    const p = pen(x, { w: Math.max(1.6, s / 14), amp: .6 });
    kind === "heart" ? p.shape(heart(p, s / 2, s * .54, s * .22), i, { fill: "#f2a093" }) : kind !== "crumb" ? Things(p)[kind](s / 2, s / 2, s * .4, 0, i) : p.shape(p.ell(s / 2, s / 2, s * .16, s * .11), i, { fill: ["#e9b57f", "#c07c57", "#f4d28c"][i % 3], w: 1.2 });
    document.body.append(c); return c;
  };
  const burst = (x, y, kind, n) => { if (calm.matches) n = Math.min(n, 1); for (let i = 0; i < n; i++) { const s = kind === "crumb" ? 22 : 24 + Math.random() * 14, c = sprite(kind, s, i), a = -Math.PI / 2 + (Math.random() - .5) * (kind === "crumb" ? 2.6 : 1.7), r = 40 + Math.random() * 60, X = x - s / 2, Y = y - s / 2; c.animate([{ transform: `translate(${X}px,${Y}px) scale(.3)` }, { transform: `translate(${X + Math.cos(a) * r}px,${Y + Math.sin(a) * r}px) rotate(${(Math.random() - .5) * 90}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${X + Math.cos(a) * r * 1.3}px,${Y + Math.sin(a) * r + (kind === "crumb" ? 90 : -30)}px) rotate(${(Math.random() - .5) * 200}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 500, easing: "ease-out" }).onfinish = () => c.remove(); } };
  const say = (x, y, text, keep) => { if (!keep) all(".say", e => e.remove()); const b = document.createElement("div"); b.className = "say"; b.textContent = text; b.setAttribute("aria-hidden", "true"); document.body.append(b); const w = b.offsetWidth; b.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + "px"; b.style.top = Math.max(8, y - 52) + "px"; b.animate([{ transform: "scale(.4) rotate(-8deg)", opacity: 0 }, { transform: "scale(1.08) rotate(2deg)", opacity: 1, offset: .12 }, { transform: "none", opacity: 1, offset: .82 }, { transform: "translateY(-10px)", opacity: 0 }], { duration: 1500 }).onfinish = () => b.remove(); };

  // a longer line, that stays long enough to be read
  const note = (x, y, text) => { say(x, y, text); const t = document.querySelector(".say"); t.getAnimations().forEach(a => { a.onfinish = null; a.cancel(); }); t.classList.add("soft"); t.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - t.offsetWidth - 8, x - t.offsetWidth / 2)) + "px"; t.animate([{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 3600 + text.length * 45 }).onfinish = () => t.remove(); };

  // ----- him, wherever he is: every canvas with a _stage gets redrawn while you can see it -----
  const WHERE = { shower: "having a shower in the bathroom sink, held gently in two hands and not amused. Then a soft towel, a hair dryer, and a jump", duck: "flat out on a patterned bolster by the window, next to a rubber duck", cube: "on top of a cube in a checked cover, under the bookshelf", lights: "lying on a towel at night, with the whole city lit up outside", sunbath: "asleep in a warm patch of sun on the floor", welcome: "at the front door before it has even opened, because somebody is home", goodbye: "half asleep on his pillow, getting a stroke and a kiss before somebody leaves for work", leap: "jumping from the top of the closet to a waiting arm, and being put back up to jump again", drawer: "opening a closed drawer all by himself, to get to the lipstick", chewer: "chewing earbuds that somebody left out, next to a black cap and a small brown bag", rail: "napping along the curtain rail", tube: "looking out of a paper roll on top of the fridge", hello: "saying hello, very close", wardrobe: "climbing out of the jumpers in the wardrobe", bed: "stretched out on the bed beside a book", shelf: "sitting on the shelf above a vase", dinner: "eating a squash", blanket: "asleep in a ball on a blue blanket", curtains: "peeping over the curtains", jumper: "sitting in a jumper in a green bag", armrest: "asleep on the arm of the desk chair", lap: "being petted on a lap", held: "held in one hand", sofa: "on the sofa while somebody waves", towel: "asleep on a pink towel", highfive: "giving a high five", fleece: "being petted on a pink blanket", quilt: "tucked in under a flowery quilt", cap: "sitting on an orange cap with his tongue out", fruit: "walking past a bowl of fruit", glove: "on a boxing glove with his tongue out", hoodie: "living in a hoodie", nest: "in his nest of stolen cloth, face masks and toilet paper", door: "lying along the top of a door", bookcase: "sitting on top of the bookcase", desk: "asleep beside a laptop while somebody types", bite: "biting a finger, gently", yawn: "yawning as wide as he can", mat: "flat out on a green mat, surrounded by torn paper", log: "in his Swiss roll bed with the stuffing pulled out", basket: "in a hanging basket on top of the curtains", backpack: "climbing headfirst down a backpack", cucumber: "starting on half a cucumber", nut: "standing up with a chestnut", fuzzy: "deep inside a fuzzy blanket", tent: "in his felt tent, next to all its stuffing", mirror: "nose to nose with himself in the mirror", rain: "standing at the window, watching the rain", kernels: "eating corn out of two hands, one kernel at a time", morning: "running up and down somebody hiding under a blanket at half past five, until he gives up", shelfnest: "in a toilet paper nest on top of the bookshelf", hangnest: "in a toilet paper nest in his hanging bed above the curtains", thief: "stealing shrimp off the table", soda: "drinking somebody's sweet drink through a straw", crickets: "hunting the crickets that got out of their box" };
  const rooms = [...document.querySelectorAll("canvas[data-scene]")], put = (el, s) => { el.dataset.scene = s; el.setAttribute("aria-label", "Amiu, " + WHERE[s]); };
  const vietnam = () => Math.floor(Date.now() / 60000 + 420) % 1440;   // minutes since midnight in Vietnam, wherever you are reading
  const deck = Object.keys(WHERE).filter(s => !/^(shelf|hang)nest$/.test(s)).sort(() => Math.random() - .5), clock = vietnam();
  const day = new Date(Date.now() + 252e5).getUTCDay(), work = day > 0 && day < 6, first = clock >= 330 && clock <= 360 ? "morning" : work && clock > 390 && clock <= 570 ? "goodbye" : work && clock >= 1020 && clock <= 1200 ? "welcome" : "";   // half past five: he is trying to wake somebody; then off to work, then home again
  deck.sort((a, b) => (b === first) - (a === first));
  const homely = clock >= 1080 || clock < 330 ? "lights" : pick(["duck", "cube", "rain"]); { const i = deck.indexOf(homely); [deck[3], deck[i]] = [deck[i], deck[3]]; }   // one of the upper rooms is always from aMiu's own photos: the city lights after dark, the window ledge or the cube by day
  let bath = ""; try { bath = localStorage.getItem("amiu-shower") ? "" : "shower"; } catch {} if (bath) { const i = deck.indexOf(bath); [deck[2], deck[i]] = [deck[i], deck[2]]; }   // his shower is there on every visit, until you have seen him jump off
  const PERCH = { cube: [300, 238], rail: [288, 142], curtains: [306, 142], shelf: [206, 194], bookcase: [236, 164], door: [262, 128], tube: [214, 140], shelfnest: [250, 110] };   // high places, and where his feet are
  if (!PERCH[deck[0]] && !PERCH[deck[1]]) { const i = deck.findIndex(s => PERCH[s]); [deck[1], deck[i]] = [deck[i], deck[1]]; }   // one of them is always near the top
  rooms.forEach((el, i) => put(el, deck[i % deck.length]));   // he is never where you left him
  const lives = new Map(), life = el => { if (!lives.has(el)) lives.set(el, { seed: Math.random() * 9e3, see: false, look: [0, 0], puff: 0, fed: 0, awake: 0, tongue: 0, hop: 0, pet: 0, petted: 0, chew: 0, cover: 0, fright: 0 }); return lives.get(el); };
  // there is only one of him on each floor: the other rooms are the way he left them, until he comes by
  const EMPTY = "rail curtains tube dinner bed armrest jumper shelf blanket towel quilt door bookcase mat log basket backpack fuzzy tent mirror wardrobe fruit nest chewer drawer sunbath crickets thief".split(" ");
  const free = list => pick(list.filter(d => !rooms.some(r => r.dataset.scene === d))), tag = el => { if (!game) el.setAttribute("aria-label", life(el).out ? "An empty room. Amiu is somewhere else on this floor" : "Amiu, " + WHERE[el.dataset.scene]); };
  const floors = () => { const out = []; for (const el of rooms) { const y = el.getBoundingClientRect().bottom, q = out.find(q => Math.abs(q.y - y) < 8); q ? q.els.push(el) : out.push({ y, els: [el] }); } return out.map(q => q.els); };
  const vacate = el => { const s = life(el); s.out = true; s.fed = 0; if (!EMPTY.includes(el.dataset.scene)) put(el, free(EMPTY)); tag(el); }, arrive = el => { all(".scratch", c => c.room === el && c.remove()); const s = life(el); s.out = false; s.hop = performance.now(); tag(el); };
  let settled = 0; const settle = now => {   // checks, now and then, that every floor has exactly one of him
    if (now < settled || game || !rooms[0]?.offsetParent) return; settled = now + 700;
    floors().forEach((f, i) => { if (f.some(el => life(el).busy)) return; const inside = f.filter(el => !life(el).out); if (inside.length > 1) { const stay = f.find(el => el.dataset.scene === bath && !life(el).out) || (f.includes(rooms[0]) ? f.find(el => el.dataset.scene === first) || f.find(el => PERCH[el.dataset.scene]) || inside[0] : f.find(el => el.dataset.scene === homely && !life(el).out) || pick(inside)); inside.forEach(el => el !== stay && vacate(el)); } else if (!inside.length) arrive(pick(f)); });
  };
  const visit = (to, from = floors().find(f => f.includes(to))?.find(el => !life(el).out && el !== to)) => {   // he leaves one room, and turns up in another
    const a = from && life(from), b = life(to); if (!b.out || b.busy || a?.busy) return false; if (a) { a.busy = 1; a.hop = performance.now(); setTimeout(() => { vacate(from); a.busy = 0; }, 300); } b.busy = 1; setTimeout(() => { b.busy = 0; arrive(to); fx("run"); }, a ? 750 : 100); return true;
  };
  let wander = performance.now() + 9000; const roam = now => {
    if (now < wander) return; wander = now + 7000 + Math.random() * 6000; if (calm.matches || game || night() || heist || swarm || P?.smell || !rooms[0]?.offsetParent) return;
    const f = pick(floors().filter(f => f.length > 1 && life(f[0]).see && !f.some(el => life(el).busy || life(el).wash || now < life(el).chew || now < life(el).awake || now < life(el).pet))); if (f) visit(pick(f.filter(el => life(el).out)));
  };
  const mood = Squirrel(pen(document.createElement("canvas").getContext("2d"))).mood;
  const dozes = el => { const m = mood[el.dataset.scene] || {}; return m.shut || (night() && !m.awake); };
  // his shower goes on by itself; a tap is the next step: the water, the towel, the hair dryer, and off he goes to another room
  const WASH = [11000, 8500, 9500, 2250], scrub = (el, s, now) => {
    if (s.wash.n > 2) return; s.wash = { n: s.wash.n + 1, at: now }; const [x, y, r] = centre(el), n = s.wash.n; say(x, y - r.width * .26, pick(NO.shower[n])); if (n === 3) { fx("run"); try { localStorage.setItem("amiu-shower", 1); } catch {} if (calm.matches) setTimeout(() => dried(el, s), 1600); }
  }, dried = (el, s) => { s.wash = null; if (game || s.out) return; const f = floors().find(f => f.includes(el)) || [], to = f.filter(o => o !== el && life(o).out && !life(o).busy); if (!to.length || !visit(pick(to), el)) drop(el, s); };
  const centre = el => { const r = el.getBoundingClientRect(), y = el.dataset.scene ? r.bottom - r.width * .42 : r.top + r.height * .5; return [r.left + r.width / 2, y, r]; };
  const gape = t => t < 700 ? Math.sin(t / 700 * Math.PI / 2) : t < 2100 ? 1 : t < 2700 ? 1 - (t - 2100) / 600 : 0;   // a yawn, then a rest
  // a real squirrel is never quite still: he sniffs and sniffs, an ear turns, the tail flicks. Asleep, only a dream goes through his nose. And then something moves, and all of him freezes
  const nerves = (now, seed = 0, asleep = false, fright = 0) => {
    if (calm.matches) return {}; const t = now + seed, twitch = (q, T, L = 300) => (q %= T) < L ? Math.sin(q / L * Math.PI * 2) : 0;
    if (now < fright) return { sniff: 0, whisk: Math.sin(now / 22) * .25, ear: [.9, .9], flick: 0, fright: 1, sway: 0, breath: Math.sin(now / 45), shut: false };
    const fresh = now - fright < 1600, k = asleep ? (t % 6100 < 1100 ? .4 : .06) : fresh ? 1 : .5 + .5 * Math.min(1, Math.max(0, Math.sin(t / 620) * 1.6 + .7));
    return { sniff: Math.sin(t / (fresh ? 36 : 47)) * k, whisk: Math.sin(t / 39 + 1) * k, ear: asleep ? [twitch(t, 7300), 0] : [twitch(t, 2900), twitch(t + 1700, 3700)], flick: asleep ? 0 : fresh ? Math.sin(now / 55) : t % 5300 < 640 ? Math.sin((t % 5300) / 640 * Math.PI * 6) : 0 };
  };
  const how = (el, s, now) => {
    const m = mood[el.dataset.scene] || {}, k = calm.matches ? 0 : 1, [x, y] = centre(el), t = now + s.seed, near = now - pt.t < 5000;
    let g = near ? [(pt.x - x) / 230, (pt.y - y) / 200] : [Math.sin(t / 1900) * .9, Math.sin(t / 2700) * .4]; const l = Math.hypot(...g); if (l > 1) g = g.map(v => v / l);
    s.look = s.look.map((v, i) => v + (g[i] - v) * .35);
    if (el.dataset.scene !== "shower" || s.out || game) s.wash = null; else { s.wash ||= { n: 0, at: now }; if (k && !s.busy && now - s.wash.at > WASH[s.wash.n]) { if (s.wash.n < 3) scrub(el, s, now); else if (now - s.wash.at > WASH[3]) dried(el, s); } }
    const eating = now < s.chew, asleep = dozes(el) && now > s.awake;
    return { step: s.wash ? s.wash.n : el.dataset.scene === "shower" && !s.out && !game && k ? 3 : 0, st: s.wash ? now - s.wash.at : 9e3, t: k ? t : undefined, clock: vietnam(), look: s.look, shut: now < s.pet || (asleep && !eating) || (k && t % 4100 < 150), breath: k * Math.sin(t / (asleep ? 900 : 520)), sway: k * Math.sin(t / (now < s.pet || now < s.awake ? 130 : 620)), hop: k * Math.max(0, Math.sin(Math.min(1, (now - s.hop) / 420) * Math.PI)) * (now - s.hop < 420 ? 1 : 0),
      tongue: now < s.tongue ? 1 : asleep || eating ? 0 : m.tongue ? .55 + .45 * Math.sin(t / 380) : 0, puff: eating ? .5 + s.fed * .17 + k * .3 * Math.sin(now / 70) : Math.min(1, s.fed * .34), yawn: eating || asleep ? 0 : k ? gape(t % 6200) : 1, cover: s.cover, night: night(), dusk: root.classList.contains("night"), wide: now < s.awake || now < s.chew, hide: s.hide, gone: s.gone || s.out, nest: s.nest, rustle: k * (now < s.rustle ? Math.sin(now / 45) : 0), ...nerves(now, s.seed, asleep && !eating, s.fright) };
  };
  const drop = (el, s) => { if (s.busy) return; s.busy = 1; const t0 = performance.now(), T = calm.matches ? 1 : 520; const f = now => { const u = (now - t0) / T; s.cover = u < 1 ? u : u < 1.6 ? 1 : 2.6 - u; if (u >= 1.2 && s.busy === 1) { s.busy = 2; s.fed = 0; const used = rooms.map(r => r.dataset.scene); put(el, pick(deck.filter(d => !used.includes(d)))); } if (u < 2.6) requestAnimationFrame(f); else { s.cover = 0; s.busy = 0; s.hop = performance.now(); } }; requestAnimationFrame(f); };   // a cloth comes down, and he is somewhere else
  const YUM = { nut: ["for later!", "to the stash!"], corn: ["CORN!!", "corn corn corn"], cucumber: ["crunch crunch", "so fresh!"], watermelon: ["slurp!", "drippy!"], rambutan: ["hairy. yum.", "peel it for me?"], mango: ["mmmango!", "sticky paws"], potato: ["nom nom nom", "sweet!"], cake: ["so fluffy!", "cake!!"], rice: ["one grain at a time", "nom nom"], bottle: ["sluuurp!", "SUGAR!!", "more! more!"] };
  // the one thing he will not have: a hand near him while he eats
  const GRR = ["grrr! mine!", "CHK CHK CHK!", "not while I'm eating!", "get your own!"], MEAL = ["dinner", "kernels", "cucumber", "nut"], sleeping = (el, now) => dozes(el) && now > life(el).awake, eats = (el, now) => now < life(el).chew || (MEAL.includes(el.dataset.scene) && !sleeping(el, now)), NO = { shower: [["hmph.", "I was already clean!", "not the ears!"], ["hmph. five more rubs.", "I am a parcel now"], ["I am ENORMOUS", "behold my fluff!", "ooh. warm."], ["BYE!!", "FREEDOM!!", "never again!"]], welcome: ["you're home!", "what's in the bag?", "did you bring corn?", "finally!"], leap: ["again!", "one more time!", "catch me!", "ready?"], drawer: ["it was open!", "tastes pink", "closed? what closed?", "my colour!"], chewer: ["it was like that!", "crunchy.", "you left them out!", "I'm helping you type", "one more bite"], thief: ["what shrimp?", "it was like that!", "finders keepers"], soda: ["just one sip!", "sluuurp!", "it's medicine"], crickets: ["got one!", "crunch!", "I'm helping!"] };
  const feed = (el, food = "nut") => {
    const s = life(el), now = performance.now(), [x, y, r] = centre(el); if (game) return; if (s.busy) return; s.fed++; s.chew = now + 2400; s.awake = now + 4000; burst(x, y + 10, "crumb", 9); fx("munch");
    if (food === "bottle") rush(); if (s.fed < 3) say(x, y - r.width * .26, pick(YUM[food])); else { say(x, y - r.width * .26, pick(["so full!", "no room left!", "best day ever"])); setTimeout(() => { burst(x, y, "heart", 7); if (el.dataset.scene) drop(el, s); else s.fed = 0; }, 1500); }
  };
  const poke = el => { if (life(el).gone) return; if (!game && life(el).out) { visit(el); return; }
    if (game && el.dataset.scene) return peek(el);
    const s = life(el), now = performance.now(), [x, y, r] = centre(el), asleep = dozes(el) && now > s.awake; s.hop = now;
    if (el.dataset.scene === "shower" && s.wash) { scrub(el, s, now); return; }
    if (asleep) { s.hop = 0; s.taps = s.taps && now - s.tapped < 2500 ? s.taps + 1 : 1; s.tapped = now; if (s.taps < 4) { say(x, y - r.width * .26, pick(["z z z", "mmm...", "zzz... corn... zzz", "mmf... not yet...", "zzz... still sleeping..."])); if (!calm.matches) el.animate([{ scale: "1", rotate: "0deg" }, { scale: "1.02 .965", rotate: "-.8deg", offset: .35 }, { scale: "1.015 .975", rotate: "-.5deg", offset: .7 }, { scale: "1", rotate: "0deg" }], { duration: 1700, easing: "ease-in-out" }); } else { s.taps = 0; s.hop = now; s.awake = now + 3500; say(x, y - r.width * .26, pick(["hm? morning?", "five more minutes", "*yaaawn*"])); } return; }   // he sleeps deeply: it takes four taps
    if (eats(el, now)) { warn(el, x, y - r.width * .26, now); return; } const own = NO[el.dataset.scene]; if (own && Math.random() < .6) { s.awake = now + 3000; say(x, y - r.width * .26, pick(own)); return; }
    s.awake = now + 3000; const what = pick([0, 1, 2, 3]); if (what === 3) { bite(el, x, y - r.width * .26); return; } if (what === 0) { s.tongue = now + 1200; say(x, y - r.width * .26, pick(["bleh!", "hehe"])); } else if (what === 1) { burst(x, y, "heart", 5); } else say(x, y - r.width * .26, pick(["chip!", "squeak!", "again!", "got corn?"]));
  };
  const bite = (el, x, y, text) => { fx(text ? "grr" : "munch"); say(x, y, text || pick(["chomp!", "*nibble*", "nom! (your finger)"])); if (!calm.matches) el.animate([{ translate: "0" }, { translate: "-5px 2px" }, { translate: "5px -2px" }, { translate: "-3px" }, { translate: "0" }], 280); };

  // Two growls are a warning. A hand that still comes back gets a proper bite: that part of the page is scratched, and soon mends.
  const warn = (el, x, y, now) => {
    const s = life(el); s.grr = now - (s.grred || -1e5) < 7000 ? (s.grr || 0) + 1 : 1; s.grred = now; if (now < s.chew) s.chew = Math.max(s.chew, now + 2600);
    if (s.grr < 3) { bite(el, x, y, s.grr === 2 ? pick(["LAST warning!", "I will bite!", "I mean it!"]) : pick(GRR)); return; }
    s.grr = 0; fx("chomp"); say(x, y, pick(["CHOMP!!", "GNASH!!", "CRUNCH!!"])); if (!calm.matches) el.animate([{ transform: "none" }, { transform: "scale(1.07) rotate(-1.5deg)", offset: .25 }, { transform: "scale(1.05) rotate(1.8deg)", offset: .5 }, { transform: "scale(1.07) rotate(-1.2deg)", offset: .7 }, { transform: "none" }], 520);
    // never over him, or it looks as if he is the one who got hurt: he scratches the wall of the empty room next to his
    const [cx, cy, box] = centre(el), next = floors().find(f => f.includes(el))?.filter(o => life(o).out).map(o => [...centre(o), o]).sort((a, b) => Math.abs(a[0] - cx) - Math.abs(b[0] - cx))[0];
    scratch(...(next ? [next[0], next[1]] : [cx, cy + box.width]), box.width * .68, next?.[3]); setTimeout(() => { if (el.isConnected) { const [a, , q] = centre(el), top = centre(el)[1] - q.width * .26; say(a, top, pick(["told you.", "it was MY dinner.", "sorry. (not sorry)", "you taste salty"])); } }, 1700);
  };
  // no blood (aMiu: "he bite so it can be scratched not that blood"): his claws tear the page like paper, curls of it drop off, his two front teeth leave their mark, and then somebody puts a plaster on it
  const scratch = (x, y, R, room) => {
    all(".scratch", c => c.remove()); const W = R * 2.3, H = R * 2.6, k = Math.min(2, devicePixelRatio || 1), c = document.createElement("canvas"), g = c.getContext("2d"), rnd = Math.random, m = W / 2;
    c.className = "scratch"; c.room = room; c.setAttribute("aria-hidden", "true"); c.width = W * k; c.height = H * k; Object.assign(c.style, { width: W + "px", height: H + "px", left: x - m + "px", top: y - m + "px" }); document.body.append(c); const EDGE = "#6f7f9c", PAPER = "#fffdf8", BROWN = "#94714d", ink = pen(g, { color: EDGE, w: 3, amp: 1.2 });
    // one claw: a rip that is thin at both ends and ragged in between, [from, to] measured from the middle
    const claw = ([x0, y0], [x1, y1], wide, at, id) => { const n = 26, L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, mid = [], rag = []; for (let i = 0; i <= n; i++) { const u = i / n, b = Math.sin(u * Math.PI) * L * .07; mid.push([m + x0 + (x1 - x0) * u + nx * b, m + y0 + (y1 - y0) * u + ny * b]); rag.push([.75 + rnd() * .5, .75 + rnd() * .5]); } return { mid, rag, nx, ny, wide, at, id, n }; };
    const claws = []; for (const [i, l] of [.82, 1, .96, .74].entries()) { const o = (i - 1.5) * R * .25; claws.push(claw([o + R * .36 * l, -R * .62 * l + o * .3], [o - R * .36 * l, R * .62 * l + o * .3], R * .034, i * 45, i * 9)); }
    for (const [i, l] of [.8, 1, .7].entries()) { const o = (i - 1) * R * .2; claws.push(claw([R * .3 - R * .3 * l + o, R * .5 - R * .2 * l - o * .5], [R * .3 + R * .34 * l + o, R * .5 + R * .24 * l - o * .5], R * .024, 430 + i * 45, 50 + i * 9)); }
    const curls = Array.from({ length: 11 }, (_, i) => { const q = claws[i % claws.length], p = q.mid[6 + Math.floor(rnd() * 16)]; return { x: p[0], y: p[1], at: q.at + 120 + rnd() * 160, vx: (rnd() - .5) * R * .5, up: R * (.3 + rnd() * .5), r: R * (.026 + rnd() * .022), spin: (rnd() - .5) * 9, fill: ["#d0e7f0", "#f6d3a6", PAPER][i % 3], id: 200 + i * 5 }; });
    const draw = t => {
      ink.o.boil = calm.matches ? 0 : Math.floor(t / 260) % 3 * 101; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
      for (const q of claws) {
        const u = Math.min(1, (t - q.at) / 150); if (u <= 0) continue; const e = Math.max(2, Math.round(q.n * u)), a = [], b = []; for (let i = 0; i <= e; i++) { const w = q.wide * Math.sin(i / e * Math.PI) ** .6, [X, Y] = q.mid[i]; a.push([X + q.nx * w * q.rag[i][0], Y + q.ny * w * q.rag[i][0]]); b.unshift([X - q.nx * w * q.rag[i][1], Y - q.ny * w * q.rag[i][1]]); }
        ink.shape([...a, ...b], q.id, { fill: PAPER, w: 3, amp: .7 }); if (u === 1) ink.line(q.mid.slice(5, -6).map(([X, Y]) => [X + q.nx * q.wide * .3, Y + q.ny * q.wide * .3]), q.id + 3, { stroke: "#c6d3dd", w: 1.6 });
      }
      for (const q of curls) { const s = (t - q.at) / 1000; if (s < 0 || s > 2.2) continue; const X = q.x + q.vx * s, Y = q.y - q.up * s + R * 1.15 * s * s, r = q.r, o = Array.from({ length: 15 }, (_, i) => { const a = i * .55 + q.spin * s, d = r * (.35 + i * .065); return [X + Math.cos(a) * d, Y + Math.sin(a) * d * .8]; }); ink.line(o, q.id, { stroke: EDGE, w: R * .03, amp: .4 }); ink.line(o, q.id, { stroke: q.fill, w: R * .017, amp: .4 }); }
      if (t > 640) {   // the two front teeth
        const u = Math.min(1, (t - 640) / 110), z = R * .05 * (1.5 - .5 * u), X = m - R * .46, Y = m + R * .34; for (const s of [-1, 1]) { const q = X + s * z * .95; ink.shape(ink.bez([q - z * .75, Y - z], [q - z * .5, Y - z * 1.35, q + z * .5, Y - z * 1.35, q + z * .75, Y - z], [q + z * .8, Y + z * 1.2, q + z * .5, Y + z * 1.5, q, Y + z * 1.5], [q - z * .5, Y + z * 1.5, q - z * .8, Y + z * 1.2, q - z * .75, Y - z]), 120 + s, { fill: PAPER, w: 2.6, amp: .6 }); }
        for (const a of [-2.5, -2, -1.15, -.65]) ink.line([[X + Math.cos(a) * z * 2.8, Y + Math.sin(a) * z * 2.5], [X + Math.cos(a) * z * 3.7, Y + Math.sin(a) * z * 3.4]], 130 + a * 3, { w: 2.4 });
      }
      if (t > 1700) {   // and a plaster, with love: dropped on, then patted down
        const v = t - 1700, u = Math.min(1, v / 170), z = R / 190 * (1.6 - .6 * u) * (1 + (v > 170 && v < 700 ? Math.sin((v - 170) / 530 * TAU) * .05 : 0)), at = q => q.map(([a, b]) => { a *= z; b *= z; return [m + a * .913 + b * .408, m - a * .408 + b * .913]; });
        ink.shape(at([[-56, -18], [-46, -23], [46, -23], [56, -18], [56, 18], [46, 23], [-46, 23], [-56, 18]]), 71, { fill: "#f6d3a6", stroke: BROWN, w: 3 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) for (const d of [-9, 0, 9]) ink.shape(at(ink.ell(s * (29 + i * 6.4), d + (i % 2 ? 4 : -1), 1.1)), 80 + i * 6 + s + d, { fill: "#e6b27c", stroke: null, amp: .2 });
        ink.shape(at(ink.rect(-20, -22, 40, 44)), 72, { fill: CREAM, stroke: BROWN, w: 2.4 }); ink.shape(at([[0, 12], [-12, 0], [-9, -9], [0, -4], [9, -9], [12, 0]]), 73, { fill: "#f2c4b4", stroke: BROWN, w: 2 });
      }
      ink.flecks(W, H, k);
    };
    const t0 = performance.now(); if (calm.matches) draw(5000); else { let was = 0; const f = now => { if (!c.isConnected) return; if (now - was > 32) { was = now; draw(now - t0); } requestAnimationFrame(f); }; requestAnimationFrame(f); } 
    c.animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 4600).onfinish = () => c.remove();
  };

  // ----- "Miumiu!": every room gets covered with a cloth, and he is behind one of them -----
  let game = null; const call = document.querySelector(".call"), heard = document.querySelector("#heard");
  const FOUND = { nut: "just his chestnuts", corn: "his secret corn", poop: "oh. a present.", mask: "so that's where my mask went!", roll: "the toilet paper!", sock: "so THAT is where my other sock went!" };
  const cloth = (s, to, ms, f) => { const a = s.cover, t0 = performance.now(), go = now => { const u = Math.min(1, (now - t0) / (calm.matches ? 1 : ms)); s.cover = a + (to - a) * u; u < 1 ? requestAnimationFrame(go) : f?.(); }; requestAnimationFrame(go); };
  const label = t => call.querySelector("span").textContent = t, tell = t => heard.textContent = t;
  function hide() {
    game = { el: pick(rooms), n: 0, over: false }; floors().find(f => f.includes(game.el)).forEach(el => life(el).out = el !== game.el); const kinds = Object.keys(FOUND);
    rooms.forEach((el, i) => { const s = life(el); s.busy = 1; el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", "Lift the cloth in room " + (i + 1)); setTimeout(() => cloth(s, 1, 420, () => { s.hide = el === game?.el ? null : kinds[(i * 5 + Math.floor(Math.random() * 2)) % kinds.length]; }), i * 45); });
    label("where is he?"); const hint = document.querySelector(".hint"); if (hint) { hint.classList.add("on"); clearTimeout(hint.t); hint.t = setTimeout(() => hint.classList.remove("on"), 5000); } tell((hint ? hint.textContent + " " : "") + "Amiu is hiding behind one of twelve cloths. Call him again for a clue, or lift a cloth."); const r = call.getBoundingClientRect(); say(r.left + r.width / 2, r.top, "Miumiu!");
  }
  function clue() {
    const r = call.getBoundingClientRect(), [x, y] = centre(game.el); say(r.left + r.width / 2, r.top, pick(["Miumiu!", "Miumiuuu!", "MIUMIU!"])); const i = rooms.indexOf(game.el) + 1;
    setTimeout(() => { if (!game || game.over) return; life(game.el).rustle = performance.now() + 1300; const up = y < 90, down = y > innerHeight - 60; say(x, up ? 120 : down ? innerHeight - 90 : y - 30, up ? "↑ chip!" : down ? "↓ chip!" : "chip!", true); tell("You hear him in room " + i); }, 650);
  }
  function peek(el) {
    const s = life(el), [x, y, r] = centre(el); if (game.over || s.cover < 1 || s.open) return; s.open = true; game.n++; cloth(s, 0, 260);
    if (el !== game.el) { say(x, y - r.width * .26, FOUND[s.hide]); tell(FOUND[s.hide]); return; }
    game.over = true; const n = game.n; s.awake = performance.now() + 6000; s.hop = performance.now() + 200; setTimeout(() => { burst(x, y, "heart", 14); say(x, y - r.width * .26, n === 1 ? "first try!!" : pick(["you found me!", "again! again!"])); }, 260); tell("You found Amiu after " + n + (n === 1 ? " try." : " tries.")); label(n === 1 ? "first try!" : `found in ${n}!`);
    setTimeout(() => { rooms.forEach((o, i) => { const q = life(o), done = () => { q.hide = null; q.open = false; cloth(q, 0, 380, () => { q.busy = 0; }); }; setTimeout(() => o === el ? (q.open = false, q.busy = 0) : q.cover < 1 ? cloth(q, 1, 300, done) : done(), i * 50); o.removeAttribute("tabindex"); o.setAttribute("role", "img"); }); game = null; rooms.forEach(tag); setTimeout(() => label("Miumiu!"), 1500); }, 2200);
  }
  if (call) { // he answers every press at once, even when he is busy walking or chewing: then the game begins as soon as he is free
    let soon = 0; const ready = () => { clearTimeout(soon); if (game || swarm || heist || !call.isConnected) return; rooms.some(el => life(el).busy) ? soon = setTimeout(ready, 120) : hide(); };
    call.addEventListener("click", () => { if (game?.over) return; fx("called"); swarm ? (endSwarm(), hide()) : heist ? heist.then = hide : game ? clue() : ready(); }); rooms.forEach(el => el.addEventListener("keydown", e => { if (game && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); peek(el); } })); }

  const alive = [...rooms, ...document.querySelectorAll("canvas[data-draw=jar]")];
  const eyes = new IntersectionObserver(es => es.forEach(e => life(e.target).see = e.isIntersecting));
  alive.forEach(el => {
    eyes.observe(el); const s = life(el); let px, py;
    el.addEventListener("click", () => poke(el));
    el.addEventListener("pointermove", e => { if (e.pointerType === "touch" || s.out) return; const d = Math.hypot(e.clientX - (px ?? e.clientX), e.clientY - (py ?? e.clientY)); px = e.clientX; py = e.clientY; const [x, y, r] = centre(el); if (Math.hypot(px - x, py - y) > r.width * .36) return; s.petted += d; if (s.petted > 420) { s.petted = 0; s.pets = (s.pets || 0) + 1; const t = performance.now(); if (eats(el, t)) { warn(el, x, y - r.width * .26, t); return; } if (s.pets % 4 === 0 && !sleeping(el, t)) { bite(el, x, y - r.width * .26); return; } s.pet = performance.now() + 1100; burst(px, py - 10, "heart", 2); } });
    el.addEventListener("pointerleave", () => { px = py = undefined; s.petted = 0; });
  });

  // ----- the bowl of snacks: drag one to him, or press to throw one -----
  const bowl = document.querySelector(".treat");
  if (bowl) {
    let c, sx, sy, far, food; const S = 58, menu = ["nut", ...Object.keys(SNACKS), "bottle"], next = () => food = pick(menu.filter(f => f !== food)), at = (x, y) => c.style.transform = `translate(${x - S / 2}px,${y - S / 2}px)`;
    const target = (x, y) => { const seen = alive.filter(el => life(el).see && !life(el).out).map(el => [el, ...centre(el)]).filter(([, , cy]) => cy > 0 && cy < innerHeight); if (!seen.length) return; if (x === undefined) return pick(seen)[0]; return seen.sort((a, b) => Math.hypot(a[1] - x, a[2] - y) - Math.hypot(b[1] - x, b[2] - y))[0][0]; };
    const fly = (n, x, y, el, f) => { if (!el || game) return n.remove(); const [X, Y] = centre(el), q = (a, b, r) => `translate(${a - S / 2}px,${b - S / 2}px) rotate(${r}deg)`; n.animate([{ transform: q(x, y, 0) }, { transform: q((x + X) / 2, Math.min(y, Y) - 90, 220) }, { transform: q(X, Y + 12, 420) + " scale(.6)" }], { duration: calm.matches ? 1 : 520, easing: "ease-in-out" }).onfinish = () => { n.remove(); feed(el, f); }; };
    bowl.addEventListener("pointerdown", e => { bowl.setPointerCapture(e.pointerId); offering = true; c = sprite(next(), S); [sx, sy, far] = [e.clientX, e.clientY, 0]; at(sx, sy); });
    bowl.addEventListener("pointermove", e => { if (!c) return; far = Math.max(far, Math.hypot(e.clientX - sx, e.clientY - sy)); at(e.clientX, e.clientY); const el = target(e.clientX, e.clientY); if (el) life(el).tongue = life(el).awake = performance.now() + 300; if (P?.smell?.c === c) lead(e.clientX, e.clientY); else if (far > 10) smell(c, food, e.clientX, e.clientY, () => c = null, true); });
    const toss = (n, x, y) => { const X = Math.max(70, Math.min(innerWidth - 70, innerWidth / 2 + (x - innerWidth / 2) * .45)), Y = Math.max(120, y - 130); if (!smell(n, food, X, Y)) return false; const q = (a, b) => `translate(${a - S / 2}px,${b - S / 2}px)`; n.style.transform = q(X, Y); n.animate([{ transform: q(x, y) }, { transform: q((x + X) / 2, Math.min(y, Y) - 50) }, { transform: q(X, Y) }], { duration: 380, easing: "ease-out" }); return true; };   // it lands in the open, and he smells it
    const end = e => { offering = false; if (!c) return; const n = c; c = null; if (P?.smell?.c === n) { P.smell.hold = false; return; } if (far <= 10 && e.type !== "pointercancel" && toss(n, e.clientX, e.clientY)) return; e.type === "pointercancel" ? n.remove() : fly(n, e.clientX, e.clientY, far > 10 ? target(e.clientX, e.clientY) : target(), food); };
    bowl.addEventListener("pointerup", end); bowl.addEventListener("pointercancel", end);
    bowl.addEventListener("click", e => { if (e.detail) return; const r = bowl.getBoundingClientRect(); const n = sprite(next(), S), x = r.left + r.width / 2; if (!toss(n, x, r.top)) fly(n, x, r.top, target(), food); });   // from the keyboard
  }

  // ----- day and night -----
  // the sky gets dark when it is dark in Vietnam. the lantern (or the sun, outside) changes that, and lights out sends him to sleep
  let dusk = false, wish = null; const paintSky = () => { const n = wish ? wish === "night" : dusk; root.classList.toggle("night", n); root.classList.toggle("lights-out", wish === "night"); all(".sky", e => e.setAttribute("aria-pressed", n)); };
  all(".sky", b => b.addEventListener("click", () => { wish = root.classList.contains("night") ? "day" : "night"; paintSky(); all(".sky", e => e.querySelectorAll("canvas").forEach(c => c.animate([{ transform: "scale(.7) rotate(-14deg)" }, { transform: "none" }], { duration: calm.matches ? 1 : 500, easing: "cubic-bezier(.3,1.5,.5,1)" }))); lives.forEach(s => s.awake = 0); }));

  // ----- pictures swing on their nails when you scroll or brush past -----
  const hangs = [...document.querySelectorAll(".hang")].map(el => { const h = { el, a: 0, v: 0, g: 1 + Math.random() * .5 }; el.closest("a").addEventListener("pointerenter", () => h.v += (Math.random() < .5 ? -1 : 1) * 2.6); return h; });
  let sy0 = scrollY;

  // ----- things floating round the closed house: they shy away, and you can throw them -----
  const bits = [...document.querySelectorAll(".bit")].map((el, i) => {
    const b = { el, x: 0, y: 0, vx: 0, vy: 0, r: 0, i, held: null };
    el.addEventListener("pointerdown", e => { el.setPointerCapture(e.pointerId); b.held = [e.clientX - b.x, e.clientY - b.y]; b.from = [e.clientX, e.clientY]; offering = true; });
    el.addEventListener("pointermove", e => { if (!b.held) return; const x = e.clientX - b.held[0], y = e.clientY - b.held[1]; b.vx = b.vx * .5 + (x - b.x) * .5; b.vy = b.vy * .5 + (y - b.y) * .5; b.x = x; b.y = y; play.house?.beg();
      if (P?.smell?.bit === b) lead(e.clientX, e.clientY); else if (Math.hypot(e.clientX - b.from[0], e.clientY - b.from[1]) > 10 && smell(null, el.dataset.snack, e.clientX, e.clientY, () => { b.held = null; offering = false; gone(b); }, true)) P.smell.bit = b; });
    const gone = b => { el.animate([{ scale: 1 }, { scale: 0, offset: .1 }, { scale: 0, offset: .8 }, { scale: 1 }], 1600); setTimeout(() => { b.x = b.y = b.vx = b.vy = b.r = 0; }, 450); };
    const up = () => { offering = false; const C = P?.smell?.bit === b && P.smell; if (C) C.hold = false; if (b.held && play.house) { const h = document.querySelector(".house").getBoundingClientRect(), q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; if (Math.hypot(x - h.left - h.width / 2, y - h.top - h.height * .55) < Math.min(h.width, h.height) * .36) { b.held = null; burst(x, y, "crumb", 10); say(x, y - 30, pick(YUM[el.dataset.snack])); play.house.feed(); gone(b); if (C) C.lost = true; return; } } if (b.held && Math.hypot(b.vx, b.vy) < 1) { b.vy = -14; b.vx = (Math.random() - .5) * 12; } b.held = null; }; el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); return b;
  });

  // ----- he runs along the bottom of the page while you read, unrolling the toilet paper on his way to a snack -----
  const track = document.querySelector(".track"), R = { x: 0, v: 0, dir: 1, step: 0, hop: 0, end: 0, w: 0, food: pick(Object.keys(SNACKS)), moved: performance.now() };
  if (track) { track.addEventListener("click", () => { R.hop = performance.now(); const r = track.getBoundingClientRect(); burst(R.px || 60, r.top + 10, "heart", 4); }); }
  function runner(now, dt) {
    const w = track.offsetWidth, h = track.offsetHeight, d = Math.min(2, devicePixelRatio || 1), ctx = track.getContext("2d"); if (!w) return; if (R.w !== w) { R.w = w; track.width = w * d; track.height = h * d; }
    const room = root.scrollHeight - innerHeight, goal = room < 40 ? 1 : Math.min(1, scrollY / (room - 4)), go = goal - R.x, S = h * .47;
    R.v = calm.matches ? go : Math.max(-.0011 * dt, Math.min(.0011 * dt, go * .09)); R.x += R.v; const fast = Math.abs(R.v) * w > .35; if (fast) R.moved = now; if (fast) R.dir = R.v > 0 ? 1 : -1; R.step += Math.abs(R.v) * w / (S * 1.7);
    if (R.x > .985) R.end ||= now; else R.end = 0; const ate = R.end && now - R.end > 500;
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h); const p = pen(ctx, { color: INK, w: 1.9, amp: .6, boil: calm.matches ? 0 : Math.floor(now / 260) % 3 * 101 }), y = h - 9;
    const X = R.px = S * 2.1 + (w - S * 4.7) * R.x, hop = now - R.hop < 420 ? Math.sin((now - R.hop) / 420 * Math.PI) * h * .3 : 0;
    p.line(Array.from({ length: Math.ceil(w / 14) + 1 }, (_, i) => [i * 14, y + 2 + Math.sin(i * .7) * 1.2]), 1, { w: 1.6 }); const T = Things(p), tail = X - S * 1.5 * R.dir; p.shape([[S * .8, y - 6], ...Array.from({ length: 9 }, (_, i) => [S * .8 + (Math.max(S * .9, tail) - S * .8) * i / 8, y - 6 - Math.sin(i * 1.3) * 1.5]), ...Array.from({ length: 9 }, (_, i) => [S * .8 + (Math.max(S * .9, tail) - S * .8) * (8 - i) / 8, y])], 3, { fill: CREAM, w: 1.1 }); for (let x = S * 1.5; x < tail - 6; x += S * .9) p.line([[x, y - 6], [x, y]], 40 + Math.round(x), { w: .8 }); T.roll(S * .55, y - S * .5, S * .5, 0, 4); if (!ate) T[R.food](w - S * .8, y - S * .5, S * .5, 0, 5);
    const him = Squirrel(p, { shut: !fast && (now - Math.max(R.moved, pt.t, R.hop, R.end + 3000) > 9000 || now % 3900 < 150), puff: ate ? .6 + (now - R.end < 2600 ? .35 * Math.sin(now / 70) : .4) : 0, sway: calm.matches ? 0 : Math.sin(now / 300), ...nerves(now, 900) }), m = him.at(q => q, X, y - hop, S * .8, 0, R.dir);
    fast ? him.run(m, 20, R.step) : him.lying(m, 20, { tail: [[-1.05, -.3], [-1.5, -.4, -1.3, -1.0, -1.7, -1.1], [-1.9, -1.14, -2.0, -1.0, -1.96, -.86]] });
  }

  // ----- parkour: he hops from ledge to ledge over the whole page, and leaves things behind -----
  const P = document.querySelector(".hero") && { el: document.createElement("canvas"), on: null, u: .5, x: 0, y: 0, mode: "sit", next: 0, t0: 0, dir: 1, step: 0, drawn: 0, left: [], hop: 0 };
  if (P) {
    P.S = innerWidth < 760 ? 23 : 33; P.w = P.S * 5.4; P.h = P.S * 3.6; const d = P.d = Math.min(2, devicePixelRatio || 1); P.el.className = "amiu"; P.el.width = P.w * d; P.el.height = P.h * d; P.el.style.width = P.w + "px"; P.el.style.height = P.h + "px"; P.el.setAttribute("aria-hidden", "true"); P.lane = document.createElement("div"); P.lane.className = "lane"; P.lane.append(P.el); main.append(P.lane);
    P.el.addEventListener("click", () => { const r = P.el.getBoundingClientRect(), x = r.left + r.width / 2, now = performance.now(); if (P.flee || P.smell) return;
      if (P.dozing) { P.taps = now - (P.tapped || 0) < 2500 ? P.taps + 1 : 1; P.tapped = now; if (P.taps < 4) { say(x, r.top + 20, pick(["z z z", "mmm...", "mmf... not yet..."])); return; } P.taps = 0; }
      if (Math.random() < .25 && !swarm && !heist && !calm.matches) return bolt(); if (Math.random() < .4) bite(P.el, x, r.top + 20); else { burst(x, r.top + r.height * .6, "heart", 4); say(x, r.top + 20, pick(["catch me!", "too slow!", "wheee!"])); } P.next = now + 350; P.nap = 0; P.leap = true; });
  }
  const LEDGE = ".hero .word, .hero .cta, .hang, .room, .step, .week, .inside .more .cta";
  const ledges = () => [...document.querySelectorAll(LEDGE)].filter(e => { if (!e.offsetParent || (e.matches(".word") && e.offsetTop > document.querySelector(".word").offsetTop + 9)) return; const r = e.getBoundingClientRect(); return r.top > P.h * .75 && r.top < innerHeight - 40; });
  const on_ = (e, u) => { const r = e.getBoundingClientRect(), k = e.matches(".word") ? .24 : e.matches(".hang") ? .16 : 0; return [r.left + scrollX + r.width * u, r.top + scrollY + r.height * k]; };
  // he steals socks, one at a time: from the pair by the front door when somebody touches it, and now and then from nobody knows where
  const pair = document.querySelector(".socks"), unsock = () => { clearTimeout(P.sockless); pair?.classList.remove("one"); };
  const loot = (p, m, sit) => { const [x, y] = m(sit ? [-.28, -.62] : [1.36, -.26]); Things(p).sock(x, y, P.S * .52, (sit ? .1 : .35) * P.dir, 70); };
  function swipe() {
    if (!P || pair.classList.contains("one")) return; const r = pair.getBoundingClientRect(), x = r.left + r.width * .7, y = r.top + r.height / 2, took = () => { pair.classList.add("one"); clearTimeout(P.sockless); P.sockless = setTimeout(unsock, 40000); };
    if (calm.matches) { took(); say(x, y, "hey, where's the other one?"); return; } if (smell(null, "sock", x, y, took)) P.smell.stage = "go", fx("run"), tell("Amiu runs off with one of your socks.");
  }
  if (pair) pair.addEventListener("click", swipe);
  const leave = found => {
    const kind = found || pick(["poop", "poop", "nut", "corn"]), c = sprite(kind, kind === "poop" ? 24 : 32, P.left.length), x = P.x - P.dir * P.S * 1.1; c.classList.remove("fly"); c.classList.add("left"); c.style.left = x - 14 + "px"; c.style.top = P.y - (kind === "poop" ? 17 : 27) + "px"; P.lane.append(c); P.left.push(c); if (P.left.length > 7) P.left.shift().remove();
    c.animate([{ scale: 0, translate: "0 -14px" }, { scale: 1.2, offset: .6 }, { scale: 1 }], 350);
    c.addEventListener("click", () => { const r = c.getBoundingClientRect(); P.left = P.left.filter(q => q !== c); if (kind === "poop") { burst(r.left + 12, r.top + 12, "crumb", 5); say(r.left + 12, r.top, pick(["oops.", "wasn't me", "all clean!", "that's a raisin"])); } else { say(r.left + 12, r.top, kind === "sock" ? pick(["hey! my sock!", "I only took one.", "you have another one!", "it was lonely"]) : pick(["hey! mine!", "my stash!", "put that back!"])); if (kind === "sock") unsock(); } c.remove(); });
  };
  // ----- the great toilet paper robbery: from the bed, through the rooms, up to wherever he is building his nest -----
  let heist = null, robAt = Infinity; const tp = document.querySelector(".tp");
  const restage = (el, scene, set, then) => { const s = life(el); s.busy = 1; cloth(s, 1, 380, () => { s.fed = 0; Object.assign(s, set); put(el, scene); setTimeout(() => cloth(s, 0, 340, then), calm.matches ? 0 : 120); }); };
  function rob(asked) {
    if (!P || heist || swarm || game || P.smell || !root.classList.contains("open")) return false;
    const rows = []; rooms.forEach(el => { const r = el.getBoundingClientRect(), q = rows.find(q => Math.abs(q[0].r.top - r.top) < 8); q ? q.push({ el, r }) : rows.push([{ el, r }]); });
    const seen = rows.map((q, i) => i).filter(i => rows[i][0].r.bottom > rows[i][0].r.width * .72 + 30 && rows[i][0].r.bottom < innerHeight + 10); if (seen.length < 2 && !asked) return false;
    const mid = rows.findIndex(q => q[0].r.bottom > innerHeight / 2), low = seen.length > 1 ? seen.at(-1) : Math.max(1, mid < 0 ? rows.length - 1 : mid), high = seen.length > 1 ? Math.max(seen[0], low - 2) : low - 1, side = Math.random() < .5 ? 0 : 1, A = rows[low].at(side ? -1 : 0).el, D = pick(rows[high]).el;
    if (rooms.some(el => life(el).busy)) return false;
    for (const el of [A, D]) floors().find(f => f.includes(el))?.forEach(o => { if (o === el) life(o).out = false; else if (!life(o).out) vacate(o); });
    const nests = ["shelfnest", "hangnest"], free = nests.filter(n => !rooms.some(r => r !== D && r.dataset.scene === n)), scene = pick(free.length ? free : nests), where = scene === "shelfnest" ? "on top of the bookshelf" : "in his hanging bed above the curtains", done = () => { if (asked) tell("Amiu stole the toilet paper and built a nest " + where + "."); };
    if (calm.matches) { restage(D, scene, {}, () => { life(D).busy = 0; done(); }); return true; }
    const H = heist = { A, D, scene, done, stage: 2, i: -1, fixed: [], then: null }; P.el.style.visibility = "hidden"; const ready = () => { if (heist !== H) return; if (--H.stage) return; H.then ? endRob() : plan(H, rows, low, high, side); };
    if (tp) { tp.style.visibility = "hidden"; if (asked) { const t = tp.getBoundingClientRect(), [x, y] = centre(A), c = sprite("roll", 46); c.animate([{ transform: `translate(${t.left}px,${t.top}px)` }, { transform: `translate(${(t.left + x) / 2}px,${Math.min(t.top, y) - 70}px) rotate(200deg)` }, { transform: `translate(${x - 23}px,${y}px) rotate(360deg) scale(.7)` }], { duration: 640, easing: "ease-in-out" }).onfinish = () => c.remove(); } }
    restage(A, "bed", {}, ready); restage(D, scene, { gone: true, nest: 0 }, ready); return true;
  }
  function plan(H, rows, low, high, side) {
    const box = el => { const r = el.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, w: r.width, b: r.bottom + scrollY }; }, a = box(H.A), d = box(H.D), f = a.w * .045, floor = i => { const r = rows[i][0].el.getBoundingClientRect(); return r.bottom + scrollY - Math.max(12, f) + 4; }, L = box(rows[0][0].el).l + P.S * 1.6, last = box(rows[0].at(-1).el), R = last.l + last.w - P.S * 1.6;
    let x = a.l + a.w * .5, y = floor(low), to = side ? L : R; const S = H.segs = [], v = (R - L) / 2300, go = X => { S.push({ a: [x, y], b: [X, y], T: Math.max(120, Math.abs(X - x) / v) }); x = X; }, leap = (X, Y, T) => { S.push({ a: [x, y], b: [X, Y], T, up: 1 }); x = X; y = Y; };
    for (let i = low; i > high; i--) { go(to); leap(to + (to === L ? 1 : -1) * P.S * .9, floor(i - 1), 520); to = to === L ? R : L; }
    const k = d.w / 500, top = q => d.b - Math.max(12, d.w * .045) - (360 - q) * k, X = d.l + (H.scene === "shelfnest" ? 250 : 330) * k; const near = X + (x < X ? -1 : 1) * d.w * .2; go(near); leap(X, top(H.scene === "shelfnest" ? 176 : 312), 620);
    H.roll = sprite("roll", P.S * 1.5); H.roll.className = "left"; H.roll.style.left = (H.x0 = a.l + a.w * .5 + (side ? 1 : -1) * P.S * 1.2) - P.S * .75 + "px"; H.roll.style.top = floor(low) - P.S * 1.35 + "px"; H.fixed = [[H.x0, floor(low) - 2]];
    const NS = "http://www.w3.org/2000/svg"; H.svg = document.createElementNS(NS, "svg"); H.svg.setAttribute("class", "paper"); H.svg.setAttribute("aria-hidden", "true"); const W = P.S * .46; H.lines = [[W + 4.5, RED, ""], [W, CREAM, ""], [W, "#dfaea1", `1.6 ${W * 1.7}`]].map(([w, c, dash]) => { const q = document.createElementNS(NS, "path"); q.setAttribute("fill", "none"); q.setAttribute("stroke", c); q.setAttribute("stroke-width", w); q.setAttribute("stroke-linejoin", "round"); if (dash) q.setAttribute("stroke-dasharray", dash); H.svg.append(q); return q; });
    P.lane.prepend(H.svg); P.lane.append(H.roll); life(H.A).gone = true; H.i = 0; H.t0 = performance.now() + 350; [P.x, P.y] = S[0].a; const r = H.A.getBoundingClientRect(); say(r.left + r.width / 2, r.bottom - r.width * .3, pick(["ooh, toilet paper!", "mine now!", "nobody's looking..."]));
  }
  function endRob() {
    const H = heist, then = H.then; heist = null; H.svg?.remove(); H.roll?.remove(); if (tp) tp.style.visibility = ""; P.on = null; P.mode = "sit"; P.next = performance.now() + 1500; P.el.style.visibility = "hidden"; robAt = performance.now() + 90000;
    for (const el of [H.A, H.D]) { const s = life(el); s.busy = 0; s.gone = false; s.nest = undefined; } if (then) then(); else { const used = rooms.map(r => r.dataset.scene); restage(H.A, pick(deck.filter(d => !used.includes(d))), {}, () => life(H.A).busy = 0); }
  }
  const lay = (H, q) => { const s = q.length < 2 ? "" : "M" + q.map(a => a[0].toFixed(1) + " " + a[1].toFixed(1)).join("L"); H.lines.forEach(l => l.setAttribute("d", s)); };
  function carry(now) {
    const H = heist; if (!root.classList.contains("open") || !H.A.isConnected) { H.then = () => {}; return endRob(); } if (H.stage) return; if (H.then) return endRob();
    if (H.pull) {   // he is up there: the paper gets reeled in, and the nest grows
      const u = Math.min(1, (now - H.pull) / 2600), s = life(H.D), n = H.fixed.length; s.nest = .06 + .94 * u; if (u < 1) lay(H, H.fixed.slice(Math.floor(u * n))); if (u > .12) H.roll.style.opacity = 0; if (u < 1) { if (now - (H.tug || 0) > 520) { H.tug = now; s.hop = now; } return; }
      const [x, y, r] = centre(H.D); burst(x, y - r.width * .2, "heart", 9); say(x, y - r.width * .34, pick(["so cosy!", "best nest ever", "what toilet paper?"])); s.awake = now + 6000; H.done(); return endRob();
    }
    const g = H.segs[H.i], u = Math.max(0, Math.min(1, (now - H.t0) / g.T)), [ax, ay] = g.a, [bx, by] = g.b, dir = bx >= ax ? 1 : -1, bump = (x, y) => [x, y + 1 + Math.sin(x * .09) * 1.6];
    P.x = ax + (bx - ax) * u; P.y = ay + (by - ay) * u - (g.up ? Math.sin(u * Math.PI) * 34 : 0); const mouth = [P.x + dir * P.S * (g.up ? .5 : 1.1), P.y - P.S * .55];
    const step = 14, along = to => { const q = []; for (let x = ax; (to - x) * dir > 0; x += dir * step) q.push(bump(x, ay)); return q; };
    const tailEnd = g.up ? [1, 2, 3, 4, 5, 6, 7].map(i => { const t = i / 8; return [ax + (mouth[0] - ax) * t - dir * Math.sin(t * Math.PI) * 9, ay + (mouth[1] - ay) * t]; }) : along(P.x - dir * P.S * 1.6);
    lay(H, [...H.fixed, ...tailEnd, ...(g.up ? [mouth] : [[P.x - dir * P.S * .6, P.y - P.S * .06], mouth])]);
    P.el.style.visibility = u > 0 || H.i ? "" : "hidden"; P.el.style.transform = `translate(${(P.x - P.w / 2).toFixed(1)}px,${(P.y - P.h + 8).toFixed(1)}px)`;
    const ctx = P.el.getContext("2d"), d = P.d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, P.w, P.h); const p = pen(ctx, { w: 2, amp: .7, boil: Math.floor(now / 260) % 3 * 101 }), him = Squirrel(p, { sway: Math.sin(now / 120) }), k = P.S, m = ([a, b]) => [P.w / 2 + a * k * dir, P.h - 8 + b * k];
    g.up ? him.run(him.at(m, 0, -.3, 1, -.9), 20, .02) : him.run(m, 20, Math.abs(P.x - ax) / (k * 1.7));
    if (u < 1) return;
    H.fixed.push(...(g.up ? tailEnd : along(bx))); H.i++; H.t0 = now + (g.up ? 90 : 150); if (g.up && H.i < H.segs.length && Math.random() < .5) { const r = P.el.getBoundingClientRect(); say(r.left + r.width / 2, r.top + 14, pick(["hup!", "nearly there", "heave!"])); }
    if (H.i === H.segs.length) { H.pull = now; P.el.style.visibility = "hidden"; const s = life(H.D); s.gone = false; s.hop = now; s.nest = .06; s.awake = now + 9000; }
  }
  if (tp) tp.addEventListener("click", () => rob(true));
  on(window, "resize", () => { if (heist && !heist.stage) { heist.then = () => {}; endRob(); } });
  // ----- sugar -----
  function rush() { if (!P || calm.matches) return; P.rush = performance.now() + 8000; P.next = P.nap = 0; P.leap = true; setTimeout(() => { if (P.rush && !P.el.style.visibility) { const r = P.el.getBoundingClientRect(); say(r.left + r.width / 2, r.top + 14, "ZOOOOM!", true); } }, 1300); }
  // ----- the crickets get out: tap them, before or after he does -----
  let swarm = null; const crate = document.querySelector(".crate");
  function escape() {
    if (!P || swarm || heist || game || P.smell) return; const r = crate.getBoundingClientRect(), n = innerWidth < 760 ? 9 : 14, now = performance.now(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 3;
    crate.disabled = true; crate.style.opacity = .35; swarm = { n, you: 0, him: 0, end: 0, wait: now + (calm.matches ? 900 : 2200), all: [] }; P.mode = "sit"; P.on = null; P.x = x0 + scrollX; P.y = -90 + scrollY; P.el.style.visibility = "hidden";
    for (let i = 0; i < n; i++) { const c = sprite("cricket", 46, i * 20), q = { c, x: x0, y: y0, a: [x0, y0], b: spot(i / n), t0: now + i * 60, T: 520 + Math.random() * 300, dir: 1 }; q.dir = q.b[0] > x0 ? 1 : -1; c.className = "cricket"; c.addEventListener("pointerdown", () => { if (!swarm || q.gone) return; swarm.you++; catch_(q, pick(["gotcha!", "back in the box!", "caught one!"])); }); swarm.all.push(q); }
    say(x0, y0, "oh no."); tell(n + " crickets got out. Tap them to catch them, or let Amiu eat them."); root.classList.add("crickets");
  }
  const spot = u => [30 + (innerWidth - 60) * (u === undefined ? Math.random() : (u + Math.random() * .1)), 70 + Math.random() * (innerHeight - 190)];
  const catch_ = (q, text) => { q.gone = true; burst(q.x, q.y, "crumb", 4); q.c.remove(); if (text) say(q.x, q.y - 6, text); };
  function endSwarm() { if (!swarm) return; swarm.all.forEach(q => q.c.remove()); swarm = null; crate.disabled = false; crate.style.opacity = ""; root.classList.remove("crickets"); P.on = null; P.mode = "sit"; P.next = performance.now() + 1500; P.el.style.visibility = "hidden"; }
  function hunt(now) {
    const W = swarm; if (!root.classList.contains("open")) return endSwarm(); const left = W.all.filter(q => !q.gone);
    for (const q of left) { const u = calm.matches ? 1 : Math.max(0, Math.min(1, (now - q.t0) / q.T)); q.x = q.a[0] + (q.b[0] - q.a[0]) * u; q.y = q.a[1] + (q.b[1] - q.a[1]) * u - Math.sin(u * Math.PI) * 74; q.c.style.transform = `translate(${(q.x - 23).toFixed(1)}px,${(q.y - 23).toFixed(1)}px) scaleX(${q.dir}) rotate(${u > 0 && u < 1 ? (u - .5) * 40 : 0}deg)`;
      if (u === 1 && !calm.matches) { q.a = q.b; const [fx, fy] = [(Math.random() - .5) * 260, (Math.random() - .5) * 170]; q.b = [Math.max(24, Math.min(innerWidth - 24, q.x + fx)), Math.max(60, Math.min(innerHeight - 110, q.b[1] + fy))]; q.dir = q.b[0] > q.a[0] ? 1 : -1; q.t0 = now + 250 + Math.random() * 1500; q.T = 330 + Math.random() * 260; if (Math.random() < .05) say(q.x, q.y, pick(["cri cri", "chirp!"]), true); } }
    if (!left.length) { if (!W.end) { W.end = now + 1500; const r = P.el.getBoundingClientRect(), shown = !P.el.style.visibility; say(shown ? r.left + r.width / 2 : innerWidth / 2, shown ? r.top + 14 : innerHeight / 2, W.him ? "burp." : "hey, those were mine!"); tell(`All ${W.n} crickets are gone. You caught ${W.you}, and Amiu ate ${W.him}.`); } if (now > W.end) return endSwarm(); }
    // he pounces on the nearest one
    if (!W.prey && left.length && now > W.wait) { W.prey = left.reduce((a, q) => Math.hypot(q.x - P.x + scrollX, q.y - P.y + scrollY) < Math.hypot(a.x - P.x + scrollX, a.y - P.y + scrollY) ? q : a); W.t0 = now; W.from = [P.x, P.y]; W.T = calm.matches ? 1 : 300 + Math.min(420, Math.hypot(W.prey.x + scrollX - P.x, W.prey.y + scrollY - P.y) * .6); P.dir = W.prey.x + scrollX >= P.x ? 1 : -1; }
    let air = false; if (W.prey) { const u = Math.min(1, (now - W.t0) / W.T), X = W.prey.x + scrollX - P.dir * P.S * .6, Y = W.prey.y + scrollY + P.S * .8; air = u < 1; P.x = W.from[0] + (X - W.from[0]) * u; P.y = W.from[1] + (Y - W.from[1]) * u - Math.sin(u * Math.PI) * 60; if (u === 1) { if (!W.prey.gone) { W.him++; catch_(W.prey, Math.random() < .45 ? pick(["crunch!", "crispy!", "nom!", "next!"]) : ""); } W.prey = null; W.ate = now; W.wait = now + (calm.matches ? 500 : 750 + Math.random() * 900); } }
    if (!W.t0) return; P.el.style.visibility = ""; P.el.style.transform = `translate(${(P.x - P.w / 2).toFixed(1)}px,${(P.y - P.h + 8).toFixed(1)}px)`;
    const ctx = P.el.getContext("2d"), d = P.d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, P.w, P.h); const p = pen(ctx, { w: 2, amp: .7, boil: calm.matches ? 0 : Math.floor(now / 260) % 3 * 101 }), him = Squirrel(p, { puff: now - (W.ate || 0) < 700 ? .5 + .4 * Math.sin(now / 60) : .15, sway: calm.matches ? 0 : Math.sin(now / 110) }), k = P.S, m = ([a, b]) => [P.w / 2 + a * k * P.dir, P.h - 8 + b * k]; air ? him.run(him.at(m, 0, -.4, 1, -.15), 20, .02) : him.facing(him.at(m, -.3, 0, 1.15), 20);
  }
  if (crate) crate.addEventListener("click", escape);
  // ----- he startles easily: a sudden swish close to him, or the whole house rushing past, and he is gone -----
  let scared = 0, offering = false;   // nobody runs away from a hand with food in it
  function danger(x, y) {
    const now = performance.now(); if (calm.matches || offering || game || heist || swarm || P?.smell || now < scared || !here()) return;
    const r = P && P.on && !P.flee && !P.el.style.visibility && !night() && now - Math.max(pt.t, P.seen || 0) < 25000 && P.el.getBoundingClientRect();
    if (r && r.bottom > 0 && r.top < innerHeight && (x === undefined || Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) < 170)) { scared = now + 7000; return bolt(x); }
    if (x === undefined) return;
    const el = rooms.find(el => { const [a, b, q] = centre(el); return life(el).see && !life(el).out && Math.hypot(a - x, b - y) < q.width * .3; }); if (!el) return; const s = life(el); if (s.busy || s.cover || sleeping(el, now) || now < s.awake) return;
    scared = now + 7000; s.busy = 1; s.hop = now; fx("run"); const [a, b, q] = centre(el); say(a, b - q.width * .26, pick(["!!!", "eek!", "danger!"]));
    setTimeout(() => { if (!game) cloth(s, 1, 130, () => setTimeout(() => { if (!game) cloth(s, 0, 900, () => { s.busy = 0; const [a, b, q] = centre(el); if (s.see) say(a, b - q.width * .26, pick(["...is it gone?", "phew.", "I wasn't scared."])); }); }, 1900)); }, 260);
  }
  // smaller frights, many times a day: a tap close by, a quick hand, or nothing at all. He freezes, listens, and then either forgets it or is suddenly somewhere else
  let jumpy = performance.now() + 5000; const HUH = ["!", "?!", "what was that?", "did you hear that?", "hm?!", "who's there?"];
  function flinch(x, y, tap) {
    const now = performance.now(), why = x !== undefined; if (calm.matches || offering || game || heist || swarm || P?.smell || P?.flee || now < jumpy || !here()) return;
    const near = why ? (a, b, q) => { const d = Math.hypot(a - x, b - y); return d < q + (tap ? 170 : 40) && !(tap && d < q); } : () => true, small = P && P.on && P.mode === "sit" && !P.el.style.visibility && !night() && now - Math.max(pt.t, P.seen || 0) < 25000 && P.el.getBoundingClientRect();
    if (small && small.bottom > 0 && small.top < innerHeight && near(small.left + small.width / 2, small.top + small.height / 2, small.width * .4) && (why || Math.random() < .4)) {
      jumpy = now + 3500; P.fright = now + 700 + Math.random() * 700; P.hop = now; P.next = P.fright + 150; P.leap = true; if (Math.random() < .5) say(small.left + small.width / 2, small.top + 14, pick(HUH)); return;
    }
    const el = pick(rooms.filter(el => { const s = life(el), [a, b, q] = centre(el); return s.see && b > 40 && b < innerHeight - 20 && !s.out && !s.busy && !s.gone && s.cover < .05 && !sleeping(el, now) && now > s.awake && now > s.pet && now > s.chew && near(a, b, q.width * .3); })); if (!el) return;
    const s = life(el), [a, b, q] = centre(el), ms = 700 + Math.random() * 900; jumpy = now + 3500; s.fright = now + ms; s.hop = now; if (Math.random() < .5) say(a, b - q.width * .26, pick(HUH)); if (why && Math.random() < .5) fx("squeak");
    if (!eats(el, now) && Math.random() < (why && !tap ? .12 : .4)) setTimeout(() => { const f = floors().find(f => f.includes(el)), to = f && pick(f.filter(e => life(e).out)); if (to && !game && !s.out && !s.busy && performance.now() > s.chew && performance.now() > s.awake) visit(to, el); }, ms);
  }
  let spook = performance.now() + 8000;
  function bolt(x = pt.x) {
    const r = P.el.getBoundingClientRect(), c = r.left + r.width / 2, right = c >= x, now = performance.now(), to = scrollX + (right ? innerWidth + P.w : -P.w); say(c, r.top + 14, pick(["!!!", "EEK!", "danger!"]));
    fx("run"); P.flee = { t0: now + 160, a: [P.x, P.y], b: to, T: Math.abs(to - P.x) / 1.15 }; P.dir = right ? 1 : -1; P.mode = "sit"; P.nap = 0;
  }
  function dash(now) {
    const F = P.flee, u = Math.max(0, Math.min(1, (now - F.t0) / F.T)); if (u === 1) { P.el.style.visibility = "hidden"; if (now > F.t0 + F.T + 4200) { P.flee = null; P.on = null; P.next = 0; P.back = true; } return; }
    P.x = F.a[0] + (F.b - F.a[0]) * u; P.y = F.a[1] - (u ? 0 : Math.sin(Math.max(0, 1 - (F.t0 - now) / 160) * Math.PI) * 26); P.el.style.transform = `translate(${(P.x - P.w / 2).toFixed(1)}px,${(P.y - P.h + 8).toFixed(1)}px)`;
    const ctx = P.el.getContext("2d"), d = P.d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, P.w, P.h); const p = pen(ctx, { w: 2, amp: .7, boil: Math.floor(now / 260) % 3 * 101 }), k = P.S; const m = ([a, b]) => [P.w / 2 + a * k * P.dir, P.h - 8 + b * k]; Squirrel(p, {}).run(m, 20, Math.abs(P.x - F.a[0]) / (k * 2.4)); if (P.loot) loot(p, m);
  }
  // ----- he smells food from the top of the curtains, and nothing in the house is faster -----
  const spotOf = el => { const r = el.getBoundingClientRect(), [x, y] = PERCH[el.dataset.scene], k = r.width / 500; return [r.left + x * k, r.bottom - Math.max(12, r.width * .045) - (360 - y) * k]; };
  // While somebody holds the food he runs after it, wherever the hand goes, and jumps up at it when he is close. Let go and it is his; hold still too long and he takes it
  const lead = (x, y) => { const C = P.smell; if (Math.hypot(x - C.at[0], y - C.at[1]) > 3) C.moved = performance.now(); C.at = [x, y]; };
  function smell(c, food, x, y, got, hold) {
    if (!P || calm.matches || game || heist || swarm || P.smell || (P.flee && !hold)) return false; const now = performance.now();
    const near = food !== "sock" && rooms.filter(el => PERCH[el.dataset.scene] && !life(el).out && !life(el).busy && !life(el).cover).map(el => [el, ...spotOf(el)]).filter(([, , b]) => b > 40 && b < innerHeight - 20).sort((a, b) => Math.hypot(a[1] - x, a[2] - y) - Math.hypot(b[1] - x, b[2] - y))[0], r = !near && (P.on || P.flee) && !P.el.style.visibility && P.el.getBoundingClientRect(), seen = r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; if (!near && !seen && !hold && food !== "sock") return false;
    if (!near && !seen) { P.x = scrollX + (x < innerWidth / 2 ? -P.w : innerWidth + P.w); P.y = scrollY + y + 60; } P.flee = null;
    const el = near?.[0]; if (el) { const s = life(el); s.busy = 1; s.hop = now; s.awake = now + 6000; P.el.style.visibility = "hidden"; }
    const nose = near ? [near[1], near[2] - 40] : seen && [r.left + r.width / 2, r.top + 14]; if (nose) say(...nose, food === "sock" ? pick(["ooh, socks!", "is that... a sock?", "SOCK!"]) : pick(["*sniff sniff*", "I smell " + ({ nut: "a chestnut", potato: "sweet potato", bottle: "SUGAR", cake: "cake", rice: "rice" }[food] || food) + "!", "FOOD?!"]));
    P.smell = { c, food, got, el, hold, at: [x, y], stage: "sniff", t0: now, moved: now, v: 0, vx: 0, vy: 0, said: now, home: P.home }; return true;
  }
  // somebody who has been here before comes back: he runs out to find you
  function greet() { if (!P || calm.matches || game || heist || swarm || P.flee || P.smell || document.hidden) return; const left = Math.random() < .5; P.el.style.visibility = "hidden"; P.x = scrollX + (left ? -P.w : innerWidth + P.w); P.y = scrollY + innerHeight - 110; P.smell = { greet: true, at: [innerWidth / 2, innerHeight - 110], stage: "go", t0: performance.now(), v: 0, home: P.home }; fx("run"); }
  function chase(now, dt) {
    const C = P.smell, s = C.el && life(C.el), finish = () => { P.smell = null; P.full = now + 9000; P.on = null; P.mode = "sit"; if (s) { s.gone = false; s.busy = 0; s.hop = now; P.el.style.visibility = "hidden"; P.next = now + 1500; } else { P.here = true; P.next = 0; } };
    if (game || swarm || heist || C.home !== root.classList.contains("open") || (C.el && !C.el.isConnected)) { C.c?.remove(); if (C.c) C.got?.(); finish(); return; }
    if (C.stage === "sniff") { if (now - C.t0 < 420) return; if (C.el) { const [x, y] = spotOf(C.el); P.x = x + scrollX; P.y = y + scrollY; s.gone = true; } C.stage = "go"; fx("run"); }
    if (C.lost) { say(P.x - scrollX, P.y - scrollY - P.S * 2.6, pick(["hey!", "that was mine!", "no fair!"])); if (!C.el) return finish(); C.lost = false; C.stage = "back"; C.v = 0; C.food = null; }
    if (C.hold && C.stage === "go") return follow(C, now, dt);
    if (C.bit && C.stage === "go") { const q = C.bit.el.getBoundingClientRect(); C.at = [q.left + q.width / 2, q.top + q.height / 2]; }
    let pose = "run"; if (C.stage === "eat") { pose = "sit"; if (now - C.t0 > (C.greet ? 2600 : 1150)) { if (!C.el) return finish(); C.stage = "back"; C.v = 0; } }
    if (C.stage !== "eat") {
      const [tx, ty] = C.stage === "back" ? spotOf(C.el) : [C.at[0], C.at[1] + P.S * .8], dx = tx + scrollX - P.x, dy = ty + scrollY - P.y, l = Math.hypot(dx, dy), top = C.stage === "back" ? 1 : C.trot ? .6 : 1.7; C.v = Math.min(top, C.v + dt * .006); const go = Math.min(l, C.v * dt); if (Math.abs(dx) > 6) P.dir = dx > 0 ? 1 : -1; if (l > .5) { P.x += dx / l * go; P.y += dy / l * go; } C.run = (C.run || 0) + go; C.slope = l > 20 ? Math.max(-1.1, Math.min(1.1, Math.atan2(dy, Math.abs(dx)))) : 0;
      if (l < P.S * .5) {
        if (C.stage === "back") { const el = C.el, food = C.food; finish(); P.el.style.visibility = "hidden"; if (food) feed(el, food); return; }
        if (C.food === "sock") { const right = P.dir > 0, to = scrollX + (right ? innerWidth + P.w : -P.w); C.got(); finish(); P.here = false; P.loot = P.back = true; P.hops = 0; P.flee = { t0: now + 160, a: [P.x, P.y], b: to, T: Math.abs(to - P.x) / .62 }; say(P.x - scrollX, P.y - scrollY - P.S * 2.6, pick(["mine now!", "just one!", "nobody saw that"])); fx("run"); return; }
        C.stage = "eat"; C.t0 = now; const x = P.x - scrollX, y = P.y - scrollY; if (C.greet) { burst(x, y - 30, "heart", 9); fx("squeak"); say(x, y - P.S * 2.6, pick(["you're home!", "you're back!", "there you are!"])); } else { C.c?.remove(); C.c = null; C.got?.(); burst(x, y - P.S, "crumb", 10); fx("munch"); say(x, y - P.S * 2.6, pick(["got it!", "MINE!", "too fast for you!", ...YUM[C.food]])); }
      }
    }
    const hop = pose === "run" ? Math.abs(Math.sin(C.run / 62)) * 13 : C.greet ? Math.abs(Math.sin((now - C.t0) / 170)) * 16 * Math.max(0, 1 - (now - C.t0) / 1500) : 0;
    P.el.style.visibility = ""; P.el.style.transform = `translate(${(P.x - P.w / 2).toFixed(1)}px,${(P.y - P.h + 8 - hop).toFixed(1)}px)`;
    const ctx = P.el.getContext("2d"), d = P.d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, P.w, P.h); const p = pen(ctx, { w: 2, amp: .7, boil: Math.floor(now / 260) % 3 * 101 }), him = Squirrel(p, { puff: pose === "sit" && !C.greet ? .6 + .35 * Math.sin(now / 60) : C.stage === "back" ? .8 : 0, sway: Math.sin(now / 110), ...nerves(now, 0) }), k = P.S, m = ([a, b]) => [P.w / 2 + a * k * P.dir, P.h - 8 + b * k];
    pose === "run" ? him.run(him.at(m, 0, -.35, 1, C.slope * .7), 20, C.run / (k * 2.4)) : him.facing(him.at(m, -.3, 0, 1.15), 20, { tongue: C.greet ? .6 : 0 });
  }
  const GIMME = ["gimme!", "mine mine mine", "so close!", "wait for me!", "hey! come back!", "almost...!", "lower! lower!", "pleeease", "my legs are short!"], HUNTING = ["*sniff sniff*", "hm? where did it go?", "it was right here", "I can smell it", "wait... catching my breath", "over there!"];
  function follow(C, now, dt) {
    const k = P.S, [fx, fy] = [C.at[0] + scrollX, C.at[1] + scrollY], side = P.x <= fx ? 1 : -1, tx = fx - side * k * .5, ty = fy + k * 2.5, dx = tx - P.x, dy = ty - P.y, l = Math.hypot(dx, dy) || 1;
    // aMiu: he was never as fast as a hand that hides things from him. So he trots, stops to sniff out where it went, and trots on
    const far = l > k * 4; C.trot ||= now + 1300; if (far && !C.rest && now > C.trot) { C.rest = now + 550 + Math.random() * 450; if (now - C.said > 900) { C.said = now; say(P.x - scrollX, P.y - scrollY - k * 2.2, pick(HUNTING)); } } if (C.rest && (now > C.rest || !far)) { C.rest = 0; C.trot = now + 1100 + Math.random() * 1100; }
    const want = C.rest ? 0 : Math.min(.13 + innerWidth * .0001, l * .004), e = 1 - Math.exp(-dt / (C.rest ? 90 : 190)); C.vx += (dx / l * want - C.vx) * e; C.vy += (dy / l * want - C.vy) * e; P.x += C.vx * dt; P.y += C.vy * dt;
    const v = Math.hypot(C.vx, C.vy), close = l < k * 1.3 && v < .14, sit = close || (C.rest && v < .06); if (sit ? Math.abs(fx - P.x) > k * .35 : Math.abs(C.vx) > .03) P.dir = (sit ? fx - P.x : C.vx) > 0 ? 1 : -1; C.run = (C.run || 0) + v * dt;
    // close by: a wiggle of the behind, then a jump that is not quite high enough
    if (!close) C.leap = now; const u = ((now - C.leap) % 1150) / 1150, up = close && u > .42 && u < .9 ? Math.sin((u - .42) / .48 * Math.PI) : 0, wiggle = close && u < .42 ? Math.sin(u * 46) * .09 : C.rest ? Math.sin(now / 110) * .03 : 0, hop = close ? up * k * 1.1 : sit ? 0 : Math.abs(Math.sin(C.run / 30)) * k * .42;
    if (now - C.said > 2300) { C.said = now + Math.random() * 1200; say(P.x - scrollX, Math.min(C.at[1] - 44, P.y - scrollY - k * 2.2 - hop), pick(GIMME)); }
    if (close && now - Math.max(C.moved, C.leap) > 4200) { C.hold = false; C.v = .2; }   // held still too long: his
    P.el.style.visibility = ""; P.el.style.transform = `translate(${(P.x - P.w / 2).toFixed(1)}px,${(P.y - P.h + 8 - hop).toFixed(1)}px)`;
    const ctx = P.el.getContext("2d"), d = P.d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, P.w, P.h); const p = pen(ctx, { w: 2, amp: .7, boil: Math.floor(now / 260) % 3 * 101 }), him = Squirrel(p, { look: [.2, -1], sway: Math.sin(now / 90), ...nerves(now, 0) }), m = ([a, b]) => [P.w / 2 + a * k * P.dir, P.h - 8 + b * k], slope = Math.max(-1.1, Math.min(1.1, Math.atan2(C.vy, Math.abs(C.vx) + .02)));
    sit ? him.facing(him.at(m, -.3, 0, 1.15 + up * .06, wiggle), 20, { tongue: close && !up ? .7 : 0 }) : him.run(him.at(m, 0, -.35, 1, slope * .7), 20, C.run / (k * 2.4));
  }
  const seenAt = { get: () => { try { return +localStorage.getItem("amiu-seen") || 0; } catch { return 0; } }, set: () => { try { localStorage.setItem("amiu-seen", Date.now()); } catch {} } }, AWAY = 30 * 60000;   // half an hour away counts as coming home
  const back = () => { const t = seenAt.get(), away = t && Date.now() - t > AWAY; if (away && !P) return; seenAt.set(); if (away) setTimeout(greet, 1500); };
  back(); on(document, "visibilitychange", () => document.hidden ? seenAt.set() : back());

  function parkour(now, dt) {
    if (P.flee && (swarm || heist || game || P.home !== root.classList.contains("open"))) { P.flee = null; P.on = null; }
    if (P.smell) return chase(now, dt);
    if (P.flee) return dash(now);
    if (swarm) return hunt(now);
    if (heist) return carry(now);
    const wild = now < (P.rush || 0);
    if (now > robAt && !night() && !game) robAt = rob(false) ? Infinity : now + 3000;
    const shown = P.on?.offsetParent, r = shown && P.on.getBoundingClientRect(), away = !shown || r.top < -20 || r.top > innerHeight + 20;
    P.el.style.visibility = game ? "hidden" : ""; if (game) { P.mode = "sit"; P.on = null; P.next = now + 700; return; }
    if (P.home !== root.classList.contains("open")) { P.home = root.classList.contains("open"); robAt = P.home && !calm.matches ? now + 14000 : Infinity; P.left.forEach(c => c.remove()); P.left = []; P.on = null; P.next = now + (P.home ? 1500 : 900); P.mode = "sit"; P.el.style.visibility = "hidden"; return; }
    if (!P.on && now < P.next) { P.el.style.visibility = "hidden"; return; }
    const idle = !wild && (now - Math.max(pt.t, P.seen || 0) > 25000 || night()), still = now - pt.t;
    if (still > 1800 && still < 9000 && pt.t > 0 && P.sniffed !== pt.t && now - (P.came || 0) > 14000 && P.mode === "sit" && P.on && !wild && !night()) { P.sniffed = pt.t; P.came = now; P.sniff = P.leap = true; P.next = 0; }   // what is that, there, where you stopped?
    if (P.mode === "sit" && (now > P.next || (away && now > P.next - 3000)) && !(idle && P.on && !away)) {
      const all = ledges(), wide = !away && !P.leap && r.width > P.S * 7 && Math.random() < .5; P.next = now + (wild ? 260 : 2600 + Math.random() * 3600);
      if (wide && !calm.matches) { P.mode = "run"; P.to = P.u < .5 ? .6 + Math.random() * .28 : .12 + Math.random() * .28; P.dir = P.to > P.u ? 1 : -1; }
      else if (all.length) {
        P.leap = false; const far = all.filter(e => e !== P.on), e = P.sniff ? all.map(e => { const r = e.getBoundingClientRect(); return [Math.hypot(Math.max(r.left - pt.x, 0, pt.x - r.right), r.top - pt.y), e]; }).sort((a, b) => a[0] - b[0])[0][1] : pick(far.length ? far : all), W = e.getBoundingClientRect().width, u = P.sniff && W > P.S * 6 ? Math.max(.12, Math.min(.88, (pt.x - e.getBoundingClientRect().left) / W)) : W > P.S * 6 ? .15 + Math.random() * .7 : .5; let a = P.on && !away ? [P.x, P.y] : null; const b = on_(e, u); if (!a && P.here) a = [P.x, P.y]; P.here = false; if (!a) a = [b[0] < innerWidth / 2 ? -P.w : innerWidth + P.w, b[1] - 60];
        P.on = e; P.u = u; if (calm.matches) { [P.x, P.y] = b; } else { if (!P.loot && !wild && !P.back && !P.sniff && P.mode === "sit" && Math.random() < .12) { P.loot = true; P.hops = 0; } P.mode = "jump"; P.a = a; P.t0 = now; P.T = 480 + Math.min(600, Math.hypot(b[0] - a[0], b[1] - a[1]) * .75); if (wild) P.T *= .55; P.up = 50 + Math.abs(b[0] - a[0]) * .16 + Math.max(0, a[1] - b[1]) * .12; P.dir = b[0] >= a[0] ? 1 : -1; }
      }
    }
    if (!P.on) { P.el.style.visibility = "hidden"; return; }
    let tilt = 0, air = 0;
    if (P.mode === "jump") { const u = Math.min(1, (now - P.t0) / P.T), b = on_(P.on, P.u), arc = v => P.a[1] + (b[1] - P.a[1]) * v - Math.sin(v * Math.PI) * P.up; P.x = P.a[0] + (b[0] - P.a[0]) * u; P.y = arc(u); air = 1; tilt = Math.max(-.8, Math.min(.8, Math.atan2(arc(u + .03) - arc(u - .03), Math.max(20, Math.abs(b[0] - P.a[0]) * .06)))); if (u === 1) { P.mode = "sit"; P.hop = now; if (P.back) { P.back = P.sniff = false; const r = P.el.getBoundingClientRect(); say(r.left + r.width / 2, r.top + 14, P.loot ? pick(["what sock?", "I found this.", "it followed me"]) : pick(["...safe?", "is it gone?", "phew."])); } if (P.sniff) { P.sniff = false; const r = P.el.getBoundingClientRect(); say(r.left + r.width / 2, r.top + 14, pick(["what's that?", "ooh?", "*sniff sniff*", "whatcha doing?"])); } if (P.loot && ++P.hops > 2) { P.loot = false; leave("sock"); } if (P.on.matches(".hang")) { const h = hangs.find(h => h.el === P.on); if (h) h.v += P.dir * 3; } else if (P.on.matches(".word")) P.on.animate([{ translate: "0 0" }, { translate: "0 7px" }, { translate: "0 0" }], 260); else if (Math.random() < .4) leave(); } }
    else { if (P.mode === "run") { const W = P.on.getBoundingClientRect().width; P.u += P.dir * dt * .26 / W; P.step += dt * .26 / (P.S * 1.7); if ((P.to - P.u) * P.dir <= 0) { P.mode = "sit"; if (Math.random() < .5 && !P.on.matches(".word")) leave(); } } [P.x, P.y] = on_(P.on, P.u); }
    P.el.style.transform = `translate(${(P.x - P.w / 2).toFixed(1)}px,${(P.y - P.h + 8).toFixed(1)}px)`;
    if (P.mode === "sit" && now - P.drawn < 70) return; P.drawn = now;
    const ctx = P.el.getContext("2d"), d = P.d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, P.w, P.h); const p = pen(ctx, { w: 2, amp: .7, boil: calm.matches ? 0 : Math.floor(now / 260) % 3 * 101 }), nap = P.dozing = idle && P.mode === "sit", q = Math.max(0, 1 - (now - P.hop) / 220) * .22;
    let look = [(pt.x - P.x + scrollX) / 200, (pt.y - P.y + scrollY) / 200]; const l = Math.hypot(...look); if (l > 1) look = look.map(v => v / l);
    const him = Squirrel(p, { look, shut: nap || (now + 900) % 3700 < 150, sway: calm.matches ? 0 : Math.sin(now / 330), breath: calm.matches ? 0 : Math.sin(now / (nap ? 900 : 500)), ...nerves(now, 400, nap, P.fright || 0) }), k = P.S, m = ([a, b]) => [P.w / 2 + a * k * (1 + q) * P.dir, P.h - 8 + b * k * (1 - q)];
    const lying = nap || P.on.matches(".hang, .cta"), M = air ? him.at(m, 0, -.5, 1, tilt) : P.mode === "run" ? m : lying ? him.at(m, .3, 0, .9) : him.at(m, -.3, 0, 1.15); if (air) him.run(M, 20, .02); else if (P.mode === "run") him.run(m, 20, P.step); else if (nap || P.on.matches(".hang, .cta")) him.lying(him.at(m, .3, 0, .9), 20); else him.facing(him.at(m, -.3, 0, 1.15), 20); if (P.loot) loot(p, lying && !air && P.mode !== "run" ? ([a, b]) => M([a - .25, b + .05]) : M, !air && P.mode !== "run" && !lying);
    if (nap && now - (P.zz || 0) > 2600) { P.zz = now; const r = P.el.getBoundingClientRect(); say(r.left + r.width * .8, r.top + r.height * .5, "z z z", true); }
  }
  let sc = [scrollY, 0]; on(window, "scroll", () => { const now = performance.now(), dt = now - sc[1]; if (dt > 0 && dt < 80 && Math.abs(scrollY - sc[0]) / dt > 6) danger(); sc = [scrollY, now]; if (P) P.seen = now; }, { passive: true });

  // ----- one clock for all of it -----
  let last = 0, acc2 = 0, turn = 0;
  const tick = now => {
    if (!here()) return stop.abort(); requestAnimationFrame(tick); if (document.hidden) return;
    const dt = Math.min(50, now - last || 16); last = now; acc2 += dt;
    // a few drawings per frame, in turn, so scrolling stays smooth however many rooms you can see
    const t0 = performance.now(), b = calm.matches ? 0 : Math.floor(now / 260) % 3 * 101;
    for (let i = 0; i < alive.length && performance.now() - t0 < 4; i++) { const el = alive[turn = (turn + 1) % alive.length], s = life(el); if (!s.see || !el._stage || now - (s.drawn || 0) < (calm.matches ? 120 : 60)) continue; s.drawn = now; el._stage(how(el, s, now), b); }
    if (track && acc2 > 40) { runner(now, acc2); acc2 = 0; }
    settle(now); roam(now); if (now > spook) { spook = now + 7000 + Math.random() * 9000; flinch(); }   // sometimes it is only the fridge
    if (P) parkour(now, dt);
    if (calm.matches) return;
    if (hangs.length) { const d = Math.max(-60, Math.min(60, scrollY - sy0)); sy0 = scrollY; for (const h of hangs) { h.v += d * .012 * h.g; if (Math.abs(h.a) + Math.abs(h.v) < .02) { if (h.a) { h.a = h.v = 0; h.el.style.transform = ""; } continue; } h.v += -h.a * .028 * h.g; h.v *= .965; h.a = Math.max(-16, Math.min(16, h.a + h.v)); h.el.style.transform = `rotate(${h.a.toFixed(2)}deg)`; } }
    if (bits.length && bits[0].el.offsetParent) for (const b of bits) {
      if (!b.held) { const r = b.box ||= (() => { const q = b.el.getBoundingClientRect(); return [q.left + q.width / 2 - b.x, q.top + q.height / 2 - b.y]; })(), X = r[0] + b.x, Y = r[1] + b.y, dx = X - pt.x, dy = Y - pt.y, l = Math.hypot(dx, dy) || 1; if (l < 130 && l > 34 && now - pt.t < 400) { b.vx += dx / l * .5; b.vy += dy / l * .5; }
        b.vx += -b.x * .006; b.vy += (Math.sin(now / 900 + b.i * 2) * 9 - b.y) * .006; b.vx *= .97; b.vy *= .97; b.x += b.vx; b.y += b.vy; if (X < 20 && b.vx < 0 || X > innerWidth - 20 && b.vx > 0) b.vx *= -.9; if (Y < 20 && b.vy < 0 || Y > innerHeight - 20 && b.vy > 0) b.vy *= -.9; }
      b.r += b.vx * .9; b.r *= .985; b.el.style.translate = `${b.x.toFixed(1)}px ${b.y.toFixed(1)}px`; b.el.style.rotate = b.r.toFixed(1) + "deg";
    }
  };
  on(window, "resize", () => bits.forEach(b => b.box = null)); requestAnimationFrame(tick);
  const play = { burst, feed, poke, rooms, house: null, note, dark: d => { if (d !== dusk) { dusk = d; paintSky(); } }, get game() { return game; } }; return play;
}
