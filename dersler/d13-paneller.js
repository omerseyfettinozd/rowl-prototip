(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  'use strict';

  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = {};   /* kurulum anı + adım hazırlıklarında alınan ölçümler */
  var alc = {};   /* alıştırmanın ilk yoklamasında alınan ölçümler */

  var telefonMu = function () { try { return !!(Y().isTelefon && Y().isTelefon()); } catch (e) { return false; } };
  var git = function (v) {
    try { var y = Y(); if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } if (typeof y.git === 'function') { y.git(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var yazHazir = function () { git('yaz'); renderle(); };
  /* T5-8: Pencereler düğmesi yalnız editör görünümündeki üst çubukta var; görünüm yaz değilse
     (örn. Projeler sayfası) doğru görünümü aç ve üst çubuğun çizildiğini doğrula. */
  var yazTopbarHazir = function () {
    yazHazir();
    try {
      if (!document.querySelector('[data-tur="pencereler"]')) { git('yaz'); renderle(); }
      setTimeout(function () {
        try { if (!document.querySelector('[data-tur="pencereler"]')) { git('yaz'); renderle(); } } catch (e) { }
      }, 60);
    } catch (e) { }
  };
  var panelAc = function (ad) {
    try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
  };
  var gorunur = function (id) {
    try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(id); } catch (e) { }
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(id); } catch (e) { }
    try { var el = document.querySelector('[data-dk-panel="' + id + '"]'); return !!(el && el.offsetParent !== null); } catch (e) { return false; }
  };
  var odak = function () {
    try { if (window.DOCK && typeof window.DOCK.odak === 'function') return window.DOCK.odak(); } catch (e) { }
    try { return (typeof U !== 'undefined' && U.odak) || null; } catch (e) { return null; }
  };
  var dockKaydi = function () {
    try {
      var h = JSON.parse(localStorage.getItem('rowl-dock-v3') || localStorage.getItem('rowl-dock-v2') || '{}');
      if (h && typeof h === 'object') return h;
    } catch (e) { }
    return {};
  };
  var oranlar = function () {
    try {
      var h = dockKaydi();
      var m = (typeof U !== 'undefined' && h.modes && h.modes[U.view]) || (h.modes && h.modes.yaz) || null;
      var out = [];
      var yuru = function (n) {
        if (!n) return;
        if (n.type === 'split') { out.push(n.axis + ':' + Number(n.ratio || 0).toFixed(3)); yuru(n.a); yuru(n.b); }
      };
      if (m) yuru(m.tree);
      return out.join('|');
    } catch (e) { return ''; }
  };
  var presetId = function () {
    try {
      var h = dockKaydi();
      var m = (typeof U !== 'undefined' && h.modes && h.modes[U.view]) || (h.modes && h.modes.yaz) || null;
      return m ? (m.preset || null) : null;
    } catch (e) { return null; }
  };
  var kullaniciPresetSayisi = function () {
    try { var h = dockKaydi(); return Array.isArray(h.userPresets) ? h.userPresets.length : 0; } catch (e) { return 0; }
  };
  var acikPaneller = function () {
    var out = [];
    try {
      var sec = telefonMu() ? '.dk-mtab[data-p]' : '.dk-tab[data-dk-tab]';
      var alan = telefonMu() ? 'p' : 'dkTab';
      document.querySelectorAll(sec).forEach(function (e) { var id = e.dataset[alan]; if (id && out.indexOf(id) < 0) out.push(id); });
      document.querySelectorAll('.dk-float[data-fpanel]').forEach(function (e) { var id = e.dataset.fpanel; if (id && out.indexOf(id) < 0) out.push(id); });
    } catch (e) { }
    return out;
  };
  var kip = function () {
    try { if (window.B1 && typeof window.B1.kip === 'function') return window.B1.kip(); } catch (e) { }
    try { return localStorage.getItem('rowl-b1-kip') || 'ileri'; } catch (e) { return 'ileri'; }
  };
  var yuzerSayisi = function () {
    try {
      var h = dockKaydi();
      var toplam = 0, goruldu = false;
      var say = function (lay) { if (lay && Array.isArray(lay.floats)) { goruldu = true; toplam += lay.floats.length; } };
      if (h.modes) Object.keys(h.modes).forEach(function (k) { say(h.modes[k]); });
      if (h.shared) say(h.shared);
      if (goruldu) return toplam;
    } catch (e) { }
    try { return document.querySelectorAll('.dk-float').length; } catch (e) { return 0; }
  };
  var panelinX = function (id) {
    try {
      var el = document.querySelector('[data-dk-panel="' + id + '"]');
      return el ? el.getBoundingClientRect().x : null;
    } catch (e) { return null; }
  };
  var seciliSeritPaneli = function () {
    try { var el = document.querySelector('.dk-mtab.on[data-p]'); return el ? el.dataset.p : null; } catch (e) { return null; }
  };
  var ayarlariKapat = function () {
    try {
      var x = document.querySelector('.scrim [data-x="0"]');
      if (x) x.click();
    } catch (e) { }
  };
  var erisimAc = function () {
    try {
      if (window.P3 && typeof window.P3.openSettingsDlg === 'function') { window.P3.openSettingsDlg('b1-erisim'); return; }
    } catch (e) { }
    try { if (typeof A !== 'undefined' && A && typeof A.openSettings === 'function') A.openSettings({ dataset: { tab: 'b1-erisim' } }); } catch (e) { }
  };
  var alistirmaOlc = function (anahtar, deger) {
    if (!Object.prototype.hasOwnProperty.call(alc, anahtar)) alc[anahtar] = deger;
    return alc[anahtar];
  };

  return {
    id: 'd13-paneller',
    seviye: 4,
    sira: 20,
    baslik: 'Panelleri düzenle',
    ozet: 'Pencereler menüsünden panel açıp kapat, Alt kısayollarıyla düzeni kur ve yerleşimini kaydet.',
    sure: 9,
    proje: 'hikaye',
    kapsam: ['ED-28', 'EK-39', 'EK-14', 'ED-29'],
    kapsamBilgi: ['ED-14'],
    yardim: { sahneler: 'sekme-degistir', karakterler: 'sekme-degistir', denetci: 'alt-ok-odak', onizleme: 'yerlesim-oyun-testi', konsol: 'yerlesim-oyun-testi', 'onizleme-oyun': 'oyna-ac' },
    gerekli: function () {
      try {
        var y = Y();
        return (y.sahneler && y.sahneler().length) ? [] : ['sahne'];
      } catch (e) { return []; }
    },
    kurulum: function () {
      try { if (window.B1 && typeof window.B1.kipAyarla === 'function' && kip() !== 'ileri') window.B1.kipAyarla('ileri'); } catch (e) { }
      try { if (window.DOCK && typeof window.DOCK.applyPreset === 'function') window.DOCK.applyPreset('varsayilan'); } catch (e) { }
      try {
        var y = Y();
        var sahneler = y.sahneler ? y.sahneler() : [];
        if (sahneler.length && typeof U !== 'undefined') {
          U.scene = sahneler[0].id;
          U.sel = { k: 'scene', id: sahneler[0].id };
        }
      } catch (e) { }
      bas.userPresets = kullaniciPresetSayisi();
      yazHazir();
    },
    karsilama: {
      baslik: 'Panelleri düzenle',
      metin: 'Kendi hikâyenin düzeninde çalışacağız: panel açıp kapatacak, Alt kısayollarıyla odaklanıp boyutlandıracak, yerleşim kaydedip kipleri değiştireceksin. Yaklaşık 9 dakika sürer.'
    },
    bitis: {
      metin: 'Panel açıp kapattın, Alt tuşlarıyla odaklanıp boyutlandırdın, takas ve tam ekran yaptın, yerleşim kaydedip kipleri değiştirdin.',
      ipucu: 'Görünüm ayarları, Alt kısayollarının tam listesini gösterir.'
    },
    ogrenilenler: [
      'Pencereler menüsü ve panel şeridi',
      'Alt+ok ile odak ve boyut',
      'Grubu takas ve tam ekran',
      'Çalışma alanları Alt+1..9',
      'Yerleşim kaydetme ve Basit/İleri kip'
    ],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Panel düzenini yardımsız değiştir.',
      gorevler: [
        {
          metin: 'Bir paneli kapat ya da yeni bir panel aç',
          bitti: function () {
            try {
              var simdi = acikPaneller();
              var once = alistirmaOlc('paneller', simdi);
              if (!once.length) { if (simdi.length) alc.paneller = simdi; return false; }
              if (telefonMu()) return simdi.some(function (id) { return once.indexOf(id) < 0; }) || once.some(function (id) { return simdi.indexOf(id) < 0; });
              return once.some(function (id) { return simdi.indexOf(id) < 0; });
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Panel görünümünü değiştir: tam ekran ya da yüzen pencere yap',
          bitti: function () {
            try {
              if (telefonMu()) {
                var seciliSimdi = seciliSeritPaneli();
                var seciliOnce = alistirmaOlc('secili', seciliSimdi);
                if (!seciliOnce) { if (seciliSimdi) alc.secili = seciliSimdi; return false; }
                return !!(seciliSimdi && seciliSimdi !== seciliOnce);
              }
              var yuzerOnce = alistirmaOlc('yuzer', yuzerSayisi());
              if (yuzerSayisi() > yuzerOnce) return true;
              return gorunur('yaz') && !gorunur('denetci') && !gorunur('sahneler');
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Çalışma alanını Akış yap',
          bitti: function () {
            try {
              var gorOnce = alistirmaOlc('akisGor', gorunur('akis'));
              return !!(gorunur('akis') && !gorOnce);
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Pencereler menüsünden işareti kaldırınca panel kapanır; işaretleyince panel geri açılır.',
        'Alt+F tam ekran yapar, Alt+Boşluk yüzen pencere; telefonda şerit sekmesini değiştir.',
        'Üstteki Akış düğmesi ya da Alt+2 Akış alanına götürür.'
      ]
    },
    adimlar: [
      {
        id: 'pencereler-bilgi', bolum: 'Paneller', kim: 'ayaz', poz: 'anlat', tur: 'bilgi',
        hedef: 'pencereler',
        metin: 'Editör panelleri bir çalışma alanında yan yana durur. Pencereler menüsü panel açıp kapatır, hazır yerleşimleri de buradan uygularsın.',
        telefonMetin: 'Editör panelleri telefon şeridinde durur. Üst çubuktaki Pencereler düğmesi telefonda da görünür; panel açıp kapatır, hazır yerleşimleri buradan uygularsın.',
        ipucu: { kim: 'duman', metin: 'Ctrl K paletiyle de panel ve yerleşim komutlarını bulabilirsin.' },
        hazirla: yazTopbarHazir
      },
      {
        id: 'panel-ac-kapat', bolum: 'Paneller', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'pencereler',
        metin: 'Pencereler\'i açıp Önizleme\'nin işaretini kaldırarak paneli kapatalım. Aynı listeden işaretleyince geri gelir.',
        gorev: 'Pencereler menüsünden Önizleme panelini kapat',
        ipucu: { kim: 'duman', metin: 'Listede işareti olmayan panel kapalıdır.' },
        hazirla: function () {
          yazTopbarHazir();
          try {
            if (!gorunur('onizleme')) {
              panelAc('onizleme');
            }
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          try {
            if (telefonMu()) return !gorunur('onizleme');
            return !gorunur('onizleme') && !document.querySelector('.dk-tab[data-dk-tab="onizleme"]');
          } catch (e) { return false; }
        }
      },
      {
        id: 'sekme-degistir', bolum: 'Paneller', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return telefonMu() ? 'css:.dk-mtab[data-p="denetci"]' : 'css:.dk-tab[data-dk-tab="karakterler"]'; },
        metin: 'Aynı gruptaki sekmeler üst üste durur. Karakterler sekmesine tıklayıp o panele bakalım.',
        telefonMetin: 'Denetçi sekmesi şeritte durur. Ona dokunup panele bakalım.',
        gorev: function () { return telefonMu() ? 'Denetçi sekmesine geç' : 'Karakterler sekmesine geç'; },
        hazirla: yazHazir,
        bitti: function () {
          try { return gorunur(telefonMu() ? 'denetci' : 'karakterler'); } catch (e) { return false; }
        }
      },
      {
        id: 'alt-ok-odak', bolum: 'Klavye ile düzen', kim: 'ayaz', poz: 'goster', tur: 'eylem', telefondaAtla: true,
        hedef: 'css:.dk-tab[data-dk-tab="yaz"]',
        metin: 'Fareyi kaldırmadan, Alt+Sağ ile komşu panele odaklanabilirsin. Deneyelim: Alt+Sağ ile Denetçi\'ye geç.',
        gorev: 'Alt+Sağ tuşuna bas ve Denetçi\'ye odaklan',
        ipucu: { kim: 'duman', metin: 'Alt+Yukarı ve Alt+Aşağı da öbür komşulara götürür.' },
        hazirla: function () {
          yazHazir();
          try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel('yaz'); } catch (e) { }
          bas.odakOnce = odak();
          renderle();
        },
        bitti: function () { try { return odak() === 'denetci'; } catch (e) { return false; } }
      },
      {
        id: 'alt-ctrl-ok-boyut', bolum: 'Klavye ile düzen', kim: 'ayaz', poz: 'goster', tur: 'eylem', telefondaAtla: true,
        hedef: 'css:.dk-tab[data-dk-tab="yaz"]',
        metin: 'Alt+Ctrl+Sağ, odak paneli ile komşusu arasındaki ayırıcıyı kaydırır. Yaz panelini böyle genişletirsin.',
        gorev: 'Alt+Ctrl+Sağ ile Yaz panelini biraz genişlet',
        ipucu: { kim: 'duman', metin: 'Alt+Ctrl+Sol daraltır; fareyle de ayırıcıyı sürükleyebilirsin.' },
        hazirla: function () {
          yazHazir();
          try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel('yaz'); } catch (e) { }
          bas.oranOnce = oranlar();
          renderle();
        },
        bitti: function () {
          try { return !!(bas.oranOnce && oranlar() && oranlar() !== bas.oranOnce); } catch (e) { return false; }
        }
      },
      {
        id: 'alt-shift-ok-takas', bolum: 'Klavye ile düzen', kim: 'duman', poz: 'goster', tur: 'eylem', telefondaAtla: true,
        hedef: 'css:.dk-tab[data-dk-tab="yaz"]',
        metin: 'Alt+Shift+Sağ, odak grubunu sağ komşusuyla takas eder. Yaz grubunun sağa gittiğini göreceksin.',
        gorev: 'Alt+Shift+Sağ ile Yaz grubunu sağdaki grupla takas et',
        ipucu: { kim: 'duman', metin: 'Takas, grupların yerini değiştirir; panellerin kendileri aynı kalır.' },
        hazirla: function () {
          yazHazir();
          try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel('yaz'); } catch (e) { }
          bas.yazXonce = panelinX('yaz');
          renderle();
        },
        bitti: function () {
          try {
            var x = panelinX('yaz');
            return !!(x !== null && bas.yazXonce !== null && bas.yazXonce !== undefined && x > bas.yazXonce + 50);
          } catch (e) { return false; }
        }
      },
      {
        id: 'alt-f-tam-ekran', bolum: 'Klavye ile düzen', kim: 'ayaz', poz: 'goster', tur: 'eylem', telefondaAtla: true,
        hedef: 'css:.dk-tab[data-dk-tab="yaz"]',
        metin: 'Alt+F odak grubu tam ekran yapar; öbür paneller gizlenir. Yazarken alana ihtiyacın olduğunda çok işe yarar.',
        gorev: 'Alt+F ile Yaz grubunu tam ekran yap',
        ipucu: { kim: 'duman', metin: 'Aynı tuş tam ekranı kapatır; bir sonraki adımda deneyeceksin.' },
        hazirla: function () {
          yazHazir();
          try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel('yaz'); } catch (e) { }
          renderle();
        },
        bitti: function () {
          try { return gorunur('yaz') && !gorunur('denetci') && !gorunur('sahneler'); } catch (e) { return false; }
        }
      },
      {
        id: 'alt-f-geri', bolum: 'Klavye ile düzen', kim: 'duman', poz: 'goster', tur: 'eylem', telefondaAtla: true,
        hedef: 'css:.dk-tab[data-dk-tab="yaz"]',
        metin: 'Alt+F\'ye yine basarsan tam ekran kapanır ve öbür paneller geri gelir.',
        gorev: 'Alt+F ile tam ekrandan çık',
        hazirla: function () { renderle(); },
        bitti: function () { try { return gorunur('denetci'); } catch (e) { return false; } }
      },
      {
        id: 'alt-bosluk-yuzen', bolum: 'Klavye ile düzen', kim: 'ayaz', poz: 'anlat', tur: 'eylem', telefondaAtla: true,
        hedef: 'css:.dk-tab[data-dk-tab="denetci"]',
        metin: 'Alt+Boşluk odak panelini yüzen pencere yapar. Sekmeyi çalışma alanının dışına sürüklemek de aynı sonucu verir.',
        gorev: 'Alt+Boşluk ile Denetçi panelini yüzen pencere yap',
        ipucu: { kim: 'duman', metin: 'Yüzen pencereyi başlığından taşıyabilirsin; Alt+Boşluk\'a yine basarsan geri döşenir.' },
        hazirla: function () {
          try { if (typeof U === 'undefined' || U.view !== 'yaz') git('yaz'); } catch (e) { }
          renderle();
          try {
            if (window.DOCK && window.DOCK.openPanel) {
              window.setTimeout(function () { try { window.DOCK.openPanel('denetci'); } catch (e) { } }, 60);
            }
          } catch (e) { }
        },
        bitti: function () {
          try { return !!document.querySelector('.dk-float[data-fpanel="denetci"]'); } catch (e) { return false; }
        }
      },
      {
        id: 'alt-1-2-alan', bolum: 'Klavye ile düzen', kim: 'ayaz', poz: 'goster', tur: 'eylem', telefondaAtla: true,
        hedef: 'css:[data-m="akis"]',
        metin: 'Her çalışma alanının numarası vardır: Yaz 1, Akış 2, Sahne 3. Alt+2 ile Akış alanına geçelim.',
        gorev: 'Alt+2 ile Akış çalışma alanına geç',
        ipucu: { kim: 'duman', metin: 'Alt+Shift+2 odak panelini Akış alanına taşır; Alt+1 Yaz\'a döndürür.' },
        hazirla: function () { bas.akisOnce = gorunur('akis'); yazHazir(); },
        bitti: function () { try { return gorunur('akis'); } catch (e) { return false; } }
      },
      {
        id: 'yerlesim-oyun-testi', bolum: 'Yerleşim ve kip', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try { if (document.querySelector('[data-dk-preset="oyun-testi"]')) return 'css:[data-dk-preset="oyun-testi"]'; } catch (e) { }
          return 'pencereler';
        },
        metin: 'Pencereler menüsünden Oyun Testi yerleşimini uygulayalım. Önizleme öne gelir, alt grupta Konsol açılır.',
        gorev: 'Oyun Testi yerleşimini uygula',
        ipucu: { kim: 'duman', metin: 'Hazır yerleşimler: Varsayılan, Oyun Testi ve Sahne Odağı.' },
        hazirla: function () {
          yazHazir();
          try { if (telefonMu() && window.DOCK) window.DOCK.openPanel('yaz'); } catch (e) { }
          renderle();
        },
        bitti: function () {
          try { return presetId() === 'oyun-testi'; } catch (e) { return false; }
        }
      },
      {
        id: 'yerlesim-kaydet', bolum: 'Yerleşim ve kip', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            if (document.querySelector('#dk-pname-in')) return 'css:#dk-pname-in';
            if (document.querySelector('[data-dk-act="savePreset"]')) return 'css:[data-dk-act="savePreset"]';
          } catch (e) { }
          return 'pencereler';
        },
        gosterim: function () {
          try {
            if (document.querySelector('#dk-pname-in')) return { eylem: 'yaz', metin: 'Yazım masam' };
          } catch (e) { }
          return { eylem: 'tikla' };
        },
        metin: 'Bu yerleşimi Pencereler menüsünden adıyla kaydet. Diyalogda bir ad yazıp Kaydet\'e bas.',
        gorev: 'Yerleşimi kaydet ve bir ad ver',
        ipucu: { kim: 'duman', metin: 'Kaydedilen yerleşim Pencereler menüsünde kart olarak görünür.' },
        hazirla: yazHazir,
        bitti: function () {
          try { return kullaniciPresetSayisi() > (typeof bas.userPresets === 'number' ? bas.userPresets : 0); } catch (e) { return false; }
        }
      },
      {
        id: 'basit-kip', bolum: 'Yerleşim ve kip', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'basit-ileri-kip',
        metin: 'Basit kip ileri panelleri gizler: Betik, Konsol, Etkinlik, Mikser, Derleme ve Sürümler kapanır. Üst çubuktan kipe geçebilirsin.',
        gorev: 'Basit düğmesine bas',
        hazirla: yazHazir,
        bitti: function () { try { return kip() === 'basit'; } catch (e) { return false; } }
      },
      {
        id: 'ileri-kip', bolum: 'Yerleşim ve kip', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'basit-ileri-kip',
        metin: 'İleri kipe Alt+K kısayoluyla da dönebilirsin. Deneyelim.',
        telefonMetin: 'İleri düğmesine basarak tam düzene dönelim.',
        gorev: function () { return telefonMu() ? 'İleri düğmesine bas' : 'Alt+K ile İleri kipe dön'; },
        hazirla: yazHazir,
        bitti: function () { try { return kip() === 'ileri'; } catch (e) { return false; } }
      },
      {
        id: 'kisayollar-bilgi', bolum: 'Yerleşim ve kip', kim: 'ayaz', poz: 'anlat', tur: 'bilgi', telefondaAtla: true,
        hedef: 'kisayollar-listesi',
        metin: 'Çalışan kısayolların listesi Ayarlar penceresindeki Erişim sekmesinde durur. Bir düğmeye basıp tuş atayabilir, Varsayılana dön ile sıfırlayabilirsin.',
        hazirla: function () { yazHazir(); erisimAc(); }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'oyna',
        metin: 'Son olarak düzeninin oyunda nasıl göründüğüne bak. Oyna\'ya bas.',
        gorev: 'Oyna\'ya bas',
        hazirla: function () { ayarlariKapat(); yazHazir(); },
        bitti: function () {
          try {
            if (gorunur('oyna')) return true;
            var g = document.querySelector('#game');
            return !!(g && g.offsetParent !== null);
          } catch (e) { return false; }
        }
      },
      {
        id: 'paneller-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', tur: 'bilgi', hedef: null,
        metin: 'Panel açıp kapattın, Alt tuşlarıyla odaklanıp boyutlandırdın, takas ve tam ekran yaptın, yerleşim kaydedip kipleri değiştirdin.',
        ipucu: { kim: 'duman', metin: 'Görünüm ayarları, Alt kısayollarının tam listesini gösterir.' }
      }
    ]
  };
})());
