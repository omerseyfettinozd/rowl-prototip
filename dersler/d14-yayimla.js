(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  'use strict';

  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = {};   /* kurulum anı ölçümleri */
  var alc = {};   /* alıştırmanın ilk yoklamasında alınan ölçümler */

  var telefonMu = function () { try { return !!(Y().isTelefon && Y().isTelefon()); } catch (e) { return false; } };
  var git = function (v) {
    try { var y = Y(); if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } if (typeof y.git === 'function') { y.git(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var panelAc = function (ad) {
    try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var yazHazir = function () { git('yaz'); renderle(); };
  var gorunur = function (id) {
    try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(id); } catch (e) { }
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(id); } catch (e) { }
    try { var el = document.querySelector('[data-dk-panel="' + id + '"]'); return !!(el && el.offsetParent !== null); } catch (e) { return false; }
  };
  var yayin = function () {
    try {
      if (typeof S !== 'undefined' && S.yayin && typeof S.yayin === 'object') return S.yayin;
    } catch (e) { }
    return {};
  };
  var buildsSayisi = function () { try { return (typeof S !== 'undefined' && Array.isArray(S.builds)) ? S.builds.length : 0; } catch (e) { return 0; } };
  var versionsSayisi = function () { try { return (typeof S !== 'undefined' && Array.isArray(S.versions)) ? S.versions.length : 0; } catch (e) { return 0; } };
  var diyalogAcik = function () {
    try { return !!document.querySelector('.p3-exp-dlg'); } catch (e) { return false; }
  };
  var diyalogKapat = function () {
    try {
      var w = document.querySelector('.p3-exp-dlg');
      var b = w && w.querySelector('[data-x="0"]');
      if (b) b.click();
      else if (w && w.closest && w.closest('.scrim')) w.closest('.scrim').remove();
    } catch (e) { }
  };
  var diyalogHazir = function () {
    yazHazir();
    try {
      if (!diyalogAcik()) {
        var el = document.querySelector('[data-a="openExport"]');
        if (el) el.click();
      }
    } catch (e) { }
  };
  var hedefSeciliMi = function (id) {
    try {
      var b = document.querySelector('[data-exp-t="' + id + '"]');
      return !!(b && (b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true'));
    } catch (e) { return false; }
  };
  var alistirmaOlc = function (anahtar, deger) {
    if (!Object.prototype.hasOwnProperty.call(alc, anahtar)) alc[anahtar] = deger;
    return alc[anahtar];
  };

  return {
    id: 'd14-yayimla',
    seviye: 4,
    sira: 21,
    baslik: 'Yayımla',
    ozet: 'Sorunları gözden geçir, hedefi ve sürüm ayarlarını seç, derleme iste ve oyununu paylaş.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['PL-01', 'VP-02', 'VP-04', 'ED-34', 'EK-12', 'EK-23', 'EK-24', 'EK-33', 'EK-30', 'EK-21', 'VP-13', 'VP-14', 'VP-15', 'VP-16', 'VP-17'],
    kapsamBilgi: ['PL-02', 'PL-03', 'PL-04', 'PL-05', 'PL-06', 'VP-03'],
    yardim: { sorunlar: 'sorunlar-ac', derleme: 'derleme-paneli', surumler: 'surum-al', 'onizleme-oyun': 'oyna-ac' },
    gerekli: function () {
      try {
        var y = Y();
        return (y.sahneler && y.sahneler().length) ? [] : ['sahne'];
      } catch (e) { return []; }
    },
    kurulum: function () {
      try {
        if (typeof S !== 'undefined') {
          bas.builds = buildsSayisi();
          bas.versions = versionsSayisi();
          bas.kanal = yayin().kanal || null;
          bas.webKod = yayin().webKod || '';
        }
      } catch (e) { }
      try {
        var y = Y();
        var sahneler = y.sahneler ? y.sahneler() : [];
        if (sahneler.length && typeof U !== 'undefined') {
          U.scene = sahneler[0].id;
          U.sel = { k: 'scene', id: sahneler[0].id };
        }
      } catch (e) { }
      yazHazir();
    },
    karsilama: {
      baslik: 'Yayımla',
      metin: 'Kendi hikâyeni yayımlayacaksın: sorunları gözden geçirip hedef ve sürüm ayarlarını seçecek, derleme isteyip bağlantını paylaşacaksın. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Sorunları gözden geçirdin, sürüm ayarlarını seçtin, derleme istedin ve bağlantını hazırladın. Gerçek çıktılar masaüstü Rowl uygulamasında üretilir.',
      ipucu: 'Derleme geçmişindeki Temizle düğmesi kayıtları siler.'
    },
    ogrenilenler: [
      'Sorunlar panelinde uyarıları okuma',
      'Yayın hedefleri ve sürüm ayarları',
      'Kanal, içerik etiketi ve yaş derecesi',
      'Derleme kaydı, doğrulama ve imza',
      'Web bağlantısı ve telefonda oyna'
    ],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Yayın ayarlarını yardımsız değiştir.',
      gorevler: [
        {
          metin: 'Sürüm kanalını değiştir',
          bitti: function () {
            try {
              var once = alistirmaOlc('kanal', yayin().kanal || null);
              return !!(once && yayin().kanal && yayin().kanal !== once);
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Sürümler panelinden bir anlık görüntü al',
          bitti: function () {
            try {
              var once = alistirmaOlc('versions', versionsSayisi());
              return versionsSayisi() > once;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Oyununu Oyna panelinde ilerlet ve bir seçim yap',
          bitti: function () {
            try { return !!(Y().secimYapildiMi && Y().secimYapildiMi()); } catch (e) { return false; }
          }
        },
        {
          metin: 'Android hedefiyle bir derleme iste (APK/AAB)',
          bitti: function () {
            try {
              var once = alistirmaOlc('builds', buildsSayisi());
              var yeni = (S.builds || []).slice(0, Math.max(0, buildsSayisi() - once));
              return yeni.some(function (b) { return b && b.targetId === 'android'; });
            } catch (e) { return false; }
          }
        },
        {
          metin: 'macOS hedefiyle bir derleme iste (.app paketi)',
          bitti: function () {
            try {
              var once = alistirmaOlc('builds', buildsSayisi());
              var yeni = (S.builds || []).slice(0, Math.max(0, buildsSayisi() - once));
              return yeni.some(function (b) { return b && b.targetId === 'macos'; });
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Dışa aktar düğmesi yayın ayarlarını açar; kanal Kararlı ya da Beta seçilir.',
        'Sürümler panelindeki Anlık görüntü al düğmesi bu hâli kaydeder.',
        'Oyna panelinde oyuna tıklayarak ilerle, seçenekte birini seç.',
        'Dışa aktar penceresinde Android kartını seçip Derle\'ye bas; uyarı çıkarsa Yine de derle de. Kayıt Derleme paneline düşer.',
        'Aynı pencerede macOS kartını seçip yeniden derle; çıktı listesinde Oyun.app görünür. iOS paketi de (.ipa) aynı akıştan geçer.'
      ]
    },
    adimlar: [
      {
        id: 'sorunlar-bilgi', bolum: 'Sorunlar', kim: 'ayaz', poz: 'anlat', tur: 'bilgi',
        hedef: 'sorunlar',
        metin: 'Yayımlamadan önce Sorunlar paneline bakılır. Ulaşılamayan sahne gibi hatalar burada listelenir; kullanılmayan varlık uyarıları derlemeyi durdurmaz.',
        /* C-Ders-01: telefonda sorunlar hedefi (statusbar/mobil sekme) gizli kalıyordu; panelin kendisini açınca mobil sekmesi görünür hedef olur. Masaüstü akışı aynı. */
        hazirla: function () { yazHazir(); if (telefonMu()) { panelAc('sorunlar'); renderle(); } }
      },
      {
        id: 'sorunlar-ac', bolum: 'Sorunlar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            var tel = telefonMu();
            if (tel) {
              var m = document.querySelector('.dk-madd');
              if (m) return 'css:.dk-madd';
            }
          } catch (e) { }
          return 'sorunlar';
        },
        metin: 'Sorunlar panelini açıp listeye bakalım. Listenin çoğu kullanılmayan varlık ve çevrilmemiş satır uyarısıdır; kaynağı olan satırdaki düğme seni kaynağa götürür, uyarılar derlemede ayrıca gösterilir.',
        telefonMetin: 'Şeritteki + düğmesiyle Sorunlar panelini ekleyelim. Listenin çoğu kullanılmayan varlık ve çevrilmemiş satır uyarısıdır.',
        gorev: 'Sorunlar panelini aç',
        hazirla: function () { yazHazir(); },
        bitti: function () { try { return gorunur('sorunlar'); } catch (e) { return false; } }
      },
      {
        id: 'disa-aktar-ac', bolum: 'Dışa aktar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'disa-aktar',
        metin: 'Sıra yayında. Dışa aktar düğmesi hedef seçimini, sürüm ayarlarını ve paylaşımı soran diyaloğu açar.',
        gorev: 'Dışa aktar diyaloğunu aç',
        hazirla: function () { yazHazir(); },
        bitti: function () { try { return diyalogAcik(); } catch (e) { return false; } }
      },
      {
        id: 'hedef-linux-sec', bolum: 'Dışa aktar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'yayim-hedef-linux-x64',
        metin: 'Sekiz hedef kartı var. Önce Linux x86_64\'ü seçelim; seçeneklerin hedefe göre değiştiğini göreceksin. Diğer kartlar: Web, Windows, macOS, Android, iOS ve yalnız paket.',
        gorev: 'Linux x86_64 hedefini seç',
        ipucu: { kim: 'duman', metin: 'Linux arm64 de aynı paket türleriyle gelir; sıradaki adımda paket türünü seçeceksin.' },
        hazirla: diyalogHazir,
        bitti: function () { try { return hedefSeciliMi('linux-x64'); } catch (e) { return false; } }
      },
      {
        id: 'paket-linux', bolum: 'Dışa aktar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            var b = document.querySelector('[data-tur="yayim-paket-appimage"]');
            if (b) return 'yayim-paket-appimage';
          } catch (e) { }
          return 'yayim-hedef-linux-x64';
        },
        metin: 'Linux hedefinde paket türü de seçilir: varsayılan Kendini açan .sh\'dir, ötekiler AppImage ve taşınabilir klasördür. AppImage\'ı seçelim; tek dosyada çalışan paket budur.',
        gorev: 'Linux paket türünü AppImage yap',
        ipucu: { kim: 'duman', metin: 'Taşınabilir klasör, dosyalarıyla birlikte taşınan kurulumdur; .sh ise kendini açan tek dosyadır.' },
        hazirla: function () {
          diyalogHazir();
          try {
            if (!hedefSeciliMi('linux-x64')) {
              var kart = document.querySelector('[data-tur="yayim-hedef-linux-x64"]');
              if (kart) kart.click();
            }
            var ai = document.querySelector('[data-tur="yayim-paket-appimage"]');
            if (ai && (ai.classList.contains('on') || ai.getAttribute('aria-pressed') === 'true')) {
              var sh = document.querySelector('[data-tur="yayim-paket-ac-sh"]');
              if (sh) sh.click();
            }
          } catch (e) { }
        },
        bitti: function () {
          try {
            var b = document.querySelector('[data-tur="yayim-paket-appimage"]');
            return !!(b && (b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true'));
          } catch (e) { return false; }
        }
      },
      {
        id: 'paket-windows', bolum: 'Dışa aktar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            var b = document.querySelector('[data-tur="yayim-paket-yukleyici"]');
            if (b) return 'yayim-paket-yukleyici';
          } catch (e) { }
          return 'yayim-hedef-windows';
        },
        metin: 'Windows hedefinde iki tür var: kurulum sihirbazlı Yükleyici ya da taşınabilir .exe. Yükleyici\'yi seçelim; kurulum.exe oyunla birlikte çıkar.',
        gorev: 'Windows paket türünü Yükleyici yap',
        ipucu: { kim: 'duman', metin: 'Taşınabilir .exe kurulmadan çalışan sürümdür; ikisi de aynı derleme kartından geçer.' },
        hazirla: function () {
          diyalogHazir();
          try {
            var kart = document.querySelector('[data-tur="yayim-hedef-windows"]');
            if (kart) kart.click();
            var yk = document.querySelector('[data-tur="yayim-paket-yukleyici"]');
            if (yk && (yk.classList.contains('on') || yk.getAttribute('aria-pressed') === 'true')) {
              var te = document.querySelector('[data-tur="yayim-paket-tasinabilir-exe"]');
              if (te) te.click();
            }
          } catch (e) { }
        },
        bitti: function () {
          try {
            var b = document.querySelector('[data-tur="yayim-paket-yukleyici"]');
            return !!(b && (b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true'));
          } catch (e) { return false; }
        }
      },
      {
        id: 'hedef-pkg-sec', bolum: 'Dışa aktar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'yayim-hedef-pkg',
        metin: 'Şimdi Yalnız paket kartını seçelim. Bu hedef taşınabilir .rowlpkg üretir ve imza anahtarı hazır gelir.',
        gorev: 'Yalnız paket (.rowlpkg) hedefini seç',
        ipucu: { kim: 'duman', metin: 'Android APK ya da AAB, iOS ise .ipa paketiyle gelir; hepsi aynı derleme akışından geçer.' },
        hazirla: diyalogHazir,
        bitti: function () { try { return hedefSeciliMi('pkg'); } catch (e) { return false; } }
      },
      {
        id: 'surum-adi', bolum: 'Dışa aktar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-exp-f="version"]',
        gosterim: { eylem: 'yaz', metin: '0.2.0' },
        metin: 'Sürüm adını 0.1.0 yerine kendi değerinle değiştir; örneğin 0.2.0 yaz. Bu ad derleme kaydına işlenir.',
        gorev: 'Sürüm adını 0.2.0 yap',
        hazirla: diyalogHazir,
        bitti: function () {
          try {
            var inp = document.querySelector('[data-exp-f="version"]');
            var v = inp ? String(inp.value || '').trim() : '';
            return v === '0.2.0';
          } catch (e) { return false; }
        }
      },
      {
        id: 'kanal-beta', bolum: 'Dışa aktar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'yayim-kanal',
        metin: 'Sürüm kanalı Beta olsun. Beta deneme sürümüdür; kararlı kanal herkese açılır. Seçimin derleme kaydına işlenir.',
        gorev: 'Beta kanalını seç',
        hazirla: diyalogHazir,
        bitti: function () { try { return yayin().kanal === 'beta'; } catch (e) { return false; } }
      },
      {
        id: 'etiket-yas-not', bolum: 'Dışa aktar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'yayim-icerik-etiket',
        metin: 'İçerik etiketini Macera, yaş derecesini 12+ yap ve sürüm notuna ilk yayın denemesi yaz.',
        gorev: 'Etiketi Macera, yaşı 12+ yap ve notu yaz',
        ipucu: { kim: 'duman', metin: 'Üç alan da derleme kaydına birlikte işlenir.' },
        hazirla: diyalogHazir,
        bitti: function () {
          try {
            var y = yayin();
            return y.icerikEtiketi === 'Macera' && y.yas === '12+' && String(y.not || '').indexOf('İlk yayın denemesi') >= 0;
          } catch (e) { return false; }
        }
      },
      {
        id: 'koruma-imza', bolum: 'Dışa aktar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'yayim-varlik-koruma',
        metin: 'Varlık koruma ve kayıt imzası anahtarlarını açalım. Koruma paket adlarını karıştırır; imza kurcalanmış kayıtta başarımları kapatır.',
        gorev: 'Varlık koruma ve kayıt imzası anahtarlarını aç',
        hazirla: diyalogHazir,
        bitti: function () {
          try { var y = yayin(); return !!y.karistir && !!y.kayitImzasi; } catch (e) { return false; }
        }
      },
      {
        id: 'web-paylas', bolum: 'Paylaş', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'yayim-web-paylas',
        metin: 'Web\'de oyna bağlantısını hazırlayalım. Bağlantı hazır olunca tarayıcıda çalışan yayın adresi görünür.',
        gorev: 'Bağlantıyı hazırla düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Bağlantıyı kopyala düğmesi adresi panoya kopyalar.' },
        hazirla: diyalogHazir,
        bitti: function () {
          try {
            if (!yayin().webKod) return false;
            var el = document.querySelector('[data-tur="yayim-web-link"]');
            return !!(el && String(el.textContent || '').indexOf('rowl.example') >= 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'telefon-esle', bolum: 'Paylaş', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'yayim-telefon-esle',
        metin: 'Telefonda oyna için eşleşme kodu alalım. Kodu telefonuna okut, sonra bağlandı olarak işaretle.',
        gorev: 'Eşleşme kodunu al ve bağlandı olarak işaretle',
        hazirla: diyalogHazir,
        bitti: function () {
          try { var y = yayin(); return !!y.telefonKod && !!y.telefonBagli; } catch (e) { return false; }
        }
      },
      {
        id: 'derle', bolum: 'Paylaş', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-exp-run]',
        metin: 'Derle\'ye basalım. Uyarı çıkarsa Yine de derle deriz. Bu prototip gerçek derleme yapmaz; kaydı yazar ve durumu bir kartla gösterir.',
        gorev: 'Derle düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Kartta Doğrula, Paketle, Derle ve İmzala adımları akar; sonunda dosya listesi görünür.' },
        hazirla: diyalogHazir,
        bitti: function () {
          try { return buildsSayisi() > (typeof bas.builds === 'number' ? bas.builds : 0); } catch (e) { return false; }
        }
      },
      {
        id: 'derleme-paneli', bolum: 'Paylaş', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:#p3-build-card [data-bc-panel]',
        metin: 'Önceki kart doğrulama sonucunu, imza durumunu ve çıktı dosyalarını gösterir; prototipte benzetimdir, gerçek dosya üretilmez. Karttaki Derleme paneli düğmesine basalım; kayıt kanal ve imza rozetleriyle listelenir.',
        ipucu: { kim: 'duman', metin: 'Çıktı listesinde seçtiğin paket türünün dosyası görünür: .rowlpkg, kurulum.exe ya da AppImage gibi.' },
        gorev: 'Derleme panelini aç',
        hazirla: function () { renderle(); },
        bitti: function () { try { return gorunur('derleme'); } catch (e) { return false; } }
      },
      {
        id: 'surum-al', bolum: 'Paylaş', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'surum-al',
        metin: 'Sürümler paneli bu hâli saklar. Anlık görüntü al düğmesi oyunun o anki hâlini elle kaydeder.',
        gorev: 'Anlık görüntü al',
        hazirla: function () {
          yazHazir(); panelAc('surumler'); renderle();
          var surumDugme = function () { var b = document.querySelector('[data-tur="surum-al"]'); if (b) b.scrollIntoView({ block: 'center' }); };
          surumDugme();
          setTimeout(surumDugme, 120);
        },
        bitti: function () {
          try { return versionsSayisi() > (typeof bas.versions === 'number' ? bas.versions : 0); } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'oyna',
        metin: 'Son olarak yayımladığın oyunu Oyna panelinde görelim.',
        gorev: 'Oyna\'ya bas',
        hazirla: function () { diyalogKapat(); yazHazir(); },
        bitti: function () {
          try {
            if (gorunur('oyna')) return true;
            var g = document.querySelector('#game');
            return !!(g && g.offsetParent !== null);
          } catch (e) { return false; }
        }
      },
      {
        id: 'yayim-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', tur: 'bilgi', hedef: null,
        metin: 'Sorunları gözden geçirdin, paket derlemesi istedin, bağlantını hazırlayıp anlık görüntünü aldın. Kendi oyunun yayımlanmaya hazır.',
        ipucu: { kim: 'duman', metin: 'Sürüm kanalı ve notu her derlemede yeniden seçilir.' }
      }
    ]
  };
})());
