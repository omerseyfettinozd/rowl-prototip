(function () {
  'use strict';

  var Y = function () { try { return (window.TUR && window.TUR.yardim) || {}; } catch (e) { return {}; } };
  var bas = { varIds: [], ops0: 0, condIds: [], dersVarId: null };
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
    try { renderle(); } catch (e) { }
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var panelGorunur2 = function (id) {
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(id); } catch (e) { }
    try { return !!(window.DOCK && window.DOCK.panelGorunur && window.DOCK.panelGorunur(id)); } catch (e) { return false; }
  };
  var hedefGorunur = function (ad) {
    try { var y = Y(); if (typeof y.hedefBul === 'function') return !!y.hedefBul(ad); } catch (e) { }
    return false;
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
  var yeniVar = function () {
    var l = varListesi();
    if (bas.dersVarId) { var f = varById(bas.dersVarId); if (f) return f; }
    for (var i = 0; i < l.length; i++) {
      if (bas.varIds.indexOf(l[i].id) < 0) { bas.dersVarId = l[i].id; return l[i]; }
    }
    return null;
  };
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
    var list = tumKondlar();
    var i, k;
    var ts = hedefSahneId();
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
      if (b) {
        U.sel = { k: 'block', id: b.id };
        if (optI !== null && optI !== undefined) U.optSel = { b: b.id, i: optI };
      }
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
      bas.varIds = varListesi().map(function (v) { return v.id; });
      bas.dersVarId = null;
      var sb = secimBul();
      bas.ops0 = (sb && sb.options && sb.options[0] && Array.isArray(sb.options[0].ops)) ? sb.options[0].ops.length : 0;
      bas.condIds = tumKondlar().map(function (k) { return k.blok.id; });
    } catch (e) { }
    return notlar.length ? notlar.join(' ') : undefined;
  }

  var alistirmaSnap = function () {
    if (baslangic.snap) return baslangic.snap;
    var snap = { toplamOps: 0, gizle: 0, elseById: {} };
    try {
      sahnelerFn().forEach(function (s) {
        if (!s || !Array.isArray(s.blocks)) return;
        s.blocks.forEach(function (b) {
          if (b.t === 'choice' && Array.isArray(b.options)) b.options.forEach(function (o) {
            snap.toplamOps += Array.isArray(o.ops) ? o.ops.length : 0;
            if (o.ifFalse === 'gizle') snap.gizle++;
          });
          if (b.t === 'cond') snap.elseById[b.id] = b.elseTo || null;
        });
      });
    } catch (e) { }
    baslangic.snap = snap;
    return snap;
  };

  (window.ROWL_DERSLER = window.ROWL_DERSLER || []).push({
    id: 'd04-degisken',
    seviye: 2,
    sira: 4,
    baslik: 'Değişkenler ve koşullar',
    ozet: 'Yeni değişken aç, seçimle değerini artır ve koşulla hikâyeyi yönlendir.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['HK-05', 'HK-04', 'HK-06', 'EK-11', 'ED-07', 'ED-25', 'OY-37'],
    kapsamBilgi: ['EK-08', 'EK-09'],
    yardim: { degiskenler: 'yeni-degisken', denetci: 'etki-ekle', dugum: 'kosul-ekle', 'onizleme-oyun': 'oyna-ac' },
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
      metin: 'Yeni değişkenini ve koşulunu kendin büyüt: bir seçime etki, birine gizleme koşulu, koşula da bir değilse hedefi ekle.',
      gorevler: [
        {
          metin: 'Bir seçeneğe yeni bir etki ekle ve değişkenini seç',
          bitti: function () {
            var snap = alistirmaSnap(), toplam = 0;
            try {
              sahnelerFn().forEach(function (s) {
                if (s && Array.isArray(s.blocks)) s.blocks.forEach(function (bl) {
                  if (bl.t === 'choice' && Array.isArray(bl.options)) bl.options.forEach(function (o) {
                    if (Array.isArray(o.ops)) o.ops.forEach(function (op) { if (op && op.var) toplam++; });
                  });
                });
              });
            } catch (e) { }
            return toplam > snap.toplamOps;
          }
        },
        {
          metin: 'Bir seçeneğin koşulunda Koşul tutmazsa olarak Gizle seç',
          bitti: function () {
            var snap = alistirmaSnap(), gizle = 0;
            try {
              sahnelerFn().forEach(function (s) {
                if (s && Array.isArray(s.blocks)) s.blocks.forEach(function (bl) {
                  if (bl.t === 'choice' && Array.isArray(bl.options)) bl.options.forEach(function (o) {
                    if (o.ifFalse === 'gizle' && o.when && o.when.var) gizle++;
                  });
                });
              });
            } catch (e) { }
            return gizle > snap.gizle;
          }
        },
        {
          metin: 'Koşul bloğunun Değilse git hedefini bir sahneye ayarla',
          bitti: function () {
            var snap = alistirmaSnap();
            try {
              var list = tumKondlar();
              for (var i = 0; i < list.length; i++) {
                var k = list[i];
                if (k.blok.elseTo && sahneById(k.blok.elseTo) && snap.elseById[k.blok.id] !== k.blok.elseTo) return true;
              }
            } catch (e) { }
            return false;
          }
        }
      ],
      ipuclari: [
        'Yaz kipinde seçimi seç, Denetçi’de Etki ekle’ye bas.',
        'Seçenek koşulunda tutmazsa menüsünden Gizle’yi seç.',
        'Koşul bloğunu seç, Değilse git düğmesinden bir sahne seç.'
      ]
    },
    karsilama: {
      baslik: 'Değişkenler ve koşullar',
      metin: 'Kendi hikâyende yeni bir değişken açacak, onu bir seçimle artıracak ve koşulla oyununu dallandıracaksın. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Değişken açtın, seçimle değerini artırdın, koşul bloğuyla dallandın ve kilitli seçeneği oyunda gördün.',
      ipucu: 'Bir sonraki adım: Sahne kipinde nesneleri düzenle. Liste, sözlük ve kalıcı değişkenler usta dersinde.'
    },
    ogrenilenler: [
      'Değişken açma, adlandırma ve başlangıç değeri',
      'Seçime etki ekleme ve işlem türleri',
      'Koşul bloğuyla doğruysa ve değilse dallanması',
      'Seçenek koşulu: gizle, kilitli göster ve ipucu',
      'Oyunda yan panelden değişkenleri izleme'
    ],
    adimlar: [
      {
        id: 'panel-bilgi', bolum: 'Değişkenler', kim: 'ayaz', poz: 'anlat', hedef: 'css:[data-dk-panel="degiskenler"]', tur: 'bilgi',
        metin: 'Değişken, oyunun hafızasıdır: bir puan ya da evet/hayır gibi bir durum. Bu panelde hepsini görürsün; satırdaki ⋯ düğmesi kullanıldığı yerleri listeler.',
        telefonMetin: 'Değişken, oyunun hafızasıdır. Bu panelde hepsini görürsün; ⋯ düğmesi kullanıldığı yerleri listeler.',
        hazirla: varPanel
      },
      {
        id: 'yeni-degisken', bolum: 'Değişkenler', kim: 'duman', poz: 'goster', hedef: 'degisken-ekle', tur: 'eylem',
        metin: 'Ekle düğmesine basıp hikâyen için yeni bir değişken açalım.',
        gorev: 'Yeni değişken ekle',
        ipucu: { kim: 'duman', metin: 'Yeni değişken listenin sonuna gelir.' },
        hazirla: varPanel,
        bitti: function () { return !!yeniVar(); }
      },
      {
        id: 'degisken-adi', bolum: 'Değişkenler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Yeni değişkene anlamlı bir ad ver; örneğin Cesaret. Adını yazıp alandan çık.',
        gorev: 'Yeni değişkenin adını değiştir',
        gosterim: { eylem: 'yaz', metin: 'Cesaret' },
        hedef: function () {
          var v = yeniVar();
          return v ? 'css:[data-p2-var-ctx="' + v.id + '"] input.p2-vin' : 'degisken-ekle';
        },
        hazirla: varPanel,
        bitti: function () { var v = yeniVar(); return !!(v && v.name && String(v.name).trim() && String(v.name).trim() !== 'Yeni değişken'); }
      },
      {
        id: 'degisken-degeri', bolum: 'Değişkenler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Başlangıç değerini 1 yap. Oyun her açıldığında değişken bu değerle başlar; seçimden sonra bir artacak.',
        gorev: 'Başlangıç değerini 1 yap',
        gosterim: { eylem: 'yaz', metin: '1' },
        hedef: function () {
          var v = yeniVar();
          return v ? 'css:[data-p2-var-ctx="' + v.id + '"] input.p2-vin[type="number"]' : 'degisken-ekle';
        },
        hazirla: varPanel,
        bitti: function () { var v = yeniVar(); return !!(v && Number(v.v) !== 0); }
      },
      {
        id: 'turler-bilgi', bolum: 'Değişkenler', kim: 'ayaz', poz: 'anlat', tur: 'bilgi',
        metin: 'Türler Sayı, Evet/Hayır, Metin, Liste ve Sözlük olur. Kapsam Bu oyun ise yeni oyunda sıfırlanır, Tüm oyunlar ise kalıcıdır; listeyi usta dersinde öğreneceksin.',
        hedef: function () {
          var v = yeniVar();
          return v ? 'css:[data-p2-var-ctx="' + v.id + '"] [data-tur="degisken-tur"]' : 'degisken-tur';
        },
        hazirla: varPanel
      },
      {
        id: 'etki-ekle', bolum: 'Seçimde etki', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Yaz kipinde seçim bloğunu ve ilk seçeneğini açtım. Etki ekle düğmesiyle bu seçenek seçilince değişecek bir şey ekleyelim.',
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
        id: 'etki-degiskeni', bolum: 'Seçimde etki', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Etkide az önce açtığın değişkeni seç. Seçenek seçilince onun değeri değişecek.',
        gorev: 'Etkinin değişkenini yeni değişkenin yap',
        gosterim: { eylem: 'sec', metin: function () { var v = yeniVar(); return v ? String(v.name || '') : ''; } },
        hedef: function () {
          var b = secimBul();
          if (b) return 'css:[data-a="optOpSet"][data-b="' + b.id + '"][data-i="0"][data-k="var"]';
          return 'islem-degisken';
        },
        hazirla: function () { yazdaSecim(0, 'denetci'); },
        bitti: function () {
          try {
            var b = secimBul(), v = yeniVar();
            return !!(b && v && Array.isArray(b.options[0].ops) && b.options[0].ops.some(function (op) { return op && op.var === v.id; }));
          } catch (e) { return false; }
        }
      },
      {
        id: 'etki-islemi', bolum: 'Seçimde etki', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'İşlem türü olarak Artır’ı seç; değer 1 kalsın. Eşitle, Azalt ve Tersine çevir de var; burada değer artsın.',
        gorev: 'İşlemi Artır yap',
        gosterim: { eylem: 'sec', metin: 'Artır' },
        hedef: function () {
          var b = secimBul();
          if (b) return 'css:[data-a="optOpSet"][data-b="' + b.id + '"][data-i="0"][data-k="op"]';
          return 'islem-turu';
        },
        hazirla: function () { yazdaSecim(0, 'denetci'); },
        bitti: function () {
          try {
            var b = secimBul(), v = yeniVar();
            return !!(b && v && b.options[0].ops.some(function (op) { return op && op.var === v.id && op.op === 'add' && Number(op.value) >= 1; }));
          } catch (e) { return false; }
        }
      },
      {
        id: 'kosul-ekle', bolum: 'Koşul', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="p2NodeAdd"][data-k="cond"]', tur: 'eylem',
        metin: 'Şimdi Düğüm kitaplığından Koşul ekleyelim. Seçimin götüreceği sahnede olacaksın; koşul orada, değer arttıktan sonra sorulacak.',
        gorev: 'Koşul bloğunu gidilen sahneye ekle',
        ipucu: { kim: 'duman', metin: 'Koşul, eğik satır menüsünde yok; Düğüm kitaplığındaki Mantık bölümünden eklenir.' },
        hazirla: function () { kosulSahnesineGit('dugum'); },
        bitti: function () { return !!yeniKosul(); }
      },
      {
        id: 'kosul-degiskeni', bolum: 'Koşul', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Denetçi’de koşulun değişkenini az önce açtığın değişken yap.',
        gorev: 'Koşulun değişkenini yeni değişkenin yap',
        gosterim: { eylem: 'sec', metin: function () { var v = yeniVar(); return v ? String(v.name || '') : ''; } },
        hedef: 'kosul-degisken',
        hazirla: kosuluSec,
        bitti: function () { var k = yeniKosul(), v = yeniVar(); return !!(k && v && k.var === v.id); }
      },
      {
        id: 'kosul-karsilastirma', bolum: 'Koşul', kim: 'ayaz', poz: 'goster', hedef: 'kosul-karsilastirma', tur: 'eylem',
        metin: 'Karşılaştırmayı ≥ yap ve Değer alanına başlangıç değerinin bir büyüğünü yaz. Örneğin başlangıç 1 ise 2 yaz.',
        gorev: 'Karşılaştırmayı ≥ ve değeri başlangıçtan büyük yap',
        gosterim: { eylem: 'sec', metin: '≥' },
        hazirla: kosuluSec,
        bitti: function () {
          var k = yeniKosul(), v = yeniVar();
          return !!(k && v && (k.op === '>=' || k.op === '≥') && Number(k.value) > Number(v.v));
        }
      },
      {
        id: 'kosul-hedef', bolum: 'Koşul', kim: 'duman', poz: 'goster', hedef: 'kosul-dogruysa', tur: 'eylem',
        metin: 'Doğruysa git düğmesinden diğer yolu seç. Koşul tutarsa oyuncu seçimden sonra buraya gidecek.',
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
        id: 'kosul-degilse', bolum: 'Koşul', kim: 'ayaz', poz: 'anlat', hedef: 'kosul-degilse', tur: 'bilgi',
        metin: 'Değilse git boşsa oyun aynı sahnede sıradaki satırdan devam eder. İstersen buradan da bir sahne seçebilirsin.',
        hazirla: kosuluSec
      },
      {
        id: 'secenek-kosulu', bolum: 'Seçenek koşulu', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'İkinci seçeneği açtım. Ona da koşul koyalım: değişkenine yeni değişkenini, karşılaştırmaya ≥ ve değere koşuldaki sayıyı yaz.',
        gorev: 'İkinci seçeneğe değişken koşulu koy',
        gosterim: { eylem: 'sec', metin: function () { var v = yeniVar(); return v ? String(v.name || '') : ''; } },
        hedef: function () {
          var b = secimBul();
          if (b) return 'css:[data-a="optCondSet"][data-b="' + b.id + '"][data-i="1"][data-k="var"]';
          return 'secenek-kosul';
        },
        hazirla: function () { yazdaSecim(1, 'denetci'); },
        bitti: function () {
          try {
            var b = secimBul(), v = yeniVar(), k = yeniKosul();
            var o = b && b.options[1];
            return !!(o && o.when && v && k && o.when.var === v.id && (o.when.op === '>=' || o.when.op === '≥') && Number(o.when.value) === Number(k.value));
          } catch (e) { return false; }
        }
      },
      {
        id: 'secenek-tutmazsa', bolum: 'Seçenek koşulu', kim: 'duman', poz: 'goster', hedef: 'secenek-kosul-tutmazsa', tur: 'eylem',
        metin: 'Koşul tutmazsa Kilitli göster’i seç ve İpucu alanına kısa bir neden yaz; örneğin Önce ilk yolu dene.',
        gorev: 'Tutmayan seçeneği kilitli göster ve ipucu yaz',
        gosterim: { eylem: 'sec', metin: 'Kilitli göster' },
        hazirla: function () { yazdaSecim(1, 'denetci'); },
        bitti: function () {
          try {
            var b = secimBul(), o = b && b.options[1];
            return !!(o && o.ifFalse === 'kilitli' && o.ipucu && String(o.ipucu).trim());
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Şimdi başlayalım. Oyna’ya basıp seçim ve koşulun oyunda nasıl çalıştığını görelim.',
        gorev: 'Oyna’ya bas',
        hazirla: oynaHazirla,
        bitti: function () {
          try { return panelGorunur2('oyna') || (typeof U !== 'undefined' && !!U.stagePlay); } catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-dallanma', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Satırları ilerlet. İkinci seçenek kilitli görünecek; açık seçeneği seç, gidilen sahnede koşulun seni diğer sahneye götürdüğünü gör.',
        gorev: 'Açık seçeneği seç ve koşulun dallanmasını gör',
        ipucu: { kim: 'duman', metin: 'Yan panelde değişkeninin arttığını izleyebilirsin. Enter ile de ilerletebilirsin.' },
        bekleme: 2500,
        bitti: function () {
          try {
            var k = yeniKosul(), v = yeniVar();
            return !!(k && v && typeof OY !== 'undefined' && OY.st && OY.st.sid === k.to && Number(OY.st.vars[v.id]) > Number(v.v));
          } catch (e) { return false; }
        }
      }
    ]
  });
})();
