/* Değişkenler (A5): liste/sözlük türleri, ek işlemler ve koşullar,
   kalıcı kapsam, sayı sınırları.
   Sözleşme: _referans/GENISLEME-SOZLESME.md · Görev: _referans/GOREV-PAKETLER.md (A5) */
(function () {
  var R = window.ROWL;
  if (!R) return;

  var TURLER = ['num', 'bool', 'str', 'list', 'map'];

  function projeAdi() {
    try { return (typeof S !== 'undefined' && S.project && S.project.name) || ''; } catch (e) { return ''; }
  }
  function kaliciAnahtar() { return 'rowl-kalici:' + projeAdi(); }
  function varById(id) {
    try { return ((typeof S !== 'undefined' && S.vars) || []).find(function (v) { return v.id === id; }) || null; } catch (e) { return null; }
  }
  function klon(v) {
    if (v === null || v === undefined || typeof v !== 'object') return v;
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; }
  }
  function esitMi(a, b) {
    if (a === b) return true;
    if (a === null || a === undefined || b === null || b === undefined) return false;
    if (typeof a === 'boolean' || typeof b === 'boolean') {
      var bb = function (x) { return x === true || x === 'true' || x === 1 || x === '1'; };
      return bb(a) === bb(b);
    }
    var na = Number(a), nb = Number(b);
    var sayisal = a !== '' && b !== '' && !isNaN(na) && !isNaN(nb) &&
      (typeof a === 'number' || typeof b === 'number' || (/^-?\d+(\.\d+)?$/.test(String(a).trim()) && /^-?\d+(\.\d+)?$/.test(String(b).trim())));
    if (sayisal) return na === nb;
    return String(a) === String(b);
  }
  function tipBelirle(v) {
    if (!v) return 'str';
    if (TURLER.indexOf(v.tur) >= 0) return v.tur;
    if (Array.isArray(v.v)) return 'list';
    if (v.v && typeof v.v === 'object') return 'map';
    if (typeof v.v === 'boolean') return 'bool';
    if (typeof v.v === 'number') return 'num';
    return 'str';
  }
  function sinirla(v, val) {
    if (!v || tipBelirle(v) !== 'num') return val;
    var n = Number(val);
    if (isNaN(n)) return val;
    if (typeof v.min === 'number' && isFinite(v.min) && n < v.min) n = v.min;
    if (typeof v.max === 'number' && isFinite(v.max) && n > v.max) n = v.max;
    return n;
  }
  function degerTemizle(v) {
    var t = tipBelirle(v);
    if (t === 'bool') return !!v.v;
    if (t === 'num') return sinirla(v, Number(v.v) || 0);
    if (t === 'list') return Array.isArray(v.v) ? v.v.slice() : (v.v === null || v.v === undefined || v.v === '' ? [] : [v.v]);
    if (t === 'map') {
      if (v.v && typeof v.v === 'object' && !Array.isArray(v.v)) return Object.assign({}, v.v);
      return {};
    }
    if (Array.isArray(v.v)) return v.v.map(function (x) { return x === null || x === undefined ? '' : String(x); }).join(', ');
    if (v.v && typeof v.v === 'object') { try { return JSON.stringify(v.v); } catch (e) { return ''; } }
    return String(v.v === null || v.v === undefined ? '' : v.v);
  }

  /* ---- kalıcı değerler: localStorage['rowl-kalici:<proje>'] ---- */
  function kaliciOku() {
    try {
      var raw = localStorage.getItem(kaliciAnahtar());
      var o = raw ? JSON.parse(raw) : null;
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }
  function kaliciYaz(veriler) {
    try { localStorage.setItem(kaliciAnahtar(), JSON.stringify(veriler || {})); } catch (e) { }
  }
  function kaliciKaydetTumu(vars) {
    if (!vars) return;
    var sakli = kaliciOku(), degisti = false;
    ((typeof S !== 'undefined' && S.vars) || []).forEach(function (v) {
      if (v.kapsam === 'kalici' && Object.prototype.hasOwnProperty.call(vars, v.id)) {
        sakli[v.id] = klon(vars[v.id]); degisti = true;
      }
    });
    if (degisti) kaliciYaz(sakli);
  }
  function kaliciUygula(vars) {
    if (!vars) return;
    var sakli = kaliciOku();
    ((typeof S !== 'undefined' && S.vars) || []).forEach(function (v) {
      if (v.kapsam === 'kalici' && Object.prototype.hasOwnProperty.call(sakli, v.id)) {
        vars[v.id] = degerTemizle({ tur: tipBelirle(v), min: v.min, max: v.max, v: klon(sakli[v.id]) });
      }
    });
  }
  R.kaliciOku = kaliciOku;
  R.kaliciDeger = function (id) {
    var sakli = kaliciOku();
    return Object.prototype.hasOwnProperty.call(sakli, id) ? klon(sakli[id]) : undefined;
  };
  /* B3 galeri/başarım kilitleri için: kalıcı değişkenleri toplu oku/yaz */
  R.kaliciKaydet = function (vars) { kaliciKaydetTumu(vars); if (vars) kaliciYaz(Object.assign(kaliciOku(), vars)); };
  R.kaliciVarlar = function () {
    try { return ((S.vars) || []).filter(function (v) { return v.kapsam === 'kalici'; }); } catch (e) { return []; }
  };
  R.sinirla = sinirla;
  R.degTipi = tipBelirle;

  /* ---- normalize / örnek ---- */
  R.kanca('normalize', function (Sx) {
    if (!Sx || !Array.isArray(Sx.vars)) return;
    Sx.vars.forEach(function (v) {
      if (!v || typeof v !== 'object') return;
      v.tur = tipBelirle(v);
      if (v.kapsam !== 'kalici' && v.kapsam !== 'oyun') {
        v.kapsam = (v.scope === 'persistent' || v.scope === 'kalici') ? 'kalici' : 'oyun';
      }
      if (typeof v.min !== 'number' || !isFinite(v.min)) delete v.min;
      if (typeof v.max !== 'number' || !isFinite(v.max)) delete v.max;
      if (tipBelirle(v) !== 'num') { delete v.min; delete v.max; }
      v.v = degerTemizle(v);
    });
  });
  R.kanca('ornek', function (Sx) {
    if (!Sx) return;
    if (!Array.isArray(Sx.vars)) Sx.vars = [];
    if (!Sx.vars.some(function (v) { return v.id === 'ipuclari'; })) {
      Sx.vars.push({ id: 'ipuclari', name: 'İpuçları', tur: 'list', kapsam: 'oyun', v: ['Lamba titriyor'] });
    }
    if (!Sx.vars.some(function (v) { return v.id === 'acilanSon'; })) {
      Sx.vars.push({ id: 'acilanSon', name: 'Açılan son', tur: 'bool', kapsam: 'kalici', v: false });
    }
    try {
      var s1 = Sx.scenes && Sx.scenes.s1;
      var ch = s1 && (s1.blocks || []).filter(function (b) { return b.t === 'choice'; })[0];
      var o = ch && ch.options && ch.options[0];
      if (o) {
        if (!Array.isArray(o.ops)) o.ops = [];
        if (!o.ops.some(function (x) { return x && x.var === 'ipuclari'; })) {
          o.ops.push({ var: 'ipuclari', op: 'push', value: 'Merdivende cam var' });
        }
      }
    } catch (e) { }
  });

  /* ---- işlemler (ROWL.islemler) ---- */
  R.islemler['push'] = function (vars, op) {
    var cur = (vars && Array.isArray(vars[op.var])) ? vars[op.var] : [];
    return cur.concat([op.value === undefined || op.value === null ? '' : op.value]);
  };
  R.islemler['remove'] = function (vars, op) {
    var cur = (vars && Array.isArray(vars[op.var])) ? vars[op.var] : [];
    return cur.filter(function (x) { return !esitMi(x, op.value); });
  };
  R.islemler['clear'] = function (vars, op) {
    var cur = vars ? vars[op.var] : null;
    return (cur && typeof cur === 'object' && !Array.isArray(cur)) ? {} : [];
  };
  R.islemler['set_key'] = function (vars, op) {
    var cur = (vars && vars[op.var] && typeof vars[op.var] === 'object' && !Array.isArray(vars[op.var])) ? vars[op.var] : {};
    var out = Object.assign({}, cur);
    var key = String(op.key === undefined || op.key === null ? '' : op.key);
    if (key) out[key] = op.value === undefined || op.value === null ? '' : op.value;
    return out;
  };
  R.islemler['del_key'] = function (vars, op) {
    var cur = (vars && vars[op.var] && typeof vars[op.var] === 'object' && !Array.isArray(vars[op.var])) ? vars[op.var] : {};
    var out = Object.assign({}, cur);
    var key = String(op.key === undefined || op.key === null ? '' : op.key);
    if (key) delete out[key];
    return out;
  };

  function oyunVarsMi(vars) {
    /* OY, oyna.js'de üst düzey `const`tır; window.OY olmaz, sözcüksel globale bakılır */
    try { return typeof OY !== 'undefined' && !!OY && !!OY.st && vars === OY.st.vars; } catch (e) { return false; }
  }

  /* ROWL.islem sarıcısı: sayı sınırlarını kırpar; oyun değişkeniyse kalıcıyı kaydeder */
  var eskiIslem = R.islem;
  R.islem = function (vars, op) {
    var sonuc = eskiIslem(vars, op);
    if (!op || !op.var || !vars) return sonuc;
    var v = varById(op.var);
    if (v) {
      sonuc = sinirla(v, sonuc);
      try { vars[op.var] = sonuc; } catch (e) { }
      if (v.kapsam === 'kalici' && oyunVarsMi(vars)) kaliciKaydetTumu(vars);
    }
    return sonuc;
  };

  /* ---- koşullar (ROWL.kosullar) ---- */
  function icerirMi(vars, k) {
    if (!vars || !k || !k.var) return false;
    var cur = vars[k.var], val = k.value;
    if (Array.isArray(cur)) return cur.some(function (x) { return esitMi(x, val); });
    if (cur && typeof cur === 'object') return Object.prototype.hasOwnProperty.call(cur, String(val === undefined || val === null ? '' : val));
    if (cur === null || cur === undefined) return false;
    return String(cur).indexOf(String(val === undefined || val === null ? '' : val)) >= 0;
  }
  R.kosullar['icerir'] = icerirMi;
  R.kosullar['icermez'] = function (vars, k) { return !icerirMi(vars, k); };
  R.kosullar['uzunluk'] = function (vars, k) {
    if (!vars || !k || !k.var) return false;
    var cur = vars[k.var];
    var len = Array.isArray(cur) ? cur.length
      : (cur && typeof cur === 'object' ? Object.keys(cur).length
        : (cur === null || cur === undefined ? 0 : String(cur).length));
    var v = k.value, op = '=', n;
    if (typeof v === 'string') {
      var m = v.trim().match(/^(>=|<=|!=|>|<|=)?\s*(-?\d+(\.\d+)?)$/);
      if (m) { op = m[1] || '='; n = Number(m[2]); }
    }
    if (n === undefined) { n = Number(v); if (isNaN(n)) return false; }
    switch (op) {
      case '>=': return len >= n;
      case '<=': return len <= n;
      case '!=': return len !== n;
      case '>': return len > n;
      case '<': return len < n;
      default: return len === n;
    }
  };

  /* Koşul seçicilerine yeni karşılaştırmaları ekle (yaz.js KOSUL_OPS dizisi).
     KOSUL_OPS yaz.js'de üst düzey `const` olduğundan buradan erişilir; yoksa sessiz geç. */
  try {
    if (typeof KOSUL_OPS !== 'undefined' && Array.isArray(KOSUL_OPS)) {
      [['icerir', 'İçerir'], ['icermez', 'İçermez'], ['uzunluk', 'Uzunluğu']].forEach(function (p) {
        if (!KOSUL_OPS.some(function (x) { return x[0] === p[0]; })) KOSUL_OPS.push(p);
      });
    }
  } catch (e) { }

  /* ---- değer yazısı: liste/sözlük için kısa yazım ---- */
  function esyaGorunenAdi(x) {
    try {
      var esyalar = (typeof S !== 'undefined' && S.esyalar) || [];
      var e = esyalar.find(function (y) { return y && y.id === x; });
      return e ? (e.ad || String(x)) : String(x);
    } catch (err) { return String(x); }
  }
  R.degerMetni = function (v, derinlik) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'boolean') return v ? 'Evet' : 'Hayır';
    if (Array.isArray(v)) {
      if (!v.length) return '—';
      if ((derinlik || 0) > 2) return '…';
      return v.map(function (x) { return R.degerMetni(x, (derinlik || 0) + 1); }).join(', ');
    }
    if (typeof v === 'object') {
      var ks = Object.keys(v);
      if (!ks.length) return '—';
      if ((derinlik || 0) > 2) return '…';
      return ks.map(function (k) { return esyaGorunenAdi(k) + ': ' + R.degerMetni(v[k], (derinlik || 0) + 1); }).join(', ');
    }
    if (typeof v === 'string') return esyaGorunenAdi(v);
    return String(v);
  };

  /* ---- oyun kancaları: kalıcı kapsam + sınır kırpma ---- */
  function sinirlaTumu(vars) {
    if (!vars) return;
    ((typeof S !== 'undefined' && S.vars) || []).forEach(function (v) {
      if (tipBelirle(v) === 'num' && Object.prototype.hasOwnProperty.call(vars, v.id)) {
        var yeni = sinirla(v, vars[v.id]);
        if (yeni !== vars[v.id]) {
          vars[v.id] = yeni;
          try { if (typeof OY !== 'undefined' && OY && OY.chg) OY.chg.add(v.id); } catch (e) { }
        }
      }
    });
  }
  R.kanca('sahneGiris', function (sid, OY) {
    if (!OY || !OY.st) return;
    /* reset() sahneGiris'i ilk sahnede bir kez çağırır; OY.st değişmedikçe
       kalıcı değerleri yalnız o ilk girişte uygula (sonraki sahnelerde ezme). */
    if (OY._a5St !== OY.st) {
      OY._a5St = OY.st;
      kaliciUygula(OY.st.vars);
    }
    sinirlaTumu(OY.st.vars);
  });
  R.kanca('secim', function (b, o, OY) {
    if (!OY || !OY.st) return;
    sinirlaTumu(OY.st.vars);
    kaliciKaydetTumu(OY.st.vars);
  });
  R.kanca('satir', function (b, OY) {
    if (!OY || !OY.st) return;
    sinirlaTumu(OY.st.vars);
    kaliciKaydetTumu(OY.st.vars);
  });
})();
