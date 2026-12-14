(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = { sahneIds: [], secSayi0: 2, grupSayi0: 0, secId: null, secSceneId: null, ulasilamayanId: null };
  var alBas = {};

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && window.DOCK.panelGorunur && window.DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var goGuvenli = function (v) {
    try { var y = Y(); if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } if (typeof y.git === 'function') { y.git(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var panelAc = function (ad) {
    try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
  };
  var nidVer = function (onEk) {
    try { if (typeof nid === 'function') return nid(onEk); } catch (e) { }
    return String(onEk || 'id') + Date.now().toString(36) + Math.floor(Math.random() * 9999);
  };
  var secimBul = function () {
    try {
      var list = Y().secimBloklari && Y().secimBloklari();
      if (list && list.length) return list[0];
    } catch (e) { }
    try {
      var sahneler = (Y().sahneler && Y().sahneler()) || [];
      for (var i = 0; i < sahneler.length; i++) {
        var s = sahneler[i];
        if (s && Array.isArray(s.blocks)) for (var j = 0; j < s.blocks.length; j++) if (s.blocks[j].t === 'choice') {
          try { Object.defineProperty(s.blocks[j], 'sceneId', { value: s.id, enumerable: false, configurable: true, writable: true }); } catch (e) { }
          return s.blocks[j];
        }
      }
    } catch (e) { }
    return null;
  };
  var secim = function () {
    var b = secimBul();
    if (b && bas.secId && b.id !== bas.secId) {
      var list = [];
      try { list = Y().secimBloklari() || []; } catch (e) { }
      for (var i = 0; i < list.length; i++) if (list[i].id === bas.secId) return list[i];
      return b;
    }
    return b;
  };
  var secimSahneId = function () {
    var b = secimBul();
    if (b && (b.sceneId || b.sahneId)) return b.sceneId || b.sahneId;
    if (bas.secSceneId) return bas.secSceneId;
    try {
      var ids = Object.keys(S.scenes || {});
      for (var i = 0; i < ids.length; i++) {
        var s = S.scenes[ids[i]];
        if (s && Array.isArray(s.blocks) && s.blocks.some(function (x) { return x.t === 'choice'; })) return ids[i];
      }
    } catch (e) { }
    return null;
  };
  var ulasilabilirler = function () {
    var gorulen = {}, kuyruk = [];
    try {
      var start = S.start && S.scenes[S.start] ? S.start : Object.keys(S.scenes || {})[0];
      if (!start) return gorulen;
      kuyruk.push(start); gorulen[start] = true;
      while (kuyruk.length) {
        var sid = kuyruk.shift();
        var s = S.scenes[sid];
        if (!s || !Array.isArray(s.blocks)) continue;
        s.blocks.forEach(function (b) {
          var hedefler = [];
          if (b.t === 'choice' && Array.isArray(b.options)) b.options.forEach(function (o) { if (o && o.to) hedefler.push(o.to); });
          if (b.t === 'jump' && b.to) hedefler.push(b.to);
          if (b.t === 'cond') { if (b.to) hedefler.push(b.to); if (b.elseTo) hedefler.push(b.elseTo); }
          hedefler.forEach(function (h) { if (S.scenes[h] && !gorulen[h]) { gorulen[h] = true; kuyruk.push(h); } });
        });
      }
    } catch (e) { }
    return gorulen;
  };
  var ulasilamayanlar = function () {
    var out = [];
    try {
      var r = ulasilabilirler();
      Object.keys(S.scenes || {}).forEach(function (id) { if (!r[id]) out.push(id); });
    } catch (e) { }
    return out;
  };
  var yeniSahneId = function () {
    try {
      var ids = Object.keys(S.scenes || {});
      for (var i = 0; i < ids.length; i++) if (bas.sahneIds.indexOf(ids[i]) < 0) return ids[i];
    } catch (e) { }
    return null;
  };
  var secimiSec = function () {
    goGuvenli('yaz');
    try {
      var sid = secimSahneId(); var b = secimBul();
      if (typeof U !== 'undefined' && sid) { U.scene = sid; U.sel = b ? { k: 'block', id: b.id } : { k: 'scene', id: sid }; }
    } catch (e) { }
    renderle();
  };
  var sahnelerHazirla = function () {
    goGuvenli('yaz');
    panelAc('sahneler');
    renderle();
  };
  var sorunlarHazirla = function () {
    goGuvenli('yaz');
    panelAc('sorunlar');
    renderle();
  };
  var akisaGit = function () {
    goGuvenli('akis');
    renderle();
  };
  var alTaban = function (ad, deger) {
    if (!Object.prototype.hasOwnProperty.call(alBas, ad)) alBas[ad] = deger;
    return alBas[ad];
  };

  return {
    id: 'd03-secim',
    seviye: 1,
    sira: 3,
    baslik: 'Seçimler ve dallanma',
    ozet: 'Oyuncuya seçim sun, hedefleri bağla ve yolların Akış\'ta nasıl göründüğünü gör.',
    sure: 9,
    proje: 'hikaye',
    kapsam: ['OY-05', 'OY-07', 'HK-01', 'HK-16', 'ED-25', 'OY-01', 'OY-37', 'ED-43'],
    kapsamBilgi: ['ED-16'],
    yardim: { sahneler: 'yeni-sahne-olustur', sorunlar: 'yeni-sahne-yolu-yok', akis: 'akis-kipine-gec', 'onizleme-oyun': 'oyna-ac' },
    gerekli: function () {
      var eksik = [];
      try {
        var b = secimBul();
        if (!b) eksik.push('seçim bloğu');
        else if (!Array.isArray(b.options) || b.options.length < 2) eksik.push('iki seçenek');
        if (!S.scenes || Object.keys(S.scenes).length < 3) eksik.push('bağlanacak sahneler');
        if (!ulasilamayanlar().length) eksik.push('ulaşılamayan sahne örneği');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (typeof S !== 'undefined' && S.scenes) {
          if (!S.project || typeof S.project !== 'object') S.project = {};
          if (!Array.isArray(S.project.flowGroups)) S.project.flowGroups = [];
          var b = secimBul();
          var sid = b ? secimSahneId() : null;
          if (!b || !sid) {
            try { var s0 = Y().ilkSahne && Y().ilkSahne(); if (s0 && s0.id) { sid = s0.id; } } catch (e) { }
            if (!sid) sid = S.start && S.scenes[S.start] ? S.start : Object.keys(S.scenes)[0];
            var sc = sid ? S.scenes[sid] : null;
            if (sc) {
              if (!Array.isArray(sc.blocks)) sc.blocks = [];
              var digerler = Object.keys(S.scenes).filter(function (id) { return id !== sid; });
              if (digerler.length < 1) {
                var ekId = nidVer('s-ders');
                S.scenes[ekId] = { title: 'Yeni sahne', bg: null, x: (sc.x || 60) + 360, y: (sc.y || 120) + 120, blocks: [] };
                digerler.push(ekId);
                notlar.push('Seçimin bağlanacağı bir sahne ekledim.');
              }
              b = { id: nidVer('b-ders'), t: 'choice', options: [{ text: 'Birinci yol', to: digerler[0] }, { text: 'İkinci yol', to: digerler[1] || digerler[0] }] };
              sc.blocks.push(b);
              notlar.push('Hikâyene iki seçenekli bir seçim bloğu ekledim.');
            }
          } else if (!Array.isArray(b.options) || b.options.length < 2) {
            if (!Array.isArray(b.options)) b.options = [];
            var diger2 = Object.keys(S.scenes).filter(function (id) { return id !== sid; });
            while (b.options.length < 2 && diger2.length) b.options.push({ text: b.options.length === 0 ? 'Birinci yol' : 'İkinci yol', to: diger2[b.options.length] || diger2[0] });
            notlar.push('Seçim bloğuna ikinci bir seçenek ekledim.');
          }
          b = secimBul();
          sid = secimSahneId();
          if (!ulasilamayanlar().length) {
            var yeniId = nidVer('s-ders');
            var enX = 60, enY = 120;
            Object.keys(S.scenes).forEach(function (id) { var x = S.scenes[id] && S.scenes[id].x; var y = S.scenes[id] && S.scenes[id].y; if (typeof x === 'number') enX = Math.max(enX, x); if (typeof y === 'number') enY = Math.max(enY, y); });
            S.scenes[yeniId] = { title: 'Deneme sahnesi', bg: null, x: enX + 40, y: enY + 220, blocks: [] };
            try {
              if (Array.isArray(S.chapters) && S.chapters.length) {
                if (!Array.isArray(S.chapters[0].scenes)) S.chapters[0].scenes = [];
                if (S.chapters[0].scenes.indexOf(yeniId) < 0) S.chapters[0].scenes.push(yeniId);
              }
            } catch (e) { }
            notlar.push('Sorunlar panelinde ulaşılamayan sahneyi görmek için boş bir sahne ekledim.');
          }
          bas.sahneIds = Object.keys(S.scenes);
          bas.secId = b ? b.id : null;
          bas.secSceneId = sid;
          bas.secSayi0 = b && Array.isArray(b.options) ? b.options.length : 2;
          bas.grupSayi0 = Array.isArray(S.project.flowGroups) ? S.project.flowGroups.length : 0;
          var ul = ulasilamayanlar();
          bas.ulasilamayanId = ul.length ? ul[0] : null;
          try { if (typeof U !== 'undefined' && sid) { U.scene = sid; U.sel = b ? { k: 'block', id: b.id } : { k: 'scene', id: sid }; } } catch (e) { }
          renderle();
        }
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Seçimini yardımsız büyüt: yeni seçenek ekle ve bir sahneye bağla.',
      gorevler: [
        {
          metin: 'Seçimine yeni bir seçenek ekle',
          bitti: function () {
            var b = secim();
            var sayi = b && Array.isArray(b.options) ? b.options.length : 0;
            return sayi > alTaban('secSayi', sayi);
          }
        },
        {
          metin: 'Yeni seçeneğe bir metin yaz',
          bitti: function () {
            var b = secim();
            var sayi = b && Array.isArray(b.options) ? b.options.length : 0;
            var i = alTaban('secSayi', sayi);
            var o = b && Array.isArray(b.options) ? b.options[i] : null;
            return !!(o && o.text && String(o.text).trim());
          }
        },
        {
          metin: 'Yeni seçeneği bir sahneye bağla',
          bitti: function () {
            var b = secim();
            var sayi = b && Array.isArray(b.options) ? b.options.length : 0;
            var i = alTaban('secSayi', sayi);
            var o = b && Array.isArray(b.options) ? b.options[i] : null;
            try { return !!(o && o.to && S.scenes[o.to]); } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Seçim bloğunda Seçenek ekle düğmesine bas.',
        'Yeni seçeneğin metin alanına yolun adını yaz.',
        'Yeni seçeneğin yanındaki hedef düğmesinden bir sahne seç.'
      ]
    },
    karsilama: {
      baslik: 'Seçimler ve dallanma',
      metin: 'Kendi hikâyende yeni bir seçenek ekleyecek, hedef sahne bağlayacak ve yolları Akış\'ta göreceksin. Yaklaşık 9 dakika sürer.'
    },
    bitis: {
      metin: 'Yeni bir yol kurdun, hedefini bağladın ve oyunda o yolu denedin.',
      ipucu: 'Bir sonraki adım: seçimlerin değişkenlerle sonucunu hatırlamak.'
    },
    ogrenilenler: [
      'Seçim bloğu ve çok seçenek',
      'Seçeneğe hedef sahne bağlama',
      'Akış\'ta oklar ve grup çerçevesi',
      'Ulaşılamayan sahne ve Sorunlar',
      'Seçimde ilerlememe ve oyunda yeni yolu deneme'
    ],
    adimlar: [
      {
        id: 'secim-blok-bilgi', bolum: 'Seçim', kim: 'ayaz', poz: 'anlat', hedef: 'secim-blok', tur: 'bilgi',
        metin: 'Bu blok, oyuncuya söz hakkı verir. Her seçenek ayrı bir sahneye giden bir yoldur; seçenek sayısı büyüyebilir.',
        hazirla: secimiSec
      },
      {
        id: 'secenek-ekle', bolum: 'Seçim', kim: 'duman', poz: 'goster', hedef: 'secenek-ekle', tur: 'eylem',
        metin: 'Seçenek ekle düğmesine basıp bir yol daha açalım.',
        gorev: 'Yeni bir seçenek ekle',
        ipucu: { kim: 'duman', metin: 'Her seçenek ayrı bir yere gider; az sonra metnini yazacağız.' },
        hazirla: secimiSec,
        bitti: function () { var b = secim(); return !!(b && Array.isArray(b.options) && b.options.length > bas.secSayi0); }
      },
      {
        id: 'yeni-secenek-metni', bolum: 'Seçim', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Yeni seçeneğin metnini yaz. Oyuncu bunu düğmede görecek; örneğin "Vadideki yolu izle" yazabilirsin.',
        gorev: 'Yeni seçeneğe bir metin yaz',
        gosterim: { eylem: 'yaz', metin: 'Vadideki yolu izle' },
        hedef: function () {
          var b = secim();
          return b ? 'css:.blk[data-b="' + b.id + '"] .chs .ch:nth-child(' + (bas.secSayi0 + 1) + ') .tx' : 'secenek-ekle';
        },
        hazirla: secimiSec,
        bitti: function () {
          var b = secim();
          var o = b && Array.isArray(b.options) ? b.options[bas.secSayi0] : null;
          return !!(o && o.text && String(o.text).trim());
        }
      },
      {
        id: 'yeni-sahne-olustur', bolum: 'Dallan', kim: 'ayaz', poz: 'goster', hedef: 'yeni-sahne', tur: 'eylem',
        metin: 'Yeni yolun bir yere gitmesi gerek. Sahneler panelinden Yeni sahne düğmesine bas.',
        gorev: 'Yeni bir sahne oluştur',
        ipucu: { kim: 'duman', metin: 'Yeni sahne Akış\'ta da hemen belirir. Ekranın altında "Yeni sahne eklendi" bildirimini göreceksin.' },
        hazirla: sahnelerHazirla,
        bitti: function () { return !!yeniSahneId(); }
      },
      {
        id: 'yeni-sahne-yolu-yok', bolum: 'Dallan', kim: 'duman', poz: 'dusun', hedef: 'sorunlar', tur: 'bilgi',
        metin: 'Yeni sahnene henüz hiçbir yol gelmiyor. Durum çubuğundaki uyarı ve Sorunlar paneli bunu söyler; düzeltelim.',
        telefonMetin: 'Yeni sahnene henüz hiçbir yol gelmiyor. Sorunlar sekmesi bunu söyler; düzeltelim.',
        hazirla: sorunlarHazirla
      },
      {
        id: 'hedef-bagla', bolum: 'Dallan', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Yeni seçeneğin yanındaki hedef düğmesine tıkla ve az önce oluşturduğun sahneyi seç. Menüde sahne adları listelenir.',
        gorev: 'Yeni seçeneğin hedefini yeni sahneye ayarla',
        hedef: function () {
          var b = secim();
          return b ? 'css:.blk[data-b="' + b.id + '"] [data-a="pickTarget"][data-i="' + bas.secSayi0 + '"]' : 'secenek-hedef';
        },
        hazirla: secimiSec,
        bitti: function () {
          var b = secim();
          var o = b && Array.isArray(b.options) ? b.options[bas.secSayi0] : null;
          var y = yeniSahneId();
          return !!(o && y && o.to === y);
        }
      },
      {
        id: 'akis-kipine-gec', bolum: 'Akış', kim: 'duman', poz: 'goster', hedef: 'kip-akis', tur: 'eylem',
        metin: 'Şimdi Akış kipine geçip yolları kuşbakışı görelim.',
        gorev: 'Akış kipine geç',
        hazirla: secimiSec,
        bitti: function () { return pg('akis'); }
      },
      {
        id: 'akista-sahneyi-sec', bolum: 'Akış', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Seçimini içeren sahnenin düğümüne tıkla. Oklar bu sahneden çıkan yolları gösterir.',
        gorev: 'Seçim sahnesinin düğümünü seç',
        hedef: function () {
          var sid = secimSahneId();
          return sid ? 'css:.node[data-n="' + sid + '"]' : 'akis-tuval';
        },
        hazirla: function () {
          akisaGit();
          try {
            var sid = secimSahneId(); var y = yeniSahneId();
            var farkli = y && y !== sid ? y : null;
            if (!farkli) {
              var ids = Object.keys(S.scenes || {});
              for (var i = 0; i < ids.length; i++) if (ids[i] !== sid) { farkli = ids[i]; break; }
            }
            if (typeof U !== 'undefined' && farkli) { U.scene = farkli; U.sel = { k: 'scene', id: farkli }; }
            renderle();
          } catch (e) { }
        },
        bitti: function () { try { return pg('akis') && typeof U !== 'undefined' && U.scene === secimSahneId(); } catch (e) { return false; } }
      },
      {
        id: 'akis-oklar-bilgi', bolum: 'Akış', kim: 'ayaz', poz: 'anlat', hedef: 'akis-tuval', tur: 'bilgi',
        metin: 'Oklar oyuncunun gidebileceği yolları gösterir. İki seçenek aynı sahneye giderse o sahnede iki ok buluşur; dallanmak, sonra aynı sahnede buluşmaktır.',
        hazirla: akisaGit
      },
      {
        id: 'grup-olustur', bolum: 'Akış', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Akış araç çubuğundaki Grup ekle düğmesine bas. Çerçeve sahneleri bir arada tutar; boş alana sağ tık ya da uzun basma da aynı menüyü açar.',
        gorev: 'Bir grup çerçevesi ekle',
        ipucu: { kim: 'duman', metin: 'Grup ekle düğmesi tuvalin üstündeki araç çubuğundadır.' },
        hedef: 'akis-grup-ekle',
        hazirla: akisaGit,
        bitti: function () { try { return !!(S.project && Array.isArray(S.project.flowGroups) && S.project.flowGroups.length > bas.grupSayi0); } catch (e) { return false; } }
      },
      {
        id: 'grup-baslik', bolum: 'Akış', kim: 'ayaz', poz: 'anlat', hedef: 'grup-baslik', tur: 'bilgi',
        metin: 'Grup çerçevesi başlığından taşınır, köşesinden boyutlandırılır. Başlığına dokununca adı yerinde değişir; menüden renklendirilir ya da silinir. Daralt düğmesi çerçeveyi tek düğüme indirip alt graf yapar.',
        hazirla: akisaGit
      },
      {
        id: 'ulasamayan-sahne', bolum: 'Akış', kim: 'duman', poz: 'dusun', hedef: 'sorunlar', tur: 'bilgi',
        metin: 'Sahnelerinden birine hiçbir yol gelmiyor; oyuncu oraya hiç varamaz. Sorunlar paneli ulaşılamayan sahneyi listeler, Akış\'ta da uyarı görünür.',
        telefonMetin: 'Sahnelerinden birine hiçbir yol gelmiyor; oyuncu oraya hiç varamaz. Sorunlar sekmesinde listelenir.',
        hazirla: sorunlarHazirla
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Baştan oynayarak yeni yolunu deneyelim. Oyna panelini aç.',
        gorev: "Oyna'ya bas",
        hazirla: secimiSec,
        bitti: function () {
          try { return pg('oyna') || (typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay))); }
          catch (e) { return false; }
        }
      },
      {
        id: 'secimde-ilerlememe', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Oyun alanına tıklayarak seçim ekranına gel. Seçim ekrandayken tıklamak oyunu ilerletmez; oyun senin seçimini bekler.',
        gorev: 'Seçim ekranı gelene kadar oyun alanını ilerlet',
        ipucu: { kim: 'duman', metin: 'Satırları tıklayarak geç; seçim düğmeleri görününce oyun durur. Klavyede 1-9 tuşlarıyla da seçim yapabilirsin.' },
        bekleme: 2500,
        bitti: function () {
          try { return !!(bas.secId && typeof OY !== 'undefined' && OY.st && OY.st.choice === bas.secId); }
          catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-yeni-yol', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Eklediğin seçeneği seç ve yeni sahnene gittiğini gör.',
        gorev: 'Eklediğin seçimi yap',
        ipucu: { kim: 'duman', metin: 'Başka yolu seçersen Baştan ile geri dönüp tekrar deneyebilirsin.' },
        bekleme: 2500,
        bitti: function () {
          var y = yeniSahneId();
          try {
            return !!(y && typeof OY !== 'undefined' && OY.st && Array.isArray(OY.st.path) && OY.st.path.indexOf(y) >= 0);
          } catch (e) { return false; }
        }
      }
    ]
  };
})());
