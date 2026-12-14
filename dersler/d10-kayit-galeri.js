(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var basGalIds = [], basBasIds = [], basYuvaSayisi = 6, basSlot3 = '', basAchSayi = 0, basSilTs = 0;
  var GECICI_SAHNE = 'd10-gecici-sahne';
  var exBas = null;
  var exBaslangic = function () {
    if (exBas) return exBas;
    var varMap = {};
    try {
      (S.gallery || []).forEach(function (g) { if (g && g.id) varMap[String(g.id)] = Array.isArray(g.variants) ? g.variants.length : 1; });
    } catch (e) { }
    var depo3 = null;
    try { depo3 = gercekDepo()['3']; } catch (e) { }
    exBas = {
      slot3ts: depo3 ? (Number(depo3.ts) || 0) : 0,
      varMap: varMap,
      achMerak: (S.achievements || []).filter(function (a) { return a && a.varId === 'merak'; }).length
    };
    return exBas;
  };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) {
    try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; }
  };
  var sahnelerList = function () {
    try { return (Y.sahneler && Y.sahneler()) || []; } catch (e) { return []; }
  };
  var ilkSahne = function () {
    try { return (Y.ilkSahne && Y.ilkSahne()) || (sahnelerList()[0] || null); } catch (e) { return null; }
  };
  var ilkSahneId = function () {
    try { var s = ilkSahne(); return s ? s.id : null; } catch (e) { return null; }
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
  var yuva = function (no) {
    try {
      if (typeof S === 'undefined' || !Array.isArray(S.saves)) return null;
      for (var i = 0; i < S.saves.length; i++) if (S.saves[i].slot === no) return S.saves[i];
    } catch (e) { }
    return null;
  };
  var yeniOge = function (liste, basIds) {
    if (!Array.isArray(liste)) return null;
    for (var i = 0; i < liste.length; i++) if (basIds.indexOf(liste[i].id) < 0) return liste[i];
    return null;
  };
  var yeniCg = function () {
    try { return yeniOge(S.gallery, basGalIds); } catch (e) { return null; }
  };
  var yeniBasarim = function () {
    try { return yeniOge(S.achievements, basBasIds); } catch (e) { return null; }
  };
  var projeAdi = function () {
    try { return (S.project && S.project.name) || ''; } catch (e) { return ''; }
  };
  var gercekDepo = function () {
    try {
      var o = JSON.parse(localStorage.getItem('rowl-kayit:' + projeAdi()) || '{}');
      return (o && o.slots && typeof o.slots === 'object') ? o.slots : {};
    } catch (e) { return {}; }
  };
  var acilanlar = function () {
    try { return JSON.parse(localStorage.getItem('rowl-acilan:' + projeAdi()) || '{}'); } catch (e) { return {}; }
  };
  var projeDialogAc = function () {
    try {
      goGuvenli('yaz');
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
    try { var sid = ilkSahneId(); if (sid && typeof U !== 'undefined') { U.scene = sid; U.sel = { k: 'scene', id: sid }; } } catch (e) { }
    renderle();
  };
  var kayitHazirla = function () {
    projeDialogKapat();
    try {
      var sid = ilkSahneId();
      if (sid && typeof U !== 'undefined') { U.scene = sid; U.sel = { k: 'scene', id: sid }; }
    } catch (e) { }
    goGuvenli('yaz');
    renderle();
    wsHazir('kayit');
  };
  var galeriHazirla = function (tab) {
    return function () {
      projeDialogKapat();
      try {
        var sid = ilkSahneId();
        if (sid && typeof U !== 'undefined') { U.scene = sid; U.sel = { k: 'scene', id: sid }; }
      } catch (e) { }
      goGuvenli('yaz');
      renderle();
      wsHazir('galeri');
      try {
        var b = document.querySelector('[data-a="p3GalTab"][data-t="' + tab + '"]');
        if (b && !b.classList.contains('on')) b.click();
      } catch (e) { }
      try { setTimeout(function () { renderle(); }, 60); } catch (e) { }
    };
  };
  var ekicerikHazirla = function () {
    projeDialogKapat();
    goGuvenli('yaz');
    renderle();
    wsHazir('ekicerik');
  };
  var cgSeciciHedef = function () {
    try {
      var g = yeniCg();
      if (!g) return null;
      var sel = document.querySelector('select[onchange^="P3.setGalVar(\'' + g.id + '\'"]');
      return secici(sel, '[data-dk-panel="galeri"]');
    } catch (e) { return null; }
  };
  var basarimSeciciHedef = function () {
    try {
      var a = yeniBasarim();
      if (!a) return null;
      var sel = document.querySelector('select[onchange^="P3.setAchVar(\'' + a.id + '\'"]');
      return secici(sel, '[data-dk-panel="galeri"]');
    } catch (e) { return null; }
  };
  var oyundaHazir = function () {
    projeDialogKapat();
    try { panelAc('oyna'); } catch (e) { }
    renderle();
  };
  var sayfalamaHazirla = function () {
    oyundaHazir();
    try {
      if (typeof OY !== 'undefined' && OY) {
        if (!OY.st) OY.reset(ilkSahneId());
        OY.screen = 'save'; OY._kayitSayfa = 1; OY.qmenuOpen = false;
        if (OY.draw) OY.draw(false);
      }
    } catch (e) { }
    renderle();
  };
  var silKaydetHazirla = function () {
    oyundaHazir();
    try {
      var ilk = ilkSahneId();
      if (typeof OY !== 'undefined' && OY && S && S.scenes && S.scenes[GECICI_SAHNE]) {
        OY.reset(GECICI_SAHNE);
        if (OY.st) OY.st.path = [ilk, GECICI_SAHNE];
        OY.screen = 'save'; OY._kayitSayfa = 1; OY.qmenuOpen = false;
        if (OY.draw) OY.draw(false);
      }
    } catch (e) { }
    renderle();
  };
  var silYukleHazirla = function () {
    oyundaHazir();
    try {
      var ilk = ilkSahneId();
      if (typeof OY !== 'undefined' && OY) {
        if (ilk) OY.reset(ilk);
        OY.screen = 'load'; OY._kayitSayfa = 1; OY.qmenuOpen = false;
      }
    } catch (e) { }
    try { if (typeof S !== 'undefined' && S && S.scenes) delete S.scenes[GECICI_SAHNE]; } catch (e) { }
    try { if (typeof OY !== 'undefined' && OY && OY.draw) OY.draw(false); } catch (e) { }
    renderle();
  };

  return {
    id: 'd10-kayit-galeri',
    seviye: 3,
    sira: 11,
    baslik: 'Kayıt, galeri ve başarımlar',
    ozet: 'Yuva sayısını ayarla, galeri ve başarım koşulu bağla, oyunda kaydet.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['OY-16', 'OY-18b', 'OY-27', 'OY-29', 'OY-18', 'EK-10', 'ED-25'],
    kapsamBilgi: [],
    yardim: { kayit: 'bos-yuvaya-kaydet', galeri: 'cg-ekle', ekicerik: 'cg-varyant-ekle' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!S || !S.scenes || !Object.keys(S.scenes).length) eksik.push('bir sahne');
        if (!Array.isArray(S.vars) || !S.vars.length) eksik.push('en az bir değişken');
        if (!Array.isArray(S.gallery)) eksik.push('galeri listesi');
        if (!Array.isArray(S.achievements)) eksik.push('başarım listesi');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (!Array.isArray(S.vars)) S.vars = [];
        var merak = null;
        S.vars.forEach(function (v) { if (!merak && v && v.id === 'merak') merak = v; });
        if (!merak && !S.vars.some(function (v) { return v && v.tur === 'num'; })) {
          S.vars.push({ id: 'merak', name: 'Merak', tur: 'num', v: 1, kapsam: 'oyun' });
          notlar.push('Koşullar için Merak değişkenini ekledim.');
          merak = S.vars[S.vars.length - 1];
        } else if (merak && Number(merak.v) < 1) {
          merak.v = 1;
          notlar.push('Merak değerini bu derste kullanacağımız noktaya getirdim.');
        }
        if (!Array.isArray(S.gallery)) S.gallery = [];
        if (!Array.isArray(S.achievements)) S.achievements = [];
        basGalIds = S.gallery.map(function (g) { return g.id; });
        basBasIds = S.achievements.map(function (a) { return a.id; });
        basAchSayi = (S.achievements || []).filter(function (a) { return a && a.varId === 'merak'; }).length;
        basYuvaSayisi = Math.max(1, Math.min(100, Math.round(Number(S.project && S.project.kayitYuvaSayisi) || 6)));
        var y3 = yuva(3);
        basSlot3 = y3 ? (String(y3.sceneId || '') + '|' + String(y3.date || '')) : '';
        var silKayit = gercekDepo()['4'];
        basSilTs = silKayit ? (Number(silKayit.ts) || 0) : 0;
        if (S.scenes && !S.scenes[GECICI_SAHNE]) {
          var ilk0 = S.scenes[ilkSahneId()] || S.scenes[S.start];
          if (ilk0) {
            var klon = JSON.parse(JSON.stringify(ilk0));
            klon.id = GECICI_SAHNE;
            klon.title = 'Silinecek sahne';
            klon.blocks = [{ id: 'd10-gecici-1', t: 'narr', text: 'Bu sahne ders için geçici olarak eklendi.' }];
            S.scenes[GECICI_SAHNE] = klon;
            notlar.push('Silinen sahneden devamı denemek için geçici bir sahne ekledim; dersin içinde silinecek.');
          }
        }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Kayıt, galeri ve başarımı yardımsız ilerlet.',
      gorevler: [
        {
          metin: 'Oyunda üçüncü yuvaya da gerçek kayıt yap',
          bitti: function () {
            try {
              var k = gercekDepo()['3'];
              return !!(k && (Number(k.ts) || 0) > exBaslangic().slot3ts);
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Yeni galeri görseline bir varyant daha ekle',
          bitti: function () {
            try {
              var g = yeniCg();
              if (!g) return false;
              var n = Array.isArray(g.variants) ? g.variants.length : 1;
              var once = exBaslangic().varMap[String(g.id)];
              return n > (typeof once === 'number' ? once : 1);
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Bir başarım daha ekle ve koşulunu Merak değişkenine bağla',
          bitti: function () {
            try {
              var n = (S.achievements || []).filter(function (a) { return a && a.varId === 'merak'; }).length;
              return n > exBaslangic().achMerak;
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Oyunda Kaydet ekranında üçüncü yuvaya dokun; kayıt bu tarayıcıda saklanır.',
        'Ek içerik panelinde görselin Varyant ekle düğmesine bir kez daha bas.',
        'Galeri ve başarımlar panelinde Başarımlar sekmesinden ekle, koşulda Merak seç.'
      ]
    },
    karsilama: {
      baslik: 'Kayıt, galeri ve başarımlar',
      metin: 'Kayıt yuvalarının sayısını ayarlayacak, galeriye görsel ekleyip koşulunu bağlayacak ve bir başarım oluşturacaksın. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Yuva sayısını ayarladın, galeri ve başarım koşulu bağladın; oyunda bildirim gördün ve gerçekten kaydettin. Silinen sahneden en yakın noktadan devamı da denedin.',
      ipucu: 'Bir sonraki adım: kamera, geçiş ve ekran efektleri.'
    },
    ogrenilenler: [
      'Kayıt yuvası sayısı ve boş yuvaya kaydetme',
      'Üzerine kaydetme ve dolu yuvada yükleme',
      'Galeri varyantı, sahne kilidi ve tam ekran inceleme',
      'Başarım koşulu, gizli başarım ve açılış bildirimi',
      'Oyunda gerçek kayıt, sayfalama ve silinen sahneden devam'
    ],
    adimlar: [
      {
        id: 'kayit-tanit', bolum: 'Kayıt yuvaları', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Kayıt yuvaları oyuncunun kaldığı yeri saklar: sahne, tarih, özet ve süre. Editördeki yuvalar önizlemedir; oyundaki kayıt tarayıcıda gerçekten yazılır.',
        hazirla: kayitHazirla
      },
      {
        id: 'yuva-sayisi', bolum: 'Kayıt yuvaları', kim: 'duman', poz: 'goster', hedef: 'kayit-yuva-sayisi', tur: 'eylem',
        metin: 'Proje ayarları penceresindeki Kayıt yuvası sayısı alanına 9 yaz. Oyunda sayfa başına 6 yuva görünür; 9 yuva 2 sayfa olur.',
        gorev: 'Kayıt yuvası sayısını 9 yap',
        gosterim: { eylem: 'yaz', metin: '9' },
        hazirla: projeDialogAc,
        bitti: function () {
          try { return Number(S.project && S.project.kayitYuvaSayisi) === 9; } catch (e) { return false; }
        }
      },
      {
        id: 'bos-yuvaya-kaydet', bolum: 'Kayıt yuvaları', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="p2SaveWrite"][data-s="3"]',
        metin: 'İlk sahneni seçtim. Üçüncü yuvadaki Buraya kaydet düğmesine bas; yuva bu sahneyle dolacak ve kartta tarih ile sahne başlığı görünecek.',
        gorev: 'Üçüncü boş yuvaya kaydet',
        ipucu: { kim: 'duman', metin: 'Dolu yuvada Yükle düğmesi de görünür; oyuncu basınca oyun o sahneden sürer.' },
        hazirla: kayitHazirla,
        bitti: function () {
          var y = yuva(3);
          if (!y || !y.sceneId || y.sceneId !== ilkSahneId()) return false;
          return (String(y.sceneId || '') + '|' + String(y.date || '')) !== basSlot3 || !!y.sceneId;
        }
      },
      {
        id: 'cg-ekle', bolum: 'Galeri', kim: 'ayaz', poz: 'goster', hedef: 'a:p3GalAdd', tur: 'eylem',
        metin: 'Galeri ve başarımlar panelindeyiz. CG kilidi sekmesinde Ekle düğmesine bas; yeni bir galeri görseli kartı gelecek.',
        gorev: 'Yeni galeri görseli ekle',
        hazirla: galeriHazirla('cg'),
        bitti: function () { return !!yeniCg(); }
      },
      {
        id: 'cg-kosulu', bolum: 'Galeri', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: cgSeciciHedef,
        metin: 'Yeni karttaki değişken listesinden Merak değişkenini seç. Görselin açılışı bu değişkene ve sahne kilidine bağlanır.',
        gorev: 'CG koşulunu Merak değişkenine bağla',
        gosterim: { eylem: 'sec', metin: 'Merak' },
        hazirla: galeriHazirla('cg'),
        bitti: function () {
          try {
            var g = yeniCg();
            if (!g) return false;
            if (g.varId === 'merak') return true;
            return S.vars.some(function (v) { return v && v.tur === 'num'; }) && g.varId && g.varId !== (S.vars[0] ? S.vars[0].id : '');
          } catch (e) { return false; }
        }
      },
      {
        id: 'cg-varyant-ekle', bolum: 'Galeri', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var g = yeniCg();
          return g ? 'css:[data-a="b3VarEkle"][data-id="' + g.id + '"]' : null;
        },
        metin: 'Ek içerik panelinde bu görselin Varyant ekle düğmesine bas. Aynı sahnenin ikinci hâli, incelemede sonraki düğmesiyle gezilir.',
        gorev: 'Galeri görseline ikinci varyant ekle',
        hazirla: ekicerikHazirla,
        bitti: function () {
          try {
            var g = yeniCg();
            if (!g) return false;
            var n = Array.isArray(g.variants) ? g.variants.length : 1;
            return n >= 2;
          } catch (e) { return false; }
        }
      },
      {
        id: 'cg-sahne-kilidi', bolum: 'Galeri', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var g = yeniCg();
          return g ? 'css:[data-a="b3SahneEkle"][data-id="' + g.id + '"]' : null;
        },
        metin: 'Aynı panelde, görselin yanında ilk sahneni seçili bırakıp Ekle düğmesine bas. Sahne görünce görsel açılır; kilit ipucu alanına bir açıklama da yazabilirsin.',
        gorev: 'Görsele sahne görünce açılır kilidi ekle',
        gosterim: { eylem: 'sec', metin: 'Ekle' },
        hazirla: function () {
          ekicerikHazirla();
          try {
            var g = yeniCg();
            var sid = ilkSahneId();
            if (g && sid) {
              var sel = document.querySelector('#b3sc-' + g.id);
              if (sel) sel.value = sid;
            }
          } catch (e) { }
        },
        bitti: function () {
          try {
            var g = yeniCg();
            return !!(g && Array.isArray(g.unlock_on_scenes) && g.unlock_on_scenes.indexOf(ilkSahneId()) >= 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'basarim-ekle', bolum: 'Başarımlar', kim: 'ayaz', poz: 'goster', hedef: 'a:p3GalAdd', tur: 'eylem',
        metin: 'Şimdi Başarımlar sekmesindeki Ekle düğmesine bas. Yeni başarım, koşulu sağlanınca açılır notuyla listeye gelecek.',
        gorev: 'Yeni başarım ekle',
        hazirla: galeriHazirla('ach'),
        bitti: function () { return !!yeniBasarim(); }
      },
      {
        id: 'basarim-kosulu', bolum: 'Başarımlar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: basarimSeciciHedef,
        metin: 'Yeni başarımın koşul listesinden Merak değişkenini seç. Oyuncu merakı artıran bir seçim yapınca bu başarım açılır ve bildirim görünür.',
        gorev: 'Başarım koşulunu Merak değişkenine bağla',
        ipucu: { kim: 'duman', metin: 'Gizli işaretlenirse oyuncu adını görmez, yazı yalnız Gizli başarım olur; açılış bildirimi Bildirim ekranındaki metinlerle gelir. Açılan başarımlar bu tarayıcıda kalıcı saklanır.' },
        gosterim: { eylem: 'sec', metin: 'Merak' },
        hazirla: galeriHazirla('ach'),
        bitti: function () {
          try {
            var a = yeniBasarim();
            if (!a) return false;
            if (a.varId === 'merak') return true;
            return !!(a.varId && S.vars.some(function (v) { return v && v.tur === 'num' && v.id === a.varId; }));
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Şimdi oyunda görelim. Oyna panelini aç.',
        gorev: "Oyna'ya bas",
        hazirla: oyundaHazir,
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'oyunda-bildirim', bolum: 'Oyna', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:#game',
        metin: 'Oyun alanına dokunarak ilerlet. Merak koşulu tuttuğu için Başarım açıldı bildiriminin gelmesini bekle.',
        gorev: 'Oyunu ilerlet ve başarım bildirimini bekle',
        bekleme: 1500,
        hazirla: oyundaHazir,
        bitti: function () {
          try {
            var a = yeniBasarim();
            if (!a) return false;
            var ac = acilanlar();
            return !!(ac && ac.basarim && ac.basarim[a.id]);
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-kaydet-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            if (Y.hedefBul && Y.hedefBul('css:[data-a="oyOpenSub"][data-sub="save"]')) return 'css:[data-a="oyOpenSub"][data-sub="save"]';
          } catch (e) { }
          return 'a:oyQmenu';
        },
        metin: 'Hızlı menüdeki Kaydet düğmesine bas. Kayıt ekranında 9 yuvanın 2 sayfaya bölündüğünü ve boş yuvaları göreceksin.',
        gorev: 'Oyunda kayıt ekranını aç',
        ipucu: { kim: 'duman', metin: 'Dar ekranda hızlı menü üç nokta düğmesinin arkasındadır; önce onu aç.' },
        hazirla: oyundaHazir,
        bitti: function () {
          try { return !!document.querySelector('[data-tur="kayit-yuvasi"]'); } catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-yuvaya-kaydet', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-tur="kayit-yuvasi"][data-slot="2"]',
        metin: 'İkinci yuvaya dokun. Oyun şimdi bu tarayıcıda saklanır; tarih, sahne, özet ve süre yuvada görünür.',
        gorev: 'İkinci yuvaya gerçek kayıt yap',
        hazirla: oyundaHazir,
        bitti: function () {
          try { return !!gercekDepo()['2']; } catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-sayfalama', bolum: 'Oyna', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-tur="kayit-sayfa-sonraki"]',
        metin: 'Kayıt ekranında Sonraki düğmesine bas. Sayfa başına 6 yuva görünür; 9 yuvanın kalanı ikinci sayfada, yani Sayfa 2 / 2 üzerinde durur.',
        gorev: 'Kayıt ekranında ikinci sayfaya geç',
        hazirla: sayfalamaHazirla,
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY._kayitSayfa === 2 && document.querySelector('[data-tur="kayit-yuvasi"][data-slot="7"]')); } catch (e) { return false; }
        }
      },
      {
        id: 'silinen-sahnede-kaydet', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-tur="kayit-yuvasi"][data-slot="4"]',
        metin: 'Oyunu ders için eklediğim Silinecek sahneye getirdim. Dördüncü yuvaya bas; kayıt bu sahneyle saklanır.',
        gorev: 'Silinecek sahnede dördüncü yuvaya kaydet',
        hazirla: silKaydetHazirla,
        bitti: function () {
          try {
            var k = gercekDepo()['4'];
            return !!(k && k.sceneId === GECICI_SAHNE && (Number(k.ts) || 0) > basSilTs);
          } catch (e) { return false; }
        }
      },
      {
        id: 'silineni-yukle', bolum: 'Oyna', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-tur="kayit-yuvasi"][data-slot="4"]',
        metin: 'Geçici sahneyi sildim. Şimdi Yükle ekranında dördüncü yuvaya bas; kaydedilen sahne artık yok, oyun kayıttaki izden en yakın noktadan sürer ve bunu bildirir.',
        gorev: 'Silinen sahne kaydını yükle ve en yakın noktadan devamı gör',
        hazirla: silYukleHazirla,
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY.screen === 'play' && OY.st && OY.st.sid === ilkSahneId() && OY.st.sid !== GECICI_SAHNE); } catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-galeri-ac', bolum: 'Oyna', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="oyEkranAc"][data-ekran="galeri"]',
        metin: 'Geri düğmesiyle oyuna dön, duraklatma menüsünü aç ve Galeri düğmesine bas. Açılan görseller burada listelenir.',
        gorev: 'Oyunda galeri ekranını aç',
        hazirla: function () {
          oyundaHazir();
          try {
            var geri = document.querySelector('[data-a="oyCloseSub"]');
            if (geri) geri.click();
          } catch (e) { }
          try { setTimeout(function () { renderle(); }, 80); } catch (e) { }
        },
        ipucu: { kim: 'duman', metin: 'Duraklatma menüsü hızlı menüdeki üç nokta düğmesindedir; Esc de açar.' },
        bitti: function () {
          try { return !!document.querySelector('.b3-gal-grid'); } catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-incele', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var g = yeniCg();
          return g ? 'css:[data-a="b3GalAc"][data-id="' + g.id + '"]' : 'css:[data-a="b3GalAc"]';
        },
        metin: 'Yeni galeri görseline dokun. Tam ekran inceleme açılır; sonraki düğmesiyle ikinci varyanta geçebilirsin.',
        gorev: 'Galeri görselini tam ekran incele',
        ipucu: { kim: 'ayaz', metin: 'Sonraki ve önceki düğmeleri, ok tuşları ya da kaydırma varyantlar arasında gezdirir; incelemeyi kapat düğmesi ya da Geri ile galeriye dönersin.' },
        hazirla: oyundaHazir,
        bitti: function () {
          try { return !!document.querySelector('[data-tur="galeri-buyuk"]'); } catch (e) { return false; }
        }
      }
    ]
  };
})());
