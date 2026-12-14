/* Rowl kayıt defteri (Ç0): genişleme modüllerinin tek ortak zemini.
   Sözleşme: _referans/GENISLEME-SOZLESME.md */
(function () {
  const R = window.ROWL = window.ROWL || {};
  const hooks = {};
  R.bloklar = R.bloklar || {};
  R.ekranlar = R.ekranlar || {};
  R.efektler = R.efektler || {};
  R.islemler = R.islemler || {};
  R.kosullar = R.kosullar || {};

  function escDefault(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  R.kanca = function (ad, fn) {
    if (!ad || typeof fn !== 'function') return fn;
    (hooks[ad] = hooks[ad] || []).push(fn);
    return fn;
  };

  R.cagir = function (ad, ...args) {
    const liste = hooks[ad] || [];
    const out = [];
    for (const fn of liste.slice()) {
      try { out.push(fn(...args)); }
      catch (e) {
        const msg = `Kanca hatası (${ad}): ${e && e.message ? e.message : e}`;
        try { console.warn(msg, e); } catch (_) { }
        if (typeof log === 'function') { try { log(msg, 'warn'); } catch (_) { } }
      }
    }
    return out;
  };

  /* metin: varsayılan kaçış; zengin metin paketi değiştirir */
  R.metin = function (text, ctx) { return escDefault(text); };

  /* değişken değeri yazısı (A5 liste/sözlük için değiştirir) */
  R.degerMetni = function (v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'boolean') return v ? 'Evet' : 'Hayır';
    if (Array.isArray(v)) return v.map(x => R.degerMetni(x)).join(', ');
    if (typeof v === 'object') { try { return JSON.stringify(v); } catch (e) { return String(v); } }
    return String(v);
  };

  /* ses motoru: A8 doldurur; yokken sessiz geçilir */
  R.ses = R.ses || null;

  /* işlemler: {var, op, value} -> yeni değer */
  function varsayilanIslemler(vars, op) {
    const cur = vars ? vars[op.var] : undefined;
    switch (op.op) {
      case 'toggle': return typeof cur === 'boolean' ? !cur : (cur ? 0 : (Number(op.value) || 1));
      case 'add': return typeof cur === 'boolean' ? true : typeof cur === 'string' || typeof op.value === 'string' && typeof cur !== 'number' ? String(cur ?? '') + String(op.value ?? '') : (Number(cur) || 0) + (Number(op.value) || 0);
      case 'sub': return typeof cur === 'boolean' ? false : typeof cur === 'string' ? cur : (Number(cur) || 0) - (Number(op.value) || 0);
      case 'set': default: return typeof cur === 'number' && typeof op.value !== 'boolean' ? (Number(op.value) || 0) : op.value;
    }
  }
  R.islem = function (vars, op) {
    if (!op || !op.var || !vars) return vars ? vars[op && op.var] : undefined;
    const fn = R.islemler[op.op];
    if (typeof fn === 'function') {
      try { return fn(vars, op); }
      catch (e) {
        const msg = `İşlem hatası (${op.op}): ${e && e.message ? e.message : e}`;
        try { console.warn(msg, e); } catch (_) { }
        if (typeof log === 'function') { try { log(msg, 'warn'); } catch (_) { } }
        return vars[op.var];
      }
    }
    return varsayilanIslemler(vars, op);
  };

  /* koşullar: {var, op, value} -> true/false */
  function karsilastir(cur, op, value) {
    const sym = { '≠': '!=', '≥': '>=', '≤': '<=' }[op] || op;
    if (sym === '=' || sym === '!=') {
      let eq;
      if (typeof cur === 'boolean' || typeof value === 'boolean') {
        const b = v => v === true || v === 'true' || v === 1 || v === '1';
        eq = b(cur) === b(value);
      } else if ((typeof cur === 'number' || (cur !== '' && cur !== null && cur !== undefined && !isNaN(Number(cur)))) && (typeof value === 'number' || (value !== '' && value !== null && value !== undefined && !isNaN(Number(value))))) {
        eq = Number(cur) === Number(value);
      } else eq = String(cur ?? '') === String(value ?? '');
      return sym === '=' ? eq : !eq;
    }
    const nc = Number(cur), nv = Number(value);
    const sayisal = !isNaN(nc) && !isNaN(nv) && cur !== '' && cur !== null && cur !== undefined && value !== '' && value !== null && value !== undefined && typeof cur !== 'boolean' && typeof value !== 'boolean';
    const a = sayisal ? nc : String(cur ?? ''), b = sayisal ? nv : String(value ?? '');
    switch (sym) {
      case '>': return a > b;
      case '>=': return a >= b;
      case '<': return a < b;
      case '<=': return a <= b;
      default: return false;
    }
  }
  R.kosul = function (vars, k) {
    if (!k || !k.var || !vars) return false;
    const fn = R.kosullar[k.op];
    if (typeof fn === 'function') {
      try { return !!fn(vars, k); }
      catch (e) {
        const msg = `Koşul hatası (${k.op}): ${e && e.message ? e.message : e}`;
        try { console.warn(msg, e); } catch (_) { }
        if (typeof log === 'function') { try { log(msg, 'warn'); } catch (_) { } }
        return false;
      }
    }
    const sym = { '≠': '!=', '≥': '>=', '≤': '<=' }[k.op] || k.op;
    return karsilastir(vars[k.var], sym, k.value);
  };

  /* sahne bileşeni: COMP / COMP_META / COMP_DEF içine yazılır.
     sahne.js geç yüklenirse sıraya alınır, yüklenince uygulanır. */
  const bilesenKuyruk = [];
  function bilesenUygula(t, def) {
    let C, M, D;
    try { C = COMP; } catch (e) { return false; }
    try { M = COMP_META; } catch (e) { return false; }
    try { D = COMP_DEF; } catch (e) { return false; }
    if (!C || !M || !D) return false;
    const d = def || {};
    C[t] = [d.ikon || 'grid', d.ad || t];
    M[t] = { desc: d.desc || '', scene: !!d.scene, obj: d.obj !== false, multi: !!d.multi };
    D[t] = d.def || {};
    return true;
  }
  R.bilesen = function (t, def) {
    if (!t) return;
    if (!bilesenUygula(t, def)) {
      bilesenKuyruk.push([t, def]);
      if (!R._bilesenTimer) {
        R._bilesenTimer = setInterval(() => {
          R._bilesenTemizle();
          if (!bilesenKuyruk.length) { clearInterval(R._bilesenTimer); R._bilesenTimer = null; }
        }, 50);
      }
    }
  };
  R._bilesenTemizle = function () {
    for (let i = bilesenKuyruk.length - 1; i >= 0; i--) {
      if (bilesenUygula(bilesenKuyruk[i][0], bilesenKuyruk[i][1])) bilesenKuyruk.splice(i, 1);
    }
  };

  /* panel: DOCK.registerPanel; DOCK henüz yoksa sıraya alınır */
  const panelKuyruk = [];
  let panelTimer = null;
  function panelTemizle() {
    if (!(window.DOCK && typeof DOCK.registerPanel === 'function')) return false;
    while (panelKuyruk.length) {
      const def = panelKuyruk.shift();
      try { DOCK.registerPanel(def); }
      catch (e) {
        const msg = `Panel kaydı hatası (${def && def.id}): ${e && e.message ? e.message : e}`;
        try { console.warn(msg, e); } catch (_) { }
        if (typeof log === 'function') { try { log(msg, 'warn'); } catch (_) { } }
      }
    }
    if (panelTimer) { clearInterval(panelTimer); panelTimer = null; }
    return true;
  }
  R.panel = function (def) {
    if (!def || !def.id) return def;
    if (window.DOCK && typeof DOCK.registerPanel === 'function') { DOCK.registerPanel(def); return def; }
    panelKuyruk.push(def);
    if (!panelTimer) panelTimer = setInterval(panelTemizle, 50);
    return def;
  };
  R._panelTemizle = panelTemizle;
})();
