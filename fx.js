// Subtle extras: comets, drones, missiles and line-art instruments, plus a tiny synth. Canvas and Web Audio only, no network.
export const fx = { tension: 0.25, level: 0, sound: false, motion: true, turned: 0, px: 0, py: 0, ripple() {} };
const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
let hd = [], hc = [], ms = [], fl = [], pd = [], pc = [];
addEventListener("pointermove", (e) => { fx.px = e.clientX / innerWidth - 0.5; fx.py = e.clientY / innerHeight - 0.5; });

function comet(c, x, y, a, l, k, d, col) {
  const tx = x - Math.cos(a) * l, ty = y - Math.sin(a) * l, g = c.createLinearGradient(x, y, tx, ty);
  g.addColorStop(0, `rgba(255,255,255,${0.9 * k})`); g.addColorStop(0.3, `rgba(${col},${0.4 * k})`); g.addColorStop(1, `rgba(${col},0)`);
  c.strokeStyle = g; c.lineWidth = 2.2 * d; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke();
  c.fillStyle = `rgba(255,255,255,${k})`; c.shadowColor = `rgb(${col})`; c.shadowBlur = 14 * d; c.beginPath(); c.arc(x, y, 2.4 * d, 0, TAU); c.fill(); c.shadowBlur = 0;
}
function drone(c, x, y, s, t, a, d) {
  c.save(); c.translate(x, y); c.scale(s * d, s * d); c.globalAlpha = a; c.strokeStyle = c.fillStyle = "#d5dbf0"; c.lineWidth = 1.2;
  c.beginPath(); c.rect(-6, -2, 12, 4); c.moveTo(-6, -2); c.lineTo(-13, -6); c.moveTo(6, -2); c.lineTo(13, -6); c.stroke();
  [-13, 13].forEach((rx) => { c.beginPath(); c.ellipse(rx, -7, 7 * Math.abs(Math.cos(t * 0.8 + rx)), 1.3, 0, 0, TAU); c.fill(); });
  if ((t >> 5) & 1) { c.fillStyle = c.shadowColor = "#ff4a4a"; c.shadowBlur = 8; c.beginPath(); c.arc(0, 3.5, 1.7, 0, TAU); c.fill(); }
  c.restore();
}

// Hero layer: drones (click one to turn it into music), a rare missile, comets. Calm by default, busier with the slider.
let seeded = false;
export function heroFx(c, w, h, d, t, col, on) {
  const hz = h * 0.62, k = fx.tension;
  if (!seeded && w > 1) { seeded = true; hd.push({ x: w * 0.22, y: 0.3 * hz, v: 0.45 * d, p: 1, s: 1.1 }); hc.push({ x: w * 0.55, y: 0.06 * h, a: 2.65, v: 2.2 * d }); }   // something is already moving when the page opens
  if (on) {
    if (hd.length < 1 + k * 4 && Math.random() < 0.004 + k * 0.006) hd.push({ x: -20 * d, y: rnd(0.08, 0.5) * hz, v: rnd(0.3, 0.7) * d, p: rnd(0, 6), s: rnd(0.8, 1.2) }), sfx("hum", -0.8);
    if (!ms.length && Math.random() < 0.0004 + k * 0.003) ms.push({ x: rnd(0.05, 0.4) * w, y: 0.05 * h, vx: 3.4 * d, vy: 1.3 * d }), sfx("missile", -0.4);
    if (hc.length < 1 && Math.random() < 0.005) hc.push({ x: rnd(0.3, 1) * w, y: rnd(0.02, 0.2) * h, a: rnd(2.5, 2.9), v: 2.4 * d }), sfx("whoosh", 0.4);
  }
  hc = hc.filter((o) => { if (on) { o.x += Math.cos(o.a) * o.v; o.y += Math.sin(o.a) * o.v; } comet(c, o.x, o.y, o.a, 150 * d, 0.8, d, col); return o.x > -160 * d && o.y < hz; });
  hd = hd.filter((o) => { if (on) o.x += o.v; o.dy = o.y + Math.sin(t / 40 + o.p) * 5 * d; drone(c, o.x, o.dy, o.s, t, 0.6, d); return o.x < w + 30 * d; });
  ms = ms.filter((m) => {
    if (on) { m.x += m.vx; m.y += m.vy; }
    const a = Math.atan2(m.vy, m.vx), tx = m.x - Math.cos(a) * 80 * d, ty = m.y - Math.sin(a) * 80 * d, g = c.createLinearGradient(m.x, m.y, tx, ty);
    g.addColorStop(0, "rgba(255,190,120,.7)"); g.addColorStop(1, "rgba(255,120,60,0)");
    c.strokeStyle = g; c.lineWidth = 2 * d; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(tx, ty); c.stroke();
    c.fillStyle = "rgba(255,230,200,.8)"; c.beginPath(); c.arc(m.x, m.y, 2 * d, 0, TAU); c.fill();
    if (m.y >= hz) { fl.push({ x: m.x, y: hz, r: 0 }); fx.ripple(m.x, hz + 12 * d); sfx("thud", m.x / w * 2 - 1); return false; }
    return m.x < w;
  });
  fl = fl.filter((f) => {
    if (!on) return false; f.r += 1.2 * d;
    const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r); g.addColorStop(0, `rgba(255,200,140,${Math.max(0, 0.5 - f.r / (80 * d))})`); g.addColorStop(1, "rgba(255,120,60,0)");
    c.fillStyle = g; c.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2); return f.r < 40 * d;
  });
}
export function hit(x, y, d) { const i = hd.findIndex((o) => Math.hypot(o.x - x, (o.dy ?? o.y) - y) < 26 * d * o.s); if (i < 0) return false; hd.splice(i, 1); return true; }
export function launch(x, y, d) { if (hc.length < 4) { hc.push({ x, y, a: rnd(2.4, 2.9), v: 3.2 * d }); sfx("whoosh", Math.max(-1, Math.min(1, x / (innerWidth * d) * 2 - 1))); } }

// Page layer: faint line-art instruments, a couple of far-off drones and the odd comet, behind the content.
const SHAPES = {
  guitar: (c) => { c.moveTo(24, 40); c.ellipse(0, 40, 24, 28, 0, 0, TAU); c.moveTo(17, 8); c.ellipse(0, 8, 17, 18, 0, 0, TAU); c.rect(-3, -72, 6, 64); c.rect(-6, -86, 12, 14); c.moveTo(7, 40); c.arc(0, 40, 7, 0, TAU); },
  drum: (c) => { c.moveTo(34, 0); c.ellipse(0, 0, 34, 10, 0, 0, TAU); c.moveTo(-34, 0); c.lineTo(-34, 34); c.moveTo(34, 0); c.lineTo(34, 34); c.moveTo(34, 34); c.ellipse(0, 34, 34, 10, 0, 0, Math.PI); c.moveTo(-22, -34); c.lineTo(10, -8); c.moveTo(22, -34); c.lineTo(-10, -8); },
  flute: (c) => { c.rect(-70, -4, 140, 8); for (let x = -30; x <= 40; x += 14) { c.moveTo(x + 2.5, 0); c.arc(x, 0, 2.5, 0, TAU); } c.moveTo(-58, -4); c.lineTo(-58, -9); c.lineTo(-48, -9); c.lineTo(-48, -4); },
};
const INST = [["guitar", 0.05, 0.55, -0.6, 1.2], ["drum", 0.94, 0.78, 0.2, 1.1], ["flute", 0.92, 0.22, 0.9, 1.3]];
export function pageFx(c, w, h, d, t, col, on) {
  if (on) {
    if (pd.length < 1 + fx.tension * 2 && Math.random() < 0.0015) pd.push({ x: -20 * d, y: rnd(0.15, 0.85) * h, v: rnd(0.25, 0.5) * d, p: rnd(0, 6) });
    if (!pc.length && Math.random() < 0.0015) pc.push({ x: rnd(0.4, 1) * w, y: -10 * d, a: rnd(1.9, 2.4), v: 1.6 * d });
  }
  c.save(); c.strokeStyle = `rgba(${col},.17)`; c.lineWidth = 1.5;
  INST.forEach(([k, x, y, r, s], i) => {
    c.save(); c.translate(x * w - fx.px * 30 * d * (i + 1) * 0.6, y * h + Math.sin(t / 180 + i * 2) * 12 * d - fx.py * 24 * d); c.rotate(r + Math.sin(t / 300 + i) * 0.15); c.scale(s * d, s * d);
    c.beginPath(); SHAPES[k](c); c.stroke(); c.restore();
  });
  c.restore();
  pd = pd.filter((o) => { if (on) o.x += o.v; drone(c, o.x - fx.px * 30 * d, o.y + Math.sin(t / 60 + o.p) * 6 * d, 0.8, t, 0.16 + fx.tension * 0.12, d); return o.x < w + 30 * d; });
  pc = pc.filter((o) => { if (on) { o.x += Math.cos(o.a) * o.v; o.y += Math.sin(o.a) * o.v; } comet(c, o.x, o.y, o.a, 110 * d, 0.3, d, col); return o.y < h + 20 * d; });
}

// Tiny synth: notes on click and a generated vibe loop on the song cards. The loop is not the song itself.
const SCALES = { ember: [0, 3, 5, 7, 10], moonlit: [0, 2, 4, 7, 9], psychedelic: [0, 2, 3, 7, 8], gold: [0, 2, 4, 7, 9] };
let scale = SCALES.moonlit, ac, master, an, buf, timer = 0, step = 0, deg = 2, playing = null;
const snd = document.getElementById("snd");
// Calm ambient bed: the jingle MP3 at audio/ambient.mp3 loops very softly while Sound is on. The short generated jingle is gone, so nothing plays for 2-3 seconds and stops.
const BED_VOL = 0.4;   // loudness of the ambient track; lower this number to make it quieter (0.2 is about half as loud again)
const BED_DUCK = 0.12; // level while a song-card loop plays
const bed = new Audio(); bed.loop = true; bed.preload = "auto"; bed.volume = 0; bed.src = "audio/ambient.mp3?v=17"; let bedOn = false, fade = 0;
function bedTo(v) { clearInterval(fade); fade = setInterval(() => { const d = v - bed.volume; if (Math.abs(d) < 0.02) { bed.volume = v; clearInterval(fade); } else bed.volume = Math.max(0, Math.min(1, bed.volume + Math.sign(d) * 0.02)); }, 100); }
function bedPlay() {
  bed.volume = 0; bedOn = true;
  bed.play().then(() => { if (!fx.sound) { bed.pause(); bedOn = false; return; } bedTo(BED_VOL); if (snd) snd.title = "Sound on"; })
    .catch((e) => { bedOn = false; if (snd) snd.title = "Ambient track could not play: " + (e && e.name || e); console.warn("ambient track failed:", e); });
}
// If the browser pauses the track by itself while Sound is on and the tab is visible, resume it.
bed.addEventListener("pause", () => { if (bedOn && fx.sound && !document.hidden && !bed.ended) setTimeout(() => { if (bedOn && fx.sound && bed.paused && !document.hidden) bed.play().catch(() => {}); }, 300); });
bed.addEventListener("error", () => { bedOn = false; if (snd) snd.title = "Ambient track audio/ambient.mp3 was not found on the site"; console.warn("audio/ambient.mp3 failed to load"); });
// Let the visuals read the ambient track's level. The track still goes straight to the speakers at the same volume.
let bedAn, bedBuf;
function tapBed() { if (bedAn || !ac) return; try { const n = ac.createMediaElementSource(bed); bedAn = ac.createAnalyser(); bedAn.fftSize = 256; bedBuf = new Uint8Array(256); n.connect(bedAn); bedAn.connect(ac.destination); } catch { bedAn = null; } }
export function bedLevel() { if (!bedAn || bed.paused || !fx.sound) return 0; bedAn.getByteTimeDomainData(bedBuf); let t = 0; for (const v of bedBuf) t += Math.abs(v - 128); return Math.min(1, t / bedBuf.length / 3); }
export const setScale = (m) => { scale = SCALES[m] || scale; };
function audio() {
  if (!ac) { try { ac = new AudioContext(); } catch { return null; } master = ac.createGain(); master.gain.value = 0.5; an = ac.createAnalyser(); an.fftSize = 256; buf = new Uint8Array(256); const cp = ac.createDynamicsCompressor(); master.connect(cp); cp.connect(an); an.connect(ac.destination); }
  if (ac.state === "suspended") ac.resume(); return ac;
}
export function tone(n, oct = 1, dur = 1.3, type = "triangle") {
  if (!fx.sound) return; const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), s = a.currentTime;
  o.type = type; o.frequency.value = 220 * 2 ** ((scale[n % scale.length] + 12 * (oct + Math.floor(n / scale.length))) / 12);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.5, s + 0.03); g.gain.exponentialRampToValueAtTime(0.001, s + dur);
  o.connect(g); g.connect(master); o.start(s); o.stop(s + dur + 0.05);
  const o2 = a.createOscillator(), g2 = a.createGain(); o2.type = "sine"; o2.frequency.value = o.frequency.value * 2; g2.gain.setValueAtTime(0.2, s); g2.gain.exponentialRampToValueAtTime(0.001, s + dur * 0.6);   // bright overtone so notes carry on laptop speakers
  o2.connect(g2); g2.connect(master); o2.start(s); o2.stop(s + dur);
}
// Quiet effects tied to the visuals: comet whoosh, drone hum, missile and its thud. They obey both the Sound and Motion buttons, and ambient ones are rate-limited.
let nb, last = 0;
function sfx(kind, pan = 0) {
  if (!fx.sound || !fx.motion || document.hidden) return; const a = audio(); if (!a) return;
  const s = a.currentTime; if (kind !== "thud") { if (s - last < 2.5) return; last = s; }
  const g = a.createGain(), f = a.createBiquadFilter(), p = a.createStereoPanner(), hum = kind === "hum", th = kind === "thud", ms = kind === "missile";
  const dur = hum ? 2.4 : th ? 1 : ms ? 2 : 1.6, pk = hum ? 0.45 : th ? 1 : ms ? 0.9 : 0.8; let src; p.pan.value = pan;
  if (hum || th) { src = a.createOscillator(); src.type = hum ? "sawtooth" : "sine"; src.frequency.setValueAtTime(hum ? 140 : 120, s); if (th) src.frequency.exponentialRampToValueAtTime(48, s + dur); f.type = "lowpass"; f.frequency.value = hum ? 700 : 320; }
  else {
    if (!nb) { nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    src = a.createBufferSource(); src.buffer = nb; f.type = "bandpass"; f.Q.value = 0.9; f.frequency.setValueAtTime(ms ? 3000 : 2400, s); f.frequency.exponentialRampToValueAtTime(ms ? 300 : 500, s + dur);
  }
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(pk, s + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0005, s + dur);
  src.connect(f); f.connect(g); g.connect(p); p.connect(master); src.start(s); src.stop(s + dur + 0.1);
}
// The generated bell jingle was replaced by the ambient MP3 bed; kept as a no-op so other files can still import it.
export function jingle() {}
export const chord = () => [2, 4, 6].forEach((n, i) => setTimeout(() => tone(n, 1, 1.6), i * 90));
export function measure() { if (!an || !fx.sound) { fx.level *= 0.9; return; } an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) s += Math.abs(v - 128); fx.level = Math.min(1, s / buf.length / 14); }
function stopCards() { clearInterval(timer); if (bedOn && fx.sound) bedTo(BED_VOL); if (playing) { playing.classList.remove("playing"); playing.querySelector(".play").textContent = "▶"; playing = null; } }
export function setSound(on) {
  fx.sound = on; if (on) { audio(); tapBed(); bedPlay(); } else { stopCards(); clearInterval(fade); bed.pause(); bed.volume = 0; bedOn = false; if (ac) ac.suspend(); }   // Off cuts every sound at once
  snd.setAttribute("aria-pressed", String(on)); snd.textContent = "Sound: " + (on ? "On" : "Off");
}
snd.addEventListener("click", () => setSound(!fx.sound));
document.querySelectorAll(".release").forEach((r) => {
  const b = document.createElement("button"); b.className = "play"; b.type = "button"; b.textContent = "▶";
  b.title = "Play a generated vibe loop (not the song itself)"; b.setAttribute("aria-label", "Play a generated vibe loop, not the song itself");
  r.querySelector(".cover").append(b);
  b.addEventListener("click", () => {
    const was = playing === r; stopCards(); if (was) return;
    if (!fx.sound) setSound(true);
    playing = r; r.classList.add("playing"); b.textContent = "❚❚"; if (bedOn) bedTo(BED_DUCK);
    if (r.id === "rel-oshikaar") dispatchEvent(new CustomEvent("mw-atmosphere", { detail: "ember" }));
    timer = setInterval(() => { deg = Math.max(0, Math.min(9, deg + Math.round(rnd(-2, 2)))); if (Math.random() < 0.8) tone(deg); if (step++ % 4 === 0) tone(0, -1, 2.4, "sine"); }, 340);
  });
});

// Pause the audio engine while the tab is hidden, so a background tab costs nothing.
document.addEventListener("visibilitychange", () => { if (ac) { if (document.hidden) ac.suspend(); else if (fx.sound) ac.resume(); } if (document.hidden) bed.pause(); else if (bedOn && fx.sound) bed.play().catch(() => {}); });
