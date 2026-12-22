/* One small moving picture per project, drawn on a 360 x 170 stage.
   SCENES[id](g, t, p): t in seconds, p = pointer { x, y } from 0 to 1 (rests at the middle). */
const SCENES = (() => {
  const A = '#4DA3FF', H = '#9AD1FF', W = '#EDF4FD', D = 'rgba(154,209,255,.28)', F = 'rgba(77,163,255,.13)', O = '#FFB84D', G = '#5BE3A5', P = '#C79BFF', R = '#FF7A7A', N = '#0B1A33';
  const { PI, sin, cos, abs, min, max, floor, exp, hypot, sqrt } = Math, TAU = PI * 2;
  const cl = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), fr = v => v - floor(v), rnd = n => fr(sin(n * 127.1 + 3.7) * 43758.5453);
  let g; const use = c => { g = c; g.lineCap = g.lineJoin = 'round' };
  const st = (c, w = 2, glow = 1) => { if (glow) { g.save(); g.globalAlpha *= .2; g.strokeStyle = c; g.lineWidth = w * 3.6; g.stroke(); g.restore() } g.strokeStyle = c; g.lineWidth = w; g.stroke() };
  const L = (pts, c = A, w = 2, glow = 1) => { g.beginPath(); for (const q of pts) g.lineTo(q[0], q[1]); st(c, w, glow) };
  const V = (x0, x1, f, c = A, w = 2, glow = 1, s = 2) => { g.beginPath(); for (let x = x0; x <= x1; x += s) g.lineTo(x, f(x)); st(c, w, glow) };
  const C = (x, y, r, fill, stroke, w = 1.6) => { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill() } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke() } };
  const dot = (x, y, r = 3.4, c = W) => { g.save(); g.globalAlpha *= .25; C(x, y, r * 2.5, c); g.restore(); C(x, y, r, c) };
  const B = (x, y, w, h, r = 3, fill, stroke, lw = 1.6) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill() } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke() } };
  const T = (s, x, y, c = H, z = 11, al = 'left') => { g.font = `600 ${z}px "JetBrains Mono",monospace`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(tr(s), x, y) };
  const arc = (x, y, r, a, b, c, w = 2, glow = 0) => { g.beginPath(); g.arc(x, y, max(0, r), a, b); st(c, w, glow) };
  const at = (x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore() };
  const fade = (k, f) => { g.save(); g.globalAlpha *= cl(k); f(); g.restore() };
  /* point at fraction k along a polyline */
  const along = (pts, k) => { let s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const d = cl(k) * s.at(-1); let i = 1; while (i < pts.length - 1 && s[i] < d) i++; const q = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [mix(pts[i - 1][0], pts[i][0], q), mix(pts[i - 1][1], pts[i][1], q)] };
  const axes = (x, y, w, h) => L([[x, y - h], [x, y], [x + w, y]], D, 1.4, 0);
  const nmos = (x, y, c = H) => { L([[x - 16, y], [x - 7, y]], c, 1.8, 0); L([[x - 7, y - 9], [x - 7, y + 9]], c, 1.8, 0); L([[x - 2, y - 11], [x - 2, y + 11]], c, 1.8, 0); L([[x - 2, y - 8], [x + 9, y - 8], [x + 9, y - 20]], c, 1.8, 0); L([[x - 2, y + 8], [x + 9, y + 8], [x + 9, y + 20]], c, 1.8, 0) };

  const S = {
    /* ------------------------------ RF circuits and microwaves */
    vco80(t, p) {
      const f = mix(.75, 1.35, p.x), k = cl(fr(t / 7) * 1.7), pts = []; for (let i = 0; i <= 26; i++) { const a = i / 8 * TAU + PI / 8, r = 45 - i * 1.15; pts.push([74 + cos(a) * r, 82 + sin(a) * r]) }
      L(pts, A, 3.4); for (let i = 0; i < 4; i++) dot(...along(pts, fr(t * .22 * f + i / 4)), 2.8, O);
      L([[116, 99], [140, 99], [140, 110]], H, 1.8, 0); L([[131, 110], [149, 110]], H, 2.4); L([[131, 117], [149, 117]], H, 2.4); L([[140, 117], [140, 130]], H, 1.8, 0);
      V(166, 342, x => { const u = (x - 166) / 176; return 80 - 44 * (1 - exp(-u * 5 * k)) ** 1.5 * k * sin(u * 52 * f - t * 9) }, O, 2.2, 1, 1); T('80 GHz', 342, 148, W, 14, 'right')
    },
    wilkinson(t) {
      const a = [[14, 85], [86, 85]], q = s => { const o = [[14, 85], [86, 85]]; for (let i = 0; i <= 18; i++) { const u = PI - i / 18 * PI * .82; o.push([134 + cos(u) * 48, 85 - s * sin(u) * 48]) } o.push([196, 85 - s * 25], [214, 85 - s * 44], [346, 85 - s * 44]); return o };
      g.save(); g.globalAlpha = .9; for (const s of [1, -1]) L(q(s), '#C98A3C', 9, 0); L(a, '#C98A3C', 9, 0); g.restore();
      B(172, 74, 13, 22, 2, N, W); L([[178.5, 74], [178.5, 60]], W, 1.6, 0); L([[178.5, 96], [178.5, 110]], W, 1.6, 0); T('100 Ω', 192, 85, H, 10.5);
      for (let i = 0; i < 3; i++) { const k = fr(t * .26 + i / 3); if (k < .24) dot(...along(q(1), k), 5.4, W); else for (const s of [1, -1]) dot(...along(q(s), k), 3.6, s > 0 ? A : G) }
      T('1', 18, 68, W, 12); T('−3 dB', 344, 24, A, 11, 'right'); T('−3 dB', 344, 147, G, 11, 'right')
    },
    mim(t) {
      const x = 104, y = 85; C(x, y, 72, '#12264A', H, 1.8); g.save(); g.beginPath(); g.arc(x, y, 70, 0, TAU); g.clip(); const n = floor(t / 1.3), path = [[-2, -2], [-1, -2], [0, -2], [1, -2], [1, -1], [0, -1], [-1, -1], [-2, -1], [-2, 0], [-1, 0], [0, 0], [1, 0]], c = path[n % 12], nx = path[(n + 1) % 12], k = ease(cl((fr(t / 1.3) - .65) / .35));
      for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) { const h = (i * 31 + j * 17 + t * 14) % 300; B(x + i * 19 + 1, y + j * 19 + 1, 16, 16, 1.5, `hsla(${200 + sin(h / 20 + i) * 45},80%,${44 + 14 * sin(t + i * .7 + j)}%,.55)`) } g.restore();
      const px = x + mix(c[0], nx[0], k) * 19 + 9, py = y + mix(c[1], nx[1], k) * 19 + 9 - (k > 0 && k < 1 ? 6 * sin(k * PI) : 0);
      L([[px - 5, py], [px - 46, py - 22], [6, py - 40]], O, 2.4, 0); L([[px + 5, py], [px + 46, py - 22], [208, py - 40]], O, 2.4, 0); dot(px - 5, py, 2, W); dot(px + 5, py, 2, W);
      axes(222, 140, 124, 104); const m = 58 + 20 * 0; V(224, mix(224, 344, cl(fr(t / 1.3) * 1.5)), v => { const u = (v - 224) / 120; return 60 + 74 * exp(-(((u - .6) / .11) ** 2)) - 12 * u }, G, 2.2); T('S₂₁', 230, 28, H); T('26 GHz', 346, 154, D.replace('.28', '.8'), 10, 'right')
    },
    lna(t, p) {
      const a = 9, k = mix(3, 6, p.x); V(8, 112, x => 85 - a * .9 * sin(x * .19 - t * 5) - 2.2 * (rnd(floor(x) + floor(t * 12)) - .5), H, 1.8);
      g.beginPath(); g.moveTo(122, 38); g.lineTo(122, 132); g.lineTo(212, 85); g.closePath(); g.fillStyle = '#132B56'; g.fill(); st(A, 2.4); T('LNA', 148, 85, W, 14, 'center'); fade(.35 + .35 * sin(t * 5), () => C(212, 85, 7, O));
      V(220, 352, x => 85 - a * k * sin(x * .19 - t * 5), O, 2.6); T('18.8 dB', 286, 156, W, 12, 'center')
    },
    mixer(t, p) {
      const f = mix(.2, .32, p.x); V(12, 150, x => 36 - 15 * sin(x * .27 - t * 5), A, 2); T('RF', 14, 12); V(12, 150, x => 132 - 13 * (sin(x * f - t * 4.2) > 0 ? 1 : -1), G, 2, 1, 1); T('LO', 14, 108, G);
      L([[150, 36], [184, 72]], D, 1.6, 0); L([[150, 132], [184, 98]], D, 1.6, 0); C(196, 85, 19, '#132B56', H, 2.2); L([[186, 75], [206, 95]], W, 2.2, 0); L([[206, 75], [186, 95]], W, 2.2, 0);
      V(218, 350, x => 85 - 26 * sin(x * abs(.27 - f) * 1 + x * .02 - t * .8) - 5 * sin(x * .5 - t * 9), O, 2.4); T('IF', 336, 38, O)
    },
    vco24(t, p) {
      const v = mix(sin(t * .7) * .5 + .5, p.x, p.on), f = mix(.1, .2, v); for (const s of [1, -1]) V(118, 350, x => 54 - s * 30 * sin((x - 118) * f - t * 5), s > 0 ? A : O, 2.4);
      nmos(38, 116); at(80, 116, 0, () => { g.scale(-1, 1); nmos(0, 0) }); L([[47, 96], [47, 78], [96, 116]], H, 1.5, 0); L([[71, 96], [71, 78], [22, 116]], H, 1.5, 0); pathCoil(47, 71, 78);
      axes(140, 158, 200, 46); const m = mix(170, 316, v); V(140, 340, x => 156 - 40 * exp(-(((x - m) / 7) ** 2)) - 1.5 * rnd(floor(x) + floor(t * 9)), G, 2); T('tune', 346, 108, G, 11, 'right')
    },
    patch(t, p) {
      g.beginPath(); g.moveTo(64, 142); g.lineTo(244, 142); g.lineTo(300, 104); g.lineTo(120, 104); g.closePath(); g.fillStyle = '#123A3A'; g.fill(); st(G, 1.6, 0); L([[64, 142], [64, 149], [244, 149], [300, 111], [300, 104]], G, 1.4, 0);
      g.beginPath(); g.moveTo(138, 133); g.lineTo(206, 133); g.lineTo(235, 113); g.lineTo(167, 113); g.closePath(); g.fillStyle = '#D9973F'; g.fill(); L([[98, 142], [150, 128]], '#D9973F', 5, 0); const s = mix(-.5, .5, p.x);
      for (let i = 0; i < 5; i++) { const k = fr(t * .32 + i / 5); fade((1 - k) * 1.2, () => arc(186, 118, 12 + k * 104, -PI / 2 - .95 + s, -PI / 2 + .95 + s, i % 2 ? H : A, 2.4, 1)) } dot(...along([[98, 142], [150, 128]], fr(t * 1.2)), 3, W); T('2.45 GHz', 12, 20, W, 12)
    },
    match(t, p) {
      const x = 104, y = 85, r = 74; C(x, y, r, '#0E2142', H, 2); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); for (const q of [.33, .5, 1, 2]) C(x + r * q / (1 + q), y, r / (1 + q), 0, D, 1.1); for (const q of [.5, 1, 2]) for (const s of [1, -1]) C(x + r, y - s * r / q, r / q, 0, D, 1.1); g.restore(); L([[x - r, y], [x + r, y]], D, 1.1, 0);
      const k = ease(cl(fr(t / 5) * 1.5)), pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = 2.3 + u * 2.6 + (p.x - .5), d = r * .74 * (1 - u) ** .8; pts.push([x + cos(a) * d, y - sin(a) * d]) } L(pts.slice(0, max(2, floor(k * 40) + 1)), O, 3); dot(...along(pts, k), 4.6, W); C(x, y, 3.4, G);
      L([[204, 60], [226, 60]], H, 2, 0); coil(226, 60, 4, 11); L([[270, 60], [346, 60]], H, 2, 0); L([[306, 60], [306, 86]], H, 2, 0); L([[293, 87], [319, 87]], W, 3); L([[293, 95], [319, 95]], W, 3); L([[306, 96], [306, 116]], H, 2, 0); L([[296, 116], [316, 116]], H, 2, 0); T('50 Ω', 275, 146, k > .95 ? G : W, 14, 'center')
    },
    acm2(t, p) {
      axes(34, 146, 306, 126); const n = 5; for (let i = 1; i <= n; i++) { const s = i * i * 4.1, k = cl(t * .8 - i * .5); V(34, 34 + 300 * k, x => { const u = (x - 34) / 300; return 146 - s * (1 - exp(-u * 8)) * (1 + .18 * u) }, [A, A, H, G, O][i - 1], 2.2) }
      const q = mix(60, 320, p.on ? p.x : .5 + .42 * sin(t * .8)), u = (q - 34) / 300, yy = 146 - 65.6 * (1 - exp(-u * 8)) * (1 + .18 * u); L([[q, 146], [q, yy]], D, 1.4, 0); dot(q, yy, 4); T('I_D', 8, 26); T('V_DS', 340, 158, H, 11, 'right')
    },
    gmid(t, p) {
      axes(34, 146, 306, 126); const f = x => 146 - 112 / (1 + exp((x - 180) / 38)), h = x => 146 - 108 / (1 + exp((210 - x) / 34)); V(34, 336, f, A, 2.6); V(34, 336, h, O, 2.6); const q = mix(60, 320, p.on ? p.x : .5 + .4 * sin(t * .7));
      L([[q, 20], [q, 146]], D, 1.4, 0); dot(q, f(q), 4.4, W); dot(q, h(q), 4.4, W); T('gm/I_D', 44, 24, A); T('I_D', 336, 26, O, 11, 'right'); T('V_G', q, 158, W, 11, 'center')
    },
    inverter(t) {
      B(26, 12, 112, 62, 3, 'rgba(199,155,255,.16)', P, 1.4); B(42, 26, 80, 34, 2, 'rgba(255,122,122,.45)'); B(42, 104, 80, 26, 2, 'rgba(91,227,165,.45)'); B(74, 18, 14, 124, 1, 'rgba(255,90,90,.85)'); B(20, 4, 124, 11, 1, 'rgba(77,163,255,.7)'); B(20, 148, 124, 11, 1, 'rgba(77,163,255,.7)'); B(100, 36, 14, 86, 1, 'rgba(77,163,255,.7)'); B(48, 9, 12, 44, 1, 'rgba(77,163,255,.7)'); B(48, 112, 12, 40, 1, 'rgba(77,163,255,.7)');
      for (const q of [[107, 44], [107, 116], [54, 44], [54, 118]]) B(q[0] - 3.5, q[1] - 3.5, 7, 7, 1, W); const s = x => sin((x * .075) - t * 2.6); V(176, 346, x => 50 - 21 * cl(s(x) * 9, -1, 1), H, 2.4, 1, 1); V(176, 346, x => 122 + 21 * cl(s(x - 5) * 3.4, -1, 1), O, 2.4, 1, 1); T('in', 178, 16); T('out', 178, 88, O); const on = s(176) > 0; C(81, on ? 117 : 43, 6, on ? G : R)
    },
    diplexer(t, p) {
      axes(24, 148, 318, 130); const f = (c, w) => x => 146 - 106 / (1 + (((x - c) / w) ** 4)), a = mix(100, 128, p.x), b = mix(232, 260, p.x); V(24, 340, f(a, 25), A, 2.6); V(24, 340, f(b, 25), O, 2.6); const k = fr(t * .2), x = 24 + k * 316, ya = f(a, 25)(x), yb = f(b, 25)(x); L([[x, 20], [x, 148]], D, 1.4, 0); dot(x, min(ya, yb), 4.4, ya < yb ? A : O); T('port 2', a, 26, A, 11, 'center'); T('port 3', b, 26, O, 11, 'center'); T('dB', 8, 14); T('f', 346, 160, H, 11, 'right')
    },
    csamp(t) {
      L([[176, 14], [214, 14]], H, 2, 0); L([[195, 14], [195, 26]], H, 2, 0); B(188, 26, 14, 34, 2, N, H, 1.8); L([[195, 60], [195, 78]], H, 2, 0); nmos(186, 98, W); L([[195, 118], [195, 138]], H, 2, 0); L([[183, 138], [207, 138]], H, 2, 0); L([[195, 70], [226, 70]], H, 2, 0); L([[142, 98], [170, 98]], H, 2, 0); dot(195, 70, 3);
      V(12, 140, x => 98 - 8 * sin(x * .12 - t * 4), A, 2.2); V(228, 350, x => 70 + 42 * sin((x - 84) * .12 - t * 4), O, 2.8); fade(.5 + .5 * sin(-t * 4), () => dot(...along([[195, 26], [195, 138]], fr(t * .9)), 3.2, G)); T('V_DD', 222, 14)
    },
    pid(t, p) {
      const z = mix(.12, .75, p.x), P6 = 5, k = fr(t / P6), y = u => { const w = 11 * u; return u < 0 ? 0 : 1 - exp(-z * w) * (cos(w * sqrt(1 - z * z)) + z / sqrt(1 - z * z) * sin(w * sqrt(1 - z * z))) }; axes(30, 146, 312, 128); g.setLineDash([6, 6]); L([[30, 146], [60, 146], [60, 70], [340, 70]], G, 1.8, 0); g.setLineDash([]);
      const e = 60 + 280 * k, f = x => 146 - 76 * y((x - 60) / 72); V(30, e, f, O, 2.8); dot(e, f(e), 4.4); T('setpoint', 338, 56, G, 11, 'right'); ['P', 'I', 'D'].forEach((s, i) => { const h = [abs(1 - y((e - 60) / 72)) * 30, 12 + k * 14, abs(sin(e * .1)) * 16 * (1 - k)][i]; B(250 + i * 28, 132 - h, 16, h + 2, 2, [A, H, P][i]); T(s, 258 + i * 28, 156, H, 10.5, 'center') })
    },
    adt(t, p) {
      const a = mix(.08, .16, p.x), b = .33, s = x => 24 * sin(x * a - t * 3) + 13 * sin(x * b - t * 5) + 5 * sin(x * .62 + t * 7); V(12, 160, x => 85 - s(x), A, 2.2, 1, 1); for (let x = 16; x < 160; x += 9) C(x, 85 - s(x), 2.2, W); L([[170, 85], [190, 85]], H, 2, 0); L([[184, 79], [191, 85], [184, 91]], H, 2, 0); axes(204, 142, 142, 114);
      for (let i = 0; i < 17; i++) { const u = i * .041, h = 96 * exp(-(((u - a) / .024) ** 2)) + 56 * exp(-(((u - b) / .024) ** 2)) + 24 * exp(-(((u - .62) / .024) ** 2)) + 3 + 3 * rnd(i + floor(t * 6)); B(208 + i * 8, 141 - h, 5.5, h, 1.5, i % 2 ? A : H) } T('FFT', 344, 24, W, 12, 'right')
    },
    /* ------------------------------ wireless */
    wireless(t, p) {
      const m = [2, 4, 8][floor(t / 3.2) % 3], n = mix(.5, 6, p.on ? p.x : .3), s = 124 / m, k = ease(cl(fr(t / 3.2) * 5)); L([[104, 14], [104, 156]], D, 1.2, 0); L([[33, 85], [175, 85]], D, 1.2, 0);
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const x = 104 + (i - (m - 1) / 2) * s * k, y = 85 + (j - (m - 1) / 2) * s * k; for (let q = 0; q < (m > 4 ? 2 : 4); q++) { const a = rnd(i * 9 + j * 31 + q + floor(t * 8) * 1.7) * TAU, d = rnd(i + j * 7 + q * 3 + floor(t * 8)) * n * 1.7; C(x + cos(a) * d, y + sin(a) * d, m > 4 ? 1.8 : 2.8, (i + j) % 2 ? A : O) } }
      T(m === 2 ? 'QPSK' : m * m + '-QAM', 200, 24, W, 14); const c = [A, O, G, P]; for (let i = 0; i < 4; i++) V(196, 350, x => { const u = (x - 222 - i * 32) / 11; return 142 - 66 * abs(u ? sin(u * PI / 2 * 1.6) / (u * PI / 2 * 1.6) : 1) }, c[i], 2, 0, 1.5); T('OFDM', 348, 156, H, 11, 'right')
    },
    meshcore(t) { mesh(t, [[34, 118], [92, 48], [120, 128], [178, 78], [226, 134], [246, 38], [318, 96]], [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6]], [0, 2, 3, 5, 6]); T('LoRa 868 MHz', 12, 16, W, 12) },
    espmesh(t) {
      const n = [[180, 40], [92, 92], [180, 104], [268, 92], [44, 146], [116, 148], [212, 150], [316, 146]], e = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [3, 7]]; for (const [a, b] of e) { L([n[a], n[b]], D, 1.8, 0); dot(...along([n[b], n[a]], fr(t * .5 + b * .23)), 2.8, G) } for (let i = 0; i < 3; i++) { const k = fr(t * .5 + i / 3); fade(1 - k, () => arc(180, 40, 14 + k * 30, -PI * .85, -PI * .15, A, 2, 1)) } n.forEach((q, i) => { B(q[0] - 11, q[1] - 8, 22, 16, 3, N, i ? H : O, 2); C(q[0] + 5, q[1], 2.2, sin(t * 4 + i * 2) > 0 ? G : D) }); T('HTTP 200', 346, 18, O, 11, 'right'); T('ESP-Mesh', 12, 18, W, 12)
    },
    /* ------------------------------ embedded and space */
    thc(t, p) {
      for (let i = 0; i < 34; i++) fade(.3 + .7 * abs(sin(t + i)), () => C(rnd(i) * 360, rnd(i + 50) * 120, .9, W)); C(180, 392, 262, '#12386E', A, 2); arc(180, 392, 262, -PI / 2 - .42, -PI / 2 + .1, G, 3, 1); const a = -PI / 2 + mix(-.27, .27, p.on ? p.x : .5 + .5 * sin(t * .45)), x = 180 + cos(a) * 326, y = 392 + sin(a) * 326;
      const q = [262, 143]; for (let i = 0; i < 4; i++) { const k = fr(t * .7 + i / 4); fade(sin(k * PI), () => dot(mix(x, q[0], k), mix(y, q[1], k), 2.4, O)) } L([q, [q[0], 158]], W, 2, 0); at(q[0], q[1], Math.atan2(y - q[1], x - q[0]), () => arc(4, 0, 9, PI / 2, PI * 1.5, W, 2.4));
      at(x, y, a + PI / 2, () => { for (const s of [-1, 1]) { B(s > 0 ? 17 : -57, -11, 40, 22, 2, '#1D4E9E', H, 1.4); for (let i = 1; i < 4; i++) L([[s * (17 + i * 10), -11], [s * (17 + i * 10), 11]], D, 1, 0) } B(-14, -14, 28, 28, 3, '#D8E6F8', W); B(-8, -8, 16, 16, 2, '#1D7A4A'); const h = sin(t * 2) * .5 + .5; B(-5, 5 - 10 * h, 4, 10 * h, 1, h > .6 ? O : G) }); T('CubeSat', 12, 18, W, 12)
    },
    tinyml(t, p) {
      const m = floor(t / 2.6) % 5, k = [0, 9, 5, 12, 3][m], sh = k * .35 * sin(t * 40); C(66 + sh, 85, 44, '#10264C', H, 2.4); at(66 + sh, 85, t * 6, () => { for (let i = 0; i < 6; i++) at(0, 0, i * TAU / 6, () => B(9, -6, 26, 12, 4, i % 2 ? A : '#2566CC')) }); C(66 + sh, 85, 8, W); B(48, 130, 36, 10, 2, H);
      V(126, 238, x => 62 - 11 * sin(x * .2 - t * 7) - k * (1.6 * sin(x * .9 - t * 19) + (m === 1 && fr((x + t * 60) / 38) < .1 ? -2.6 : 0)), m ? O : G, 2, 1, 1); ['OK', 'bearing', 'balance', 'loose', 'overload'].forEach((s, i) => { const w = (i === m ? 52 : 6 + 5 * rnd(i + floor(t * 3))) * ease(cl(fr(t / 2.6) * 3)); T(s, 262, 26 + i * 27, i === m ? W : H, 10.5); B(262, 34 + i * 27, 86, 5, 2.5, F); B(262, 34 + i * 27, max(4, w * 1.6), 5, 2.5, i === m ? (i ? O : G) : A) }); T('TinyML', 182, 128, W, 13, 'center')
    },
    watch(t) {
      const d = new Date(), s = [d.getHours(), d.getMinutes(), d.getSeconds()].map(v => String(v).padStart(2, '0')).join(':'), seg = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }, q = { a: [2, 0, 16, 0], b: [18, 2, 18, 18], c: [18, 22, 18, 38], d: [2, 40, 16, 40], e: [0, 22, 0, 38], f: [0, 2, 0, 18], g: [2, 20, 16, 20] }; B(74, 20, 212, 78, 14, '#0C2045', H, 2.2); let x = 94;
      for (const c of s) { if (c === ':') { if (d.getMilliseconds() < 500) { dot(x + 3, 50, 2.2, G); dot(x + 3, 68, 2.2, G) } x += 14; continue } for (const k in q) { const [a, b, e, f] = q[k], on = seg[c].includes(k); L([[x + a, 39 + b], [x + e, 39 + f]], on ? G : 'rgba(154,209,255,.09)', 3, on) } x += 27 }
      const u = .5 + .4 * sin(t * .8); V(20, 340, v => 148 - (fr(v / 40 - t * .5) < u ? 26 : 0), O, 2.2, 1, 1); T('PWM ' + Math.round(u * 100) + '%', 340, 110, O, 11, 'right')
    },
    thermal(t, p) {
      const v = [0, 1, 2].map(i => .5 + .38 * sin(t * .8 + i * 1.3 + p.x * 3)); v.forEach((k, i) => { const x = 40 + i * 48; B(x - 7, 18, 14, 96, 7, N, H, 1.8); C(x, 124, 14, k > .7 ? R : k > .4 ? O : A, H, 1.8); B(x - 4, 112 - 84 * k, 8, 84 * k + 6, 4, k > .7 ? R : k > .4 ? O : A); T((18 + k * 24).toFixed(0) + '°', x, 152, W, 11, 'center') }); const m = v.reduce((a, b) => a + b) / 3, a = -PI + m * PI;
      V(172, 208, x => 85 - 4 * sin(x * .5 - t * 6), D, 2, 0); B(222, 76, 98, 58, 6, '#10264C', H, 2); C(271, 82, 19, N, A, 2.2); arc(271, 82, 54, -PI, 0, D, 2); at(271, 82, a, () => { B(0, -6, 52, 12, 6, O); C(45, 0, 2.4, N) }); C(271, 82, 5, W); T('servo', 271, 120, H, 11, 'center')
    },
    probe(t, p) {
      const a = p.on ? mix(.5, -.5, p.y) : .45 * sin(t * .8); for (let i = 0; i < 9; i++) { const y = 14 + i * 18; g.beginPath(); for (let x = 8; x < 214; x += 6) { const k = exp(-(((x - 160) / 60) ** 2)) * (y < 85 ? -1 : 1) * 17 * exp(-abs(y - 85) / 44); g.lineTo(x, y + k) } g.setLineDash([12, 11]); g.lineDashOffset = -t * 52; st(i % 2 ? A : H, 1.6, 0); g.setLineDash([]) }
      at(188, 85, a, () => { g.beginPath(); g.moveTo(66, -17); g.lineTo(0, -17); g.quadraticCurveTo(-28, -10, -30, 0); g.quadraticCurveTo(-28, 10, 0, 17); g.lineTo(66, 17); g.closePath(); g.fillStyle = '#C9DBF2'; g.fill(); for (const [x, y] of [[-27, 0], [-20, -8], [-20, 8], [-9, -13], [-9, 13]]) C(x, y, 2.6, N) });
      for (let i = 0; i < 5; i++) { const h = cl(60 * (1 - abs(a * 1.8 + (i - 2) * .42)) + 14, 8, 84); B(282 + i * 14, 146 - h, 9, h, 2, i === 2 ? O : A) } T('5 holes', 348, 20, W, 11, 'right')
    },
    plc(t) {
      B(14, 26, 176, 118, 7, '#10264C', H, 2.2); B(26, 38, 50, 94, 4, '#1D3F78'); T('ESP32', 51, 52, W, 11, 'center'); C(51, 74, 5, sin(t * 5) > 0 ? G : D); T('RUN', 51, 90, G, 10, 'center'); for (let c = 0; c < 2; c++) for (let r = 0; r < 6; r++) { const on = rnd(c * 6 + r + floor(t * 2.2)) > .45; C(98 + c * 46, 44 + r * 17, 4.6, on ? (c ? O : G) : 'rgba(154,209,255,.16)'); B(108 + c * 46, 39 + r * 17, 16, 10, 1.5, D) }
      L([[214, 20], [214, 150]], H, 2.4, 0); L([[346, 20], [346, 150]], H, 2.4, 0); [40, 84, 128].forEach((y, i) => { const on = fr(t / 3 + i / 3) < .62, c = on ? G : D; L([[214, y], [244, y]], c, 2, on); L([[244, y - 9], [244, y + 9]], c, 2, 0); L([[256, y - 9], [256, y + 9]], c, 2, 0); if (on) L([[244, y], [256, y]], G, 2); L([[256, y], [304, y]], c, 2, on); C(314, y, 10, 0, c, 2); L([[324, y], [346, y]], c, 2, on); if (on) dot(214 + fr(t * .9 + i * .3) * 132, y, 3) })
    },
    /* ------------------------------ PCB and hardware */
    motor(t, p) { for (let i = 0; i < 34; i++) { const hv = i < 22, c = i % 11, x = 28 + c * 30.4, y = 28 + floor(i / 11) * 36, on = sin(t * 1.4 - c * .5 - floor(i / 11)) > -.35, k = hv ? 1 : .8; if (i === 33) { at(28, 136, 0, () => fan(0, 0, on, t * 9, O, .8)); continue } fan(x, y, on, t * (hv ? 7 : 11) * (p.x + .5) + i, hv ? A : O, k) } T('22 × 24 V', 60, 137, A, 11); T('12 × 7.4 V', 344, 137, O, 11, 'right') },
    laser(t, p) {
      const pt = [[20, 42], [178, 42], [178, 118], [300, 118]], k = fr(t * .55); B(10, 26, 42, 32, 4, '#2A1430', R, 2); at(178, 42, PI / 4, () => B(-20, -3, 40, 6, 2, H)); at(178, 118, PI / 4, () => B(-20, -3, 40, 6, 2, H)); fade(.55 + .45 * sin(t * 9), () => L([[52, 42], ...pt.slice(1)], R, 2.2)); dot(...along([[52, 42], ...pt.slice(1)], k), 4.4, W); B(300, 92, 46, 52, 4, '#0F3A2A', G, 2); arc(300, 118, 12, -PI / 2, PI / 2, W, 2.4); fade(1 - fr(k + .02), () => C(304, 118, 10, O));
      V(208, 346, x => 62 - 30 * exp(-(((x - 210 - fr(k + .05) * 140) / 7) ** 2)), O, 2.2); T('photodiode', 346, 158, G, 11, 'right'); for (let i = 0; i < 4; i++) B(16, 104 + i * 13, 112, 7, 1.5, [O, G, A, O][i]); T('4 layers', 72, 90, H, 11, 'center')
    },
    mixed(t, p) {
      const n = floor(mix(9, 22, p.x)), f = x => 30 * sin(x * .043 - t * 1.6) + 9 * sin(x * .11 - t * 2); V(12, 148, x => 78 - f(x), O, 2.4); B(158, 48, 58, 60, 6, '#10264C', H, 2.2); T('ADC', 187, 78, W, 14, 'center'); g.beginPath(); for (let i = 0; i <= n; i++) { const x = 226 + i * 122 / n, q = Math.round(f(x - 214 + 136) / 7) * 7; g.lineTo(x, 78 - q); g.lineTo(x + 122 / n, 78 - q) } st(A, 2.4); for (let i = 0; i < 16; i++) T(rnd(i + floor(t * 5)) > .5 ? '1' : '0', 20 + i * 21.4, 148, i % 2 ? A : H, 12, 'center')
    },
    eegpcb(t) {
      const e = u => { const q = fr(u); return 5 * exp(-(((q - .2) / .03) ** 2)) - 5 * exp(-(((q - .3) / .012) ** 2)) + 38 * exp(-(((q - .33) / .014) ** 2)) - 11 * exp(-(((q - .365) / .013) ** 2)) + 8 * exp(-(((q - .55) / .045) ** 2)) }; V(10, 142, x => 90 - e(x / 92 - t * .6) * .45 - 9 * sin(x * .85 + t * 20) - 5 * (rnd(floor(x) + floor(t * 20)) - .5), R, 1.8, 0, 1); g.beginPath(); g.moveTo(152, 46); g.lineTo(152, 124); g.lineTo(218, 85); g.closePath(); g.fillStyle = '#132B56'; g.fill(); st(A, 2.4); T('+', 162, 68, W, 14, 'center'); T('−', 162, 102, W, 14, 'center'); V(224, 350, x => 96 - e(x / 92 - t * .6) * 1.4, G, 2.6, 1, 1); L([[185, 105], [185, 146], [80, 146], [80, 122]], P, 1.8, 0); dot(...along([[185, 105], [185, 146], [80, 146], [80, 122]], fr(t * .6)), 2.8, P); T('DRL', 134, 158, P, 11, 'center')
    },
    fab(t) {
      B(18, 104, 324, 54, 4, '#0F4A32', G, 2); const n = 7, k = t / 1.5, i = floor(k) % (n + 1), u = fr(k), X = q => 46 + q * 45; for (let q = 0; q < n; q++) { B(X(q) - 15, 124, 8, 14, 1, O); B(X(q) + 7, 124, 8, 14, 1, O); if (q < i) { B(X(q) - 12, 117, 24, 20, 2, q % 2 ? '#1B2438' : '#C9DBF2', W, 1) } } const x = mix(X(max(0, i - 1)), X(min(i, n - 1)), ease(cl(u * 2))), y = u < .5 ? 46 : u < .75 ? mix(46, 96, ease((u - .5) * 4)) : mix(96, 46, ease((u - .75) * 4)); L([[12, 22], [348, 22]], H, 4, 0); B(x - 18, 13, 36, 20, 4, '#1D4E9E', H, 2); L([[x, 33], [x, y]], W, 5, 0); L([[x, y], [x, y + 9]], H, 3, 0); if (i < n && u < .75) B(x - 12, y + 9, 24, 14, 2, i % 2 ? '#1B2438' : '#C9DBF2', W, 1); if (u > .72 && u < .95 && i < n) fade(1 - (u - .72) * 4, () => { for (let q = 0; q < 6; q++) L([[X(i) + cos(q) * 16, 124 + sin(q) * 12], [X(i) + cos(q) * 26, 124 + sin(q) * 20]], O, 1.8, 0) })
    },
    esd(t, p) {
      const k = fr(t / 4), x0 = 178; axes(x0, 148, 168, 132); const c = [[x0, 148], [x0 + 104, 144], [x0 + 118, 132], [x0 + 52, 112], [x0 + 60, 92], [x0 + 96, 20]]; L(c, D, 1.6, 0); const n = 34, m = floor(k * n * 1.15); for (let i = 0; i <= min(n, m); i++) C(...along(c, i / n), 2.6, i / n < .52 ? A : O); dot(...along(c, min(1, m / n)), 4.4); T('I', x0 - 10, 20); T('V', 348, 158, H, 11, 'right'); T('snapback', x0 + 122, 112, W, 11, 'left'.replace('left', 'center'));
      B(48, 92, 74, 56, 5, '#10264C', H, 2.2); T('IC', 85, 120, W, 14, 'center'); const z = fr(t * 1.4); if (z < .45) { const s = floor(t * 20); L([[96, 8], [78 + 8 * rnd(s), 32], [94 - 6 * rnd(s + 1), 44], [76 + 10 * rnd(s + 2), 66], [85, 92]], O, 2.8); C(85, 92, 12 * (1 - z * 2), 'rgba(255,255,255,.7)') } for (let i = 0; i < 4; i++) { L([[56 + i * 19, 148], [56 + i * 19, 158]], H, 3, 0) }
    },
    /* ------------------------------ power and digital */
    buck(t, p) {
      const d = p.on ? mix(.2, .8, p.x) : .5 + .25 * sin(t * .6), on = fr(t * .8) < d; L([[16, 40], [58, 40]], H, 2, 0); C(58, 40, 3, W); C(92, 40, 3, W); L([[58, 40], on ? [92, 40] : [86, 20]], on ? G : R, 3); L([[92, 40], [128, 40]], H, 2, 0); coil(128, 40, 5, 11); L([[183, 40], [262, 40]], H, 2, 0); L([[214, 40], [214, 60]], H, 2, 0); L([[202, 61], [226, 61]], W, 3, 0); L([[202, 68], [226, 68]], W, 3, 0); L([[214, 69], [214, 86]], H, 2, 0); L([[262, 40], [262, 48]], H, 2, 0); B(254, 48, 16, 28, 2, N, H, 1.8); L([[262, 76], [262, 86], [16, 86]], H, 2, 0); if (on) dot(...along([[16, 40], [262, 40]], fr(t * 1.4)), 3.6, G);
      const sq = x => fr((x / 74) - t * .8 + 5); V(16, 344, x => 124 - (sq(x) < d ? 16 : 0), A, 2, 1, 1); V(16, 344, x => { const u = sq(x); return 152 - 14 * (u < d ? u / d : (1 - u) / (1 - d)) }, O, 2.2, 1, 1); B(296, 78 - 58 * d, 30, 58 * d, 3, G); B(296, 20, 30, 58, 3, 0, H); T('V_out', 311, 90, W, 11, 'center')
    },
    fpga(t) {
      const n = 9, m = 4; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = 22 + i * 37, y = 14 + j * 38, k = sin(t * 2.4 - i * .6 + j * 1.7 + rnd(i * 7 + j) * 5); L([[x + 24, y + 12], [x + 37, y + 12]], D, 1.4, 0); L([[x + 12, y + 24], [x + 12, y + 38]], D, 1.4, 0); B(x, y, 24, 24, 3, k > .45 ? 'rgba(91,227,165,.85)' : k > 0 ? 'rgba(77,163,255,.6)' : '#10264C', k > .45 ? G : D) } const r = [[22, 45], [77, 45], [77, 83], [188, 83], [188, 45], [262, 45], [262, 121], [350, 121]]; L(r, O, 2.2); for (let i = 0; i < 3; i++) dot(...along(r, fr(t * .22 + i / 3)), 3.6)
    },
    /* ------------------------------ robotics, AI and biomedical */
    robot(t, p) {
      const ob = [[92, 52, 21], [170, 118, 25], [252, 100, 20], [312, 34, 13]]; for (let x = 0; x <= 360; x += 24) L([[x, 0], [x, 170]], F, 1, 0); for (let y = 12; y < 170; y += 24) L([[0, y], [360, y]], F, 1, 0); ob.forEach(o => C(...o, '#1D3F78', H, 1.8)); const pa = []; for (let i = 0; i <= 60; i++) { const x = 16 + i * 5.5; pa.push([x, 85 + 40 * sin((x - 16) / 330 * TAU * 1.12 + .1) * sin(min(1, (x - 16) / 60) * PI / 2)]) } g.setLineDash([5, 7]); L(pa, D, 2, 0); g.setLineDash([]); const k = fr(t / 8), q = along(pa, k), q2 = along(pa, k + .02), a = Math.atan2(q2[1] - q[1], q2[0] - q[0]); L([...pa.slice(0, floor(k * 60) + 1), q], G, 2.6);
      for (let i = -4; i <= 4; i++) { const b = a + i * .2; let d = 62; for (const o of ob) for (let s = 10; s < d; s += 4) if (hypot(q[0] + cos(b) * s - o[0], q[1] + sin(b) * s - o[1]) < o[2]) { d = s; break } L([q, [q[0] + cos(b) * d, q[1] + sin(b) * d]], d < 60 ? 'rgba(255,184,77,.8)' : 'rgba(154,209,255,.22)', 1.2, 0); if (d < 60) C(q[0] + cos(b) * d, q[1] + sin(b) * d, 2.2, O) } at(...q, a, () => { B(-11, -9, 22, 18, 4, W); B(-8, -13, 16, 4, 1, A); B(-8, 9, 16, 4, 1, A); C(6, 0, 3, N) }); T('goal', 344, pa.at(-1)[1] - 16, G, 11, 'right')
    },
    sail(t, p) {
      const w = p.on ? mix(-1, 1, p.x) : sin(t * .5); for (let i = 0; i < 6; i++) { const y = 18 + i * 17, x = fr(t * .28 + rnd(i) + 0) * 460 - 60; fade(.75, () => V(x, x + 58, v => y + 3 * sin(v * .1 + t), H, 1.6, 0)) } const x = 180, y = 116 + 3 * sin(t * 1.6), r = .06 * sin(t * 1.6) + w * .1; at(x, y, r, () => { L([[0, 6], [0, -92]], W, 3, 0); g.beginPath(); g.moveTo(3, -88); g.quadraticCurveTo(30 + 32 * abs(w) + 12, -44, 48, -4); g.lineTo(3, -4); g.closePath(); g.fillStyle = 'rgba(237,244,253,.92)'; g.fill(); g.beginPath(); g.moveTo(-3, -76); g.quadraticCurveTo(-18 - 10 * abs(w), -36, -34, -4); g.lineTo(-3, -4); g.closePath(); g.fillStyle = O; g.fill(); g.beginPath(); g.moveTo(-50, 4); g.lineTo(58, 4); g.quadraticCurveTo(48, 28, 26, 28); g.lineTo(-30, 28); g.closePath(); g.fillStyle = '#C9DBF2'; g.fill() });
      for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(0, 170); for (let v = 0; v <= 360; v += 6) g.lineTo(v, 134 + q * 11 + 4 * sin(v * .045 + t * (1.4 + q * .3) + q * 2)); g.lineTo(360, 170); g.closePath(); g.fillStyle = ['rgba(37,102,204,.75)', 'rgba(29,78,158,.85)', '#12386E'][q]; g.fill() }
    },
    gesture(t, p) {
      const c = p.on ? 1 - p.x : ease(.5 + .5 * sin(t * 1.3)), ox = 180, oy = 154, base = [[-32, -50, -1.1], [-19, -66, -.22], [0, -70, 0], [18, -66, .18], [33, -56, .38]], len = [18, 21, 24, 21, 17], j = []; base.forEach((b, f) => { let x = ox + b[0], y = oy + b[1], a = -PI / 2 + b[2]; const q = [[ox, oy], [x, y]]; for (let i = 0; i < 3; i++) { a += c * (f ? 1.25 : .75) * (f ? 1 : 1) * (i ? 1.05 : .75) * (f === 0 ? 1 : 1); x += cos(a) * len[f] * (1 - i * .16); y += sin(a) * len[f] * (1 - i * .16); q.push([x, y]) } j.push(q) });
      L([j[0][1], j[1][1], j[2][1], j[3][1], j[4][1], [ox, oy]], A, 2.4, 0); j.forEach((q, f) => { L(q, [O, A, H, G, P][f], 3); q.forEach(k => dot(k[0], k[1], 3, W)) }); g.setLineDash([8, 6]); B(104, 8, 152, 152, 6, 0, G, 1.6); g.setLineDash([]); T(c > .6 ? 'FIST' : c < .35 ? 'OPEN' : '…', 270, 22, G, 13); T('21 points', 12, 22, W, 11)
    },
    bci(t) {
      g.beginPath(); g.moveTo(118, 152); g.lineTo(118, 128); g.quadraticCurveTo(142, 112, 138, 78); g.quadraticCurveTo(132, 20, 78, 18); g.quadraticCurveTo(26, 20, 26, 74); g.lineTo(14, 98); g.lineTo(27, 102); g.lineTo(29, 124); g.quadraticCurveTo(34, 134, 58, 130); g.lineTo(60, 152); g.fillStyle = '#10264C'; g.fill(); st(H, 2.2, 0); const e = [[52, 40], [78, 30], [106, 42], [46, 68], [80, 62], [116, 72], [68, 92], [100, 96]]; for (let i = 0; i < 8; i++) for (let k = i + 1; k < 8; k++) if (hypot(e[i][0] - e[k][0], e[i][1] - e[k][1]) < 44) fade(.2 + .6 * max(0, sin(t * 3 + i + k)), () => L([e[i], e[k]], P, 1.8, 0)); e.forEach((q, i) => dot(...q, 3.2 + 1.2 * max(0, sin(t * 4 + i * 1.7)), i % 2 ? O : A));
      for (let r = 0; r < 4; r++) { const y = 26 + r * 28; V(164, 296, x => y - (6 + 3 * sin(t + r)) * sin(x * (.13 + r * .06) - t * (4 + r)) - 4 * sin(x * .5 + t * 6 + r * 3), [A, H, O, G][r], 1.8, 0, 1) } B(164, 134, 132, 24, 5, '#132B56', A, 1.8); T('LSTM', 230, 146, W, 12, 'center'); const c = floor(t / 1.6) % 3; ['✊', '✋', '✌'].forEach((s, i) => { B(312, 22 + i * 46, 36, 36, 8, i === c ? 'rgba(91,227,165,.25)' : F, i === c ? G : D, 2); g.font = '19px sans-serif'; g.textAlign = 'center'; g.fillStyle = W; fade(i === c ? 1 : .5, () => g.fillText(s, 330, 41 + i * 46)) })
    },
    neural(t) {
      const sp = x => { const u = fr(x / 74); return u > .42 && u < .52 ? -46 * sin((u - .42) * 10 * PI * 1.5) : 0 }; V(12, 196, x => 60 + sp(x - t * 34) * .8 + 5 * sin(x * .7 + t * 6), A, 2, 1, 1); for (let i = -1; i < 4; i++) { const x = i * 74 + 28 + fr(t * 34 / 74) * 74; if (x > 8 && x < 172) B(x, 14, 22, 88, 3, 'rgba(255,184,77,.13)', O, 1.4) } for (let i = 0; i < 3; i++) { V(12, 196, x => 122 + i * 16 - (6 - i) * sin(x * (.08 + i * .13) - t * 4), [G, H, P][i], 1.6, 0, 1.5) } axes(220, 150, 126, 134); const cc = [[254, 118, A], [312, 104, O], [280, 48, G]]; for (let i = 0; i < 54; i++) { const c = cc[i % 3], a = rnd(i) * TAU, d = 21 * sqrt(rnd(i + 99)), k = ease(cl(fr(t / 6) * 2.4 - i / 54)); fade(k, () => C(mix(200, c[0] + cos(a) * d * 1.2, k), mix(60, c[1] + sin(a) * d, k), 2.8, c[2])) }
    },
    ustadji(t) {
      for (const [a, b] of [[[0, 48], [360, 30]], [[0, 118], [360, 138]], [[76, 0], [96, 170]], [[196, 0], [182, 170]], [[290, 0], [304, 170]]]) L([a, b], 'rgba(154,209,255,.14)', 9, 0); const r = [[86, 118 + 6], [190, 129], [193, 38], [296, 33]], k = ease(cl(fr(t / 5) * 1.35)); g.setLineDash([3, 7]); L(r, D, 2.4, 0); g.setLineDash([]); g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(...along(r, k * i / 30)); st(G, 3); const pin = (x, y, c, s, b) => { const h = b ? 3 * abs(sin(t * 3)) : 0; g.beginPath(); g.arc(x, y - 24 - h, 14, PI * .8, PI * .2); g.lineTo(x, y - h); g.closePath(); g.fillStyle = c; g.fill(); g.font = '14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y - 24 - h) }; pin(296, 38, O, '', 1); T('⚡', 296, 13, N, 14, 'center'); pin(86, 126, A, '', 0); C(86, 102, 5, W); const q = along(r, k); B(q[0] - 9, q[1] - 7, 18, 14, 4, W, N); if (k > .97) { B(214, 96, 134, 44, 8, '#10264C', G, 2); T('Booked ✓', 281, 118, G, 13, 'center') }
    }
  };
  function coil(x, y, n, d) { g.beginPath(); for (let i = 0; i < n; i++) g.arc(x + d / 2 + i * d, y, d / 2, PI, 0); st(O, 2.6) }
  function pathCoil(x0, x1, y) { g.beginPath(); for (let i = 0; i < 3; i++) g.arc(x0 + 4 + i * 8, y - 2, 4, PI, 0); st(O, 2.4) }
  function fan(x, y, on, a, c, k) { C(x, y, 12.5 * k, '#10264C', on ? c : D, 1.8); at(x, y, on ? a : .4, () => { for (let i = 0; i < 3; i++) at(0, 0, i * TAU / 3, () => { g.beginPath(); g.ellipse(5.5 * k, 0, 5 * k, 2.4 * k, .4, 0, TAU); g.fillStyle = on ? c : D; g.fill() }) }) }
  function mesh(t, n, e, r) { e.forEach(([a, b]) => L([n[a], n[b]], D, 1.8, 0)); const k = fr(t / 4.4) * r.length, i = floor(k); n.forEach((q, j) => { const hit = r.indexOf(j), u = k - hit; if (hit >= 0 && u > 0 && u < 1.3) fade(1 - u / 1.3, () => { arc(...q, 10 + u * 30, 0, TAU, O, 2, 1); arc(...q, 10 + u * 17, 0, TAU, O, 1.6, 0) }); C(...q, 10, '#10264C', hit >= 0 && u > 0 ? O : H, 2.4); C(...q, 3.4, hit >= 0 && u > 0 ? O : A) }); if (i < r.length - 1) dot(...along([n[r[i]], n[r[i + 1]]], ease(fr(k))), 4.4, W); for (let j = 1; j <= min(i, r.length - 1); j++) L([n[r[j - 1]], n[r[j]]], 'rgba(255,184,77,.55)', 2.2, 0) }
  const out = {}; for (const id in S) out[id] = (c, t, p) => { use(c); S[id](t, p) }; return out;
})();
