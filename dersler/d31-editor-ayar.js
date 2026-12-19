(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  'use strict';

  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = {};   /* adım hazırlıklarında alınan başlangıç ölçümleri */
  var alc = {};   /* alıştırmada ilk yoklamada alınan ölçümler */

  var telefonMu = function () { try { return !!(Y().isTelefon && Y().isTelefon()); } catch (e) { return false; } };
  var git = function (v) {
    try { var y = Y(); if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } if (typeof y.git === 'function') { y.git(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var panelAc = function (ad) {
    try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
  };
  var gorunur = function (id) {
    try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(id); } catch (e) { }
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(id); } catch (e) { return false; }
  };
  var ayarAcik = function () { return !!document.querySelector('.p3-set-dlg'); };
  var ayarKapat = function () {
    try {
      var b = document.querySelector('.p3-set-ft [data-x="0"]') || document.querySelector('.p3-set-hd [data-x="0"]');
      if (b) b.click();
    } catch (e) { }
  };
  var ayarAc = function (sekme) {
    return function () {
      ayarKapat();
      try { if (window.P3 && typeof window.P3.openSettingsDlg === 'function') window.P3.openSettingsDlg(sekme); } catch (e) { }
      renderle();
    };
  };
  var temaSimdi = function () { return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'; };
  var dilSimdi = function () {
    try { if (window.ROWL_DIL && typeof window.ROWL_DIL.dil === 'function') return window.ROWL_DIL.dil(); } catch (e) { }
    return document.documentElement.dataset.uiLang === 'en' ? 'en' : 'tr';
  };
  var erisim = function () {
    try { if (window.B1 && typeof window.B1.erisim === 'function') return window.B1.erisim(); } catch (e) { }
    try { return JSON.parse(localStorage.getItem('rowl-b1-erisim-v1') || '{}'); } catch (e) { return {}; }
  };
  var kip = function () {
    try { if (window.B1 && typeof window.B1.kip === 'function') return window.B1.kip(); } catch (e) { }
    try { return localStorage.getItem('rowl-b1-kip') || 'ileri'; } catch (e) { return 'ileri'; }
  };
  var ilkSahneId = function () {
    try { var s = Y().ilkSahne && Y().ilkSahne(); if (s && s.id) return s.id; } catch (e) { }
    try { return (typeof S !== 'undefined' && S.start && S.scenes && S.scenes[S.start]) ? S.start : null; } catch (e) { return null; }
  };
  var yazaGit = function () {
    git('yaz');
    try {
      var id = ilkSahneId();
      if (id && typeof U !== 'undefined') { U.scene = id; U.sel = { k: 'scene', id: id }; }
    } catch (e) { }
    renderle();
  };
  var sahneBasligi = function () {
    try {
      var id = ilkSahneId();
      var s = id && typeof S !== 'undefined' && S.scenes ? S.scenes[id] : null;
      return s ? String(s.title || '') : '';
    } catch (e) { return ''; }
  };
  var alistirmaOlc = function (anahtar, deger) {
    if (!Object.prototype.hasOwnProperty.call(alc, anahtar)) alc[anahtar] = deger;
    return alc[anahtar];
  };
  var paneliKapat = function (id) {
    try { if (window.DOCK && typeof window.DOCK.closePanel === 'function') window.DOCK.closePanel(id); } catch (e) { }
  };

  return {
    id: 'd31-editor-ayar',
    seviye: 4,
    sira: 31,
    baslik: 'Editörü kendine göre ayarla',
    ozet: 'Tema, ölçek, karşıtlık, hareket ve arayüz dilini ayarla; geri alıp yinele, panelleri bul.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['ED-18', 'ED-26', 'ED-30', 'ED-31', 'ED-32', 'ED-33', 'ED-41'],
    yardim: { 'geri-alma': 'geri-al', konsol: 'konsol-ac', sorunlar: 'sorunlar-ac', 'onizleme-oyun': 'oyna-ac' },
    gerekli: function () {
      try {
        var y = Y();
        return (y.sahneler && y.sahneler().length) ? [] : ['sahne'];
      } catch (e) { return []; }
    },
    kurulum: function () {
      var degisti = false;
      /* Tema: koyu başlangıç (adımda Açık seçilecek) */
      try {
        if (temaSimdi() !== 'dark') {
          document.documentElement.dataset.theme = 'dark';
          try { localStorage.setItem('rowl-theme', 'dark'); } catch (e) { }
          try { if (window.DOCK && window.DOCK.syncPopoutsTheme) window.DOCK.syncPopoutsTheme(); } catch (e) { }
          degisti = true;
        }
      } catch (e) { }
      /* Arayüz dili: Türkçe başlangıç (adımda English seçilecek). Gerçek düğmeyle ayarla ki kayıt tutarlı olsun. */
      try {
        if (dilSimdi() !== 'tr') {
          ayarAc('genel')();
          var b = document.querySelector('[data-es="lang"][data-v="tr"]');
          if (b) b.click();
          ayarKapat();
          degisti = true;
        }
      } catch (e) { }
      /* Ölçek %100, karşıtlık ve azaltılmış hareket kapalı başlangıç */
      try {
        var er = erisim();
        if (typeof A !== 'undefined' && A && typeof A.b1OlcekSet === 'function' && Number(er.olcek || 1) !== 1) {
          A.b1OlcekSet({ dataset: { v: '1' } });
          degisti = true;
        }
      } catch (e) { }
      try {
        var er2 = erisim();
        if (typeof A !== 'undefined' && A && typeof A.b1ErisToggle === 'function') {
          var sahte = function (k) {
            return {
              dataset: { k: k },
              classList: { toggle: function () { } },
              setAttribute: function () { }
            };
          };
          if (er2.contrast) { A.b1ErisToggle(sahte('contrast')); degisti = true; }
          if (er2.motion) { A.b1ErisToggle(sahte('motion')); degisti = true; }
        }
      } catch (e) { }
      /* Kip: ileri başlangıç (adımda Basit seçilecek) */
      try {
        if (kip() !== 'ileri' && window.B1 && typeof window.B1.kipAyarla === 'function') {
          window.B1.kipAyarla('ileri');
          degisti = true;
        }
      } catch (e) { }
      yazaGit();
      return degisti ? 'Bu ders için tema, dil, ölçek ve kipi başlangıç durumuna aldım.' : '';
    },
    karsilama: {
      baslik: 'Editörü kendine göre ayarla',
      metin: 'Kendi hikâyende çalışacağız: ayar penceresinden tema, dil ve erişimi değiştirecek, geri alıp yineleyecek, panelleri bulacak ve telefon kipini deneyeceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Tema, dil, ölçek, karşıtlık ve hareket ayarlarını yaptın; geri alıp yineledin, Konsol ve Sorunlar panellerini buldun, Basit ve İleri kipler arasında geçtin.',
      ipucu: 'Telefonda editör ilk açılışta Basit kipte gelir; seçimin bu tarayıcıda saklanır.'
    },
    ogrenilenler: [
      'Ayarlar penceresi ve sekmeleri',
      'Tema, arayüz dili ve yazı ölçeği',
      'Yüksek karşıtlık ve azaltılmış hareket',
      'Geri al, yinele ve geri alma geçmişi',
      'Konsol ve Sorunlar panelleri; Basit ve İleri kip'
    ],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Ayarları ve panelleri yardımsız kullan.',
      gorevler: [
        {
          metin: 'Diyalog geçmişi panelini aç',
          bitti: function () {
            try {
              var once = alistirmaOlc('gecmisGor', gorunur('gecmis'));
              if (!once && gorunur('gecmis')) alc.gecmisOldu = true;
              return !!alc.gecmisOldu;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Kayıt yuvaları panelini aç',
          bitti: function () {
            try {
              var once = alistirmaOlc('kayitGor', gorunur('kayit'));
              if (!once && gorunur('kayit')) alc.kayitOldu = true;
              return !!alc.kayitOldu;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Arayüz dilini Türkçe yap',
          bitti: function () {
            try {
              var once = alistirmaOlc('dilOnce', dilSimdi());
              return once === 'en' && dilSimdi() === 'tr';
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Önce oyundan çıkıp Yaz kipine dön, sonra Pencereler menüsünden Diyalog geçmişini işaretleyip sekmesine geç.',
        'Pencereler menüsünden Kayıt yuvalarını işaretleyip sekmesine geç.',
        'Editör ayarlarını aç; Genel sekmesindeki Türkçe düğmesine bas. Masaüstünde üst çubuktaki öbür menüden, telefonda Projeler ekranındaki menüden açılır.'
      ]
    },
    adimlar: [
      {
        id: 'ayarlar-bilgi', bolum: 'Ayarlar penceresi', kim: 'ayaz', poz: 'anlat', tur: 'bilgi',
        hedef: 'css:[data-es-tab="genel"]',
        metin: 'Editör ayarları tek pencerede toplanır. Masaüstünde üst çubuktaki öbür menüden ya da Ctrl+, ile açılır; telefonda Projeler ekranındaki menüden girilir.',
        ipucu: { kim: 'duman', metin: 'Sekmeler: Genel, Görünüm, Kısayollar, Canlı eşleme, Veri, Eklentiler, Erişim, Proje ve kayıt, Hesap ve Yapay zekâ.' },
        hazirla: ayarAc('genel')
      },
      {
        id: 'dil-en', bolum: 'Ayarlar penceresi', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-es="lang"][data-v="en"]',
        metin: 'Arayüz dilini English yap. Üst çubuk ve panel adlarıyla sekme adları İngilizceye döner; ders kartları Türkçe kalır.',
        gorev: 'Arayüz dilini English yap',
        ipucu: { kim: 'duman', metin: 'Düğmeler seçilince ayar hemen uygulanır ve bu tarayıcıda saklanır.' },
        hazirla: ayarAc('genel'),
        bitti: function () { try { return dilSimdi() === 'en'; } catch (e) { return false; } }
      },
      {
        id: 'gorunum-sekmesi', bolum: 'Ayarlar penceresi', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-es-tab="gorunum"]',
        metin: 'Görünüm sekmesine geç. Sekme adı İngilizce görünür; tema ve yazı boyutu buradadır.',
        gorev: 'Görünüm sekmesine geç',
        hazirla: ayarAc('genel'),
        bitti: function () { try { return ayarAcik() && !!document.querySelector('[data-es="theme"]'); } catch (e) { return false; } }
      },
      {
        id: 'tema-acik', bolum: 'Görünüm ve erişim', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-es="theme"][data-v="light"]',
        metin: 'Açık temayı seç. Editörün renkleri açılır; oyunun kendi renklerinde bir değişiklik olmaz.',
        gorev: 'Açık temaya geç',
        ipucu: { kim: 'duman', metin: 'Koyu düğmesiyle aynı sekmeden geri dönersin.' },
        hazirla: ayarAc('gorunum'),
        bitti: function () { try { return temaSimdi() === 'light'; } catch (e) { return false; } }
      },
      {
        id: 'erisim-sekmesi', bolum: 'Görünüm ve erişim', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-es-tab="b1-erisim"]',
        metin: 'Erişim sekmesine geç. Ölçek, karşıtlık ve hareket ayarları buradadır.',
        gorev: 'Erişim sekmesine geç',
        hazirla: ayarAc('gorunum'),
        bitti: function () { try { return ayarAcik() && !!document.querySelector('[data-a="b1ErisToggle"]'); } catch (e) { return false; } }
      },
      {
        id: 'olcek-115', bolum: 'Görünüm ve erişim', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'arayuz-olcegi-115',
        metin: 'Arayüz ölçeğini %115 yap. Bütün editör büyür; seçim bu tarayıcıda kalıcıdır.',
        gorev: 'Arayüz ölçeğini %115 yap',
        gosterim: { eylem: 'tikla' },
        hazirla: ayarAc('b1-erisim'),
        bitti: function () { try { return Number(erisim().olcek || 1) === 1.15; } catch (e) { return false; } }
      },
      {
        id: 'karsit-ac', bolum: 'Görünüm ve erişim', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="b1ErisToggle"][data-k="contrast"]',
        metin: 'Yüksek karşıtlığı aç. Yazı ve çizgiler güçlenir, açık temada da okunaklı kalır.',
        gorev: 'Yüksek karşıtlığı aç',
        hazirla: ayarAc('b1-erisim'),
        bitti: function () { try { return !!erisim().contrast; } catch (e) { return false; } }
      },
      {
        id: 'hareket-ac', bolum: 'Görünüm ve erişim', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="b1ErisToggle"][data-k="motion"]',
        metin: 'Azaltılmış hareketi de aç. Geçişler en aza iner; tarayıcı tercihin de başlangıçta okunur.',
        gorev: 'Azaltılmış hareketi aç',
        ipucu: { kim: 'duman', metin: 'İki anahtar da Erişim sekmesindedir; kapatmak için yine basarsın.' },
        hazirla: ayarAc('b1-erisim'),
        bitti: function () { try { return !!erisim().motion; } catch (e) { return false; } }
      },
      {
        id: 'ayar-kapat', bolum: 'Görünüm ve erişim', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:.p3-set-ft [data-x="0"]',
        metin: 'Ayarların hazır. Tamam düğmesiyle pencereyi kapat.',
        gorev: 'Tamam düğmesiyle pencereyi kapat',
        hazirla: ayarAc('b1-erisim'),
        bitti: function () { try { return !ayarAcik(); } catch (e) { return false; } }
      },
      {
        id: 'degisiklik-yap', bolum: 'Geri alma ve geçmiş', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'sahne-adi',
        metin: 'Şimdi geri almayı deneyeceğiz. İlk sahnenin adının sonuna bir sözcük ekle.',
        gorev: 'Sahne adına bir sözcük ekle',
        gosterim: { eylem: 'yaz', metin: ' deneme' },
        ipucu: { kim: 'duman', metin: 'Yazmayı bitirince Tab tuşuyla alandan çık.' },
        hazirla: function () {
          ayarKapat();
          yazaGit();
          bas.titleOnce = sahneBasligi();
        },
        bitti: function () {
          try {
            var t = sahneBasligi();
            return !!(t && typeof bas.titleOnce === 'string' && t !== bas.titleOnce);
          } catch (e) { return false; }
        }
      },
      {
        id: 'geri-al', bolum: 'Geri alma ve geçmiş', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-dk-panel="geri-alma"] [data-a="undo"]',
        metin: 'Geri alma geçmişi panelindeki Geri al düğmesine bas. Sahne adı eski haline döner.',
        gorev: 'Geri al düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Aynı işi Ctrl+Z de yapar; telefonda paneldeki düğme esastır.' },
        hazirla: function () { yazaGit(); panelAc('geri-alma'); renderle(); },
        bitti: function () {
          try { return typeof bas.titleOnce === 'string' && sahneBasligi() === bas.titleOnce; } catch (e) { return false; }
        }
      },
      {
        id: 'yinele', bolum: 'Geri alma ve geçmiş', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-dk-panel="geri-alma"] [data-a="redo"]',
        metin: 'Yinele düğmesi değişikliğini geri getirir. Bas ve sahne adının döndüğünü gör.',
        gorev: 'Yinele düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Ctrl Shift Z de yinele yapar. Geçmiş listesindeki satıra tıklayıp o noktaya da dönebilirsin.' },
        hazirla: function () { yazaGit(); panelAc('geri-alma'); renderle(); },
        bitti: function () {
          try {
            var t = sahneBasligi();
            return !!(t && typeof bas.titleOnce === 'string' && t !== bas.titleOnce);
          } catch (e) { return false; }
        }
      },
      {
        id: 'konsol-ac', bolum: 'Panelleri bul', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'pencereler',
        metin: 'Pencereler menüsünden Konsol panelini aç. Kayıtlar ve uyarılar orada akar; telefonda da aynı üst çubuk düğmesi görünür.',
        gorev: 'Pencereler menüsünden Konsol panelini aç',
        ipucu: { kim: 'duman', metin: 'İşaretleyince Konsol sekmesi üstte belirir; sekmesine tıklayınca panel görünür.' },
        hazirla: function () {
          yazaGit();
          if (gorunur('konsol')) paneliKapat('konsol');
          renderle();
        },
        bitti: function () { try { return gorunur('konsol'); } catch (e) { return false; } }
      },
      {
        id: 'sorunlar-ac', bolum: 'Panelleri bul', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try { if (Y().hedefBul && Y().hedefBul('sorunlar')) return 'sorunlar'; } catch (e) { }
          return 'pencereler';
        },
        metin: 'Sorunlar panelini de aç. Projenin uyarıları ve hataları burada listelenir.',
        gorev: 'Sorunlar panelini aç',
        ipucu: { kim: 'duman', metin: 'İşaretleyince sekmesi belirir; sekmesine tıklayınca panel görünür. Telefonda Pencereler menüsü esastır.' },
        hazirla: function () {
          yazaGit();
          if (gorunur('sorunlar')) paneliKapat('sorunlar');
          renderle();
        },
        bitti: function () { try { return gorunur('sorunlar'); } catch (e) { return false; } }
      },
      {
        id: 'basit-kip', bolum: 'Telefon kipi', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'basit-ileri-kip',
        metin: 'Şimdi Basit kipi seç. İleri paneller gizlenir; bu kip telefonda editörün ilk açılış düzenidir.',
        telefonMetin: 'Telefonda editör ilk açılışta Basit kipte gelir. Şimdi Basit düğmesine basalım.',
        gorev: 'Basit kipe geç',
        ipucu: { kim: 'duman', metin: 'Betik, Konsol, Etkinlik, Mikser, Derleme ve Sürümler panelleri gizlenir.' },
        hazirla: function () { ayarKapat(); yazaGit(); bas.kipOnce = kip(); },
        bitti: function () { try { return kip() === 'basit' && bas.kipOnce !== 'basit'; } catch (e) { return false; } }
      },
      {
        id: 'ileri-kip', bolum: 'Telefon kipi', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'basit-ileri-kip',
        metin: 'İleri kipe dön. Masaüstünde Alt+K da aynı işi yapar.',
        telefonMetin: 'İleri düğmesine basarak tam düzene dönelim.',
        gorev: function () { return telefonMu() ? 'İleri düğmesine bas' : 'Alt+K ile İleri kipe dön ya da İleri düğmesine bas'; },
        hazirla: function () { ayarKapat(); yazaGit(); },
        bitti: function () { try { return kip() === 'ileri'; } catch (e) { return false; } }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'oyna',
        metin: 'Ayarların editörde nasıl göründüğünü gördün. Son olarak oyununu oyna.',
        gorev: 'Oyna düğmesine bas',
        hazirla: function () { ayarKapat(); yazaGit(); },
        bitti: function () { try { return gorunur('oyna'); } catch (e) { return false; } }
      },
      {
        id: 'kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', tur: 'bilgi', hedef: null,
        metin: 'Tema, ölçek, karşıtlık, hareket ve dil ayarlarını yaptın; geri alıp yineledin, Konsol ve Sorunlar panellerini buldun.',
        ipucu: { kim: 'duman', metin: 'Alıştırmada Diyalog geçmişi ve Kayıt yuvaları panellerini de açacaksın.' },
        hazirla: function () {
          /* Alıştırma görevleri önceden tamam görünmesin: bu iki panel varsayılan düzende açık gelir. */
          paneliKapat('gecmis');
          paneliKapat('kayit');
          renderle();
        }
      }
    ]
  };
})());
