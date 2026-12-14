(function () {
  'use strict';

  var Y = function () { try { return (window.TUR && window.TUR.yardim) || {}; } catch (e) { return {}; } };
  var bas = { varIds: [], ops0: 0, condIds: [], listeId: null, sozlukId: null };
  var baslangic = {};

  var gitGuvenli = function (v) {
    var y = Y();
    try { if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } } catch (e) { }
    try { if (typeof y.git === 'function') { y.git(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var dogrudanGit = function (v) {
    /* goGuvenli'nin ertelenen odaklaması telefonda açılan sayfayı gizleyebilir; doğrudan geç. */
    try { if (typeof go === 'function') { go(v); return; } } catch (e) { }
    gitGuvenli(v);
  };
  var panelAc2 = function (ad) {
    var y = Y();
    try { if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
    renderle();
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var panelGorunur2 = function (id) {
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(id); } catch (e) { }
    try { return !!(window.DOCK && window.DOCK.panelGorunur && window.DOCK.panelGorunur(id)); } catch (e) { return false; }
  };
  var genId = function (onEk) {
    try { if (typeof nid === 'function') return nid(onEk); } catch (e) { }
    return String(onEk || 'id') + Date.now().toString(36) + Math.floor(Math.random() * 9999);
  };

  var sahnelerFn = function () {
    try { var y = Y(); if (typeof y.sahneler === 'function') { var l = y.sahneler(); if (l && l.length) return l; } } catch (e) { }
    var out = [];
    try {
      var ekle = function (id) { if (id && S.scenes[id] && !out.some(function (x) { return x.id === id; })) { var s = S.scenes[id]; try { Object.defineProperty(s, 'id', { value: id, enumerable: false, configurable: true }); } catch (e) { } out.push(s); } };
      if (Array.isArray(S.chapters)) S.chapters.forEach(function (c) { ((c && c.scenes) || []).forEach(ekle); });
      Object.keys(S.scenes || {}).forEach(ekle);
    } catch (e) { }
    return out;
  };
  var ilkSahneId = function () {
    try { var y = Y(); var s = typeof y.ilkSahne === 'function' ? y.ilkSahne() : null; if (s && s.id) return s.id; } catch (e) { }
    try { return (S.start && S.scenes[S.start]) ? S.start : (Object.keys(S.scenes || {})[0] || null); } catch (e) { return null; }
  };
  var sahneById = function (id) {
    try { return (typeof S !== 'undefined' && S.scenes && S.scenes[id]) || null; } catch (e) { return null; }
  };
  var secimBul = function () {
    try {
      var y = Y();
      if (typeof y.secimBloklari === 'function') { var l = y.secimBloklari(); if (l && l.length) return l[0]; }
    } catch (e) { }
    try {
      var list = sahnelerFn();
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (s && Array.isArray(s.blocks)) for (var j = 0; j < s.blocks.length; j++) if (s.blocks[j].t === 'choice') return s.blocks[j];
      }
    } catch (e) { }
    return null;
  };
  var varListesi = function () {
    try { return (typeof S !== 'undefined' && Array.isArray(S.vars)) ? S.vars : []; } catch (e) { return []; }
  };
  var varById = function (id) {
    var l = varListesi();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  };
  var varTipi = function (v) {
    if (!v) return 'str';
    if (v.tur) return v.tur;
    if (Array.isArray(v.v)) return 'list';
    if (v.v && typeof v.v === 'object') return 'map';
    if (typeof v.v === 'boolean') return 'bool';
    if (typeof v.v === 'number') return 'num';
    return 'str';
  };
  var yeniVarlar = function () {
    return varListesi().filter(function (v) { return bas.varIds.indexOf(v.id) < 0; });
  };
  var listeVar = function () {
    var l = yeniVarlar(), i;
    if (bas.listeId) { var f = varById(bas.listeId); if (f && varTipi(f) === 'list') return f; }
    for (i = 0; i < l.length; i++) if (varTipi(l[i]) === 'list') { bas.listeId = l[i].id; return l[i]; }
    return null;
  };
  var sozlukVar = function () {
    var l = yeniVarlar(), i;
    if (bas.sozlukId) { var f = varById(bas.sozlukId); if (f && varTipi(f) === 'map') return f; }
    for (i = 0; i < l.length; i++) if (varTipi(l[i]) === 'map') { bas.sozlukId = l[i].id; return l[i]; }
    return null;
  };
  var ikinciYeniVar = function () {
    var l = yeniVarlar(), i;
    for (i = 0; i < l.length; i++) if (l[i].id !== bas.listeId) return l[i];
    return null;
  };
  var puanVar = function () { return varById('dr2-puan'); };
  var hedefSahneId = function () {
    try {
      var b = secimBul();
      if (b && Array.isArray(b.options) && b.options[0] && b.options[0].to && sahneById(b.options[0].to)) return b.options[0].to;
    } catch (e) { }
    try {
      var ids = sahnelerFn().map(function (s) { return s.id; }).filter(function (id) { return id !== ilkSahneId(); });
      return ids[0] || null;
    } catch (e) { return null; }
  };
  var digerSahneId = function () {
    try {
      var b = secimBul();
      if (b && Array.isArray(b.options) && b.options[1] && b.options[1].to && sahneById(b.options[1].to) && b.options[1].to !== hedefSahneId()) return b.options[1].to;
    } catch (e) { }
    try {
      var ids = sahnelerFn().map(function (s) { return s.id; });
      for (var i = 0; i < ids.length; i++) if (ids[i] !== ilkSahneId() && ids[i] !== hedefSahneId()) return ids[i];
    } catch (e) { }
    return null;
  };
  var tumKondlar = function () {
    var out = [];
    try {
      sahnelerFn().forEach(function (s) {
        if (s && s.id && Array.isArray(s.blocks)) s.blocks.forEach(function (b) { if (b.t === 'cond') out.push({ blok: b, sahneId: s.id }); });
      });
    } catch (e) { }
    return out;
  };
  var yeniKosulKaydi = function () {
    var list = tumKondlar(), i, k, ts = hedefSahneId();
    for (i = 0; i < list.length; i++) { k = list[i]; if (bas.condIds.indexOf(k.blok.id) < 0 && k.sahneId === ts) return k; }
    for (i = 0; i < list.length; i++) { k = list[i]; if (bas.condIds.indexOf(k.blok.id) < 0) return k; }
    for (i = 0; i < list.length; i++) if (list[i].sahneId === ts) return list[i];
    return list[0] || null;
  };
  var yeniKosul = function () { var k = yeniKosulKaydi(); return k ? k.blok : null; };

  var varPanel = function () { dogrudanGit('yaz'); panelAc2('degiskenler'); };
  var yazdaSecim = function (optI, panel) {
    dogrudanGit('yaz');
    try {
      var id = ilkSahneId(), b = secimBul();
      if (id) U.scene = id;
      if (b) { U.sel = { k: 'block', id: b.id }; U.optSel = { b: b.id, i: optI || 0 }; }
    } catch (e) { }
    renderle();
    if (panel) panelAc2(panel);
  };
  var kosulSahnesineGit = function (panel) {
    /* goGuvenli'nin ertelenen yaz odağı dugum sekmesini gizleyebilir; doğrudan yaz kipine geç. */
    try { if (typeof go === 'function') go('yaz'); else dogrudanGit('yaz'); } catch (e) { dogrudanGit('yaz'); }
    try {
      var ts = hedefSahneId();
      if (ts) {
        U.scene = ts;
        var sc = sahneById(ts);
        var blk = sc && Array.isArray(sc.blocks) ? sc.blocks[0] : null;
        U.sel = blk ? { k: 'block', id: blk.id } : { k: 'scene', id: ts };
      }
    } catch (e) { }
    renderle();
    if (panel) panelAc2(panel);
    try {
      var ts2 = hedefSahneId();
      if (ts2) {
        U.scene = ts2;
        var sc2 = sahneById(ts2);
        var blk2 = sc2 && Array.isArray(sc2.blocks) ? sc2.blocks[0] : null;
        U.sel = blk2 ? { k: 'block', id: blk2.id } : { k: 'scene', id: ts2 };
      }
    } catch (e) { }
    renderle();
  };
  var kosuluSec = function () {
    dogrudanGit('yaz');
    try {
      var k = yeniKosulKaydi();
      if (k) { U.scene = k.sahneId; U.sel = { k: 'block', id: k.blok.id }; }
    } catch (e) { }
    renderle();
    panelAc2('denetci');
  };
  var oynaHazirla = function () {
    dogrudanGit('yaz');
    try {
      var id = ilkSahneId();
      if (id) U.scene = id;
      if (typeof A !== 'undefined' && A && typeof A.stageEdit === 'function' && U.stagePlay) A.stageEdit();
    } catch (e) { }
    renderle();
  };
  var opIndexi = function (kosulFn) {
    try {
      var b = secimBul();
      if (!b || !b.options[0] || !Array.isArray(b.options[0].ops)) return 0;
      var ops = b.options[0].ops;
      for (var i = 0; i < ops.length; i++) if (kosulFn(ops[i])) return i;
      return Math.max(0, ops.length - 1);
    } catch (e) { return 0; }
  };

  function kurulumFn() {
    var notlar = [];
    try {
      var b = secimBul();
      var started = ilkSahneId();
      var sc = started ? sahneById(started) : null;
      if (!b && sc) {
        var others = sahnelerFn().map(function (s) { return s.id; }).filter(function (id) { return id !== started; });
        if (others.length >= 2) {
          if (!Array.isArray(sc.blocks)) sc.blocks = [];
          sc.blocks.push({
            id: genId('b'), t: 'choice', options: [
              { text: 'Birinci yolu seç', to: others[0] },
              { text: 'İkinci yolu seç', to: others[1] }
            ]
          });
          notlar.push('Hikâyene iki seçenekli bir seçim ekledim.');
        }
      }
    } catch (e) { }
    try {
      var puan0 = varById('dr2-puan');
      if (!puan0) {
        if (!Array.isArray(S.vars)) S.vars = [];
        S.vars.push({ id: 'dr2-puan', name: 'Puan', tur: 'num', kapsam: 'oyun', v: 0 });
        notlar.push('Sınır denemesi için Puan adında bir sayı değişkeni ekledim.');
      } else if (puan0.kapsam !== 'oyun') {
        /* Alıştırma Puan'ı kalıcı yapmayı ister; ders başlangıç hâlini kurar. */
        puan0.kapsam = 'oyun';
      }
    } catch (e) { }
    try {
      bas.varIds = varListesi().map(function (v) { return v.id; });
      bas.listeId = null;
      bas.sozlukId = null;
      var sb = secimBul();
      bas.ops0 = (sb && sb.options && sb.options[0] && Array.isArray(sb.options[0].ops)) ? sb.options[0].ops.length : 0;
      bas.condIds = tumKondlar().map(function (k) { return k.blok.id; });
    } catch (e) { }
    return notlar.length ? notlar.join(' ') : undefined;
  }

  var alistirmaSnap = function () {
    if (baslangic.snap) return baslangic.snap;
    var snap = { listeUz: -1, sozlukSayi: -1, puanKapsam: '' };
    try {
      var lv = listeVar();
      snap.listeUz = (lv && Array.isArray(lv.v)) ? lv.v.length : 0;
      var sv = sozlukVar();
      snap.sozlukSayi = (sv && sv.v && typeof sv.v === 'object') ? Object.keys(sv.v).length : 0;
      var pv = puanVar();
      snap.puanKapsam = pv && pv.kapsam ? String(pv.kapsam) : '';
    } catch (e) { }
    baslangic.snap = snap;
    return snap;
  };

  (window.ROWL_DERSLER = window.ROWL_DERSLER || []).push({
    id: 'd15-degisken-usta',
    seviye: 2,
    sira: 8,
    baslik: 'Değişkenlerde ustalaş',
    ozet: 'Liste ve sözlük değişkenler, yeni işlemler, kalıcı kapsam ve sayı sınırlarıyla çalış.',
    sure: 11,
    proje: 'hikaye',
    kapsam: ['EK-08', 'EK-09', 'HK-05', 'HK-04', 'ED-07', 'ED-25', 'OY-37'],
    yardim: { degiskenler: 'liste-vari-ac', denetci: 'etki-ekle', dugum: 'kosul-ekle', 'onizleme-oyun': 'oyna-ac' },
    gerekli: function () {
      var eksik = [];
      try {
        var b = secimBul();
        if (!b || !Array.isArray(b.options) || b.options.length < 2) eksik.push('iki seçenekli bir seçim bloğu');
      } catch (e) { }
      return eksik;
    },
    kurulum: kurulumFn,
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Listeni ve sözlüğünü büyüt, Puan değişkenini de kalıcı yap.',
      gorevler: [
        {
          metin: 'Listene bir öğe daha ekle ve yaz',
          bitti: function () {
            var snap = alistirmaSnap(), lv = listeVar();
            return !!(lv && Array.isArray(lv.v) && lv.v.length > snap.listeUz);
          }
        },
        {
          metin: 'Sözlüğüne bir anahtar daha ekle ve değer yaz',
          bitti: function () {
            var snap = alistirmaSnap(), sv = sozlukVar();
            return !!(sv && sv.v && typeof sv.v === 'object' && Object.keys(sv.v).length > snap.sozlukSayi);
          }
        },
        {
          metin: 'Puan değişkeninin kapsamını Tüm oyunlar (kalıcı) yap',
          bitti: function () {
            var snap = alistirmaSnap(), p = puanVar();
            return !!(p && p.kapsam === 'kalici' && snap.puanKapsam !== 'kalici');
          }
        }
      ],
      ipuclari: [
        'Değişkenler panelinde listenin Öğe ekle düğmesine bas.',
        'Sözlük satırında Anahtar ekle’ye bas, anahtar ve değeri doldur.',
        'Puan satırında kapsam menüsünden Tüm oyunlar (kalıcı) seç.'
      ]
    },
    karsilama: {
      baslik: 'Değişkenlerde ustalaş',
      metin: 'Liste ve sözlük değişkenler açacak, seçimle dolduracak, koşulla kullanacak ve sınırlarla kalıcılığı deneyeceksin. Yaklaşık 11 dakika sürer.'
    },
    bitis: {
      metin: 'Liste ve sözlük kurdun, seçim etkileriyle doldurdun, İçerir koşuluyla dallandın ve sınır ile kalıcılığı ayarladın.',
      ipucu: 'Listedeki öğeleri envanterinde, kalıcı değişkeni de açılan sonlarında kullanabilirsin.'
    },
    ogrenilenler: [
      'Liste değişkeni açma ve öğe ekleme',
      'Sözlük değişkeni ve anahtar-değer çiftleri',
      'Listeye ekle ve anahtarı ayarla seçim etkileri',
      'İçerir koşuluyla listeden dallanma',
      'Sayı sınırları ve kalıcı kapsam'
    ],
    adimlar: [
      {
        id: 'giris-bilgi', bolum: 'Listeler ve sözlükler', kim: 'ayaz', poz: 'anlat', hedef: 'css:[data-dk-panel="degiskenler"]', tur: 'bilgi',
        metin: 'Liste toplanmış öğeleri, sözlük anahtarlarıyla eşlenmiş değerleri tutar. İpuçları bir liste, lamba durumu bir sözlük olabilir.',
        telefonMetin: 'Liste öğeleri, sözlük anahtar-değer çiftlerini tutar.',
        hazirla: varPanel
      },
      {
        id: 'liste-vari-ac', bolum: 'Listeler ve sözlükler', kim: 'duman', poz: 'goster', hedef: 'a:p2VarAdd', tur: 'eylem',
        metin: 'Ekle düğmesine basıp liste olacak yeni değişkeni açalım.',
        gorev: 'Yeni değişken ekle',
        hazirla: varPanel,
        bitti: function () { return yeniVarlar().length >= 1; }
      },
      {
        id: 'liste-turu', bolum: 'Listeler ve sözlükler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Yeni değişkenin tür düğmesinden Liste’yi seç. Listesi boş başlar; istersen adını da İpuçları yap.',
        gorev: 'Yeni değişkenin türünü Liste yap',
        gosterim: { eylem: 'sec', metin: 'Liste' },
        hedef: function () {
          var l = yeniVarlar();
          var v = l[0] || null;
          return v ? 'css:[data-p2-var-ctx="' + v.id + '"] [data-tur="degisken-tur"]' : 'degisken-tur';
        },
        hazirla: varPanel,
        bitti: function () { return !!listeVar(); }
      },
      {
        id: 'liste-oge', bolum: 'Listeler ve sözlükler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Öğe ekle düğmesine bas ve çıkan alana Lamba titriyor yazıp alandan çık.',
        gorev: 'Listeye bir öğe ekle ve yaz',
        gosterim: { eylem: 'tikla' },
        hedef: function () {
          var v = listeVar();
          return v ? 'css:[data-p2-var-ctx="' + v.id + '"] + div [data-tur="degisken-liste-ekle"]' : 'a:p2VarListAdd';
        },
        hazirla: varPanel,
        bitti: function () {
          var v = listeVar();
          return !!(v && Array.isArray(v.v) && v.v.some(function (x) { return typeof x === 'string' && x.trim() && x.trim() !== '0'; }));
        }
      },
      {
        id: 'sozluk-vari-ac', bolum: 'Listeler ve sözlükler', kim: 'duman', poz: 'goster', hedef: 'a:p2VarAdd', tur: 'eylem',
        metin: 'Bir değişken daha ekleyelim; bu, sözlüğümüz olacak.',
        gorev: 'İkinci yeni değişkeni ekle',
        hazirla: varPanel,
        bitti: function () { return yeniVarlar().length >= 2; }
      },
      {
        id: 'sozluk-turu', bolum: 'Listeler ve sözlükler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'İkinci değişkenin türünü Sözlük yap. İstersen adını Lamba Durumu yap.',
        gorev: 'İkinci değişkenin türünü Sözlük yap',
        gosterim: { eylem: 'sec', metin: 'Sözlük' },
        hedef: function () {
          var v = ikinciYeniVar();
          return v ? 'css:[data-p2-var-ctx="' + v.id + '"] [data-tur="degisken-tur"]' : 'degisken-tur';
        },
        hazirla: varPanel,
        bitti: function () { return !!sozlukVar(); }
      },
      {
        id: 'sozluk-anahtar', bolum: 'Listeler ve sözlükler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Anahtar ekle’ye bas; anahtara lamba, değere titriyor yazıp alandan çık.',
        gorev: 'Sözlüğe bir anahtar-değer çifti ekle',
        gosterim: { eylem: 'tikla' },
        hedef: function () {
          var v = sozlukVar();
          return v ? 'css:[data-p2-var-ctx="' + v.id + '"] + div [data-tur="degisken-sozluk-ekle"]' : 'a:p2VarMapAdd';
        },
        hazirla: varPanel,
        bitti: function () {
          var v = sozlukVar();
          return !!(v && v.v && typeof v.v === 'object' && Object.keys(v.v).some(function (k) { return String(v.v[k] === undefined || v.v[k] === null ? '' : v.v[k]).trim(); }));
        }
      },
      {
        id: 'etki-ekle', bolum: 'İşlemler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Yaz kipinde ilk seçeneği açtım. Etki ekle ile bu seçimde çalışacak bir işlem ekleyelim.',
        gorev: 'İlk seçeneğe etki ekle',
        hedef: function () {
          var b = secimBul();
          return b ? 'css:[data-a="optOpAdd"][data-b="' + b.id + '"][data-i="0"]' : 'a:optOpAdd';
        },
        hazirla: function () { yazdaSecim(0, 'denetci'); },
        bitti: function () {
          try {
            var b = secimBul();
            return !!(b && b.options[0] && Array.isArray(b.options[0].ops) && b.options[0].ops.length > bas.ops0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'etki-liste', bolum: 'İşlemler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Etkide değişkeni listen, işlemi Listeye ekle yap ve değere Merdivende cam var yaz. Çıkar ve Temizle de liste işlemleridir.',
        gorev: 'Listeye ekle etkisini kur',
        gosterim: { eylem: 'sec', metin: function () { var v = listeVar(); return v ? String(v.name || '') : ''; } },
        hedef: function () {
          var b = secimBul(), lv = listeVar();
          var j = opIndexi(function (op) { return lv && op && op.var === lv.id; });
          if (b) return 'css:[data-a="optOpSet"][data-b="' + b.id + '"][data-i="0"][data-j="' + j + '"][data-k="var"]';
          return 'islem-degisken';
        },
        hazirla: function () { yazdaSecim(0, 'denetci'); },
        bitti: function () {
          try {
            var b = secimBul(), lv = listeVar();
            return !!(b && lv && b.options[0].ops.some(function (op) {
              return op && op.var === lv.id && op.op === 'push' && String(op.value || '').trim();
            }));
          } catch (e) { return false; }
        }
      },
      {
        id: 'etki2-ekle', bolum: 'İşlemler', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Aynı seçeneğe bir etki daha ekleyelim; bu kez sözlüğü dolduracağız.',
        gorev: 'İlk seçeneğe ikinci etkiyi ekle',
        hedef: function () {
          var b = secimBul();
          return b ? 'css:[data-a="optOpAdd"][data-b="' + b.id + '"][data-i="0"]' : 'a:optOpAdd';
        },
        hazirla: function () { yazdaSecim(0, 'denetci'); },
        bitti: function () {
          try {
            var b = secimBul(), sv = sozlukVar();
            return !!(b && b.options[0] && Array.isArray(b.options[0].ops) && b.options[0].ops.length > bas.ops0 + 1);
          } catch (e) { return false; }
        }
      },
      {
        id: 'etki-sozluk', bolum: 'İşlemler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Yeni etkide değişkeni sözlüğün, işlemi Anahtarı ayarla yap; anahtara merdiven, değere cam yaz. Anahtarı sil de var.',
        gorev: 'Sözlük anahtarı etkisini kur',
        gosterim: { eylem: 'sec', metin: function () { var v = sozlukVar(); return v ? String(v.name || '') : ''; } },
        hedef: function () {
          var b = secimBul(), sv = sozlukVar();
          var j = opIndexi(function (op) { return sv && op && op.var === sv.id; });
          if (b) return 'css:[data-a="optOpSet"][data-b="' + b.id + '"][data-i="0"][data-j="' + j + '"][data-k="var"]';
          return 'islem-degisken';
        },
        hazirla: function () { yazdaSecim(0, 'denetci'); },
        bitti: function () {
          try {
            var b = secimBul(), sv = sozlukVar();
            return !!(b && sv && b.options[0].ops.some(function (op) {
              return op && op.var === sv.id && op.op === 'set_key' && String(op.key || '').trim() && String(op.value === undefined || op.value === null ? '' : op.value) !== '';
            }));
          } catch (e) { return false; }
        }
      },
      {
        id: 'sinirlar', bolum: 'Kalıcı ve sınırlar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Puan değişkenine sınır koyalım: En az 0, En çok 3 yaz. Değer bu aralığın dışına çıkamaz, kırpılır.',
        gorev: 'Puan değişkenine En az 0 ve En çok 3 sınırlarını yaz',
        gosterim: { eylem: 'yaz', metin: '3' },
        hedef: 'css:[data-p2-var-ctx="dr2-puan"] + div [data-tur="degisken-sinir-encok"]',
        hazirla: varPanel,
        bitti: function () {
          var p = puanVar();
          return !!(p && Number(p.min) === 0 && Number(p.max) === 3);
        }
      },
      {
        id: 'kalici-kapsam', bolum: 'Kalıcı ve sınırlar', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Listenin kapsamını Tüm oyunlar (kalıcı) yap. Bu oyun yeni oyunda sıfırlanır; kalıcı değer yeni oyunda da korunur.',
        gorev: 'Listeyi kalıcı kapsam yap',
        gosterim: { eylem: 'sec', metin: 'Tüm oyunlar (kalıcı)' },
        hedef: function () {
          var v = listeVar();
          return v ? 'css:[data-p2-var-ctx="' + v.id + '"] + div [data-tur="degisken-kapsam"]' : 'degisken-kapsam';
        },
        hazirla: varPanel,
        bitti: function () { var v = listeVar(); return !!(v && v.kapsam === 'kalici'); }
      },
      {
        id: 'kosul-ekle', bolum: 'Koşullar', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="p2NodeAdd"][data-k="cond"]', tur: 'eylem',
        metin: 'Düğüm kitaplığından Koşul ekleyelim. Seçimin götüreceği sahnede olacaksın; liste orada kontrol edilecek.',
        gorev: 'Listeyi denetleyen koşulu gidilen sahneye ekle',
        ipucu: { kim: 'duman', metin: 'Koşul, Düğüm kitaplığındaki Mantık bölümünden eklenir.' },
        hazirla: function () { kosulSahnesineGit('dugum'); },
        bitti: function () { return !!yeniKosul(); }
      },
      {
        id: 'kosul-icerir', bolum: 'Koşullar', kim: 'ayaz', poz: 'goster', hedef: 'kosul-degisken', tur: 'eylem',
        metin: 'Koşul değişkenini listen, karşılaştırmayı İçerir yap ve değere Lamba titriyor yaz. İçermez ve Uzunluğu da seçenekler arasında.',
        gorev: 'Koşulu listede öğe aramasına çevir',
        gosterim: { eylem: 'sec', metin: function () { var v = listeVar(); return v ? String(v.name || '') : ''; } },
        hazirla: kosuluSec,
        bitti: function () {
          var k = yeniKosul(), lv = listeVar();
          return !!(k && lv && k.var === lv.id && k.op === 'icerir' && String(k.value || '').trim());
        }
      },
      {
        id: 'kosul-hedef', bolum: 'Koşullar', kim: 'duman', poz: 'goster', hedef: 'kosul-dogruysa', tur: 'eylem',
        metin: 'Doğruysa git düğmesinden diğer yolu seç. Öğe listede ise oyuncu buraya gidecek.',
        gorev: 'Doğruysa git hedefini diğer sahne yap',
        gosterim: {
          eylem: 'sec', metin: function () {
            var id = digerSahneId(), s = id ? sahneById(id) : null;
            return s ? String(s.title || '') : '';
          }
        },
        hazirla: kosuluSec,
        bitti: function () {
          var k = yeniKosulKaydi();
          return !!(k && k.blok.to && sahneById(k.blok.to) && k.blok.to !== k.sahneId && k.blok.to !== ilkSahneId());
        }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Şimdi başlayalım. Oyna’ya basıp listenin dolduğunu ve koşulun dallandığını görelim.',
        gorev: 'Oyna’ya bas',
        hazirla: oynaHazirla,
        bitti: function () {
          try { return panelGorunur2('oyna') || (typeof U !== 'undefined' && !!U.stagePlay); } catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-icerir', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Satırları ilerlet ve ilk seçeneği seç. Gidilen sahnede koşul, listen dolduğu için seni diğer sahneye götürecek.',
        gorev: 'Seçimi yap ve koşulun dallanmasını gör',
        ipucu: { kim: 'duman', metin: 'Yan panelde listenin yeni öğesini ve sözlüğü görebilirsin. Enter ile de ilerletebilirsin.' },
        bekleme: 2500,
        bitti: function () {
          try {
            var k = yeniKosul(), lv = listeVar();
            if (!k || !lv || typeof OY === 'undefined' || !OY.st) return false;
            var vals = OY.st.vars[lv.id];
            return OY.st.sid === k.to && Array.isArray(vals) && vals.some(function (x) { return String(x) === 'Merdivende cam var'; });
          } catch (e) { return false; }
        }
      }
    ]
  });
})();
