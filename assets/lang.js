/* Chooses the language before anything is drawn: address (?lang=fr), then the visitor's saved choice, then English. */
const LANG_SAVED = (() => { let s = new URLSearchParams(location.search).get('lang'); try { if (s === 'fr' || s === 'en') localStorage.setItem('lang', s); else s = localStorage.getItem('lang') } catch { } return s === 'fr' || s === 'en' ? s : '' })();
const LANG = LANG_SAVED || 'en', FR = {};
document.documentElement.lang = LANG; if (LANG === 'fr') document.documentElement.classList.add('fr-wait');
/* pages of this site keep the chosen language */
const withLang = h => LANG === 'fr' && /^(\.\.\/)?(index|project|research\/index)\.html/.test(h) && !h.includes('lang=') ? h.replace(/\.html(\?)?/, (m, q) => '.html?lang=fr' + (q ? '&' : '')) : h;
const frNorm = s => s.replace(/&amp;/g, '&').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim(), frSeen = new Map();
const tr = s => {
  if (LANG !== 'fr' || !s) return s; if (frSeen.has(s)) return frSeen.get(s);
  const k = frNorm(s); let r = FR[k], m;
  if (r === undefined) {
    if (m = k.match(/^Showing (\d+) of (\d+)$/)) r = `${m[1]} projets sur ${m[2]}`;
    else if (m = k.match(/^(\d+) projects?$/)) r = `${m[1]} projet${m[1] > 1 ? 's' : ''}`;
    else if (m = k.match(/^Show all (\d+) projects$/)) r = `Afficher les ${m[1]} projets`;
    else if (m = k.match(/^\/ (\d+) TOOLS — (tap|hover)/)) r = `/ ${m[1]} · ${m[2] === 'tap' ? 'touchez' : 'survolez'} une carte pour en savoir plus`;
    else if (m = k.match(/^(Open project|3D model of the|Speaker notes ·) ?:? ?(.*)$/)) r = { 'Open project': 'Ouvrir le projet : ', '3D model of the': 'Modèle 3D : ', 'Speaker notes ·': 'Notes · ' }[m[1]] + m[2].replace(/^(\d+\. )(.*)$/, (_, a, b) => a + (FR[b] || b));
    else if (/ ↗$/.test(k) && FR[k.slice(0, -2)]) r = FR[k.slice(0, -2)] + ' ↗';
    else if (m = k.match(/^\(≈ ([\d.]+) cycles\)$/)) r = `(≈ ${m[1].replace('.', ',')} cycles)`;
    else if (/\d\.\d/.test(k) && k.length < 26 && !/[A-Za-zÀ-ÿ]{5}/.test(k)) r = k.replace(/(\d)\.(\d)/g, '$1,$2');
  }
  r = r === undefined ? s : (s.match(/^\s*/)[0] ? ' ' : '') + r + (/\s$/.test(s) ? ' ' : ''); if (frSeen.size < 4000) frSeen.set(s, r); return r;
};
const setLang = l => { try { localStorage.setItem('lang', l); sessionStorage.setItem('y', scrollY) } catch { } const u = new URL(location.href); u.searchParams.set('lang', l); location.replace(u.href) };
