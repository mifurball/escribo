/* The statistics on aMiu's desk. The numbers come from GoatCounter, with a reading key that only this browser remembers: it is never part of the site.
   The key is made in GoatCounter under "API", with just "Read statistics" ticked. */
{
  const box = document.querySelector(".readers"), KEY = "amiu-goat";
  if (box) {
    const { pen, INK } = Crayon, site = box.dataset.site, $ = q => box.querySelector(q), get = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };
    let key = get(), days = 7, bars = [], hot = -1, turn = 0, max = 1, picked = null, whole = {};
    const show = (part, note = "") => { for (const p of ["ask", "numbers"]) $("." + p).hidden = p !== part; $(".note").textContent = note; };
    const midnight = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; }, stamp = d => d.toISOString().replace(/\.\d+/, ""), iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, "0")).join("-");
    // GoatCounter answers only a few questions a second, so they go one at a time, and once more when it says "too fast"
    const wait = ms => new Promise(r => setTimeout(r, ms)); let line = Promise.resolve();
    const ask = (path, q, me) => { const go = async () => { for (let tries = 0; ; tries++) { if (me !== turn) throw "old"; const r = await fetch(`${site}/api/v0/stats/${path}?${new URLSearchParams(q)}`, { headers: { Authorization: "Bearer " + key }, credentials: "omit" }); await wait(550); if (r.status === 429 && tries < 4) { await wait(1200); continue; } if (!r.ok) throw r.status; return r.json(); } }; const p = line.then(go); line = p.catch(() => {}); return p; };
    const visits = n => n.toLocaleString("en") + (n === 1 ? " visit" : " visits"), nice = d => d.toLocaleDateString("en", { day: "numeric", month: "short" });

    // one bar for each day; the one under your finger tells its number
    const draw = () => {
      const c = $(".days"), w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return; c.width = w * d; c.height = h * d; const g = c.getContext("2d"); g.scale(d, d);
      const p = pen(g, { color: INK, w: 2.2, amp: .9 }), base = h - 24, top = 30, step = w / bars.length, bw = Math.min(30, step - Math.max(2, step * .22));
      bars.forEach((b, i) => { const x = i * step + step / 2, y = base - (base - top) * b.n / max; if (b.n) p.shape(p.rect(x - bw / 2, y, bw, base - y), 10 + i, { fill: i === hot ? "#b93a26" : "#e58a79", w: bars.length > 12 ? 1.2 : 2 }); }); p.line([[2, base], [w - 2, base]], 1, { w: 2.4 }); p.flecks(w, h, d);
      g.fillStyle = "#1d1b19"; g.font = `15px ${getComputedStyle(c).fontFamily}`; g.textBaseline = "alphabetic"; const put = (t, x, y) => { const l = g.measureText(t).width / 2; g.textAlign = "center"; g.fillText(t, Math.max(l + 2, Math.min(w - l - 2, x)), y); };
      const every = Math.ceil(bars.length / 4); bars.forEach((b, i) => { if (bars.length <= 7 ? true : (bars.length - 1 - i) % every === 0) put(bars.length <= 7 ? b.day.toLocaleDateString("en", { weekday: "short" }) : nice(b.day), i * step + step / 2, h - 6); });
      const best = hot >= 0 ? hot : bars.findIndex(b => b.n && b.n === max); if (best >= 0) { const b = bars[best]; put(hot >= 0 ? `${nice(b.day)}: ${visits(b.n)}` : String(b.n), best * step + step / 2, base - (base - top) * b.n / max - 8); }
    };
    const chart = stats => { const by = new Map((stats || []).map(s => [s.day, s.daily])); bars = Array.from({ length: days }, (_, i) => { const day = midnight(days - 1 - i); return { day, n: by.get(iso(day)) || 0 }; }); max = Math.max(1, ...bars.map(b => b.n)); hot = -1; $(".days").setAttribute("aria-label", "Visits each day. " + bars.filter(b => b.n).map(b => `${nice(b.day)}: ${b.n}`).join(", ")); draw(); };
    // tap a page to see only its days, tap again for all of them
    const pick = p => { picked = picked === p ? null : p; $(".sum").textContent = visits(picked ? picked.count : whole.total || 0); $(".which").textContent = picked ? "for " + picked.label : ""; for (const b of box.querySelectorAll(".read-most button")) b.setAttribute("aria-pressed", b.page === picked); chart((picked || whole).stats); };
    // a list shows five, and the rest when you ask
    const list = (q, rows, page) => { const ul = $(q), more = ul.nextElementSibling?.matches(".rest") ? ul.nextElementSibling : null; more?.remove(); ul.previousElementSibling.hidden = ul.hidden = !rows.length;
      ul.replaceChildren(...rows.map(([name, n, p], i) => { const li = document.createElement("li"), a = document.createElement(p ? "button" : "span"), b = document.createElement("b"); a.textContent = name; b.textContent = n.toLocaleString("en"); if (p) { a.type = "button"; a.page = p; a.setAttribute("aria-pressed", false); a.addEventListener("click", () => pick(p)); } li.append(a, b); li.hidden = i > 4; return li; }));
      if (rows.length > 5) { const b = document.createElement("button"); b.type = "button"; b.className = "rest"; b.textContent = `${rows.length - 5} more`; b.addEventListener("click", () => { for (const li of ul.children) li.hidden = false; b.remove(); }); ul.after(b); } };
    const load = async () => {
      const me = ++turn; show("numbers", "counting..."); for (const k of ["read-most", "came-from", "places", "systems", "browsers", "sizes", "languages"]) list("." + k, []); $(".sum").textContent = $(".which").textContent = ""; $(".days").hidden = true; for (const b of box.querySelectorAll("[data-days]")) b.setAttribute("aria-pressed", +b.dataset.days === days);
      const q = { start: stamp(midnight(days - 1)), end: stamp(new Date(Math.ceil(Date.now() / 36e5) * 36e5)) };
      try {
        const all = await ask("total", q, me); if (me !== turn) return; whole = all; picked = null; $(".sum").textContent = visits(all.total || 0); $(".days").hidden = false; chart(all.stats);
        show("numbers", all.total ? "" : "no readers in these days yet. They will show here by themselves"); if (!all.total) return;
        const tidy = t => t.replace(/ · escribo con amiu$/, ""), named = r => (r.stats || []).filter(s => s.count).map(s => [s.name || "unknown", s.count]), many = { ...q, limit: 100 };
        const pages = await ask("hits", many, me); if (me !== turn) return; list(".read-most", (pages.hits || []).map(p => { p.label = tidy(p.title || p.path); return [p.label, p.count, p]; }));
        const from = await ask("toprefs", many, me); if (me !== turn) return; list(".came-from", (from.stats || []).filter(s => !String(s.name).startsWith(location.host)).map(s => [s.name || "opened directly, or unknown", s.count]));
        for (const [k, q2] of [["locations", ".places"], ["systems", ".systems"], ["browsers", ".browsers"], ["sizes", ".sizes"], ["languages", ".languages"]]) { const got = await ask(k, many, me); if (me !== turn) return; list(q2, named(got)); }
      } catch (e) { if (me !== turn || e === "old") return; if (e === 401 || e === 403) { key = ""; try { localStorage.removeItem(KEY); } catch {} show("ask", "that key didn't open the statistics. Check that \"Read statistics\" is ticked, and paste it again"); } else show("numbers", e === 429 ? "too many looks at once. Try again in a moment" : "GoatCounter isn't answering right now"); }
    };
    $(".ask").addEventListener("submit", e => { e.preventDefault(); const v = $(".ask input").value.trim(); if (!v) return; key = v; try { localStorage.setItem(KEY, v); } catch {} $(".ask input").value = ""; load(); });
    for (const b of box.querySelectorAll("[data-days]")) b.addEventListener("click", () => { days = +b.dataset.days; load(); });
    $(".forget").addEventListener("click", () => { key = ""; try { localStorage.removeItem(KEY); } catch {} show("ask"); });
    const c = $(".days"), over = e => { const r = c.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * bars.length); if (i !== hot && bars[i]) { hot = i; draw(); } }; c.addEventListener("pointermove", over); c.addEventListener("pointerdown", over); c.addEventListener("pointerleave", () => { hot = -1; draw(); });
    new ResizeObserver(() => bars.length && draw()).observe(c); document.fonts?.ready.then(() => bars.length && draw());
    key ? load() : show("ask");
  }
}
