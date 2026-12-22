/* Draws the moving project pictures from scenes.js, shared by the main page and the project pages. */
const attachScene = (() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const onView = (el, fn, o = {}) => { const io = new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting, e)), o); io.observe(el); return io };
const fit = c => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h] };
/* ------------------------------------------------ moving pictures: only the ones on screen are drawn */
const live = new Set(); let run = 0;
function paint(s, now) { const [g, w, h] = fit(s.c); if (!w) return; g.save(); const k = Math.min(w / 360, h / 170) * 1.0; g.translate((w - 360 * k) / 2, (h - 170 * k) / 2); g.scale(k, k); SCENES[s.id](g, calm ? 5.3 : (now - s.t0) / 1000, s.p); g.restore() }
function loop(now) { if (!live.size) { run = 0; return } run = requestAnimationFrame(loop); for (const s of live) { if (!s.p.on && now - s.last < 30) continue; s.last = now; const p = s.p, q = s.to; p.x += (q.x - p.x) * .16; p.y += (q.y - p.y) * .16; p.on += (q.on - p.on) * .16; if (p.on < .01) p.on = 0; paint(s, now) } }
function scene(c, id, box) {
  const s = { c, id, p: { x: .5, y: .5, on: 0 }, to: { x: .5, y: .5, on: 0 }, t0: performance.now() - 2600 - (id.length * 731) % 1900, last: 0 };
  onView(c, v => { if (v && calm) paint(s, 0); else if (v) { live.add(s); if (!run) run = requestAnimationFrame(loop) } else live.delete(s) }, { rootMargin: '60px' });
  box.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); s.to = { x: clamp((e.clientX - r.left) / r.width, 0, 1), y: clamp((e.clientY - r.top) / r.height, 0, 1), on: 1 }; if (calm) { s.p = { ...s.to }; paint(s, 0) } });
  box.addEventListener('pointerleave', () => { s.to = { x: .5, y: .5, on: 0 } }); return s;
}
return scene;
})();
