// Language layer: German is the source language. Every visible text node is looked up in DICT (de -> en/es).
// Numbers are normalised to '#', so "SPIEL 2/5" matches the key "SPIEL #/#".
(function () {
  const LS = 'ggg-lang', OK = ['de', 'en', 'es'];
  let lang = 'de';
  try { const q = new URLSearchParams(location.search).get('lang'); lang = q || localStorage.getItem(LS) || 'de'; if (q) localStorage.setItem(LS, q); } catch { }
  if (!OK.includes(lang)) lang = 'de';
  window.LANG = lang;
  window.setLang = l => { try { localStorage.setItem(LS, l); } catch { } const u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.toString(); };
  document.documentElement.lang = lang;
  const NUM = /\d+(?:[.,]\d+)?/g;
  const DICT = () => (window.I18N && window.I18N[lang]) || {}, PAT = () => (window.I18N_PAT && window.I18N_PAT[lang]) || [];
  const cache = new Map();
  function tr(text) {
    if (lang === 'de' || !text) return text;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text), core = m[2]; if (!core) return text;
    if (cache.has(core)) return m[1] + cache.get(core) + m[3];
    const q = /^(["„“»])([\s\S]+?)(["“”«])$/.exec(core);
    if (q) { const r = tr(q[2]); cache.set(core, q[1] + r + q[3]); return m[1] + q[1] + r + q[3] + m[3]; }
    let out = core;
    const nums = core.match(NUM) || [], key = core.replace(NUM, '#'), d = DICT();
    if (d[key] != null) { let i = 0; out = d[key].replace(/#/g, () => nums[i++] != null ? nums[i - 1] : '#'); }
    else { for (const [re, to] of PAT()) { if (re.test(core)) { out = core.replace(re, to); break; } } }
    cache.set(core, out); return m[1] + out + m[3];
  }
  window.T = tr;
  if (lang === 'de') return;
  const ATTR = ['placeholder', 'title', 'aria-label', 'alt'];
  function node(n) {
    if (n.nodeType === 3) { const p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return; const v = n.nodeValue; if (n.__tr === v) return; const t = tr(v); if (t !== v) { n.__tr = t; n.nodeValue = t; } else n.__tr = v; }
    else if (n.nodeType === 1) { if (/^(SCRIPT|STYLE)$/.test(n.nodeName)) return; ATTR.forEach(a => { const v = n.getAttribute && n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }); n.childNodes.forEach(node); }
  }
  const start = () => {
    node(document.body); document.title = tr(document.title);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') node(m.target); else if (m.type === 'attributes') node(m.target); else m.addedNodes.forEach(node); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
