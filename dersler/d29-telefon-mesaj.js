(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = { ids: {} };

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
  var karakterAdi = function () {
    try { var k = Y().ilkKarakter && Y().ilkKarakter(); if (k && k.name && String(k.name).trim()) return String(k.name).trim(); } catch (e) { }
    return 'Nuri';
  };
  var bloklar = function (tip, yalnizIlk) {
    var out = [];
    try {
      var idxs = [];
      if (typeof S === 'undefined' || !S.scenes) return out;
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
    ['telefon-mesaj', 'telefon-kapat'].forEach(function (tip) {
      bas.ids[tip] = {};
      bloklar(tip, false).forEach(function (b) { bas.ids[tip][b.id] = true; });
    });
    bas.gelenSay = bloklar('telefon-mesaj', false).filter(function (b) { return b.yon !== 'giden'; }).length;
    bas.exMaxGecikme = null;
  };
  var yeniTel = function () {
    return bloklar('telefon-mesaj', true).filter(function (b) { return !(bas.ids['telefon-mesaj'] && bas.ids['telefon-mesaj'][b.id]); });
  };
  var telMesaj = function (i) { var l = yeniTel(); return l[i] || null; };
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
  var telHazirla = function (i) {
    return function () { blokSec(telMesaj(i)); };
  };

  return {
    id: 'd29-telefon-mesaj',
    seviye: 5,
    sira: 29,
    baslik: 'Telefon mesajlaşma',
    ozet: 'Telefona mesaj balonları ekle, yazıyor göstergesini ve telefonda cevapları kur.',
    sure: 8,
    proje: 'hikaye',
    kapsam: ['EK-03', 'ED-07'],
    kapsamBilgi: [],
    yardim: { yaz: 'telefon-mesaj-ekle', denetci: 'telefon-kisi', 'onizleme-oyun': 'oyuna-bas' },
    gerekli: function () {
      var eksik = [];
      try { if (!secimIlkSahne()) eksik.push('ilk sahnede seçim bloğu'); } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        baslangicYakala();
        if (!secimIlkSahne()) {
          var s = ilkSahne();
          if (s) {
            if (!Array.isArray(s.blocks)) s.blocks = [];
            var diger = null;
            try {
              var ids = Object.keys(S.scenes || {});
              for (var i = 0; i < ids.length; i++) if (ids[i] !== s.id && S.scenes[ids[i]]) { diger = ids[i]; break; }
            } catch (e) { }
            s.blocks.push({
              id: 'ders-tel-secimi', t: 'choice',
              options: [
                { text: 'Birinci cevap', to: diger },
                { text: 'İkinci cevap', to: diger }
              ]
            });
            notlar.push('Telefonda cevap göstermek için sahnene bir seçim bloğu ekledim.');
          }
        }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Telefon mesajlaşma',
      metin: 'Hikâyeni bir telefon ekranına çevirmeyi öğreneceksin: mesaj balonları ekleyecek, yazıyor göstergesini kuracak ve cevapları telefonda göstereceksin. Yaklaşık 8 dakika sürer.'
    },
    bitis: {
      metin: 'Telefon mesajı bloğunu kurdun, iki balonu oynattın ve cevabı telefonun içinden seçtin.',
      ipucu: 'Bir sonraki oyun türü dersi: zamanlı seçim, hızlı tepki ve mini oyunlar.'
    },
    ogrenilenler: ['Telefon mesajı bloğu ekleme', 'Kişi, metin ve yön alanları', 'Gecikme ve yazıyor göstergesi', 'Telefonda cevap seçenekleri', 'Oyunda telefon ekranını görme'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Telefonu yardımsız büyüt: kapatma bloğu ekle, bir mesajı geciktir.',
      gorevler: [
        {
          metin: 'Telefonu kapat bloğu ekle',
          bitti: function () {
            try {
              return bloklar('telefon-kapat', false).some(function (b) { return !(bas.ids['telefon-kapat'] && bas.ids['telefon-kapat'][b.id]); });
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Bir telefon mesajına en az 2 saniye gecikme ver',
          bitti: function () {
            try {
              var mx = 0;
              bloklar('telefon-mesaj', false).forEach(function (b) { var v = Number(b.gecikme) || 0; if (v > mx) mx = v; });
              if (bas.exMaxGecikme === null) { bas.exMaxGecikme = mx; return false; }
              return mx >= 2 && mx > bas.exMaxGecikme;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Karşıdan gelen yeni bir telefon mesajı ekle',
          bitti: function () {
            try {
              var n = bloklar('telefon-mesaj', false).filter(function (b) { return b.yon !== 'giden'; }).length;
              return n > (bas.gelenSay || 0) + 1;
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Yeni satırda / yaz, Telefonu kapat bloğunu seç.',
        'Bir mesajı seçip Denetçi gecikme alanına 2 yaz.',
        'Yeni mesaj ekle; yönü Gelen (karşıdan) bırak.'
      ]
    },
    adimlar: [
      {
        id: 'telefon-giris', bolum: 'Mesaj kur', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'bilgi',
        metin: 'Telefon mesajı bloğu, oyunu bir telefon ekranına çevirir. Ardışık mesajlar aynı ekranda balon balon birikir.',
        hazirla: yazaGit
      },
      {
        id: 'telefon-mesaj-ekle', bolum: 'Mesaj kur', kim: 'duman', poz: 'goster', hedef: menuHedef('Telefon mesajı'), tur: 'eylem',
        metin: 'Yeni satırda / yazıp menüden Telefon mesajı bloğunu seç. İlk mesajın buraya eklenecek.',
        gorev: 'Telefon mesajı bloğu ekle',
        ipucu: { kim: 'duman', metin: '/ menüyü açar; Telefon mesajı Oyun türleri bölümündedir.' },
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazaGit,
        bitti: function () { return !!telMesaj(0); }
      },
      {
        id: 'telefon-kisi', bolum: 'Mesaj kur', kim: 'ayaz', poz: 'goster', hedef: 'tel-kisi', tur: 'eylem',
        metin: function () { return 'Kişi alanına sohbetin adını yaz; örneğin ' + karakterAdi() + '. Balonda bu ad, mesajın üstünde görünecek.'; },
        gorev: 'Mesajın kişisini yaz',
        ipucu: { kim: 'duman', metin: 'Yazdıktan sonra Tab ile alandan çık.' },
        gosterim: { eylem: 'yaz', metin: function () { return karakterAdi(); } },
        hazirla: telHazirla(0),
        bitti: function () { var b = telMesaj(0); return !!(b && b.kisi && String(b.kisi).trim()); }
      },
      {
        id: 'telefon-metin', bolum: 'Mesaj kur', kim: 'ayaz', poz: 'goster', hedef: 'tel-metin', tur: 'eylem',
        metin: 'Şimdi mesaj metnini yaz. Bu, oyuncudan giden ilk balon olacak.',
        gorev: 'Mesaj metnini yaz',
        gosterim: { eylem: 'yaz', metin: 'Lambaya bakıver.' },
        hazirla: telHazirla(0),
        bitti: function () { var b = telMesaj(0); return !!(b && b.metin && String(b.metin).trim()); }
      },
      {
        id: 'telefon-yon', bolum: 'Mesaj kur', kim: 'ayaz', poz: 'goster', hedef: 'tel-yon', tur: 'eylem',
        metin: 'Yönü Giden yap; böylece balon oyuncunun tarafından görünür. Gelen, karşıdan gelen mesajdır.',
        gorev: 'Yönü Giden (oyuncudan) yap',
        gosterim: { eylem: 'sec', metin: 'Giden (oyuncudan)' },
        hazirla: telHazirla(0),
        bitti: function () { var b = telMesaj(0); return !!(b && b.yon === 'giden'); }
      },
      {
        id: 'ikinci-mesaj-ekle', bolum: 'Karşıdan yazsın', kim: 'duman', poz: 'goster', hedef: menuHedef('Telefon mesajı'), tur: 'eylem',
        metin: 'İkinci bir Telefon mesajı ekle. İki mesaj aynı telefonda üst üste birikecek.',
        gorev: 'İkinci telefon mesajını ekle',
        ipucu: { kim: 'duman', metin: 'Yine yeni satırda / yazıp Telefon mesajı seç.' },
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazaGit,
        bitti: function () { return !!telMesaj(1); }
      },
      {
        id: 'ikinci-kisi', bolum: 'Karşıdan yazsın', kim: 'ayaz', poz: 'goster', hedef: 'tel-kisi', tur: 'eylem',
        metin: function () { return 'Bu kez sana yazan kişinin adını yaz; örneğin ' + karakterAdi() + '. Adı karşı balonun üstünde görünecek.'; },
        gorev: 'İkinci mesajın kişisini yaz',
        ipucu: { kim: 'duman', metin: 'Birinci mesajla aynı sohbeti sürdürüyorsan aynı adı ver.' },
        gosterim: { eylem: 'yaz', metin: function () { return karakterAdi(); } },
        hazirla: telHazirla(1),
        bitti: function () { var b = telMesaj(1); return !!(b && b.kisi && String(b.kisi).trim()); }
      },
      {
        id: 'ikinci-metin', bolum: 'Karşıdan yazsın', kim: 'ayaz', poz: 'goster', hedef: 'tel-metin', tur: 'eylem',
        metin: 'Karşıdan gelecek mesajı yaz. Birazdan gecikme vereceğiz; kişi önce yazıyor görünecek.',
        gorev: 'İkinci mesaj metnini yaz',
        gosterim: { eylem: 'yaz', metin: 'Merdiven başında bekliyorum.' },
        hazirla: telHazirla(1),
        bitti: function () { var b = telMesaj(1); return !!(b && b.metin && String(b.metin).trim()); }
      },
      {
        id: 'telefon-gecikme', bolum: 'Karşıdan yazsın', kim: 'ayaz', poz: 'goster', hedef: 'tel-gecikme', tur: 'eylem',
        metin: 'Yön Gelen kalsın ve gecikme alanına 1 yaz. Mesaj hemen gelmez; oyun önce kişinin yazdığını gösterir.',
        gorev: 'Gecikmeyi 1 saniye yap',
        ipucu: { kim: 'duman', metin: 'Gecikme 0 olsaydı mesaj hiç beklemeden gelirdi.' },
        gosterim: { eylem: 'yaz', metin: '1' },
        hazirla: telHazirla(1),
        bitti: function () { var b = telMesaj(1); return !!(b && Number(b.gecikme) >= 1); }
      },
      {
        id: 'telefon-kapat-bilgi', bolum: 'Karşıdan yazsın', kim: 'duman', poz: 'dusun', hedef: 'yeni-blok', tur: 'bilgi',
        metin: 'Telefonu kapat bloğu ekranı kapatır; yeni bir mesaj ekranı yeniden açar. Yön Gelen ya da Giden olur, gecikme 0 ise mesaj hemen gelir.',
        hazirla: yazaGit
      },
      {
        id: 'oyuna-bas', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Şimdi Oyna düğmesine bas. Telefon sahnenin üstünde açılacak, balonlar sırayla gelecek.',
        gorev: 'Oyna düğmesine bas',
        hazirla: yazaGit,
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'mesajlari-izle', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Oyunu ilerlet ve iki balonun da gelmesini izle. İkinci mesaj gecikmeli gelecek; yazıyor göstergesini göreceksin.',
        gorev: 'Oyunu ilerlet, mesajların gelmesini bekle',
        ipucu: { kim: 'duman', metin: 'Boşluk da ilerletir; balonlar gelince biraz bekle.' },
        bekleme: 2000,
        bitti: function () {
          try {
            var o = oy();
            var n = o && o.st && o.st.telefon && Array.isArray(o.st.telefon.mesajlar) ? o.st.telefon.mesajlar.length : 0;
            var dom = document.querySelectorAll('.ot-balon').length;
            return n >= 2 && dom >= 2;
          } catch (e) { return false; }
        }
      },
      {
        id: 'telefonda-cevap', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try { if (document.querySelector('.ot-tel-cevaplar .opt')) return 'css:.ot-tel-cevaplar .opt'; } catch (e) { }
          return null;
        },
        metin: 'Dikkat: cevaplar artık telefonun içinde. Seçeneklerden birine dokun.',
        gorev: 'Telefondaki seçeneklerden birini seç',
        bekleme: 1500,
        bitti: function () { try { return !!(Y().secimYapildiMi && Y().secimYapildiMi()); } catch (e) { return false; } }
      }
    ]
  };
})());
