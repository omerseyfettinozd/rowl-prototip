(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var MARKER = 'Blok betik sahnede çalıştı';
  var bas = { scriptIdler: [], scriptSayisi: 0, blokModeSayisi: 0, blokToplam: 0, compSayisi: 0, yeniId: null, markerGiris: 0, modlar: {} };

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
    return 'css:' + kart;
  };
  var tumCompSayisi = function () {
    var n = 0;
    try {
      Object.keys(S.scenes || {}).forEach(function (sid) {
        var sc = S.scenes[sid];
        if (sc && Array.isArray(sc.comps)) sc.comps.forEach(function (c) { if (c && c.t === 'betik') n++; });
      });
    } catch (e) { }
    return n;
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
  var blokSayisi = function () {
    var toplam = 0, blokMode = 0;
    var say = function (liste) {
      (liste || []).forEach(function (b) {
        if (!b) return;
        toplam++;
        if (Array.isArray(b.ic)) say(b.ic);
        if (Array.isArray(b.dis)) say(b.dis);
        if (Array.isArray(b.govde)) say(b.govde);
      });
    };
    try {
      (S.scripts || []).forEach(function (sc) {
        if (sc && sc.mode === 'blok') blokMode++;
        if (sc && Array.isArray(sc.bloks)) say(sc.bloks);
      });
    } catch (e) { }
    return { toplam: toplam, blokMode: blokMode };
  };
  var bloklardaAra = function (liste, tur) {
    var bulundu = [];
    (function tara(lst) {
      (lst || []).forEach(function (b) {
        if (!b) return;
        if (b.t === tur) bulundu.push(b);
        if (Array.isArray(b.ic)) tara(b.ic);
        if (Array.isArray(b.dis)) tara(b.dis);
        if (Array.isArray(b.govde)) tara(b.govde);
      });
    })(liste);
    return bulundu;
  };
  var egerBlogu = function () {
    var y = yeniBetik();
    if (!y || !Array.isArray(y.bloks)) return null;
    var list = bloklardaAra(y.bloks, 'eger');
    return list.length ? list[0] : null;
  };
  var markerSayisi = function () {
    var n = 0;
    try {
      if (typeof LOGS !== 'undefined' && Array.isArray(LOGS)) LOGS.forEach(function (l) { if (l && String(l.msg || '').indexOf(MARKER) >= 0) n++; });
    } catch (e) { }
    return n;
  };
  var modDurumu = function () {
    var out = {};
    try { (S.mods || []).forEach(function (m) { if (m && m.id) out[m.id] = !!m.etkin; }); } catch (e) { }
    return out;
  };
  var betikPaneli = function () {
    goGuvenli('yaz');
    try { panelAc('betik'); } catch (e) { }
    renderle();
  };
  var sekmeAc = function (ad) {
    betikPaneli();
    try {
      var b = document.querySelector('[data-a="betikSekme"][data-s="' + ad + '"]');
      if (b) b.click();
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

  return {
    id: 'd23-blok-betik',
    seviye: 4,
    sira: 23,
    baslik: 'Blok betik',
    ozet: 'Kod yazmadan bloklarla betik kur, Lua karşılığını gör, şemalara ve modlara bak.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['HK-19', 'EK-32', 'VP-05', 'VP-06', 'ED-07', 'ED-08', 'HK-07'],
    kapsamBilgi: [],
    yardim: { betik: 'blok-tanit', denetci: 'oyun-bilesen-ekle' },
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
          notlar.push('Blokların deneyeceği Puan değişkenini ekledim.');
        }
        if (!Array.isArray(S.scripts)) S.scripts = [];
        if (!S.scripts.length) {
          S.scripts.push({ id: 'ders-acilis', name: 'acilis.lua', code: '-- Açılış betiği\nfunction sahne_basla(ad)\n  print(ad)\nend\n', mode: 'lua', bloks: [] });
          notlar.push('Örnek bir açılış betiği ekledim.');
        }
        if (!Array.isArray(S.mods)) S.mods = [];
        bas.scriptIdler = S.scripts.map(function (x) { return x.id; });
        bas.scriptSayisi = S.scripts.length;
        var bsay = blokSayisi();
        bas.blokModeSayisi = bsay.blokMode;
        bas.blokToplam = bsay.toplam;
        bas.compSayisi = tumCompSayisi();
        bas.modlar = modDurumu();
        bas.alistirmaModlar = null;
        bas.yeniId = null;
        bas.markerGiris = markerSayisi();
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Blok betiği yardımsız büyüt: yeni blok betik, bir blok daha ve mod anahtarı.',
      gorevler: [
        {
          metin: 'Yeni bir betiği Blok biçimine getir',
          bitti: function () { return blokSayisi().blokMode > bas.blokModeSayisi + 1; }
        },
        {
          metin: 'Bloklarına bir blok daha ekle',
          bitti: function () { return blokSayisi().toplam > bas.blokToplam + 3; }
        },
        {
          metin: 'Bir modu etkinleştirip kapat ya da tersini yap',
          bitti: function () {
            var simdi = modDurumu();
            if (!bas.alistirmaModlar) { bas.alistirmaModlar = simdi; return false; }
            return Object.keys(bas.alistirmaModlar).some(function (id) { return simdi[id] !== bas.alistirmaModlar[id]; });
          }
        }
      ],
      ipuclari: [
        'Yeni betik aç, üstteki Blok düğmesine bas.',
        'Paletten bir blok seçip listeye ekle; toplam blok sayısı artsın.',
        'Eklentiler sekmesinde bir modun Etkinleştir ya da Kapat düğmesine bas.'
      ]
    },
    karsilama: {
      baslik: 'Blok betik',
      metin: 'Bu derste kod yazmayacaksın. Blokları dizerek aynı betiği kuracak, üretilen Lua karşılığını görecek ve oyunda çalıştıracaksın. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Bloklarla betik kurdun, Lua karşılığını okudun ve sahne olayıyla oyunda çalıştırdın.',
      ipucu: 'Şemalar ve modlar motorun genişleme yollarıdır; paleti korkmadan dene.'
    },
    ogrenilenler: [
      'Blok biçimi: palet, tuval ve iç listeler',
      'Eğer, Artır ve Bildirim blokları',
      'Lua’ya çevir önizlemesi ve Çalıştır çıktısı',
      'Şemalar sekmesinde bileşen şeması okuma',
      'Eklentilerde mod etkinleştirme ve örnek sahne'
    ],
    adimlar: [
      {
        id: 'blok-tanit', bolum: 'Blok biçimi', kim: 'ayaz', poz: 'anlat', hedef: 'betik-mod', tur: 'bilgi',
        metin: 'Betik biçimi Lua ve Blok arasında geçer. Blok biçiminde bloklar veri olarak saklanır; Lua karşılığı her açılışta üretilir ve önizlemede görünür.',
        hazirla: betikPaneli
      },
      {
        id: 'yeni-betik', bolum: 'Blok biçimi', kim: 'duman', poz: 'goster', hedef: 'a:p2ScriptNew', tur: 'eylem',
        metin: 'Yeni betik düğmesine basıp boş bir dosya açalım. Blokları bu yeni dosyaya dizeceğiz.',
        gorev: 'Yeni bir betik oluştur',
        hazirla: betikPaneli,
        bitti: function () { return !!yeniBetik(); }
      },
      {
        id: 'blok-mod', bolum: 'Blok biçimi', kim: 'ayaz', poz: 'goster', hedef: 'betik-mod', tur: 'eylem',
        metin: 'Üstteki biçim seçiminden Blok düğmesine bas. Palet ve blok tuvali belirir; kod alanı bloklara döner.',
        gorev: 'Yeni betiği Blok biçimine getir',
        gosterim: { eylem: 'sec', metin: 'Blok' },
        hazirla: betikPaneli,
        bitti: function () { var y = yeniBetik(); return !!(y && y.mode === 'blok'); }
      },
      {
        id: 'eger-ekle', bolum: 'Blok biçimi', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="betikBlokEkle"][data-t="eger"]', tur: 'eylem',
        metin: 'Paletten Eğer bloğunu ekleyelim. Blok koşulu ve Doğruysa ile Değilse listeleriyle birlikte gelir.',
        gorev: 'Paletten Eğer bloğu ekle',
        hazirla: betikPaneli,
        bitti: function () {
          var y = yeniBetik();
          return !!(y && Array.isArray(y.bloks) && bloklardaAra(y.bloks, 'eger').length > 0);
        }
      },
      {
        id: 'artir-ic', bolum: 'Blok biçimi', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="betikBlokEkle"][data-t="artir"]', tur: 'eylem',
        metin: 'Önce Eğer bloğundaki Doğruysa Buraya ekle düğmesine basıp listeyi hedefle. Sonra paletten Artır bloğunu ekle.',
        gorev: 'Doğruysa listesine Artır bloğu ekle',
        ipucu: { kim: 'duman', metin: 'Buraya ekle basılı değilse Artır üst listeye gider.' },
        hazirla: betikPaneli,
        bitti: function () {
          var e = egerBlogu();
          return !!(e && Array.isArray(e.ic) && e.ic.some(function (b) { return b && b.t === 'artir'; }));
        }
      },
      {
        id: 'lua-onizleme', bolum: 'Blok biçimi', kim: 'ayaz', poz: 'anlat', hedef: 'blok-lua-onizleme', tur: 'bilgi',
        metin: 'Alttaki Lua’ya çevir bölümü blokların Lua karşılığını gösterir. Koşul if satırına, Artır bloğu var_set satırına dönüşür; bu kod düzenlenmez.',
        hazirla: betikPaneli
      },
      {
        id: 'blok-calistir', bolum: 'Blok biçimi', kim: 'duman', poz: 'goster', hedef: 'betik-calistir', tur: 'eylem',
        metin: 'Çalıştır düğmesi blok betiği üretip dener. Puan koşulu doğruysa Artır çalışır ve değişen değişkenler çıktıda görünür.',
        gorev: 'Blok betiği Çalıştır düğmesiyle çalıştır',
        hazirla: betikPaneli,
        bitti: function () {
          try {
            var pill = document.querySelector('[data-tur="betik-durum"]');
            return !!(pill && String(pill.textContent || '').indexOf('Çalıştı') >= 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'bildir-ekle', bolum: 'Blok biçimi', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="betikBlokEkle"][data-t="bildir"]', tur: 'eylem',
        metin: 'Sahne olayında çalışacak bloğu ekleyelim. Paletten Bildirim bloğunu ekle ve metin alanına Blok betik sahnede çalıştı yaz.',
        gorev: 'Bildirim bloğu ekleyip metnini yaz',
        gosterim: { eylem: 'yaz', metin: 'Blok betik sahnede çalıştı' },
        ipucu: { kim: 'duman', metin: 'Metin alanından çıkınca yazdığın bildirim blokta saklanır.' },
        hazirla: betikPaneli,
        bitti: function () {
          var y = yeniBetik();
          if (!y || !Array.isArray(y.bloks)) return false;
          return bloklardaAra(y.bloks, 'bildir').some(function (b) { return String(b.metin || '') === MARKER; });
        }
      },
      {
        id: 'kalan-bloklar', bolum: 'Blok biçimi', kim: 'duman', poz: 'dusun', hedef: 'blok-palet', tur: 'bilgi',
        metin: 'Paletin kalan blokları: Değişkeni ayarla, Sahneye git, Bekle ve Tekrarla. Bekle prototipte anında geçer. Blok başlığındaki düğmeler siler ve taşır.',
        hazirla: betikPaneli
      },
      {
        id: 'sema-sec', bolum: 'Şemalar ve modlar', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="betikSemaSec"][data-tip="rowl.camera"]', tur: 'eylem',
        metin: 'Şemalar sekmesi her bileşenin alanlarını anlatır. Sekmeyi açtık; listeden Kamera şemasını seçip JSON karşılığına bak.',
        gorev: 'Kamera şemasını seç',
        ipucu: { kim: 'duman', metin: 'Şema, motorla ve modlarla aynı dili konuşmak için alanları listeler.' },
        hazirla: function () { sekmeAc('semalar'); },
        bitti: function () {
          try {
            var el = document.querySelector('[data-tur="sema-json"]');
            return !!(el && String(el.textContent || '').indexOf('"rowl.camera"') >= 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'mod-etkin', bolum: 'Şemalar ve modlar', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="betikModEtkin"][data-id="ornek.yeni-sonlar"]', tur: 'eylem',
        metin: 'Eklentiler sekmesinde modlar listelenir. Yeni Sonlar (örnek) modunu etkinleştir; mods klasörü ağacı altta görünür.',
        gorev: 'Yeni Sonlar modunu etkinleştir',
        hazirla: function () { sekmeAc('eklentiler'); },
        bitti: function () {
          try {
            var m = (S.mods || []).filter(function (x) { return x && x.id === 'ornek.yeni-sonlar'; })[0];
            return !!(m && m.etkin === true);
          } catch (e) { return false; }
        }
      },
      {
        id: 'mod-sahne-ekle', bolum: 'Şemalar ve modlar', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="betikModSahneEkle"]', tur: 'eylem',
        metin: 'Etkin modun örnek sahnesini projeye ekleyelim. Prototipte benzetim: mod dosyası indirilmez, sahne listene eklenir.',
        gorev: 'Örnek sahneyi projeye ekle',
        hazirla: betikPaneli,
        bitti: function () {
          try { return !!(S.scenes && S.scenes['mx-son']); } catch (e) { return false; }
        }
      },
      {
        id: 'oyun-bilesen-ekle', bolum: 'Oyunda çalıştır', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="compAdd"][data-sc="scene"]', tur: 'eylem',
        metin: 'Blok betiği sahneye bağlayalım. İlk sahnede Denetçi panelini açtık; bileşen ekle düğmesinden Betik kartını seç.',
        gorev: 'Sahneye betik bileşeni ekle',
        hazirla: yazSahne,
        bitti: function () { return !!betikComp() && tumCompSayisi() > bas.compSayisi; }
      },
      {
        id: 'oyun-dosya-bagla', bolum: 'Oyunda çalıştır', kim: 'duman', poz: 'goster', hedef: function () { return compHedef('dosya'); }, tur: 'eylem',
        metin: 'Bileşenin ilk alanında az önce kurduğun blok betiği seç. Karttaki Biçim alanı dosyanın Blok olduğunu gösterir.',
        gorev: 'Bileşene blok betiğini bağla',
        gosterim: function () { var y = yeniBetik(); return { eylem: 'sec', metin: y ? y.name : '' }; },
        hazirla: yazSahne,
        bitti: function () {
          var c = betikComp(), y = yeniBetik();
          return !!(c && y && c.script === y.id);
        }
      },
      {
        id: 'oyun-olay-sec', bolum: 'Oyunda çalıştır', kim: 'ayaz', poz: 'goster', hedef: function () { return compHedef('olay'); }, tur: 'eylem',
        metin: 'Olayı Satır yapalım. Satır ekrana gelince blok betiğin Bildirim bloğu çalışır ve Konsol günlüğüne düşer.',
        gorev: 'Betik olayını Satır yap',
        gosterim: { eylem: 'sec', metin: 'Satır' },
        hazirla: yazSahne,
        bitti: function () { var c = betikComp(); return !!(c && c.event === 'satir'); }
      },
      {
        id: 'oyna-ac', bolum: 'Oyunda çalıştır', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Sıra oyunda. Oyna panelini aç; blok betiğin bildirimi satır görünür görünmez Konsol günlüğüne düşecek.',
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
        id: 'oyunda-blok', bolum: 'Oyunda çalıştır', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="oyNext"]', tur: 'eylem',
        metin: 'Oyunda bir satır ilerlet, ilk tıklamada yazı tamamlanır. Bildirim bloğunun Konsol günlüğüne düştüğünü gör.',
        gorev: 'Oyunda en az bir satır ilerlet',
        bekleme: 1500,
        hazirla: function () { bas.markerGiris = markerSayisi(); },
        bitti: function () { return markerSayisi() > bas.markerGiris; }
      },
      {
        id: 'blok-kapanis', bolum: 'Oyunda çalıştır', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Blokları dizdin, Lua karşılığını okudun, şema ve modlara baktın ve betiği oyunda çalıştırdın. Kod yazmadan aynı işi yaptın.'
      }
    ]
  };
})());
