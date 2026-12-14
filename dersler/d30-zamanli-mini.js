(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = { ids: {} };
  var zamanliDurum = { goruldu: false };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var git = function (v) { try { var y = Y(); if (typeof y.goGuvenli === 'function') y.goGuvenli(v); else if (typeof y.git === 'function') y.git(v); } catch (e) { } try { if (typeof go === 'function') go(v); } catch (e) { } };
  var panelAc = function (ad) { try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { } try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { } };
  var pg = function (id) { try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(id); } catch (e) { } try { return typeof panelGorunur === 'function' && !!panelGorunur(id); } catch (e) { return false; } };
  var oy = function () { try { if (typeof OY !== 'undefined' && OY) return OY; } catch (e) { } try { return window.OY || null; } catch (e) { return null; } };

  var ilkId = function () {
    try { var s = Y().ilkSahne && Y().ilkSahne(); if (s && s.id) return s.id; } catch (e) { }
    try { if (typeof S !== 'undefined' && S.start && S.scenes && S.scenes[S.start]) return S.start; } catch (e) { }
    try { return (typeof S !== 'undefined' && S.scenes) ? Object.keys(S.scenes)[0] : null; } catch (e) { return null; }
  };
  var ilkSahne = function () { try { var id = ilkId(); return (id && typeof S !== 'undefined' && S.scenes) ? S.scenes[id] : null; } catch (e) { return null; } };
  var bloklar = function (tip, yalnizIlk) {
    var out = [];
    try {
      if (typeof S === 'undefined' || !S.scenes) return out;
      var idxs = [];
      if (yalnizIlk) { var id = ilkId(); if (id) idxs.push(id); }
      else Object.keys(S.scenes).forEach(function (id) { idxs.push(id); });
      idxs.forEach(function (id) {
        var s = S.scenes[id];
        if (s && Array.isArray(s.blocks)) s.blocks.forEach(function (b) { if (b && b.t === tip) out.push(b); });
      });
    } catch (e) { }
    return out;
  };
  var baslangicYakala = function () {
    bas.ids = {};
    ['hizli-tepki', 'mini-oyun', 'odeme-reklam'].forEach(function (tip) {
      bas.ids[tip] = {};
      bloklar(tip, false).forEach(function (b) { bas.ids[tip][b.id] = true; });
    });
  };
  var yeni = function (tip) {
    return bloklar(tip, true).filter(function (b) { return !(bas.ids[tip] && bas.ids[tip][b.id]); });
  };
  var yeniBlok = function (tip, i) { var l = yeni(tip); return l[i || 0] || null; };
  var secimIlkSahne = function () {
    try {
      var s = ilkSahne();
      if (s && Array.isArray(s.blocks)) {
        for (var i = 0; i < s.blocks.length; i++) if (s.blocks[i].t === 'choice') return s.blocks[i];
      }
    } catch (e) { }
    return null;
  };
  var yazaGit = function () {
    git('yaz');
    try {
      var id = ilkId();
      if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = { k: 'scene', id: id }; }
    } catch (e) { }
    renderle();
  };
  var blokSec = function (blok) {
    git('yaz');
    try {
      var id = ilkId();
      if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = blok ? { k: 'block', id: blok.id } : { k: 'scene', id: id }; }
    } catch (e) { }
    renderle();
    panelAc('denetci');
    renderle();
  };
  var menuHedef = function (label) {
    return function () {
      try {
        var m = document.querySelector('#menu');
        if (m) {
          var its = m.querySelectorAll('.mi');
          for (var i = 0; i < its.length; i++) {
            if (its[i].textContent.indexOf(label) >= 0) return 'css:#menu .mi[data-i="' + its[i].getAttribute('data-i') + '"]';
          }
        }
      } catch (e) { }
      return 'yeni-blok';
    };
  };

  return {
    id: 'd30-zamanli-mini',
    seviye: 5,
    sira: 30,
    baslik: 'Zamanlı seçim, hızlı tepki ve mini oyunlar',
    ozet: 'Süre dolan seçim, hızlı tepki ve mini oyunlar ile reklam/satın alma bloğunu kur.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['EK-02', 'EK-06', 'EK-25', 'HK-22'],
    yardim: { yaz: 'qte-ekle', denetci: 'mini-tur', 'onizleme-oyun': 'oyuna-bas' },
    gerekli: function () {
      var eksik = [];
      try {
        var sc = secimIlkSahne();
        if (!sc) eksik.push('ilk sahnede seçim bloğu');
        else if (!Array.isArray(sc.options) || sc.options.length < 2) eksik.push('seçimde ikinci seçenek');
        if (typeof S !== 'undefined' && (!S.scenes || Object.keys(S.scenes).length < 2)) eksik.push('ikinci sahne');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        baslangicYakala();
        if (typeof S !== 'undefined' && S.scenes && Object.keys(S.scenes).length < 2) {
          S.scenes['ders-ikinci-sahne'] = {
            title: 'İkinci sahne',
            bg: null, x: 600, y: 300,
            blocks: [{ id: 'ders-ikinci-metin', t: 'narr', text: 'Zamanlı seçimde varsayılan seçenek buraya getirir.' }]
          };
          var bolum = (Array.isArray(S.chapters) && S.chapters[0] && typeof S.chapters[0] === 'object') ? S.chapters[0] : null;
          if (bolum) {
            if (!Array.isArray(bolum.scenes)) bolum.scenes = [];
            if (bolum.scenes.indexOf('ders-ikinci-sahne') < 0) bolum.scenes.push('ders-ikinci-sahne');
          }
          notlar.push('Varsayılan seçim için ikinci bir sahne ekledim.');
        }
        var sc = secimIlkSahne();
        var hedefId = null;
        try {
          var ids = Object.keys(S.scenes || {});
          var ilk = ilkId();
          for (var i = 0; i < ids.length; i++) if (ids[i] !== ilk) { hedefId = ids[i]; break; }
        } catch (e) { }
        if (!sc) {
          var s = ilkSahne();
          if (s) {
            if (!Array.isArray(s.blocks)) s.blocks = [];
            sc = { id: 'ders-zamanli-secimi', t: 'choice', sure: 0, varsayilanSecenek: 0, options: [{ text: 'Birinci seçenek', to: hedefId }, { text: 'İkinci seçenek', to: hedefId }] };
            s.blocks.push(sc);
            notlar.push('Zamanlı seçim kurmak için sahnene bir seçim bloğu ekledim.');
          }
        } else if (Array.isArray(sc.options) && sc.options.length < 2) {
          sc.options.push({ text: 'İkinci seçenek', to: hedefId });
          notlar.push('Seçimine ikinci bir seçenek ekledim.');
        }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Zamanlı seçim, hızlı tepki ve mini oyunlar',
      metin: 'Üç oyun türünü kurup oynayacaksın: hızlı tepki, mini oyun ve süreli seçim. Son olarak bir de satın alma bloğu göreceksiniz. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Hızlı tepkiyi bastın, sıralama mini oyununu bitirdin, satın alma ekranını geçtin ve süre dolunca varsayılan seçeneğin seçildiğini gördün.',
      ipucu: 'Oyun türlerini başka sahnelerde de dene: kart eşleştirme ve sayı tahmini de aynı mini oyun bloğundadır.'
    },
    ogrenilenler: ['Hızlı tepki bloğu ve süresi', 'Mini oyun türü ve zorluğu', 'Reklam/satın alma bloğu (benzetim)', 'Zamanlı seçim süresi, varsayılanı ve sayaç çubuğu', 'Oynayarak kontrol etme'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Türleri kendi hikâyende farklı biçimleriyle kur.',
      gorevler: [
        {
          metin: 'Kart eşleştirme türünde bir mini oyun bloğu ekle',
          bitti: function () {
            try {
              return bloklar('mini-oyun', false).some(function (b) { return b.tur === 'kart' && !(bas.ids['mini-oyun'] && bas.ids['mini-oyun'][b.id]); });
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Bir hızlı tepki bloğunda tuşu Enter yap',
          bitti: function () {
            try {
              return bloklar('hizli-tepki', false).some(function (b) { return b.tus === 'enter' && !(bas.ids['hizli-tepki'] && bas.ids['hizli-tepki'][b.id]); });
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Reklam türünde bir ödeme bloğu ekle',
          bitti: function () {
            try {
              return bloklar('odeme-reklam', false).some(function (b) { return b.tur !== 'satin-alma' && !(bas.ids['odeme-reklam'] && bas.ids['odeme-reklam'][b.id]); });
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Yeni satırda / yaz, Mini oyun ekle; türü Kart eşleştirme yap.',
        'Hızlı tepki bloğunu seç, tuş alanından Enter tuşunu seç.',
        '/ menüsünden Reklam / satın alma ekle; türü Reklam bırak.'
      ]
    },
    adimlar: [
      {
        id: 'turler-giris', bolum: 'Hızlı tepki kur', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'bilgi',
        metin: 'Bu derste üç oyun türü kuracağız: hızlı tepki, mini oyun ve zamanlı seçim. Hepsi yeni satırdaki / menüsünden eklenir.',
        hazirla: yazaGit
      },
      {
        id: 'qte-ekle', bolum: 'Hızlı tepki kur', kim: 'duman', poz: 'goster', hedef: menuHedef('Hızlı tepki'), tur: 'eylem',
        metin: 'Yeni satırda / yazıp Hızlı tepki (QTE) bloğunu ekle. Oyuncu, süre dolmadan tuşa basmak zorunda kalacak.',
        gorev: 'Hızlı tepki bloğu ekle',
        ipucu: { kim: 'duman', metin: 'Hızlı tepki, Oyun türleri bölümündedir.' },
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazaGit,
        bitti: function () { return !!yeniBlok('hizli-tepki', 0); }
      },
      {
        id: 'qte-sure', bolum: 'Hızlı tepki kur', kim: 'ayaz', poz: 'goster', hedef: 'qte-sure', tur: 'eylem',
        metin: 'Süre alanına 4 yaz; oyuncunun basmak için 4 saniyesi olacak. Tuş Boşluk, Enter, Dokunma ya da A, D, S harfi olabilir.',
        gorev: 'QTE süresini 4 saniye yap',
        ipucu: { kim: 'duman', metin: 'Yazdıktan sonra Tab ile alandan çık.' },
        gosterim: { eylem: 'yaz', metin: '4' },
        hazirla: function () { blokSec(yeniBlok('hizli-tepki', 0)); },
        bitti: function () { var b = yeniBlok('hizli-tepki', 0); return !!(b && Number(b.sure) === 4); }
      },
      {
        id: 'mini-ekle', bolum: 'Mini oyun kur', kim: 'duman', poz: 'goster', hedef: menuHedef('Mini oyun'), tur: 'eylem',
        metin: 'Şimdi bir Mini oyun bloğu ekle. Oyuncu hikâyenin içinde küçük bir oyun oynayacak.',
        gorev: 'Mini oyun bloğu ekle',
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazaGit,
        bitti: function () { return !!yeniBlok('mini-oyun', 0); }
      },
      {
        id: 'mini-tur', bolum: 'Mini oyun kur', kim: 'ayaz', poz: 'goster', hedef: 'mini-tur', tur: 'eylem',
        metin: 'Tür alanından Sıralama seç. Oyuncu sayıları küçükten büyüğe işaretleyecek.',
        gorev: 'Mini oyun türünü Sıralama yap',
        gosterim: { eylem: 'sec', metin: 'Sıralama' },
        hazirla: function () { blokSec(yeniBlok('mini-oyun', 0)); },
        bitti: function () { var b = yeniBlok('mini-oyun', 0); return !!(b && b.tur === 'siralama'); }
      },
      {
        id: 'mini-secenekler', bolum: 'Mini oyun kur', kim: 'ayaz', poz: 'anlat', hedef: 'mini-zorluk', tur: 'bilgi',
        metin: 'Mini oyunun türleri kart eşleştirme, sıralama ve sayı tahminidir. Zorluk kolay, normal ya da zordur; tür ve zorluk oyunun boyutunu belirler.',
        hazirla: function () { blokSec(yeniBlok('mini-oyun', 0)); }
      },
      {
        id: 'odeme-ekle', bolum: 'Ödeme ve zaman', kim: 'duman', poz: 'goster', hedef: menuHedef('Reklam'), tur: 'eylem',
        metin: 'Bir Reklam / satın alma bloğu ekle. Oyunda rıza ekranı ve sonuçlarıyla görünecek.',
        gorev: 'Reklam / satın alma bloğu ekle',
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazaGit,
        bitti: function () { return !!yeniBlok('odeme-reklam', 0); }
      },
      {
        id: 'odeme-tur', bolum: 'Ödeme ve zaman', kim: 'ayaz', poz: 'goster', hedef: 'odeme-tur', tur: 'eylem',
        metin: 'Tür alanından Satın alma seç. Oyun, ürün ve fiyatı gösteren bir ekran açacak.',
        gorev: 'Ödeme türünü Satın alma yap',
        gosterim: { eylem: 'sec', metin: 'Satın alma' },
        hazirla: function () { blokSec(yeniBlok('odeme-reklam', 0)); },
        bitti: function () { var b = yeniBlok('odeme-reklam', 0); return !!(b && b.tur === 'satin-alma'); }
      },
      {
        id: 'odeme-urun', bolum: 'Ödeme ve zaman', kim: 'ayaz', poz: 'goster', hedef: 'odeme-urun', tur: 'eylem',
        metin: 'Ürün alanına satılan şeyin adını yaz. Fiyat, ödül değişkeni ve sıklık sınırı da bu karttadır; oyuncu önce ne alacağını görür.',
        gorev: 'Satın alınacak ürünün adını yaz',
        gosterim: { eylem: 'yaz', metin: 'Ek bölüm' },
        hazirla: function () { blokSec(yeniBlok('odeme-reklam', 0)); },
        bitti: function () { var b = yeniBlok('odeme-reklam', 0); return !!(b && b.urun && String(b.urun).trim()); }
      },
      {
        id: 'zamanli-sure', bolum: 'Ödeme ve zaman', kim: 'ayaz', poz: 'goster', hedef: 'zamanli-sure', tur: 'eylem',
        metin: 'Şimdi sahnenin seçim bloğuna süre ver. Süre alanına 5 yaz; çubuk dolarken oyuncu seçim yapabilir.',
        gorev: 'Seçimin süresini 5 saniye yap',
        ipucu: { kim: 'duman', metin: 'Süre 0 olsaydı seçim süresiz beklerdi.' },
        gosterim: { eylem: 'yaz', metin: '5' },
        hazirla: function () { blokSec(secimIlkSahne()); },
        bitti: function () { var b = secimIlkSahne(); return !!(b && Number(b.sure) === 5); }
      },
      {
        id: 'zamanli-varsayilan', bolum: 'Ödeme ve zaman', kim: 'duman', poz: 'goster', hedef: 'zamanli-varsayilan', tur: 'eylem',
        metin: function () {
          var b = secimIlkSahne();
          var ad = b && Array.isArray(b.options) && b.options[1] && b.options[1].text ? String(b.options[1].text) : 'ikinci seçenek';
          return 'Süre dolunca hangi seçenek seçilsin? İkinci seçeneği, yani ' + ad + ' yolunu varsayılan yap.';
        },
        gorev: function () {
          var b = secimIlkSahne();
          var ad = b && Array.isArray(b.options) && b.options[1] && b.options[1].text ? String(b.options[1].text) : 'İkinci seçeneği';
          return ad + ' seçeneğini varsayılan yap';
        },
        gosterim: { eylem: 'tikla' },
        hazirla: function () { blokSec(secimIlkSahne()); },
        bitti: function () { var b = secimIlkSahne(); return !!(b && Number(b.varsayilanSecenek) === 1); }
      },
      {
        id: 'oyuna-bas', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Şimdi Oyna düğmesine bas. Kurduğun türler sırayla karşına çıkacak.',
        gorev: 'Oyna düğmesine bas',
        hazirla: yazaGit,
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'qte-bas', bolum: 'Oyna', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try { if (document.querySelector('[data-tur="qte-dugme"]')) return 'qte-dugme'; } catch (e) { }
          return null;
        },
        metin: 'Önce oyunu ilerlet, hızlı tepki çıkınca Bas! düğmesine bas. Süre dolmadan bas; Boşluk tuşu da işler.',
        gorev: 'Bas! düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Büyük düğme telefonda da çalışır.' },
        bekleme: 700,
        bitti: function () {
          try {
            var o = oy();
            var wid = o && o.st ? o.st.wait : null;
            var mini = yeniBlok('mini-oyun', 0);
            if (wid && mini && wid === mini.id) return true;
            return !!document.querySelector('.ot-mini');
          } catch (e) { return false; }
        }
      },
      {
        id: 'mini-oyna', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            var yer = document.querySelectorAll('.ot-parca.yerlesti').length;
            var sel = '.ot-parca[data-v="' + (yer + 1) + '"]';
            if (document.querySelector(sel)) return 'css:' + sel;
          } catch (e) { }
          return null;
        },
        metin: 'Sıralama mini oyunu geldi. Parçaları 1 sayısından başlayarak sırayla işaretle.',
        gorev: 'Parçaları sırayla işaretle',
        bekleme: 900,
        bitti: function () {
          try {
            if (document.querySelector('[data-tur="odeme-kap"]')) return true;
            var o = oy();
            var od = yeniBlok('odeme-reklam', 0);
            return !!(o && o.st && od && o.st.wait === od.id);
          } catch (e) { return false; }
        }
      },
      {
        id: 'odeme-satinal', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'odeme-satinal', tur: 'eylem',
        metin: 'Satın alma ekranı ürün bilgisini gösterir. Satın al (benzetim) düğmesine bas; reklam türünde önce izin sorulurdu.',
        gorev: 'Satın al düğmesine bas',
        bekleme: 1500,
        bitti: function () {
          try { return !!document.querySelector('[data-tur="odeme-devam"]'); } catch (e) { return false; }
        }
      },
      {
        id: 'odeme-devam', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'odeme-devam', tur: 'eylem',
        metin: 'Ödemenin bittiğini görüyorsun; kartın altındaki not bunun bir benzetim olduğunu söyler. Devam et düğmesine bas.',
        gorev: 'Devam et düğmesine bas',
        bekleme: 700,
        bitti: function () {
          try {
            var o = oy();
            if (o && o.st && o.st.choice) return true;
            return !!document.querySelector('[data-tur="zamanli-cubuk"]');
          } catch (e) { return false; }
        }
      },
      {
        id: 'zamanli-bekle', bolum: 'Oyna', kim: 'ayaz', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Seçim çubuğu doluyor. Hiçbir şeye dokunma; süre dolunca ikinci seçenek kendiliğinden seçilsin.',
        gorev: 'Sürenin dolmasını bekle',
        bekleme: 6000,
        bitti: function () {
          try {
            var o = oy();
            if (Y().secimYapildiMi && Y().secimYapildiMi()) return true;
            if (o && o.st && o.st.choice) { zamanliDurum.goruldu = true; return false; }
            return zamanliDurum.goruldu && !!(o && o.st);
          } catch (e) { return false; }
        }
      },
      {
        id: 'turler-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Başarı ve başarısızlık sahneleri boşsa oyun sıradaki satırdan sürer. Zamanlı seçimde süre dolunca varsayılan seçenek seçilir, hareket azaltma açıksa çubuk yerine saniye sayısı görünür.'
      }
    ]
  };
})());
