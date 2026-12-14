(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var bs = Y.bs, goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc, panelHazirla = Y.panelHazirla;
  var isTelefon = Y.isTelefon, hedefBul = Y.hedefBul, telefonSayfasiniKapatGerekirse = Y.telefonSayfasiniKapatGerekirse;
  var sahneSirasi = function () {
    var out = [], gorulen = {};
    try {
      var ekle = function (id) { if (id && S.scenes && S.scenes[id] && !gorulen[id]) { gorulen[id] = true; out.push(id); } };
      if (Array.isArray(S.chapters)) S.chapters.forEach(function (c) { ((c && c.scenes) || []).forEach(ekle); });
      Object.keys(S.scenes || {}).forEach(ekle);
    } catch (e) { }
    return out;
  };
  var pg = function (id) { try { return !!(window.DOCK && window.DOCK.panelGorunur && window.DOCK.panelGorunur(id)); } catch (e) { return false; } };
  /* C-Ders-02: telefonda motor hedefi görünür alana kaydırınca bu adımın görünürlük-temelli
     bitti koşulu kendiliğinden sağlanıyordu. Telefonda yalnız kullanıcı bir jest (dokunma,
     tekerlek, kaydırma dokunuşu, tuş) yaptıktan sonra tamamlanmış sayılır; motorun kendi
     kaydırması jest değildir. Masaüstü davranışı aynı. */
  var ornekEtkilesim = false;
  var ornekEtkilesimDinle = function () { ornekEtkilesim = true; };
  var ornekEtkilesimKur = function () {
    if (ornekEtkilesimKur.kuruldu) return; ornekEtkilesimKur.kuruldu = true;
    ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach(function (ad) { document.addEventListener(ad, ornekEtkilesimDinle, true); });
  };
  var ornekHazirla = function () { ornekEtkilesim = false; ornekEtkilesimKur(); projeleriAc(); };
  var alBas = {};
  var alTaban = function (ad, deger) { if (!Object.prototype.hasOwnProperty.call(alBas, ad)) alBas[ad] = deger; return alBas[ad]; };
  var sablon0 = null;
  var projeleriAc = function () { try { if (typeof go === 'function') go('projeler'); else goGuvenli('projeler'); } catch (e) { } };
  var sablonHazirla = function () {
    projeleriAc();
    try {
      var b = document.querySelector('button[data-a="openNewProj"]');
      if (b) b.click();
      var secili = document.querySelector('.p3-np-dlg [data-np-tpl].on');
      sablon0 = secili ? secili.getAttribute('data-np-tpl') : '';
    } catch (e) { }
  };
  var kiplerHazirla = function () {
    try { var d = document.querySelector('.p3-np-dlg'); if (d) { var v = d.querySelector('[data-x="0"]'); if (v) v.click(); } } catch (e) { }
    goGuvenli('yaz');
  };
  var satiriSec = function () {
    try {
      var s = bs();
      if (s && typeof U !== 'undefined') {
        var l = null;
        (s.blocks || []).forEach(function (b) { if (!l && (b.t === 'line' || b.t === 'narr') && b.text && String(b.text).trim()) l = b; });
        if (l) { U.scene = S.start; U.sel = { k: 'block', id: l.id }; }
      }
    } catch (e) { }
    goGuvenli('yaz');
    try { if (panelAc) panelAc('denetci'); } catch (e) { }
    try { if (typeof render === 'function') render(); } catch (e) { }
  };
  var secimBlogu = function () {
    try {
      var ids = sahneSirasi(), sira = [], i;
      if (S.start && ids.indexOf(S.start) >= 0) sira.push(S.start);
      ids.forEach(function (id) { if (sira.indexOf(id) < 0) sira.push(id); });
      for (i = 0; i < sira.length; i++) {
        var s = S.scenes[sira[i]];
        if (s && Array.isArray(s.blocks)) {
          for (var j = 0; j < s.blocks.length; j++) if (s.blocks[j].t === 'choice') return s.blocks[j];
        }
      }
    } catch (e) { }
    return null;
  };
  return {
    id: 'd01-ilk-oyun',
    seviye: 1,
    sira: 1,
    baslik: 'İlk hikâyeli oyunun',
    ozet: 'Sahne yaz, karakter konuştur, seçimle dallandır ve oyununu oyna.',
    sure: 10,
    proje: 'bos',
    projeAd: 'İlk oyunum',
    kapsam: ['ED-02', 'ED-42', 'VP-20', 'OY-05', 'OY-08', 'OY-43', 'OY-44', 'HK-01', 'ED-07', 'ED-25', 'OY-01', 'OY-37', 'ED-43', 'ED-22'],
    yardim: { sahneler: 'kipler', denetci: 'satir-otomatik', sorunlar: 'sorunlar', karakter: 'karakter-ad', 'onizleme-oyun': 'oyna' },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Hikâyeni yardımsız büyüt: ikinci sahneye yaz, seçimini dallandır.',
      gorevler: [
        {
          metin: 'İkinci sahneye bir anlatım satırı yaz',
          bitti: function () {
            try {
              var ids = sahneSirasi();
              if (ids.length < 2) return false;
              var sid = alTaban('ikinciSahne', ids[1]);
              var s = S.scenes[sid];
              if (!s || !Array.isArray(s.blocks)) return false;
              var sayi = s.blocks.filter(function (b) { return b.t === 'narr' && b.text && String(b.text).trim(); }).length;
              return sayi > alTaban('ikinciNarr', sayi);
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Seçimine üçüncü bir seçenek ekle',
          bitti: function () {
            try {
              var b = secimBlogu();
              var sayi = b && Array.isArray(b.options) ? b.options.length : 0;
              return sayi > alTaban('secSayi', sayi);
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Üçüncü seçeneği bir sahneye bağla',
          bitti: function () {
            try {
              var b = secimBlogu();
              var o = b && Array.isArray(b.options) ? b.options[2] : null;
              var hedef0 = alTaban('ucuncuHedef', o && o.to ? o.to : '');
              return !!(o && o.to && S.scenes[o.to] && o.to !== hedef0);
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'İkinci sahneyi aç, boş satıra anlatım yaz.',
        'Seçim bloğunda seçenek ekle düğmesine bas.',
        'Yeni seçeneğin hedef düğmesinden bir sahne seç.'
      ]
    },
    karsilama: {
      baslik: 'İlk hikâyeli oyununu birlikte yapalım',
      metin: 'Ben Ayaz, bu da Duman. Birlikte küçük, dallanan bir hikâye yazıp oynayacağız. Yaklaşık 10 dakika sürer; istediğin an durabilirsin.'
    },
    bitis: {
      metin: 'Sahne yazdın, karakter konuşturdun, dallanan bir seçim kurdun ve oyununu oynadın.',
      ipucu: 'Bir sonraki adım: değişkenlerle seçimlerin sonucunu hatırlat.'
    },
    ogrenilenler: ['Proje şablonları ve örnekler', 'Sahne ve anlatım', 'Karakter ve konuşma', 'Seçim ve dallanma', 'Akış ve Sahne kipleri', 'Oynayarak deneme'],
    adimlar: [
      { id: 'ornekler-bak', bolum: 'Proje', kim: 'ayaz', poz: 'anlat', tur: 'eylem', metin: 'Projeler sayfasında hazır Örnekler de var: Fener Kulesi gibi çalışan hikâyeler tek tıkla açılır. Örnekler bölümüne bak; kendi projen açık kalacak.', gorev: 'Örnekler bölümünü görüntüle', hedef: function () { try { return (isTelefon && isTelefon()) ? 'ornekler' : 'ornekler-girisi'; } catch (e) { return 'ornekler'; } }, ipucu: { kim: 'duman', metin: 'Bir örneği açmak projeni değiştirir; o yüzden şimdi yalnız bakıyoruz.' }, hazirla: ornekHazirla, bitti: function () { try { if (isTelefon && isTelefon() && !ornekEtkilesim) return false; var h = document.querySelector('[data-tur="ornek-fener"]'); if (!h) return false; var r = h.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; } catch (e) { return false; } } },
      { id: 'yeni-proje-sablon', bolum: 'Proje', kim: 'duman', poz: 'goster', tur: 'eylem', metin: 'Yeni proje açarken bir şablon seçersin: Boş, Görsel roman, Sesli kitap ya da Seçimli hikâye. Bir şablon kartına dokun; sonra Vazgeç ile çıkacağız, projen aynı kalacak.', gorev: 'Bir şablon seç', hedef: 'css:[data-np-tpl="bos"]', ipucu: { kim: 'duman', metin: 'Vazgeç pencereyi kapatır, projen silinmez.' }, hazirla: sablonHazirla, bitti: function () { try { var d = document.querySelector('.p3-np-dlg'); if (!d) return false; var s = d.querySelector('[data-np-tpl].on'); return !!(s && sablon0 !== null && s.getAttribute('data-np-tpl') !== sablon0); } catch (e) { return false; } } },
      { id: 'kipler', bolum: 'Yaz', kim: 'ayaz', poz: 'anlat', hedef: 'kipler', tur: 'bilgi', metin: "Burası editör. Üç çalışma kipin var: Yaz'da metni yazarsın, Akış'ta dalları görürsün, Sahne'de ekranı düzenlersin. Soldaki liste sahnelerin; oyunun her bölümü bir sahne.", telefonMetin: 'Kendi oyununu yazdığın yerdesin. Sahnelerin bu panelde; oyunun her bölümü bir sahne.', hazirla: kiplerHazirla },
      { id: 'sahne-adi', bolum: 'Yaz', kim: 'ayaz', poz: 'goster', hedef: 'sahne-adi', tur: 'eylem', metin: 'Önce sahnene bir ad ver. Başlığa tıkla ve yaz.', gorev: 'Sahnenin adını değiştir (ör. Terk edilmiş istasyon)', gosterim: { eylem: 'yaz', metin: 'Terk edilmiş istasyon' }, bitti: function () { var s = bs(); return !!(s && s.title && s.title.trim() && s.title !== 'Başlangıç'); } },
      { id: 'yeni-blok-narr', bolum: 'Yaz', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem', metin: 'Şimdi ilk satırını yaz. Anlatım, oyuncunun okuyacağı betimlemedir.', gorev: "Bir anlatım satırı yaz ve Enter'a bas", gosterim: { eylem: 'yaz', metin: 'İstasyon sessizdi.' }, ipucu: { kim: 'duman', metin: 'Satıra / yazarsan ekleyebileceğin her şeyi görürsün.' }, bitti: function () { var s = bs(); return !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'narr' && b.text && b.text.trim(); })); } },
      { id: 'arka-plan', bolum: 'Yaz', kim: 'ayaz', poz: 'goster', hedef: function () { try { return (typeof U !== 'undefined' && U.sel && U.sel.k === 'scene') ? 'arka-plan-sec' : 'arka-plan'; } catch (e) { return 'arka-plan'; } }, yer: 'sag', tur: 'eylem', metin: "Oyuncu nerede? Arka plan çipine dokun, sonra Denetçi'den bir görsel seç.", gorev: 'Bir arka plan seç', bitti: function () { var s = bs(); return !!(s && s.bg); } },
      { id: 'karakterler', bolum: 'Yaz', kim: 'duman', poz: 'selam', hedef: function () { try { return pg('karakter') ? 'karakter-yeni' : 'karakterler'; } catch (e) { return 'karakterler'; } }, tur: 'eylem', metin: "Hikâyede biri konuşmalı. Karakterler'e gir ve yeni bir karakter oluştur.", gorev: 'Yeni bir karakter oluştur', bitti: function () { try { return typeof S !== 'undefined' && !!S.characters && Object.keys(S.characters).length > 0; } catch (e) { return false; } } },
      { id: 'karakter-ad', bolum: 'Yaz', kim: 'duman', poz: 'goster', hedef: 'karakter-ad', tur: 'eylem', metin: 'Ona bir ad ver. Oyuncu bu adı konuşma kutusunda görecek.', gorev: 'Karakterin adını değiştir', gosterim: { eylem: 'yaz', metin: 'Kaplan' }, bitti: function () { try { if (typeof S === 'undefined' || !S.characters) return false; var ids = Object.keys(S.characters); if (!ids.length) return false; var ilk = S.characters[ids[0]], ad = ilk && ilk.name ? String(ilk.name).trim() : ''; return !!ad && ad !== 'Yeni karakter'; } catch (e) { return false; } } },
      { id: 'yeni-blok-line', bolum: 'Yaz', kim: 'ayaz', poz: 'goster', hedef: 'yeni-blok', tur: 'eylem', metin: 'Karakterini konuştur. Yeni satırda konuşanı seç ve repliğini yaz.', gorev: 'Bir konuşma satırı yaz', gosterim: { eylem: 'yaz', metin: 'Fener söndü mü?' }, ipucu: function () { try { return pg('karakter') ? { kim: 'duman', metin: "Üstteki Yaz'a dokunup geri dön." } : null; } catch (e) { return null; } }, hazirla: function () { goGuvenli('yaz'); }, bitti: function () { var s = bs(); return !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'line' && b.text && b.text.trim(); })); } },
      { id: 'satir-otomatik', bolum: 'Yaz', kim: 'ayaz', poz: 'anlat', hedef: 'satir-otomatik', yer: 'sag', tur: 'eylem', metin: "Satırların kendiliğinden ilerlemesini de ayarlayabilirsin. Denetçi'deki Oynatım bölümüne bu satır için bir saniye yaz; oyuncu tıklamadan sıradaki satıra geçilir.", telefonMetin: "Satırların kendiliğinden ilerlemesini de ayarlayabilirsin. Denetçi'deki Oynatım bölümüne bir saniye yaz.", gorev: 'Bu satıra otomatik ilerleme süresi yaz (ör. 1.2)', gosterim: { eylem: 'yaz', metin: '1.2' }, ipucu: { kim: 'duman', metin: 'Süre boş kalırsa satır tıklamayı bekler; seçim varsa oyun yine de durur. Sağdaki Önizleme kartı da satırını canlı gösterir.' }, hazirla: satiriSec, bitti: function () { var s = bs(); return !!(s && s.blocks && s.blocks.some(function (b) { return (b.t === 'line' || b.t === 'narr') && typeof b.auto === 'number' && b.auto > 0; })); } },
      { id: 'yeni-blok-choice', bolum: 'Dallan', kim: 'duman', poz: 'goster', hedef: function () { var s = bs(), secimVar = !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'choice'; })); if (secimVar) return 'secim-blok'; if (isTelefon() && hedefBul('secim-ekle')) return 'secim-ekle'; return 'yeni-blok'; }, yer: 'sag', tur: 'eylem', metin: 'Oyuncuya söz hakkı verelim. Bir seçim ekle ve iki seçenek yaz.', gorev: function () { var s = bs(), secimVar = !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'choice'; })); return secimVar ? 'İki seçeneğe de bir metin yaz' : 'Bir seçim ekle ve iki seçenek yaz'; }, ipucu: function () { var s = bs(), secimVar = !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'choice'; })); if (secimVar) return null; if (isTelefon()) return null; return { kim: 'duman', metin: "Satıra / yaz ve Seçim'i seç." }; }, hazirla: function () {
        var s = bs(), secimVar = !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'choice'; }));
        if (!isTelefon() || secimVar) { goGuvenli('yaz'); return; }
        try {
          if (typeof A !== 'undefined' && A && typeof A.dkCloseSheet === 'function') A.dkCloseSheet();
          else telefonSayfasiniKapatGerekirse();
        } catch (e) { }
        try {
          if (typeof U !== 'undefined') { U.sel = { k: 'scene', id: U.scene }; if (typeof render === 'function') render(); }
        } catch (e) { }
      }, bitti: function () { var s = bs(); return !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'choice' && (b.options || []).filter(function (o) { return o.text && o.text.trim(); }).length >= 2; })); } },
      { id: 'yeni-sahne', bolum: 'Dallan', kim: 'ayaz', poz: 'goster', hedef: 'yeni-sahne', tur: 'eylem', metin: 'Her seçenek bir yere gitmeli. Yeni bir sahne oluştur.', gorev: 'Yeni bir sahne oluştur', ipucu: { kim: 'duman', metin: "Ekranın altında 'Yeni sahne eklendi' bildirimi görürsün." }, hazirla: panelHazirla('sahneler'), bitti: function () { try { return typeof S !== 'undefined' && !!S.scenes && Object.keys(S.scenes).length >= 2; } catch (e) { return false; } } },
      { id: 'sorunlar', bolum: 'Dallan', kim: 'duman', poz: 'dusun', hedef: 'sorunlar', tur: 'bilgi', metin: 'Alttaki uyarıya bak: yeni sahnene giden bir yol yok. Hadi düzeltelim.', telefonMetin: 'Sorunlar sekmesine bak: yeni sahnene giden bir yol yok. Hadi düzeltelim.' },
      { id: 'secenek-hedef', bolum: 'Dallan', kim: 'ayaz', poz: 'goster', hedef: 'secenek-hedef', yer: 'sag', tur: 'eylem', metin: 'Seçeneklerden birinin hedefine tıkla ve yeni sahneyi seç.', gorev: 'Bir seçeneğin hedefini yeni sahneye ayarla', hazirla: function () {
        goGuvenli('yaz');
        try {
          if (typeof S !== 'undefined' && S.scenes && S.scenes[S.start] && typeof U !== 'undefined') {
            U.scene = S.start;
            var l = null;
            try { if (typeof lastLine === 'function') l = lastLine(S.start); } catch (e) { }
            U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: S.start };
          }
          if (typeof render === 'function') render();
        } catch (e) { }
      }, bitti: function () {
        var s = bs();
        try {
          return !!(s && s.blocks && s.blocks.some(function (b) {
            return b.t === 'choice' && (b.options || []).some(function (o) { return o.to && o.to !== S.start && !!S.scenes[o.to]; });
          }));
        } catch (e) { return false; }
      } },
      { id: 'kip-akis', bolum: 'Gör', kim: 'duman', poz: 'goster', hedef: 'kip-akis', tur: 'eylem', metin: "Hikâyeni kuşbakışı görmek ister misin? Akış'a geç. Her kutu bir sahne, oklar oyuncunun gidebileceği yollar; kutuları sürükleyerek yerleştirebilirsin. Ok gelmeyen sahneye oyuncu hiç varamaz.", gorev: 'Akış kipine geç', bitti: function () { return pg('akis'); } },
      { id: 'kip-sahne', bolum: 'Gör', kim: 'duman', poz: 'goster', hedef: 'kip-sahne', tur: 'eylem', metin: "Sahne kipinde oyuncunun ekranda ne göreceğini düzenlersin. Arka plan ve konuşma kutusu burada; karakter resimlerin de görünür.", gorev: 'Sahne kipine geç', bitti: function () { return pg('sahne'); } },
      { id: 'oyna', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem', metin: "Sıra en güzel kısımda. Oyna penceresi açılır; satırlar diyalog kutusunda görünür. Oyna'ya bas ve oyununu dene.", gorev: "Oyna'ya bas", bitti: function () { try { return (typeof panelGorunur === 'function' && panelGorunur('oyna')) || (typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay))); } catch (e) { return false; } } },
      { id: 'oyun-secimi', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem', metin: 'Seçimini yap ve hikâyenin seni nereye götürdüğünü gör.', gorev: 'Bir seçim yap', ipucu: { kim: 'duman', metin: 'Fareyle tıklayabilir ya da 1-9 tuşlarıyla seçim yapabilirsin; Enter da ilerletir.' }, bekleme: 2500, bitti: function () { return !!(Y.secimYapildiMi && Y.secimYapildiMi()); } }
    ]
  };
})());
