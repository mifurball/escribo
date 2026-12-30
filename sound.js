/* Plays the songs in songs.js, a surprise one on each visit. The browser plays every note itself: the only recording is Miu's own voice.
   It is on unless somebody turns it off. Browsers keep every site silent until the first click or key press, so that is when it begins. LOUD is the volume.
   NOM is for a recording of him really eating: put the file in art/ and write its name here, such as "art/nom.mp3". While it is empty, he gets a pretend munch. */
const Sound = (() => {
  const NOM = "";
  const MIU = "art/miu-voice.wav?v=3", MIU_LOUD = 1.8, PACE = 1.07;   // the real Miu, recorded by aMiu: heard when somebody pets him or calls "Miumiu!". Empty the name to turn it off
  const LOUD = .8, find = () => document.querySelector(".tune"), KEY = "amiu-hush", Audio = window.AudioContext || window.webkitAudioContext;
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, saved = k => { try { return localStorage.getItem(k); } catch { return null; } };
  if (!Audio) return { fx() {} };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const NOTE = { C: 0, "C#": 1, D: 2, Eb: 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, Ab: 8, A: 9, Bb: 10, B: 11 }, KIND = { "": [0, 4, 7, 12], m: [0, 3, 7, 12], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 7: [0, 4, 7, 10], 6: [0, 4, 7, 9], sus: [0, 5, 7, 12], m6: [0, 3, 7, 9], maj9: [2, 4, 7, 11], m9: [2, 3, 7, 10], 9: [2, 4, 7, 10] };
  const songs = SONGS.map(s => ({ beats: 4, busy: 0, ...s, beat: 60 / s.bpm,
    // a low note, then four notes in the middle for the harp to wander over
    voices: s.voices || s.chords.split(" ").map(c => { const [, root, kind, , bass] = c.match(/^([A-G][#b]?)([a-z0-9]*)(\/(.+))?$/), low = 36 + NOTE[bass || root], up = KIND[kind].map(k => 55 + (NOTE[root] + k - 55 % 12 + 24) % 12).sort((a, b) => a - b); for (let i = 1; i < 4; i++) if (up[i] <= up[i - 1]) up[i] += 12; return [low, ...up.sort((a, b) => a - b)]; }),
    tune: s.tune.split("|").map(b => { let at = 0; return b.trim().split(" ").map(n => { const [, k, o, l] = n.match(/^([A-G][#b]?|r)(\d?):([\d.]+)$/), q = [at, k === "r" ? 0 : NOTE[k] + 12 * (+o + 1), +l]; at += +l; return q; }).filter(q => q[1]); }) }));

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
      box(note, t, v) { tone("sine", hz(note), t, .004, 0, 1.7, v); tone("sine", hz(note) * 3.01, t, .003, 0, .5, v * .16); tone("sine", hz(note + 12), t, .004, 0, .8, v * .22); },
      pad(note, t, len, v) { [-5, 5].forEach(c => tone("triangle", hz(note), t, 1.3, len - 1, 1.8, v).detune.value = c); },
      // a hazy guitar, never quite in tune with itself; a small choir; a mellow horn; vibraphone; an organ; and a soft bass and drums
      guitar(note, t, len, v) { const hold = Math.max(.1, len - .2); for (const [k, d, g] of [["triangle", -6, .7], ["sawtooth", 6, .12]]) { const o = tone(k, hz(note), t, .012, 0, hold + 1.1, v * g), w = ctx.createOscillator(), q = ctx.createGain(); o.detune.value = d; w.frequency.value = .9; q.gain.value = 9; w.connect(q); q.connect(o.detune); w.start(t); w.stop(t + hold + 1.3); } },
      choir(note, t, len, v) { for (const [d, k] of [[-9, 0], [0, 0], [8, 0], [4, 12]]) { const o = tone("triangle", hz(note + k), t + Math.random() * .05, .35, Math.max(.05, len - .45), 1.1, v * (k ? .1 : .34)); o.detune.value = d; } },
      horn(note, t, len, v) { const o = tone("sawtooth", hz(note), t, .05, Math.max(.05, len - .25), .22, v * .3), w = ctx.createOscillator(), g = ctx.createGain(); tone("sine", hz(note), t, .04, Math.max(.05, len - .25), .25, v * .5); w.frequency.value = 5.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(11, t + .7); w.connect(g); g.connect(o.detune); w.start(t); w.stop(t + len + .5); },
      vibes(note, t, len, v) { const g = ctx.createGain(), w = ctx.createOscillator(), q = ctx.createGain(); g.gain.value = .8; q.gain.value = .2; w.frequency.value = 5; w.connect(q); q.connect(g.gain); g.connect(music); w.start(t); w.stop(t + len + 2.4); tone("sine", hz(note), t, .004, 0, len + 1.6, v, g); tone("sine", hz(note + 24), t, .003, 0, .35, v * .18, g); },
      strum(note, t, len, v) { const every = .085, n = len < .4 ? 1 : Math.floor((len - .1) / every); for (let i = 0; i < n; i++) { const at = t + i * every + Math.random() * .008, g = v * (i ? .5 + .2 * Math.sin(i / n * Math.PI) : 1); tone("triangle", hz(note), at, .004, 0, .22, g); tone("sine", hz(note + 12), at, .003, 0, .12, g * .35); } },   // tiny quick strings that shiver on the long notes
      // a small upright piano; a wooden guitar played with the fingers; a bass that wants to be the singer; and a guitar under water
      piano(note, t, len, v) { const d = Math.max(.5, 2.6 - (note - 48) * .03); tone("triangle", hz(note), t, .004, Math.min(.12, len * .3), Math.min(d, len + .55), v * .8); tone("sine", hz(note) * 2.002, t, .003, 0, d * .45, v * .3); tone("sine", hz(note) * 3.01, t, .002, 0, d * .22, v * .13); tone("square", hz(note), t, .002, 0, .05, v * .07); },
      pluck(note, t, len, v) { tone("triangle", hz(note), t, .003, 0, 1.5, v); tone("sawtooth", hz(note), t, .002, 0, .28, v * .22); tone("sine", hz(note + 19), t, .002, 0, .3, v * .12); },
      slap(note, t, len, v) { const hold = Math.max(.04, len * .5 - .05); tone("triangle", hz(note), t, .006, hold, .3, v); tone("sine", hz(note), t, .006, hold, .35, v * .6); tone("sawtooth", hz(note), t, .003, 0, .22, v * .3); },
      wobble(note, t, len, v) { const hold = Math.max(.1, len - .3); for (const [k, g] of [["triangle", .8], ["sine", .4]]) { const o = tone(k, hz(note), t, .07, hold, 1, v * g), w = ctx.createOscillator(), q = ctx.createGain(); w.frequency.value = 3.1; q.gain.value = 26; w.connect(q); q.connect(o.detune); w.start(t); w.stop(t + hold + 1.2); } },
      organ(note, t, len, v) { for (const [k, g] of [[0, 1], [12, .5], [19, .22]]) tone("sine", hz(note + k), t, .012, Math.max(.02, len - .04), .07, v * g); },
      bass(note, t, len, v) { tone("sine", hz(note), t, .012, Math.max(.02, len * .5), .3, v); tone("triangle", hz(note + 12), t, .008, 0, Math.max(.15, len * .7), v * .28); },
      kick(t, v) { const o = tone("sine", 105, t, .004, .01, .17, v); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(46, t + .1); },
      hiss(t, len, f, v) { const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; s.buffer = b; q.type = "bandpass"; q.frequency.value = f; q.Q.value = 1.4; g.gain.value = v; s.connect(q); q.connect(g); g.connect(out); s.start(t); }
    };
  }
  const LEAD = { flute: .085, guitar: .15, choir: .13, horn: .1, vibes: .12, strum: .19, piano: .15, pluck: .2, slap: .115, wobble: .098 };   // how loud each one sings
  // how the band plays. t is where the bar begins, up are four notes in the middle, low is the bass
  const GROOVE = {
    // wooden bars on the off-beats, and a bass that walks to the post office and back
    village(b, { beat }, i, turn, t, low, up) {
      b.bass(low, t, beat, .13); b.bass(low + 7, t + 2 * beat, beat, .11); up.slice(0, 3).forEach(k => b.pad(k, t, 4 * beat, .012));
      for (const at of [1, 1.5, 3, 3.5]) { if (at % 1 && Math.random() < .3) continue; up.slice(at % 1 ? 2 : 0, at % 1 ? 4 : 3).forEach(k => b.box(k, t + at * beat, .035)); }
      if (turn === 1) [0, 1, 2, 3].forEach(j => b.harp(up[(j * 3 + i) % 4] + 12, t + (j + .5) * beat, .07)); for (const at of [1, 3]) b.hiss(t + at * beat, .05, 5200, .03);
    },
    // late, slow and a little out of tune, with brushes behind the beat
    haze(b, { beat }, i, turn, t, low, up) {
      const late = .06 * beat; b.bass(low, t, 1.4 * beat, .15); b.bass(low + (i % 2 ? 12 : 7), t + 2.66 * beat, .8 * beat, .1);
      up.forEach((k, j) => b.guitar(k, t + late + j * .022, 1.6 * beat, .05)); up.slice(1).forEach((k, j) => b.guitar(k, t + 2.5 * beat + late + j * .016, .8 * beat, .035)); if (turn === 1) [3, 2, 1, 0].forEach((k, j) => Math.random() < .75 && b.guitar(up[k] + 12, t + (.66 + j) * beat, beat, .055));
      b.kick(t, .16); b.kick(t + 2.66 * beat, .1); for (const at of [1, 3]) b.hiss(t + at * beat + late, .16, 2300, .055); for (let j = 0; j < 4; j++) b.hiss(t + (j + .66) * beat, .04, 6000, .018);
    },
    // voices on voices, like breath on glass
    winter(b, { beat }, i, turn, t, low, up) {
      const long = 4 * beat; b.pad(low, t, long, .06); b.pad(low + 12, t, long, .03); up.forEach((k, j) => b.choir(k - (j > 2 ? 12 : 0), t + j * .12, long, turn === 1 ? .06 : .042)); [0, 1.5, 2.5, 3.5].forEach((at, j) => Math.random() < .8 && b.harp(up[(j + i) % 4] + 12, t + (at + Math.random() * .05) * beat, .045)); if (i % 4 === 3 || turn === 1) b.box(up[3] + 12, t + 3 * beat, .05);
    },
    // an old soul band in a small room
    soul(b, { beat }, i, turn, t, low, up) {
      const swing = .62; [[0, 0, .9], [swing + 1, 0, .4], [2, 7, .8], [3, 12, .5], [3 + swing, 10, .35]].forEach(([at, k, l]) => b.bass(low + k, t + at * beat, l * beat, .13)); for (const at of [1, 3]) up.slice(0, 3).forEach(k => b.organ(k, t + at * beat, .3 * beat, .022)); up.slice(0, 3).forEach(k => b.pad(k, t, 4 * beat, .012));
      b.kick(t, .2); b.kick(t + (1 + swing) * beat, .12); b.kick(t + 2 * beat, .16); for (const at of [1, 3]) { b.hiss(t + at * beat, .13, 1900, .12); b.hiss(t + at * beat, .07, 6500, .05); } for (let j = 0; j < 4; j++) { b.hiss(t + j * beat, .035, 7000, .025); b.hiss(t + (j + swing) * beat, .03, 7000, .016); } if (turn === 1) [0, 2, 1, 3].forEach((k, j) => Math.random() < .8 && b.vibes(up[k] + 12, t + (j + (j % 2 ? swing - .5 : 0)) * beat, .8 * beat, .06));
    },
    // sunglasses, a convertible, nowhere to be
    lounge(b, { beat }, i, turn, t, low, up) {
      b.bass(low, t, 1.3 * beat, .14); b.bass(low, t + 1.5 * beat, .4 * beat, .08); b.bass(low + 7, t + 2 * beat, 1.3 * beat, .12); b.bass(low + 7, t + 3.5 * beat, .4 * beat, .07);
      for (const at of i % 2 ? [.5, 1.5, 3] : [0, 1, 2.5, 3.5]) up.forEach((k, j) => b.harp(k, t + at * beat + j * .008, .026)); up.slice(1, 3).forEach(k => b.choir(k, t, 4 * beat, .022));
      for (let j = 0; j < 8; j++) b.hiss(t + j / 2 * beat, .035, 6200, j % 2 ? .014 : .024); for (const at of i % 2 ? [1, 2.5] : [0, 1.5, 3]) b.hiss(t + at * beat, .025, 2600, .06); if (turn === 1) [0, 1.5, 3].forEach((at, j) => b.vibes(up[(j * 2 + i) % 4] + 12, t + at * beat, 1.4 * beat, .07));
    },
    // tiptoes, little bells, and a very small parade
    storybook(b, { beat }, i, turn, t, low, up) {
      [0, 7, 0, 7].forEach((k, j) => b.bass(low + k, t + j * beat, .3 * beat, j % 2 ? .13 : .18)); for (const at of [.5, 1.5, 2.5, 3.5]) up.slice(0, 3).forEach(k => b.strum(k, t + at * beat, .1, .05)); up.slice(1).forEach(k => b.choir(k, t, 4 * beat, i > 7 && i < 12 ? .045 : .024));
      if (i % 2) [0, 1, 2, 3].forEach(j => b.box(up[3 - j] + 12, t + (2 + j / 2) * beat, .07)); if (turn === 1) up.concat(up).forEach((k, j) => b.box(k + (j > 3 ? 0 : 12), t + j / 2 * beat, .085));
      for (const at of [1, 3]) b.hiss(t + at * beat, .07, 3000, .045); if (i % 4 === 3) for (let j = 0; j < 4; j++) b.hiss(t + (3 + j / 4) * beat, .04, 3000, .02 + j * .008); b.kick(t, .1);
    },
    // three o'clock, ice in the glass, a crackly record
    lofi(b, { beat }, i, turn, t, low, up) {
      const sw = .6; b.bass(low, t, 1.3 * beat, .15); b.bass(low + (i % 2 ? 7 : 12), t + (1 + sw) * beat, .5 * beat, .09); b.bass(low + 7, t + 2.5 * beat, beat, .11); up.forEach((k, j) => { b.vibes(k, t + j * .018, 1.6 * beat, .034); b.vibes(k, t + (2 + sw) * beat + j * .012, .8 * beat, .024); });
      b.kick(t, .2); b.kick(t + (1 + sw) * beat, .11); b.kick(t + 2.5 * beat, .15); for (const at of [1.04, 3.04]) { b.hiss(t + at * beat, .15, 1700, .12); b.hiss(t + at * beat, .06, 5200, .04); } for (let j = 0; j < 4; j++) { b.hiss(t + j * beat, .03, 6500, .018); b.hiss(t + (j + sw) * beat, .03, 6500, .012); } for (let j = 0; j < 5; j++) b.hiss(t + Math.random() * 4 * beat, .012, 3000 + Math.random() * 3000, .02);
      if (turn === 1) [3, 1, 2, 0].forEach((k, j) => Math.random() < .7 && b.piano(up[k] + 12, t + (j + (j % 2 ? sw : 0)) * beat, .6 * beat, .06));
    },
    // the bass has the tune, everybody else claps along
    strut(b, { beat }, i, turn, t, low, up) {
      if (turn === 1) [[0, 0, .6], [.75, 0, .3], [1.5, 7, .5], [2.5, 12, .4], [3, 10, .4], [3.5, 7, .4]].forEach(([at, k, l]) => b.slap(low + k, t + at * beat, l * beat, .13)); else b.bass(low, t, .8 * beat, .06);
      for (const at of [.5, 1.75, 2.5, 3.75]) up.slice(1).forEach(k => b.pluck(k, t + at * beat, .1, .024)); up.slice(0, 3).forEach(k => b.organ(k, t, 3.6 * beat, .009)); if (turn === 1) [0, 1.5, 3].forEach((at, j) => b.vibes(up[(j + i) % 4] + 12, t + at * beat, beat, .07));
      b.kick(t, .2); b.kick(t + 1.75 * beat, .1); b.kick(t + 2.5 * beat, .16); for (const at of [1, 3]) { b.hiss(t + at * beat, .1, 1800, .13); b.hiss(t + (at + .012) * beat, .06, 3200, .06); } for (let j = 0; j < 8; j++) b.hiss(t + j / 2 * beat, .03, 6800, j % 2 ? .024 : .014);
    },
    // rain outside, somebody practising at the back
    cafe(b, { beat }, i, turn, t, low, up) {
      [0, 4, 7, i % 2 ? 6 : 9].forEach((k, j) => b.bass(j === 1 ? low + (up.some(n => (n - low) % 12 === 3) ? 3 : 4) : j === 3 ? low + (i % 2 ? 5 : 10) : low + k, t + j * beat, .8 * beat, .13)); for (const at of i % 2 ? [.66, 2.66] : [1, 2.66]) up.slice(1).forEach((k, j) => b.piano(k, t + at * beat + j * .006, .5 * beat, .035));
      for (let j = 0; j < 4; j++) { b.hiss(t + j * beat, .3, 3600, .016); if (j % 2) { b.hiss(t + j * beat, .05, 6000, .022); b.hiss(t + (j + .66) * beat, .04, 6000, .013); } } if (turn === 1) [0, .66, 1, 2, 2.66, 3].forEach((at, j) => Math.random() < .8 && b.piano(up[[0, 1, 3, 2, 3, 1][j]] + 12, t + at * beat, .6 * beat, .085));
    },
    // one guitar, a thumb and two fingers
    folk(b, { beat }, i, turn, t, low, up) {
      [0, 7, 12, 7].forEach((k, j) => b.pluck(low + 12 + k - (k > 7 ? 12 : 0), t + j * beat, beat, j % 2 ? .1 : .145)); [[.5, 2], [1.5, 3], [2, 1], [2.5, 2], [3.5, 3]].forEach(([at, k]) => (turn === 1 || Math.random() < .85) && b.pluck(up[k] + (turn === 1 && at > 2 ? 12 : 0), t + at * beat + Math.random() * .012, beat, .088)); b.pad(low, t, 4 * beat, .035); if (turn === 1) up.slice(1).forEach(k => b.choir(k, t, 4 * beat, .03));
    },
    // a piano with a few teeth missing
    rag(b, { beat }, i, turn, t, low, up) {
      [0, 1, 2, 3].forEach(j => { b.piano(low + (j % 2 ? 7 : 12), t + j * beat, .4 * beat, .1); b.bass(low + (j % 2 ? 7 : 0), t + j * beat, .3 * beat, .07); up.slice(0, 3).forEach(k => b.piano(k, t + (j + .5) * beat, .25 * beat, .036)); }); if (turn === 1) [[0, 0], [.25, 2], [.75, 3], [1, 2], [1.5, 1], [2, 3], [2.25, 2], [2.75, 1], [3, 2]].forEach(([at, k]) => b.box(up[k] + 12, t + at * beat, .085));
    },
    // everything a little under water
    dream(b, { beat }, i, turn, t, low, up) {
      const long = 4 * beat; b.pad(low, t, long, .06); up.forEach((k, j) => b.wobble(k, t + j * .09, long * .8, .024)); [0, 1, 1.5, 2.5, 3].forEach((at, j) => Math.random() < .8 && b.guitar(up[(j * 3 + i) % 4] + (turn === 1 ? 12 : 0), t + (at + .02) * beat, 1.2 * beat, .045)); if (turn === 1) up.slice(1).forEach(k => b.choir(k, t, long, .04)); b.kick(t, .1); b.kick(t + 2.5 * beat, .07); for (const at of [1, 3]) b.hiss(t + at * beat, .22, 1500, .035);
    }
  };
  // three times round, never quite the same: first one has the tune, then it is only the house humming, then another has it
  function bar(b, song, n, t) {
    const { beat, beats, busy, lead } = song, i = n % 16, turn = Math.floor(n / 16) % 3, [low, ...up] = song.voices[i], long = beat * beats;
    if (song.groove) GROOVE[song.groove](b, song, i, turn, t, low, up); else {
      b.pad(low, t, long, .07); up.slice(0, 3).forEach(k => b.pad(k, t, long, .022));
      (beats === 3 ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3, 2, 1, 3, 2]).forEach((k, j) => { if (j && Math.random() < (turn === 1 ? .2 : .38) - busy * .16) return; b.harp(up[k] + ((turn === 1 && j > 4) || (busy && j % 3 === 2) ? 12 : 0), t + (j / 2 + Math.random() * .03) * beat, .05 + Math.random() * .025 - busy * .012); });
    }
    if (turn !== 1) { const who = lead[turn && 1]; song.tune[i].forEach(([at, note, len]) => who in LEAD ? b[who](note, t + at * beat, len * beat, LEAD[who]) : b[who](note, t + at * beat, .15)); }
  }

  // ----- on and off -----
  let held = false, nom, talking = false, ctx, b, timer, song, at = 0, next = 0, name = "", on = !saved(KEY);
  let deck = []; const draw = () => { const last = song ? song.name : saved("amiu-song"); if (!deck.length) deck = songs.filter(s => s.name !== last).map(s => [Math.random(), s]).sort((a, b) => a[0] - b[0]).map(q => q[1]); song = deck.pop(); at = 0; save("amiu-song", song.name); }; draw();   // never the same one twice in a row, and all the others come before one returns
  const tick = () => { while (next < ctx.currentTime + 2.5) { if (at === 48) { draw(); next += 2.5; } if (!at) { const s = song.name; setTimeout(() => { if (song.name !== s) return; name = s; show(); }, Math.max(0, next - ctx.currentTime) * 1000); } bar(b, song, at++, next); next += song.beat * song.beats; } };
  const loud = () => talking ? LOUD * .1 : LOUD;   // the music steps back while he talks
  const heard = () => on && ctx?.state === "running", show = () => { const b = find(); if (!b) return; b.hidden = document.querySelector(".skip").hidden = false; b.setAttribute("aria-pressed", heard()); b.classList.toggle("on", heard()); const c = document.querySelector(".song"); if (c) c.textContent = heard() ? name : ""; };
  const play = () => {
    if (held) return;   // the radio is on
    if (!ctx) { ctx = new Audio(); b = band(ctx); b.out.gain.value = 0; if (NOM) fetch(new URL(NOM, document.querySelector("script[src*='sound.js']").src)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => ctx.decodeAudioData(a)).then(a => { nom = a; }, () => {}); }
    ctx.resume().then(() => { if (!on || held || document.hidden) return; clearInterval(timer); next = Math.max(next, ctx.currentTime + .1); b.out.gain.cancelScheduledValues(ctx.currentTime); b.out.gain.setTargetAtTime(loud(), ctx.currentTime, .5); tick(); timer = setInterval(tick, 400); show(); }, () => {});
  };
  const hush = () => { clearInterval(timer); if (!ctx) return; b.out.gain.cancelScheduledValues(ctx.currentTime); b.out.gain.setTargetAtTime(0, ctx.currentTime, .15); setTimeout(() => { if (!on || held || document.hidden) ctx.suspend(); }, 800); };
  // the next button: the old song fades at once, and a fresh band sits down for another one
  const quiet = () => { if (held) Radio.off(); };
  const skip = () => { quiet(); const old = b, was = heard(); on = true; save(KEY, ""); if (ctx) { if (was) { old.out.gain.cancelScheduledValues(ctx.currentTime); old.out.gain.setTargetAtTime(0, ctx.currentTime, .06); } setTimeout(() => old.out.disconnect(), was ? 500 : 0); b = band(ctx); b.out.gain.value = 0; next = 0; draw(); } play(); };
  document.addEventListener("click", e => { if (e.target.closest?.(".skip")) skip(); });
  show(); document.addEventListener("click", e => { if (!e.target.closest?.(".tune")) return; const radio = held; quiet(); on = radio || !heard(); save(KEY, on ? "" : "off"); if (on) play(); else { shush(); hush(); find().classList.remove("on"); find().setAttribute("aria-pressed", false); document.querySelector(".song").textContent = ""; } });
  document.addEventListener("visibilitychange", () => { if (on && ctx) document.hidden ? hush() : play(); });
  const first = ["pointerdown", "pointerup", "click", "keydown"], wake = e => { if (heard() || !on) return first.forEach(k => removeEventListener(k, wake, true)); if (!e.target.closest?.(".tune, .skip, .radio")) play(); };   // the first touch anywhere starts it
  first.forEach(k => addEventListener(k, wake, true)); if (on && navigator.getAutoplayPolicy?.("audiocontext") === "allowed") play();

  // ----- his little noises, only while the sound is on -----
  const FX = {
    squeak(t) { const o = b.tone("sine", 1500, t, .01, .05, .09, .07, b.out); o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(2500, t + .06); o.frequency.exponentialRampToValueAtTime(1800, t + .15); },
    munch(t) { if (nom) { const s = ctx.createBufferSource(), g = ctx.createGain(), len = Math.min(2.4, nom.duration); s.buffer = nom; g.gain.setValueAtTime(.9, t); g.gain.setValueAtTime(.9, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len); s.connect(g); g.connect(b.out); s.start(t, Math.random() * (nom.duration - len), len); return; } for (let i = 0; i < 6; i++) b.hiss(t + i * .13, .06, 1700 + Math.random() * 900, .3); },
    chomp(t) { b.hiss(t, .09, 900, .7); b.hiss(t + .1, .12, 2600, .45); b.kick(t, .25); for (let i = 0; i < 5; i++) b.hiss(t + .28 + i * .07, .05, 500 + i * 60, .16); },
    grr(t) { for (let i = 0; i < 4; i++) b.hiss(t + i * .09, .05, 700, .5); },
    run(t) { FX.squeak(t); for (let i = 0; i < 10; i++) b.hiss(t + .2 + i * .065, .03, 1100, .28 * (1 - i / 11)); },
    snore(t) { b.hiss(t, .9, 420, .12); }
  };
  // his own voice at its real speed: the first 85% of the recording, because the end has a noise in it. PACE is how many seconds pass between one take and the next. aMiu: once when he is petted or fed, two or three times when he is called. While he talks, more pets don't pile up.
  // It has its own way out, apart from the music: he is heard with the music off and with the radio on, and both go quiet while he talks
  const file = MIU ? fetch(new URL(MIU, document.querySelector("script[src*='sound.js']").src)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()) : Promise.reject(); file.catch(() => {});
  let mouth, way, voice, asked = false, said = [];
  const duck = yes => { if (talking === yes) return; talking = yes; if (heard()) { b.out.gain.cancelScheduledValues(ctx.currentTime); b.out.gain.setTargetAtTime(loud(), ctx.currentTime, yes ? .06 : .5); } if (typeof Radio !== "undefined") Radio.soft?.(yes); };
  const shush = () => { said.splice(0).forEach(s => { s.onended = null; try { s.stop(); } catch {} }); duck(false); };
  const open = () => { if (!MIU) return; if (!mouth) { mouth = new Audio(); way = mouth.createDynamicsCompressor(); way.threshold.value = -14; way.ratio.value = 8; way.attack.value = .002; way.release.value = .12; way.connect(mouth.destination); voice = file.then(a => new Promise((ok, no) => mouth.decodeAudioData(a, ok, no))); voice.catch(() => {}); } if (mouth.state !== "running") mouth.resume().catch(() => {}); };   // Safari only lets a sound begin inside a touch, and food takes a moment to land
  ["pointerup", "click", "keydown"].forEach(k => addEventListener(k, open, true));
  const miu = (times, sleepy) => { if (!MIU || talking || asked) return; asked = true; open();
    Promise.all([voice, mouth.resume()]).then(([v]) => { asked = false; if (document.hidden) return; duck(true);
      let t = mouth.currentTime + .03; said = [];   // the recording begins with half a second of quiet: the first time he answers sooner
      for (let i = 0; i < times; i++) { const s = mouth.createBufferSource(), g = mouth.createGain(), skip = i ? 0 : .38; s.buffer = v; g.gain.value = MIU_LOUD * (i ? .85 + Math.random() * .15 : 1); s.connect(g);
        if (sleepy) { const f = mouth.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2100; f.Q.value = .3; s.playbackRate.value = .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(MIU_LOUD * .36, t + .25); g.connect(f); f.connect(way); } else g.connect(way);   // petted in his sleep: softer, slower, lower, half under the blanket
        s.start(t, skip); said.push(s); t += PACE - skip + Math.random() * .2; }
      said[said.length - 1].onended = () => { said = []; duck(false); }; }, () => { asked = false; }); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) shush(); });
  const hold = yes => { if (held === yes) return; held = yes; if (yes) { hush(); setTimeout(show, 900); } else if (on && ctx) play(); };   // the radio asks for silence
  return { hold, show, fx(name) { if (name === "miu") miu(1); else if (name === "sleepy") miu(1, true); else if (name === "called") miu(Math.random() < .5 ? 2 : 3); else if (heard()) FX[name]?.(ctx.currentTime + .01); }, band, bar, songs };
})();
