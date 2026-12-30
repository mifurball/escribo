/* Turns the pages without leaving the site, so the music never has to stop: it fetches the next page and swaps it in.
   If anything goes wrong, the browser simply opens the page the ordinary way. */
{
  const root = document.documentElement, version = d => d.querySelector('script[src*="site.js"]')?.getAttribute("src"), mine = version(document), bare = u => u.origin + u.pathname + u.search;
  let shown = bare(location), trip = 0; const spots = new Map(); let key = history.state?.key || "first"; history.scrollRestoration = "manual";
  // Visitor statistics (GoatCounter, no cookies): every page somebody reads is counted, also when it is swapped in. aMiu's own devices, the ones with the pencil, are left out
  const visit = document.querySelector('meta[name="visits"]')?.content, waiting = []; let from;
  const count = () => { if (!visit || root.classList.contains("mine") || /\/desk\/$/.test(location.pathname)) return; const v = { path: document.querySelector(".lost") ? "lost page" : location.pathname.replace(/index\.html$/, ""), title: document.title }; if (from) v.referrer = from; from = location.origin + location.pathname; window.goatcounter?.count ? goatcounter.count(v) : waiting.push(v); };
  if (visit && !root.classList.contains("mine")) { window.goatcounter = { no_onload: true }; const s = document.createElement("script"); s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = visit; s.onload = () => waiting.splice(0).forEach(v => goatcounter.count(v)); document.head.append(s); }
  count();
  const turn = async (url, back) => {
    if (/\/desk\/$/.test(url.pathname)) return back ? location.reload() : location.assign(url.href);   // the desk brings its own script
    const me = ++trip; try {
      const r = await fetch(url.pathname + url.search, { cache: "no-cache" }); if (!r.ok || !/html/.test(r.headers.get("content-type") || "")) throw 0;
      const d = new DOMParser().parseFromString(await r.text(), "text/html"); if (me !== trip) return; if (!d.querySelector("main") || version(d) !== mine) throw 0;   // the site has been updated: load it afresh
      if (!back) { spots.set(key, scrollY); key = String(Math.random()); history.pushState({ key }, "", url.href); } else key = history.state?.key || "first";
      shown = bare(url); root.classList.remove("night", "lights-out", "crickets"); root.classList.toggle("open", url.hash === "#open");
      document.title = d.title; document.body.className = d.body.className; d.querySelectorAll("script").forEach(s => s.remove());
      const radio = document.querySelector("body > .radio"); [...document.body.childNodes].forEach(c => c !== radio && c.remove()); radio ? radio.before(...d.body.childNodes) : document.body.append(...d.body.childNodes); drawSite(); count(); if (typeof Radio !== "undefined") Radio.draw();   // the radio stays where it is, or it would lose its place in the song
      Sound.show?.(); scrollTo(0, back ? spots.get(key) || 0 : 0);
      const h = document.querySelector("main"); h.tabIndex = -1; h.style.outline = "none"; h.focus({ preventScroll: true });
    } catch { if (me === trip) back ? location.reload() : location.assign(url.href); }
  };
  document.addEventListener("click", e => {
    const a = e.target.closest?.("a[href]"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href); if (url.origin !== location.origin || bare(url) === shown || /\.(?!html$)[a-z0-9]+$/i.test(url.pathname) || !url.pathname.startsWith(new URL(mine, location).pathname.replace(/site\.js.*/, ""))) return;
    e.preventDefault(); turn(url);
  });
  document.addEventListener("click", e => { const w = document.querySelector(".write[open]"); if (w && (!w.contains(e.target) || e.target.closest("a"))) w.open = false; }); document.addEventListener("keydown", e => { const w = e.key === "Escape" && document.querySelector(".write[open]"); if (w) { w.open = false; w.querySelector("summary").focus(); } });   // the pencil's list closes by itself
  document.addEventListener("click", e => { if (!e.target.closest?.(".put-away")) return; try { localStorage.removeItem("amiu-desk"); } catch {} location.assign(document.querySelector(".corners a").href); });   // on /desk/: hide the pencil on this device
  addEventListener("popstate", () => { if (bare(location) !== shown) { spots.set(key, scrollY); turn(new URL(location.href), true); } });
  // Browsers keep a saved copy of each page for ten minutes. If this is an old copy, swap it for today's before anybody has touched anything, once.
  let touched = false; for (const k of ["pointerdown", "keydown"]) addEventListener(k, () => { touched = true; }, { once: true, capture: true });
  if (location.protocol.startsWith("http")) fetch(location.pathname + location.search, { cache: "no-cache" }).then(r => r.ok ? r.text() : "").then(t => {
    const now = t && version(new DOMParser().parseFromString(t, "text/html")); let seen; try { seen = sessionStorage.getItem("amiu-fresh"); } catch { return; }
    if (now && now !== mine && now !== seen && !touched) { sessionStorage.setItem("amiu-fresh", now); location.reload(); }
  }).catch(() => {});
}
