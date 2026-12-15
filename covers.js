// Live record covers: each release gets its own vinyl design and motion, and the spin, bars and glow follow the music that is actually playing.
import { fx, bedLevel } from "./fx.js";
const THEMES = {   // vinyl look, base spin (degrees per frame), how strongly the level speeds it up
  oshikaar: ["ember", 3.4, 7], "california-kokhe": ["psy", 1.9, 5], "krishno-pokhho": ["gold", 1.3, 4], niraala: ["moon", 0.6, 3], dhon: ["violet", 1.5, 5],
};
const cards = [];
document.querySelectorAll(".release").forEach((r) => {
  const id = r.id.replace(/^rel-/, ""), t = THEMES[id] || ["moon", 1, 4], cover = r.querySelector(".cover"); if (!cover) return;
  r.dataset.vinyl = t[0];
  const disc = document.createElement("div"); disc.className = "disc";
  const arm = document.createElement("div"); arm.className = "arm";
  const pt = document.createElement("div"); pt.className = "pt"; for (let i = 0; i < 6; i++) pt.append(document.createElement("i"));
  cover.prepend(pt, disc, arm);
  cards.push({ r, cover, disc, bars: [...cover.querySelectorAll(".eq i")], base: t[1], gain: t[2], rot: Math.random() * 360 });
});
let last = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  if (!fx.motion || ts - last < 30) return; last = ts;
  const lv = Math.max(fx.level || 0, bedLevel()), live = fx.sound && lv > 0.02;
  for (const c of cards) {
    const playing = c.r.classList.contains("playing"), l = live ? lv : 0;
    c.rot = (c.rot + c.base * (playing ? 2 : 1) * (1 + l * c.gain)) % 360;
    c.cover.style.setProperty("--rot", c.rot.toFixed(1) + "deg"); c.cover.style.setProperty("--lv", l.toFixed(2));
    c.cover.classList.toggle("sync", live);
    if (live) c.bars.forEach((b, i) => { b.style.height = (14 + 86 * Math.min(1, l * 1.6) * (0.5 + 0.5 * Math.sin(ts / 140 + i * 0.9))).toFixed(0) + "%"; });
    else if (c.cover.dataset.was) c.bars.forEach((b) => (b.style.height = ""));
    c.cover.dataset.was = live ? "1" : "";
  }
}
requestAnimationFrame(frame);
