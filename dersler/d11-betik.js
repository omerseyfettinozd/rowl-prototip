(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc, isTelefon = Y.isTelefon;
  var bas = { scriptIdler: [], scriptSayisi: 0, compSayisi: 0, cikisSayisi: 0, yeniId: null, markerGiris: 0 };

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
  var betikComp = function () {
    var s = sahne(), son = null;
    try {
      if (s && Array.isArray(s.comps)) s.comps.forEach(function (c) { if (c && c.t === 'betik') son = c; });
    } catch (e) { }
    return son;
  };
  var betikCompIndex = function () {
    var s = sahne();
    try {
      if (s && Array.isArray(s.comps)) {
        for (var i = s.comps.length - 1; i >= 0; i--) if (s.comps[i].t === 'betik') return i;
      }
    } catch (e) { }
    return -1;
  };
  var compHedef = function (parca) {
    var i = betikCompIndex();
    if (i < 0) return 'css:.comp .cb select.field';
    var kart = '[data-tur="denetci"] .comp-list>section.comp:nth-child(' + (i + 1) + ')';
    if (parca === 'dosya') return 'css:' + kart + ' .comp-stack>div:nth-child(1)>select.field';
    if (parca === 'olay') return 'css:' + kart + ' .comp-stack>div:nth-child(2)>select.field';
    if (parca === 'rozet') return 'css:' + kart + ' .betik-rozet';
    return 'css:' + kart;
  };
  var tumBetikSayisi = function () {
    var n = 0, cikis = 0;
    try {
      Object.keys(S.scenes || {}).forEach(function (sid) {
        var sc = S.scenes[sid];
        if (sc && Array.isArray(sc.comps)) sc.comps.forEach(function (c) { if (c && c.t === 'betik') { n++; if (c.event === 'cikis') cikis++; } });
      });
    } catch (e) { }
    return { toplam: n, cikis: cikis };
  };
  var yeniBetik = function () {
    try {
      if (typeof S === 'undefined' || !Array.isArray(S.scripts)) return null;
      if (bas.yeniId) {
        var once = S.scripts.filter(function (x) { return x.id === bas.yeniId; })[0];
        if (once) return once;
      }
      var yeni = S.scripts.filter(function (x) { return bas.scriptIdler.indexOf(x.id) < 0; })[0];
      if (yeni) bas.yeniId = yeni.id;
      return yeni || null;
    } catch (e) { return null; }
  };
  var dogrulaMesaji = function () {
    try {
      var el = document.querySelector('.betik-durum-mesaj');
      return el ? String(el.textContent || '') : '';
    } catch (e) { return ''; }
  };
  var linterBilgi = function () {
    try {
      if (window.ROWL && typeof ROWL.cagir === 'function') {
        var out = ROWL.cagir('linter', S);
        var liste = [];
        (out || []).forEach(function (arr) { if (Array.isArray(arr)) arr.forEach(function (x) { if (x && x.metin) liste.push(String(x.metin)); }); });
        return liste;
      }
    } catch (e) { }
    return [];
  };
  var markerSayisi = function () {
    var ad = 'Betik sahnede çalıştı', n = 0;
    try {
      if (typeof LOGS !== 'undefined' && Array.isArray(LOGS)) LOGS.forEach(function (l) { if (l && String(l.msg || '').indexOf(ad) >= 0) n++; });
    } catch (e) { }
    return n;
  };
  var betikPaneli = function () {
    goGuvenli('yaz');
    try { panelAc('betik'); } catch (e) { }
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
  var konsolPaneli = function () {
    goGuvenli('yaz');
    try { panelAc('konsol'); } catch (e) { }
    renderle();
  };
  var sorunlarPaneli = function () {
    goGuvenli('yaz');
    try { panelAc('sorunlar'); } catch (e) { }
    renderle();
  };

  return {
    id: 'd11-betik',
    seviye: 4,
    sira: 18,
    baslik: 'Betik',
    ozet: 'Lua betiği yaz, çalıştır, hataları ön taramada yakala ve sahne olayına bağla.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['HK-07', 'HK-08', 'HK-11', 'HK-10', 'ED-27', 'GT-05'],
    yardim: { betik: 'betik-tanit', denetci: 'olaylar-bilgi', konsol: 'konsol-filtre', sorunlar: 'sorunlar-bilgi' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!S.vars || !S.vars.some(function (v) { return v && v.name === 'Puan'; })) eksik.push('Puan değişkeni');
        if (!Array.isArray(S.scripts) || !S.scripts.length) eksik.push('betik dosyası');
        if (!S.scenes || !Object.keys(S.scenes).length) eksik.push('sahne');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (!Array.isArray(S.vars)) S.vars = [];
        if (!S.vars.some(function (v) { return v && v.name === 'Puan'; })) {
          S.vars.push({ id: 'puan', name: 'Puan', tur: 'num', kapsam: 'oyun', v: 1 });
          notlar.push('Kodun deneyeceği Puan değişkenini ekledim.');
        }
        if (!Array.isArray(S.scripts)) S.scripts = [];
        if (!S.scripts.length) {
          S.scripts.push({ id: 'ders-acilis', name: 'acilis.lua', code: '-- Açılış betiği\nfunction sahne_basla(ad)\n  print(ad)\nend\n', mode: 'lua', bloks: [] });
          notlar.push('Örnek bir açılış betiği ekledim.');
        }
        bas.scriptIdler = S.scripts.map(function (x) { return x.id; });
        bas.scriptSayisi = S.scripts.length;
        var tc = tumBetikSayisi();
        bas.compSayisi = tc.toplam;
        bas.cikisSayisi = tc.cikis;
        bas.yeniId = null;
        bas.markerGiris = markerSayisi();
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Betik işini yardımsız sürdür: yeni dosya, bildirim ve çıkış olayı.',
      gorevler: [
        {
          metin: 'Yeni bir betik dosyası aç',
          bitti: function () {
            try { return Array.isArray(S.scripts) && S.scripts.length > bas.scriptSayisi + 1; } catch (e) { return false; }
          }
        },
        {
          metin: 'Yeni betiğe bildirim yazıp Çalıştır düğmesini kullan',
          bitti: function () {
            try {
              var durum = (typeof RowlBetik !== 'undefined' && RowlBetik && RowlBetik.durum) || (window.RowlBetik && window.RowlBetik.durum) || null;
              if (!durum || !Array.isArray(S.scripts)) return false;
              var yenId = yeniBetik() && yeniBetik().id;
              return S.scripts.some(function (x) {
                if (!x || x.id === yenId) return false;
                if (String(x.code || '').indexOf('notify') < 0) return false;
                var d = durum[x.id];
                return !!(d && d.durum === 'calisti');
              });
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Bir sahneye betik bileşeni ekleyip olayını Çıkış yap',
          bitti: function () { return tumBetikSayisi().cikis > bas.cikisSayisi; }
        }
      ],
      ipuclari: [
        'Betik panelindeki artı düğmesi yeni dosyayı açar ve düzenleyici ona geçer.',
        'Kod alanına rowl.notify("Merhaba") yaz, Çalıştır düğmesine bas; hap Çalıştı olmalı.',
        'Denetçi panelinde bileşen ekle, Betik kartında olayı Çıkış seç.'
      ]
    },
    karsilama: {
      baslik: 'Betik',
      metin: 'Kendi hikâyene küçük bir Lua betiği yazacak, çalıştıracak, hatayı yakalayacak ve sahne olayına bağlayacaksın. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Betiği yazdın, çalıştırdın, hatayı düzelttin ve sahnede olayla çalıştırdın.',
      ipucu: 'Bir sonraki adım: aynı betiği bloklarla kurmak.'
    },
    ogrenilenler: [
      'Lua düzenleyicisinde yeni dosya açma, yazma ve Çalıştır düğmesi',
      'rowl API: var_get, var_set, notify, print',
      'Ön tarama: bilinmeyen işlev ve Sorunlar uyarısı',
      'Betik bileşeni: dosya, olay ve işlev adı',
      'Konsol seviye ve kaynak filtresi, JSON indirme ve durum rozeti'
    ],
    adimlar: [
      {
        id: 'betik-tanit', bolum: 'Betik paneli', kim: 'ayaz', poz: 'anlat', hedef: 'betik-calistir', tur: 'bilgi',
        metin: 'Betik paneli Lua dosyalarını tutar. Durum hapı Hazır, Çalıştı ya da Hata satır durumunu söyler; Çalıştır düğmesi kodu buradaki değişkenlerle dener.',
        hazirla: betikPaneli
      },
      {
        id: 'yeni-betik', bolum: 'Betik paneli', kim: 'duman', poz: 'goster', hedef: 'a:p2ScriptNew', tur: 'eylem',
        metin: 'Yeni betik düğmesine basıp boş bir Lua dosyası açalım. Düzenleyici kendiliğinden yeni dosyaya geçer.',
        gorev: 'Yeni bir betik oluştur',
        hazirla: betikPaneli,
        bitti: function () { return !!yeniBetik(); }
      },
      {
        id: 'betik-yaz', bolum: 'Kod yazma', kim: 'ayaz', poz: 'goster', hedef: 'css:#p2-lua-ta', tur: 'eylem',
        metin: 'Dosyaya iki satır yazalım: önce bildirim, sonra Puan değişkenini okutan satır. Kod yazdıkça kaydedilir.',
        gorev: 'Bildirim ve Puan okuma satırlarını yaz',
        gosterim: { eylem: 'yaz', metin: 'rowl.notify("Betik sahnede çalıştı")' },
        ipucu: { kim: 'duman', metin: 'İkinci satır print(rowl.var_get("Puan")) olsun.' },
        hazirla: betikPaneli,
        bitti: function () {
          try {
            var ta = document.getElementById('p2-lua-ta');
            var deger = ta ? String(ta.value || '') : '';
            return deger.indexOf('var_get') >= 0 && deger.indexOf('Puan') >= 0 && deger.indexOf('notify') >= 0;
          } catch (e) { return false; }
        }
      },
      {
        id: 'betik-calistir', bolum: 'Kod yazma', kim: 'ayaz', poz: 'goster', hedef: 'betik-calistir', tur: 'eylem',
        metin: 'Çalıştır düğmesi betiği dener. Çıktı alanında Puan değerini, üstte Çalıştı hapını göreceksin.',
        gorev: "Çalıştır düğmesine bas",
        hazirla: betikPaneli,
        bitti: function () {
          try {
            var pill = document.querySelector('[data-tur="betik-durum"]');
            return !!(pill && String(pill.textContent || '').indexOf('Çalıştı') >= 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'betik-hatali', bolum: 'Kod yazma', kim: 'duman', poz: 'goster', hedef: 'css:#p2-lua-ta', tur: 'eylem',
        metin: 'Şimdi bilerek hatalı bir satır ekleyelim. Koda rowl.uc() yaz; olmayan bir işlevi çağıracağız.',
        gorev: 'Koda rowl.uc() satırını ekle',
        gosterim: { eylem: 'yaz', metin: 'rowl.uc()' },
        ipucu: { kim: 'duman', metin: 'Yazarken ön tarama uyarısı belirir; korkma, dersin parçası.' },
        hazirla: betikPaneli,
        bitti: function () {
          if (dogrulaMesaji().indexOf('Bilinmeyen') >= 0) return true;
          return linterBilgi().some(function (m) { return m.indexOf('rowl.uc') >= 0; });
        }
      },
      {
        id: 'sorunlar-bilgi', bolum: 'Kod yazma', kim: 'ayaz', poz: 'anlat', hedef: 'sorunlar', tur: 'bilgi',
        metin: 'Kod kaydedilirken ön tarama çalışır: bilinmeyen işlevler ve sözdizimi hataları burada ve Sorunlar panelinde satır numarasıyla görünür.',
        hazirla: sorunlarPaneli
      },
      {
        id: 'betik-duzelt', bolum: 'Kod yazma', kim: 'duman', poz: 'goster', hedef: 'css:#p2-lua-ta', tur: 'eylem',
        metin: 'Hatalı satırı düzeltelim. rowl.uc() satırını sil ya da başına iki tire koyup yorum yap; uyarı kaybolmalı.',
        gorev: 'Hatalı satırı sil ya da yorum yap',
        gosterim: { eylem: 'yaz', metin: '-- rowl.uc()' },
        hazirla: betikPaneli,
        bitti: function () {
          return !linterBilgi().some(function (m) { return m.indexOf('rowl.uc') >= 0; });
        }
      },
      {
        id: 'betik-dosya-sec', bolum: 'Kod yazma', kim: 'ayaz', poz: 'goster', hedef: 'a:p2ScriptMenu', tur: 'eylem',
        metin: 'Dosya menüsü bütün betikleri listeler. Menüyü açıp baslangic.lua dosyasını seçelim.',
        gorev: 'baslangic.lua dosyasını aç',
        gosterim: { eylem: 'sec', metin: 'baslangic.lua' },
        hazirla: betikPaneli,
        bitti: function () {
          try {
            var ta = document.getElementById('p2-lua-ta');
            return !!(ta && String(ta.value || '').indexOf('sahne_basla') >= 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'olaylar-bilgi', bolum: 'Olaylar', kim: 'ayaz', poz: 'anlat', hedef: 'denetci', tur: 'bilgi',
        metin: 'Betik kendi başına çalışmaz; sahnede bileşen olarak durur. Olaylar: Giriş, Çıkış, Tıklama, Satır ve Seçim. Dosya ve olay bileşende seçilir.',
        hazirla: yazSahne
      },
      {
        id: 'betik-bileseni-ekle', bolum: 'Olaylar', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="compAdd"][data-sc="scene"]', tur: 'eylem',
        metin: 'İlk sahnene bir Betik bileşeni ekleyelim. Bileşen ekle düğmesine basıp listeden Betik öğesine tıkla.',
        gorev: 'Sahneye betik bileşeni ekle',
        ipucu: { kim: 'duman', metin: 'Açılan listede Betik, Lua dosyası ve olay seçimini tek kartta toplar.' },
        hazirla: yazSahne,
        bitti: function () { return !!betikComp() && tumBetikSayisi().toplam > bas.compSayisi; }
      },
      {
        id: 'betik-dosya-bagla', bolum: 'Olaylar', kim: 'ayaz', poz: 'goster', hedef: function () { return compHedef('dosya'); }, tur: 'eylem',
        metin: 'Bileşenin ilk alanında az önce yazdığın betiği seç. Böylece olay anında senin kodun çağrılır.',
        gorev: 'Bileşene az önce yazdığın betiği bağla',
        gosterim: function () { var y = yeniBetik(); return { eylem: 'sec', metin: y ? y.name : '' }; },
        hazirla: yazSahne,
        bitti: function () {
          var c = betikComp(), y = yeniBetik();
          return !!(c && y && c.script === y.id);
        }
      },
      {
        id: 'betik-olay-sec', bolum: 'Olaylar', kim: 'duman', poz: 'goster', hedef: function () { return compHedef('olay'); }, tur: 'eylem',
        metin: 'İkinci alandan Satır olayını seçelim. Satır ekrana gelince betiğin bildirim satırı çalışır.',
        gorev: 'Betik olayını Satır yap',
        gosterim: { eylem: 'sec', metin: 'Satır' },
        hazirla: yazSahne,
        bitti: function () { var c = betikComp(); return !!(c && c.event === 'satir'); }
      },
      {
        id: 'fn-bicim-bilgi', bolum: 'Olaylar', kim: 'ayaz', poz: 'anlat', hedef: function () { return compHedef('rozet'); }, tur: 'bilgi',
        metin: 'İşlev adı boşsa dosyanın üst düzeyi çalışır; doluysa o işlev çağrılır. Karttaki rozet durumu, Biçim seçimi Lua ve Blok biçimini gösterir.',
        hazirla: yazSahne
      },
      {
        id: 'konsol-filtre', bolum: 'Konsol ve oyun', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="p2LogFilter"][data-f="warn"]', tur: 'eylem',
        metin: 'Konsol paneli editörün günlüğüdür. Uyarı filtresine basıp yalnız uyarıları görelim; hata ve bilgi filtreleri de aynı yerdedir.',
        gorev: 'Konsolda Uyarı filtresini aç',
        ipucu: { kim: 'duman', metin: 'Betiğin bildirimleri de buraya bilgi olarak düşer.' },
        hazirla: konsolPaneli,
        bitti: function () {
          try {
            var b = document.querySelector('[data-a="p2LogFilter"][data-f="warn"]');
            return !!(b && b.classList.contains('on'));
          } catch (e) { return false; }
        }
      },
      {
        id: 'konsol-kaynak', bolum: 'Konsol ve oyun', kim: 'ayaz', poz: 'goster', hedef: 'konsol-kaynak-betik', tur: 'eylem',
        metin: 'Günlüğün ikinci satırında kaynak süzgeci var: Oyun, Betik, Editör ve Ses. Betik düğmesine bas; liste yalnız betik kaynaklı kayıtları göstersin.',
        gorev: 'Kaynak süzgecini Betik yap',
        hazirla: konsolPaneli,
        bitti: function () {
          try {
            var b = document.querySelector('[data-tur="konsol-kaynak-betik"]');
            return !!(b && b.classList.contains('on'));
          } catch (e) { return false; }
        }
      },
      {
        id: 'konsol-json', bolum: 'Konsol ve oyun', kim: 'duman', poz: 'goster', hedef: 'konsol-json-indir', tur: 'eylem',
        metin: 'Görünen kayıtları JSON olarak indir düğmesiyle dosyaya al. Dosyada zaman, seviye, kaynak ve ileti alanları olur.',
        gorev: 'Görünen kayıtları JSON indir',
        hazirla: konsolPaneli,
        bitti: function () {
          try {
            var ts = document.querySelectorAll('.toast');
            for (var i = 0; i < ts.length; i++) if (ts[i].textContent.indexOf('JSON olarak indirildi') >= 0) return true;
            return false;
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Konsol ve oyun', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Sıra oyunda. Oyna panelini aç; ilk satır ekrana gelince betiğin bildirimi Konsol günlüğüne düşecek.',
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
        id: 'oyunda-betik', bolum: 'Konsol ve oyun', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="oyNext"]', tur: 'eylem',
        metin: 'Oyunda bir satır ilerlet. Satır olayına bağlı betiğin bildirimi çalışacak; Konsol panelinde yazısını göreceksin.',
        gorev: 'Oyunda en az bir satır ilerlet',
        ipucu: { kim: 'duman', metin: 'İlerleme düğmesi ilk tıklamada yazıyı tamamlar, ikincisinde satırı değiştirir.' },
        bekleme: 1500,
        hazirla: function () { bas.markerGiris = markerSayisi(); },
        bitti: function () { return markerSayisi() > bas.markerGiris; }
      }
    ]
  };
})());
