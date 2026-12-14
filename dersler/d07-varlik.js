(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var bas = { klasorler: [], varlikAdlari: [], bgRef: null };
  var alc = {};   /* alıştırmanın ilk yoklamasında alınan ölçümler */
  var alistirmaOlc = function (anahtar, deger) {
    if (!Object.prototype.hasOwnProperty.call(alc, anahtar)) alc[anahtar] = deger;
    return alc[anahtar];
  };
  var kapiSayisi = function () {
    var n = 0;
    try {
      if (typeof LOGS !== 'undefined' && Array.isArray(LOGS)) LOGS.forEach(function (l) { if (l && String(l.msg || l.ileti || '').indexOf('desteklenmeyen') >= 0) n++; });
    } catch (e) { }
    return n;
  };
  var donusturAdayi = function () {
    var liste = (S.assets || []).filter(function (a) { return a.kind === 'bg' && a.scope === 'proje'; });
    var i, a;
    for (i = 0; i < liste.length; i++) { a = liste[i]; if (!a.donusturuldu && (a.url || /PNG/.test(a.size || '') || /PNG/.test(a.meta || ''))) return a; }
    for (i = 0; i < liste.length; i++) { a = liste[i]; if (!a.donusturuldu) return a; }
    return liste.length ? liste[0] : null;
  };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var ilkId = function () {
    try { var s = Y.ilkSahne && Y.ilkSahne(); if (s && s.id) return s.id; } catch (e) { }
    try { if (S.start && S.scenes && S.scenes[S.start]) return S.start; return S.scenes ? Object.keys(S.scenes)[0] : null; } catch (e) { return null; }
  };
  var sahne = function () { try { var id = ilkId(); return id ? S.scenes[id] : null; } catch (e) { return null; } };
  var bgRef = function () { var s = sahne(); return s ? String(s.bg || '') + '|' + String(s.bgUrl || '') : ''; };
  var varlikBul = function (adlar, turler, kapsam) {
    try {
      var list = S.assets || [];
      for (var i = 0; i < adlar.length; i++) for (var j = 0; j < list.length; j++) if (list[j].name === adlar[i]) return list[j];
      for (var k = 0; k < turler.length; k++) for (var m = 0; m < list.length; m++) if (list[m].kind === turler[k] && list[m].scope === kapsam) return list[m];
      for (var n = 0; n < turler.length; n++) for (var p = 0; p < list.length; p++) if (list[p].kind === turler[n]) return list[p];
    } catch (e) { }
    return null;
  };
  var wsHazir = function (panel) {
    try {
      var tv = (typeof U !== 'undefined') ? U.view : null;
      var ws = tv === 'yaz' || tv === 'akis' || tv === 'sahne' || (typeof tv === 'string' && tv.indexOf('ca-') === 0);
      if (!ws) goGuvenli('yaz');
    } catch (e) { }
    try { panelAc(panel); } catch (e) { }
    try { setTimeout(function () { panelAc(panel); }, 60); } catch (e) { }
  };
  var panelVarlik = function () {
    wsHazir('varliklar');
  };
  var filtreTemiz = function () {
    try {
      if (typeof U !== 'undefined') {
        U.ascope = 'proje';
        U.afolder = null;
        U.akind = 'all';
        U.aq = '';
      }
    } catch (e) { }
    panelVarlik();
    renderle();
  };
  var varlikSecHazirligi = function (asset, scope) {
    try {
      if (typeof U !== 'undefined') {
        U.ascope = scope;
        U.afolder = null;
        U.akind = 'all';
        U.aq = '';
        if (asset) U.asset = asset.id;
      }
    } catch (e) { }
    panelVarlik();
    renderle();
  };
  var tileHedef = function (asset) {
    return asset ? 'css:.at[data-id="' + asset.id + '"]' : 'css:.at';
  };
  var pg = function (id) { try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; } };
  var magazaAssetSayisi = function () {
    try { return (S.assets || []).filter(function (a) { return String(a.from || '').indexOf('magaza:') === 0; }).length; } catch (e) { return 0; }
  };

  return {
    id: 'd07-varlik',
    seviye: 2,
    sira: 7,
    baslik: 'Varlıklar',
    ozet: 'Klasörle, süz ve ara; görseli sahneye ata, genel koleksiyondan ve mağazadan ekle.',
    sure: 8,
    proje: 'hikaye',
    kapsam: ['ED-09', 'ED-10', 'VP-07', 'VP-08', 'VP-09', 'VP-11'],
    kapsamBilgi: [],
    yardim: { varliklar: 'varlik-tanit', magaza: 'magaza-ekle' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!S.folders || !Array.isArray(S.folders.proje) || !S.folders.proje.length) eksik.push('proje klasörü');
        if (!varlikBul([], ['bg'], 'proje')) eksik.push('arka plan görseli');
        if (!varlikBul([], ['bg', 'sound'], 'genel')) eksik.push('genel koleksiyon varlığı');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (!S.folders || typeof S.folders !== 'object') S.folders = { proje: [], genel: [] };
        if (!Array.isArray(S.folders.proje)) S.folders.proje = [];
        if (!Array.isArray(S.folders.genel)) S.folders.genel = [];
        if (!S.folders.proje.length) {
          S.folders.proje.push('Görseller');
          notlar.push('Projene bir klasör ekledim.');
        }
        if (!Array.isArray(S.assets)) S.assets = [];
        if (!varlikBul([], ['bg'], 'proje')) {
          S.assets.unshift({ id: 'ders-bg', name: 'sahne-gorseli.png', kind: 'bg', art: 'cliff', meta: 'Arka plan', size: '1,0 MB, PNG', scope: 'proje', folder: S.folders.proje[0], origin: 'olusturuldu' });
          notlar.push('Sahneye atamak için örnek bir görsel ekledim.');
        }
        bas.klasorler = S.folders.proje.slice();
        bas.varlikAdlari = S.assets.map(function (a) { return a.name; });
        bas.bgRef = bgRef();
        bas.magazaSayisi = magazaAssetSayisi();
        bas.pk1Sayisi = (S.assets || []).filter(function (a) { return a.from === 'magaza:pk1'; }).length;
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Kitaplığı yardımsız kullan: mağazadan ekle, seç ve sahneye ata.',
      gorevler: [
        {
          metin: 'Mağazadan Gece ve Fırtına Sesleri paketini ekle',
          bitti: function () {
            try { return (S.assets || []).some(function (a) { return a.from === 'magaza:pk2'; }); } catch (e) { return false; }
          }
        },
        {
          metin: 'Vadi sis görselini ilk sahnede kullan',
          bitti: function () {
            try {
              var s = sahne();
              if (!s) return false;
              if (s.bgUrl) {
                var a = (S.assets || []).find(function (x) { return x.url === s.bgUrl; });
                return !!(a && a.name === 'vadi-sis.png');
              }
              return s.bg === 'hills' && bgRef() !== bas.bgRef;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Mağazadan eklediğin bir varlığı seç ve kökenini gör',
          bitti: function () {
            try {
              if (typeof U === 'undefined' || !U.asset) return false;
              var once = alistirmaOlc('secim', U.asset);
              if (U.asset === once) return false;
              var a = (S.assets || []).find(function (x) { return x.id === U.asset; });
              return !!(a && (a.origin === 'magaza' || String(a.from || '').indexOf('magaza:') === 0));
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Varlık mağazası panelinde Gece ve Fırtına Sesleri kartındaki Projeye ekle düğmesine bas.',
        'vadi-sis.png görselini seç, sonra sahnede kullan düğmesine bas.',
        'Sonra Varlıklar panelinde kökeni Mağaza yazan karoya dokun; ayrıntısı sağda görünür.'
      ]
    },
    karsilama: {
      baslik: 'Varlıklar',
      metin: 'Kendi kitaplığında klasör açıp arama yapacak, bir görseli sahneye atayacak ve mağazadan paket ekleyeceksin. Yaklaşık 8 dakika sürer.'
    },
    bitis: {
      metin: 'Kitaplığın düzenli: klasörlerin, rozetlerin ve sahne görsellerin yerinde.',
      ipucu: 'Bir sonraki adım: sahne nesneleriyle görselleri yerleştirip oynatmak.'
    },
    ogrenilenler: [
      'Klasör seçme ve yeni klasör oluşturma',
      'Tür süzgeci ve ad/etiketle arama',
      'Arka plan görselini sahneye atama',
      'Genel koleksiyondan ve mağazadan projeye ekleme',
      'Köken ve kullanılmayan rozetleri, biçim kapısı',
      'Desteklenmeyen biçimi reddetme ve WebP/OGG dönüştürme benzetimi'
    ],
    adimlar: [
      {
        id: 'varlik-tanit', bolum: 'Klasör ve süzgeç', kim: 'ayaz', poz: 'anlat', hedef: 'css:#agrid', tur: 'bilgi',
        metin: 'Varlık kitaplığında projenin dosyaları ile bütün projelerin paylaştığı genel koleksiyon yan yana durur. Resimler, sesler ve yazı tipleri burada toplanır.',
        telefonMetin: 'Varlıklar bu panelde. Arama ve tür çipleriyle istediğini bulursun.',
        hazirla: filtreTemiz
      },
      {
        id: 'klasor-sec', bolum: 'Klasör ve süzgeç', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var f = (bas.klasorler && bas.klasorler[0]) || 'Fener';
          return 'css:.frow[data-s="proje"][data-f="' + f + '"]';
        },
        metin: 'İlk proje klasörüne bakalım. Klasörler dosyaları sahnelerine göre gruplamanı sağlar.',
        gorev: 'İlk proje klasörünü aç',
        ipucu: { kim: 'duman', metin: 'Klasöre çift tıklarsan adını değiştirebilirsin.' },
        telefondaAtla: true,
        hazirla: filtreTemiz,
        bitti: function () {
          try {
            var f = (bas.klasorler && bas.klasorler[0]) || null;
            return typeof U !== 'undefined' && U.ascope === 'proje' && !!f && U.afolder === f;
          } catch (e) { return false; }
        }
      },
      {
        id: 'tur-suzgeci', bolum: 'Klasör ve süzgeç', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="aKind"][data-k="music"]', tur: 'eylem',
        metin: 'Üstteki çipler türü süzer. Müzik çipine basıp yalnız müzikleri görelim.',
        gorev: 'Müzik türünü seç',
        hazirla: function () {
          try {
            if (typeof U !== 'undefined') {
              U.ascope = 'proje'; U.afolder = null; U.akind = 'all'; U.aq = '';
            }
          } catch (e) { }
          panelVarlik();
          renderle();
        },
        bitti: function () { try { return typeof U !== 'undefined' && U.akind === 'music'; } catch (e) { return false; } }
      },
      {
        id: 'varlik-ara', bolum: 'Klasör ve süzgeç', kim: 'duman', poz: 'goster', hedef: 'css:input[aria-label="Varlık ara"]', tur: 'eylem',
        metin: 'Adı ya da etiketiyle arayabilirsin. Gece yazıp eşleşen görselleri gör.',
        gorev: 'Gece yazarak ara',
        gosterim: { eylem: 'yaz', metin: 'gece' },
        ipucu: { kim: 'duman', metin: 'Etiketler de aranır; fırtına yazmak da gece görselini bulur.' },
        hazirla: filtreTemiz,
        bitti: function () { try { return typeof U !== 'undefined' && typeof U.aq === 'string' && U.aq.toLocaleLowerCase('tr').indexOf('gece') >= 0; } catch (e) { return false; } }
      },
      {
        id: 'yeni-klasor', bolum: 'Klasör ve süzgeç', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="aNewFolder"][data-s="proje"]', tur: 'eylem',
        metin: 'Kendi klasörünü oluştur. Yeni klasöre basıp bir ad yaz ve Enter\'a dokun.',
        gorev: 'Yeni klasör oluştur ve adlandır',
        gosterim: { eylem: 'yaz', metin: 'Benim klasörüm' },
        ipucu: { kim: 'duman', metin: 'Hazır adı bırakma; kendi adını yazıp Enter\'a basarsan adım geçer.' },
        telefondaAtla: true,
        hazirla: filtreTemiz,
        bitti: function () {
          try {
            if (!S.folders || !Array.isArray(S.folders.proje)) return false;
            return S.folders.proje.some(function (f) {
              return bas.klasorler.indexOf(f) < 0 && !/^Yeni klasör( \d+)?$/.test(f);
            });
          } catch (e) { return false; }
        }
      },
      {
        id: 'varlik-sec', bolum: 'Sahneye atama', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return tileHedef(varlikBul(['kasaba-aksam.png'], ['bg'], 'proje')); },
        metin: 'Kasaba akşamı görselini seçelim. Ayrıntıları sağdaki panelde görünür.',
        gorev: 'Kasaba akşamı görselini seç',
        ipucu: { kim: 'duman', metin: 'Telefonda sahneye atamayı Sahne kipindeki Denetçi\'den yaparsın; masaüstünde sağ paneldeki düğme atar.' },
        hazirla: function () {
          try { if (typeof U !== 'undefined') U.asset = null; } catch (e) { }
          filtreTemiz();
        },
        bitti: function () {
          try {
            var a = varlikBul(['kasaba-aksam.png'], ['bg'], 'proje');
            return !!(a && typeof U !== 'undefined' && U.asset === a.id);
          } catch (e) { return false; }
        }
      },
      {
        id: 'sahneye-ata', bolum: 'Sahneye atama', kim: 'ayaz', poz: 'goster', hedef: 'a:useBg', tur: 'eylem',
        metin: 'Seçili görseli ilk sahnene atayalım. Düğmeye basınca sahnenin arka planı değişir.',
        gorev: 'Görseli sahnede kullan',
        telefondaAtla: true,
        hazirla: function () {
          try { if (typeof U !== 'undefined') U.scene = ilkId(); } catch (e) { }
          varlikSecHazirligi(varlikBul(['kasaba-aksam.png'], ['bg'], 'proje'), 'proje');
        },
        bitti: function () { return bgRef() !== bas.bgRef; }
      },
      {
        id: 'genel-koleksiyon', bolum: 'Koleksiyon ve mağaza', kim: 'duman', poz: 'goster', hedef: 'css:.frow[data-s="genel"][data-f=""]', tur: 'eylem',
        metin: 'Genel koleksiyon her projede kullanılabilir. Onun kök satırına geçelim.',
        gorev: 'Genel koleksiyona git',
        telefondaAtla: true,
        hazirla: filtreTemiz,
        bitti: function () { try { return typeof U !== 'undefined' && U.ascope === 'genel'; } catch (e) { return false; } }
      },
      {
        id: 'projeye-ekle', bolum: 'Koleksiyon ve mağaza', kim: 'duman', poz: 'goster', hedef: 'a:aToProj', tur: 'eylem',
        metin: 'Genel koleksiyondan bir görseli projeye ekleyelim. Düğme dosyayı projenin koleksiyonuna kopyalar; geneldeki aslı kalır.',
        gorev: 'Projeye ekle düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Aynısı proje dosyasından da Genel koleksiyona kaydedilebilir.' },
        telefondaAtla: true,
        hazirla: function () { varlikSecHazirligi(varlikBul(['gece-gokyuzu.png'], ['bg'], 'genel'), 'genel'); },
        bitti: function () {
          try {
            var g = varlikBul(['gece-gokyuzu.png'], ['bg'], 'genel');
            return !!(g && (S.assets || []).some(function (a) { return a.from === g.id && a.scope === 'proje'; }));
          } catch (e) { return false; }
        }
      },
      {
        id: 'magaza-ekle', bolum: 'Koleksiyon ve mağaza', kim: 'ayaz', poz: 'goster', hedef: 'magaza-projeye-ekle-ilk', tur: 'eylem',
        metin: 'Varlık mağazasında hazır paketler durur. Kıyı Kasabası Arka Planları paketindeki Projeye ekle düğmesine bas; paket projene gerçek varlık olarak girer.',
        gorev: 'Mağazadan Kıyı Kasabası paketini projene ekle',
        ipucu: { kim: 'duman', metin: 'Eklediğin varlıklarda köken Mağaza yazar. Zaten ekli paketlerin düğmesi kapalıdır.' },
        hazirla: function () {
          wsHazir('magaza');
          renderle();
        },
        bitti: function () {
          try { return (S.assets || []).filter(function (a) { return a.from === 'magaza:pk1'; }).length > (typeof bas.pk1Sayisi === 'number' ? bas.pk1Sayisi : 0); } catch (e) { return false; }
        }
      },
      {
        id: 'bicim-kapisi', bolum: 'Rozetler ve içe aktarma', kim: 'ayaz', poz: 'goster', hedef: 'a:aImport', tur: 'eylem',
        metin: 'İçe aktarma yalnız resim (PNG, JPG, WebP, GIF, SVG, AVIF) ve ses (OGG, MP3, WAV, FLAC) kabul eder. İçe aktar\'a basıp bir metin dosyası (.txt) gibi desteklenmeyen bir dosya seç; kapı onu açık hatayla reddeder.',
        gorev: 'İçe aktarmada desteklenmeyen bir dosya seç ve reddi gör',
        ipucu: { kim: 'duman', metin: 'Dosya seçiciden Tüm dosyalar aralığından .txt seç. Reddedilen dosya kitaplığa girmez; hata Konsol\'a da düşer.' },
        hazirla: function () {
          bas.kapi = kapiSayisi();
          filtreTemiz();
        },
        bitti: function () { return kapiSayisi() > (typeof bas.kapi === 'number' ? bas.kapi : 0); }
      },
      {
        id: 'donustur-webp', bolum: 'Rozetler ve içe aktarma', kim: 'ayaz', poz: 'goster', hedef: 'varlik-webp-cevir', tur: 'eylem',
        metin: 'Büyük resimler oyunu şişirir. Seçili görselin WebP\'ye çevir (benzetim) düğmesine bas; denetçide önce ve sonra boyutu ile Dönüştürüldü rozetini görürsün.',
        gorev: 'Seçili görseli WebP benzetimiyle dönüştür',
        ipucu: { kim: 'duman', metin: 'Aynı benzetim seslerde OGG\'ye çevir diye geçer. İçe aktarırken üstteki Dönüştür işaretliyse yeni gelenler de dönüştürülür.' },
        hazirla: function () {
          var a = donusturAdayi();
          try {
            if (a && a.donusturuldu) {
              a.donusturuldu = false; a.webpCevir = false;
              a.name = String(a.name).replace(/\.webp$/, '.png');
              if (!a.url && a.size && !/PNG/.test(a.size)) a.size = String(a.size).replace(/WEBP/, 'PNG');
            }
          } catch (e) { }
          bas.donusturId = a ? a.id : null;
          varlikSecHazirligi(a, 'proje');
        },
        bitti: function () {
          try {
            if (!bas.donusturId) return false;
            var a = (S.assets || []).find(function (x) { return x.id === bas.donusturId; });
            return !!(a && a.donusturuldu === true && a.donusturTur === 'webp');
          } catch (e) { return false; }
        }
      },
      {
        id: 'kullanilmayan-sec', bolum: 'Rozetler ve içe aktarma', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { return bas.kullanilmayanId ? 'css:.at[data-id="' + bas.kullanilmayanId + '"]' : 'css:.at:has([data-tur="varlik-kullanilmayan"])'; },
        metin: 'Üzerinde Kullanılmayan yazan bir karoya dokun. Ayrıntısında kökeni ve kullanıldığı yerleri görürsün; kullanılmayanlar projeyi şişirir.',
        gorev: 'Kullanılmayan rozetli bir varlığı seç',
        hazirla: function () {
          filtreTemiz();
          renderle();
          bas.kullanilmayanId = null;
          try {
            var chip = document.querySelector('.at [data-tur="varlik-kullanilmayan"]');
            var karo = chip ? chip.closest('.at') : null;
            if (karo) bas.kullanilmayanId = karo.getAttribute('data-id');
            var karolar = Array.prototype.slice.call(document.querySelectorAll('.at'));
            var dolu = null;
            for (var i = 0; i < karolar.length; i++) { if (!karolar[i].querySelector('[data-tur="varlik-kullanilmayan"]')) { dolu = karolar[i]; break; } }
            if (dolu && typeof U !== 'undefined') { U.asset = dolu.getAttribute('data-id'); renderle(); }
          } catch (e) { }
        },
        bitti: function () {
          try {
            return !!(bas.kullanilmayanId && typeof U !== 'undefined' && U.asset === bas.kullanilmayanId);
          } catch (e) { return false; }
        }
      },
      {
        id: 'varlik-ice-aktar', bolum: 'Rozetler ve içe aktarma', kim: 'ayaz', poz: 'goster', hedef: 'a:aImport', tur: 'eylem',
        metin: 'Kendi dosyanı da ekleyebilirsin. İçe aktar düğmesi dosya seçiciyi açar; desteklenen bir resim ya da ses seç.',
        gorev: 'İçe aktar ile bir dosya seç',
        ipucu: { kim: 'duman', metin: 'Dosyayı pencereye sürükleyip bırakmak da aynı içe aktarmayı yapar.' },
        hazirla: filtreTemiz,
        bitti: function () {
          try {
            if (!Array.isArray(S.assets)) return false;
            return S.assets.some(function (a) { return a.isNew && a.url && bas.varlikAdlari.indexOf(a.name) < 0; });
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Atadığın arka planı oyunda görelim. Oyna panelini aç.',
        gorev: "Oyna'ya bas",
        hazirla: function () { goGuvenli('yaz'); },
        bitti: function () {
          try { return pg('oyna') || (typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay))); }
          catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-ilerle', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="oyNext"]', tur: 'eylem',
        metin: 'Oyun alanına dokunarak ilk satırları ilerlet. Yeni arka planın ekranda olduğunu gör.',
        gorev: 'Oyunda en az bir satır ilerlet',
        bekleme: 1500,
        bitti: function () {
          try {
            if (Y.secimYapildiMi && Y.secimYapildiMi()) return true;
            return !!(typeof OY !== 'undefined' && OY && Array.isArray(OY.hist) && OY.hist.length > 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'varlik-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Klasörledin, süzdün, aradın ve görseli sahneye attın. Silinen varlık Ctrl Z ile geri gelir; emin olmadığında onu da dene.',
        ipucu: { kim: 'duman', metin: 'Varlığı klasör satırına sürüklemek de taşır; sağ paneldeki Klasör menüsü de aynı işi yapar.' }
      }
    ]
  };
})());
