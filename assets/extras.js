/* Interactive parts added to the portfolio: moving project pictures, project window, search, RF lab, board views. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), bell = x => Math.exp(-(x * x));
const onView = (el, fn, o = {}) => { const io = new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting, e)), o); io.observe(el); return io };
const morph = fn => (document.startViewTransition && !calm) ? document.startViewTransition(fn).ready.catch(() => {}) : (fn(), null);
const fit = c => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h] };

const cards = $$('.proj'); cards.forEach(c => attachScene($('canvas', c), c.dataset.id, $('.scene', c)));

/* ------------------------------------------------ filter, search and show all */
const norm = v => v.toLowerCase().replace(/[₀-₉]/g, c => c.charCodeAt(0) - 8320).normalize('NFKD').replace(/[\u0300-\u036f\s_–—-]+/g, '');
const cname = Object.fromEntries(CATEGORIES.map(c => [c.id, c.label])), hay = PROJECTS.map(p => norm([p.title, p.desc, p.date, p.status, p.tools.join(' '), cname[p.cat], p.en || ''].join(' ')));
let cat = 'all', open = false, ev = ''; const FIRST = innerWidth <= 640 ? 6 : 12, proof = p => ({ '': 1, pdf: p.pdfs, demo: DEMOS[p.id] || p.id === 'tinyml', meas: /measured|probing/i.test(p.en ? p.en : p.status) })[ev];
function apply(first) {
  const q = $('#pq').value, whole = norm(q), words = q.trim().split(/\s+/).map(norm).filter(Boolean), browse = cat === 'all' && !whole && !ev; let n = 0, total = 0;
  cards.forEach((c, i) => { const hit = proof(PROJECTS[i]) && (cat === 'all' || c.dataset.cat === cat) && (hay[i].includes(whole) || words.every(w => hay[i].includes(w))), s = hit && (!browse || open || n < FIRST); if (hit) total++; if (s) n++; c.classList.toggle('hide', !s); if (s && !first) c.classList.add('in'); c.style.viewTransitionName = s && n <= 12 ? 'c-' + c.dataset.id : 'none' });
  $('#pn').textContent = !total ? 'No projects match. Try another word or choose All.' : n < total ? `Showing ${n} of ${total}` : `${total} ${total === 1 ? 'project' : 'projects'}`;
  const a = $('#pAll'); a.hidden = !browse; a.textContent = open ? 'Show fewer projects' : `Show all ${total} projects`; a.setAttribute('aria-expanded', open);
  $$('#projChips .chip').forEach(b => { const on = b.dataset.cat === cat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) });
}
$('#projChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) morph(() => { cat = b.dataset.cat; apply() }) });
$('#pq').addEventListener('input', () => apply()); $$('.ev button').forEach(b => b.addEventListener('click', () => morph(() => { ev = ev === b.dataset.e ? '' : b.dataset.e; $$('.ev button').forEach(x => x.setAttribute('aria-pressed', x.dataset.e === ev)); apply() }))); $('#pAll').addEventListener('click', () => { morph(() => { open = !open; apply() }); if (!open) $('.proj-find').scrollIntoView({ behavior: 'auto', block: 'center' }) });
$$('[data-total]').forEach(e => e.dataset.count = PROJECTS.length); apply(true);

/* ------------------------------------------------ cards: switch between the moving picture and the real photo or result */
document.addEventListener('click', e => { const b = e.target.closest('.vt button'); if (!b) return; const c = b.closest('.proj'), real = b.dataset.v === 'real', im = $('.shot', c); if (real && !im.src) im.src = im.dataset.src; c.classList.toggle('real', real); $$('.vt button', c).forEach(x => x.setAttribute('aria-pressed', x === b)) });
/* the picture you open grows into the header of the project page */
document.addEventListener('click', e => { const s = e.target.closest('.scene'); if (s && !calm) { $$('.proj').forEach(c => c.style.viewTransitionName = 'none'); s.style.viewTransitionName = 'pic' } });
addEventListener('pageshow', e => { if (e.persisted) $$('.scene').forEach(s => s.style.viewTransitionName = '') });
const openProject = id => { location.href = withLang('project.html#' + id) };

/* ------------------------------------------------ opening: an RF carrier runs under the text; the pointer moves its envelope */
(() => {
  const hero = $('.hero'), c = $('#carrier'); let x = .62, to = .62, y = .5, ty = .5, vis = false, t = 0, last = 0;
  function draw() { const [g, w, h] = fit(c), m = h * .5; for (const [f, a, col, lw, sp] of [[.021, .55, 'rgba(77,163,255,.32)', 1.6, 1.3], [.034, .8, 'rgba(154,209,255,.42)', 1.6, 2.1], [.05, 1, 'rgba(255,184,77,.75)', 1.8, 3.2]]) { g.beginPath(); for (let i = 0; i <= w; i += 3) { const u = i / w - x, env = .1 + .9 * Math.exp(-u * u * 26); g.lineTo(i, m + Math.sin(i * f * (1 + (.5 - y) * .7) - t * sp) * env * a * h * .4) } g.strokeStyle = col; g.lineWidth = lw; g.stroke() } }
  const loop = n => { if (!vis) return; requestAnimationFrame(loop); if (n - last < 24) return; const d = Math.min(.05, (n - last) / 1000); last = n; t += d; x += (to - x) * .06; y += (ty - y) * .06; draw() };
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); to = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height }); onView(c, v => { const was = vis; vis = v && !calm; if (vis && !was) requestAnimationFrame(loop); else if (v) draw() });
})();

/* ------------------------------------------------ opening: look closer at parts of the real board */
(() => {
  const mv = $('#hero3d'), box = $('#spots'), cap = $('#rigCap'), V = [['STM32', '-20deg 72deg 150m', '108.6m 93m 6m', 'RUNS THE SENSING, HEATERS AND TELEMETRY'], ['Sensors', '26deg 74deg 135m', '141m 90m 2m', '24-BIT CONVERTERS FOR TEMPERATURE SENSORS'], ['Heaters', '200deg 76deg 150m', '128m 50m -4m', 'MOSFETS THAT SWITCH THE HEATERS'], ['Header', '306deg 62deg 190m', '90m 77m 4m', 'PC/104 LINK TO THE POWER BOARD']]; if (!mv) return; let base;
  box.innerHTML = V.map((v, i) => `<button type="button" data-i="${i}" aria-pressed="false">${v[0]}</button>`).join('') + '<button type="button" data-i="-1" aria-pressed="true">Whole board</button>';
  mv.addEventListener('load', () => { base = cap.textContent; box.classList.add('on'); mv.setAttribute('min-camera-orbit', 'auto auto 20m') }, { once: true });
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = V[b.dataset.i]; $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b)); mv.resetTurntableRotation && mv.resetTurntableRotation(0); if (v) { mv.removeAttribute('auto-rotate'); mv.cameraOrbit = v[1]; mv.cameraTarget = v[2]; cap.textContent = v[3] } else { mv.cameraOrbit = '-28deg 75deg auto'; mv.cameraTarget = 'auto auto auto'; if (!calm) mv.setAttribute('auto-rotate', ''); cap.textContent = base } });
})();

/* ------------------------------------------------ click anywhere on the background to send a radio pulse */
if (!calm) document.addEventListener('click', e => { if (e.target.closest('a,button,input,label,svg,iframe,model-viewer,.lab')) return; const i = document.createElement('i'); i.className = 'ping'; i.style.left = e.clientX + 'px'; i.style.top = e.clientY + 'px'; document.body.append(i); setTimeout(() => i.remove(), 1700) });

/* ------------------------------------------------ research website preview, loaded when it comes near */
if (innerWidth >= 760) { const f = $('#rlw'), io = onView(f, v => { if (v) { io.disconnect(); if (!f.src) f.src = withLang(f.dataset.src) } }, { rootMargin: '400px' }) }

/* ------------------------------------------------ signal chain: my projects in the order a radio receiver uses them.
   Point at a stage: the screen shows the waveform going in and coming out. Each output is the next stage's input. */
(() => {
  const box = $('#stages'), svg = $('#wires'), cv = $('#scope'), cap = $('#scapt'), S = [
    { k: 'ant', id: 'patch', n: 'Antenna', p: 'Patch antenna', i: 'two radio waves', o: 'a messy mix', t: 'Catches the wanted signal, along with a stronger radio nearby and some noise.', h: 'I tuned the patch shape and feed line in Keysight ADS. The simulated match went from −6.37 to −36.50 dB.' },
    { k: 'filt', id: 'diplexer', n: 'Filter', p: 'Diplexer', i: 'a messy mix', o: 'clean but weak', t: 'Blocks the stronger radio, so only the wanted signal is left.', h: 'I designed two filters in ADS, one for each band, and compared the simulation with measurements.' },
    { k: 'mat', id: 'match', n: 'Matching', p: 'LC network', i: 'clean but weak', o: 'almost no loss', t: 'Lets nearly all of the signal into the amplifier. Without it, much of the signal bounces back.', h: 'We designed a coil and capacitor network that brings the load to about 50 Ω at 1 GHz in simulation.' },
    { k: 'lna', id: 'lna', n: 'Low-noise amplifier', p: '18.8 dB', i: 'weak', o: 'strong', t: 'Makes the wave almost 9 times taller and adds very little noise.', h: 'I tuned the bias and matching of the transistors. The simulation gave 18.82 dB of gain and a 2.32 dB noise figure.' },
    { k: 'mix', id: 'mixer', n: 'Mixer', p: 'Switching mixer', i: 'fast', o: 'slow', t: 'Slows the wave down so it can be measured. The message in it stays the same.', h: 'We compared ideal switches with real transistors. The simulated gain fell from 10.06 to about 6.69 dB.' },
    { k: 'adc', id: 'mixed', n: 'Digitize', p: 'Mixed-signal PCB', i: 'a smooth wave', o: 'numbers', t: 'Measures the slow wave at regular points and writes each one as a number.', h: 'As a hardware design engineer at LEOS, I designed boards that keep digital noise away from the converters.' },
    { k: 'dem', id: 'wireless', n: 'Demodulate', p: 'QAM and OFDM', i: 'numbers', o: 'bits', t: 'Matches the numbers to one of 16 points. Each point stands for 4 bits.', h: 'We simulated QPSK and 16-QAM at the same bit rate. The second needed half the bandwidth.' },
    { k: 'ctl', id: 'meshcore', n: 'Controller', p: 'LoRa gateway', i: 'bits', o: 'a checked packet', t: 'Puts the bits back into a packet, checks it for damage and passes it on.', h: 'I wrote C code that reads and forwards radio packets, and ran 58 checks on captured packets.' },
    { k: 'osc', id: 'vco24', n: 'Oscillator', p: '2.45 GHz LC oscillator', f: 'Feeds the power divider', i: 'steady supply', o: 'a steady wave', t: 'Makes the wave that the mixer needs to slow the signal down.', h: 'We sized the circuit so that it starts by itself, and tuned it near 2.45 GHz in simulation.' },
    { k: 'div', id: 'wilkinson', n: 'Power divider', p: 'Wilkinson divider', f: 'Feeds the mixer', i: 'one wave', o: 'two equal waves', t: 'Splits the oscillator’s wave into two equal parts that don’t disturb each other.', h: 'We built two on FR4 and measured them. The straight one gave 43.1 dB of isolation.' },
    { k: 'pwr', id: 'buck', n: 'Power supply', p: 'Buck–boost converter', f: 'Powers every stage', i: 'uneven supply', o: 'steady supply', t: 'Turns an uneven supply into the steady voltage that every stage runs on.', h: 'At LEOS, I chose the inductor, designed the control loop and checked the heat.' },
    { k: 'res', id: 'vco80', n: '80 GHz research', p: 'TIMA Laboratory, ongoing', f: 'The next step for the oscillator', i: '2.45 GHz', o: '80 GHz', t: 'Takes the same kind of oscillator to 80 GHz, a wave about 33 times faster.', h: 'At TIMA, I compare three kinds of simulation to study how it starts and tunes.' }],
    WIRE = [['ant', 'filt'], ['filt', 'mat'], ['mat', 'lna'], ['lna', 'mix'], ['mix', 'adc'], ['adc', 'dem'], ['dem', 'ctl'], ['osc', 'div'], ['div', 'mix'], ['res', 'osc']], PATH = 8;
  box.insertAdjacentHTML('beforeend', S.map((s, i) => `<a class="stg g-${s.k}" data-i="${i}" href="project.html#${s.id}"><canvas></canvas><b>${i < PATH ? `<i>${i + 1}</i>` : ''}<span>${s.n}</span></b><small>${s.p}</small></a>`).join(''));
  const PH = innerWidth <= 640, els = $$('.stg', box), by = k => els[S.findIndex(s => s.k === k)]; els.forEach((e, i) => attachScene($('canvas', e), S[i].id, e));
  /* phones: the stages become one row to swipe, with the waveform right under it */
  const strip = document.createElement('div'); let mute = 0;
  const centre = (i, smooth) => { const e = els[i]; mute = performance.now() + 700; strip.scrollTo({ left: e.offsetLeft - (strip.clientWidth - e.offsetWidth) / 2, behavior: smooth && !calm ? 'smooth' : 'auto' }) };
  if (PH) {
    box.classList.add('ph'); strip.className = 'strip'; els.forEach((e, i) => { strip.append(e); if (i < PATH - 1) strip.insertAdjacentHTML('beforeend', '<i class="ar" aria-hidden="true"></i>') }); box.prepend(strip);
    strip.addEventListener('touchstart', () => hold = 9e15, { passive: true });
    strip.addEventListener('scroll', () => { if (performance.now() < mute) return; const m = strip.scrollLeft + strip.clientWidth / 2; let b = 0; els.forEach((e, i) => { if (Math.abs(e.offsetLeft + e.offsetWidth / 2 - m) < Math.abs(els[b].offsetLeft + els[b].offsetWidth / 2 - m)) b = i }); pick(b) }, { passive: true });
    els.forEach((e, i) => e.addEventListener('click', v => { if (i !== on || !e.dataset.seen) { v.preventDefault(); hold = 9e15; e.dataset.seen = 1; pick(i); centre(i, true) } }));
  }
  function wires() {
    const r = box.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); if (innerWidth < 1000) { svg.innerHTML = ''; return }
    svg.innerHTML = WIRE.map(([a, b]) => { const p = by(a).getBoundingClientRect(), q = by(b).getBoundingClientRect(), h = Math.abs(p.top - q.top) < 20, dn = q.top > p.top, y = (dn ? q.top : q.bottom) - r.top, d = h ? `M${p.right - r.left} ${p.top - r.top + p.height / 2}H${q.left - r.left}` : `M${p.left - r.left + p.width / 2} ${(dn ? p.bottom : p.top) - r.top}V${y}`, x2 = h ? q.left - r.left : p.left - r.left + p.width / 2, y2 = h ? p.top - r.top + p.height / 2 : y, am = ['osc', 'div', 'res'].includes(a) ? ' am' : '', tip = h ? `M${x2 - 9} ${y2 - 6}L${x2} ${y2}L${x2 - 9} ${y2 + 6}` : `M${x2 - 6} ${y2 + (dn ? -9 : 9)}L${x2} ${y2}L${x2 + 6} ${y2 + (dn ? -9 : 9)}`;
      return `<path d="${d}" class="w${am}${a === 'res' ? ' dash' : ''}"/><path d="${tip}" class="w${am}"/>${calm ? '' : `<circle r="4" class="${am}"><animateMotion dur="1.3s" repeatCount="indefinite" path="${d}"/></circle>`}` }).join('');
  }
  /* the waveform between stages; x runs along the wire, h is the screen height */
  const N = Math.sin, BL = '#9AD1FF', AM = '#FFB84D', RD = '#FF8A8A', GN = '#5BE3A5', rn = n => { const v = N(n * 127.1) * 43758.5453; return v - Math.floor(v) }, nz = (x, t) => rn(Math.floor(x / 2) + Math.floor(t * 18) * 3.1) - .5;
  const env = (x, t) => .76 + .24 * N((x - 20 * t) * .045), fast = (x, t) => N(x * .3 - t * 6) * env(x, t), slow = (x, t) => N(x * .05 - t) * env(x, t), big = (x, t) => N(x * .15 - t * 5), sine = (x, t) => N(x * .13 - t * 7);
  const line = (g, a, b, m, f, c, lw = 2.4, s = 1.5) => { g.beginPath(); for (let x = a; x <= b; x += s) g.lineTo(x, m - f(x)); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke() };
  const lab = (g, s, x, y, c, al, z, w = 600) => { g.font = `${w} ${z}px "Instrument Sans",sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y) };
  const X = {
    mess: (g, a, b, m, h, t, c) => line(g, a, b, m, x => h * (.04 * fast(x, t) + .22 * big(x, t) + .07 * nz(x, t)), c, 2),
    weak: (g, a, b, m, h, t, c) => line(g, a, b, m, x => h * (.04 * fast(x, t) + .005 * nz(x, t)), c),
    strong: (g, a, b, m, h, t, c) => line(g, a, b, m, x => h * (.35 * fast(x, t) + .03 * nz(x, t)), c, 2.6),
    slow: (g, a, b, m, h, t, c) => line(g, a, b, m, x => h * .36 * slow(x, t), c, 3),
    nums: (g, a, b, m, h, t, c) => { line(g, a, b, m, x => h * .36 * slow(x, t), 'rgba(154,209,255,.25)', 1.4); const q = h * .06; g.strokeStyle = 'rgba(154,209,255,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, m); g.lineTo(b, m); g.stroke(); for (let x = a + 7; x < b; x += 15) { const v = Math.round(h * .36 * slow(x, t) / q) * q; g.strokeStyle = c; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, m); g.lineTo(x, m - v); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, m - v, 3.4, 0, 7); g.fill() } },
    bits: (g, a, b, m, h, t, c, A = .17, txt = true) => { const u = 26, o = t * 26, k0 = Math.floor((a + 0 - o) / u), z = Math.min(16, h * .085); g.save(); g.beginPath(); g.rect(a, 0, b - a, h * 3); g.clip(); g.beginPath(); for (let k = k0; k * u + o < b; k++) { const y = m - (rn(k) > .5 ? A : -A) * h; g.lineTo(k * u + o, y); g.lineTo(k * u + u + o, y) } g.strokeStyle = c; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(); if (txt) for (let k = k0; k * u + o < b; k++) { g.font = `700 ${z}px "JetBrains Mono",monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(rn(k) > .5 ? '1' : '0', k * u + u / 2 + o, m - (A + .075) * h) } g.restore() }
  };
  const D = {
    ant: [(g, a, b, m, h, t) => { line(g, a, b, m - h * .22, x => h * .04 * fast(x, t), BL); line(g, a, b, m + h * .14, x => h * .2 * big(x, t), RD, 2) }, X.mess],
    filt: [X.mess, X.weak],
    mat: [X.weak, X.weak],
    lna: [X.weak, X.strong], mix: [X.strong, X.slow], adc: [X.slow, X.nums],
    dem: [X.nums, (g, a, b, m, h, t, c) => { const s = Math.min(h * .125, (b - a) / 5), cx = (a + b) / 2, cy = m - h * .13, k = Math.floor(t * 2), o = Math.floor(rn(k) * 16); for (let i = 0; i < 16; i++) { const x = cx + (i % 4 - 1.5) * s, y = cy + (Math.floor(i / 4) - 1.5) * s; for (let j = 0; j < 3; j++) { g.fillStyle = i === o ? c : 'rgba(77,163,255,.8)'; g.beginPath(); g.arc(x + (rn(i * 7 + j + k) - .5) * s * .4, y + (rn(i * 3 + j * 5 + k) - .5) * s * .4, 2.3, 0, 7); g.fill() } if (i === o) { g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, s * .42, 0, 7); g.stroke() } } X.bits(g, a, b, m + h * .32, h, t, c, .06, false) }],
    ctl: [X.bits, (g, a, b, m, h, t) => { const c = (t * .5) % 1.7, P = [['Start', 1, '#4DA3FF'], ['Info', 1, '#C79BFF'], ['Message', 1.9, BL], ['Check', 1.15, GN]], w = b - a, sm = w < 230, tot = P.reduce((q, p) => q + p[1], 0), bh = h * (sm ? .28 : .24); let x = a; P.forEach(([s, f, col], i) => { const ww = w * f / tot; g.globalAlpha = calm || c * 3.4 > i ? 1 : .18; g.fillStyle = col; g.beginPath(); g.roundRect(x, m - bh / 2 - h * .06, ww - 4, bh, 6); g.fill(); if (!sm) lab(g, tr(s), x + (ww - 4) / 2, m - h * .06, '#081631', 'center', Math.min(13, ww * .22), 700); x += ww }); g.globalAlpha = calm ? 1 : clamp((c - 1.15) * 6, 0, 1); lab(g, tr('Packet is good'), (a + b) / 2, m + h * .19, GN, 'center', sm ? 13 : 16); g.globalAlpha = 1 }],
    osc: [(g, a, b, m) => line(g, a, b, m, () => 0, GN, 3), (g, a, b, m, h, t, c) => line(g, a, b, m, x => h * .34 * sine(x, t), c, 2.6)],
    div: [(g, a, b, m, h, t, c) => line(g, a, b, m, x => h * .34 * sine(x, t), c, 2.6), (g, a, b, m, h, t) => { line(g, a, b, m - h * .19, x => h * .15 * sine(x, t), AM); line(g, a, b, m + h * .19, x => h * .15 * sine(x, t), GN) }],
    pwr: [(g, a, b, m, h, t) => line(g, a, b, m, x => { const u = ((x / 46 - t * 1.2) % 1 + 1) % 1; return h * (.3 * (u < .5 ? u * 2 : 2 - u * 2) - .15 + .1 * N(x * .02 - t)) }, RD), (g, a, b, m) => line(g, a, b, m, () => 0, GN, 3.2)],
    res: [(g, a, b, m, h, t, c) => line(g, a, b, m, x => h * .3 * N(x * .045 - t * 2), c), (g, a, b, m, h, t, c) => line(g, a, b, m, x => h * .3 * N(x * 1.47 - t * 9), c, 1.3, .4)]
  };
  let on = 0, sw = 0, hold = 0, vis = false, last = 0;
  const write = () => { const s = S[on]; cap.innerHTML = `<b>${on < PATH ? `<i>${on + 1}</i>` : ''}<span>${s.n}</span>${s.f ? `<small>${s.f}</small>` : ''}</b><span>${s.t}</span><span class="how"><strong>How I did it:</strong> <span>${s.h}</span></span>${PH ? `<a class="xp-link" href="${withLang('project.html#' + s.id)}">See this project ↗</a>` : ''}` };
  const pick = (i, h) => { if (h) hold = performance.now() + h; if (i === on) return; on = i; sw = performance.now(); els.forEach((e, k) => e.classList.toggle('on', k === on)); write(); if (calm) frame(0) };
  function frame(n) {
    const [g, w, h] = fit(cv), t = calm ? 2.2 : n / 1000, k = calm ? 1 : Math.min(1, (n - sw) / 650), c = w / 2, sm = w < 480, m = h * .56, e = 1 - (1 - k) ** 2, s = S[on], a = sm ? 6 : 14, gap = sm ? 13 : 20;
    g.fillStyle = 'rgba(255,184,77,.06)'; g.fillRect(c, 0, w - c, h);
    g.strokeStyle = 'rgba(154,209,255,.08)'; g.lineWidth = 1; g.beginPath(); for (let x = .5; x < w; x += w / 10) { g.moveTo(x, 0); g.lineTo(x, h) } for (let y = .5; y < h; y += h / 6) { g.moveTo(0, y); g.lineTo(w, y) } g.stroke();
    /* the signal sweeps in from the left, passes the stage, and comes out changed */
    g.save(); g.beginPath(); g.rect(0, 0, w * e, h); g.clip();
    D[s.k][0](g, a, c - gap, m, h, t, BL); if (s.k === 'mat') { g.setLineDash([4, 4]); line(g, c + gap, w - a, m + h * .2, x => h * .02 * fast(x, t), RD, 1.8); g.setLineDash([]); lab(g, tr(sm ? 'if not matched' : 'without matching'), (c + w) / 2, m + h * .31, RD, 'center', sm ? 12 : 13.5) } D[s.k][1](g, c + gap, w - a, m, h, t, AM);
    if (s.k === 'ant' && !sm) { lab(g, tr('wanted signal'), a, m - h * .32, BL, 'left', 13); lab(g, tr('stronger radio'), a, m + h * .405, RD, 'left', 13) }
    g.restore();
    /* the stage in the middle */
    g.strokeStyle = 'rgba(255,184,77,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(c, 0); g.lineTo(c, h); g.stroke(); const r = sm ? 9 : 14; g.fillStyle = AM; g.beginPath(); g.arc(c, m, r, 0, 7); g.fill(); g.strokeStyle = '#081631'; g.lineWidth = sm ? 2.2 : 3; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(c - r * .22, m - r * .45); g.lineTo(c + r * .3, m); g.lineTo(c - r * .22, m + r * .45); g.stroke(); g.lineCap = 'butt';
    for (const [x, q, u, col] of [[a, 'In', s.i, BL], [c + gap - (sm ? 5 : 6), 'Out', s.o, AM]]) { const z = sm ? 12.5 : 16; lab(g, tr(q) + (LANG === 'fr' ? '\u00A0: ' : ': '), x, sm ? 13 : 20, col, 'left', z, 700); const d = g.measureText(tr(q) + (LANG === 'fr' ? '\u00A0: ' : ': ')).width; lab(g, tr(u), x + d, sm ? 13 : 20, '#EDF4FD', 'left', z, 500) }
  }
  const loop = n => { if (!vis) return; requestAnimationFrame(loop); if (n > hold && n - sw > 4800) { pick((on + 1) % PATH); if (PH) centre(on, true) } if (n - last < 28) return; last = n; frame(n) };
  els.forEach((e, i) => { e.addEventListener('pointerenter', v => { if (v.pointerType !== 'touch') pick(i, 9e9) }); e.addEventListener('focus', () => { if (!PH) pick(i, 9e9) }); for (const v of ['pointerleave', 'blur']) e.addEventListener(v, () => hold = performance.now() + 4000) });
  /* phones and tablets: the stage changes as you scroll past the pictures */
  addEventListener('scroll', () => { if (PH || innerWidth >= 1000 || !vis && !calm) return; const f = $('.scp', box).getBoundingClientRect(), y = f.bottom + (innerHeight - f.bottom) * .3; if (els[0].getBoundingClientRect().top > y || f.top > 90) return; let row = els.filter(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom + 14 > y }); if (!row.length) return; const r = row[0].getBoundingClientRect(), q = clamp(Math.floor((y - r.top) / (r.height + 14) * row.length), 0, row.length - 1); pick(els.indexOf(row[q]), 5000) }, { passive: true });
  els[0].classList.add('on'); write(); new ResizeObserver(() => { wires(); if (calm) frame(0) }).observe(box); document.fonts.ready.then(() => { wires(); if (calm) frame(0) });
  onView(cv, v => { const w = vis; vis = v && !calm; if (vis && !w) { sw = performance.now(); requestAnimationFrame(loop) } else if (v && calm) frame(0) });
})();

/* ------------------------------------------------ at a glance: contact card and link */
$('#vcf').addEventListener('click', () => { const t = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Basit;Abdullah;;;', 'FN:Abdullah Basit', 'TITLE:RF and Hardware Design Engineer', 'EMAIL;TYPE=INTERNET:abdullahbasit042@gmail.com', 'TEL;TYPE=CELL:+33745981405', 'URL:https://abdullaxd-17.github.io/abdullahbasit/', 'END:VCARD'].join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/vcard' })); a.download = 'Abdullah_Basit.vcf'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) });
$('#share').addEventListener('click', async e => { const b = e.currentTarget, u = 'https://abdullaxd-17.github.io/abdullahbasit/' + (LANG === 'fr' ? '?lang=fr' : ''); try { await navigator.clipboard.writeText(u); b.textContent = 'Link copied' } catch { b.textContent = u } setTimeout(() => b.textContent = 'Copy the link', 2600) });

/* ------------------------------------------------ presentations inside the TIMA and CSUG experience cards.
   Phones show the first slide and open the presentation on its own page, where it is readable. */
const SMALL = innerWidth < 760, CSUG = 'https://abdullaxd-17.github.io/M1_Internship_Presentation/', TIMA = withLang('research/index.html'), POST = { t: `assets/img/tima-deck${LANG === 'fr' ? '-fr' : ''}.webp`, c: 'assets/img/csug-deck.webp' };
const poster = (href, pic) => `<a class="poster" href="${href}"><img src="${pic}" alt="" loading="lazy"><span class="btn btn-primary">Open the presentation</span></a>`;
[['TIMA Laboratory', TIMA, 'My research presentation, 16 slides', POST.t], ['Centre Spatial Universitaire de Grenoble', SMALL ? withLang('live/csug.html') : CSUG, 'My CSUG internship presentation, 25 slides', POST.c]].forEach(([org, url, name, pic], k) => {
  const c = $$('#xpList .xp-card').find(e => $('.xp-org', e).textContent === org);
  if (SMALL) { $$('.xp-link', c).forEach(a => { if (a.getAttribute('href') === CSUG) a.href = url }); c.insertAdjacentHTML('beforeend', `<div class="xp-deck"><div class="rlw-bar"><span>${name}</span></div>${poster(url, pic)}</div>`); return }
  c.insertAdjacentHTML('beforeend', `<div class="xp-deck${k ? ' pic' : ''}"><div class="rlw-bar"><i></i><i></i><i></i><span>${name}</span><a href="${url}" target="_blank" rel="noopener">Full screen ↗</a></div><div class="xp-f"${k ? ` style="background-image:url(${pic})"` : ''}></div></div>`);
  const f = $('.xp-f', c), io = onView(f, v => { if (v) { io.disconnect(); f.innerHTML = `<iframe src="${url}" title="${name}" allow="fullscreen" allowfullscreen></iframe>` } }, { rootMargin: k ? '0px' : '300px' });
});

/* ------------------------------------------------ small touches for phones and tablets */
if (TOUCHY) {
  $('#projects .sheet-sub').textContent = 'Slide a finger across a picture to change its signal. Every project has its own page with the numbers, the full report and any live demo.';
  if (innerWidth <= 640) $('#chain .sheet-sub').textContent = 'Placed in the order a radio receiver uses them. Swipe through the stages to see the signal go in and come out. Each stage passes its signal to the next one.';
  else $('#chain .sheet-sub').textContent = 'Placed in the order a radio receiver uses them. Scroll or tap to see the signal go in and come out. Each stage passes its signal to the next one.';
}
if (innerWidth <= 640) {
  /* skills: the first ones, then all on request */
  const g = $('#skGrid'), all = document.createElement('div'); all.className = 'more sk-more'; all.innerHTML = `<button class="btn btn-ghost" type="button">Show all ${SKILLS.length} tools</button>`; g.after(all); g.classList.add('short');
  const full = () => { g.classList.remove('short'); all.remove(); $('#skCount').hidden = false }; $('#skCount').hidden = true; $('button', all).addEventListener('click', full); $('#skChips').addEventListener('click', full);
  /* the back-to-top button stays out of the way while reading down */
  let y0 = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - y0) > 6) { document.body.classList.toggle('down', scrollY > y0); y0 = scrollY } }, { passive: true });
}

/* ------------------------------------------------ research chapters move the embedded website to a slide */
const CHAPTERS = [[2, 'The plan'], [3, 'One month of work'], [5, 'Resonator'], [6, 'Oscillator core'], [7, 'Negative conductance'], [9, 'Reading the plots'], [10, 'Three simulations'], [12, 'Results'], [14, 'Beating'], [15, 'Where it stands']];
{ const w = $('#chap'), f = $('#rlw'), base = TIMA; if (SMALL) f.outerHTML = poster(TIMA, POST.t); w.innerHTML = CHAPTERS.map(([n, s]) => `<button type="button" data-n="${n}">${s}</button>`).join(''); w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (SMALL) { location.href = base + '#' + b.dataset.n; return } $$('button', w).forEach(x => x.setAttribute('aria-pressed', x === b)); f.src = base + '#' + b.dataset.n; $('#rlwgo').href = base + '#' + b.dataset.n; if (innerWidth < 1060) f.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }) }) }

/* ------------------------------------------------ search everything: / or Ctrl K */
(() => {
  const d = document.createElement('dialog'); d.className = 'pal'; d.setAttribute('aria-label', 'Search the portfolio'); d.innerHTML = '<input type="search" placeholder="Search projects, reports, sections…" aria-label="Search the portfolio" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="palr"><ul id="palr" role="listbox"></ul>'; document.body.append(d);
  const inp = $('input', d), ul = $('ul', d), sec = [['at-a-glance', 'At a glance'], ['experience', 'Experience'], ['education', 'Education'], ['chain', 'My RF projects'], ['projects', 'Projects'], ['references', 'References'], ['pcb-design', 'Boards'], ['skills', 'Skills'], ['research', 'Research'], ['contact', 'Contact']]; let cur = 0, hits = [];
  const go = h => () => { location.href = withLang(h) }, items = [
    ...PROJECTS.map(p => [p.title, 'Project', go('project.html#' + p.id), p.tools.join(' ') + ' ' + p.desc + ' ' + (p.en || '')]), ...sec.map(([i, t]) => [tr(t), 'Section', () => $('#' + i).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), t]),
    ...CHAPTERS.map(([n, t]) => [tr(t), 'Research chapter', go('research/index.html#' + n), 'TIMA VCO 80 GHz RLW ' + t]), ...PROJECTS.flatMap(p => (p.pdfs || []).map(x => [p.title, 'Report', () => open(x.href, '_blank', 'noopener'), 'pdf report rapport ' + (p.en || '')])), ...PROJECTS.flatMap(p => (DEMOS[p.id] || []).map(x => [tr(x[0]), 'Demo', () => open(x[1], '_blank', 'noopener'), x[0] + ' demo ' + p.title])),
    [tr('Open my CV'), 'Action', () => open('CV_Abdullah_Basit.pdf', '_blank', 'noopener'), 'cv resume'], [tr('Copy my email'), 'Action', () => navigator.clipboard && navigator.clipboard.writeText('abdullahbasit042@gmail.com'), 'mail contact'], [tr('Passer en français'), 'Action', () => setLang(LANG === 'fr' ? 'en' : 'fr'), 'language langue english français french anglais']].map(x => [...x, norm(x[0] + ' ' + x[3]), norm(x[0])]);
  function list() { const q = inp.value.trim().split(/\s+/).map(norm).filter(Boolean); hits = (q.length ? items.filter(i => q.every(w => i[4].includes(w))).sort((a, b) => q.every(w => b[5].includes(w)) - q.every(w => a[5].includes(w))) : [...items.slice(-3), ...items.filter(i => i[1] === 'Section')]).slice(0, 40); cur = 0; ul.innerHTML = hits.length ? hits.map((h, i) => `<li role="option" data-i="${i}"><b data-notr></b><span>${h[1]}</span></li>`).join('') : '<li class="no">Nothing found. Try a tool, a device or a frequency.</li>'; $$('li b', ul).forEach((b, i) => b.textContent = hits[i][0]); mark() }
  const mark = () => $$('li[data-i]', ul).forEach((l, i) => { l.setAttribute('aria-selected', i === cur); if (i === cur) l.scrollIntoView({ block: 'nearest' }) }), run = i => { const h = hits[i]; if (h) { d.close(); h[2]() } }, show = () => { if (d.open) return; inp.value = ''; list(); d.showModal(); inp.focus() };
  inp.addEventListener('input', list); inp.addEventListener('keydown', e => { const m = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (m && hits.length) { e.preventDefault(); cur = (cur + m + hits.length) % hits.length; mark() } else if (e.key === 'Enter') { e.preventDefault(); run(cur) } });
  ul.addEventListener('click', e => { const l = e.target.closest('li[data-i]'); if (l) run(+l.dataset.i) }); d.addEventListener('click', e => { if (e.target === d) d.close() }); $('#find').addEventListener('click', show);
  addEventListener('keydown', e => { if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !e.target.closest('input,textarea'))) { e.preventDefault(); show() } });
})();


})();
