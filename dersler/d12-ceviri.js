(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var bas = { dilSayisi: 2, cevrili: 0, incelendi: 0, deger: '', gorsel: '', satirKey: '' };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) {
    try { if (typeof panelGorunur === 'function' && panelGorunur(id)) return true; } catch (e) { }
    try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; }
  };
  var ilkId = function () {
    try { var s = Y.ilkSahne && Y.ilkSahne(); if (s && s.id) return s.id; } catch (e) { }
    try { if (S.start && S.scenes && S.scenes[S.start]) return S.start; return S.scenes ? Object.keys(S.scenes)[0] : null; } catch (e) { return null; }
  };
  var sahne = function () { try { var id = ilkId(); return id ? S.scenes[id] : null; } catch (e) { return null; } };
  var satirKey = function () {
    try {
      var s = sahne();
      if (s && Array.isArray(s.blocks)) {
        for (var i = 0; i < s.blocks.length; i++) {
          var b = s.blocks[i];
          if (b && (b.t === 'line' || b.t === 'narr') && b.id) return s.id + '.' + b.id;
        }
      }
      return ilkId() ? ilkId() + '.baslik' : '';
    } catch (e) { return ''; }
  };
  var kayit = function () {
    try {
      var key = satirKey();
      if (key && S.translations && S.translations[key]) return { key: key, kayit: S.translations[key] };
    } catch (e) { }
    return { key: satirKey(), kayit: null };
  };
  var ceviriDeger = function (key, dil) {
    try {
      var r = S.translations && S.translations[key];
      if (!r) return '';
      if (dil === 'en') return String(r.en || '');
      return String(r[dil] || '');
    } catch (e) { return ''; }
  };
  var durumDeger = function (key, dil) {
    try {
      var r = S.translations && S.translations[key];
      if (!r) return '';
      if (r.durumlar && r.durumlar[dil]) return String(r.durumlar[dil]);
      return String(r.status || '');
    } catch (e) { return ''; }
  };
  var sayaclar = function () {
    var cevrili = 0, incelendi = 0;
    try {
      var gecerli = {};
      Object.keys(S.scenes || {}).forEach(function (sid) {
        var sc = S.scenes[sid];
        if (!sc) return;
        gecerli[sid + '.baslik'] = true;
        (sc.blocks || []).forEach(function (b) {
          if (!b) return;
          if ((b.t === 'narr' || b.t === 'line') && b.id) gecerli[sid + '.' + b.id] = true;
          if (b.t === 'choice' && b.id) (b.options || []).forEach(function (o, i) { gecerli[sid + '.' + b.id + '.' + (i + 1)] = true; });
        });
      });
      var diller = ['en'];
      (S.project && Array.isArray(S.project.diller) ? S.project.diller : []).forEach(function (d) {
        if (d && d.code && diller.indexOf(d.code) < 0) diller.push(d.code);
      });
      var tr = S.translations || {};
      Object.keys(gecerli).forEach(function (k) {
        var r = tr[k] || {};
        diller.forEach(function (dil) {
          var v = dil === 'en' ? String(r.en || '') : String(r[dil] || '');
          if (v.trim()) cevrili++;
          var durum = (r.durumlar && r.durumlar[dil]) ? String(r.durumlar[dil]) : String(r.status || '');
          if (durum === 'incelendi') incelendi++;
        });
      });
    } catch (e) { }
    return { cevrili: cevrili, incelendi: incelendi };
  };
  var aramaKutusu = function () {
    try { return document.querySelector('[data-dk-panel="ceviri"] input[placeholder^="Anahtar"]'); } catch (e) { return null; }
  };
  var aramayiTemizle = function () {
    try {
      var inp = aramaKutusu();
      if (inp && inp.value) {
        inp.value = '';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch (e) { }
  };
  var ceviriPaneli = function () {
    goGuvenli('yaz');
    try { panelAc('ceviri'); } catch (e) { }
    renderle();
    aramayiTemizle();
  };
  var ceviriPaneliAcik = function () {
    ceviriPaneli();
    try {
      var b = document.querySelector('[data-a="p2TrOnlyMiss"]');
      if (b && b.getAttribute('aria-checked') === 'true') b.click();
    } catch (e) { }
    renderle();
  };
  var yazSahne = function () {
    try {
      var id = ilkId();
      if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = { k: 'scene', id: id }; U.obj = null; }
    } catch (e) { }
    goGuvenli('yaz');
    try { panelAc('denetci'); } catch (e) { }
    renderle();
  };
  var toastMetni = function () {
    try {
      var els = document.querySelectorAll('.toasts .toast');
      var metin = '';
      els.forEach(function (el) { metin += ' ' + String(el.textContent || ''); });
      return metin;
    } catch (e) { return ''; }
  };

  return {
    id: 'd12-ceviri',
    seviye: 4,
    sira: 19,
    baslik: 'Çeviri',
    ozet: 'Hedef diller ekle, satırları çevir, sahte yerel ayarla taşmayı dene ve oyunda dili değiştir.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['ED-11', 'OY-58', 'ED-12', 'ED-13', 'EK-37', 'ED-07'],
    kapsamBilgi: [],
    yardim: { ceviri: 'ceviri-tanit', denetci: 'dil-varlik', 'onizleme-oyun': 'oyun-dili-sec' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!S.project || !Array.isArray(S.project.diller) || !S.project.diller.length) eksik.push('hedef diller');
        var s = sahne();
        if (!s || !Array.isArray(s.blocks) || !s.blocks.some(function (b) { return b && (b.t === 'line' || b.t === 'narr'); })) eksik.push('çevrilecek satır');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (!S.project || typeof S.project !== 'object') S.project = { name: 'İlk oyunum' };
        if (!Array.isArray(S.project.diller) || !S.project.diller.length) {
          S.project.diller = [{ code: 'en', ad: 'English' }, { code: 'de', ad: 'Deutsch' }];
          notlar.push('Hedef dilleri ekledim.');
        }
        if (!S.project.diller.some(function (d) { return d && d.code === 'en'; })) S.project.diller.unshift({ code: 'en', ad: 'English' });
        if (!S.translations || typeof S.translations !== 'object') S.translations = {};
        var s = sahne();
        if (s && (!Array.isArray(s.blocks) || !s.blocks.some(function (b) { return b && (b.t === 'line' || b.t === 'narr'); }))) {
          if (!Array.isArray(s.blocks)) s.blocks = [];
          s.blocks.push({ id: 'ders-ceviri-satir', t: 'narr', text: 'Küçük istasyonda sabah oldu.' });
          notlar.push('Çeviri denemek için sahnene bir satır ekledim.');
        }
        var sc = sayaclar();
        bas.dilSayisi = S.project.diller.length;
        bas.cevrili = sc.cevrili;
        bas.incelendi = sc.incelendi;
        bas.satirKey = satirKey();
        bas.deger = bas.satirKey ? ceviriDeger(bas.satirKey, 'de') : '';
        try {
          var dv = S.project.dilVarlik && S.project.dilVarlik.de && S.project.dilVarlik.de[ilkId()];
          bas.gorsel = dv ? String(dv.gorsel || '') : '';
        } catch (e) { bas.gorsel = ''; }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Çeviriyi yardımsız büyüt: bir satır daha çevir, durumunu işaretle, dil ekle.',
      gorevler: [
        {
          metin: 'Bir satırı daha çevir',
          bitti: function () { return sayaclar().cevrili > bas.cevrili + 1; }
        },
        {
          metin: 'Bir satırın durumunu İncelendi yap',
          bitti: function () { return sayaclar().incelendi > bas.incelendi + 1; }
        },
        {
          metin: 'Yeni bir hedef dil ekle',
          bitti: function () {
            try { return !!(S.project && Array.isArray(S.project.diller) && S.project.diller.length > bas.dilSayisi + 1); } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Hedef dil seçili olsun; boş satıra çevirini yaz.',
        'Satırın durum düğmesinden İncelendi seçeneğini işaretle.',
        'Dil ekle düğmesi sıradaki dili ekleyip onu seçer; bir kez daha bas.'
      ]
    },
    karsilama: {
      baslik: 'Çeviri',
      metin: 'Kendi hikâyenin metinlerini çeviri masasında başka dillere taşıyacak, sahte yerel ayarla deneyecek ve oyunda dili değiştireceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Hedef dil ekledin, satır çevirdin, dosya alışverişini gördün ve oyunda dili değiştirdin.',
      ipucu: 'Bir sonraki adım: betiği bloklarla kurmak.'
    },
    ogrenilenler: [
      'Hedef dil seçme ve yeni dil ekleme',
      'Eksik satırları süzme ve çeviri yazma',
      'Satır durumları ve ilerleme çubuğu',
      'Sahte yerel ayar ile CSV ve JSON alışverişi',
      'Dile özel görsel ve oyunda dil seçimi'
    ],
    adimlar: [
      {
        id: 'ceviri-tanit', bolum: 'Diller', kim: 'ayaz', poz: 'anlat', hedef: 'ceviri-hedef-dil', tur: 'bilgi',
        metin: 'Çeviri masası sahne ve satır metinlerini anahtarlarıyla listeler. Üstte arama kutusu ve ilerleme çubuğu, yanında hedef dil ve durum sütunu durur.',
        hazirla: ceviriPaneli
      },
      {
        id: 'dil-ekle', bolum: 'Diller', kim: 'duman', poz: 'goster', hedef: 'ceviri-dil-ekle', tur: 'eylem',
        metin: 'Dil ekle düğmesi hazır dillerden sıradakini ekleyip onu seçer. Basarak yeni hedef dilimizi görelim.',
        gorev: 'Bir hedef dil ekle',
        hazirla: ceviriPaneli,
        bitti: function () {
          try { return !!(S.project && Array.isArray(S.project.diller) && S.project.diller.length > bas.dilSayisi); } catch (e) { return false; }
        }
      },
      {
        id: 'hedef-dil-sec', bolum: 'Diller', kim: 'ayaz', poz: 'goster', hedef: 'ceviri-hedef-dil', tur: 'eylem',
        metin: 'Şimdi hedef dili Deutsch yapalım. Liste her dilin adını ve kodunu gösterir; çeviriler dil koduyla saklanır.',
        gorev: 'Hedef dili Deutsch yap',
        gosterim: { eylem: 'sec', metin: 'Deutsch' },
        hazirla: ceviriPaneli,
        bitti: function () {
          try {
            var s = document.querySelector('[data-tur="ceviri-hedef-dil"]');
            return !!(s && s.value === 'de');
          } catch (e) { return false; }
        }
      },
      {
        id: 'yalniz-eksikler', bolum: 'Çeviri yazma', kim: 'duman', poz: 'goster', hedef: 'a:p2TrOnlyMiss', tur: 'eylem',
        metin: 'Yalnız eksikler anahtarını açalım. Listede yalnızca bu dilde çevirisi boş satırlar kalır.',
        gorev: 'Yalnız eksikler filtresini aç',
        hazirla: ceviriPaneli,
        bitti: function () {
          try {
            var b = document.querySelector('[data-a="p2TrOnlyMiss"]');
            return !!(b && b.getAttribute('aria-checked') === 'true');
          } catch (e) { return false; }
        }
      },
      {
        id: 'ceviri-yaz', bolum: 'Çeviri yazma', kim: 'ayaz', poz: 'goster', hedef: function () {
          var key = bas.satirKey || satirKey();
          return 'css:[data-p2-tr-key="' + key + '"] input.p2-vin';
        }, tur: 'eylem',
        metin: 'İlk sahnenin satırına Almanca çeviri yaz. Anlamını koruyarak kendi çevirini gir; yazdıkça satır eksik olmaktan çıkar.',
        gorev: 'Sahne satırına Almanca çeviri yaz',
        gosterim: { eylem: 'yaz', metin: 'Der Anfang war still.' },
        ipucu: { kim: 'duman', metin: 'Hedef dil Deutsch seçili olmalı; alanın üstündeki ipucu dili söyler.' },
        hazirla: ceviriPaneliAcik,
        bitti: function () {
          var key = bas.satirKey || satirKey();
          if (!key) return false;
          var v = ceviriDeger(key, 'de');
          return !!v.trim() && v !== bas.deger;
        }
      },
      {
        id: 'ceviri-durum', bolum: 'Çeviri yazma', kim: 'ayaz', poz: 'goster', hedef: function () {
          var key = bas.satirKey || satirKey();
          return 'css:[data-a="p2TrStatusMenu"][data-k="' + key + '"]';
        }, tur: 'eylem',
        metin: 'Satırın durum düğmesine basıp İncelendi işaretleyelim. Çeviriyi gözden geçirdiğini böyle kaydetmiş olursun.',
        gorev: 'Çevirdiğin satırı İncelendi yap',
        ipucu: { kim: 'duman', metin: 'Menüde Sahneye git seçeneği de var; kaynağı Yaz kipinde açar.' },
        hazirla: ceviriPaneli,
        bitti: function () {
          var key = bas.satirKey || satirKey();
          return durumDeger(key, 'de') === 'incelendi';
        }
      },
      {
        id: 'durumlar-bilgi', bolum: 'Çeviri yazma', kim: 'duman', poz: 'dusun', hedef: function () {
          var key = bas.satirKey || satirKey();
          return 'css:[data-a="p2TrStatusMenu"][data-k="' + key + '"]';
        }, tur: 'bilgi',
        metin: 'Durumlar üçtür: İncelenecek gözden geçirme ister, İncelendi hazır sayılır, Çevirme satırı ilerlemeden düşürür. Sağ tıklama da menüyü açar.',
        hazirla: ceviriPaneli
      },
      {
        id: 'sahte-ac', bolum: 'Alışveriş ve sahne', kim: 'ayaz', poz: 'goster', hedef: 'sahte-yerel-ayar', tur: 'eylem',
        metin: 'Sahte yerel ayar kaynak metinleri uzatır. Açınca uzun Almanca ve Arapça satırların taşma yapıp yapmadığını görürsün.',
        gorev: 'Sahte yerel ayarı aç',
        hazirla: ceviriPaneli,
        bitti: function () {
          try {
            var b = document.querySelector('[data-tur="sahte-yerel-ayar"]');
            return !!(b && b.getAttribute('aria-pressed') === 'true');
          } catch (e) { return false; }
        }
      },
      {
        id: 'sahte-kapat', bolum: 'Alışveriş ve sahne', kim: 'duman', poz: 'goster', hedef: 'sahte-yerel-ayar', tur: 'eylem',
        metin: 'Uzatılmış metinleri gördün. Sahte yerel ayarı kapatıp gerçek kaynaklara dönelim.',
        gorev: 'Sahte yerel ayarı kapat',
        hazirla: ceviriPaneli,
        bitti: function () {
          try {
            var b = document.querySelector('[data-tur="sahte-yerel-ayar"]');
            return !!(b && b.getAttribute('aria-pressed') === 'false');
          } catch (e) { return false; }
        }
      },
      {
        id: 'csv-indir', bolum: 'Alışveriş ve sahne', kim: 'ayaz', poz: 'goster', hedef: 'ceviri-csv', tur: 'eylem',
        metin: 'CSV indir düğmesi çevirileri tablo dosyası olarak verir. Çevirmenin tabloda düzenlemesi için başlangıç budur.',
        gorev: 'CSV dosyasını indir',
        ipucu: { kim: 'duman', metin: 'JSON indir düğmesi aynı satırları JSON biçiminde verir.' },
        hazirla: ceviriPaneli,
        bitti: function () { return toastMetni().indexOf('CSV indirildi') >= 0; }
      },
      {
        id: 'aktar-bilgi', bolum: 'Alışveriş ve sahne', kim: 'ayaz', poz: 'anlat', hedef: 'ceviri-json', tur: 'bilgi',
        metin: 'JSON indir aynı çevirileri verir; CSV ve JSON içe aktar düğmesi gelen dosyayı satırlara yazar. Zengin metin etiketlerini çevirirken aynen koru.',
        hazirla: ceviriPaneli
      },
      {
        id: 'dil-varlik', bolum: 'Alışveriş ve sahne', kim: 'duman', poz: 'goster', hedef: 'dil-varlik-gorsel', tur: 'eylem',
        metin: 'Bir sahnenin Almanca görünümü farklı olabilir. Sahne Denetçisindeki dile özel görsel alanından bir görsel seçip Kaydet düğmesine bas.',
        gorev: 'Sahneye dile özel görsel kaydedip Kaydet düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Karttaki Dil alanı hangi dil için kaydettiğini gösterir.' },
        hazirla: yazSahne,
        bitti: function () {
          try {
            var dv = S.project.dilVarlik && S.project.dilVarlik.de && S.project.dilVarlik.de[ilkId()];
            var g = dv ? String(dv.gorsel || '') : '';
            return !!g.trim() && g !== bas.gorsel;
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Oyunda dene', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Sıra oyunda. Oyna panelini aç; az sonra oyuncu dilini Almanca yapıp çevirdiğin satırı göreceksin.',
        gorev: "Oyna panelini aç",
        bitti: function () {
          try {
            if (typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay))) return true;
            var b = document.querySelector('[data-a="oyNext"]');
            return !!(b && b.getBoundingClientRect().width > 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'ayarlar-ac', bolum: 'Oyunda dene', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="oyPause"]', tur: 'eylem',
        metin: 'Duraklatma düğmesine basıp menüden Ayarlar satırını açalım. Dil seçimi orada durur.',
        gorev: 'Duraklatma menüsünden Ayarlar ekranını aç',
        bekleme: 1200,
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY && OY.screen === 'settings') || !!document.querySelector('[data-tur="oyun-dili"]'); }
          catch (e) { return false; }
        }
      },
      {
        id: 'oyun-dili-sec', bolum: 'Oyunda dene', kim: 'ayaz', poz: 'goster', hedef: 'oyun-dili', tur: 'eylem',
        metin: 'Dil listesinden Deutsch seç. Çevrilen satır Almanca görünür; çevirisi olmayan satır Türkçe kalır.',
        gorev: 'Oyunda dili Deutsch yap',
        gosterim: { eylem: 'sec', metin: 'Deutsch' },
        bitti: function () {
          try {
            if (typeof OY !== 'undefined' && OY && OY.tercih && OY.tercih.dil === 'de') return true;
          } catch (e) { }
          try { if (window._rowlDil === 'de') return true; } catch (e) { }
          try {
            var t = JSON.parse(localStorage.getItem('rowl-oyuncu-tercih') || 'null');
            return !!(t && t.dil === 'de');
          } catch (e) { return false; }
        }
      },
      {
        id: 'ceviri-kapanis', bolum: 'Oyunda dene', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Hedef dil ekledin, satır çevirdin, taşma denemesi ve dosya alışverişini gördün ve oyunda Almancaya geçtin. Eksik satırlar ana dilde görünmeyi sürdürür.'
      }
    ]
  };
})());
