(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;

  var basIds = [];
  var basKlipAdlari = [];

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) {
    try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; }
  };
  var karakter = function () {
    try {
      var cs = (Y.karakterler && Y.karakterler()) || [];
      if (cs.length) return cs[0];
      return (Y.ilkKarakter && Y.ilkKarakter()) || null;
    } catch (e) { return null; }
  };
  var sahnelerList = function () {
    try { return (Y.sahneler && Y.sahneler()) || []; } catch (e) { return []; }
  };
  var ilkSahne = function () {
    try { return (Y.ilkSahne && Y.ilkSahne()) || (sahnelerList()[0] || null); } catch (e) { return null; }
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
  var yeniKlip = function () {
    var c = karakter();
    if (!c || !Array.isArray(c.anims)) return null;
    var i, a;
    for (i = 0; i < c.anims.length; i++) { a = c.anims[i]; if (basIds.indexOf(a.id) < 0 && a.name === 'Hareket') return a; }
    for (i = c.anims.length - 1; i >= 0; i--) { a = c.anims[i]; if (basIds.indexOf(a.id) < 0) return a; }
    return null;
  };
  var izBul = function (clip, tip) {
    if (!clip || !Array.isArray(clip.tracks)) return null;
    for (var i = 0; i < clip.tracks.length; i++) if (clip.tracks[i].t === tip) return clip.tracks[i];
    return null;
  };
  var konumIz = function () { return izBul(yeniKlip(), 'konumy'); };
  var AEoku = function () { try { return AE; } catch (e) { return null; } };
  var kareyiSifirla = function () {
    try { var a = AEoku(); if (a) { a.playing = false; a.f = 0; a.key = null; a._dersOynatildi = false; } if (typeof aeSetFrame === 'function') aeSetFrame(0); } catch (e) { }
  };
  var karakterAnimAc = function () {
    try {
      var c = karakter();
      if (typeof U !== 'undefined' && c) {
        U.char = c.id;
        U.ctab = 'anim';
        U.expr = (c.exprs && c.exprs[0] && c.exprs[0].id) || U.expr || null;
      }
    } catch (e) { }
    wsHazir('karakter');
    renderle();
  };
  var editoruAc = function () {
    var clip = yeniKlip();
    try {
      var c = karakter();
      if (typeof U !== 'undefined' && c) {
        U.char = c.id;
        U.ctab = 'anim';
        U.animOwner = { k: 'char', id: c.id };
        U.animBack = 'karakter';
        U.expr = (c.exprs && c.exprs[0] && c.exprs[0].id) || U.expr || null;
        if (clip) U.clip = clip.id;
      }
    } catch (e) { }
    wsHazir('animasyon');
    renderle();
    kareyiSifirla();
  };
  var konumAnahtariSec = function (f) {
    var tr = konumIz();
    try {
      var a = AEoku();
      if (a && tr) { a.key = { tr: tr.id, f: f }; a.tr = tr.id; }
    } catch (e) { }
    renderle();
  };
  var konusmaSatiri = function () {
    try {
      var c = karakter(), list = sahnelerList();
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (s && Array.isArray(s.blocks)) {
          var f = s.blocks.find(function (b) { return b.t === 'line' && c && b.who === c.id; });
          if (f) return { sahne: s, satir: f };
        }
      }
      for (var j = 0; j < list.length; j++) {
        var s2 = list[j];
        if (s2 && Array.isArray(s2.blocks)) {
          var f2 = s2.blocks.find(function (b) { return b.t === 'line'; });
          if (f2) return { sahne: s2, satir: f2 };
        }
      }
    } catch (e) { }
    return null;
  };
  var satiriSec = function () {
    try {
      var clip = yeniKlip();
      if (clip && clip.when !== 'elle') clip.when = 'elle';
    } catch (e) { }
    try {
      var r = konusmaSatiri();
      if (r && typeof U !== 'undefined') {
        U.scene = r.sahne.id;
        U.sel = { k: 'block', id: r.satir.id };
      }
    } catch (e) { }
    goGuvenli('yaz');
    renderle();
    wsHazir('denetci');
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
  var animInsp = function () {
    try { return document.querySelector('[data-dk-panel="animasyon"]'); } catch (e) { return null; }
  };

  return {
    id: 'd08-animasyon',
    seviye: 3,
    sira: 9,
    baslik: 'Animasyon',
    ozet: 'Klibi ana karelerle kur, tetiğini seç ve satırda oynat.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['OY-46', 'OY-47', 'EK-36'],
    kapsamBilgi: ['VP-12'],
    yardim: { karakter: 'anim-tanit', animasyon: 'zaman-cizelgesi' },
    gerekli: function () {
      var eksik = [];
      try {
        var c = karakter();
        if (!c) eksik.push('bir karakter');
        else if (!Array.isArray(c.anims)) eksik.push('karakter animasyonları');
        if (!konusmaSatiri()) eksik.push('karakterinin konuşma satırı');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        var c = karakter();
        if (c && !Array.isArray(c.anims)) c.anims = [];
        if (c && (!Array.isArray(c.exprs) || !c.exprs.length)) {
          if (!Array.isArray(c.exprs)) c.exprs = [];
          c.exprs.push({ id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' });
          notlar.push('Karakterinin ifadesi yoktu, örnek bir ifade ekledim.');
        }
        if (c && c.exprs && c.exprs.length) {
          var r = konusmaSatiri();
          if (r && !c.exprs.some(function (e) { return e.id === r.satir.face; })) r.satir.face = c.exprs[0].id;
        }
        basIds = c && c.anims ? c.anims.map(function (a) { return a.id; }) : [];
        basKlipAdlari = c && c.anims ? c.anims.map(function (a) { return a.name; }) : [];
        if (typeof U !== 'undefined') { U.clip = null; U.animOwner = null; }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Klipleri yardımsız kullan: yeni klip, ölçek izi ve konuşma tetiği.',
      gorevler: [
        {
          metin: 'Yeni bir klip oluştur ve adını değiştir',
          bitti: function () {
            try {
              var c = karakter();
              if (!c || !Array.isArray(c.anims)) return false;
              return c.anims.some(function (a) {
                return basIds.indexOf(a.id) < 0 && ['Hareket', 'Yeni animasyon', 'Kare kare', 'Konuşma 2'].indexOf(a.name) < 0;
              });
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Kliplerinden birine Ölçek izi ekle',
          bitti: function () {
            try {
              var c = karakter();
              if (!c || !Array.isArray(c.anims)) return false;
              return c.anims.some(function (a) {
                return basIds.indexOf(a.id) < 0 && Array.isArray(a.tracks) && a.tracks.some(function (t) { return t.t === 'olcek'; });
              });
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Bir klibin tetiğini Konuşurken yap',
          bitti: function () {
            try {
              var c = karakter();
              if (!c || !Array.isArray(c.anims)) return false;
              return c.anims.some(function (a) { return basIds.indexOf(a.id) < 0 && a.when === 'konusurken'; });
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Karakterler panelinde Animasyonlar sekmesinde Yeni animasyon düğmesine bas.',
        'Klibi aç, İz ekle menüsünden Ölçek izini seç.',
        'Ne zaman oynar listesinde Konuşurken seçeneğini seç.'
      ]
    },
    karsilama: {
      baslik: 'Animasyon',
      metin: 'Kendi hareket klibini ana karelerle yapacak, tetiğini seçecek ve satırda oynatacaksın. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Klip kurdun, ana kareleri düzenledin, tetik ve sprite alanlarını gördün ve satırda oynattın.',
      ipucu: 'Bir sonraki adım: oyuncu arayüzünde bu hareketlerin görüneceği ekranları düzenlemek.'
    },
    ogrenilenler: [
      'Klip tetikleri: boşta, konuşurken, rastgele, satırdan, girişte',
      'Zaman çizelgesi, izler ve ana kareler',
      'Döngü ve oynatma kontrolleri',
      'Sprite sayfası alanları, kare hızı ve atlas kararı',
      'Spine ve Live2D alanı, satırda klip oynatma'
    ],
    adimlar: [
      {
        id: 'anim-tanit', bolum: 'Klipler', kim: 'ayaz', poz: 'anlat', tur: 'bilgi',
        hedef: function () { return document.querySelector('.cliprow') ? 'css:.cliprow' : 'a:clipNew'; },
        metin: 'Animasyon, karakterin hareketidir. Her klip ne zaman oynayacağını kendisi bilir: boşta nefes alır, konuşurken ağzı kıpırdar.',
        hazirla: karakterAnimAc
      },
      {
        id: 'klip-listesi', bolum: 'Klipler', kim: 'ayaz', poz: 'anlat', tur: 'bilgi',
        hedef: function () { return document.querySelector('.cliprow') ? 'css:.cliprow' : 'a:clipNew'; },
        metin: 'Her satırda klibin adı ve tetiği yazar. Tetik seçenekleri: Boştayken hep, Konuşurken, Rastgele aralıkla, Satırdan çağrılınca, Sahneye girerken.',
        hazirla: karakterAnimAc,
        ipucu: { kim: 'duman', metin: 'Satırdaki açma düğmesi klibi geçici kapatır; Düzenle zaman çizelgesini açar.' }
      },
      {
        id: 'yeni-klip', bolum: 'Klipler', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Yeni animasyon düğmesine bas ve açılan listeden Hareket (ana karelerle) şablonunu seç. Küçük bir zıplama klibi hazır gelecek.',
        gorev: 'Hareket şablonuyla yeni animasyon oluştur',
        hedef: function () { return menuHedefi('Hareket (ana karelerle)', 'a:clipNew'); },
        hazirla: karakterAnimAc,
        ipucu: { kim: 'duman', metin: 'Boş klip de yapabilirsin; şablon ana karelerin nasıl çalıştığını hemen gösterir.' },
        bitti: function () { return !!yeniKlip(); }
      },
      {
        id: 'zaman-cizelgesi', bolum: 'Zaman çizelgesi', kim: 'ayaz', poz: 'anlat', hedef: 'css:#tl', tur: 'bilgi',
        metin: 'Zaman çizelgesinde yatay izler var. Elmas şeklindeki işaretler ana karelerdir; değerin değiştiği anları gösterirler.',
        hazirla: function () { editoruAc(); kareyiSifirla(); }
      },
      {
        id: 'ana-kare-sec', bolum: 'Zaman çizelgesi', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var tr = konumIz();
          return tr ? 'css:.kdia[data-f="12"]' : 'css:#tl';
        },
        metin: 'Konum Y izindeki 12. karedeki ana kareye tıkla. Karakterin en yukarıda olduğu an o ana karede saklı.',
        gorev: '12. karedeki ana kareyi seç',
        hazirla: function () { editoruAc(); kareyiSifirla(); },
        bitti: function () {
          var tr = konumIz(), a = AEoku();
          try { return !!(tr && a && a.key && a.key.tr === tr.id && a.key.f === 12); } catch (e) { return false; }
        }
      },
      {
        id: 'deger-degistir', bolum: 'Zaman çizelgesi', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var el = etiketKontrol('[data-dk-panel="animasyon"]', 'Değer');
          return secici(el, '[data-dk-panel="animasyon"]');
        },
        metin: 'Sağdaki panelde seçili ana karenin Değer alanı görünür. Onu eksi 3 yerine eksi 6 yap; zıplama büyür.',
        gorev: 'Ana karenin değerini eksi 6 yap',
        gosterim: { eylem: 'yaz', metin: '-6' },
        hazirla: function () { editoruAc(); konumAnahtariSec(12); },
        bitti: function () {
          var tr = konumIz();
          if (!tr) return false;
          for (var i = 0; i < tr.keys.length; i++) if (tr.keys[i].f === 12) return tr.keys[i].v <= -4;
          return false;
        }
      },
      {
        id: 'ana-kare-ekle', bolum: 'Zaman çizelgesi', kim: 'ayaz', poz: 'goster', hedef: 'a:aeAddKey', tur: 'eylem',
        metin: 'Oynatma çizgisini 6. kareye getirdim. Ana kare ekle düğmesine bas; araya yumuşak geçişli yeni bir ana kare girer.',
        gorev: '6. kareye ana kare ekle',
        hazirla: function () {
          editoruAc();
          var tr = konumIz();
          try { var a = AEoku(); if (a && tr) a.tr = tr.id; if (typeof aeSetFrame === 'function') aeSetFrame(6); } catch (e) { }
        },
        ipucu: { kim: 'duman', metin: 'Düzenleyicide sağ ve sol ok tuşları kare kare ilerletir.' },
        bitti: function () {
          var tr = konumIz();
          if (!tr) return false;
          for (var i = 0; i < tr.keys.length; i++) if (tr.keys[i].f === 6) return true;
          return false;
        }
      },
      {
        id: 'iz-ekle', bolum: 'Zaman çizelgesi', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'İz ekle düğmesine bas ve listeden Saydamlık izini seç. Aynı hareket hem zıplayıp hem silikleşebilir.',
        gorev: 'Saydamlık izi ekle',
        hedef: function () { return menuHedefi('Saydamlık', 'a:aeAddTrack'); },
        hazirla: editoruAc,
        ipucu: { kim: 'duman', metin: 'Ses olayı izi de var: belli karede bir ses çaldırır.' },
        bitti: function () { return !!izBul(yeniKlip(), 'saydam'); }
      },
      {
        id: 'iz-secenkleri', bolum: 'Zaman çizelgesi', kim: 'ayaz', poz: 'anlat', hedef: 'a:aeAddTrack', tur: 'bilgi',
        metin: 'İz türleri: Kare dizisi, Ölçek, Döndürme, Konum X, Konum Y, Saydamlık ve Ses olayı. İz başlığındaki düğme yeniden adlandırma, kapatma, çoğaltma ve silme sunar.',
        hazirla: editoruAc
      },
      {
        id: 'dongu-ac', bolum: 'Oynatma ve sprite', kim: 'ayaz', poz: 'goster', hedef: 'a:aeLoop', tur: 'eylem',
        metin: 'Sağdaki Döngü anahtarını aç. Klip bitince başa döner ve oynamaya devam eder.',
        gorev: 'Döngüyü aç',
        hazirla: editoruAc,
        bitti: function () { var c = yeniKlip(); return !!(c && c.loop === true); }
      },
      {
        id: 'oynat', bolum: 'Oynatma ve sprite', kim: 'duman', poz: 'goster', hedef: 'a:aePlay', tur: 'eylem',
        metin: 'Oynat düğmesine bas ve karakterin hareketini izle.',
        gorev: 'Klibi oynat',
        hazirla: function () { editoruAc(); kareyiSifirla(); },
        ipucu: { kim: 'duman', metin: 'Bu düzenleyicide boşluk tuşu da oynatır ve durdurur.' },
        bitti: function () {
          var a = AEoku();
          try {
            if (a && (a.playing || a.f > 0)) a._dersOynatildi = true;
            return !!(a && a._dersOynatildi);
          } catch (e) { return false; }
        }
      },
      {
        id: 'tetik-degistir', bolum: 'Oynatma ve sprite', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var el = etiketKontrol('[data-dk-panel="animasyon"]', 'Ne zaman oynar');
          return secici(el, '[data-dk-panel="animasyon"]');
        },
        metin: 'Ne zaman oynar listesinde Boştayken hep seçeneğini seç. Artık bu hareket karakter boşta dururken kendiliğinden oynayacak.',
        gorev: 'Klibin tetiğini Boştayken hep yap',
        gosterim: { eylem: 'sec', metin: 'Boştayken hep' },
        hazirla: editoruAc,
        bitti: function () { var c = yeniKlip(); return !!(c && c.when === 'bosta'); }
      },
      {
        id: 'sprite-alanlari', bolum: 'Oynatma ve sprite', kim: 'duman', poz: 'goster', hedef: 'sprite-sutun', tur: 'eylem',
        metin: 'Sprite sayfası bölümünde Sütun sayısını 3 yap. Satır ve Kare hızı da burada; hız 0 ise klibin hızı kullanılır.',
        gorev: 'Sprite sayfasında sütun sayısını değiştir',
        gosterim: { eylem: 'yaz', metin: '3' },
        hazirla: editoruAc,
        bitti: function () {
          try {
            var c = yeniKlip();
            return !!(c && c.sayfa && Number(c.sayfa.sutun) === 3);
          } catch (e) { return false; }
        }
      },
      {
        id: 'sprite-resmi', bolum: 'Oynatma ve sprite', kim: 'ayaz', poz: 'anlat', hedef: 'sprite-resmi-sec', tur: 'bilgi',
        metin: 'Sayfa resmini seç düğmesi dosya seçtirir; kareler sayfadan sırayla oynar. Resim boşsa kare izlerindeki resimler kullanılır. Atlas, yani bütün kareleri tek resimde birleştirme, bu sürümde yoktur; karar böyle verilmiştir.',
        hazirla: editoruAc,
        ipucu: { kim: 'duman', metin: 'Önizlemede sayfa karesi, önceliği varsa kare izinin yerine görünür.' }
      },
      {
        id: 'iskelet-sec', bolum: 'Oynatma ve sprite', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var el = null;
          try { el = document.querySelector('#a4-iskelet-tur'); } catch (e) { }
          return el ? secici(el, '[data-dk-panel="karakter"]') : 'iskelet-animasyonu';
        },
        metin: 'Karakterler panelindeki İskelet animasyonu bölümünde Tür olarak Spine seç. Live2D de aynı yerdedir; dosyası yer tutucu nefesle gösterilir.',
        gorev: 'İskelet türünü Spine yap',
        gosterim: { eylem: 'sec', metin: 'Spine' },
        hazirla: function () { karakterAnimAc(); },
        bitti: function () {
          try {
            var c = karakter();
            return !!(c && c.iskelet && c.iskelet.tur === 'spine');
          } catch (e) { return false; }
        }
      },
      {
        id: 'satirda-oynat', bolum: 'Satırda oynat', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var lab = null;
          try {
            var kok = document.querySelector('[data-dk-panel="denetci"]');
            if (kok) {
              var ls = kok.querySelectorAll('label');
              for (var i = 0; i < ls.length; i++) {
                if (String(ls[i].textContent || '').replace(/\s+/g, ' ').trim().indexOf('Bu satırda oynasın') === 0) { lab = ls[i].querySelector('select'); break; }
              }
            }
          } catch (e) { }
          return secici(lab, '[data-dk-panel="denetci"]');
        },
        metin: 'Karakterinin konuşma satırını açtım ve klibin tetiğini Satırdan çağrılınca yaptım. Denetçideki Bu satırda oynasın listesinden bu klibi seç.',
        gorev: 'Konuşma satırına yeni klibi ata',
        hazirla: satiriSec,
        ipucu: { kim: 'duman', metin: 'Bu listede yalnız satırdan çağrılınca tetikli klipler görünür; diğerleri kendiliğinden oynar.' },
        bitti: function () {
          try {
            var c = yeniKlip();
            if (!c) return false;
            var r = konusmaSatiri();
            return !!(r && r.satir.anim === c.id);
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-ac', bolum: 'Satırda oynat', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Oyna düğmesine bas. Replik gelince karakterin hareket ettiğini göreceksin.',
        gorev: "Oyna'ya bas",
        hazirla: function () { goGuvenli('yaz'); renderle(); },
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'oyunda-izle', bolum: 'Satırda oynat', kim: 'duman', poz: 'goster', hedef: 'css:#game', tur: 'eylem',
        metin: 'Oyun alanına dokunarak ilerlet. Satırdaki klip karakterde oynayacak.',
        gorev: 'Oyunda satırı ilerlet ve klibi gör',
        bekleme: 1500,
        hazirla: function () { try { panelAc('oyna'); } catch (e) { } renderle(); },
        bitti: function () {
          try {
            var c = yeniKlip();
            if (!c) return false;
            return !!document.querySelector('.anim[data-elle="' + c.id + '"]');
          } catch (e) { return false; }
        }
      }
    ]
  };
})());
