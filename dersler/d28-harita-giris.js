(function () {
  'use strict';

  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = { haritaIds: [], degId: '', sahneId: '', limanId: '' };

  var git = function (v) {
    try { var y = Y(); if (typeof y.git === 'function') { y.git(v); return; } if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var panelAc = function (ad) {
    try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var gorunur = function (id) {
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(id); } catch (e) { }
    try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(id); } catch (e) { }
    return false;
  };
  var Sglobal = function () { try { return (typeof S !== 'undefined' && S) || null; } catch (e) { return null; } };
  var kimlikKontrol = function (s, taban) {
    var id = taban, n = 2;
    while ((s.scenes && s.scenes[id]) || (s.haritalar || []).some(function (h) { return h.id === id; })) { id = taban + '-' + n; n++; }
    return id;
  };
  var sahneBul = function () {
    var s = Sglobal(); if (!s || !s.scenes) return null;
    if (bas.sahneId && s.scenes[bas.sahneId]) return s.scenes[bas.sahneId];
    var ids = Object.keys(s.scenes);
    for (var i = 0; i < ids.length; i++) if (s.scenes[ids[i]] && s.scenes[ids[i]].title === 'Kayıt defteri') { bas.sahneId = ids[i]; return s.scenes[ids[i]]; }
    return null;
  };
  var limanBul = function () {
    var s = Sglobal(); if (!s || !s.scenes) return null;
    if (bas.limanId && s.scenes[bas.limanId]) return s.scenes[bas.limanId];
    var ids = Object.keys(s.scenes);
    for (var i = 0; i < ids.length; i++) if (s.scenes[ids[i]] && s.scenes[ids[i]].title === 'Liman') { bas.limanId = ids[i]; return s.scenes[ids[i]]; }
    return null;
  };
  var degiskenAdi = function (id) {
    var s = Sglobal(); if (!s || !Array.isArray(s.vars)) return id;
    for (var i = 0; i < s.vars.length; i++) if (s.vars[i].id === id) return s.vars[i].name || id;
    return id;
  };
  var metinBlogu = function () {
    var sc = sahneBul(); if (!sc || !Array.isArray(sc.blocks)) return null;
    var bulunan = null;
    sc.blocks.forEach(function (b) { if (b && b.t === 'metin-girisi') bulunan = b; });
    return bulunan;
  };
  var haritaBlogu = function () {
    var sc = sahneBul(); if (!sc || !Array.isArray(sc.blocks)) return null;
    var bulunan = null;
    sc.blocks.forEach(function (b) { if (b && b.t === 'harita-ac') bulunan = b; });
    return bulunan;
  };
  var yeniHarita = function () {
    var s = Sglobal(); if (!s || !Array.isArray(s.haritalar)) return null;
    for (var i = 0; i < s.haritalar.length; i++) if (bas.haritaIds.indexOf(s.haritalar[i].id) < 0 && s.haritalar[i].id !== bas.decoyHaritaId) return s.haritalar[i];
    return null;
  };
  var dersPimi = function () {
    var h = yeniHarita();
    if (!h || !Array.isArray(h.pins) || !h.pins.length) return null;
    return h.pins[0];
  };
  var yazHazirla = function () {
    try { var u = (typeof U !== 'undefined') ? U : null; if (u && bas.sahneId) { u.scene = bas.sahneId; u.sel = { k: 'scene', id: bas.sahneId }; } } catch (e) { }
    git('yaz');
    renderle();
  };
  var blokSec = function (blok) {
    yazHazirla();
    try { if (blok && typeof U !== 'undefined') U.sel = { k: 'block', id: blok.id }; } catch (e) { }
    panelAc('denetci');
    renderle();
  };
  var haritalarPaneli = function () { git('yaz'); panelAc('haritalar'); };

  (window.ROWL_DERSLER = window.ROWL_DERSLER || []).push({
    id: 'd28-harita-giris',
    seviye: 5,
    sira: 28,
    baslik: 'Harita ve metin girişi',
    ozet: 'Oyuncuya adını sor, haritadan yer seçtir ve sahneyi değiştir.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['EK-04', 'EK-05', 'ED-07'],
    kapsamBilgi: [],
    yardim: { haritalar: 'harita-panel-bilgi', denetci: 'metin-soru-yaz', 'onizleme-oyun': 'oyuna-bas' },
    gerekli: function () {
      var s = Sglobal(); var eksik = [];
      try {
        if (!s) return ['proje'];
        if (!sahneBul()) eksik.push('sahne');
        if (!(s.vars || []).some(function (v) { return v.id === 'oyuncuAdi'; })) eksik.push('degisken');
        if (!limanBul()) eksik.push('liman sahnesi');
      } catch (e) { }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      var s = Sglobal(); if (!s) return '';
      try {
        if (!Array.isArray(s.vars)) s.vars = [];
        if (!Array.isArray(s.haritalar)) s.haritalar = [];
        if (!s.scenes || typeof s.scenes !== 'object') s.scenes = {};
        bas.haritaIds = s.haritalar.map(function (h) { return h.id; });
        bas.exEnUzun = null; bas.exVarsayilan = null;
        if (!s.haritalar.length) {
          var decoyMapId = 'eski-harita', decoyMapN = 2;
          while (s.haritalar.some(function (h) { return h.id === decoyMapId; })) { decoyMapId = 'eski-harita' + decoyMapN; decoyMapN++; }
          s.haritalar.push({ id: decoyMapId, ad: 'Eski harita', resim: '', pins: [] });
          bas.decoyHaritaId = decoyMapId;
        }
        var deg = null;
        s.vars.forEach(function (v) { if (!deg && v && v.id === 'oyuncuAdi') deg = v; });
        if (deg) { bas.degId = deg.id; }
        else {
          if (!s.vars.length) {
            var decoyVarId = 'eskiNot', decoyVarN = 2;
            while (s.vars.some(function (v) { return v.id === decoyVarId; })) { decoyVarId = 'eskiNot' + decoyVarN; decoyVarN++; }
            s.vars.push({ id: decoyVarId, name: 'Eski not', v: '' });
            bas.decoyDegId = decoyVarId;
          }
          var degId = 'oyuncuAdi', sayi = 2;
          while (s.vars.some(function (v) { return v.id === degId; })) { degId = 'oyuncuAdi' + sayi; sayi++; }
          s.vars.push({ id: degId, name: 'Oyuncunun adı', v: '' });
          bas.degId = degId;
          notlar.push('Oyuncunun adı değişkenini hazırladım.');
        }
        if (!limanBul()) {
          var limanId = kimlikKontrol(s, 'd28-liman');
          s.scenes[limanId] = { title: 'Liman', bg: null, x: 900, y: 300, blocks: [{ id: limanId + '-n1', t: 'narr', text: 'Deniz kokusu geliyor.' }], objs: [] };
          bas.limanId = limanId;
          if (Array.isArray(s.chapters) && s.chapters[0] && Array.isArray(s.chapters[0].scenes) && s.chapters[0].scenes.indexOf(limanId) < 0) s.chapters[0].scenes.push(limanId);
        }
        if (!sahneBul()) {
          var sid = kimlikKontrol(s, 'd28-defter');
          s.scenes[sid] = {
            title: 'Kayıt defteri', bg: null, x: 600, y: 120,
            blocks: [{ id: sid + '-n1', t: 'narr', text: 'Kayıp defterine adını yazmanı istiyorlar.' }],
            objs: [
              { id: sid + '-o1', name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
              { id: sid + '-o7', name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] }
            ]
          };
          bas.sahneId = sid;
          if (Array.isArray(s.chapters) && s.chapters[0] && Array.isArray(s.chapters[0].scenes) && s.chapters[0].scenes.indexOf(sid) < 0) s.chapters[0].scenes.push(sid);
          notlar.push('Kayıt defteri sahnesini hazırladım.');
        }
        try { if (typeof U !== 'undefined' && U) { U.scene = bas.sahneId; U.sel = { k: 'scene', id: bas.sahneId }; } } catch (e) { }
        renderle();
        try { var y = Y(); if (typeof y.hikayeKaydet === 'function') y.hikayeKaydet(true); } catch (e) { }
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Harita ve metin girişi',
      metin: 'Oyuncuya adını soracak, yazılıp bir değişkende saklanacak ve haritadan yer seçip yeni sahneye götüreceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Ad değişkene yazıldı, haritadan yer seçildi ve sahne değişti.',
      ipucu: 'İstersen ikinci pime gizli anahtarını dene; alıştırmada adımlarını bulursun.'
    },
    ogrenilenler: ['Metin girişi bloğu ve soru', 'Yazılanı değişkende saklama', 'Harita ve pim kurma', 'Pim koşulu', 'Haritadan sahne değiştirme'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Haritanı ve metin girişini yardımsız büyüt: ikinci pimi kur, gizli anahtarını dene, metne sınır koy.',
      gorevler: [
        {
          metin: 'Haritaya ikinci bir pim ekle ve ona bir sahne bağla',
          bitti: function () {
            try {
              var h = yeniHarita(); if (!h || !Array.isArray(h.pins) || h.pins.length < 2) return false;
              var s = Sglobal();
              return h.pins.filter(function (p) { return p.sahne && s.scenes[p.sahne]; }).length >= 2;
            } catch (err) { return false; }
          }
        },
        {
          metin: 'İkinci pime gizli anahtarını aç ya da bir koşul ver',
          bitti: function () {
            try {
              var h = yeniHarita(); if (!h || !Array.isArray(h.pins) || h.pins.length < 2) return false;
              return h.pins.slice(1).some(function (p) { return !!p.gizli || !!(p.kosul && p.kosul.var); });
            } catch (err) { return false; }
          }
        },
        {
          metin: 'Metin girişine en uzun sınırı koy ya da varsayılan bir yazı yaz',
          bitti: function () {
            try {
              var b = metinBlogu(); if (!b) return false;
              if (bas.exEnUzun === null || bas.exEnUzun === undefined) { bas.exEnUzun = Number(b.enUzun) || 0; bas.exVarsayilan = b.varsayilan ? String(b.varsayilan) : ''; return false; }
              return (Number(b.enUzun) > 0 && Number(b.enUzun) > bas.exEnUzun) || (!!(b.varsayilan && String(b.varsayilan).trim()) && String(b.varsayilan) !== bas.exVarsayilan);
            } catch (err) { return false; }
          }
        }
      ],
      ipuclari: [
        'Haritalar panelinde harita alanına bir kez daha tıklayıp ikinci pimi koy; sahnesini listeden seç.',
        'Pimi seçip Görünür düğmesine basarak gizli yapabilir ya da koşul değişkeni verebilirsin.',
        'Metin girişi bloğunun En uzun alanına bir sayı yaz; boşsa Varsayılan yazıyı doldur.'
      ]
    },
    adimlar: [
      {
        id: 'metin-giris-bilgi', bolum: 'Adını sor', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'bilgi',
        metin: 'Oyuncuya adını sormak için metin girişi bloğunu kullanacağız. Oyuncunun yazdığı metin, seçtiğin değişkene yazılır.',
        hazirla: yazHazirla
      },
      {
        id: 'metin-blogu-ekle', bolum: 'Adını sor', kim: 'duman', poz: 'goster', hedef: 'yeni-blok', tur: 'eylem', yer: 'sag',
        metin: 'Satır ekleme alanına eğik çizgi yazıp menüden Metin girişini ekleyelim.',
        gorev: 'Satır ekleme alanına / yazıp Metin girişi bloğunu ekle',
        ipucu: { kim: 'duman', metin: 'Metin girişi, eğik çizgi menüsünde Oyun türleri grubundadır.' },
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazHazirla,
        bitti: function () { return !!metinBlogu(); }
      },
      {
        id: 'metin-soru-yaz', bolum: 'Adını sor', kim: 'ayaz', poz: 'goster', hedef: 'metin-soru', tur: 'eylem', yer: 'sag',
        metin: 'Soruyu yaz ve Boş olamazı Evet yap. Böylece oyuncu boş gönderip geçemez.',
        gorev: 'Soruyu yaz (ör. Adın ne?) ve Boş olamazı Evet yap',
        gosterim: { eylem: 'yaz', metin: 'Adın ne?' },
        hazirla: function () { blokSec(metinBlogu()); },
        bitti: function () { var b = metinBlogu(); return !!(b && b.soru && String(b.soru).trim() && b.bosOlamaz === true); }
      },
      {
        id: 'metin-degisken-sec', bolum: 'Adını sor', kim: 'ayaz', poz: 'goster', hedef: 'metin-degisken', tur: 'eylem', yer: 'sag',
        metin: 'Yazılacak değişken olarak Oyuncunun adı değişkenini seç. Oyuncu yazınca ad buraya konur.',
        gorev: 'Yazılacak değişkeni Oyuncunun adı yap',
        gosterim: function () { return { eylem: 'sec', metin: degiskenAdi(bas.degId) }; },
        hazirla: function () { blokSec(metinBlogu()); },
        bitti: function () { var b = metinBlogu(); return !!(b && b.degisken === bas.degId); }
      },
      {
        id: 'metin-secenekler', bolum: 'Adını sor', kim: 'duman', poz: 'anlat', hedef: 'metin-varsayilan', tur: 'bilgi', yer: 'sag',
        metin: 'Varsayılan yazı, kutuya baştan yazılan metindir; en uzun sınırı da buradan konur. İstersen ikisini de boş bırakabilirsin.',
        hazirla: function () { blokSec(metinBlogu()); }
      },
      {
        id: 'harita-panel-bilgi', bolum: 'Haritanı kur', kim: 'ayaz', poz: 'anlat', hedef: 'haritalar-paneli', tur: 'bilgi',
        metin: 'Haritalar panelinde haritanı kurarsın: resim seçer, alanına tıklayıp pim koyarsın. Pim gizli olabilir ya da bir koşula bağlanabilir; koşul tutmazsa oyuncuya görünmez.',
        hazirla: haritalarPaneli
      },
      {
        id: 'harita-ekle', bolum: 'Haritanı kur', kim: 'duman', poz: 'goster', hedef: 'harita-ekle', tur: 'eylem', yer: 'sag',
        metin: 'Yeni haritanı ekleyelim. Sonra ona resim ve pimler vereceğiz.',
        gorev: 'Harita ekle düğmesine bas',
        hazirla: haritalarPaneli,
        bitti: function () { return !!yeniHarita(); }
      },
      {
        id: 'harita-ad-resim', bolum: 'Haritanı kur', kim: 'ayaz', poz: 'goster', hedef: 'harita-ad', tur: 'eylem', yer: 'sag',
        metin: 'Haritanın adını yaz ve bir resim seç. Resim, oyuncunun haritada göreceği zemindir.',
        gorev: 'Haritanın adını yaz ve bir resim seç',
        gosterim: { eylem: 'yaz', metin: 'Kasaba haritası' },
        hazirla: haritalarPaneli,
        bitti: function () { var h = yeniHarita(); return !!(h && h.ad && String(h.ad).trim() && String(h.ad).trim() !== 'Yeni harita' && h.resim); }
      },
      {
        id: 'harita-pin-ekle', bolum: 'Haritanı kur', kim: 'duman', poz: 'goster', hedef: 'harita-alan', tur: 'eylem', yer: 'sag',
        metin: 'Harita alanına tıklayıp bir pim koy. Pim, oyuncunun gidebileceği bir yeri işaretler.',
        gorev: 'Harita alanına tıklayıp pim koy',
        hazirla: haritalarPaneli,
        bitti: function () { var h = yeniHarita(); return !!(h && Array.isArray(h.pins) && h.pins.length >= 1); }
      },
      {
        id: 'pin-ad-sahne', bolum: 'Haritanı kur', kim: 'ayaz', poz: 'goster', hedef: 'harita-pin-ad', tur: 'eylem', yer: 'sag',
        metin: 'Pimin adını yaz ve gidilecek sahneyi seç. Oyuncu bu pime tıklayınca o sahneye gider.',
        gorev: 'Pimin adını yaz (ör. Liman) ve sahnesini seç',
        gosterim: { eylem: 'yaz', metin: 'Liman' },
        hazirla: haritalarPaneli,
        bitti: function () {
          var p = dersPimi(); var s = Sglobal();
          return !!(p && p.ad && String(p.ad).trim() && String(p.ad).trim() !== 'Yeni yer' && p.sahne && s.scenes[p.sahne] && p.sahne !== bas.sahneId);
        }
      },
      {
        id: 'pin-kosul', bolum: 'Haritanı kur', kim: 'duman', poz: 'goster', hedef: 'harita-pin-kosul', tur: 'eylem', yer: 'sag',
        metin: 'Koşul değişkeni olarak Oyuncunun adını seç; karşılaştırmayı ≠ yap ve değeri boş bırak. Ad yazıldıysa pim görünür.',
        gorev: 'Koşulu Oyuncunun adı, karşılaştırma ≠ ve değer boş yap',
        ipucu: { kim: 'duman', metin: 'Koşulu seçince altında karşılaştırma ve değer alanı açılır.' },
        gosterim: function () { return { eylem: 'sec', metin: degiskenAdi(bas.degId) }; },
        hazirla: haritalarPaneli,
        bitti: function () {
          var p = dersPimi();
          return !!(p && p.kosul && p.kosul.var === bas.degId && p.kosul.op === '!=' && (p.kosul.value === '' || p.kosul.value === null || p.kosul.value === undefined));
        }
      },
      {
        id: 'harita-blogu-ekle', bolum: 'Oyuna koy', kim: 'ayaz', poz: 'goster', hedef: 'yeni-blok', tur: 'eylem', yer: 'sag',
        metin: 'Haritayı oyuna koyalım. Yaz kipinde Haritayı aç bloğunu ekleyip haritanı seçeceğiz.',
        gorev: 'Satır ekleme alanına / yazıp Haritayı aç bloğunu ekle',
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazHazirla,
        bitti: function () { return !!haritaBlogu(); }
      },
      {
        id: 'harita-blogu-sec', bolum: 'Oyuna koy', kim: 'duman', poz: 'goster', hedef: 'harita-blok-harita', tur: 'eylem', yer: 'sag',
        metin: 'Blokta, az önce kurduğun haritayı seç. Oyun bu bloğa gelince harita ekranını açar.',
        gorev: 'Blokta kurduğun haritayı seç',
        gosterim: function () { var h = yeniHarita(); return { eylem: 'sec', metin: h ? h.ad : '' }; },
        hazirla: function () { blokSec(haritaBlogu()); },
        bitti: function () {
          var b = haritaBlogu(); var h = yeniHarita();
          if (!b) return false;
          if (h) return b.harita === h.id;
          var s = Sglobal();
          return !!(s && (s.haritalar || []).some(function (x) { return x.id === b.harita; }));
        }
      },
      {
        id: 'oyuna-bas', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Şimdi oyunda deneyelim. Oyna düğmesi, seçili sahneden başlatır; kayıt defteri sahnen hazır.',
        gorev: 'Oyna\'ya bas',
        hazirla: yazHazirla,
        bitti: function () { return gorunur('oyna') || (function () { try { return typeof U !== 'undefined' && U.view === 'onizleme'; } catch (e) { return false; } })(); }
      },
      {
        id: 'oyunda-ad-yaz', bolum: 'Oyna', kim: 'duman', poz: 'dusun', tur: 'eylem',
        metin: 'Satıra tıklayıp ilerle, adını yazıp Tamam\'a bas. Adın değişkene yazılır ve harita açılır.',
        gorev: 'Adını yazıp Tamam\'a bas',
        bekleme: 1500,
        hedef: function () {
          try { if (document.querySelector('[data-tur="metin-giris-kutu"]')) return 'metin-giris-kutu'; } catch (e) { }
          return 'css:#game';
        },
        bitti: function () {
          try {
            return typeof OY !== 'undefined' && OY.st && OY.st.vars && !!String(OY.st.vars[bas.degId] || '').trim();
          } catch (e) { return false; }
        }
      },
      {
        id: 'haritada-yer-sec', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Haritada pimine tıkla. Seçtiğin yerin sahnesine gittiğini göreceksin.',
        gorev: 'Haritada pime tıkla',
        bekleme: 1500,
        hedef: function () {
          try {
            if (document.querySelector('[data-tur="harita-yer-sec"]')) return 'harita-yer-sec';
            if (document.querySelector('[data-tur="harita-ac-dugme"]')) return 'harita-ac-dugme';
          } catch (e) { }
          return 'harita-yer-sec';
        },
        bitti: function () {
          try {
            var p = dersPimi();
            return !!(p && typeof OY !== 'undefined' && OY.st && OY.st.sid === p.sahne);
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyun-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'sevin', hedef: 'css:#game', tur: 'bilgi',
        metin: 'Adın değişkende saklandı ve haritadan seçtiğin sahneye gittin. Metin girişi ve harita hikâyende böyle çalışır.'
      }
    ]
  });
})();
