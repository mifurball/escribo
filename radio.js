/* A little crayon radio for real songs. YouTube's own player sits inside it and plays them, so nothing is copied onto this site.
   The songs are in _data/radio.yml. The player only loads when somebody opens the radio. It has to stay in sight while it plays (YouTube's rule), so closing the radio stops it. */
const Radio = (() => {
  const { pen, CREAM, RED, INK, TAU } = Crayon, calm = matchMedia("(prefers-reduced-motion: reduce)"), dial = JSON.parse(document.getElementById("dial").textContent);
  const songs = (dial.songs || []).map(s => ({ name: s.name, id: String(s.link || "").match(/(?:v=|youtu\.be\/|embed\/|shorts\/|^)([\w-]{11})(?![\w-])/)?.[1] })).filter(s => s.id), list = String(dial.playlist || "").match(/(?:list=|^)([\w-]{12,})/)?.[1];
  if (!songs.length && !list) return { draw() {}, off() {} };
  for (let i = songs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [songs[i], songs[j]] = [songs[j], songs[i]]; }   // a surprise order every time
  const box = document.createElement("div"); box.className = "radio";
  box.innerHTML = `<button class="switch" type="button" aria-expanded="false"><canvas width="1" height="1" aria-hidden="true"></canvas><span>radio</span></button>
    <section class="set" aria-label="Radio" hidden><canvas aria-hidden="true"></canvas><div class="tv"><div id="tv"></div></div><p class="now" aria-live="polite"></p>
    <button class="k back" type="button" aria-label="the song before"></button><button class="k go" type="button" aria-label="play or pause"></button><button class="k on" type="button" aria-label="another song"></button><button class="k shut-it" type="button" aria-label="turn the radio off"></button></section>`;
  document.body.append(box); const $ = q => box.querySelector(q), sw = $(".switch"), set = $(".set"), now = $(".now"), W = 296, H = 372;
  let yt, open = false, playing = false, bad = 0, t0 = 0;

  // ----- the drawing -----
  const fit = (c, w, h) => { const d = Math.min(2, devicePixelRatio || 1); if (c.width !== w * d) { c.width = w * d; c.height = h * d; c.style.width = w + "px"; c.style.height = h + "px"; } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, d]; };
  const color = () => document.body.classList.contains("page") ? INK : RED, round = (p, x, y, w, h, r) => p.bez([x + r, y], [x + w * .5, y, x + w * .5, y, x + w - r, y], [x + w, y, x + w, y, x + w, y + r], [x + w, y + h * .5, x + w, y + h * .5, x + w, y + h - r], [x + w, y + h, x + w, y + h, x + w - r, y + h], [x + w * .5, y + h, x + w * .5, y + h, x + r, y + h], [x, y + h, x, y + h, x, y + h - r], [x, y + h * .5, x, y + h * .5, x, y + r], [x, y, x, y, x + r, y]);
  const note = (p, x, y, r, id) => { p.line([[x, y], [x, y - r * 2.4], [x + r * 1.3, y - r * 2]], id, { w: 2.4 }); p.shape(p.ell(x - r * .5, y, r * .62, r * .48, 0, TAU, -.3), id + 1, { fill: "#f4d28c", w: 2 }); };
  const small = () => { const [g, d] = fit($(".switch canvas"), 58, 50), p = pen(g, { color: color(), w: 2.6, amp: .9 }); p.line([[40, 15], [51, 3]], 1, { w: 2.2 }); p.shape(p.ell(51, 3.5, 2.4), 2, { fill: "#f4d28c", w: 1.6 }); p.shape(round(p, 5, 14, 48, 31, 7), 3, { fill: "#e9a08f" }); p.shape(p.ell(19, 29, 9.5), 4, { fill: CREAM, w: 2.2 }); p.shape(p.ell(19, 29, 3.6), 5, { fill: "#8a9fdc", w: 1.8 }); p.shape(round(p, 33, 20, 15, 9, 2), 6, { fill: "#bfe0ea", w: 1.8 }); for (const x of [36, 45]) p.shape(p.ell(x, 37, 2.6), 7 + x, { fill: "#f4d28c", w: 1.6 }); p.flecks(58, 50, d); };
  const big = () => {
    const t = playing && !calm.matches ? (performance.now() - t0) / 1000 : 0, b = t ? Math.floor(t * 3.8) % 3 * 101 : 0, [g, d] = fit(set.querySelector("canvas"), W, H), p = pen(g, { color: color(), w: 3.4, boil: b }), beat = Math.sin(t * 5) * (t ? 1 : 0);
    p.line([[226, 44], [268 + beat * 2, 8]], 1, { w: 3 }); p.shape(p.ell(269 + beat * 2, 8, 4.5), 2, { fill: "#f4d28c", w: 2.4 }); p.line(p.bez([70, 44], [74, 18, 150, 18, 154, 44]), 3, { w: 4.5 });
    for (const x of [44, 240]) p.shape(round(p, x - 14, 352, 28, 14, 4), 4 + x, { fill: "#7d5646", w: 2.6 }); p.shape(round(p, 5, 42, 286, 314, 20), 5, { fill: "#e9a08f" }); p.shape(round(p, 11, 49, 274, 214, 12), 6, { fill: "#fdf3dc", w: 2.6 });
    p.shape(round(p, 14, 268, 268, 30, 8), 7, { fill: "#fdf3dc", w: 2.4 });
    // four knobs: before, play, another one, off
    for (const [i, x] of [52, 116, 180, 244].entries()) { p.shape(p.ell(x, 326, 20 + (i === 1 ? 2 + beat : 0)), 20 + i, { fill: ["#c3b1e0", "#f4d28c", "#a9c98f", "#e58a79"][i], w: 2.8 }); const k = { fill: INK, stroke: INK, w: 2 }, tri = (a, s, id) => p.shape([[a - 6 * s, 318], [a + 7 * s, 326], [a - 6 * s, 334]], id, { ...k, amp: .5 }), bar = (a, id) => p.line([[a, 318], [a, 334]], id, { stroke: INK, w: 3.4, amp: .5 }); if (!i) { tri(x + 1, -1, 30); bar(x - 9, 31); } if (i === 1) { if (playing) { bar(x - 5, 32); bar(x + 5, 33); } else tri(x + 1, 1, 34); } if (i === 2) { tri(x - 1, 1, 35); bar(x + 9, 36); } if (i === 3) { p.line([[x - 6, 320], [x + 6, 332]], 37, { stroke: INK, w: 3, amp: .5 }); p.line([[x + 6, 320], [x - 6, 332]], 38, { stroke: INK, w: 3, amp: .5 }); } }
    if (t) for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); note(p, 170 + i * 22 + Math.sin(t * 2 + i) * 5, 42 - u * 28, 5, 50 + i * 3); g.globalAlpha = 1; }
    p.flecks(W, H, d);
  };
  let last = 0; const dance = t => { if (!open) return; requestAnimationFrame(dance); if (!playing || document.hidden || t - last < 90) return; last = t; big(); };
  const draw = () => { small(); if (open) big(); };

  // ----- the music -----
  const say = t => { now.textContent = t; now.style.fontSize = t.length > 34 ? "15px" : ""; };
  const named = () => { const v = yt.getVideoData?.() || {}, s = songs.find(s => s.id === v.video_id); say(s?.name || [v.title, v.author?.replace(/ - Topic$/, "")].filter(Boolean).join(", ")); };
  const lost = () => { $(".tv").innerHTML = ""; const a = document.createElement("a"); a.href = list ? "https://www.youtube.com/playlist?list=" + list : "https://www.youtube.com/watch_videos?video_ids=" + songs.slice(0, 40).map(s => s.id).join(","); a.target = "_blank"; a.rel = "noopener"; a.textContent = "no signal here. Listen on YouTube →"; $(".tv").append(a); say("krrrshhh..."); yt = null; };
  const api = () => new Promise((yes, no) => { if (window.YT?.Player) return yes(); const was = window.onYouTubeIframeAPIReady, s = document.createElement("script"); window.onYouTubeIframeAPIReady = () => { was?.(); yes(); }; s.src = "https://www.youtube.com/iframe_api"; s.onerror = no; document.head.append(s); setTimeout(no, 12000); });
  const start = () => { yt.setLoop?.(true); list ? yt.loadPlaylist({ listType: "playlist", list }) : yt.loadPlaylist(songs.map(s => s.id)); const p = yt; setTimeout(() => { if (yt === p && !playing && now.textContent === "finding a station...") say("an advert, or tap the screen to start"); }, 4000); };
  const tuneIn = () => api().then(() => {
    if (!open || yt) return; if (!$("#tv")) $(".tv").innerHTML = '<div id="tv"></div>';
    const p = yt = new YT.Player("tv", { width: 262, height: 202, host: "https://www.youtube-nocookie.com", playerVars: { playsinline: 1, rel: 0, origin: location.origin }, events: {
      onReady: () => { if (yt === p) open ? start() : shut(); },
      onStateChange: e => { if (yt !== p) return; const was = playing; playing = e.data === 1 || (was && e.data === 3); if (e.data === 1) { bad = 0; if (typeof Sound !== "undefined") Sound.hold?.(true); named(); } if (was !== playing) { t0 = performance.now(); $(".go").setAttribute("aria-label", playing ? "pause" : "play"); big(); } },
      onError: () => { if (yt !== p) return; if (++bad > 8) return lost(); say("krrrshhh... next one"); setTimeout(() => yt === p && p.nextVideo(), 700); }   // some songs may not leave YouTube
    } });
  }).catch(() => open && lost());
  const shut = () => { try { yt?.destroy(); } catch {} yt = null; $(".tv").innerHTML = '<div id="tv"></div>'; };
  const off = () => { if (!open) return; open = playing = false; set.hidden = true; sw.setAttribute("aria-expanded", false); box.classList.remove("lit"); shut(); say(""); at = [0, 0]; set.style.translate = ""; if (typeof Sound !== "undefined") Sound.hold?.(false); };
  const turnOn = () => { open = true; bad = 0; set.hidden = false; sw.setAttribute("aria-expanded", true); box.classList.add("lit"); say("finding a station..."); big(); requestAnimationFrame(dance); tuneIn(); if (!calm.matches) set.animate([{ transform: "translateY(30px) rotate(3deg) scale(.7)", opacity: 0 }, { transform: "translateY(-6px) rotate(-1deg) scale(1.03)", opacity: 1, offset: .7 }, { transform: "none" }], 420); $(".go").focus({ preventScroll: true }); };
  sw.addEventListener("click", () => { if (open) { off(); sw.focus({ preventScroll: true }); } else turnOn(); });
  $(".go").addEventListener("click", () => yt?.playVideo && (playing ? yt.pauseVideo() : yt.playVideo())); $(".on").addEventListener("click", () => yt?.nextVideo?.()); $(".back").addEventListener("click", () => yt?.previousVideo?.()); $(".shut-it").addEventListener("click", () => { off(); sw.focus({ preventScroll: true }); });
  // carry it by its case, if it is in the way
  let grab, at = [0, 0]; const c = set.querySelector("canvas"); c.addEventListener("pointerdown", e => { grab = [e.clientX - at[0], e.clientY - at[1]]; c.setPointerCapture(e.pointerId); }); c.addEventListener("pointermove", e => { if (!grab) return; const r = set.getBoundingClientRect(), x = e.clientX - grab[0], y = e.clientY - grab[1], X = r.left - at[0], Y = r.top - at[1]; at = [Math.max(8 - X, Math.min(innerWidth - W - 8 - X, x)), Math.max(8 - Y, Math.min(innerHeight - H - 8 - Y, y))]; set.style.translate = at.map(v => v + "px").join(" "); }); for (const k of ["pointerup", "pointercancel"]) c.addEventListener(k, () => { grab = null; }); addEventListener("resize", () => { at = [0, 0]; set.style.translate = ""; });
  draw(); document.fonts?.ready.then(draw); return { draw, off };
})();
