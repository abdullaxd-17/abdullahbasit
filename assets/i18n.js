/* Puts the page in French when chosen, keeps doing it for parts added later, and runs the EN | FR switch. */
(() => {
  document.querySelectorAll('.lang button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.l === LANG); b.addEventListener('click', () => { if (b.dataset.l !== LANG) setLang(b.dataset.l) }) });
  if (LANG === 'fr') {
    const skip = e => e.closest && e.closest('script,style,canvas,iframe,textarea,.lang,[data-notr]'), text = n => { const r = tr(n.data); if (r !== n.data) n.data = r };
    const attrs = e => { for (const a of ['aria-label', 'placeholder', 'title', 'alt']) { const v = e.getAttribute(a); if (v) { const r = tr(v); if (r !== v) e.setAttribute(a, r) } } if (e.tagName === 'A') { const h = e.getAttribute('href'), n = h && withLang(h.replace(/Research_Presentation\.pdf$/, 'Research_Presentation_FR.pdf')); if (n && n !== h) e.setAttribute('href', n) } };
    const walk = e => { if (e.nodeType === 3) { if (e.parentElement && !skip(e.parentElement)) text(e); return } if (e.nodeType !== 1) return; if (e.tagName === 'IFRAME') return attrs(e); if (skip(e)) return; attrs(e);
      if (e.children.length && e.children.length < 40) { let own = false; for (const c of e.childNodes) if (c.nodeType === 3 && c.data.trim()) { own = true; break } if (own || e.children.length < 4) { const k = FR[frNorm(e.innerHTML)]; if (k !== undefined) { e.innerHTML = k; return } } } for (const c of [...e.childNodes]) walk(c) };
    walk(document.body); document.title = tr(document.title);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') { if (m.target.parentElement && !skip(m.target.parentElement)) text(m.target) } else if (m.type === 'attributes') { if (!skip(m.target)) attrs(m.target) } else for (const n of m.addedNodes) walk(n) } }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'placeholder', 'title', 'alt'] });
  }
  document.documentElement.classList.remove('fr-wait');
  try { const y = sessionStorage.getItem('y'); if (y !== null) { sessionStorage.removeItem('y'); const go = () => scrollTo({ top: +y, behavior: 'instant' }); requestAnimationFrame(go); addEventListener('load', go, { once: true }) } } catch { }
  /* first visit: a small choice, nothing blocked */
  if (!LANG_SAVED && window === top) {
    const b = document.createElement('div'), fr = /^fr/i.test(navigator.language || ''); b.className = 'pick'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Language / Langue'); b.dataset.notr = '';
    b.innerHTML = `<p>Choose your language<br>Choisissez votre langue</p><button class="btn ${fr ? 'btn-ghost' : 'btn-primary'}" data-l="en" lang="en" type="button">English</button><button class="btn ${fr ? 'btn-primary' : 'btn-ghost'}" data-l="fr" lang="fr" type="button">Français</button>`;
    b.addEventListener('click', e => { const l = e.target.dataset.l; if (l === 'fr') setLang('fr'); else if (l) { try { localStorage.setItem('lang', 'en') } catch { } b.remove() } }); document.body.append(b);
  }
})();
