/* A calm tune for the house, played by the browser itself: there is no recording, and it was written for this site.
   It is on unless somebody turns it off. Browsers keep every site silent until the first click or key press, so that is when it begins. Change BPM to make it slower or faster, and LOUD for the volume.
   NOM is for a recording of him really eating: put the file in art/ and write its name here, such as "art/nom.mp3". While it is empty, he gets a pretend munch. */
const Sound = (() => {
  const NOM = "";
  const BPM = 62, LOUD = .8, find = () => document.querySelector(".tune"), KEY = "amiu-hush", Audio = window.AudioContext || window.webkitAudioContext;
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, saved = k => { try { return localStorage.getItem(k); } catch { return null; } };
  if (!Audio) return { fx() {} };
  const beat = 60 / BPM, hz = n => 440 * 2 ** ((n - 69) / 12);
  // one chord a bar: a low note, then the notes the harp wanders over
  const CHORDS = [[41, 57, 60, 64, 67], [38, 57, 60, 65, 69], [46, 58, 62, 65, 69], [48, 55, 60, 65, 67], [41, 57, 60, 64, 67], [45, 55, 60, 64, 67], [46, 58, 62, 65, 72], [48, 58, 60, 65, 67],
    [43, 58, 62, 65, 69], [48, 58, 62, 65, 67], [45, 55, 60, 64, 67], [38, 57, 60, 64, 65], [43, 58, 62, 65, 69], [46, 57, 62, 65, 69], [48, 58, 60, 65, 67], [41, 57, 60, 64, 67]];
  // the tune: [beat, note, how many beats], bar by bar
  const TUNE = [[[1, 76, 1], [2, 72, .5], [2.5, 69, 1.5]], [[1, 74, 1], [2, 69, 2]], [[0, 74, 2], [2, 72, 1], [3, 69, 1]], [[0, 67, 3]], [[1, 76, 1], [2, 79, .5], [2.5, 76, 1.5]], [[0, 74, 1], [1, 72, 1], [2, 67, 2]], [[1, 69, 1], [2, 74, 1], [3, 72, 1]], [[0, 72, 3.5]],
    [[1, 74, 1], [2, 77, 2]], [[0, 76, 1], [1, 74, 1], [2, 72, 2]], [[1, 67, .5], [1.5, 72, .5], [2, 76, 2]], [[0, 74, 1.5], [1.5, 69, 2.5]], [[0, 70, 1], [1, 69, 1], [2, 67, 2]], [[.5, 69, .5], [1, 74, 3]], [[0, 72, 1], [1, 70, 1], [2, 67, 2]], [[0, 69, 4]]];

  // ----- the instruments -----
  function band(ctx) {
    const out = ctx.createGain(), soft = ctx.createBiquadFilter(), squash = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), wet = ctx.createGain(), music = ctx.createGain(), n = ctx.sampleRate * 3, echo = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = echo.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    room.buffer = echo; wet.gain.value = .5; soft.type = "lowpass"; soft.frequency.value = 3200; music.connect(soft); soft.connect(out); soft.connect(room); room.connect(wet); wet.connect(out); out.connect(squash); squash.connect(ctx.destination);
    const tone = (type, f, t, up, hold, down, v, to = music) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.setValueAtTime(v, t + up + hold); g.gain.exponentialRampToValueAtTime(.0001, t + up + hold + down); o.connect(g); g.connect(to); o.start(t); o.stop(t + up + hold + down + .05); return o; };
    return {
      out, tone,
      harp(note, t, v) { tone("triangle", hz(note), t, .008, 0, 2.2, v); tone("sine", hz(note + 12), t, .005, 0, .9, v * .3); },
      flute(note, t, len, v) { const o = tone("sine", hz(note), t, .14, Math.max(.05, len - .3), .5, v), w = ctx.createOscillator(), g = ctx.createGain(); tone("triangle", hz(note), t, .18, Math.max(.05, len - .35), .4, v * .22); w.frequency.value = 4.6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(hz(note) * .006, t + .6); w.connect(g); g.connect(o.frequency); w.start(t); w.stop(t + len + .8); },
      pad(note, t, len, v) { [-5, 5].forEach(c => tone("triangle", hz(note), t, 1.3, len - 1, 1.8, v).detune.value = c); },
      hiss(t, len, f, v) { const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; s.buffer = b; q.type = "bandpass"; q.frequency.value = f; q.Q.value = 1.4; g.gain.value = v; s.connect(q); q.connect(g); g.connect(out); s.start(t); }
    };
  }
  // three times round, never quite the same: the harp has the tune, then it is only the house humming, then a flute has it
  function bar(b, n, t) {
    const i = n % 16, turn = Math.floor(n / 16) % 3, [low, ...up] = CHORDS[i];
    b.pad(low, t, beat * 4, .07); up.slice(0, 3).forEach(k => b.pad(k, t, beat * 4, .022));
    [0, 1, 2, 3, 2, 1, 3, 2].forEach((k, j) => { if (j && Math.random() < (turn === 1 ? .2 : .38)) return; b.harp(up[k] + (turn === 1 && j > 4 ? 12 : 0), t + (j / 2 + Math.random() * .03) * beat, .05 + Math.random() * .025); });
    if (turn !== 1) TUNE[i].forEach(([at, note, len]) => turn ? b.flute(note, t + at * beat, len * beat, .085) : b.harp(note, t + at * beat, .15));
  }

  // ----- on and off -----
  let nom, ctx, b, timer, at = +saved("amiu-bar") || 0, next = 0, on = !saved(KEY);
  const tick = () => { while (next < ctx.currentTime + 2.5) { bar(b, at, next); next += beat * 4; save("amiu-bar", ++at); } };
  const heard = () => on && ctx?.state === "running", show = () => { const b = find(); if (!b) return; b.hidden = false; b.setAttribute("aria-pressed", heard()); b.classList.toggle("on", heard()); };
  const play = () => {
    if (!ctx) { ctx = new Audio(); b = band(ctx); b.out.gain.value = 0; if (NOM) fetch(new URL(NOM, document.querySelector("script[src*='sound.js']").src)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => ctx.decodeAudioData(a)).then(a => { nom = a; }, () => {}); }
    ctx.resume().then(() => { if (!on || document.hidden) return; clearInterval(timer); next = Math.max(next, ctx.currentTime + .1); b.out.gain.cancelScheduledValues(ctx.currentTime); b.out.gain.setTargetAtTime(LOUD, ctx.currentTime, .5); tick(); timer = setInterval(tick, 400); show(); }, () => {});
  };
  const hush = () => { clearInterval(timer); if (!ctx) return; b.out.gain.cancelScheduledValues(ctx.currentTime); b.out.gain.setTargetAtTime(0, ctx.currentTime, .15); setTimeout(() => { if (!on || document.hidden) ctx.suspend(); }, 800); };
  show(); document.addEventListener("click", e => { if (!e.target.closest?.(".tune")) return; on = !heard(); save(KEY, on ? "" : "off"); if (on) play(); else { hush(); find().classList.remove("on"); find().setAttribute("aria-pressed", false); } });
  document.addEventListener("visibilitychange", () => { if (on && ctx) document.hidden ? hush() : play(); });
  const first = ["pointerdown", "pointerup", "click", "keydown"], wake = e => { if (heard() || !on) return first.forEach(k => removeEventListener(k, wake, true)); if (!e.target.closest?.(".tune")) play(); };   // the first touch anywhere starts it
  first.forEach(k => addEventListener(k, wake, true)); if (on && navigator.getAutoplayPolicy?.("audiocontext") === "allowed") play();

  // ----- his little noises, only while the sound is on -----
  const FX = {
    squeak(t) { const o = b.tone("sine", 1500, t, .01, .05, .09, .07, b.out); o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(2500, t + .06); o.frequency.exponentialRampToValueAtTime(1800, t + .15); },
    munch(t) { if (nom) { const s = ctx.createBufferSource(), g = ctx.createGain(), len = Math.min(2.4, nom.duration); s.buffer = nom; g.gain.setValueAtTime(.9, t); g.gain.setValueAtTime(.9, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len); s.connect(g); g.connect(b.out); s.start(t, Math.random() * (nom.duration - len), len); return; } for (let i = 0; i < 6; i++) b.hiss(t + i * .13, .06, 1700 + Math.random() * 900, .3); },
    grr(t) { for (let i = 0; i < 4; i++) b.hiss(t + i * .09, .05, 700, .5); },
    run(t) { FX.squeak(t); for (let i = 0; i < 10; i++) b.hiss(t + .2 + i * .065, .03, 1100, .28 * (1 - i / 11)); },
    snore(t) { b.hiss(t, .9, 420, .12); }
  };
  return { show, fx(name) { if (heard()) FX[name]?.(ctx.currentTime + .01); }, band, bar, beat };
})();
