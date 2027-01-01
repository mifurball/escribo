/* A little crayon radio for real songs. YouTube's own player sits inside it and plays them, so nothing is copied onto this site.
   The songs are in _data/radio.yml. The player only loads when somebody opens the radio. It has to stay in sight while it plays (YouTube's rule), so closing the radio stops it. */
const Radio = (() => {
  const { pen, CREAM, RED, INK, TAU } = Crayon, calm = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)").matches, dial = JSON.parse(document.getElementById("dial").textContent);
  const songs = (dial.songs || []).map(s => ({ name: s.name, id: String(s.link || "").match(/(?:v=|youtu\.be\/|embed\/|shorts\/|^)([\w-]{11})(?![\w-])/)?.[1] })).filter(s => s.id), list = String(dial.playlist || "").match(/(?:list=|^)([\w-]{12,})/)?.[1];
  if (!songs.length && !list) return { draw() {}, off() {} };
  for (let i = songs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [songs[i], songs[j]] = [songs[j], songs[i]]; }   // a surprise order every time
  const box = document.createElement("div"); box.className = "radio";
  box.innerHTML = `<button class="switch" type="button" aria-expanded="false"><canvas width="1" height="1" aria-hidden="true"></canvas><span>radio</span></button>
    <section class="set" aria-label="Radio" hidden><canvas aria-hidden="true"></canvas><div class="tv"><div id="tv"></div></div><p class="now" aria-live="polite"></p>
    <button class="k back" type="button" aria-label="the song before"></button><button class="k go" type="button" aria-label="play or pause"></button><button class="k on" type="button" aria-label="another song"></button><button class="k shut-it" type="button" aria-label="turn the radio off"></button><i class="edge" data-x="-1"></i><i class="edge" data-x="1"></i><i class="edge" data-y="1"></i><button class="stretch" data-x="-1" data-y="-1" type="button" aria-label="make the radio bigger or smaller: drag, or use the arrow keys"></button><i class="stretch" data-x="1" data-y="1"></i>${touch ? '<i class="grip"></i><button class="k fold" type="button" aria-label="tuck the radio away for a moment"></button>' : ""}</section>`;
  document.body.append(box); const $ = q => box.querySelector(q), sw = $(".switch"), set = $(".set"), now = $(".now");
  // ----- its size. The player inside is never under 200 x 200, YouTube's smallest. Below "size" 200 only the case gets slimmer, until just the screen and the knobs are left -----
  const KEY = "amiu-radio-size", MIN = 150, TV = 200; let size = MIN, W, H, L; try { size = Math.max(MIN, +localStorage.getItem(KEY) || MIN); } catch {}
  const measure = s => { const n = Math.max(TV, s), p = Math.min(1, (s - MIN) / (TV - MIN)), q = Math.min(1, (n - TV) / 62), mix = (slim, a, b) => Math.round(p < 1 ? slim + (a - slim) * p : a + (b - a) * q), th = Math.max(TV, Math.round(n * .74)), m = mix(7, 11, 17), top = mix(touch ? 27 : 20, 34, 55), strip = top + th + mix(2, 6, 13), sh = mix(0, 22, 30), ky = strip + sh + mix(16, 21, 28); return { s, p, n, th, m, top, strip, sh, ky, up: top - mix(touch ? 24 : 6, touch ? 26 : 13, touch ? 26 : 13), kr: mix(13, 16, 20), hr: mix(10, 13, 13), gap: mix(44, 47, 64), base: ky + mix(16, 20, 30), W: n + m * 2, H: ky + mix(20, 35, 46) }; };
  const resize = n => {
    n = Math.max(MIN, Math.min(900, Math.round(n))); while (n > MIN && (measure(n).W > innerWidth - 16 || measure(n).H > innerHeight - 16)) n--;
    L = measure(n); ({ W, H } = L); const px = (q, o) => { for (const k in o) $(q).style[k] = o[k] + "px"; };
    px(".set", { width: W, height: H }); px(".tv", { left: L.m, top: L.top, width: L.n, height: L.th }); px(".now", { left: L.m + 5, top: L.strip + 1, width: L.n - 10, height: Math.max(0, L.sh - 2), lineHeight: Math.max(0, L.sh - 2) }); $(".now").style.opacity = L.sh < 17 ? 0 : 1; px("button.stretch", { height: L.top + 11 });
    [".back", ".go", ".on", ".shut-it"].forEach((q, i) => px(q, { left: W / 2 + (i - 1.5) * L.gap - 22, top: Math.max(L.ky - 21, L.top + L.th + 1) })); return n;
  };
  let yt, open = false, tucked = false, playing = false, bad = 0, t0 = 0;

  // ----- the drawing -----
  const fit = (c, w, h) => { const d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = w * d; c.height = h * d; c.style.width = w + "px"; c.style.height = h + "px"; } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, d]; };
  const color = () => document.body.classList.contains("page") ? INK : RED, round = (p, x, y, w, h, r) => p.bez([x + r, y], [x + w * .5, y, x + w * .5, y, x + w - r, y], [x + w, y, x + w, y, x + w, y + r], [x + w, y + h * .5, x + w, y + h * .5, x + w, y + h - r], [x + w, y + h, x + w, y + h, x + w - r, y + h], [x + w * .5, y + h, x + w * .5, y + h, x + r, y + h], [x, y + h, x, y + h, x, y + h - r], [x, y + h * .5, x, y + h * .5, x, y + r], [x, y, x, y, x + r, y]);
  const note = (p, x, y, r, id) => { p.line([[x, y], [x, y - r * 2.4], [x + r * 1.3, y - r * 2]], id, { w: 2.4 }); p.shape(p.ell(x - r * .5, y, r * .62, r * .48, 0, TAU, -.3), id + 1, { fill: "#f4d28c", w: 2 }); };
  const small = () => { const [g, d] = fit($(".switch canvas"), 38, 33), p = pen(g, { color: color(), w: 3.2, amp: .9 }); g.scale(38 / 58, 38 / 58); p.line([[40, 15], [51, 3]], 1, { w: 2.2 }); p.shape(p.ell(51, 3.5, 2.4), 2, { fill: "#f4d28c", w: 1.6 }); p.shape(round(p, 5, 14, 48, 31, 7), 3, { fill: "#e9a08f" }); p.shape(p.ell(19, 29, 9.5), 4, { fill: CREAM, w: 2.2 }); p.shape(p.ell(19, 29, 3.6), 5, { fill: "#8a9fdc", w: 1.8 }); p.shape(round(p, 33, 20, 15, 9, 2), 6, { fill: "#bfe0ea", w: 1.8 }); for (const x of [36, 45]) p.shape(p.ell(x, 37, 2.6), 7 + x, { fill: "#f4d28c", w: 1.6 }); p.flecks(58, 50, d); };
  const big = () => {
    const t = playing && !calm.matches ? (performance.now() - t0) / 1000 : 0, b = t ? Math.floor(t * 3.8) % 3 * 101 : 0, [g, d] = fit(set.querySelector("canvas"), W, H), p = pen(g, { color: color(), w: 3.4, boil: b }), beat = Math.sin(t * 5) * (t ? 1 : 0);
    const up = L.up, ax = W - 28 - Math.round(20 + 22 * L.p);
    if (up > 7) p.line([[ax, up + 2], [W - 28 + beat * 2, 8]], 1, { w: 3 }); if (up > 7) p.shape(p.ell(W - 27 + beat * 2, 8, 4.5), 2, { fill: "#f4d28c", w: 2.4 }); if (up > 7) p.line(p.bez([W * .24, up + 2], [W * .25, up * .4, W * .5, up * .4, W * .52, up + 2]), 3, { w: 4 });
    if (L.p > .5) for (const x of [44, W - 56]) p.shape(round(p, x - 14, L.base - 4, 28, Math.max(9, H - L.base - 2), 4), 4 + x, { fill: "#7d5646", w: 2.6 }); p.shape(round(p, 2 + 3 * L.p, up, W - 4 - 6 * L.p, L.base - up, 10 + 8 * L.p), 5, { fill: "#e9a08f" }); if (L.p > .5) p.shape(round(p, L.m - 5, L.top - 5, L.n + 10, L.th + 10, 11), 6, { fill: "#fdf3dc", w: 2.6 });
    if (L.sh > 9) p.shape(round(p, L.m - 3, L.strip, L.n + 6, L.sh, 8), 7, { fill: "#fdf3dc", w: 2.4 });
for (const [x, y, id] of [[L.hr + 1, Math.max(L.hr + 1, up), 8], [W - L.hr - 2, Math.min(L.base - 1, H - L.hr - 2), 60]]) { const e = L.hr * .46, k = { stroke: INK, w: 2.2, amp: .3 }; p.shape(p.ell(x, y, L.hr), id, { fill: "#f4d28c", w: 2.6 }); p.line([[x - e, y - e], [x + e, y + e]], id + 1, k); p.line([[x - e, y], [x - e, y - e], [x, y - e]], id + 2, k); p.line([[x + e, y], [x + e, y + e], [x, y + e]], id + 3, k); }   // two corners to pull
    // on a phone: a strip to carry it by, and a knob that tucks it away
    if (touch) { const y = (up + L.top) / 2 - L.p * 2, x = W - 17; for (const d of [-4, 3]) p.line([[W / 2 - 24, y + d], [W / 2 + 24, y + d]], 90 + d, { stroke: INK, w: 2.4, amp: .5 }); p.shape(p.ell(x, y, 9.5), 95, { fill: "#fdf3dc", w: 2.4 }); p.line([[x - 4.5, y + .5], [x + 4.5, y + .5]], 96, { stroke: INK, w: 2.6, amp: .3 }); }
    // four knobs: before, play, another one, off
    const Y = L.ky, z = L.kr / 20;
    for (const [i, x] of [0, 1, 2, 3].map(i => W / 2 + (i - 1.5) * L.gap).entries()) { p.shape(p.ell(x, Y, L.kr + (i === 1 ? 2 + beat : 0)), 20 + i, { fill: ["#c3b1e0", "#f4d28c", "#a9c98f", "#e58a79"][i], w: 2.8 }); const k = { fill: INK, stroke: INK, w: 2 }, tri = (a, s, id) => p.shape([[a - 6 * s * z, Y - 8 * z], [a + 7 * s * z, Y], [a - 6 * s * z, Y + 8 * z]], id, { ...k, amp: .5 }), bar = (a, id) => p.line([[a, Y - 8 * z], [a, Y + 8 * z]], id, { stroke: INK, w: 1.4 + 2 * z, amp: .5 }); if (!i) { tri(x + 1, -1, 30); bar(x - 9 * z, 31); } if (i === 1) { if (playing) { bar(x - 5 * z, 32); bar(x + 5 * z, 33); } else tri(x + 1, 1, 34); } if (i === 2) { tri(x - 1, 1, 35); bar(x + 9 * z, 36); } if (i === 3) { p.line([[x - 6 * z, Y - 6 * z], [x + 6 * z, Y + 6 * z]], 37, { stroke: INK, w: 1.2 + 1.8 * z, amp: .5 }); p.line([[x + 6 * z, Y - 6 * z], [x - 6 * z, Y + 6 * z]], 38, { stroke: INK, w: 1.2 + 1.8 * z, amp: .5 }); } }
    if (t) for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); note(p, W * .56 + i * 18 + Math.sin(t * 2 + i) * 4, up - 2 - u * 20, 4.5, 50 + i * 3); g.globalAlpha = 1; }
    p.flecks(W, H, d);
  };
  let last = 0; const dance = t => { if (!open || tucked) return; requestAnimationFrame(dance); if (!playing || document.hidden || t - last < 90) return; last = t; big(); };
  const draw = () => { small(); if (open) big(); };

  // ----- the music -----
  const say = t => { now.textContent = t; now.style.fontSize = L && L.sh < 26 ? "15px" : t.length > 34 ? "15px" : ""; };
  const named = () => { const v = yt.getVideoData?.() || {}, s = songs.find(s => s.id === v.video_id); say(s?.name || [v.title, v.author?.replace(/ - Topic$/, "")].filter(Boolean).join(", ")); };
  const lost = () => { $(".tv").innerHTML = ""; const a = document.createElement("a"); a.href = list ? "https://www.youtube.com/playlist?list=" + list : "https://www.youtube.com/watch_videos?video_ids=" + songs.slice(0, 40).map(s => s.id).join(","); a.target = "_blank"; a.rel = "noopener"; a.textContent = "no signal here. Listen on YouTube →"; $(".tv").append(a); say("krrrshhh..."); yt = null; };
  const api = () => new Promise((yes, no) => { if (window.YT?.Player) return yes(); const was = window.onYouTubeIframeAPIReady, s = document.createElement("script"); window.onYouTubeIframeAPIReady = () => { was?.(); yes(); }; s.src = "https://www.youtube.com/iframe_api"; s.onerror = no; document.head.append(s); setTimeout(no, 12000); });
  const start = () => { yt.setLoop?.(true); list ? yt.loadPlaylist({ listType: "playlist", list }) : yt.loadPlaylist(songs.map(s => s.id)); const p = yt; setTimeout(() => { if (yt === p && !playing && now.textContent === "finding a station...") say("an advert, or tap the screen to start"); }, 4000); };
  const tuneIn = () => api().then(() => {
    if (!open || yt) return; if (!$("#tv")) $(".tv").innerHTML = '<div id="tv"></div>';
    const p = yt = new YT.Player("tv", { width: 262, height: 202, host: "https://www.youtube-nocookie.com", playerVars: { playsinline: 1, rel: 0, origin: location.origin }, events: {
      onReady: () => { if (yt === p) open ? start() : shut(); },
      onStateChange: e => { if (yt !== p) return; const was = playing; playing = e.data === 1 || (was && e.data === 3); if (e.data === 1 && tucked) { yt.pauseVideo(); return; } if (e.data === 1) { bad = 0; if (typeof Sound !== "undefined") Sound.hold?.(true); named(); } if (was !== playing) { t0 = performance.now(); $(".go").setAttribute("aria-label", playing ? "pause" : "play"); big(); } },
      onError: () => { if (yt !== p) return; if (++bad > 8) return lost(); say("krrrshhh... next one"); setTimeout(() => yt === p && p.nextVideo(), 700); }   // some songs may not leave YouTube
    } });
  }).catch(() => open && lost());
  const shut = () => { try { yt?.destroy(); } catch {} yt = null; $(".tv").innerHTML = '<div id="tv"></div>'; };
  const off = () => { if (!open) return; open = playing = tucked = false; label.textContent = "radio"; set.hidden = true; set.classList.remove("held"); sw.setAttribute("aria-expanded", false); box.classList.remove("lit"); shut(); say(""); at = [0, 0]; set.style.translate = ""; if (typeof Sound !== "undefined") Sound.hold?.(false); };
  const turnOn = () => { open = true; bad = 0; set.hidden = false; resize(size); put(0, 0); sw.setAttribute("aria-expanded", true); box.classList.add("lit"); say("finding a station..."); big(); requestAnimationFrame(dance); tuneIn(); if (!calm.matches) set.animate([{ transform: "translateY(30px) rotate(3deg) scale(.7)", opacity: 0 }, { transform: "translateY(-6px) rotate(-1deg) scale(1.03)", opacity: 1, offset: .7 }, { transform: "none" }], 420); $(".go").focus({ preventScroll: true }); };
  // tucked away it is only the little icon. The song waits, because YouTube only lets it play while its screen is in sight; the house's own music takes over until then
  const label = sw.querySelector("span"), tuck = yes => { if (!open || tucked === yes) return; tucked = yes; sw.setAttribute("aria-expanded", !yes); label.textContent = yes ? "waiting" : "radio"; box.classList.toggle("lit", !yes);
    if (yes) { yt?.pauseVideo?.(); const a = set.getBoundingClientRect(), b = sw.getBoundingClientRect(), hide = () => { set.hidden = true; }; if (calm.matches) hide(); else set.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.12)`, opacity: .4 }], { duration: 300, easing: "ease-in" }).onfinish = () => tucked && hide(); if (typeof Sound !== "undefined") Sound.hold?.(false); sw.focus({ preventScroll: true }); }
    else { set.hidden = false; resize(size); put(...at); big(); requestAnimationFrame(dance); yt?.playVideo?.(); if (!calm.matches) set.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1.03)", opacity: 1, offset: .7 }, { transform: "none" }], 300); $(".go").focus({ preventScroll: true }); } };
  $(".fold")?.addEventListener("click", () => tuck(true));
  sw.addEventListener("click", () => { if (tucked) return tuck(false); if (open) { off(); sw.focus({ preventScroll: true }); } else turnOn(); });
  $(".go").addEventListener("click", () => yt?.playVideo && (playing ? yt.pauseVideo() : yt.playVideo())); $(".on").addEventListener("click", () => yt?.nextVideo?.()); $(".back").addEventListener("click", () => yt?.previousVideo?.()); $(".shut-it").addEventListener("click", () => { off(); sw.focus({ preventScroll: true }); });
  // carry it by its case, if it is in the way
  let grab, pull, at = [0, 0], hush; const c = set.querySelector("canvas"), ends = ["pointerup", "pointercancel"];
  const put = (x, y) => { const X = set.offsetLeft, Y = set.offsetTop; at = [Math.max(8 - X, Math.min(innerWidth - W - 8 - X, x)), Math.max(8 - Y, Math.min(innerHeight - H - 8 - Y, y))]; set.style.translate = at.map(v => v + "px").join(" "); };
  for (const h of [c, ...set.querySelectorAll(".grip")]) { h.addEventListener("pointerdown", e => { grab = [e.clientX - at[0], e.clientY - at[1]]; h.setPointerCapture(e.pointerId); }); h.addEventListener("pointermove", e => { if (grab) put(e.clientX - grab[0], e.clientY - grab[1]); }); for (const k of ends) h.addEventListener(k, () => { grab = null; }); }
  // pull a corner or an edge to any size; it stays that size next time. The other side stays put, unless the window is in the way
  const keep = () => { try { localStorage.setItem(KEY, size); } catch {} }, to = (n, sx = -1, sy = -1) => { const w = W, h = H; size = resize(n); now.style.fontSize = L.sh < 26 || now.textContent.length > 34 ? "15px" : ""; put(at[0] + (sx > 0 ? W - w : 0), at[1] + (sy > 0 ? H - h : 0)); big(); };
  const smallest = () => { if (hush) return; const was = now.textContent; now.textContent = "this is as small as i go"; hush = setTimeout(() => { hush = 0; if (now.textContent === "this is as small as i go") now.textContent = was; }, 1600); if (!calm.matches) set.animate([{ rotate: "0deg" }, { rotate: "-1.5deg" }, { rotate: "1.5deg" }, { rotate: "0deg" }], 260); };
  for (const h of set.querySelectorAll(".stretch, .edge")) {
    const sx = +h.dataset.x || 0, sy = +h.dataset.y || 0;
    h.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); pull = [e.clientX, e.clientY, L.s]; h.setPointerCapture(e.pointerId); });
    h.addEventListener("pointermove", e => { if (!pull) return; const dx = (e.clientX - pull[0]) * sx, dy = (e.clientY - pull[1]) * sy / (sx ? 1 : .74), n = pull[2] + (Math.abs(dx) > Math.abs(dy) ? dx : dy); if (n < MIN - 12) smallest(); if (Math.max(MIN, Math.round(n)) !== L.s) to(n, sx, sy); });
    for (const k of ends) h.addEventListener(k, () => { if (pull) keep(); pull = null; });
  }
  // YouTube's player would swallow the mouse as it passes over, so it looks away while a hand is on the case or a handle
  for (const h of [c, ...set.querySelectorAll(".stretch, .edge, .grip")]) { const held = on => set.classList.toggle("held", !!(on || grab || pull)); h.addEventListener("pointerenter", () => held(true)); h.addEventListener("pointerdown", () => held(true)); h.addEventListener("pointerleave", () => held(false)); for (const k of ends) h.addEventListener(k, () => held(false)); }
  $(".stretch").addEventListener("keydown", e => { const d = { ArrowUp: 20, ArrowLeft: 20, ArrowDown: -20, ArrowRight: -20 }[e.key]; if (d) { e.preventDefault(); if (L.s === MIN && d < 0) smallest(); to(L.s + d); keep(); } });
  addEventListener("resize", () => { at = [0, 0]; set.style.translate = ""; if (open) { resize(size); if (!tucked) { put(0, 0); big(); } } });
  draw(); document.fonts?.ready.then(draw); return { draw, off };
})();
