/* Builds one project page from data.js. The address names the project: project.html#wilkinson */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RFR = { vco24: 1, lna: 1, mixer: 1, match: 1, gmid: 1, acm2: 1, csamp: 1, mim: 1, patch: 1, inverter: 1, diplexer: 1 }, CH = [[2, 'The plan'], [3, 'One month of work'], [5, 'Resonator'], [6, 'Oscillator core'], [7, 'Negative conductance'], [9, 'Reading the plots'], [10, 'Three simulations'], [12, 'Results'], [14, 'Beating'], [15, 'Where it stands']];
  /* nearest projects: shared tools first, then the same field */
  const related = p => PROJECTS.filter(q => q !== p && !(q.id === 'vco80' && RFR[p.id])).map(q => [q, q.tools.filter(t => p.tools.includes(t)).length * 2 + (q.cat === p.cat ? 3 : 0) + (q.freq && q.freq === p.freq ? 2 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  const cat = Object.fromEntries(CATEGORIES.map(c => [c.id, c.label])), pdf = h => h.includes('.pdf'), here = h => !h.startsWith('http') || h.includes('github.io');
  const shotName = { wilkinson: 'The fabricated board', mim: 'Probing the wafer', diplexer: 'The fabricated DBR filter', thc: 'The board stack', inverter: 'The Cadence layout', lna: 'Simulated S-parameters and noise', mixer: 'Simulated waveforms', wireless: 'Simulated 256-QAM constellation' };
  function build() {
    let i = PROJECTS.findIndex(p => p.id === location.hash.slice(1)); if (i < 0) i = 0; const p = PROJECTS[i], prev = PROJECTS[(i + PROJECTS.length - 1) % PROJECTS.length], next = PROJECTS[(i + 1) % PROJECTS.length], links = projLinks(p), wide = innerWidth > 760;
    const docs = links.filter(l => here(l[0])), main = links[0], cover = p.pdfs && p.pdfs[0].cover; document.title = p.title + ' | Abdullah Basit';
    $('#p').innerHTML = `
<header class="ph">
  <div><p class="sheet-tag">${cat[p.cat]}</p><h1>${p.title}</h1><p class="when">${p.status} · ${p.date}</p>
    <div class="hero-ctas">${links.map((l, k) => `<a class="btn ${k ? 'btn-ghost' : 'btn-primary'}" href="${l[0]}" target="_blank" rel="noopener">${l[1]}${l[2] ? ` <small>${l[2]}</small>` : ''} ↗</a>`).join('')}</div></div>
  <figure class="stage" id="st"><canvas></canvas><figcaption>${matchMedia('(hover:none)').matches ? 'Slide your finger across the picture to change it.' : 'Move your pointer across the picture to change it.'}</figcaption></figure>
</header>
${SPECS[p.id] ? `<dl class="nums">${SPECS[p.id].map(s => `<div class="rv"><dt>${s[0]}</dt><dd data-n="${s[1]}">${s[1]}</dd></div>`).join('')}</dl>` : ''}
<section class="what"><h2 class="rv">What I did</h2><div class="rv"><p>${p.desc}</p><div class="proj-tags">${p.tools.map(t => `<span>${t}</span>`).join('')}</div></div></section>
${p.img ? `<figure class="photo rv"><img src="${p.img}" alt="${shotName[p.id] || p.title}"><figcaption>${shotName[p.id] || ''}</figcaption></figure>` : ''}
${docs.length ? `<section class="docs"><h2 class="rv">${p.id === 'vco80' ? 'My research presentation' : docs.some(d => pdf(d[0])) ? 'Read it here' : 'Try it here'}</h2><div class="lab rv">${docs.length > 1 ? `<div class="lab-tabs" role="tablist">${docs.map((d, k) => `<button class="lab-tab" type="button" role="tab" data-k="${k}">${d[1].replace(/^(Read|Open|Try) (the |(?=my ))/, '').replace(/^./, c => c.toUpperCase())}</button>`).join('')}</div>` : ''}<div class="pane${p.id === 'vco80' ? ' wide' : ''}"></div></div>${p.id === 'vco80' ? `<p class="dl rv"><a class="btn btn-primary" href="${withLang('research/index.html')}" target="_blank" rel="noopener">Open the presentation full screen ↗</a></p>` : ''}</section>` : ''}
${p.id === 'vco80' ? `<section class="links"><h2 class="rv">Walk through the research</h2><div class="chips2 rv">${CH.map(([n, s]) => `<a href="${withLang('research/index.html')}#${n}" target="_blank" rel="noopener">${s}</a>`).join('')}</div></section>` : RFR[p.id] ? `<a class="toR rv" href="#vco80" data-id="vco80"><span class="mini"><canvas></canvas></span><span><small>Connected to my 80 GHz research</small><b>${PROJECTS.find(q => q.id === 'vco80').title}</b></span></a>` : ''}
<section class="links"><h2 class="rv">Related projects</h2><div class="rel rv">${related(p).map(q => `<a href="#${q.id}" data-id="${q.id}"><span class="mini"><canvas></canvas></span><b>${q.title}</b></a>`).join('')}</div></section>
<nav class="pn" aria-label="More projects">${[[prev, '← Previous'], [next, 'Next →']].map(([q, s]) => `<a href="#${q.id}" data-id="${q.id}"><span class="mini"><canvas></canvas></span><span><small>${s}</small><b>${q.title}</b></span></a>`).join('')}</nav>`;
    attachScene($('#st canvas'), p.id, $('#st')); $$('.pn a,.rel a,.toR').forEach(a => attachScene($('canvas', a), a.dataset.id, a));
    const pane = $('.pane'), put = k => { const d = docs[k], isP = pdf(d[0]); $$('.docs .lab-tab').forEach((b, n) => { b.classList.toggle('on', n === k); b.setAttribute('aria-selected', n === k) });
      pane.innerHTML = p.id === 'vco80' && innerWidth < 760 && !isP ? `<a class="cov" href="${withLang(d[0])}"><img src="assets/img/tima-deck${LANG === 'fr' ? '-fr' : ''}.webp" alt="First slide"><span class="btn btn-primary">${d[1]}</span></a>` : isP && !(wide && navigator.pdfViewerEnabled) ? `<a class="cov" href="${d[0]}" target="_blank" rel="noopener">${cover ? `<img src="${(p.pdfs || []).find(x => x.href === d[0])?.cover || cover}" alt="First page">` : ''}<span class="btn btn-primary">${d[1]} ↗</span></a>` : `<iframe src="${withLang(d[0])}${isP ? '#view=FitH' : ''}" title="${d[1]}" loading="lazy" allow="camera"></iframe>` };
    if (p.id === 'vco80') $$('.chips2 a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (!$('.docs .lab-tab.on') || $('.docs .lab-tab.on').dataset.k !== '0') put(0); $('iframe', pane).src = a.getAttribute('href'); $('.docs').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) }));
    if (pane) { put(0); $$('.docs .lab-tab').forEach(b => b.addEventListener('click', () => put(+b.dataset.k))) }
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); const d = $('dd[data-n]', e.target); if (d && !calm) count(d) }), { threshold: .12 }); $$('.rv').forEach(e => io.observe(e));
  }
  /* figures count up to their real value; text around the number stays */
  function count(d) { const s = d.dataset.n, m = s.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/); if (!m || /[–/]/.test(s)) return; const end = +m[2], dp = (m[2].split('.')[1] || '').length, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1100); d.textContent = m[1] + (end * (1 - (1 - k) ** 3)).toFixed(dp) + m[3]; if (k < 1) requestAnimationFrame(f); else d.textContent = s })(t0) }
  const swap = () => { const go = () => { build(); scrollTo({ top: 0, behavior: 'instant' }) }; document.startViewTransition && !calm ? document.startViewTransition(go).finished.catch(() => {}) : go() };
  addEventListener('hashchange', swap); addEventListener('scroll', () => { const h = document.documentElement; $('#traceProgress b').style.width = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100 + '%' }, { passive: true });
  addEventListener('keydown', e => { if (e.target.closest('input,iframe') || e.altKey || e.metaKey || e.ctrlKey) return; const a = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (a !== undefined) $$('.pn a')[a].click() });
  build();
})();
