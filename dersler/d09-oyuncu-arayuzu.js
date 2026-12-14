(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var bas = { title: '', sub: '', accent: '', font: '', fontSize: 0, sample: '', layout: '', align: '', yon: '' };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) {
    try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; }
  };
  var pui = function () {
    try {
      if (typeof S === 'undefined' || !S) return null;
      if (!S.playerUi) S.playerUi = null;
      return S.playerUi || null;
    } catch (e) { return null; }
  };
  var ekran = function (id) {
    try {
      var p = pui();
      return (p && p.screens && p.screens[id]) || null;
    } catch (e) { return null; }
  };
  var tema = function () {
    var p = pui();
    return (p && p.projectTheme) || ({ accent: '', font: '', fontSize: 0 });
  };
  var secici = function (el, kok) {
    if (!el || !el.tagName) return null;
    var yol = [], n = el, kokBulundu = false;
    while (n && n.nodeType === 1) {
      if (kok && n.matches && n.matches(kok)) { kokBulundu = true; break; }
      var par = n.parentElement;
      if (!par) break;
      var idx = Array.prototype.indexOf.call(par.children, n) + 1;
      yol.unshift(n.tagName.toLowerCase() + ':nth-child(' + idx + ')');
      n = par;
    }
    return 'css:' + (kokBulundu ? kok + ' > ' : '') + yol.join(' > ');
  };
  var metinKontrol = function (etiket) {
    try {
      var kok = document.querySelector('[data-dk-panel="oyuncu-arayuzu"]') || document;
      var ls = kok.querySelectorAll('label');
      for (var i = 0; i < ls.length; i++) {
        var t = String(ls[i].textContent || '').replace(/\s+/g, ' ').trim();
        if (t.indexOf(etiket) === 0) {
          var inp = ls[i].querySelector('input,select,textarea');
          if (inp) return inp;
        }
      }
    } catch (e) { }
    return null;
  };
  var oyuncuHazir = function () {
    try { panelAc('oyuncu-arayuzu'); } catch (e) { }
    try { goGuvenli('oyuncu-arayuzu'); } catch (e) { }
    try { panelAc('oyuncu-arayuzu'); } catch (e) { }
    renderle();
  };
  var ekranSecHazir = function (id) {
    return function () {
      oyuncuHazir();
      try {
        var b = document.querySelector('[data-a="p3UiScreen"][data-s="' + id + '"]');
        if (b && !b.classList.contains('on')) b.click();
      } catch (e) { }
      try { setTimeout(function () { renderle(); }, 60); } catch (e) { }
    };
  };
  var ekranSecili = function (id) {
    try {
      var b = document.querySelector('[data-a="p3UiScreen"][data-s="' + id + '"]');
      return !!(b && b.classList.contains('on'));
    } catch (e) { return false; }
  };
  var projeDialogAc = function () {
    try {
      if (typeof goGuvenli === 'function') goGuvenli('yaz');
      renderle();
      if (typeof openProjectSettingsDlg === 'function') openProjectSettingsDlg();
    } catch (e) { }
  };
  var projeDialogKapat = function () {
    try {
      var w = document.querySelector('.ps-dlg');
      if (w) {
        var b = null;
        w.querySelectorAll('button').forEach(function (x) { if (!b && x.textContent.trim() === 'Tamam') b = x; });
        if (b) b.click();
      }
    } catch (e) { }
  };
  var ekranPart = function () {
    try { return (typeof projectScreen === 'function') ? projectScreen() : null; } catch (e) { return null; }
  };
  var menuHedefi = function (yazi, dugme) {
    try {
      var m = document.querySelector('#menu');
      if (m) {
        var its = m.querySelectorAll('.mi');
        for (var i = 0; i < its.length; i++) {
          if (its[i].textContent.indexOf(yazi) >= 0) return 'css:#menu .mi[data-i="' + its[i].getAttribute('data-i') + '"]';
        }
      }
    } catch (e) { }
    return dugme;
  };
  var baslikEkrani = ekranSecHazir('baslik');
  var hudEkrani = ekranSecHazir('hud');
  var exBas = null;
  var exBaslangic = function () {
    if (exBas) return exBas;
    var s = ekran('baslik');
    var t = (s && s.useCustom && s.theme) ? s.theme : tema();
    var cs = (ekran('secimler') || {}).choiceStyle || {};
    var sc = ekranPart();
    exBas = {
      sub: (s && s.texts ? String(s.texts.sub || '') : ''),
      align: String(cs.align || ''),
      yon: sc ? String(sc.yon || '') : '',
      lisans: t ? String(t.fontLisans || '') : ''
    };
    return exBas;
  };
  var temaEtkin = function () {
    var s = ekran('baslik');
    return (s && s.useCustom && s.theme) ? s.theme : tema();
  };
  var zincirHazirla = function () {
    baslikEkrani();
    try {
      if (window.P3 && P3.setUiTheme) { P3.setUiTheme('fontYedek', 'Inter'); P3.setUiTheme('fontLisans', 'ofl'); }
    } catch (e) { }
    renderle();
  };
  var oyunaGit = function () {
    try { panelAc('oyna'); } catch (e) { }
    try {
      if (typeof OY !== 'undefined' && OY) {
        if (!OY.st) OY.reset(S.start);
        OY.screen = 'play'; OY.qmenuOpen = false; OY.auto = false;
        if (OY.draw) OY.draw(false);
      }
    } catch (e) { }
    renderle();
  };
  var duraklatHedefi = function () {
    try {
      var q = document.querySelector('.oy-qmenu');
      var more = q && q.querySelector('.oy-qmore');
      if (q && more && more.getBoundingClientRect().width > 0 && !q.classList.contains('open')) return 'a:oyQmenu';
      if (q && q.querySelector('[data-a="oyPause"]')) return 'css:.oy-qmenu [data-a="oyPause"]';
    } catch (e) { }
    return 'css:[data-a="oyPause"]';
  };
  var otomatikHedefi = function () {
    try {
      var q = document.querySelector('.oy-qmenu');
      var more = q && q.querySelector('.oy-qmore');
      if (q && more && more.getBoundingClientRect().width > 0 && !q.classList.contains('open')) return 'a:oyQmenu';
      if (q && q.querySelector('[data-a="oyAuto"]')) return 'css:.oy-qmenu [data-a="oyAuto"]';
    } catch (e) { }
    return 'css:[data-a="oyAuto"]';
  };

  return {
    id: 'd09-oyuncu-arayuzu',
    seviye: 3,
    sira: 10,
    baslik: 'Oyuncu arayüzü',
    ozet: 'Tema, ekran metinleri, seçim stili ve ekran oranını düzenle.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['OY-42', 'OY-41', 'OY-06', 'PL-12', 'OY-20', 'OY-01', 'ED-25', 'OY-57', 'OY-22', 'OY-09'],
    kapsamBilgi: [],
    yardim: { 'oyuncu-arayuzu': 'baslik-sec' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!pui() || !pui().screens || !pui().screens.baslik) eksik.push('oyuncu ekranları');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        var b = ekran('baslik'), h = ekran('hud'), t = tema(), sc = ekranPart();
        bas.title = b && b.texts ? String(b.texts.title || '') : '';
        bas.sub = b && b.texts ? String(b.texts.sub || '') : '';
        bas.sample = h && h.texts ? String(h.texts.sampleLine || '') : '';
        bas.accent = t ? String(t.accent || '') : '';
        bas.font = t ? String(t.font || '') : '';
        bas.fontSize = t ? Number(t.fontSize || 0) : 0;
        var cs = (ekran('secimler') || {}).choiceStyle || {};
        bas.layout = String(cs.layout || '');
        bas.align = String(cs.align || '');
        bas.yon = sc ? String(sc.yon || '') : '';
        if (!pui()) notlar.push('Oyuncu ekranları varsayılanlarıyla açıldı.');
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Arayüzü yardımsız değiştir: alt başlık, seçim hizası, ekran yönü ve yazı tipi lisansı.',
      gorevler: [
        {
          metin: 'Başlık ekranının alt başlığını değiştir',
          bitti: function () {
            try {
              var s = ekran('baslik');
              var v = s && s.texts ? String(s.texts.sub || '').trim() : '';
              return !!v && v !== exBaslangic().sub;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Seçim hizalamasını Geniş yap',
          bitti: function () {
            try {
              var s = ekran('secimler');
              var v = s && s.choiceStyle ? String(s.choiceStyle.align) : '';
              return v === 'genis' && v !== exBaslangic().align;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Ekran yönünü Dikey yap',
          bitti: function () {
            try {
              var sc = ekranPart();
              var v = sc ? String(sc.yon || '') : '';
              return v === 'dikey' && v !== exBaslangic().yon;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Yazı tipi lisansını OFL yap',
          bitti: function () {
            try {
              var t = temaEtkin();
              var v = t ? String(t.fontLisans || '') : '';
              return v === 'ofl' && v !== exBaslangic().lisans;
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Başlık ekranında Metinler bölümündeki Alt başlık alanını yaz.',
        'Seçimler ekranında Seçim görünümü bölümündeki hizalama düğmelerini kullan.',
        'Proje ayarlarında Ekran bölümündeki yön düğmelerinden Dikey seç.',
        'Tema bölümünde Yazı tipi lisansı listesinden OFL seç.'
      ]
    },
    karsilama: {
      baslik: 'Oyuncu arayüzü',
      metin: 'Oyuncunun göreceği ana menüyü ve konuşma kutusunu kendi temana göre düzenleyecek, sonucu oyunda göreceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Temayı, menü metinlerini ve seçim görünümünü düzenledin; ekran oranını seçtin ve başlıkta gördün. Duraklatma menüsünü ve Otomatik ilerlemeyi de denedin.',
      ipucu: 'Bir sonraki adım: kayıt yuvaları, galeri ve başarımlar.'
    },
    ogrenilenler: [
      'Oyuncu ekranları, proje teması, yedek yazı tipi ve lisansı',
      'Ana menü metinleri ve bu ekrana özel tema',
      'Diyalog kutusu önizlemesi ve örnek konuşma',
      'Seçim yerleşimi, hizası ve görünümü',
      'Ekran yönü, uyumu ve başlıkta görme',
      'Duraklatma menüsü ve Otomatik kip'
    ],
    adimlar: [
      {
        id: 'arayuz-tanit', bolum: 'Ekranlar ve tema', kim: 'ayaz', poz: 'anlat', tur: 'bilgi',
        hedef: 'css:[data-a="p3UiScreen"]',
        metin: 'Oyuncu arayüzü düzeni burada yapılır. Ekranlar: başlık, duraklatma, kaydet ve yükle, ayarlar, geçmiş, oyun içi göstergeler, galeri, seçimler ve bildirimler.',
        hazirla: function () { oyuncuHazir(); }
      },
      {
        id: 'baslik-sec', bolum: 'Ekranlar ve tema', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="p3UiScreen"][data-s="baslik"]',
        metin: 'Soldaki listeden Başlık ekranı satırına bas. Oyunun açılışında oyuncu bu ekranı görür; önizlemedeki kutuda başlık ve menü düğmeleri görünür, öğeye tıklayınca sağda seçili hâle gelir.',
        gorev: 'Başlık ekranını seç',
        hazirla: function () { oyuncuHazir(); },
        bitti: function () { return ekranSecili('baslik'); }
      },
      {
        id: 'menu-basligi', bolum: 'Ekranlar ve tema', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return secici(metinKontrol('Başlık'), '[data-dk-panel="oyuncu-arayuzu"]'); },
        metin: 'Sağdaki Metinler bölümünde Başlık alanını değiştir; örneğin Benim Hikâyem yaz. Menü başlığı anında yenilenir ve oyunda görünür.',
        gorev: 'Ana menü başlığını değiştir',
        gosterim: { eylem: 'yaz', metin: 'Benim Hikâyem' },
        hazirla: baslikEkrani,
        bitti: function () {
          try {
            var s = ekran('baslik');
            var v = s && s.texts ? String(s.texts.title || '').trim() : '';
            return !!v && v !== bas.title;
          } catch (e) { return false; }
        }
      },
      {
        id: 'yazi-tipi', bolum: 'Ekranlar ve tema', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return secici(metinKontrol('Yazı tipi'), '[data-dk-panel="oyuncu-arayuzu"]'); },
        metin: 'Tema bölümündeki Yazı tipi listesinden Inter (arayüz) seçeneğini seç. Bu proje temasıdır; bütün ekranlara uygulanır.',
        gorev: 'Yazı tipini Inter yap',
        gosterim: { eylem: 'sec', metin: 'Inter (arayüz)' },
        hazirla: baslikEkrani,
        ipucu: { kim: 'duman', metin: 'Literata hikâye metnine yakışır, Inter düğme ve menülerde daha okunaklıdır. Sistem Serif de var.' },
        bitti: function () {
          try {
            var s = ekran('baslik');
            var t = (s && s.useCustom && s.theme) ? s.theme : tema();
            var v = t ? String(t.font || '') : '';
            return !!v && v !== bas.font;
          } catch (e) { return false; }
        }
      },
      {
        id: 'yazi-tipi-zinciri', bolum: 'Ekranlar ve tema', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-tur="tema-yedek-yazi-tipi"]',
        metin: 'Yedek yazı tipini Sistem (tarayıcı varsayılanı), lisansı Bilinmiyor yap. Birincil bulunamazsa yedek, o da yoksa sistem yazı tipi kullanılır; bilinmeyen lisans için Sorunlar panelinde uyarı görünür.',
        gorev: 'Yedek yazı tipini Sistem, lisansı Bilinmiyor yap',
        gosterim: { eylem: 'sec', metin: 'Sistem (tarayıcı varsayılanı)' },
        hazirla: zincirHazirla,
        bitti: function () {
          try {
            var t = temaEtkin();
            return !!(t && String(t.fontYedek) === 'Sistem' && String(t.fontLisans) === 'bilinmiyor');
          } catch (e) { return false; }
        }
      },
      {
        id: 'vurgu-rengi', bolum: 'Ekranlar ve tema', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { return secici(metinKontrol('Vurgu'), '[data-dk-panel="oyuncu-arayuzu"]'); },
        metin: 'Tema bölümündeki Vurgu rengini değiştir. Başlık ve düğme kenarları bu renkle görünür; Zemin, Kutu ve Yazı renkleri de aynı ızgaradadır.',
        gorev: 'Vurgu rengini değiştir',
        hazirla: baslikEkrani,
        bitti: function () {
          try {
            var s = ekran('baslik');
            var t = (s && s.useCustom && s.theme) ? s.theme : tema();
            var v = t ? String(t.accent || '') : '';
            return !!v && v.toLowerCase() !== String(bas.accent || '').toLowerCase();
          } catch (e) { return false; }
        }
      },
      {
        id: 'yazi-boyutu', bolum: 'Ekranlar ve tema', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return secici(metinKontrol('Boyut'), '[data-dk-panel="oyuncu-arayuzu"]'); },
        metin: 'Tema bölümündeki Boyut alanına 18 yaz ve onayla. Metinler büyür; okunmazsa küçült. Köşe de aynı yerdedir; Görsel bölümünde çerçeve Yok, İnce pirinç, Kâğıt ya da resim olur, dilimler üst, sağ, alt ve soldan verilir.',
        gorev: 'Yazı boyutunu 18 yap',
        gosterim: { eylem: 'yaz', metin: '18' },
        hazirla: baslikEkrani,
        bitti: function () {
          try {
            var s = ekran('baslik');
            var t = (s && s.useCustom && s.theme) ? s.theme : tema();
            var v = t ? Number(t.fontSize) : 0;
            return v !== bas.fontSize && v >= 15;
          } catch (e) { return false; }
        }
      },
      {
        id: 'ekrana-ozel', bolum: 'Ekranlar ve tema', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            if (Y.hedefBul && Y.hedefBul('css:[data-a="p3UiScope"][data-v="custom"]')) return 'css:[data-a="p3UiScope"][data-v="custom"]';
          } catch (e) { }
          return menuHedefi('Bu ekrana özel', 'a:pgOyuncuMenu');
        },
        metin: 'Önizlemenin üstündeki Bu ekrana özel düğmesine bas. Böylece yalnız başlık ekranı kendi temasını taşıyabilir; Sıfırla ile proje temasına dönersin.',
        gorev: 'Bu ekrana özel tema kapsamını aç',
        ipucu: { kim: 'duman', metin: 'Sesler bölümünde üzerine gelme ve tıklama sesi Sessiz ya da dosyadır; yerleşimde X, Y, genişlik, iç boşluk, aralık ve hizalama ayarlanır.' },
        hazirla: baslikEkrani,
        bitti: function () { var s = ekran('baslik'); return !!(s && s.useCustom === true); }
      },
      {
        id: 'hud-sec', bolum: 'Diyalog kutusu', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="p3UiScreen"][data-s="hud"]',
        metin: 'Şimdi Oyun içi göstergeler ekranına bas. Konuşma kutusu ve hızlı menü burada düzenlenir.',
        gorev: 'Oyun içi göstergeler ekranını seç',
        hazirla: baslikEkrani,
        bitti: function () { return ekranSecili('hud'); }
      },
      {
        id: 'isim-etiketi-sec', bolum: 'Diyalog kutusu', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-ui-el="nameTag"]',
        metin: 'Önizlemedeki konuşma kutusunda isim etiketine tıkla. Sağdaki panelde seçili öğenin değiştiğini göreceksin.',
        gorev: 'İsim etiketini seç',
        hazirla: hudEkrani,
        ipucu: { kim: 'duman', metin: 'Kutunun gövdesine tıklarsan bütün çerçeveyi, hızlı düğmelere tıklarsan tek düğmeyi seçersin.' },
        bitti: function () {
          try { return !!document.querySelector('[data-ui-el="nameTag"].sel'); } catch (e) { return false; }
        }
      },
      {
        id: 'ornek-konusma', bolum: 'Diyalog kutusu', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return secici(metinKontrol('Örnek konuşma'), '[data-dk-panel="oyuncu-arayuzu"]'); },
        metin: 'Metinler bölümündeki Örnek konuşma alanını değiştir; uzun bir cümle yazıp kutunun nasıl sarıldığını gör.',
        gorev: 'Örnek konuşma metnini değiştir',
        gosterim: { eylem: 'yaz', metin: 'Fırtına yaklaşıyor, limana dönelim.' },
        hazirla: hudEkrani,
        bitti: function () {
          try {
            var s = ekran('hud');
            var v = s && s.texts ? String(s.texts.sampleLine || '').trim() : '';
            return !!v && v !== bas.sample;
          } catch (e) { return false; }
        }
      },
      {
        id: 'secim-yerlesim', bolum: 'Seçim stili', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            var kok = document.querySelector('[data-tur="secim-yerlesim"]');
            if (!kok) return null;
            var bs = kok.querySelectorAll('button');
            for (var i = 0; i < bs.length; i++) if (bs[i].textContent.trim() === 'Izgara') return secici(bs[i], '[data-dk-panel="oyuncu-arayuzu"]');
          } catch (e) { }
          return null;
        },
        metin: 'Seçimler ekranında Seçim görünümü bölümündeki Yerleşim düğmelerinden Izgara öğesini seç. Seçenekler yan yana dizilir.',
        gorev: 'Seçim yerleşimini Izgara yap',
        hazirla: ekranSecHazir('secimler'),
        bitti: function () {
          try {
            var s = ekran('secimler');
            return !!(s && s.choiceStyle && String(s.choiceStyle.layout) === 'izgara');
          } catch (e) { return false; }
        }
      },
      {
        id: 'secim-hiza', bolum: 'Seçim stili', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            var kok = document.querySelector('[data-tur="secim-hiza"]');
            if (!kok) return null;
            var bs = kok.querySelectorAll('button');
            for (var i = 0; i < bs.length; i++) if (bs[i].textContent.trim() === 'Sol') return secici(bs[i], '[data-dk-panel="oyuncu-arayuzu"]');
          } catch (e) { }
          return null;
        },
        metin: 'Hizalama düğmelerinden Sol öğesini seç. Seçenekler soldan başlasın; Geniş seçeneği de aynı sıradadır.',
        gorev: 'Seçim hizalamasını Sol yap',
        ipucu: { kim: 'duman', metin: 'Üstüne gelince zemin, yazı ve kenar renkleri vardır; basılınca küçülme Yok, Hafif ya da Belirgin olur; kilitli görünüm kesikli, düz ya da kenarsızdır, solukluğu ayrı ayarlanır.' },
        hazirla: ekranSecHazir('secimler'),
        bitti: function () {
          try {
            var s = ekran('secimler');
            return !!(s && s.choiceStyle && String(s.choiceStyle.align) === 'sol');
          } catch (e) { return false; }
        }
      },
      {
        id: 'ekran-orani', bolum: 'Ekran ve oyunda', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-ps-yon="ikisi"]',
        metin: 'Proje ayarları penceresinde Ekran bölümünden yönü İkisi de yap. Farklı oranlı ekranlarda Aynı kalsın, Ekranı doldursun ya da Genişlesin seçenekleri, bant rengi ve güvenli alan kılavuzu da buradadır.',
        gorev: 'Ekran yönünü İkisi de yap',
        hazirla: projeDialogAc,
        ipucu: { kim: 'duman', metin: 'Bant rengi yalnız Aynı kalsın seçilince görünür; güvenli alan kılavuzu önizlemede çentik ve köşeleri gösterir.' },
        bitti: function () {
          try {
            var sc = ekranPart();
            return !!(sc && String(sc.yon) === 'ikisi');
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Ekran ve oyunda', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Ayarları kapatıp oyunda görelim. Oyna panelini aç.',
        gorev: "Oyna'ya bas",
        hazirla: function () { projeDialogKapat(); goGuvenli('yaz'); renderle(); },
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'baslikta-goster', bolum: 'Ekran ve oyunda', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="oyTitle"]',
        metin: 'Oyna çubuğundaki Başlık ekranı düğmesine bas. Kendi yazdığın başlık burada görünecek.',
        gorev: 'Başlık ekranını oyunda göster',
        bekleme: 1200,
        hazirla: function () { try { panelAc('oyna'); } catch (e) { } renderle(); },
        bitti: function () {
          try {
            var el = document.querySelector('.oy-title-name');
            var s = ekran('baslik');
            var beklenen = s && s.texts ? String(s.texts.title || '').trim() : '';
            return !!(el && beklenen && el.textContent.trim() === beklenen && beklenen !== bas.title);
          } catch (e) { return false; }
        }
      },
      {
        id: 'duraklatma-ac', bolum: 'Ekran ve oyunda', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: duraklatHedefi,
        metin: 'Şimdi hızlı menüdeki duraklatma düğmesine bas (Esc de açar). Devam et, Kaydet, Yükle, Ayarlar ve Ana menü bu duraklatma menüsünde durur.',
        gorev: 'Duraklatma menüsünü aç',
        hazirla: oyunaGit,
        ipucu: { kim: 'duman', metin: 'Dar ekranda hızlı menü üç nokta düğmesinin arkasındadır; önce onu aç.' },
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY.screen === 'pause' && document.querySelector('.oy-pause-card')); } catch (e) { return false; }
        }
      },
      {
        id: 'otomatik-ac', bolum: 'Ekran ve oyunda', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: otomatikHedefi,
        metin: 'Hızlı menüdeki Otomatik düğmesine bas. Satırlar kendiliğinden ilerler; seçim gelince oyun durur ve oyuncuyu bekler.',
        gorev: 'Otomatik ilerlemeyi aç',
        hazirla: oyunaGit,
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY.auto === true && OY.screen === 'play'); } catch (e) { return false; }
        }
      }
    ]
  };
})());
