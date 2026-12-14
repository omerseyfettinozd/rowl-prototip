(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var bas = { yuz: '', parcalar: {}, kiyafetler: {}, harman: null, accSayi: 0 };
  var alcFxBaslangic = null;
  var alcFxOnceBaska = false;
  var KATMANLAR = ['govde', 'yuz', 'kiyafet', 'aksesuar'];

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) {
    try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; }
  };
  var karakter = function () {
    try {
      var cs = (Y.karakterler && Y.karakterler()) || [];
      if (cs.length) return cs[0];
      var tek = Y.ilkKarakter && Y.ilkKarakter();
      return tek || null;
    } catch (e) { return null; }
  };
  var ilkExpr = function (c) {
    try { return (c && c.exprs && c.exprs[0]) || null; } catch (e) { return null; }
  };
  var sahnelerList = function () {
    try { return (Y.sahneler && Y.sahneler()) || []; } catch (e) { return []; }
  };
  var ilkSahne = function () {
    try { return (Y.ilkSahne && Y.ilkSahne()) || (sahnelerList()[0] || null); } catch (e) { return null; }
  };
  var konusmaSatiri = function () {
    try {
      var c = karakter();
      var list = sahnelerList(), satir = null;
      list.forEach(function (s) {
        if (satir || !s || !Array.isArray(s.blocks)) return;
        satir = s.blocks.find(function (b) { return b.t === 'line' && c && b.who === c.id; }) || null;
      });
      if (satir) return satir;
      for (var i = 0; i < list.length; i++) {
        var s2 = list[i];
        if (s2 && Array.isArray(s2.blocks)) {
          var f = s2.blocks.find(function (b) { return b.t === 'line'; });
          if (f) return f;
        }
      }
    } catch (e) { }
    return null;
  };
  var satirBul = function () {
    try {
      var b = konusmaSatiri();
      if (b) return b;
      var list = sahnelerList();
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (s && Array.isArray(s.blocks)) {
          var f = s.blocks.find(function (x) { return x.t === 'line' || x.t === 'narr'; });
          if (f) return f;
        }
      }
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
  var secici = function (el, kok) {
    if (!el || !el.tagName) return null;
    var yol = [], n = el, kokBulundu = false;
    while (n && n.nodeType === 1) {
      if (kok && n.matches && n.matches(kok)) { kokBulundu = true; break; }
      var p = n.parentElement;
      if (!p) break;
      var idx = Array.prototype.indexOf.call(p.children, n) + 1;
      yol.unshift(n.tagName.toLowerCase() + ':nth-child(' + idx + ')');
      n = p;
    }
    return 'css:' + (kokBulundu ? kok + ' > ' : '') + yol.join(' > ');
  };
  var etiketKontrol = function (kokSecici, metinBaslangic) {
    try {
      var kok = kokSecici ? document.querySelector(kokSecici) : document;
      if (!kok) return null;
      var ls = kok.querySelectorAll('label');
      for (var i = 0; i < ls.length; i++) {
        var t = String(ls[i].textContent || '').replace(/\s+/g, ' ').trim();
        if (t.indexOf(metinBaslangic) === 0) {
          var inp = ls[i].querySelector('input,select,textarea');
          if (inp) return inp;
        }
      }
    } catch (e) { }
    return null;
  };
  var karakteriAc = function (sekme) {
    try {
      var c = karakter();
      if (typeof U !== 'undefined' && c) {
        U.char = c.id;
        U.ctab = sekme || 'ifadeler';
        var e = ilkExpr(c);
        if (e) U.expr = e.id;
        U.clip = null;
      }
    } catch (e) { }
    wsHazir('karakter');
    renderle();
  };
  var satiriSec = function () {
    try {
      var b = satirBul();
      if (b && typeof U !== 'undefined') {
        var s = ilkSahne();
        for (var i = 0; i < sahnelerList().length; i++) {
          var sc = sahnelerList()[i];
          if (sc && Array.isArray(sc.blocks) && sc.blocks.some(function (x) { return x === b; })) { s = sc; break; }
        }
        if (s) U.scene = s.id;
        U.sel = { k: 'block', id: b.id };
      }
    } catch (e) { }
    goGuvenli('yaz');
    renderle();
    wsHazir('denetci');
  };
  var fxBul = function (tip) {
    try {
      var b = satirBul();
      if (!b || !Array.isArray(b.effects)) return null;
      for (var i = 0; i < b.effects.length; i++) if (b.effects[i].t === tip) return b.effects[i];
    } catch (e) { }
    return null;
  };
  var acilanlar = function () {
    try { return JSON.parse(localStorage.getItem('rowl-acilan:' + ((S.project && S.project.name) || '')) || '{}'); } catch (e) { return {}; }
  };

  return {
    id: 'd18-karakter-usta',
    seviye: 3,
    sira: 14,
    baslik: 'Katmanlı karakter ve hareket',
    ozet: 'İfadeyi katmanlarla kur, yüz karışımını ve satır hareketini oyunda gör.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['OY-45', 'OY-46', 'ED-37', 'ED-07'],
    yardim: { karakter: 'yuz-katmani-degistir', denetci: 'ifade-efekti-ekle' },
    gerekli: function () {
      var eksik = [];
      try {
        var c = karakter();
        if (!c) eksik.push('bir karakter');
        else if (!c.exprs || !c.exprs.length) eksik.push('karakterin bir ifadesi');
        if (!satirBul()) eksik.push('yazacak bir konuşma ya da anlatım satırı');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        var c = karakter();
        if (!c) return '';
        if (!Array.isArray(c.exprs)) c.exprs = [];
        if (!c.exprs.length) {
          c.exprs.push({ id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' });
          notlar.push('Karakterinin ifadesi yoktu, örnek bir ifade ekledim.');
        }
        if (c.exprs.length === 1) {
          c.exprs.push({ id: 'gulen', name: 'Gülen', art: 'gulen', group: c.exprs[0].group || 'Temel' });
          notlar.push('Karşılaştırman için ikinci bir örnek ifade ekledim.');
        }
        if (!c.katmanParcalari || typeof c.katmanParcalari !== 'object') c.katmanParcalari = {};
        KATMANLAR.forEach(function (k) { if (!Array.isArray(c.katmanParcalari[k])) c.katmanParcalari[k] = []; });
        var ilkArt = null;
        c.exprs.forEach(function (e) { if (!ilkArt && (e.art || e.url)) ilkArt = e.art || e.url; });
        var parcaEklendi = false;
        if (!c.katmanParcalari.govde.length && ilkArt) {
          c.katmanParcalari.govde.push({ id: 'ders-govde', ad: 'Gövde', art: ilkArt });
          parcaEklendi = true;
        }
        if (!c.katmanParcalari.yuz.length) {
          c.exprs.forEach(function (e) {
            if (e.art || e.url) {
              c.katmanParcalari.yuz.push({ id: 'ders-yuz-' + e.id, ad: e.name + ' yüzü', art: e.art });
              parcaEklendi = true;
            }
          });
        }
        if (!c.katmanParcalari.kiyafet.length && ilkArt) {
          c.katmanParcalari.kiyafet.push({ id: 'ders-kiyafet', ad: 'Kıyafet', art: ilkArt });
          parcaEklendi = true;
        }
        var govdeId = c.katmanParcalari.govde[0] ? c.katmanParcalari.govde[0].id : '';
        var kiyafetId = c.katmanParcalari.kiyafet[0] ? c.katmanParcalari.kiyafet[0].id : '';
        c.exprs.forEach(function (e) {
          if (!e.katmanlar || typeof e.katmanlar !== 'object') e.katmanlar = { govde: '', yuz: '', kiyafet: '', aksesuar: '' };
          KATMANLAR.forEach(function (k) { if (typeof e.katmanlar[k] !== 'string') e.katmanlar[k] = ''; });
          if (!e.katmanlar.govde && govdeId) e.katmanlar.govde = govdeId;
          if (!e.katmanlar.kiyafet && kiyafetId) e.katmanlar.kiyafet = kiyafetId;
          if (!e.katmanlar.yuz) {
            var bul = c.katmanParcalari.yuz.find(function (p) { return p.id === 'ders-yuz-' + e.id; }) || c.katmanParcalari.yuz[0];
            if (bul) { e.katmanlar.yuz = bul.id; parcaEklendi = true; }
          }
        });
        if (parcaEklendi) notlar.push('Karakterine hazır katman parçaları ekledim; istersen sonradan değiştirirsin.');
        var satir0 = satirBul();
        if (satir0 && satir0.t === 'line' && !c.exprs.some(function (x) { return x.id === satir0.face; })) satir0.face = c.exprs[0].id;
        var e0 = ilkExpr(c);
        bas.yuz = e0 && e0.katmanlar ? String(e0.katmanlar.yuz || '') : '';
        bas.parcalar = {};
        bas.kiyafetler = {};
        KATMANLAR.forEach(function (k) {
          bas.parcalar[k] = c.katmanParcalari[k].length;
          bas.kiyafetler[k] = c.exprs.map(function (e) { return (e.katmanlar && e.katmanlar[k]) || ''; }).join('|');
        });
        bas.accSayi = c.katmanParcalari.aksesuar.length;
        bas.harman = (c.harman === undefined || c.harman === null) ? null : Number(c.harman);
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Karakterini yardımsız ilerlet: kıyafeti değiştir, bir aksesuar ekle ve harekete titreme ver.',
      gorevler: [
        {
          metin: 'Bir ifadenin kıyafet katmanını değiştir',
          bitti: function () {
            try {
              var c = karakter();
              if (!c || !c.katmanParcalari) return false;
              var simdi = (c.exprs || []).map(function (e) { return (e.katmanlar && e.katmanlar.kiyafet) || ''; }).join('|');
              return simdi !== bas.kiyafetler.kiyafet;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Karakterine bir aksesuar parçası ekle',
          bitti: function () {
            try {
              var c = karakter();
              return !!(c && c.katmanParcalari && Array.isArray(c.katmanParcalari.aksesuar) && c.katmanParcalari.aksesuar.length > bas.accSayi);
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Karakter hareketi efektinin türünü Titreme yap',
          bitti: function () {
            try {
              var fx = fxBul('karakter-hareketi');
              var cur = fx ? String(fx.tur || '') : '';
              if (alcFxBaslangic === null) alcFxBaslangic = cur;
              if (cur !== 'titreme') alcFxOnceBaska = true;
              return cur === 'titreme' && (alcFxBaslangic !== 'titreme' || alcFxOnceBaska);
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Karakterler panelinde bir ifadeyi seç, Kıyafet listesinde başka parçayı seç.',
        'Aksesuar satırındaki artı düğmesi resim seçer; seçtiğin parça ifadede görünür.',
        'Yaz kipinde satırın denetçisinde Karakter hareketi efektinin Hareket listesini aç.'
      ]
    },
    karsilama: {
      baslik: 'Katmanlı karakter ve hareket',
      metin: 'Karakterinin yüzünü gövdesinden ayrı değiştirecek, ifade karışımı ve küçük hareketler ekleyecek, hepsini oyunda göreceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Yüz, kıyafet ve aksesuarı ayrı ayrı seçtin; satırda karışım ile hareket verdin ve oyunda gördün.',
      ipucu: 'Bir sonraki adım: bu parçaları kliplerle birlikte oynatmak.'
    },
    ogrenilenler: [
      'Gövde, yüz, kıyafet ve aksesuar katmanları',
      'İfade ön ayarı ve parça ekleme kaldırma',
      'İfade harmanı süresi ve zamanı',
      'Karakter hareketi türleri ve süreleri',
      'Oyunda harman ve hareketi izleme'
    ],
    adimlar: [
      {
        id: 'katman-tanit', bolum: 'Katmanlar', kim: 'ayaz', poz: 'anlat', hedef: 'ifade-katmanlar', tur: 'bilgi',
        metin: 'İfade bir ön ayardır: gövde, yüz, kıyafet ve aksesuar seçimleri oyunda üst üste çizilir. Hepsini boş bırakırsan tek resim kullanılır.',
        hazirla: function () { karakteriAc('ifadeler'); }
      },
      {
        id: 'yuz-katmani-degistir', bolum: 'Katmanlar', kim: 'duman', poz: 'goster', hedef: 'katman-yuz', tur: 'eylem',
        metin: 'Yüz katmanında başka bir yüz seç. Gövde ve kıyafet aynı kalırken yalnız yüzün değiştiğini gör.',
        gorev: 'Seçili ifadenin yüz katmanını değiştir',
        gosterim: function () {
          var c = karakter(), p = null;
          try {
            if (c && c.katmanParcalari) {
              var liste = c.katmanParcalari.yuz || [];
              for (var i = 0; i < liste.length; i++) if (liste[i].id !== bas.yuz) { p = liste[i]; break; }
            }
          } catch (e) { }
          return { eylem: 'sec', metin: p ? p.ad : '' };
        },
        hazirla: function () { karakteriAc('ifadeler'); },
        bitti: function () {
          try {
            var c = karakter(), e = ilkExpr(c);
            if (!c || !e || !e.katmanlar) return false;
            var simdi = String(e.katmanlar.yuz || '');
            return !!simdi && simdi !== bas.yuz;
          } catch (e) { return false; }
        }
      },
      {
        id: 'parca-ekle', bolum: 'Katmanlar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="katParcaEkle"][data-kat="aksesuar"]',
        metin: 'Aksesuar satırındaki artı düğmesi resimden parça ekler. Bir resim seç; parça bu ifadede seçili gelir.',
        gorev: 'Aksesuar katmanına bir parça ekle',
        hazirla: function () { karakteriAc('ifadeler'); },
        bitti: function () {
          try {
            var c = karakter();
            return !!(c && c.katmanParcalari && c.katmanParcalari.aksesuar.length > bas.accSayi);
          } catch (e) { return false; }
        }
      },
      {
        id: 'parca-kaldir', bolum: 'Katmanlar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-a="katParcaSil"][data-kat="aksesuar"]',
        metin: 'Beğenmediğin parçayı aynı satırdaki kaldır düğmesiyle sil. Seçimlerin boşaldığını izle.',
        gorev: 'Eklediğin aksesuar parçasını kaldır',
        hazirla: function () { karakteriAc('ifadeler'); },
        bitti: function () {
          try {
            var c = karakter();
            if (!c || !c.katmanParcalari) return false;
            return c.katmanParcalari.aksesuar.length <= bas.accSayi && c.katmanParcalari.aksesuar.length < bas.accSayi + 1 && (bas.accSayi === c.katmanParcalari.aksesuar.length);
          } catch (e) { return false; }
        }
      },
      {
        id: 'harman-suresi', bolum: 'Harman ve hareket', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var inp = document.querySelector('[data-dk-panel="karakter"] [data-tur="ifade-harman-sure"]');
          return secici(inp, '[data-dk-panel="karakter"]');
        },
        metin: 'Sağdaki İfade harmanı bölümünde süreyi 1 saniye yap. İfade değişirken eski yüz yeniye bu sürede karışır.',
        gorev: 'Karakterin harman süresini 1 saniye yap',
        gosterim: { eylem: 'yaz', metin: '1' },
        hazirla: function () { karakteriAc('ifadeler'); },
        bitti: function () {
          try {
            var c = karakter();
            return !!(c && Number(c.harman) >= 0.9);
          } catch (e) { return false; }
        }
      },
      {
        id: 'ifade-efekti-ekle', bolum: 'Harman ve hareket', kim: 'duman', poz: 'goster', hedef: 'a:fxAdd', tur: 'eylem',
        metin: 'Şimdi Yaz kipinde bir konuşma satırının denetçisini açtım. Satır içi efekt menüsünden İfade değiştir öğesini seç.',
        gorev: 'Satıra İfade değiştir efekti ekle',
        hazirla: satiriSec,
        bitti: function () { return !!fxBul('ifade'); }
      },
      {
        id: 'ifade-efekti-ayar', bolum: 'Harman ve hareket', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var inp = document.querySelector('[data-dk-panel="denetci"] [data-tur="ifade-harman-sure"]');
          return secici(inp, '[data-dk-panel="denetci"]');
        },
        metin: 'Efektte başka bir ifade seç, zamanı Metin ortasında bırak ve harmanı 1 saniye yap. Yüz, cümle yazılırken karışacak.',
        gorev: 'İfade efektinde yüze ve harman süresine karar ver',
        gosterim: { eylem: 'yaz', metin: '1' },
        hazirla: satiriSec,
        bitti: function () {
          try {
            var fx = fxBul('ifade'), c = karakter();
            if (!fx || !c) return false;
            var ilk = ilkExpr(c);
            return Number(fx.harman) >= 0.9 && fx.face && fx.face !== (ilk ? ilk.id : '');
          } catch (e) { return false; }
        }
      },
      {
        id: 'hareket-efekti-ekle', bolum: 'Harman ve hareket', kim: 'duman', poz: 'goster', hedef: 'a:fxAdd', tur: 'eylem',
        metin: 'Aynı satıra bir de Karakter hareketi efekti ekleyelim. Menüden Karakter hareketi öğesini seç.',
        gorev: 'Satıra Karakter hareketi efekti ekle',
        hazirla: satiriSec,
        bitti: function () { return !!fxBul('karakter-hareketi'); }
      },
      {
        id: 'hareket-efekti-ayar', bolum: 'Harman ve hareket', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var inp = document.querySelector('[data-dk-panel="denetci"] [data-tur="karakter-hareketi-sure"]');
          return secici(inp, '[data-dk-panel="denetci"]');
        },
        metin: 'Hareket türü olarak Zıplama seç ve süreyi 1,2 saniye yap. Diğer türler: kayarak giriş ve çıkış, titreme, yaklaşma.',
        gorev: 'Hareketi Zıplama yap ve süresini ayarla',
        gosterim: { eylem: 'yaz', metin: '1.2' },
        hazirla: satiriSec,
        ipucu: { kim: 'duman', metin: 'Yön yalnız kayma giriş ve çıkışta kullanılır: soldan, sağdan, yukarıdan ya da aşağıdan.' },
        bitti: function () {
          try {
            var fx = fxBul('karakter-hareketi');
            return !!(fx && fx.tur === 'ziplama' && Number(fx.dur) >= 1.1);
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Şimdi oyunda görelim. Oyna panelini aç.',
        gorev: "Oyna'ya bas",
        hazirla: function () { goGuvenli('yaz'); renderle(); },
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'oyunda-izle', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'css:#game', tur: 'eylem',
        metin: 'Oyun alanına dokunarak satırı ilerlet. Yüzün karıştığını ve karakterin zıpladığını göreceksin.',
        gorev: 'Oyunda satırı ilerlet ve hareketi gör',
        bekleme: 1500,
        hazirla: function () { try { panelAc('oyna'); } catch (e) { } renderle(); },
        bitti: function () {
          try {
            var c = karakter();
            if (typeof OY === 'undefined' || !OY || !OY._a4 || !c) return false;
            var har = !!(OY._a4.hareket && OY._a4.hareket[c.id]);
            var yuz = !!(OY._a4.yuz && OY._a4.yuz[c.id]);
            return har && yuz;
          } catch (e) { return false; }
        }
      },
      {
        id: 'kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Katmanları ön ayar olarak kurdun, harman süresini verdin ve hareketi oyunda izledin. Parçaları değiştirmek sahneyi yeniden kurmaz.',
        ipucu: { kim: 'duman', metin: 'Ne zaman seçenekleri satır başında, metin ortasında ve satır sonunda geçiyor.' }
      }
    ]
  };
})());
