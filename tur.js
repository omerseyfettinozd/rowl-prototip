/* Öğretici tur motoru (çok dersli). Tam ekran SVG örtü + delik, yüzen kart.
   Bağımlılıklar korunur: MASKOT (maskotlar.js) ve proje açıcılar yoksa da motor çalışır;
   hedef öğesi yoksa adım "hedef yok" davranışına düşer. */
(function () {
  'use strict';

  var ANAHTAR = 'rowl-dersler';
  var ESKI_ANAHTAR = 'rowl-tur';
  var DERS_ONCEKI_DUZEN_KEY = 'rowl-ders-onceki-duzen';
  var DERS_ONCEKI_DUZEN_DERS_KEY = 'rowl-ders-onceki-duzen-ders';
  var DERS_ID_BIRINCI = 'd01-ilk-oyun';
  var SEVIYELER = [
    { seviye: 1, ad: 'Temel', rozet: 'Önerilen' },
    { seviye: 2, ad: 'Hikâyeni güzelleştir' },
    { seviye: 3, ad: 'Ustalık', rozet: 'İsteğe bağlı' },
    { seviye: 4, ad: 'Oyun türleri', rozet: 'İsteğe bağlı' }
  ];
  /* Sözleşme tablosundan katalog: ders dosyası yüklendiğinde kendi alanları önceliklidir. */
  var KATALOG = [
    { id: 'd01-ilk-oyun', seviye: 1, sira: 1, baslik: 'Editörü tanı, ilk satırın', ozet: 'Ekranın dört bölümünü tanı, sahnene ad ver ve ilk satırlarını yaz.', sure: 5, proje: 'bos' },
    { id: 't02-karakter', seviye: 1, sira: 2, baslik: 'Karakter konuşsun', ozet: 'Bir karakter oluştur, adını ve rengini seç, sonra onu konuştur.', sure: 5, proje: 'hikaye' },
    { id: 't03-sahneler', seviye: 1, sira: 3, baslik: 'Sahneler ve Akış', ozet: 'İkinci bir sahne aç, ilk sahneni ona bağla ve Akış’ta yolu gör.', sure: 6, proje: 'hikaye' },
    { id: 't04-secim', seviye: 1, sira: 4, baslik: 'Oyuncuya seçim sun', ozet: 'Bir seçim ekle, iki seçenek yaz, her birini kendi sahnesine bağla.', sure: 6, proje: 'hikaye' },
    { id: 't05-oyna', seviye: 1, sira: 5, baslik: 'Oyna, geri al, kaydet', ozet: 'Oyununu oyuncu gibi dene, bir değişikliği geri al ve projeni kaydet.', sure: 5, proje: 'hikaye' },
    { id: 't06-pencereler', seviye: 1, sira: 6, baslik: 'Pencereleri yönet', ozet: 'Pencereler menüsünden pencere aç ve kapat, Ctrl+K ile ara, düzeni tek tıkla toparla.', sure: 5, proje: 'hikaye' },
    { id: 'o01-varliklar', seviye: 2, sira: 1, baslik: 'Arka plan ve varlıklar', ozet: 'Bir sahnenin arka planını Varlıklar penceresinden değiştir ve önizlemede gör.', sure: 5, proje: 'hikaye' },
    { id: 'o02-sahne', seviye: 2, sira: 2, baslik: 'Sahneyi düzenle', ozet: 'Sahneye metin nesnesi ekle, taşı, büyüt ve sahnede oynat.', sure: 6, proje: 'hikaye' },
    { id: 'o03-ses', seviye: 2, sira: 3, baslik: 'Ses ve müzik', ozet: 'Sahneye müzik seç, bir satıra ses efekti ekle ve oyunda dinle.', sure: 6, proje: 'hikaye' },
    { id: 'o04-degisken', seviye: 2, sira: 4, baslik: 'Değişkenler ve koşullar', ozet: 'Bir değişken oluştur, seçimde değiştir ve koşulla hikâyeyi yönlendir.', sure: 8, proje: 'hikaye' },
    { id: 'o05-oyuncu-arayuzu', seviye: 2, sira: 5, baslik: 'Oyuncunun ekranı', ozet: 'Başlık ekranının yazısını ve rengini değiştir, seçim düğmelerini düzenle.', sure: 6, proje: 'hikaye' },
    { id: 'o06-sonlar-kayit', seviye: 2, sira: 6, baslik: 'Sonlar ve kayıt', ozet: 'Bir sahneyi son olarak işaretle; oyunda kaydet, sona ulaş, kaydı yükle.', sure: 7, proje: 'hikaye' },
    { id: 'o07-yayimla', seviye: 2, sira: 7, baslik: 'Yayımla', ozet: 'Sorunlar listesinden bir hatayı düzelt, web için derle ve bağlantıyı al.', sure: 7, proje: 'hikaye' },
    { id: 'u01-animasyon', seviye: 3, sira: 1, baslik: 'Animasyon: kısa bir hareket', ozet: 'Karakterine zıplama hareketi yap, ana karesini büyüt ve bir satırda oynat.', sure: 6, proje: 'hikaye' },
    { id: 'u02-ifadeler', seviye: 3, sira: 2, baslik: 'İfadeler ve katmanlar', ozet: 'Var olan ifadeden yeni bir ifade yap, yüz katmanını değiştir ve bir replikte kullan.', sure: 5, proje: 'hikaye' },
    { id: 'u03-kamera-gecis', seviye: 3, sira: 3, baslik: 'Kamera ve sahne geçişi', ozet: 'İlk sahnene kamera ekle, yakınlaştır, geçiş türünü seç ve oyunda gör.', sure: 5, proje: 'hikaye' },
    { id: 'u04-zengin-metin', seviye: 3, sira: 4, baslik: 'Zengin metin: sözcüğü öne çıkar', ozet: 'Bir sözcüğü kalın, renkli ve dalgalı yap; önizlemede ve oyunda gör.', sure: 5, proje: 'hikaye' },
    { id: 'u05-ses-mikser', seviye: 3, sira: 5, baslik: 'Ortam sesi ve mikser', ozet: 'Sahneye döngülü bir ortam sesi ekle, mikserde dengesini kur ve önizle.', sure: 5, proje: 'hikaye' },
    { id: 'u06-liste-degisken', seviye: 3, sira: 6, baslik: 'Liste değişkeni: topladıkların', ozet: 'Bir liste değişkeni aç, bir seçimle listeye öğe ekle ve oyunda listenin dolduğunu gör.', sure: 6, proje: 'hikaye' },
    { id: 'u07-sablon', seviye: 3, sira: 7, baslik: 'Şablonla hızlı sahne', ozet: 'Bir sahneyi şablon olarak kaydet ve şablondan tek tıkla yeni sahne ekle.', sure: 5, proje: 'hikaye' },
    { id: 'u08-blok-betik', seviye: 3, sira: 8, baslik: 'Blok betik: kod yazmadan', ozet: 'Blokları dizerek bir kural yaz: değişken yetmezse oyuncuya bildirim göster.', sure: 6, proje: 'hikaye' },
    { id: 'u09-lua', seviye: 3, sira: 9, baslik: 'Lua betik: ilk satırın ve ilk hatan', ozet: 'Lua ile bir satır yaz, çalıştır, bilerek hata yapıp hata kutusunu oku ve düzelt.', sure: 6, proje: 'hikaye' },
    { id: 'u10-surumler', seviye: 3, sira: 10, baslik: 'Sürümler: geri dönüş yolu', ozet: 'Anlık görüntü al, bir şeyi değiştir ve eski hâle tek tıkla geri dön.', sure: 5, proje: 'hikaye' },
    { id: 'u11-ceviri', seviye: 3, sira: 11, baslik: 'Çeviri: hikâyen başka dilde', ozet: 'Yeni bir dil ekle, ilk satırı çevir ve oyunda o dili seçip gör.', sure: 6, proje: 'hikaye' },
    { id: 'u12-git', seviye: 3, sira: 12, baslik: 'Takımla çalışma: gönder ve al', ozet: 'Değişikliğini gönder, takım arkadaşının değişikliğini al ve oyununda gör.', sure: 6, proje: 'hikaye' },
    { id: 'u13-yardimci', seviye: 3, sira: 13, baslik: 'Yardımcı: özet ve seçenek önerisi', ozet: 'Yardımcıya sahneni özetlet, bir satıra seçenek önert ve öneriyi tek tıkla ekle.', sure: 5, proje: 'hikaye' },
    { id: 'u14-oyuncu-test', seviye: 3, sira: 14, baslik: 'Oyuncu gözüyle dene', ozet: 'Oyunu oyuncu gibi oyna: hızlı kaydet, hızlı yükle ve geçmişe bak.', sure: 5, proje: 'hikaye' },
    { id: 'u15-editor-ayar', seviye: 3, sira: 15, baslik: 'Editörü kendine göre ayarla', ozet: 'Temayı, ölçeği ve dili seç, kendi pencere düzenini kaydet.', sure: 5, proje: 'hikaye' },
    { id: 'u16-muzik-odasi', seviye: 3, sira: 16, baslik: 'Müzik odası ve bölümler', ozet: 'Oyuncunun dinleyebileceği bir müzik odası kur ve hikâyeni bölümlere ayır.', sure: 5, proje: 'hikaye' },
    { id: 'y01-sablon-ornek', seviye: 4, sira: 1, baslik: 'Hazır şablonla başla', ozet: 'Çalışan bir şablondan yeni proje aç, örnek projelere göz at ve Hikâyem\'e geri dön.', sure: 4, proje: 'hikaye' },
    { id: 'y02-noktala-envanter', seviye: 4, sira: 2, baslik: 'Noktala-tıkla ve envanter', ozet: 'Eşya tanımla, sahnedeki bir nesneyi tıklanabilir yap ve eşyayı oyuncunun çantasına koy.', sure: 6, proje: 'hikaye' },
    { id: 'y03-harita-isim', seviye: 4, sira: 3, baslik: 'Harita ve oyuncudan isim alma', ozet: 'Oyuncuya adını sor, yazdığını değişkende sakla ve haritadan yer seçtirip sahneyi değiştir.', sure: 6, proje: 'hikaye' },
    { id: 'y04-telefon-mesaj', seviye: 4, sira: 4, baslik: 'Telefon mesajlaşma oyunu', ozet: 'Hikâyene telefon mesajı ekle; oyuncu balonu görsün, cevabı telefondan seçsin.', sure: 6, proje: 'hikaye' },
    { id: 'y05-zamanli-mini', seviye: 4, sira: 5, baslik: 'Zamanlı seçim ve hızlı tepki', ozet: 'Seçime süre ver, süre dolunca varsayılanı seçtir; araya hızlı tepki ekle.', sure: 6, proje: 'hikaye' },
  ];
  var KART_GENISLIK = 340, KORNER_GENISLIK = 300, GAP = 12, KENAR = 8, DOLGU = 6;
  var mqTelefon = window.matchMedia('(max-width: 760px)');
  var mqTelefonYatay = window.matchMedia('(max-height: 500px) and (orientation: landscape)');
  var isTelefon = function () { return mqTelefon.matches || mqTelefonYatay.matches; };
  var azaltHareket = function () {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');
  };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  var ico = function (ad, boyut) {
    try { if (typeof ic === 'function') return ic(ad, boyut || 14); } catch (e) { }
    var yollar = {
      check: '<path d="M3.5 8.5l3 3 6-7"/>',
      close: '<path d="M4 4l8 8M12 4l-8 8"/>',
      chev: '<path d="M6 3.5L10.5 8 6 12.5"/>'
    };
    return '<svg width="' + (boyut || 14) + '" height="' + (boyut || 14) + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (yollar[ad] || '') + '</svg>';
  };
  var maskotHtml = function (kim, poz, boyut, secenek) {
    var svg = '';
    try {
      if (window.MASKOT && typeof window.MASKOT.svg === 'function') svg = window.MASKOT.svg(kim, poz, boyut, secenek || {});
    } catch (e) { svg = ''; }
    if (svg && String(svg).trim()) return svg;
    return '<span class="tur-maskot-yer" style="width:' + boyut + 'px;height:' + boyut + 'px" aria-hidden="true"></span>';
  };
  var bs = function () {
    try { return (typeof S !== 'undefined' && S.scenes && S.scenes[S.start]) || null; } catch (e) { return null; }
  };
  var bosProjeAc = function (ad) {
    try {
      if (typeof window.ROWL_BOS_PROJE === 'function') window.ROWL_BOS_PROJE(ad || 'İlk oyunum', 'bos');
    } catch (e) { }
  };
  /* --- Hikâyem kaydı ve bulma yardımcıları (Sürüm 2, A) --- */
  var ilkKartNotuMetni = '', ilkKartNotuAdim = null;
  var ilkKartNotuAyarla = function (metin) { ilkKartNotuMetni = metin ? String(metin) : ''; ilkKartNotuAdim = null; };
  var hikayeKaydiOku = function () {
    try {
      if (typeof window.ROWL_HIKAYEM_OKU === 'function') { var k = window.ROWL_HIKAYEM_OKU(); if (k) return k; }
      var kayit = JSON.parse(localStorage.getItem('rowl-hikayem') || 'null');
      if (kayit && kayit.project && kayit.scenes && typeof kayit.scenes === 'object') return kayit;
    } catch (e) { }
    return null;
  };
  var hikayeKaydiVar = function () { return !!hikayeKaydiOku(); };
  var hikayeKaydet = function (zorla) {
    try {
      if (typeof S === 'undefined' || !S || !S.project || typeof S.project !== 'object') return false;
      if (!zorla && !S.project.hikayem) return false;
      if (typeof window.ROWL_HIKAYEM_KAYDET === 'function') return !!window.ROWL_HIKAYEM_KAYDET(!!zorla);
      S.project.hikayem = true;
      S.project.hikayemTime = Date.now();
      localStorage.setItem('rowl-hikayem', JSON.stringify(S));
      return true;
    } catch (e) { return false; }
  };
  var hikayeIsaretliMi = function () { try { return !!(typeof S !== 'undefined' && S.project && S.project.hikayem); } catch (e) { return false; } };
  var hikayeDersiMi = function (ders) { return !!(ders && (ders.id === DERS_ID_BIRINCI || ders.proje === 'hikaye')); };
  var hikayeKaydetBitis = function (ders) {
    try {
      if (!hikayeIsaretliMi() && !hikayeDersiMi(ders)) return false;
      /* Y1: ders sırasında Hikâyem dışı bir proje (şablon, örnek) açıksa Hikâyem kaydının üstüne yazma. */
      if (!hikayeIsaretliMi() && ders && ders.id !== DERS_ID_BIRINCI && ders.proje === 'hikaye' && hikayeKaydiVar()) return false;
      if (typeof S !== 'undefined' && S.project) S.project.hikayem = true;
      return hikayeKaydet(true);
    } catch (e) { return false; }
  };
  var yeniKimlik = function (onEk) {
    try { if (typeof nid === 'function') return nid(onEk); } catch (e) { }
    return String(onEk || 'id') + Date.now().toString(36) + Math.floor(Math.random() * 9999);
  };
  var ozellikEkle = function (nesne, ad, deger) {
    if (!nesne || !ad) return nesne;
    try {
      if (!Object.prototype.hasOwnProperty.call(nesne, ad)) Object.defineProperty(nesne, ad, { value: deger, enumerable: false, configurable: true, writable: true });
    } catch (e) { try { if (nesne[ad] === undefined) nesne[ad] = deger; } catch (e2) { } }
    return nesne;
  };
  var sahneNesnesi = function (id) {
    try {
      if (typeof S === 'undefined' || !S.scenes || !S.scenes[id]) return null;
      return ozellikEkle(S.scenes[id], 'id', id);
    } catch (e) { return null; }
  };
  var ilkSahne = function () {
    try {
      if (typeof S === 'undefined' || !S.scenes) return null;
      var id = (S.start && S.scenes[S.start]) ? S.start : Object.keys(S.scenes)[0];
      return id ? sahneNesnesi(id) : null;
    } catch (e) { return null; }
  };
  var sahneler = function () {
    var out = [], gorulen = {}, i, j;
    try {
      if (typeof S === 'undefined' || !S.scenes) return out;
      var ekle = function (id) { if (id && S.scenes[id] && !gorulen[id]) { gorulen[id] = true; out.push(sahneNesnesi(id)); } };
      if (Array.isArray(S.chapters)) {
        for (i = 0; i < S.chapters.length; i++) {
          var liste = (S.chapters[i] && Array.isArray(S.chapters[i].scenes)) ? S.chapters[i].scenes : [];
          for (j = 0; j < liste.length; j++) ekle(liste[j]);
        }
      }
      Object.keys(S.scenes).forEach(ekle);
    } catch (e) { }
    return out;
  };
  var ilkKarakter = function () {
    try {
      if (typeof S === 'undefined' || !S.characters) return null;
      var id = Object.keys(S.characters)[0];
      return id ? ozellikEkle(S.characters[id], 'id', id) : null;
    } catch (e) { return null; }
  };
  var karakterler = function () {
    var out = [];
    try {
      if (typeof S === 'undefined' || !S.characters) return out;
      Object.keys(S.characters).forEach(function (id) { out.push(ozellikEkle(S.characters[id], 'id', id)); });
    } catch (e) { }
    return out;
  };
  var secimBloklari = function () {
    var out = [];
    try {
      sahneler().forEach(function (sahne) {
        if (!sahne || !Array.isArray(sahne.blocks)) return;
        var sahneId = sahne.id;
        sahne.blocks.forEach(function (b) {
          if (b && b.t === 'choice') { ozellikEkle(b, 'sceneId', sahneId); ozellikEkle(b, 'sahneId', sahneId); out.push(b); }
        });
      });
    } catch (e) { }
    return out;
  };
  var degiskenler = function () {
    try { return (typeof S !== 'undefined' && Array.isArray(S.vars)) ? S.vars : []; } catch (e) { return []; }
  };
  var hizliHikaye = function () {
    try {
      if (typeof S === 'undefined' || !S || !S.scenes || typeof S.scenes !== 'object') return null;
      if (!S.project || typeof S.project !== 'object') S.project = { name: 'İlk oyunum' };
      if (!S.characters || typeof S.characters !== 'object') S.characters = {};
      if (!Array.isArray(S.vars)) S.vars = [];
      var ornekIfadeler = function () {
        try {
          if (typeof SEED !== 'undefined' && SEED && SEED.characters && SEED.characters.nuri && Array.isArray(SEED.characters.nuri.exprs) && SEED.characters.nuri.exprs.length) return JSON.parse(JSON.stringify(SEED.characters.nuri.exprs));
        } catch (e) { }
        return [{ id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' }];
      };
      var laleId = null, lale = null;
      Object.keys(S.characters).forEach(function (k) { if (!lale && S.characters[k] && String(S.characters[k].name || '').trim() === 'Lale') { laleId = k; lale = S.characters[k]; } });
      if (!lale) {
        laleId = S.characters.lale ? yeniKimlik('lale') : 'lale';
        lale = { name: 'Lale', role: 'genç gezgin', exprs: ornekIfadeler(), anims: [] };
        S.characters[laleId] = lale;
      } else {
        if (!Array.isArray(lale.exprs) || !lale.exprs.length) lale.exprs = ornekIfadeler();
        if (!Array.isArray(lale.anims)) lale.anims = [];
      }
      ozellikEkle(lale, 'id', laleId);
      var startId = (S.start && S.scenes[S.start]) ? S.start : Object.keys(S.scenes)[0];
      if (!startId) { startId = 's1'; S.scenes[startId] = { title: 'Başlangıç', bg: null, x: 60, y: 120, blocks: [] }; }
      if (!S.start || !S.scenes[S.start]) S.start = startId;
      var start = sahneNesnesi(startId);
      if (!Array.isArray(start.blocks)) start.blocks = [];
      if (!start.blocks.length) start.title = 'Başlangıç';
      if (!start.bg && !start.bgUrl) start.bg = 'town';
      var hedefSahneKur = function (id, baslik, x, y, metin, bg) {
        var sc = S.scenes[id] || null;
        if (!sc) Object.keys(S.scenes).forEach(function (k) { if (!sc && S.scenes[k] && S.scenes[k].title === baslik) { id = k; sc = S.scenes[k]; } });
        if (!sc) {
          sc = { title: baslik, bg: bg || null, x: x, y: y, blocks: [{ id: yeniKimlik('b'), t: 'narr', text: metin }] };
          S.scenes[id] = sc;
        } else {
          if (!Array.isArray(sc.blocks)) sc.blocks = [];
          if (bg && !sc.bg && !sc.bgUrl) sc.bg = bg;
          var varMi = sc.blocks.some(function (b) { return b && b.t === 'narr' && b.text && String(b.text).trim(); });
          if (!varMi) sc.blocks.push({ id: yeniKimlik('b'), t: 'narr', text: metin });
        }
        ozellikEkle(sc, 'id', id);
        return { id: id, nesne: sc };
      };
      var h1 = hedefSahneKur('s-hizli-orman', 'Orman yolu', 420, 40, 'Ağaçların arasından ince bir yol geçiyor. Kuşlar uzaktan ötüyor.', 'hills');
      var h2 = hedefSahneKur('s-hizli-gol', 'Göl kıyısı', 420, 330, 'Gölün üstünde sabah sisi dağılıyor. Suda küçük halkalar beliriyor.', 'cliff_dry');
      if (!Array.isArray(S.chapters) || !S.chapters.length) S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [] }];
      var bolum = S.chapters[0];
      if (!bolum || typeof bolum !== 'object') { bolum = { id: 'c1', name: '1. Bölüm', scenes: [] }; S.chapters[0] = bolum; }
      if (!Array.isArray(bolum.scenes)) bolum.scenes = [];
      [startId, h1.id, h2.id].forEach(function (sid) { if (bolum.scenes.indexOf(sid) < 0) bolum.scenes.push(sid); });
      var narrMetni = 'Sabah ışığı küçük istasyona vuruyor. Lale, eski defterin sayfalarını karıştırıyor.';
      var narrVar = start.blocks.some(function (b) { return b && b.t === 'narr' && b.text === narrMetni; });
      if (!narrVar) start.blocks.push({ id: yeniKimlik('b'), t: 'narr', text: narrMetni });
      var ilkIfade = (lale.exprs && lale.exprs[0] && lale.exprs[0].id) ? lale.exprs[0].id : 'sakin';
      var satirVar = start.blocks.some(function (b) { return b && b.t === 'line' && b.who === laleId; });
      if (!satirVar) start.blocks.push({ id: yeniKimlik('b'), t: 'line', who: laleId, face: ilkIfade, pos: 'orta', text: 'Bugün hangi yoldan gideceğime karar vermeliyim.' });
      var mevcutSecim = null;
      var secimHazir = start.blocks.some(function (b) {
        if (!b || b.t !== 'choice' || !Array.isArray(b.options)) return false;
        var hedefler = {}, sayi = 0;
        b.options.forEach(function (o) { if (o && o.to && S.scenes[o.to] && o.to !== startId && !hedefler[o.to]) { hedefler[o.to] = true; sayi++; } });
        if (sayi >= 2) mevcutSecim = b;
        return sayi >= 2;
      });
      var secimBlok = mevcutSecim;
      if (!secimHazir) {
        secimBlok = { id: yeniKimlik('b'), t: 'choice', options: [{ text: 'Orman yoluna git', to: h1.id }, { text: 'Göl kıyısına git', to: h2.id }] };
        start.blocks.push(secimBlok);
      }
      S.project.hikayem = true;
      try {
        if (typeof U !== 'undefined' && U) { U.scene = startId; U.sel = secimBlok ? { k: 'block', id: secimBlok.id } : { k: 'scene', id: startId }; }
      } catch (e) { }
      hikayeKaydet(true);
      try { if (typeof render === 'function') render(); } catch (e) { }
      return ilkSahne();
    } catch (e) { return null; }
  };
  var hikayeAcVeyaKur = function () {
    var bilgi = { hizli: false, acildi: false };
    try {
      if (hikayeIsaretliMi() && hikayeKaydiVar()) return bilgi;
      if (hikayeKaydiVar()) {
        var acildi = false;
        try { if (typeof window.ROWL_HIKAYEM_AC === 'function') acildi = !!window.ROWL_HIKAYEM_AC(); } catch (e) { acildi = false; }
        if (acildi) { bilgi.acildi = true; return bilgi; }
        try {
          var kayit = hikayeKaydiOku();
          if (kayit) {
            var projeler = Array.isArray(S.projects) ? S.projects : null;
            for (var k in S) { if (Object.prototype.hasOwnProperty.call(S, k)) delete S[k]; }
            Object.assign(S, JSON.parse(JSON.stringify(kayit)));
            if (projeler) S.projects = projeler;
            if (S.project) S.project.hikayem = true;
            try {
              if (typeof U !== 'undefined' && U && S.scenes) {
                var ilkId = (S.start && S.scenes[S.start]) ? S.start : Object.keys(S.scenes)[0];
                if (ilkId) { U.scene = ilkId; U.sel = { k: 'scene', id: ilkId }; }
              }
            } catch (e) { }
            try { goGuvenli('yaz'); } catch (e) { }
            bilgi.acildi = true;
            return bilgi;
          }
        } catch (e) { }
      }
      if (hikayeIsaretliMi()) return bilgi;
      bosProjeAc('İlk oyunum');
      hizliHikaye();
      bilgi.hizli = true;
      return bilgi;
    } catch (e) { return bilgi; }
  };
  var dersProjeAc = function (ders) {
    var bilgi = { hizli: false, acildi: false };
    if (!ders || !ders.proje || ders.proje === 'mevcut') return bilgi;
    try {
      if (ders.proje === 'bos') bosProjeAc(ders.projeAd);
      else if (ders.proje === 'ornek' && typeof window.ROWL_ORNEK_PROJE === 'function') window.ROWL_ORNEK_PROJE();
      else if (ders.proje === 'hikaye') {
        bilgi = hikayeAcVeyaKur() || bilgi;
        if (bilgi.hizli) ilkKartNotuAyarla('Senin için küçük bir hikâye kurdum.');
      }
    } catch (e) { }
    return bilgi;
  };
  var kurulumCalistir = function (ders) {
    var not = '';
    try {
      if (ders && typeof ders.gerekli === 'function') { try { ders.gerekli(); } catch (e) { } }
      if (ders && typeof ders.kurulum === 'function') {
        var sonuc = ders.kurulum();
        if (typeof sonuc === 'string') not = sonuc;
        else if (sonuc && typeof sonuc === 'object') not = String(sonuc.metin || sonuc.text || '');
      }
    } catch (e) { }
    return not;
  };
  var dersBaslangicHazirla = function (ders) {
    var bilgi = { hizli: false, acildi: false };
    ilkKartNotuAyarla('');
    try { bilgi = dersProjeAc(ders) || bilgi; } catch (e) { }
    if (!isTelefon()) {
      /* V4-B1: masaüstünde ders varsayılan düzenle başlar; bosArayuz yok sayılır (telefonda eski davranış). */
      try { dersBaslangicDuzeniniHazirla(ders); } catch (e) { }
    } else {
      try { if (ders && ders.bosArayuz && window.DOCK && DOCK.bosBasla) DOCK.bosBasla(); } catch (e) { }
    }
    var hizliNotu = ilkKartNotuMetni;
    var kurulumNotu = kurulumCalistir(ders);
    var parcalar = [];
    if (hizliNotu) parcalar.push(hizliNotu);
    if (kurulumNotu && parcalar.indexOf(kurulumNotu) < 0) parcalar.push(kurulumNotu);
    ilkKartNotuAyarla(parcalar.join(' '));
    return bilgi;
  };

  /* --- V4-B1: ders başlangıç düzeni, panel tabanı ve pencere bütçesi (yalnız masaüstü) --- */
  function dersOncekiDuzeniOku() {
    try {
      var ham = localStorage.getItem(DERS_ONCEKI_DUZEN_KEY);
      if (!ham) return null;
      var v = JSON.parse(ham);
      return (v && typeof v === 'object') ? v : null;
    } catch (e) { return null; }
  }
  function dersOncekiDuzeniSil() {
    try { localStorage.removeItem(DERS_ONCEKI_DUZEN_KEY); } catch (e) { }
    try { localStorage.removeItem(DERS_ONCEKI_DUZEN_DERS_KEY); } catch (e) { }
    dersOncekiDuzenDersi = null;
  }
  function duzenAgacindanPaneller(node, ekle) {
    if (!node) return;
    if (node.type === 'group') {
      (node.tabs || []).forEach(ekle);
    } else if (node.type === 'split') {
      duzenAgacindanPaneller(node.a, ekle);
      duzenAgacindanPaneller(node.b, ekle);
    }
  }
  function layoutAcikPanelleri(lay) {
    var out = [], gorulen = {};
    var ekle = function (pid) { if (pid && !gorulen[pid]) { gorulen[pid] = true; out.push(pid); } };
    if (!lay) return out;
    duzenAgacindanPaneller(lay.tree, ekle);
    (lay.floats || []).forEach(function (f) { if (f) ekle(f.panel); });
    (lay.rail || []).forEach(ekle);
    return out;
  }
  function simdikiCalismaAlani(anlik) {
    var kip = null;
    try { if (window.DOCK && DOCK.ctx && DOCK.ctx.mode) kip = DOCK.ctx.mode; } catch (e) { }
    if (!kip) { try { kip = (typeof U !== 'undefined') ? U.view : null; } catch (e) { } }
    if (kip && anlik && anlik.modes && anlik.modes[kip]) return kip;
    if (kip === 'yaz' || kip === 'akis' || kip === 'sahne') return kip;
    return 'yaz';
  }
  function dersPanelTabaniAl(dersId) {
    dersPanelTabaniDers = dersId || null;
    dersPanelTabaniKipler = {};
    butceUyariSig = '';
    try {
      var anlik = (window.DOCK && typeof DOCK.duzenAnlik === 'function') ? DOCK.duzenAnlik() : null;
      if (!anlik) return;
      var birlesik = [], gorulen = {};
      var ekleBirlesik = function (pid) { if (pid && !gorulen[pid]) { gorulen[pid] = true; birlesik.push(pid); } };
      var modlar = anlik.modes || {};
      Object.keys(modlar).forEach(function (kip) {
        var liste = layoutAcikPanelleri(modlar[kip]);
        dersPanelTabaniKipler[kip] = liste;
        liste.forEach(ekleBirlesik);
      });
      if (anlik.shared) {
        var ortak = layoutAcikPanelleri(anlik.shared);
        dersPanelTabaniKipler.__shared = ortak;
        ortak.forEach(ekleBirlesik);
      }
      dersPanelTabaniKipler.__birlesik = birlesik;
    } catch (e) { }
  }
  function dersEkPanelleriHesapla() {
    if (isTelefon() || !window.DOCK || typeof DOCK.duzenAnlik !== 'function' || !dersPanelTabaniKipler) return [];
    var anlik = null;
    try { anlik = DOCK.duzenAnlik(); } catch (e) { return []; }
    if (!anlik) return [];
    var kip = simdikiCalismaAlani(anlik);
    var ortakMi = !!(DOCK.prefs && DOCK.prefs.sameLayout && anlik.shared);
    var lay = ortakMi ? anlik.shared : ((anlik.modes && anlik.modes[kip]) || anlik.shared || null);
    var acik = layoutAcikPanelleri(lay);
    var taban = ortakMi ? (dersPanelTabaniKipler.__shared || dersPanelTabaniKipler.__birlesik || []) : (dersPanelTabaniKipler[kip] || dersPanelTabaniKipler.__birlesik || []);
    return acik.filter(function (pid) { return taban.indexOf(pid) < 0; });
  }
  function dersPencereButcesiKontrol() {
    /* Alıştırmada kullanıcı serbest: kendi açtığı pencereler bütçeye sayılmaz (ders adımları sayılır). */
    if (isTelefon() || !state.aktif || state.kucuk || modalTip || alistirmaAktif) return;
    var ek = dersEkPanelleriHesapla();
    if (ek.length > 1) {
      var s = null;
      try { s = adim(); } catch (e) { }
      var sig = state.ders + '|' + (s ? (s.id || state.adim) : '') + '|' + ek.slice().sort().join(',');
      if (sig !== butceUyariSig) {
        butceUyariSig = sig;
        console.warn('[tur] pencere bütçesi aşıldı', state.ders, s ? (s.id || null) : null, ek);
      }
    } else {
      butceUyariSig = '';
    }
  }
  function dersEkPanelleriniKapat() {
    var kapatilan = [];
    if (isTelefon() || !window.DOCK || !dersPanelTabaniKipler) { dersBitisEkKapatildi = []; return kapatilan; }
    try {
      dersEkPanelleriHesapla().forEach(function (pid) {
        try {
          if (pid && typeof DOCK.closePanel === 'function') { DOCK.closePanel(pid); kapatilan.push(pid); }
        } catch (e) { }
      });
    } catch (e) { }
    dersBitisEkKapatildi = kapatilan.slice();
    dersPanelTabaniKipler = null;
    dersPanelTabaniDers = null;
    butceUyariSig = '';
    return kapatilan;
  }
  function dersBaslangicDuzeniniHazirla(ders) {
    if (isTelefon() || !ders || !window.DOCK) return;
    var dok = window.DOCK;
    try {
      var oncekiDers = null;
      try { oncekiDers = localStorage.getItem(DERS_ONCEKI_DUZEN_DERS_KEY); } catch (e) { }
      var kayitVar = false;
      try { kayitVar = !!localStorage.getItem(DERS_ONCEKI_DUZEN_KEY); } catch (e) { }
      var ayniDers = (oncekiDers === ders.id || dersOncekiDuzenDersi === ders.id) && kayitVar;
      if (!ayniDers && typeof dok.duzenAnlik === 'function') {
        var anlik = dok.duzenAnlik();
        if (anlik) {
          try { localStorage.setItem(DERS_ONCEKI_DUZEN_KEY, JSON.stringify(anlik)); } catch (e) { }
          try { localStorage.setItem(DERS_ONCEKI_DUZEN_DERS_KEY, ders.id); } catch (e) { }
          dersOncekiDuzenDersi = ders.id;
        }
      }
      if (typeof dok.varsayilanDuzen === 'function') dok.varsayilanDuzen();
      else if (typeof dok.applyPreset === 'function') dok.applyPreset('varsayilan');
      dersPanelTabaniAl(ders.id);
    } catch (e) { }
  }
  var goJetonu = 0; /* panelAc sonrası gecikmeli goGuvenli odağı açılışı ezmesin (telefonda tek panel seçimi) */
  var goGuvenli = function (v) {
    try { if (typeof go === 'function') go(v); } catch (e) { }
    /* Döşeme: çalışma alanına gitmek ana paneli odaklasın (telefonda sekme değişsin ki hedef görünür olsun). */
    try {
      var wsHedef = v === 'yaz' || v === 'akis' || v === 'sahne' || (typeof v === 'string' && v.indexOf('ca-') === 0);
      if (wsHedef && window.DOCK && window.DOCK.openPanel) {
        var jeton = goJetonu;
        window.setTimeout(function () {
          try {
            /* Telefonda tek panel seçimi var: arada panelAc başka panel açtıysa gecikmeli odak onu ezmesin.
               Masaüstünde paneller yan yana yaşar; gecikmeli açılış odak için gerekli, atlanmaz. */
            if (jeton !== goJetonu && window.matchMedia('(max-width:760px)').matches) return;
            var tv = (typeof U !== 'undefined') ? U.view : null;
            if (tv === v && window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(v);
          } catch (e) { }
        }, 0);
      }
    } catch (e) { }
  };
  var panelAc = function (ad) {
    goJetonu++;
    try {
      if (window.DOCK && window.DOCK.openPanel) {
        try {
          var tv0 = (typeof U !== 'undefined') ? U.view : null;
          var ws0 = tv0 === 'yaz' || tv0 === 'akis' || tv0 === 'sahne' || (typeof tv0 === 'string' && tv0.indexOf('ca-') === 0);
          if (!ws0) goGuvenli('yaz');
        } catch (e) { }
        window.DOCK.openPanel(ad);
        return;
      }
    } catch (e) { }
    if (ad === 'karakter' || ad === 'varliklar' || ad === 'animasyon' || ad === 'oyuncu-arayuzu' || ad === 'oyna' || ad === 'onizleme') goGuvenli(ad === 'oyna' ? 'onizleme' : ad);
  };
  /* Dinamik alanlar: hedef/gorev/ipucu/metin bir işlev de olabilir; her okumada çözülür. */
  var alanDeger = function (v) { try { return typeof v === 'function' ? v() : v; } catch (e) { return null; } };
  /* telefonHedef / telefonGorev: telefonda hedef / gorev yerine kullanılır (tanımlıysa; telefonHedef:false = telefonda hedef yok). */
  var hedefAdi = function (s) {
    var h = s ? s.hedef : null;
    if (s && isTelefon() && s.telefonHedef !== undefined) h = s.telefonHedef;
    var v = alanDeger(h); return v ? String(v) : null;
  };
  var gorevMetni = function (s) {
    var g = s ? s.gorev : '';
    if (s && isTelefon() && s.telefonGorev !== undefined && alanDeger(s.telefonGorev)) g = s.telefonGorev;
    var v = alanDeger(g); return v == null ? '' : String(v);
  };
  var ipucuBilgi = function (s) {
    var v = alanDeger(s ? s.ipucu : null);
    if (!v) return null;
    if (typeof v === 'string') return { kim: 'duman', metin: v };
    return v;
  };
  var etkinIpucuBilgi = function (s) {
    try {
      if (ilkKartNotuMetni) {
        if (ilkKartNotuAdim === null) ilkKartNotuAdim = state.adim;
        if (state.adim === ilkKartNotuAdim) return { kim: 'duman', metin: ilkKartNotuMetni };
      }
    } catch (e) { }
    return ipucuBilgi(s);
  };

  var secimYapildi = false;
  var panelHazirla = function (ad) {
    return function () {
      try { if (typeof U !== 'undefined' && U.view === 'projeler') goGuvenli('yaz'); } catch (e) { } /* ca-* çalışma alanları da editördedir */
      panelAc(ad);
    };
  };


  /* --- dersler (çizim anında ROWL_DERSLER okunur, sira'ya göre dizilir) --- */
  function yukluDersler() {
    var liste = [];
    try {
      var ham = Array.isArray(window.ROWL_DERSLER) ? window.ROWL_DERSLER : [];
      var gorulen = {};
      ham.forEach(function (d) {
        if (!d || !d.id || !Array.isArray(d.adimlar)) return;
        gorulen[d.id] = d;
      });
      Object.keys(gorulen).forEach(function (id) { liste.push(gorulen[id]); });
    } catch (e) { liste = []; }
    var katalogSira = {};
    KATALOG.forEach(function (k) { katalogSira[k.id] = k.sira; });
    liste.sort(function (a, b) {
      var sa = typeof a.sira === 'number' ? a.sira : (katalogSira[a.id] || 999);
      var sb = typeof b.sira === 'number' ? b.sira : (katalogSira[b.id] || 999);
      return sa !== sb ? sa - sb : String(a.id).localeCompare(String(b.id));
    });
    return liste;
  }
  function dersBul(id) {
    if (!id) return null;
    var liste = yukluDersler();
    for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i];
    return null;
  }
  function birlesikKatalog() {
    var harita = {}, order = [];
    KATALOG.forEach(function (k) { harita[k.id] = Object.assign({}, k, { yuklu: false }); order.push(k.id); });
    yukluDersler().forEach(function (d) {
      var taban = harita[d.id] || { id: d.id, proje: 'mevcut' };
      if (!harita[d.id]) order.push(d.id);
      harita[d.id] = Object.assign({}, taban, d, { yuklu: true });
    });
    var out = order.map(function (id) { return harita[id]; });
    /* Önce seviye (Temel → Orta → Ustalık → Türler), sonra sıra: sıradaki ders seviyeler arasında atlamasın. */
    out.sort(function (a, b) {
      var va = typeof a.seviye === 'number' ? a.seviye : 9, vb = typeof b.seviye === 'number' ? b.seviye : 9;
      if (va !== vb) return va - vb;
      var sa = typeof a.sira === 'number' ? a.sira : 999, sb = typeof b.sira === 'number' ? b.sira : 999;
      return sa !== sb ? sa - sb : String(a.id).localeCompare(String(b.id));
    });
    return out;
  }
  function ilkYukluDers() { var l = yukluDersler(); return l.length ? l[0] : null; }
  function sonrakiKatalogDersi(dersId) {
    var liste = birlesikKatalog(), i;
    for (i = 0; i < liste.length; i++) if (liste[i].id === dersId) return liste[i + 1] || null;
    return null;
  }
  function aktifDers() { return state.ders ? dersBul(state.ders) : null; }
  function aktifAdimlar() { var d = aktifDers(); return (d && Array.isArray(d.adimlar)) ? d.adimlar : []; }
  function ilkEylemIndeksi(ders) {
    var adimlar = (ders && ders.adimlar) || [];
    for (var i = 0; i < adimlar.length; i++) if (adimlar[i].tur === 'eylem') return i;
    return 0;
  }

  /* --- durum ve kalıcılık --- */
  var ESKI_SURUM = 2;
  var EKLEME_INDEKSI = 6; /* eski v1 kayıtların >=6 adımları +1 kaydırılır (yalnız geçişte). */
  var state = { aktif: false, ders: null, adim: 0, kucuk: false, bitti: false, kapali: false, doneGosterildi: false, varisTamam: false, girisZamani: 0, tamam: {}, alistirmaTamam: {}, kartYeri: 'otomatik', gosterAyar: { '1': true, '2': false, '3': false, '4': false } };
  var buOturumDers = null; /* bu sayfa oturumunda goster() ile başlanmış ders (yenileme ayrımı için) */
  var bekleyenDersId = null; /* ?ders= ile açılıp dosyası henüz yüklenmemiş ders */
  function kayitOku(anahtar) {
    try { var ham = localStorage.getItem(anahtar); return ham ? JSON.parse(ham) : null; } catch (e) { return null; }
  }
  var yuklenen = kayitOku(ANAHTAR);
  var tasimaGerekli = false;
  if (!yuklenen) {
    var eski = kayitOku(ESKI_ANAHTAR);
    if (eski) {
      var eskiAdim = (typeof eski.adim === 'number' && isFinite(eski.adim)) ? Math.floor(eski.adim) : 0;
      var eskiSurum = (typeof eski.v === 'number' && isFinite(eski.v)) ? eski.v : 1;
      if (eskiSurum < ESKI_SURUM && eskiAdim >= EKLEME_INDEKSI) eskiAdim += 1;
      yuklenen = {
        v: 1,
        aktif: eski.bitti ? null : ((typeof eski.adim === 'number') ? DERS_ID_BIRINCI : null),
        adim: eskiAdim,
        kucuk: !!eski.kucuk,
        tamam: eski.bitti ? { 'd01-ilk-oyun': true } : {}
      };
      tasimaGerekli = true;
    }
  }
  if (yuklenen) {
    if (yuklenen.tamam && typeof yuklenen.tamam === 'object') {
      Object.keys(yuklenen.tamam).forEach(function (id) { if (yuklenen.tamam[id]) state.tamam[id] = true; });
    }
    var kayitAlistirma = yuklenen.alistirmaTamam || yuklenen.alistirmalarTamam;
    if (kayitAlistirma && typeof kayitAlistirma === 'object') {
      Object.keys(kayitAlistirma).forEach(function (id) { if (kayitAlistirma[id]) state.alistirmaTamam[id] = true; });
    }
    var kayitGoster = yuklenen.gosterAyar || yuklenen.goster;
    if (kayitGoster && typeof kayitGoster === 'object') {
      Object.keys(kayitGoster).forEach(function (sev) { state.gosterAyar[String(sev)] = !!kayitGoster[sev]; });
    }
    if (yuklenen.kartYeri === 'kosede-sabit' || yuklenen.kartYeri === 'kose' || yuklenen.kartYeri === 'sabit') state.kartYeri = 'kosede-sabit';
    if (typeof yuklenen.aktif === 'string' && yuklenen.aktif) state.ders = yuklenen.aktif;
    if (typeof yuklenen.adim === 'number' && isFinite(yuklenen.adim) && yuklenen.adim >= 0) state.adim = Math.floor(yuklenen.adim);
    state.kucuk = !!yuklenen.kucuk;
    state.kapali = !!yuklenen.kapali;
    if (state.ders && state.tamam[state.ders]) { state.ders = null; state.adim = 0; }
  }

  /* Yalnız durum değişince kaydedilir; beforeunload/pagehide'da bilerek kaydedilmez. */
  var kaydet = function () {
    try {
      var aktifId = (state.ders && !state.tamam[state.ders]) ? state.ders : null;
      var kayit = { v: 1, aktif: aktifId, adim: state.adim, kucuk: !!state.kucuk, tamam: Object.assign({}, state.tamam), alistirmaTamam: Object.assign({}, state.alistirmaTamam), kartYeri: state.kartYeri === 'kosede-sabit' ? 'kosede-sabit' : 'otomatik', gosterAyar: Object.assign({}, state.gosterAyar) };
      if (state.kapali) kayit.kapali = true;
      localStorage.setItem(ANAHTAR, JSON.stringify(kayit));
    } catch (e) { }
  };
  if (tasimaGerekli) kaydet();

  var gorunurIndeksler = function () {
    var adimlar = aktifAdimlar(), tel = isTelefon(), out = [], i;
    for (i = 0; i < adimlar.length; i++) if (!(tel && adimlar[i].telefondaAtla)) out.push(i);
    return out;
  };
  var konumMetni = function () {
    var g = gorunurIndeksler(), p = g.indexOf(state.adim);
    return { no: p >= 0 ? p + 1 : 0, toplam: g.length, sira: p };
  };

  /* --- DOM --- */
  var root, svgEl, fillPath, ringEl, card, hap, liveEl, scrimEl;
  var hayaletKutu, hayaletEl, hayaletHalkaEl, hayaletBalonEl, hayaletAnim = null, hayaletZamanlar = [], hayaletSayac = 0, otomatikGosterilmis = {}, otomatikGosterZaman = null;
  var alistirmaEl = null, alistirmaTimer = null, alistirmaAktif = false, alistirmaIpucuNo = 0, alistirmaBitirHazir = false;
  var hikayeErteleTimer = null, derslerRenderYapildi = false;
  var dersPanelTabaniDers = null, dersPanelTabaniKipler = null, butceUyariSig = '', dersBitisEkKapatildi = [], dersOncekiDuzenDersi = null;
  var derslerHazir = false;
  var yardimKutuEl = null, yardimTemizle = null, merkezMenuEl = null, merkezMenuTemizle = null;
  var el = {};
  var rafId = null, autoTimer = null, pollTimer = null;
  var dispRect = null, lastSide = '', maskotSig = '', ipucuSig = '', yokGoster = null, lastTargetEl = null, kaydirildiEl = null, dialogGorevAcik = false;
  var lastDinamikSig = '', denetciAcmaAnahtar = null, menuObserver = null, menuAcik = false, menuHedef = false, kompaktOnceki = false;
  var telefonKategori = null;
  var modalTip = null, modalResolver = null;

  function kurDom() {
    root = document.createElement('div');
    root.className = 'tur-root';
    root.hidden = true;
    svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.setAttribute('class', 'tur-svg');
    svgEl.setAttribute('aria-hidden', 'true');
    fillPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    fillPath.setAttribute('class', 'tur-fill');
    fillPath.setAttribute('fill-rule', 'evenodd');
    ringEl = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    ringEl.setAttribute('class', 'tur-ring');
    ringEl.setAttribute('rx', '10');
    svgEl.appendChild(fillPath);
    svgEl.appendChild(ringEl);
    root.appendChild(svgEl);

    card = document.createElement('div');
    card.className = 'tur-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'false');
    card.setAttribute('aria-labelledby', 'tur-speaker');
    card.innerHTML =
      '<div class="tur-ikonlar">' +
      '<button type="button" class="ib" data-tur-kucult aria-label="Öğreticiyi küçült"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9"/></svg></button>' +
      '<button type="button" class="ib" data-tur-kapat aria-label="Öğreticiyi kapat">' + ico('close', 14) + '</button></div>' +
      '<div class="tur-row"><div class="tur-maskot" data-tur-maskot></div>' +
      '<div><div class="tur-speaker" id="tur-speaker" tabindex="-1"></div><div class="tur-text" data-tur-text></div></div></div>' +
      '<div class="tur-ipucu" data-tur-ipucu hidden><div class="tur-maskot" data-tur-ipucu-maskot></div><span data-tur-ipucu-text></span></div>' +
      '<div class="tur-gorev" data-tur-gorev hidden><span class="tur-gorev-ic" data-tur-gorev-ic></span><span data-tur-gorev-text></span></div>' +
      '<div class="tur-yok" data-tur-yok hidden><span>Bu adımın yeri şu an görünmüyor.</span><button type="button" class="b sec" data-tur-goster>Göster</button></div>' +
      '<div class="tur-foot"><span class="tur-prog"><span data-tur-prog></span><span class="tur-bolum" data-tur-bolum></span><span class="tur-dersadi" data-tur-ders></span></span><span class="tur-sp"></span>' +
      '<button type="button" class="b ghost tur-biliyorum" data-tur-biliyorum>Bunu biliyorum</button>' +
      '<button type="button" class="b sec" data-tur-demo hidden>Göster</button>' +
      '<button type="button" class="b ghost" data-tur-geri>Geri</button>' +
      '<button type="button" class="b pri" data-tur-ileri hidden>İleri</button></div>';
    root.appendChild(card);
    document.body.appendChild(root);

    liveEl = document.createElement('div');
    liveEl.className = 'tur-live';
    liveEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(liveEl);

    hap = document.createElement('div');
    hap.className = 'tur-hap';
    hap.hidden = true;
    hap.innerHTML = '<div class="tur-maskot" data-tur-hap-maskot></div><span class="tur-hap-metin" data-tur-hap-text>Öğretici</span><button type="button" class="b pri" data-tur-devam>Devam et</button>';
    document.body.appendChild(hap);

    scrimEl = document.createElement('div');
    scrimEl.className = 'tur-scrim';
    scrimEl.hidden = true;
    document.body.appendChild(scrimEl);

    el.maskot = card.querySelector('[data-tur-maskot]');
    el.speaker = card.querySelector('#tur-speaker');
    el.text = card.querySelector('[data-tur-text]');
    el.ipucu = card.querySelector('[data-tur-ipucu]');
    el.ipucuMaskot = card.querySelector('[data-tur-ipucu-maskot]');
    el.ipucuText = card.querySelector('[data-tur-ipucu-text]');
    el.gorev = card.querySelector('[data-tur-gorev]');
    el.gorevIc = card.querySelector('[data-tur-gorev-ic]');
    el.gorevText = card.querySelector('[data-tur-gorev-text]');
    el.yok = card.querySelector('[data-tur-yok]');
    el.prog = card.querySelector('[data-tur-prog]');
    el.bolum = card.querySelector('[data-tur-bolum]');
    el.dersAdi = card.querySelector('[data-tur-ders]');
    el.geri = card.querySelector('[data-tur-geri]');
    el.ileri = card.querySelector('[data-tur-ileri]');
    el.demo = card.querySelector('[data-tur-demo]');
    el.biliyorum = card.querySelector('[data-tur-biliyorum]');
    el.hapMaskot = hap.querySelector('[data-tur-hap-maskot]');
    el.hapText = hap.querySelector('[data-tur-hap-text]');

    card.querySelector('[data-tur-kucult]').addEventListener('click', function () { kucult(); });
    card.querySelector('[data-tur-kapat]').addEventListener('click', function () { kapatmaSor(); });
    card.querySelector('[data-tur-goster]').addEventListener('click', function () { hazirlaCalistir(adim()); });
    el.geri.addEventListener('click', function () { geri(); });
    el.ileri.addEventListener('click', function () { ileri(); });
    if (el.demo) el.demo.addEventListener('click', function () { gosterOynat(); });
    if (el.biliyorum) el.biliyorum.addEventListener('click', function () { bolumAtla(); });
    hap.querySelector('[data-tur-devam]').addEventListener('click', function () { devamEt(); });
    /* T4-2: kompakt kartın kendisine dokununca tam karta aç/kapat (düğmeler dokunma sayılmaz) */
    card.addEventListener('click', function (e) {
      if (!card.classList.contains('tur-kompakt')) return;
      try { if (e.target.closest && e.target.closest('button,a,input,textarea,select,.tur-ikonlar')) return; } catch (err) { }
      card.classList.toggle('tur-kompakt-ac');
    });
    scrimEl.addEventListener('click', function (e) {
      if (e.target !== scrimEl) return;
      if (modalTip === 'kapatma') modalKapat('devam');
      else if (modalTip === 'onay') modalKapat(false);
      else modalKapat(null);
    });

    hayaletKutu = document.createElement('div');
    hayaletKutu.className = 'tur-hayaletler';
    hayaletKutu.setAttribute('aria-hidden', 'true');
    hayaletKutu.innerHTML =
      '<div class="tur-hayalet" hidden><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2 L4 19 L8.6 15.2 L11.2 20.4 L14 19.1 L11.4 14 L16.8 14 Z" fill="var(--t1)" stroke="#141414" stroke-width="1" stroke-linejoin="round"/></svg></div>' +
      '<div class="tur-hayalet-halka" hidden></div>' +
      '<div class="tur-hayalet-baloon" hidden></div>';
    document.body.appendChild(hayaletKutu);
    hayaletEl = hayaletKutu.querySelector('.tur-hayalet');
    hayaletHalkaEl = hayaletKutu.querySelector('.tur-hayalet-halka');
    hayaletBalonEl = hayaletKutu.querySelector('.tur-hayalet-baloon');

    alistirmaEl = document.createElement('section');
    alistirmaEl.className = 'tur-alistirma fl';
    alistirmaEl.setAttribute('aria-label', 'Kendin dene');
    alistirmaEl.hidden = true;
    alistirmaEl.innerHTML =
      '<div class="tur-alistirma-ust"><div class="tur-alistirma-maskot" data-tur-alistirma-maskot></div>' +
      '<div class="tur-alistirma-basliklar"><div class="tur-alistirma-baslik" data-tur-alistirma-baslik>Kendin dene</div>' +
      '<p class="tur-alistirma-metin" data-tur-alistirma-metin></p></div>' +
      '<button type="button" class="ib" data-tur-alistirma-kucult aria-expanded="true" aria-label="Alıştırmayı küçült">' + ico('chev', 14) + '</button></div>' +
      '<div class="tur-alistirma-govde" data-tur-alistirma-govde>' +
      '<ul class="tur-alistirma-liste" data-tur-alistirma-liste></ul>' +
      '<div class="tur-alistirma-ipucu" data-tur-alistirma-ipucu hidden><div class="tur-maskot" data-tur-alistirma-ipucu-maskot></div><span data-tur-alistirma-ipucu-text></span></div>' +
      '<div class="tur-alistirma-btnler" data-tur-alistirma-btnler><button type="button" class="b sec" data-tur-alistirma-ipucu-btn>İpucu</button><button type="button" class="b ghost" data-tur-alistirma-atla>Atla</button></div>' +
      '<div class="tur-alistirma-bitir" data-tur-alistirma-bitir hidden><div class="tur-maskot" data-tur-alistirma-bitir-maskot></div><span>Hepsini yaptın.</span><button type="button" class="b pri" data-tur-alistirma-bitir-btn>Bitir</button></div>' +
      '</div>';
    document.body.appendChild(alistirmaEl);
    el.alistirmaBaslik = alistirmaEl.querySelector('[data-tur-alistirma-baslik]');
    el.alistirmaMetin = alistirmaEl.querySelector('[data-tur-alistirma-metin]');
    el.alistirmaListe = alistirmaEl.querySelector('[data-tur-alistirma-liste]');
    el.alistirmaIpucuKutu = alistirmaEl.querySelector('[data-tur-alistirma-ipucu]');
    el.alistirmaIpucuMaskot = alistirmaEl.querySelector('[data-tur-alistirma-ipucu-maskot]');
    el.alistirmaIpucuText = alistirmaEl.querySelector('[data-tur-alistirma-ipucu-text]');
    el.alistirmaBtnler = alistirmaEl.querySelector('[data-tur-alistirma-btnler]');
    el.alistirmaBitirKutu = alistirmaEl.querySelector('[data-tur-alistirma-bitir]');
    el.alistirmaBitirMaskot = alistirmaEl.querySelector('[data-tur-alistirma-bitir-maskot]');
    el.alistirmaMaskot = alistirmaEl.querySelector('[data-tur-alistirma-maskot]');
    alistirmaEl.querySelector('[data-tur-alistirma-kucult]').addEventListener('click', function () {
      var kucuk = alistirmaEl.classList.toggle('tur-kucuk');
      this.setAttribute('aria-expanded', kucuk ? 'false' : 'true');
      this.setAttribute('aria-label', kucuk ? 'Alıştırmayı büyüt' : 'Alıştırmayı küçült');
    });
    alistirmaEl.querySelector('[data-tur-alistirma-ipucu-btn]').addEventListener('click', function () { alistirmaIpucuGoster(); });
    alistirmaEl.querySelector('[data-tur-alistirma-atla]').addEventListener('click', function () { alistirmaBitir(false); });
    alistirmaEl.querySelector('[data-tur-alistirma-bitir-btn]').addEventListener('click', function () { alistirmaBitir(true); });
  }

  function adim() { var l = aktifAdimlar(); return l[state.adim] || l[0] || null; }
  function adimMetni(s) {
    if (!s) return '';
    if (isTelefon()) { var tm = alanDeger(s.telefonMetin); if (tm) return String(tm); }
    var m = alanDeger(s.metin);
    return m == null ? '' : String(m);
  }
  function dinamikImza(s, hAd) {
    var ip = etkinIpucuBilgi(s);
    return [hAd || '', adimMetni(s), gorevMetni(s), ip ? ((ip.kim || '') + '|' + (ip.metin || '')) : '', s.bolum || '', s.kim || '', s.poz || ''].join('|');
  }
  function menuAcikMi() {
    try {
      var cocuklar = document.body ? document.body.children : null;
      if (!cocuklar) return !!document.querySelector('#menu,.submenu');
      for (var i = 0; i < cocuklar.length; i++) {
        var c = cocuklar[i];
        if (c.id === 'menu' || (c.classList && c.classList.contains('submenu'))) return true;
      }
      return false;
    } catch (e) { return false; }
  }
  function menuDurumuGuncelle() {
    if (!root) return;
    var acik = menuAcikMi();
    menuAcik = acik;
    /* T4-1: hedef menünün içindeyse gizleme; halka görünür, kart kompakt (konumGuncelle yerleşimi yapar) */
    var icinde = false;
    try {
      var hAd = hedefAdi(adim());
      var hEl = hAd ? hedefBul(hAd) : null;
      icinde = !!(hEl && hEl.closest && hEl.closest('#menu,.submenu'));
    } catch (e) { icinde = false; }
    menuHedef = acik && icinde;
    root.classList.toggle('tur-menu-acik', acik && !menuHedef);
    root.classList.toggle('tur-menu-hedef', menuHedef);
    /* telefonda menü açıkken kart gizlenmez: menünün örtmediği yerde kompakt bant olur (konumGuncelle) */
    root.classList.toggle('tur-menu-bant', isTelefon());
    try { if (alistirmaEl) alistirmaEl.classList.toggle('tur-menu-acik', acik && !isTelefon()); } catch (e) { }
  }
  function telefonSayfasiniKapatGerekirse() {
    if (!isTelefon()) return;
    var sheet = null;
    try { sheet = document.querySelector('#dk-msheet'); } catch (e) { sheet = null; }
    if (!sheet) return;
    /* T5-1: hedefi olmayan adımda sayfayı kapatma; hedef hiç yoksa da kapatma.
       Yalnız görünür hedef sayfanın dışında bulunuyor ve sayfanın arkasında kalıyorsa kapat. */
    var hAd = hedefAdi(adim());
    if (!hAd) return;
    var kapat = function () {
      try {
        if (typeof A !== 'undefined' && A && typeof A.dkCloseSheet === 'function') A.dkCloseSheet();
        else if (window.DOCK && typeof window.DOCK.handleEsc === 'function') window.DOCK.handleEsc();
      } catch (e) { }
    };
    var sr = sheet.getBoundingClientRect();
    var list = hedefListe(hAd), i;
    for (i = 0; i < list.length; i++) {
      var e2 = list[i];
      if (e2.closest && e2.closest('.tur-root')) continue;
      var r = e2.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) continue;
      var stl = window.getComputedStyle(e2);
      if (stl.display === 'none' || stl.visibility === 'hidden') continue;
      if (sheet.contains(e2)) return; /* hedef sayfanın içinde: kapatma */
      var arkasinda = sr.width > 0 && sr.height > 0 && r.right > sr.left && r.left < sr.right && r.bottom > sr.top && r.top < sr.bottom;
      if (arkasinda || !ustteMi(e2)) { kapat(); return; }
    }
  }
  function maskotBoyut() { return isTelefon() ? 40 : 56; }

  function maskotGuncelle(yon) {
    var s = adim();
    if (!s) return;
    var sig = s.kim + '|' + s.poz + '|' + maskotBoyut() + '|' + (yon || '');
    if (sig === maskotSig) return;
    maskotSig = sig;
    var opt = s.poz === 'goster' ? { yon: yon || 'sag' } : {};
    el.maskot.innerHTML = maskotHtml(s.kim, s.poz, maskotBoyut(), opt);
  }

  function kartIcerigiGuncelle() {
    var s = adim(), km = konumMetni(), tel = isTelefon();
    if (!s) return;
    if (telefonKategori !== tel) { telefonKategori = tel; maskotSig = ''; ipucuSig = ''; }
    el.speaker.textContent = s.kim === 'duman' ? 'Duman' : 'Ayaz';
    el.text.textContent = adimMetni(s);
    maskotGuncelle(lastSide === 'sol' ? 'sag' : (lastSide === 'sag' ? 'sol' : 'sag'));
    var ip = etkinIpucuBilgi(s);
    if (ip && ip.metin) {
      el.ipucu.hidden = false;
      var isig = (ip.kim || 'duman') + '|' + ip.metin;
      if (isig !== ipucuSig) {
        ipucuSig = isig;
        el.ipucuMaskot.innerHTML = maskotHtml(ip.kim || 'duman', 'selam', 28, {});
        el.ipucuText.textContent = ip.metin;
      }
    } else { el.ipucu.hidden = true; ipucuSig = ''; }
    if (s.tur === 'eylem') {
      el.gorev.hidden = false;
      el.gorevText.textContent = 'Yapman gereken: ' + gorevMetni(s);
      el.gorevIc.innerHTML = state.doneGosterildi ? ico('check', 14) : ico('chev', 14);
      el.gorev.classList.toggle('tur-ok', !!state.doneGosterildi);
    } else { el.gorev.hidden = true; }
    el.prog.textContent = (km.no ? km.no : 0) + ' / ' + km.toplam;
    el.bolum.textContent = s.bolum || '';
    if (el.dersAdi) { var ad = aktifDers(); el.dersAdi.textContent = ad ? (ad.kisa || ad.baslik || '') : ''; }
    el.hapText.textContent = 'Öğretici: ' + (km.no ? km.no : 0) + ' / ' + km.toplam;
    bittiUI();
  }

  function bittiUI() {
    var s = adim();
    if (!s) return;
    if (el.demo) el.demo.hidden = s.tur !== 'eylem';
    if (el.biliyorum) el.biliyorum.hidden = false;
    if (s.tur === 'eylem') {
      el.gorevIc.innerHTML = state.doneGosterildi ? ico('check', 14) : ico('chev', 14);
      el.gorev.classList.toggle('tur-ok', !!state.doneGosterildi);
    }
    el.geri.hidden = konumMetni().sira <= 0;
    if (s.tur === 'bilgi') { el.ileri.hidden = false; el.ileri.textContent = 'İleri'; }
    else if (state.doneGosterildi) { el.ileri.hidden = false; el.ileri.textContent = state.varisTamam ? 'İleri' : 'Tamam'; }
    else { el.ileri.hidden = true; }
  }

  /* --- Göster: hayalet imleç (B) --- */
  function gosterAyarAcik(seviye) {
    var s = typeof seviye === 'number' ? seviye : 1;
    try { var v = state.gosterAyar[String(s)]; if (v !== undefined) return !!v; } catch (e) { }
    return s === 1;
  }
  function aktifGosterim(s) {
    var g = null;
    try { g = s ? alanDeger(s.gosterim) : null; } catch (e) { g = null; }
    if (!g || typeof g !== 'object') g = { eylem: 'tikla' };
    var eylem = String(g.eylem || g.action || 'tikla');
    if (['tikla', 'yaz', 'surukle', 'sec'].indexOf(eylem) < 0) eylem = 'tikla';
    var metin = '';
    try { var mv = alanDeger(g.metin); metin = mv == null ? '' : String(mv); } catch (e) { metin = ''; }
    var hedef2 = null;
    try { var hv = alanDeger(g.hedef2); hedef2 = hv ? String(hv) : null; } catch (e) { hedef2 = null; }
    return { eylem: eylem, metin: metin, hedef2: hedef2 };
  }
  function hayaletGizle() {
    try { if (hayaletEl) hayaletEl.hidden = true; } catch (e) { }
    try { if (hayaletHalkaEl) { hayaletHalkaEl.hidden = true; hayaletHalkaEl.classList.remove('tur-halka-oynat', 'tur-halka-duran'); } } catch (e) { }
    try { if (hayaletBalonEl) hayaletBalonEl.hidden = true; } catch (e) { }
  }
  function hayaletDurdur() {
    hayaletSayac++;
    hayaletZamanlar.forEach(function (t) { try { clearTimeout(t); } catch (e) { } });
    hayaletZamanlar = [];
    try { if (hayaletAnim && hayaletAnim.cancel) hayaletAnim.cancel(); } catch (e) { }
    hayaletAnim = null;
    hayaletGizle();
  }
  function hayaletZamanla(fn, ms) {
    var t = window.setTimeout(fn, ms);
    hayaletZamanlar.push(t);
    return t;
  }
  function halkaGoster(x, y, duran) {
    if (!hayaletHalkaEl) return;
    hayaletHalkaEl.hidden = false;
    hayaletHalkaEl.style.left = Math.round(x) + 'px';
    hayaletHalkaEl.style.top = Math.round(y) + 'px';
    hayaletHalkaEl.classList.remove('tur-halka-oynat', 'tur-halka-duran');
    void hayaletHalkaEl.offsetWidth;
    hayaletHalkaEl.classList.add(duran ? 'tur-halka-duran' : 'tur-halka-oynat');
  }
  function imlecKonumla(x, y) {
    if (!hayaletEl) return;
    hayaletEl.hidden = false;
    hayaletEl.style.transform = 'translate(' + Math.round(x - 3) + 'px,' + Math.round(y - 1) + 'px)';
  }
  function imlecAnimasyon(a, b, sure) {
    if (!hayaletEl) return null;
    imlecKonumla(a.x, a.y);
    try {
      if (typeof hayaletEl.animate === 'function') {
        hayaletAnim = hayaletEl.animate([
          { transform: 'translate(' + Math.round(a.x - 3) + 'px,' + Math.round(a.y - 1) + 'px)' },
          { transform: 'translate(' + Math.round(b.x - 3) + 'px,' + Math.round(b.y - 1) + 'px)' }
        ], { duration: sure, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
        return hayaletAnim;
      }
    } catch (e) { }
    return null;
  }
  function animBitince(anim, token, cb) {
    var yapildi = false;
    var calistir = function () {
      if (yapildi || token !== hayaletSayac) return;
      yapildi = true;
      cb();
    };
    if (anim) {
      try { anim.onfinish = calistir; } catch (e) { }
      hayaletZamanla(calistir, (anim.effect && anim.effect.getTiming && anim.effect.getTiming().duration ? anim.effect.getTiming().duration : 600) + 120);
    } else hayaletZamanla(calistir, 620);
  }
  function balonYaz(hedefEl, metin, token) {
    if (!hayaletBalonEl || !hedefEl || !metin) return;
    var r = hedefEl.getBoundingClientRect();
    var x = r.left + r.width / 2;
    x = Math.max(70, Math.min(window.innerWidth - 70, x));
    hayaletBalonEl.hidden = false;
    hayaletBalonEl.style.left = Math.round(x) + 'px';
    hayaletBalonEl.style.top = Math.round(Math.max(8, r.top - 8)) + 'px';
    hayaletBalonEl.textContent = '';
    var i = 0;
    var yazAdim = function () {
      if (token !== hayaletSayac) return;
      if (i <= metin.length) {
        hayaletBalonEl.textContent = metin.slice(0, i);
        i++;
        hayaletZamanla(yazAdim, 32);
      } else {
        hayaletZamanla(function () { if (token === hayaletSayac) hayaletGizle(); }, 340);
      }
    };
    yazAdim();
  }
  function secimSecenegiBul(hedefEl, metin) {
    if (!metin || !hedefEl) return null;
    var hr = hedefEl.getBoundingClientRect();
    var mx = hr.left + hr.width / 2, my = hr.top + hr.height / 2;
    var enIyi = null, enMesafe = null;
    var adaylar = [];
    try { adaylar = adaylar.concat(Array.prototype.slice.call(hedefEl.querySelectorAll('*'))); } catch (e) { }
    try { adaylar = adaylar.concat(Array.prototype.slice.call(document.querySelectorAll('button,[role="option"],.mi,.opt,.ch,li,span,a'))); } catch (e) { }
    for (var i = 0; i < adaylar.length; i++) {
      var e = adaylar[i];
      if (!e || (e.closest && (e.closest('.tur-root') || e.closest('.tur-hayaletler') || e.closest('.tur-alistirma')))) continue;
      var t = '';
      try { t = String(e.textContent || '').replace(/\s+/g, ' ').trim(); } catch (err) { continue; }
      if (t !== metin) continue;
      var cocukAyni = false;
      try {
        for (var j = 0; j < e.children.length; j++) { if (String(e.children[j].textContent || '').replace(/\s+/g, ' ').trim() === metin) { cocukAyni = true; break; } }
      } catch (err) { }
      if (cocukAyni) continue;
      var r = e.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) continue;
      var dx = (r.left + r.width / 2) - mx, dy = (r.top + r.height / 2) - my;
      var mesafe = dx * dx + dy * dy;
      if (enMesafe === null || mesafe < enMesafe) { enMesafe = mesafe; enIyi = e; }
    }
    return enIyi;
  }
  function gosterOynatIc(s, hedefEl) {
    hayaletDurdur();
    var token = hayaletSayac;
    var g = aktifGosterim(s);
    var hr = hedefEl.getBoundingClientRect();
    var hc = { x: hr.left + hr.width / 2, y: hr.top + hr.height / 2 };
    if (azaltHareket()) {
      if (g.eylem === 'yaz' && g.metin) { balonYaz(hedefEl, g.metin, token); return true; }
      halkaGoster(hc.x, hc.y, true);
      hayaletZamanla(function () { if (token === hayaletSayac) hayaletGizle(); }, 620);
      return true;
    }
    var bas = { x: hc.x, y: hc.y };
    try {
      var cr = card.getBoundingClientRect();
      if (cr.width > 0 && cr.height > 0) bas = { x: Math.max(cr.left, Math.min(cr.right, hc.x)), y: Math.max(cr.top, Math.min(cr.bottom, hc.y)) };
    } catch (e) { }
    var hedef2El = null;
    if (g.eylem === 'surukle' && g.hedef2) { try { hedef2El = hedefBul(g.hedef2); } catch (e) { hedef2El = null; } }
    var anim = imlecAnimasyon(bas, hc, 600);
    animBitince(anim, token, function () {
      if (g.eylem === 'yaz' && g.metin) { balonYaz(hedefEl, g.metin, token); return; }
      if (g.eylem === 'surukle' && hedef2El) {
        halkaGoster(hc.x, hc.y, false);
        var r2 = hedef2El.getBoundingClientRect();
        var hc2 = { x: r2.left + r2.width / 2, y: r2.top + r2.height / 2 };
        hayaletZamanla(function () {
          if (token !== hayaletSayac) return;
          var anim2 = imlecAnimasyon(hc, hc2, 600);
          animBitince(anim2, token, function () {
            halkaGoster(hc2.x, hc2.y, false);
            hayaletZamanla(function () { if (token === hayaletSayac) hayaletGizle(); }, 340);
          });
        }, 310);
        return;
      }
      if (g.eylem === 'sec' && g.metin) {
        halkaGoster(hc.x, hc.y, false);
        var secEl = secimSecenegiBul(hedefEl, g.metin);
        if (!secEl) {
          hayaletZamanla(function () { if (token === hayaletSayac) hayaletGizle(); }, 340);
          return;
        }
        var sr = secEl.getBoundingClientRect();
        var sc = { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2 };
        hayaletZamanla(function () {
          if (token !== hayaletSayac) return;
          var anim3 = imlecAnimasyon(hc, sc, 450);
          animBitince(anim3, token, function () {
            halkaGoster(sc.x, sc.y, false);
            hayaletZamanla(function () { if (token === hayaletSayac) hayaletGizle(); }, 340);
          });
        }, 310);
        return;
      }
      halkaGoster(hc.x, hc.y, false);
      hayaletZamanla(function () { if (token === hayaletSayac) hayaletGizle(); }, 340);
    });
    return true;
  }
  function gosterOynat() {
    if (!state.aktif || state.kucuk || alistirmaAktif || modalTip) return false;
    var s = adim();
    if (!s || s.tur !== 'eylem') return false;
    var hAd = hedefAdi(s);
    var hedefEl = hAd ? hedefBul(hAd) : null;
    if (!hedefEl) {
      try { hazirlaCalistir(s); } catch (e) { }
      hayaletZamanla(function () {
        if (!state.aktif || state.kucuk || alistirmaAktif) return;
        var s2 = adim();
        if (!s2 || s2 !== s) return;
        var h2 = hedefAdi(s2);
        var el2 = h2 ? hedefBul(h2) : null;
        if (el2) gosterOynatIc(s2, el2);
      }, 180);
      return false;
    }
    return gosterOynatIc(s, hedefEl);
  }
  function otomatikGosterPlanla() {
    if (otomatikGosterZaman !== null) { try { clearTimeout(otomatikGosterZaman); } catch (e) { } otomatikGosterZaman = null; }
    var s = adim();
    if (!s || s.tur !== 'eylem') return;
    var ders = aktifDers();
    var seviye = (ders && typeof ders.seviye === 'number') ? ders.seviye : 1;
    var anahtar = (state.ders || '') + ':' + (s.id || state.adim);
    if (!gosterAyarAcik(seviye) || otomatikGosterilmis[anahtar]) return;
    otomatikGosterilmis[anahtar] = true;
    var bekDers = state.ders, bekAdim = state.adim;
    otomatikGosterZaman = window.setTimeout(function () {
      otomatikGosterZaman = null;
      if (!state.aktif || state.kucuk || alistirmaAktif || modalTip) return;
      if (state.ders !== bekDers || state.adim !== bekAdim) return;
      gosterOynat();
    }, 450);
  }
  function bolumAtla() {
    if (!state.aktif || state.kucuk || alistirmaAktif || modalTip) return;
    var s = adim();
    if (!s) return;
    zamanlaKapat();
    hayaletDurdur();
    var gor = gorunurIndeksler();
    var pos = gor.indexOf(state.adim);
    if (pos < 0) pos = 0;
    var adimlar = aktifAdimlar();
    for (var i = pos + 1; i < gor.length; i++) {
      var aday = adimlar[gor[i]];
      if (aday && aday.bolum !== s.bolum) { goster(gor[i]); return; }
    }
    alistirmaBaslatVeyaBitir();
  }

  /* --- hedef bulma: data-tur adı, a:<eylem>, css:<seçici>; yalnız görünür öğe --- */
  function hedefListe(ad) {
    if (!ad) return [];
    try {
      var adStr = String(ad);
      if (adStr.indexOf('a:') === 0) return Array.prototype.slice.call(document.querySelectorAll('[data-a="' + adStr.slice(2).replace(/"/g, '') + '"]'));
      if (adStr.indexOf('css:') === 0) return Array.prototype.slice.call(document.querySelectorAll(adStr.slice(4)));
      return Array.prototype.slice.call(document.querySelectorAll('[data-tur="' + adStr.replace(/"/g, '') + '"]'));
    } catch (e) { return []; }
  }
  /* Öğe gerçekten üstte mi: görünür kısmının ortasında, gerekirse 4 köşesinden 4px içeride
     elementsFromPoint ile bak; .tur-root ve tur SVG'si dışındaki ilk öğe el ya da el'in
     kendisi/içinde/atasıysa üsttedir. Açık diyalog (.scrim / [role=dialog]) üstteyse el örtülüdür. */
  function ustteMi(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function' || !document.elementsFromPoint) return false;
    var r = el.getBoundingClientRect();
    var sol = Math.max(r.left, 0), ust = Math.max(r.top, 0);
    var sag = Math.min(r.right, window.innerWidth), alt = Math.min(r.bottom, window.innerHeight);
    if (!(sag > sol && alt > ust)) return false;
    var iceriX = Math.min(4, Math.max(0, (sag - sol - 1) / 2));
    var iceriY = Math.min(4, Math.max(0, (alt - ust - 1) / 2));
    var noktalar = [
      [(sol + sag) / 2, (ust + alt) / 2],
      [sol + iceriX, ust + iceriY],
      [sag - iceriX, ust + iceriY],
      [sol + iceriX, alt - iceriY],
      [sag - iceriX, alt - iceriY]
    ];
    var noktaUstteMi = function (x, y) {
      var yigin;
      try { yigin = document.elementsFromPoint(x, y); } catch (e) { return false; }
      for (var i = 0; i < yigin.length; i++) {
        var xEl = yigin[i];
        if (!xEl) continue;
        var turIci = false;
        try {
          if (root && (xEl === root || root.contains(xEl))) turIci = true;
          else if (svgEl && (xEl === svgEl || svgEl.contains(xEl))) turIci = true;
          else if (xEl.closest && xEl.closest('.tur-root, .tur-scrim')) turIci = true;
        } catch (e) { turIci = false; }
        if (turIci) continue;
        try { return xEl === el || el.contains(xEl) || xEl.contains(el); } catch (e2) { return false; }
      }
      return false;
    };
    for (var n = 0; n < noktalar.length; n++) if (noktaUstteMi(noktalar[n][0], noktalar[n][1])) return true;
    return false;
  }
  /* T5-4: hedefi örten açık iletişim kutusunun kapatma düğmesi (yoksa null).
     Sıra: [data-x="0"], [aria-label="Kapat"], .dlg-close, metni Kapat/Vazgeç/Tamam olan düğme. */
  function dialogKapatDugmesi(kutu) {
    if (!kutu) return null;
    var kokler = [kutu];
    try { var sc = kutu.closest ? kutu.closest('.scrim') : null; if (sc && sc !== kutu) kokler.push(sc); } catch (e) { }
    var seciciler = ['[data-x="0"]', '[aria-label="Kapat"]', '.dlg-close'];
    var i, j, k, adaylar;
    for (i = 0; i < kokler.length; i++) {
      for (j = 0; j < seciciler.length; j++) {
        try { adaylar = kokler[i].querySelectorAll(seciciler[j]); } catch (e) { adaylar = []; }
        for (k = 0; k < adaylar.length; k++) {
          var a = adaylar[k];
          if (a.closest && a.closest('.tur-root')) continue;
          var r = a.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) return a;
        }
      }
    }
    var metinler = { 'Kapat': 1, 'Vazgeç': 1, 'Tamam': 1 };
    for (i = 0; i < kokler.length; i++) {
      var dugmeler = [];
      try { dugmeler = kokler[i].querySelectorAll('button'); } catch (e) { dugmeler = []; }
      for (j = 0; j < dugmeler.length; j++) {
        var d = dugmeler[j];
        if (d.closest && d.closest('.tur-root')) continue;
        var t = '';
        try { t = String(d.textContent || '').replace(/\s+/g, ' ').trim(); } catch (e2) { continue; }
        if (!metinler[t]) continue;
        var dr = d.getBoundingClientRect();
        if (dr.width > 0 && dr.height > 0) return d;
      }
    }
    return null;
  }
  function ortenDialogKapatDugmesi(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function' || !document.elementsFromPoint) return null;
    var r = el.getBoundingClientRect();
    var sol = Math.max(r.left, 0), ust = Math.max(r.top, 0);
    var sag = Math.min(r.right, window.innerWidth), alt = Math.min(r.bottom, window.innerHeight);
    if (!(sag > sol && alt > ust)) return null;
    var iceriX = Math.min(4, Math.max(0, (sag - sol - 1) / 2));
    var iceriY = Math.min(4, Math.max(0, (alt - ust - 1) / 2));
    var noktalar = [
      [(sol + sag) / 2, (ust + alt) / 2],
      [sol + iceriX, ust + iceriY],
      [sag - iceriX, ust + iceriY],
      [sol + iceriX, alt - iceriY],
      [sag - iceriX, alt - iceriY]
    ];
    for (var n = 0; n < noktalar.length; n++) {
      var yigin;
      try { yigin = document.elementsFromPoint(noktalar[n][0], noktalar[n][1]); } catch (e) { continue; }
      for (var i = 0; i < yigin.length; i++) {
        var xEl = yigin[i];
        if (!xEl) continue;
        try { if (xEl.closest && xEl.closest('.tur-root, .tur-scrim')) continue; } catch (e2) { }
        var kutu = null;
        try {
          var aday = (xEl.closest && xEl.closest('.scrim, [role="dialog"], .dlgw, .dk-apdlg')) || null;
          if (aday && !(aday.closest && aday.closest('.tur-root'))) kutu = aday;
        } catch (e3) { kutu = null; }
        if (kutu && !kutu.contains(el)) {
          var dugme = dialogKapatDugmesi(kutu);
          if (dugme) return dugme;
        }
        break; /* bu noktada ilk örtüşen öğe belirleyici; öbür noktalara geç */
      }
    }
    return null;
  }
  function hedefBul(ad) {
    if (!ad) return null;
    var list = hedefListe(ad);
    var ilk = null;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.closest && e.closest('.tur-root')) continue;
      var r = e.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) continue;
      var stl = window.getComputedStyle(e);
      if (stl.display === 'none' || stl.visibility === 'hidden') continue;
      if (e.offsetParent === null && stl.position !== 'fixed') continue;
      if (!ilk) ilk = e;
      if (ustteMi(e)) return e;
    }
    return ilk;
  }
  /* Hedefin kaydırılan kaplarda (panel gövdesi vb.) gerçekten görünen kısmı; halka panel dışına taşmasın. */
  function gorunurKutu(el, r) {
    var k = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    try {
      var n = el.parentElement;
      while (n && n !== document.body) {
        var cs = getComputedStyle(n);
        if (/(auto|scroll|hidden|clip)/.test(cs.overflowX + ' ' + cs.overflowY)) {
          var pr = n.getBoundingClientRect();
          k.left = Math.max(k.left, pr.left); k.top = Math.max(k.top, pr.top);
          k.right = Math.min(k.right, pr.right); k.bottom = Math.min(k.bottom, pr.bottom);
        }
        n = n.parentElement;
      }
    } catch (e) { }
    if (k.right <= k.left || k.bottom <= k.top) return null;
    return { left: k.left, top: k.top, right: k.right, bottom: k.bottom, width: k.right - k.left, height: k.bottom - k.top, x: k.left, y: k.top };
  }
  function rectEkrandaMi(r) {
    return r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
  }
  function altBarUstu() {
    /* Ekran altına değen çubukların üst üste binen yığınının üst kenarı:
       önce alt gezinme, onun üstündeki eylem şeridi vb. zincirlenir. */
    var seciciler = ['.knav', '.dk-actbar', '.statusbar'], rects = [], i;
    for (i = 0; i < seciciler.length; i++) {
      var e = document.querySelector(seciciler[i]);
      if (!e) continue;
      var r = e.getBoundingClientRect();
      if (r.height > 0 && r.bottom <= window.innerHeight + 1 && r.top < window.innerHeight) rects.push(r);
    }
    var ust = null, sinir = window.innerHeight, degisti = true, guard = 0;
    while (degisti && guard < 6) {
      degisti = false; guard++;
      for (i = 0; i < rects.length; i++) {
        var k = rects[i];
        if (k.bottom <= sinir + 2 && sinir - k.bottom <= 24 && k.top < sinir) {
          ust = k.top; sinir = k.top; degisti = true;
        }
      }
    }
    return ust;
  }

  function yuvarlakYol(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    var a = (x + r).toFixed(1), b = (x + w - r).toFixed(1), c = (y + r).toFixed(1), d = (y + h - r).toFixed(1);
    return 'M' + a + ' ' + y.toFixed(1) + 'H' + b + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w).toFixed(1) + ' ' + c +
      'V' + d + 'A' + r + ' ' + r + ' 0 0 1 ' + b + ' ' + (y + h).toFixed(1) +
      'H' + a + 'A' + r + ' ' + r + ' 0 0 1 ' + x.toFixed(1) + ' ' + d +
      'V' + c + 'A' + r + ' ' + r + ' 0 0 1 ' + a + ' ' + y.toFixed(1) + 'Z';
  }

  function delikCiz(hedefRect) {
    var W = window.innerWidth, H = window.innerHeight;
    if (svgEl.getAttribute('width') !== String(W) || svgEl.getAttribute('height') !== String(H)) {
      svgEl.setAttribute('width', String(W));
      svgEl.setAttribute('height', String(H));
    }
    if (!hedefRect) {
      fillPath.setAttribute('d', 'M0 0H' + W + 'V' + H + 'H0Z');
      ringEl.style.display = 'none';
      return;
    }
    var hedef = {
      x: Math.max(0, Math.round(hedefRect.x)), y: Math.max(0, Math.round(hedefRect.y)),
      w: Math.min(W, Math.round(hedefRect.w)), h: Math.min(H, Math.round(hedefRect.h))
    };
    if (hedef.w <= 0 || hedef.h <= 0) { fillPath.setAttribute('d', 'M0 0H' + W + 'V' + H + 'H0Z'); ringEl.style.display = 'none'; return; }
    if (!dispRect) dispRect = hedef;
    if (azaltHareket()) dispRect = hedef;
    else {
      var f = 0.3;
      var yak = function (a, b) { return a + (b - a) * f; };
      dispRect = { x: yak(dispRect.x, hedef.x), y: yak(dispRect.y, hedef.y), w: yak(dispRect.w, hedef.w), h: yak(dispRect.h, hedef.h) };
      if (Math.abs(dispRect.x - hedef.x) < 0.5 && Math.abs(dispRect.y - hedef.y) < 0.5 && Math.abs(dispRect.w - hedef.w) < 0.5 && Math.abs(dispRect.h - hedef.h) < 0.5) dispRect = hedef;
    }
    var x = Math.round(dispRect.x), y = Math.round(dispRect.y);
    var w = Math.max(0, Math.round(dispRect.w)), h = Math.max(0, Math.round(dispRect.h));
    fillPath.setAttribute('d', 'M0 0H' + W + 'V' + H + 'H0Z' + yuvarlakYol(x, y, w, h, 10));
    ringEl.style.display = '';
    ringEl.setAttribute('x', String(x)); ringEl.setAttribute('y', String(y));
    ringEl.setAttribute('width', String(w)); ringEl.setAttribute('height', String(h));
  }

  function kesisimAlani(a, b) {
    var x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
    var y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    return x * y;
  }

  /* --- V4-B1 odak kipi ve kart yeri (yalnız masaüstü) --- */
  function hedefGrupEl(el) {
    if (!el || typeof el.closest !== 'function') return null;
    var g = null;
    try { g = el.closest('.dk-group[data-gid]'); } catch (e) { g = null; }
    if (!g) {
      try {
        var a = el.closest('[data-gid]');
        if (a) g = a === el && a.classList && a.classList.contains('dk-group') ? a : (a.closest ? a.closest('.dk-group[data-gid]') : null);
      } catch (e) { g = null; }
    }
    return g;
  }
  function odakTemizle() {
    try {
      var list = document.querySelectorAll('.tur-karart');
      for (var i = 0; i < list.length; i++) list[i].classList.remove('tur-karart');
    } catch (e) { }
  }
  function odakKipiGuncelle(veriEl) {
    if (isTelefon() || !state.aktif || state.kucuk || alistirmaAktif || modalTip) { odakTemizle(); return; }
    var s = adim();
    if (!s) { odakTemizle(); return; }
    var hAd = hedefAdi(s);
    if (!hAd) { odakTemizle(); return; }
    var el = veriEl;
    if (el === undefined) {
      el = hedefBul(hAd);
      if (el) {
        var r = el.getBoundingClientRect();
        if (!(rectEkrandaMi(r) && ustteMi(el))) el = null;
      }
    }
    var grup = el ? hedefGrupEl(el) : null;
    var gruplar = document.querySelectorAll('.dk-group[data-gid]');
    for (var i = 0; i < gruplar.length; i++) {
      var g = gruplar[i], gr = null;
      try { gr = g.getBoundingClientRect(); } catch (e) { }
      var gorunur = !!(gr && gr.width > 0 && gr.height > 0);
      g.classList.toggle('tur-karart', gorunur && g !== grup);
    }
  }
  function kartYeriSabitMi() {
    return state.kartYeri === 'kosede-sabit';
  }
  /* Kartın kutuya düşse örteceği bilgi: metin taşıyan/denetim öğelerinin alanı + oyun alanı (.game).
     Oyun alanı çift ağırlıklıdır. Oyna yan sütunu (#oyside) bölüm bölüm ağırlıklanır: öğrenenin sonucu gördüğü Değişkenler / Geçilen yol
     değerli, hata ayıklama ve ayar açıklamaları ikincil. Kartın içi sayılmaz. */
  var OYNA_YAN_AGIRLIK = { 'Değişkenler': 6, 'Geçilen yol': 4, 'Şu an': 3, 'Ekran ayarı': 1, 'Oyuncu arayüzü': 1, 'Hata ayıklama': 0.5 };
  function bilgiAlani(kutu, grupEl) {
    var top = 0, game = grupEl.querySelector('.game'), yan = grupEl.querySelector('#oyside');
    if (game) { var gr0 = game.getBoundingClientRect(); top += 2 * kesisimAlani(kutu, { x: gr0.left, y: gr0.top, w: gr0.width, h: gr0.height }); }
    if (yan) {
      var bol = yan.querySelectorAll('.insp > div');
      for (var bi = 0; bi < bol.length; bi++) {
        var lab = bol[bi].querySelector('.lab'), ag = lab ? OYNA_YAN_AGIRLIK[lab.textContent.trim()] : undefined;
        var br = bol[bi].getBoundingClientRect();
        if (br.width > 0 && br.height > 0) top += kesisimAlani(kutu, { x: br.left, y: br.top, w: br.width, h: br.height }) * (ag === undefined ? 1 : ag);
      }
    }
    var liste = grupEl.querySelectorAll('input,select,textarea,canvas,img,button,a,span,div,p,h1,h2,h3,h4,label,b,small');
    for (var i = 0; i < liste.length; i++) {
      var e = liste[i], t = e.tagName;
      if (card.contains(e) || (yan && yan.contains(e)) || (game && game.contains(e) && t !== 'BUTTON' && t !== 'INPUT')) continue;
      var denetim = t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA' || t === 'CANVAS' || t === 'IMG' || t === 'BUTTON';
      var metin = false;
      if (!denetim) {
        for (var c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { metin = true; break; }
      }
      if (!denetim && !metin) continue;
      var r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      top += kesisimAlani(kutu, { x: r.left, y: r.top, w: r.width, h: r.height });
    }
    return top;
  }
  function bilgiEnAzOrten(grupEl, grupKutu, hedefEl, cw, ch, W, H, hedefKutu, adayHesapla) {
    if (!grupEl || !grupKutu || grupKutu.w * grupKutu.h < 0.4 * W * H || !grupEl.querySelector('#oyside')) return null; /* yalnız Oyna paneli */
    var sbUst = altBarUstu(), altPay = sbUst !== null ? (H - sbUst) + GAP : KENAR;
    var xs = [Math.min(W - cw - KENAR, grupKutu.x + grupKutu.w - cw - KENAR), Math.max(KENAR, grupKutu.x + KENAR)];
    var yMin = Math.max(KENAR, grupKutu.y + KENAR), yMax = Math.max(yMin, H - ch - altPay);
    var enIyi = null, enSkor = Infinity, yi, xi;
    for (xi = 0; xi < xs.length; xi++) {
      for (yi = 0; yi <= 32; yi++) {
        var y = yMin + (yMax - yMin) * yi / 32;
        var a = adayHesapla({ ad: 'bilgi', x: xs[xi], y: y });
        if (a.hedefSkor !== 0) continue;
        var skor = bilgiAlani({ x: a.x, y: a.y, w: cw, h: ch }, grupEl);
        if (skor < enSkor) { enSkor = skor; enIyi = a; }
      }
    }
    return enIyi;
  }
  function kartKonumuMasaustu(tr, ozelKorner, tercih, hedefElParam) {
    var cw = card.offsetWidth || KART_GENISLIK, ch = card.offsetHeight || 200;
    var W = window.innerWidth, H = window.innerHeight;
    card.classList.remove('tur-p-alt'); card.classList.remove('tur-p-ust');
    card.style.right = ''; card.style.bottom = '';
    if (kartYeriSabitMi()) {
      var sbUstSabit = altBarUstu();
      var altPaySabit = sbUstSabit !== null ? (H - sbUstSabit) + GAP : GAP;
      var sabitY = Math.max(KENAR, H - ch - altPaySabit);
      var solKutu = { x: KENAR, y: sabitY, w: cw, h: ch };
      var hedefKutuSabit = tr ? { x: tr.left, y: tr.top, w: tr.width, h: tr.height } : null;
      var solda = !(hedefKutuSabit && kesisimAlani(solKutu, hedefKutuSabit) > 0);
      card.style.left = (solda ? KENAR : Math.max(KENAR, W - cw - GAP)) + 'px';
      card.style.top = sabitY + 'px';
      return solda ? 'sol' : 'sag';
    }
    if (ozelKorner) {
      var sbUst = altBarUstu();
      var altPay = sbUst !== null ? (H - sbUst) + GAP : GAP;
      var kx = Math.max(KENAR, Math.min(W - cw - GAP, W - cw - GAP));
      var ky = Math.max(KENAR, H - ch - altPay);
      card.style.left = kx + 'px'; card.style.top = ky + 'px';
      return 'sag';
    }
    if (!tr) {
      card.style.left = Math.max(KENAR, Math.round((W - cw) / 2)) + 'px';
      card.style.top = Math.max(KENAR, Math.round((H - ch) / 2)) + 'px';
      return 'orta';
    }
    var adaylar = [
      { ad: 'sag', x: tr.right + GAP, y: tr.top },
      { ad: 'alt', x: tr.left, y: tr.bottom + GAP },
      { ad: 'sol', x: tr.left - cw - GAP, y: tr.top },
      { ad: 'ust', x: tr.left, y: tr.top - ch - GAP }
    ];
    var hedefKutu = { x: tr.left, y: tr.top, w: tr.width, h: tr.height };
    var grupKutu = null;
    var grupEl = hedefGrupEl(hedefElParam);
    if (grupEl) {
      try {
        var gr = grupEl.getBoundingClientRect();
        if (gr.width > 0 && gr.height > 0) grupKutu = { x: gr.left, y: gr.top, w: gr.width, h: gr.height };
      } catch (e) { }
    }
    /* V4: hedef geniş bir grubun içindeyse yanındaki yerler grubun içine düşer; grubun hemen dışını da aday yap. */
    if (grupKutu) {
      adaylar.push(
        { ad: 'grup-ust', x: tr.left, y: grupKutu.y - ch - GAP },
        { ad: 'grup-sag', x: grupKutu.x + grupKutu.w + GAP, y: tr.top },
        { ad: 'grup-sol', x: grupKutu.x - cw - GAP, y: tr.top },
        { ad: 'grup-alt', x: tr.left, y: grupKutu.y + grupKutu.h + GAP }
      );
    }
    var adayHesapla = function (a) {
      var kx2 = Math.max(KENAR, Math.min(a.x, Math.max(KENAR, W - cw - KENAR)));
      var ky2 = Math.max(KENAR, Math.min(a.y, Math.max(KENAR, H - ch - KENAR)));
      var kartKutu = { x: kx2, y: ky2, w: cw, h: ch };
      var hedefSkor = kesisimAlani(kartKutu, hedefKutu);
      var grupSkor = grupKutu ? kesisimAlani(kartKutu, grupKutu) : 0;
      return { ad: a.ad, x: kx2, y: ky2, skor: hedefSkor, hedefSkor: hedefSkor, grupSkor: grupSkor, tam: hedefSkor === 0 && Math.abs(kx2 - a.x) < 1 && Math.abs(ky2 - a.y) < 1 };
    };
    /* V4-B1: önce hedefin grubuyla hiç kesişmeyen, yoksa yalnız hedefle kesişmeyen, o da yoksa kesişimi en az olan.
       sag tercihinde ekranın sağı adayı (Denetçi üstü) aynı havuzda öncelikli tutulur. */
    var tumu = adaylar.map(adayHesapla);
    if (tercih === 'sag') tumu.unshift(adayHesapla({ ad: 'sag-ekran', x: W - cw - KENAR, y: tr.top }));
    var havuzdanSec = function (havuz) {
      var i, j;
      if (!havuz.length) return null;
      if (tercih === 'sag') {
        for (i = 0; i < havuz.length; i++) if (havuz[i].ad === 'sag-ekran') return havuz[i];
      }
      if (tercih === 'sag' || tercih === 'sol' || tercih === 'alt' || tercih === 'ust') {
        for (i = 0; i < havuz.length; i++) if (havuz[i].ad === tercih && havuz[i].tam) return havuz[i];
      }
      for (i = 0; i < adaylar.length; i++) {
        for (j = 0; j < havuz.length; j++) if (havuz[j].ad === adaylar[i].ad && havuz[j].tam) return havuz[j];
      }
      for (i = 0; i < adaylar.length; i++) {
        for (j = 0; j < havuz.length; j++) if (havuz[j].ad === adaylar[i].ad) return havuz[j];
      }
      return havuz[0];
    };
    var havuzA = tumu.filter(function (h) { return h.grupSkor === 0 && h.hedefSkor === 0; });
    var havuzB = tumu.filter(function (h) { return h.hedefSkor === 0; });
    var enIyi = havuzA.length ? havuzdanSec(havuzA) : (havuzB.length ? havuzdanSec(havuzB) : null);
    /* V4-C kart-oyna: grup ekranı kaplıyorsa (Oyna paneli) grupla kesişmeden kaçış yok; kartı grubun içinde
       en az bilgi örten yere koy: sağ/sol kenar boyunca adaylar, ölçüt = örtülen metin/denetim + oyun alanı. */
    if (!enIyi || (!havuzA.length && !tercih)) {
      var bilgiEn = bilgiEnAzOrten(grupEl, grupKutu, hedefElParam, cw, ch, W, H, hedefKutu, adayHesapla);
      if (bilgiEn) enIyi = bilgiEn;
    }
    if (!enIyi) {
      for (var hi = 0; hi < tumu.length; hi++) {
        var hh = tumu[hi];
        if (hh.ad === 'sag-ekran') continue;
        if (!enIyi || hh.hedefSkor < enIyi.hedefSkor || (hh.hedefSkor === enIyi.hedefSkor && hh.grupSkor < enIyi.grupSkor)) enIyi = hh;
      }
      if (!enIyi) enIyi = tumu[0];
    }
    card.style.left = Math.round(enIyi.x) + 'px';
    card.style.top = Math.round(enIyi.y) + 'px';
    return enIyi.ad === 'sag-ekran' ? 'sag' : String(enIyi.ad).replace('grup-', '');
  }

  /* --- telefon: klavye / menü / sayfa açıkken kompakt bant yerleşimi --- */
  var bantSon = '';
  var kartKesAnahtar = '', kartKesKompakt = false;
  function gorunurAltSinir() {
    var vv = window.visualViewport, H = window.innerHeight;
    if (!vv) return H;
    return Math.min(H, Math.round(vv.height + vv.offsetTop));
  }
  function yazanAlanKutusu() {
    var ae = document.activeElement;
    if (!ae || !(ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable)) return null;
    try { if (ae.closest && ae.closest('.tur-root,.tur-alistirma,.tur-hap')) return null; } catch (e) { }
    var r = ae.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return null;
    return { x: r.left - 4, y: r.top - 4, w: r.width + 8, h: r.height + 8 };
  }
  function acikKatmanKutulari() {
    var out = [], i, c, r;
    try {
      var ch = document.body ? document.body.children : [];
      for (i = 0; i < ch.length; i++) {
        c = ch[i];
        if (c.id === 'menu' || (c.classList && c.classList.contains('submenu'))) {
          r = c.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) out.push({ x: r.left, y: r.top, w: r.width, h: r.height });
        }
      }
      var shl = document.querySelectorAll('#dk-msheet,.dk-msel-sheet');
      for (i = 0; i < shl.length; i++) { r = shl[i].getBoundingClientRect(); if (r.width > 0 && r.height > 0) out.push({ x: r.left, y: r.top, w: r.width, h: r.height }); }
    } catch (e) { }
    return out;
  }
  /* h yüksekliğinde bir bant için dikey konum seç: örtülen alan (yazılan alan > katman > hedef) en az olan aday. */
  function bantYeriSec(h, kacin, katman, son) {
    var W = window.innerWidth, vb = gorunurAltSinir(), vv = window.visualViewport;
    var u0 = vv ? vv.offsetTop : 0, adaylar = [], i, best = null;
    adaylar.push({ e: 'ust', y: u0 + 8, p: 0 });
    adaylar.push({ e: 'alt', y: vb - 8 - h, p: 1 });
    for (i = 0; i < katman.length; i++) {
      adaylar.push({ e: 'kust', y: katman[i].y - 6 - h, p: 0.5 });
      adaylar.push({ e: 'kalt', y: katman[i].y + katman[i].h + 6, p: 1.5 });
    }
    for (i = 0; i < adaylar.length; i++) {
      var c = adaylar[i];
      if (c.y < u0 || c.y + h > vb) continue;
      var kutu = { x: KENAR, y: c.y, w: W - KENAR * 2, h: h }, sc = c.p, j;
      for (j = 0; j < kacin.length; j++) sc += kesisimAlani(kutu, kacin[j].k) * kacin[j].w;
      if (c.e === son) sc -= 0.6;
      if (!best || sc < best.sc) best = { sc: sc, y: c.y, e: c.e };
    }
    if (!best) best = { sc: 0, y: u0 + 8, e: 'ust' };
    return best;
  }
  function bantKacinilacaklar(tr, alan, katman) {
    var k = [], i;
    if (alan) k.push({ k: alan, w: 100 });
    for (i = 0; i < katman.length; i++) k.push({ k: katman[i], w: 10 });
    if (tr) k.push({ k: { x: tr.left - DOLGU, y: tr.top - DOLGU, w: tr.width + DOLGU * 2, h: tr.height + DOLGU * 2 }, w: 3 });
    return k;
  }
  function kartBantYerles(tr, alan, katman) {
    var vb = gorunurAltSinir();
    card.style.left = KENAR + 'px'; card.style.right = KENAR + 'px'; card.style.width = 'auto';
    card.style.maxHeight = card.classList.contains('tur-kompakt-ac') ? Math.max(120, vb - 16) + 'px' : '';
    var h = card.offsetHeight || 64;
    var sec = bantYeriSec(h, bantKacinilacaklar(tr, alan, katman), katman, bantSon);
    bantSon = sec.e;
    card.style.top = Math.round(sec.y) + 'px'; card.style.bottom = 'auto';
    var ustte = sec.y + h / 2 < vb / 2;
    card.classList.toggle('tur-p-ust', ustte); card.classList.toggle('tur-p-alt', !ustte);
    return ustte ? 'ust' : 'alt';
  }
  function kartBantTemizle() {
    if (card.style.right || card.style.width || card.style.maxHeight) { card.style.right = ''; card.style.width = ''; card.style.maxHeight = ''; }
    bantSon = '';
  }
  function alistirmaBantGuncelle() {
    if (!alistirmaEl || alistirmaEl.hidden) return;
    var tel = isTelefon();
    var klavye = tel && document.documentElement.classList.contains('klavye-acik');
    var katman = tel ? acikKatmanKutulari() : [];
    var kompakt = klavye || katman.length > 0;
    alistirmaEl.classList.toggle('tur-kompakt', kompakt);
    if (!kompakt) { alistirmaEl.style.top = ''; alistirmaEl.style.bottom = ''; return; }
    var h = alistirmaEl.offsetHeight || 80;
    var sec = bantYeriSec(h, bantKacinilacaklar(null, yazanAlanKutusu(), katman), katman, alistirmaEl._bantSon || '');
    alistirmaEl._bantSon = sec.e;
    alistirmaEl.style.top = Math.round(sec.y) + 'px'; alistirmaEl.style.bottom = 'auto';
  }
  function bantTik() {
    try {
      if (isTelefon() && hap && !hap.hidden && state.kucuk) hapKonumu();
      if (alistirmaAktif) alistirmaBantGuncelle();
    } catch (e) { }
  }

  function kartKonumuTelefon(tr, ozelKorner) {
    var W = window.innerWidth, H = window.innerHeight;
    card.style.left = ''; card.style.top = '';
    card.style.bottom = '';
    if (ozelKorner) { card.classList.add('tur-p-ust'); card.classList.remove('tur-p-alt'); card.style.bottom = ''; return 'ust'; }
    if (tr) {
      /* Alt sayfa hedefle kesişirse kartı üste taşı; üst de kesişiyorsa eski yarı kuralına dön. */
      var cw = card.offsetWidth || Math.max(0, W - KENAR * 2), ch = card.offsetHeight || 200;
      var barUstu0 = altBarUstu();
      var altPay = barUstu0 !== null ? (H - barUstu0) + KENAR : KENAR;
      var hedefKutu = { x: tr.left, y: tr.top, w: tr.width, h: tr.height };
      var altKes = kesisimAlani({ x: KENAR, y: H - altPay - ch, w: cw, h: ch }, hedefKutu);
      if (altKes > 0) {
        var ustKes = kesisimAlani({ x: KENAR, y: KENAR, w: cw, h: ch }, hedefKutu);
        var usteTasi = ustKes === 0 || (tr.top + tr.height / 2) > H / 2;
        if (usteTasi) {
          card.classList.add('tur-p-ust'); card.classList.remove('tur-p-alt'); card.style.bottom = '';
          /* T1-7: kart üstteyse ve hedef kartın altında (kartla kesişerek) kalıyorsa hedefi aşağı kaydır; aynı hedef için bir kez */
          if (lastTargetEl && kaydirildiEl !== lastTargetEl) {
            if (kesisimAlani({ x: KENAR, y: KENAR, w: cw, h: ch }, hedefKutu) > 0) {
              kaydirildiEl = lastTargetEl;
              try { lastTargetEl.scrollIntoView({ block: 'end' }); } catch (e) { }
            } else {
              var barUstuU = altBarUstu();
              if (barUstuU !== null && tr.bottom > barUstuU) {
                kaydirildiEl = lastTargetEl;
                try { lastTargetEl.scrollIntoView({ block: 'end' }); } catch (e) { }
              }
            }
          }
          return 'ust';
        }
      }
    }
    card.classList.add('tur-p-alt'); card.classList.remove('tur-p-ust');
    var barUstu = altBarUstu();
    if (barUstu !== null) card.style.bottom = Math.round((H - barUstu) + KENAR) + 'px';
    /* T1-7: kart alttaysa ve hedef kartın altında kalıyorsa hedefi yukarı kaydır; hedef alt çubukların arkasındaysa görünür alana al. Aynı hedef için bir kez. */
    if (tr && lastTargetEl && kaydirildiEl !== lastTargetEl) {
      var cw2 = card.offsetWidth || Math.max(0, W - KENAR * 2), ch2 = card.offsetHeight || 200;
      var altPay2 = barUstu !== null ? (H - barUstu) + KENAR : KENAR;
      var kartKutuAlt = { x: KENAR, y: H - altPay2 - ch2, w: cw2, h: ch2 };
      var hedefKutu2 = { x: tr.left, y: tr.top, w: tr.width, h: tr.height };
      if (kesisimAlani(kartKutuAlt, hedefKutu2) > 0) {
        kaydirildiEl = lastTargetEl;
        try { lastTargetEl.scrollIntoView({ block: 'start' }); } catch (e) { }
      } else if (barUstu !== null && tr.bottom > barUstu) {
        kaydirildiEl = lastTargetEl;
        try { lastTargetEl.scrollIntoView({ block: 'end' }); } catch (e) { }
      }
    }
    return 'alt';
  }

  function konumGuncelle() {
    var s = adim();
    if (!s) return;
    var hAd = hedefAdi(s);
    var ozelKorner = !hAd && s.tur === 'eylem';
    var hedefEl = hAd ? hedefBul(hAd) : null;
    var dSig = dinamikImza(s, hAd);
    if (dSig !== lastDinamikSig) { lastDinamikSig = dSig; kartIcerigiGuncelle(); }
    menuDurumuGuncelle();
    if (isTelefon() && hAd === 'arka-plan-sec' && !hedefEl) {
      var denetciAnahtar = state.adim + '|' + hAd + '|' + (typeof U !== 'undefined' && U.sel ? (U.sel.k + ':' + U.sel.id) : '');
      if (denetciAcmaAnahtar !== denetciAnahtar) { denetciAcmaAnahtar = denetciAnahtar; panelAc('denetci'); }
    } else if (hedefEl) { denetciAcmaAnahtar = null; }
    var tr = null, bulundu = false;
    if (hedefEl) {
      if (hedefEl !== lastTargetEl) { lastTargetEl = hedefEl; kaydirildiEl = null; }
      var r = hedefEl.getBoundingClientRect();
      var gk = gorunurKutu(hedefEl, r);
      /* Kabın içinde yarım kalan hedefi bir kez görünür kıl (ör. küçük Varlıklar penceresindeki karo). */
      if (gk && kaydirildiEl !== hedefEl && r.width * r.height > 0 && (gk.width * gk.height) / (r.width * r.height) < 0.8) {
        kaydirildiEl = hedefEl;
        try { hedefEl.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { }
        r = hedefEl.getBoundingClientRect(); gk = gorunurKutu(hedefEl, r);
      }
      if (gk && rectEkrandaMi(gk) && ustteMi(hedefEl)) { tr = gk; bulundu = true; }
      else if (kaydirildiEl !== hedefEl) {
        kaydirildiEl = hedefEl;
        try { hedefEl.scrollIntoView({ block: 'center' }); } catch (e) { }
        var r2 = hedefEl.getBoundingClientRect();
        var gk2 = gorunurKutu(hedefEl, r2);
        if (gk2 && rectEkrandaMi(gk2) && ustteMi(hedefEl)) { tr = gk2; bulundu = true; }
      }
    }
    /* T5-4: hedefi açık bir iletişim kutusu örtüyorsa halkayı kutunun kapatma düğmesine taşı,
       görev satırında geçici olarak "Önce açık pencereyi kapat" yaz; düğme yoksa aşağıdaki
       "yeri görünmüyor · Göster" davranışı sürer. Kutu kapanınca normal hedefe dönülür. */
    var dialogKapatAktif = false;
    if (!bulundu && hedefEl) {
      var kapatEl = null;
      try { kapatEl = ortenDialogKapatDugmesi(hedefEl); } catch (e) { kapatEl = null; }
      if (kapatEl) {
        var kr = kapatEl.getBoundingClientRect();
        if (kr.width > 0 && kr.height > 0 && rectEkrandaMi(kr)) {
          hedefEl = kapatEl; tr = kr; bulundu = true; dialogKapatAktif = true;
          if (lastTargetEl !== kapatEl) { lastTargetEl = kapatEl; kaydirildiEl = null; }
        }
      }
    }
    if (dialogKapatAktif) {
      el.gorev.hidden = false;
      el.gorevText.textContent = 'Önce açık pencereyi kapat';
      el.gorev.classList.remove('tur-ok');
    } else if (dialogGorevAcik) {
      try { kartIcerigiGuncelle(); } catch (e) { }
    }
    dialogGorevAcik = dialogKapatAktif;
    /* C-Ders-03: hedefsiz adımda (hAd yok) "yeri görünmüyor" uyarısı çıkmaz; uyarı yalnız hedefi olup bulunamayan adım içindir */
    var yok = !!hAd && !ozelKorner && !bulundu;
    if (yok !== yokGoster) { yokGoster = yok; el.yok.hidden = !yok; }
    /* telefonda tekrarlı "Göster": yeri yokken alttaki demo düğmesi gizlenir; adımda telefonMetin varsa "yeri görünmüyor" notu da (metin yolu zaten söylüyor) */
    card.classList.toggle('tur-yok-acik', !!(yok && isTelefon()));
    card.classList.toggle('tur-yok-tm', !!(yok && isTelefon() && alanDeger(s.telefonMetin)));
    if (!bulundu && !ozelKorner) dispRect = null;

    var yan = '';
    var klavyeAcik = isTelefon() && document.documentElement.classList.contains('klavye-acik');
    var kisaEkran = isTelefon() && window.innerHeight < 560;
    if (isTelefon()) yan = kartKonumuTelefon(tr, ozelKorner);
    else yan = kartKonumuMasaustu(tr, ozelKorner, alanDeger(s.yer), bulundu ? hedefEl : null);
    /* T1-5 + T4-1/2: klavye, kısa ekran (<560), açık menü/sayfa ya da hedef menüdeyken kompakt kart (2-3 satır bant) */
    var tel = isTelefon();
    var katman = tel ? acikKatmanKutulari() : [];
    /* P2-4 (M3-9): klavye yokken kart iki yanda da hedefle kesişiyorsa (ör. tüm ekranı kaplayan Lua alanı) adım boyunca kompakt banda geç; kullanıcı dokunup açabilir */
    var kesAnahtar = state.adim + '|' + (hAd || '');
    if (kesAnahtar !== kartKesAnahtar) { kartKesAnahtar = kesAnahtar; kartKesKompakt = false; }
    if (tel && bulundu && tr && !kartKesKompakt && !klavyeAcik && !kisaEkran && !menuHedef && katman.length === 0 && !card.classList.contains('tur-kompakt')) {
      var kcr = card.getBoundingClientRect();
      if (kesisimAlani({ x: kcr.left, y: kcr.top, w: kcr.width, h: kcr.height }, { x: tr.left, y: tr.top, w: tr.width, h: tr.height }) > 0) kartKesKompakt = true;
    }
    var bantKip = tel && !menuHedef && (klavyeAcik || katman.length > 0 || kartKesKompakt);
    var kompakt = klavyeAcik || kisaEkran || menuHedef || bantKip;
    card.classList.toggle('tur-kompakt-bilgi', !!(kompakt && s.tur === 'bilgi'));
    if (kompakt) {
      if (!kompaktOnceki) card.classList.remove('tur-kompakt-ac');
      card.classList.add('tur-kompakt');
      if (bantKip) {
        yan = kartBantYerles(bulundu ? tr : null, klavyeAcik ? yazanAlanKutusu() : null, katman);
      } else kartBantTemizle();
    } else {
      card.classList.remove('tur-kompakt', 'tur-kompakt-ac');
      kartBantTemizle();
    }
    kompaktOnceki = kompakt;
    /* T4-1: menü hedefinde kart, hedefin karşı kenarına (üst/alt) kompakt yerleşir */
    if (menuHedef && tr) {
      var ustteYerles = (tr.top + tr.height / 2) > window.innerHeight / 2;
      card.classList.remove('tur-p-alt', 'tur-p-ust');
      card.classList.add(ustteYerles ? 'tur-p-ust' : 'tur-p-alt');
      if (isTelefon()) { card.style.top = ''; card.style.bottom = ''; card.style.left = ''; card.style.right = ''; }
      else if (ustteYerles) { card.style.top = '8px'; card.style.bottom = ''; card.style.left = '8px'; card.style.right = ''; }
      else { card.style.top = ''; card.style.bottom = '8px'; card.style.left = '8px'; card.style.right = ''; }
      yan = ustteYerles ? 'ust' : 'alt';
    }

    if (bulundu && tr) {
      var genis = { x: tr.left - DOLGU, y: tr.top - DOLGU, w: tr.width + DOLGU * 2, h: tr.height + DOLGU * 2 };
      /* P2-3: telefonda halka ekranın dışına taşmasın (tam genişlikli alanlarda sağ kenar kesilmesin) */
      if (tel) {
        var sx = Math.max(3, genis.x), sy = Math.max(3, genis.y);
        var sx2 = Math.min(window.innerWidth - 3, genis.x + genis.w), sy2 = Math.min(gorunurAltSinir() - 3, genis.y + genis.h);
        if (sx2 > sx && sy2 > sy) genis = { x: sx, y: sy, w: sx2 - sx, h: sy2 - sy };
      }
      delikCiz(genis);
    } else { delikCiz(null); }

    try { odakKipiGuncelle(bulundu ? hedefEl : null); } catch (e) { }
    card.classList.add('tur-yerlendi');
    if (yan !== lastSide) {
      lastSide = yan;
      if (s.poz === 'goster') maskotSig = '';
      maskotGuncelle(yan === 'sag' ? 'sol' : (yan === 'sol' ? 'sag' : 'sag'));
    } else if (telefonKategori !== isTelefon()) {
      maskotSig = ''; maskotGuncelle('sag');
    }
    if (telefonKategori !== isTelefon()) kartIcerigiGuncelle();
  }

  /* --- döngü ve denetim --- */
  function dongu() {
    rafId = null;
    if (!state.aktif || state.kucuk || modalTip || alistirmaAktif) return;
    konumGuncelle();
    rafId = window.requestAnimationFrame(dongu);
  }
  function donguBaslat() { if (rafId === null && state.aktif && !state.kucuk && !modalTip && !alistirmaAktif) rafId = window.requestAnimationFrame(dongu); }
  function donguDurdur() { if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; } }
  function zamanlaKapat() { if (autoTimer !== null) { clearTimeout(autoTimer); autoTimer = null; } }

  function bittiKontrol() {
    if (!state.aktif || state.kucuk || modalTip || alistirmaAktif) return;
    var s = adim();
    if (!s || s.tur !== 'eylem' || typeof s.bitti !== 'function') return;
    var tamam = false;
    try { tamam = !!s.bitti(); } catch (e) { tamam = false; }
    if (tamam && !state.doneGosterildi) {
      state.doneGosterildi = true;
      /* varisTamam giriş anındaki görüntüye göre belirlenir (goster/devamEt);
         sonradan tamamlanan görev yeni yapılmış sayılır ve kendiliğinden ilerler. */
      bittiUI();
      kartIcerigiGuncelle();
      if (!state.varisTamam) {
        zamanlaKapat();
        autoTimer = setTimeout(function () {
          autoTimer = null;
          if (state.aktif && !state.kucuk && state.doneGosterildi) sonraki();
        }, (typeof s.bekleme === 'number' ? s.bekleme : 700));
      }
    } else if (!tamam && state.doneGosterildi) {
      state.doneGosterildi = false; state.varisTamam = false;
      zamanlaKapat();
      bittiUI(); kartIcerigiGuncelle();
    }
  }

  /* --- gezinme --- */
  function sonrakiIndeks() {
    var l = aktifAdimlar(), i = state.adim + 1;
    while (i < l.length && isTelefon() && l[i].telefondaAtla) i++;
    return i;
  }
  function oncekiIndeks() {
    var l = aktifAdimlar(), i = state.adim - 1;
    while (i >= 0 && isTelefon() && l[i].telefondaAtla) i--;
    return i;
  }
  function sonraki() {
    zamanlaKapat();
    var i = sonrakiIndeks();
    if (i >= aktifAdimlar().length) { bitir(); return; }
    goster(i);
  }
  function geri() {
    zamanlaKapat();
    var i = oncekiIndeks();
    if (i < 0) return;
    goster(i);
  }
  function ileri() {
    var s = adim();
    if (s.tur === 'bilgi') sonraki();
    else if (state.doneGosterildi) sonraki();
  }
  function duyur() {
    var km = konumMetni(), s = adim();
    try { liveEl.textContent = 'Adım ' + (km.no ? km.no : 0) + ' / ' + km.toplam + ': ' + adimMetni(s); } catch (e) { }
  }
  function varsayilanHazirla(s) {
    if (!s) return;
    var hAd = hedefAdi(s);
    if (!hAd) return;
    var tv = null;
    try { tv = (typeof U !== 'undefined') ? U.view : null; } catch (e) { }
    var editorde = tv === 'yaz' || tv === 'akis' || tv === 'sahne' || (typeof tv === 'string' && tv.indexOf('ca-') === 0);
    if (hAd === 'sahne-adi' || hAd === 'yeni-blok' || hAd === 'arka-plan' || hAd === 'secim-blok') goGuvenli('yaz');
    else if (hAd === 'akis-tuval' || hAd === 'kip-akis') goGuvenli('akis');
    else if (hAd === 'sahne-tuval' || hAd === 'kip-sahne') goGuvenli('sahne');
    else if (hAd === 'karakter-yeni' || hAd === 'karakter-ad') { goGuvenli('karakter'); panelAc('karakter'); }
    else if (hAd === 'arka-plan-sec') { if (!editorde) goGuvenli('yaz'); panelAc('denetci'); }
    else if (hAd === 'sorunlar' || hAd === 'sahneler' || hAd === 'denetci') { if (!editorde) goGuvenli('yaz'); panelAc(hAd); }
    else if (hAd === 'yeni-sahne') { goGuvenli('yaz'); panelAc('sahneler'); }
    else if (hAd === 'secenek-hedef') {
      var adimlar = aktifAdimlar();
      for (var si = 0; si < adimlar.length; si++) {
        if (adimlar[si].id === 'secenek-hedef' && adimlar[si].hazirla) { adimlar[si].hazirla(); break; }
      }
    }
    else if (!editorde) goGuvenli('yaz');
  }
  function hazirlaCalistir(s) {
    if (!s) return;
    try { if (typeof s.hazirla === 'function') s.hazirla(); else varsayilanHazirla(s); } catch (e) { }
  }
  function girisBittiMi(s) {
    try { return !!(s && s.tur === 'eylem' && typeof s.bitti === 'function' && s.bitti()); } catch (e) { return false; }
  }
  function goster(idx) {
    var liste = aktifAdimlar();
    if (!liste.length || idx < 0 || idx >= liste.length) return;
    if (isTelefon() && liste[idx].telefondaAtla) {
      var j = idx + 1;
      while (j < liste.length && liste[j].telefondaAtla) j++;
      if (j >= liste.length) { bitir(); return; }
      idx = j;
    }
    zamanlaKapat();
    try { hayaletDurdur(); } catch (e) { }
    if (otomatikGosterZaman !== null) { try { clearTimeout(otomatikGosterZaman); } catch (e) { } otomatikGosterZaman = null; }
    if (ilkKartNotuAdim !== null && idx !== ilkKartNotuAdim) ilkKartNotuAyarla('');
    state.adim = idx; state.aktif = true; state.kucuk = false; state.bitti = false; state.kapali = false;
    buOturumDers = state.ders;
    state.doneGosterildi = false; state.girisZamani = Date.now();
    state.varisTamam = girisBittiMi(liste[idx]);
    dispRect = null; lastSide = ''; maskotSig = ''; ipucuSig = ''; yokGoster = null; lastTargetEl = null; kaydirildiEl = null;
    lastDinamikSig = ''; denetciAcmaAnahtar = null; kompaktOnceki = false; dialogGorevAcik = false;
    try { card.classList.remove('tur-kompakt-ac', 'tur-kompakt-bilgi'); } catch (e) { }
    var s = adim();
    root.hidden = false; hap.hidden = true;
    root.classList.toggle('tur-eylem', s.tur === 'eylem');
    card.classList.toggle('tur-korner', !hedefAdi(s) && s.tur === 'eylem');
    card.classList.remove('tur-yerlendi');
    if (!azaltHareket()) { card.classList.remove('tur-anim'); void card.offsetWidth; card.classList.add('tur-anim'); }
    kartIcerigiGuncelle();
    lastDinamikSig = dinamikImza(s, hedefAdi(s));
    duyur();
    kaydet();
    try { hikayeKaydet(false); } catch (e) { }
    if (typeof s.hazirla === 'function') { try { s.hazirla(); } catch (e) { } }
    telefonSayfasiniKapatGerekirse();
    menuDurumuGuncelle();
    /* hazirla() adımı hazırlar; varsayılan hazırlama yalnız "Göster" düğmesiyle
       çalışır (görevi motorun kullanıcı yerine yapmaması için kendiliğinden koşulmaz). */
    donguBaslat();
    try { odakKipiGuncelle(); } catch (e) { }
    try { dersPencereButcesiKontrol(); } catch (e) { }
    try { el.speaker.focus({ preventScroll: true }); } catch (e) { try { el.speaker.focus(); } catch (e2) { } }
    otomatikGosterPlanla();
  }
  function kucult() {
    if (!state.aktif) return;
    zamanlaKapat();
    try { hayaletDurdur(); } catch (e) { }
    if (otomatikGosterZaman !== null) { try { clearTimeout(otomatikGosterZaman); } catch (e) { } otomatikGosterZaman = null; }
    state.kucuk = true; state.kapali = false;
    donguDurdur();
    try { odakTemizle(); } catch (e) { }
    root.hidden = true;
    kartIcerigiGuncelle();
    try { el.hapMaskot.innerHTML = maskotHtml(adim().kim, 'selam', 24, {}); } catch (e) { }
    hap.hidden = false;
    hapKonumu();
    kaydet();
  }
  function hapKonumu() {
    var H = window.innerHeight, W = window.innerWidth;
    var ust = altBarUstu();
    var alt = ust !== null ? (H - ust) + KENAR : (isTelefon() ? 0 : 36);
    if (!isTelefon()) { hap.style.bottom = Math.round(alt) + 'px'; hap.style.top = ''; hap.style.left = ''; hap.style.right = ''; return; }
    var klavye = document.documentElement.classList.contains('klavye-acik');
    if (ust === null) alt = klavye ? KENAR : 72;
    var vb = gorunurAltSinir(), vv = window.visualViewport;
    var w = hap.offsetWidth || 220, h = hap.offsetHeight || 44;
    var altY = Math.min(H - alt, vb - KENAR) - h, ustY = (vv ? vv.offsetTop : 0) + KENAR;
    /* hedefi / yazılan alanı / açık menüyü örten köşe yerine karşı köşe */
    var kacin = [], hr = null;
    try {
      var hAd = hedefAdi(adim()), hEl = hAd ? hedefBul(hAd) : null;
      if (hEl) { var r = hEl.getBoundingClientRect(); if (r.width > 0 && r.height > 0) hr = { x: r.left, y: r.top, w: r.width, h: r.height }; }
    } catch (e) { }
    var alan = yazanAlanKutusu(), katman = acikKatmanKutulari(), i;
    if (hr) kacin.push({ k: hr, w: 5 });
    if (alan) kacin.push({ k: alan, w: 100 });
    for (i = 0; i < katman.length; i++) kacin.push({ k: katman[i], w: 3 });
    var adaylar = [{ x: KENAR, y: altY, p: 0 }, { x: W - KENAR - w, y: altY, p: 1 }, { x: KENAR, y: ustY, p: 2 }, { x: W - KENAR - w, y: ustY, p: 3 }];
    var best = null;
    for (i = 0; i < adaylar.length; i++) {
      var c = adaylar[i], kutu = { x: c.x, y: c.y, w: w, h: h }, sc = c.p * 0.1, j;
      for (j = 0; j < kacin.length; j++) sc += kesisimAlani(kutu, kacin[j].k) * kacin[j].w;
      if (!best || sc < best.sc) best = { sc: sc, x: c.x, y: c.y };
    }
    hap.style.left = Math.round(best.x) + 'px'; hap.style.right = 'auto';
    hap.style.top = Math.round(best.y) + 'px'; hap.style.bottom = 'auto';
  }
  function devamEt() {
    if (!state.aktif || state.bitti || alistirmaAktif) return;
    if (!state.kucuk) { donguBaslat(); return; }
    state.kucuk = false; state.kapali = false;
    state.doneGosterildi = false; state.girisZamani = Date.now();
    state.varisTamam = girisBittiMi(adim());
    hap.hidden = true;
    root.hidden = false;
    kartIcerigiGuncelle();
    duyur();
    kaydet();
    donguBaslat();
    try { odakKipiGuncelle(); } catch (e) { }
    try { el.speaker.focus({ preventScroll: true }); } catch (e) { }
    otomatikGosterPlanla();
    setTimeout(bittiKontrol, 60);
  }
  function hapGosterKalinti() {
    var ders = aktifDers();
    if (!ders || state.tamam[state.ders] || state.kapali) return false;
    var liste = ders.adimlar || [];
    if (!liste.length) return false;
    var idx = state.adim;
    if (idx < 0 || idx >= liste.length) idx = 0;
    if (isTelefon() && liste[idx].telefondaAtla) {
      idx++;
      while (idx < liste.length && liste[idx].telefondaAtla) idx++;
      if (idx >= liste.length) idx = liste.length - 1;
    }
    var ilk = ilkEylemIndeksi(ders);
    if (ders.proje && ders.proje !== 'mevcut' && idx >= ilk) {
      idx = ilk;
      secimYapildi = false;
      dersBaslangicHazirla(ders);
      buOturumDers = ders.id;
    }
    state.adim = idx; state.aktif = true; state.kucuk = true; state.bitti = false;
    root.hidden = true;
    kartIcerigiGuncelle();
    try { el.hapMaskot.innerHTML = maskotHtml(adim() ? adim().kim : 'ayaz', 'selam', 24, {}); } catch (e) { }
    hap.hidden = false;
    hapKonumu();
    kaydet();
    return true;
  }
  function durdur(bittiBayrak) {
    zamanlaKapat();
    try { hayaletDurdur(); } catch (e) { }
    if (otomatikGosterZaman !== null) { try { clearTimeout(otomatikGosterZaman); } catch (e) { } otomatikGosterZaman = null; }
    donguDurdur();
    try { dersEkPanelleriniKapat(); } catch (e) { }
    try { odakTemizle(); } catch (e) { }
    state.aktif = false; state.kucuk = false; state.bitti = !!bittiBayrak;
    root.hidden = true; hap.hidden = true;
    kaydet();
  }
  function alistirmaDersBilgisi() {
    var ders = aktifDers();
    var al = ders && ders.alistirma;
    return (al && Array.isArray(al.gorevler)) ? al : null;
  }
  function alistirmaGizle() {
    alistirmaAktif = false;
    alistirmaBitirHazir = false;
    if (alistirmaTimer !== null) { try { clearInterval(alistirmaTimer); } catch (e) { } alistirmaTimer = null; }
    try { if (alistirmaEl) alistirmaEl.hidden = true; } catch (e) { }
  }
  function bitisiTamamla(alistirmaBitti) {
    var ders = aktifDers();
    var liste = aktifAdimlar();
    if (liste.length) state.adim = liste.length - 1;
    if (state.ders) {
      state.tamam[state.ders] = true;
      if (alistirmaBitti) state.alistirmaTamam[state.ders] = true;
    }
    state.kapali = false;
    try { hikayeKaydetBitis(ders); } catch (e) { }
    alistirmaGizle();
    durdur(true);
    bitisKarti();
  }
  function alistirmaBaslatVeyaBitir() {
    if (alistirmaDersBilgisi()) alistirmaBaslat();
    else bitisiTamamla(false);
  }
  function bitir() {
    var liste = aktifAdimlar();
    if (liste.length) state.adim = liste.length - 1;
    if (alistirmaDersBilgisi()) alistirmaBaslat();
    else bitisiTamamla(false);
  }
  function alistirmaGorevBitti(gorev) {
    try { return !!(gorev && typeof gorev.bitti === 'function' && gorev.bitti()); } catch (e) { return false; }
  }
  function alistirmaYokla() {
    if (!alistirmaAktif) return;
    var al = alistirmaDersBilgisi();
    if (!al || !el.alistirmaListe) return;
    var gorevler = al.gorevler || [];
    var hepsi = gorevler.length > 0;
    var ogeler = el.alistirmaListe.children;
    gorevler.forEach(function (g, i) {
      var tamam = alistirmaGorevBitti(g);
      if (!tamam) hepsi = false;
      var li = ogeler[i];
      if (li) {
        li.classList.toggle('tur-ok', tamam);
        var ic = li.querySelector('[data-tur-alc-ic]');
        if (ic) ic.innerHTML = ico(tamam ? 'check' : 'chev', 14);
        li.setAttribute('aria-label', (tamam ? 'Tamam: ' : 'Yapılacak: ') + (g.metin || ''));
      }
    });
    if (hepsi && !alistirmaBitirHazir) {
      alistirmaBitirHazir = true;
      if (el.alistirmaBitirKutu) el.alistirmaBitirKutu.hidden = false;
      if (el.alistirmaBtnler) el.alistirmaBtnler.hidden = true;
      try { if (el.alistirmaBitirMaskot) el.alistirmaBitirMaskot.innerHTML = maskotHtml('ayaz', 'sevin', 40, {}); } catch (e) { }
    } else if (!hepsi && alistirmaBitirHazir) {
      alistirmaBitirHazir = false;
      if (el.alistirmaBitirKutu) el.alistirmaBitirKutu.hidden = true;
      if (el.alistirmaBtnler) el.alistirmaBtnler.hidden = false;
    }
  }
  function alistirmaIpucuGoster() {
    var al = alistirmaDersBilgisi();
    if (!al || !Array.isArray(al.ipuclari) || !al.ipuclari.length) return;
    var ip = al.ipuclari[alistirmaIpucuNo % al.ipuclari.length];
    alistirmaIpucuNo++;
    var metin = typeof ip === 'string' ? ip : String((ip && (ip.metin || ip.text)) || '');
    var kim = (ip && ip.kim) || 'duman';
    if (!metin) return;
    try {
      if (el.alistirmaIpucuKutu) el.alistirmaIpucuKutu.hidden = false;
      if (el.alistirmaIpucuMaskot) el.alistirmaIpucuMaskot.innerHTML = maskotHtml(kim, 'selam', 28, {});
      if (el.alistirmaIpucuText) el.alistirmaIpucuText.textContent = metin;
    } catch (e) { }
  }
  function alistirmaBitir(tamamMi) {
    if (!alistirmaAktif) return;
    alistirmaGizle();
    bitisiTamamla(!!tamamMi);
  }
  function alistirmaBaslat() {
    if (alistirmaAktif) return;
    var ders = aktifDers();
    var al = alistirmaDersBilgisi();
    if (!al) { bitisiTamamla(false); return; }
    zamanlaKapat();
    try { hayaletDurdur(); } catch (e) { }
    if (otomatikGosterZaman !== null) { try { clearTimeout(otomatikGosterZaman); } catch (e) { } otomatikGosterZaman = null; }
    donguDurdur();
    try { odakTemizle(); } catch (e) { }
    alistirmaAktif = true;
    alistirmaBitirHazir = false;
    alistirmaIpucuNo = 0;
    state.aktif = true; state.kucuk = false; state.bitti = false;
    try { root.hidden = true; hap.hidden = true; } catch (e) { }
    try { hikayeKaydetBitis(ders); } catch (e) { }
    try {
      if (el.alistirmaBaslik) el.alistirmaBaslik.textContent = al.baslik || 'Kendin dene';
      if (el.alistirmaMetin) el.alistirmaMetin.textContent = al.metin || 'Şimdi yardımsız dene.';
      if (el.alistirmaMaskot) el.alistirmaMaskot.innerHTML = maskotHtml('ayaz', 'selam', 40, {});
      if (el.alistirmaListe) {
        el.alistirmaListe.innerHTML = (al.gorevler || []).map(function (g) {
          return '<li><span class="tur-alc-ic" data-tur-alc-ic>' + ico('chev', 14) + '</span><span>' + esc(g.metin || '') + '</span></li>';
        }).join('');
      }
      if (el.alistirmaIpucuKutu) { el.alistirmaIpucuKutu.hidden = true; if (el.alistirmaIpucuText) el.alistirmaIpucuText.textContent = ''; }
      if (el.alistirmaBtnler) el.alistirmaBtnler.hidden = false;
      if (el.alistirmaBitirKutu) el.alistirmaBitirKutu.hidden = true;
      if (alistirmaEl) {
        alistirmaEl.classList.remove('tur-kucuk');
        var kucBtn = alistirmaEl.querySelector('[data-tur-alistirma-kucult]');
        if (kucBtn) { kucBtn.setAttribute('aria-expanded', 'true'); kucBtn.setAttribute('aria-label', 'Alıştırmayı küçült'); }
        alistirmaEl.hidden = false;
      }
    } catch (e) { }
    kaydet();
    alistirmaYokla();
    if (alistirmaTimer !== null) { try { clearInterval(alistirmaTimer); } catch (e) { } }
    alistirmaTimer = window.setInterval(alistirmaYokla, 500);
  }

  /* --- diyaloglar --- */
  function modalAc(tip, html, kurulum) {
    if (!scrimEl) return;
    modalTip = tip;
    donguDurdur();
    try { odakTemizle(); } catch (e) { }
    scrimEl.classList.toggle('tur-scrim-merkez', tip === 'merkez');
    scrimEl.innerHTML = html;
    scrimEl.hidden = false;
    if (kurulum) kurulum(scrimEl);
    var odak = scrimEl.querySelector('[data-tur-odak]') || scrimEl.querySelector('button');
    try { if (odak) odak.focus({ preventScroll: true }); } catch (e) { }
  }
  function modalKapat(deger) {
    var cozum = modalResolver;
    modalTip = null; modalResolver = null;
    scrimEl.classList.remove('tur-scrim-merkez');
    scrimEl.hidden = true; scrimEl.innerHTML = '';
    if (cozum) { try { cozum(deger); } catch (e) { } }
    if (state.aktif && !state.kucuk) {
      donguBaslat();
      try { el.speaker.focus({ preventScroll: true }); } catch (e) { }
    }
  }
  function onayModal(html) {
    return new Promise(function (res) {
      modalResolver = res;
      modalAc('onay', html, null);
    });
  }
  function karsilamaKarti(ders) {
    ders = ders || aktifDers() || ilkYukluDers();
    if (!ders) return;
    var k = ders.karsilama || {};
    var baslik = k.baslik || ders.baslik || '';
    var metin = k.metin || ders.ozet || '';
    modalAc('karsilama',
      '<div class="tur-dlg" role="dialog" aria-modal="true" aria-labelledby="tur-karsilama-baslik">' +
      '<div class="tur-iki-maskot"><div class="tur-maskot">' + maskotHtml('ayaz', 'selam', 112, {}) + '</div><div class="tur-maskot">' + maskotHtml('duman', 'selam', 112, {}) + '</div></div>' +
      '<h2 class="tur-dlg-baslik" id="tur-karsilama-baslik" tabindex="-1" data-tur-odak>' + esc(baslik) + '</h2>' +
      '<p class="tur-dlg-metin">' + esc(metin) + '</p>' +
      '<div class="tur-dlg-btnler"><button type="button" class="b pri" data-tur-basla>Hadi başlayalım</button><button type="button" class="b sec" data-tur-sonra>Sonra</button></div></div>',
      function (kutu) {
        kutu.querySelector('[data-tur-basla]').addEventListener('click', function () {
          modalKapat(null);
          secimYapildi = false;
          state.ders = ders.id; state.kapali = false; state.bitti = false;
          delete state.tamam[ders.id];
          delete state.alistirmaTamam[ders.id];
          Object.keys(otomatikGosterilmis).forEach(function (k) { if (k.indexOf(ders.id + ':') === 0) delete otomatikGosterilmis[k]; });
          dersBaslangicHazirla(ders);
          goster(0);
        });
        kutu.querySelector('[data-tur-sonra]').addEventListener('click', function () { modalKapat(null); });
      });
  }
  function bitisKarti() {
    var ders = aktifDers();
    var og = (ders && Array.isArray(ders.ogrenilenler)) ? ders.ogrenilenler : [];
    var liste = og.map(function (o) { return '<div class="tur-og-row"><span class="tur-og-ic">' + ico('check', 14) + '</span><span>' + esc(o) + '</span></div>'; }).join('');
    var bitis = (ders && ders.bitis) || {};
    var bitisMetni = bitis.metin || ders && ders.ozet || '';
    var ipucuMetni = bitis.ipucu || '';
    if (ipucuMetni && !isTelefon() && String(ipucuMetni).indexOf('Ctrl K') < 0) ipucuMetni += ' Ctrl K ile her komutu bulabilirsin.';
    var sonraki = ders ? sonrakiKatalogDersi(ders.id) : null;
    var sonrakiBtn = sonraki ? '<button type="button" class="b pri" data-tur-sonraki>Sıradaki ders: ' + esc(sonraki.baslik || '') + '</button>' : '';
    var ekKapatildi = dersBitisEkKapatildi ? dersBitisEkKapatildi.slice() : [];
    dersBitisEkKapatildi = [];
    var ekMesaj = ekKapatildi.length ? '<p class="tur-dlg-metin" data-tur-ek-pencere-mesaji>Bu derste açtığın pencereleri kapattım.</p>' : '';
    var oncekiKayit = (!isTelefon() && window.DOCK && typeof DOCK.duzenGeriYukle === 'function') ? dersOncekiDuzeniOku() : null;
    var oncekiBtn = oncekiKayit ? '<button type="button" class="b sec" data-tur-onceki-duzen>Önceki düzenime dön</button>' : '';
    modalAc('bitis',
      '<div class="tur-dlg" role="dialog" aria-modal="true" aria-labelledby="tur-bitis-baslik">' +
      '<div class="tur-iki-maskot"><div class="tur-maskot">' + maskotHtml('ayaz', 'sevin', 112, {}) + '</div><div class="tur-maskot">' + maskotHtml('duman', 'sevin', 112, {}) + '</div></div>' +
      '<h2 class="tur-dlg-baslik" id="tur-bitis-baslik" tabindex="-1" data-tur-odak>' + esc(ders ? (ders.baslik || '') + ' tamam' : '') + '</h2>' +
      (bitisMetni ? '<p class="tur-dlg-metin">' + esc(bitisMetni) + '</p>' : '') +
      (liste ? '<div class="tur-ogrenilenler">' + liste + '</div>' : '') +
      (ipucuMetni ? '<div class="tur-dlg-ipucu"><div class="tur-maskot">' + maskotHtml('duman', 'selam', 28, {}) + '</div><span>' + esc(ipucuMetni) + '</span></div>' : '') +
      ekMesaj +
      '<div class="tur-dlg-btnler">' + sonrakiBtn + oncekiBtn + '<button type="button" class="b sec" data-tur-merkez-ac>Öğrenme merkezi</button><button type="button" class="b ghost" data-tur-devam-yaz>Yazmaya devam et</button></div></div>',
      function (kutu) {
        kutu.querySelector('[data-tur-devam-yaz]').addEventListener('click', function () { modalKapat(null); });
        var bMerkez = kutu.querySelector('[data-tur-merkez-ac]');
        if (bMerkez) bMerkez.addEventListener('click', function () { modalKapat(null); merkez(); });
        var bSonraki = kutu.querySelector('[data-tur-sonraki]');
        if (bSonraki) bSonraki.addEventListener('click', function () {
          var hedef = sonraki;
          modalKapat(null);
          if (hedef && dersBul(hedef.id)) baslat(hedef.id);
          else merkez();
        });
        var bOnceki = kutu.querySelector('[data-tur-onceki-duzen]');
        if (bOnceki) bOnceki.addEventListener('click', function () {
          var kayit = dersOncekiDuzeniOku();
          if (kayit) { try { window.DOCK.duzenGeriYukle(kayit); } catch (e) { } }
          dersOncekiDuzeniSil();
          modalKapat(null);
        });
      });
  }
  function kapatmaSor() {
    modalAc('kapatma',
      '<div class="tur-dlg tur-dlg-kucuk" role="alertdialog" aria-modal="true" aria-labelledby="tur-kapatma-baslik">' +
      '<h2 class="tur-dlg-baslik tur-dlg-baslik-sol" id="tur-kapatma-baslik" tabindex="-1" data-tur-odak>Öğreticiyi kapatmak istiyor musun? Projeler sayfasından ya da Ctrl K ile yeniden başlatabilirsin.</h2>' +
      '<div class="tur-dlg-btnler tur-dlg-btnler-sag"><button type="button" class="b sec" data-tur-kapat-evet>Kapat</button><button type="button" class="b pri" data-tur-kapat-hayir>Devam et</button></div></div>',
      function (kutu) {
        kutu.querySelector('[data-tur-kapat-evet]').addEventListener('click', function () {
          var adimKayit = state.adim;
          modalTip = null;
          scrimEl.classList.remove('tur-scrim-merkez');
          scrimEl.hidden = true; scrimEl.innerHTML = '';
          zamanlaKapat(); donguDurdur();
          try { dersEkPanelleriniKapat(); } catch (e) { }
          try { odakTemizle(); } catch (e) { }
          state.aktif = false; state.kucuk = false; state.bitti = true; state.kapali = true;
          root.hidden = true; hap.hidden = true;
          state.adim = adimKayit;
          kaydet();
        });
        kutu.querySelector('[data-tur-kapat-hayir]').addEventListener('click', function () { modalKapat('devam'); });
      });
  }

  /* --- genel API --- */
  function baslat(dersId) {
    if (!scrimEl) { window.setTimeout(function () { baslat(dersId); }, 50); return; }
    if (modalTip) return;
    if (state.aktif && !state.bitti && (!dersId || state.ders === dersId)) { devamEt(); return; }
    var ders = null;
    if (dersId) {
      ders = dersBul(dersId);
      if (!ders) { bekleyenDersId = dersId; return; }
      bekleyenDersId = null;
    } else {
      ders = ilkYukluDers();
      if (!ders) return;
    }
    if (alistirmaAktif) return;
    try { if (dersPanelTabaniDers && dersPanelTabaniDers !== ders.id) dersEkPanelleriniKapat(); } catch (e) { }
    var gorunum = null;
    try { gorunum = (typeof U !== 'undefined') ? U.view : null; } catch (e) { }
    var hikayeAcik = ders.proje === 'hikaye' && hikayeIsaretliMi();
    var projeDokusur = ders.proje && ders.proje !== 'mevcut' && !hikayeAcik;
    if (projeDokusur && gorunum && gorunum !== 'projeler') {
      var onayMetni = ders.proje === 'ornek'
        ? 'Örnek proje açılacak; şu anki proje listede kalır.'
        : (ders.proje === 'hikaye' ? 'Hikâyem açılacak; yoksa senin için küçük bir hikâye kurulacak.' : 'Yeni bir boş proje açılacak; şu anki proje listede kalır.');
      var onayDugme = ders.proje === 'ornek' ? 'Örnek projeyi aç' : (ders.proje === 'hikaye' ? 'Hikâyem\'i aç' : 'Boş projeyi aç');
      onayModal(
        '<div class="tur-dlg tur-dlg-kucuk" role="alertdialog" aria-modal="true" aria-labelledby="tur-onay-baslik">' +
        '<h2 class="tur-dlg-baslik tur-dlg-baslik-sol" id="tur-onay-baslik" tabindex="-1" data-tur-odak>' + esc(onayMetni) + '</h2>' +
        '<div class="tur-dlg-btnler tur-dlg-btnler-sag"><button type="button" class="b sec" data-tur-onay-hayir>Vazgeç</button><button type="button" class="b pri" data-tur-onay-evet>' + esc(onayDugme) + '</button></div></div>'
      ).then(function (ok) {
        if (ok === true) karsilamaKarti(ders);
      }, function () { });
      var hayir = scrimEl.querySelector('[data-tur-onay-hayir]');
      var evet = scrimEl.querySelector('[data-tur-onay-evet]');
      if (hayir) hayir.addEventListener('click', function () { modalKapat(false); });
      if (evet) evet.addEventListener('click', function () { modalKapat(true); });
      return;
    }
    karsilamaKarti(ders);
  }
  function surdur(dersId) {
    var hedefId = dersId || state.ders;
    var ders = hedefId ? dersBul(hedefId) : null;
    if (!ders) return;
    if (state.aktif && !state.bitti && state.ders === ders.id) { devamEt(); return; }
    try { if (dersPanelTabaniDers && dersPanelTabaniDers !== ders.id) dersEkPanelleriniKapat(); } catch (e) { }
    var idx = (state.ders === ders.id) ? state.adim : 0;
    var liste = ders.adimlar || [];
    if (idx < 0 || idx >= liste.length) idx = ilkEylemIndeksi(ders);
    if (buOturumDers !== ders.id && ders.proje && ders.proje !== 'mevcut' && idx >= ilkEylemIndeksi(ders)) {
      idx = ilkEylemIndeksi(ders);
      secimYapildi = false;
      state.ders = ders.id;
      dersBaslangicHazirla(ders);
    } else {
      state.ders = ders.id;
    }
    state.kapali = false; state.bitti = false;
    var telIdx = idx;
    if (isTelefon() && liste[telIdx] && liste[telIdx].telefondaAtla) {
      telIdx++;
      while (telIdx < liste.length && liste[telIdx].telefondaAtla) telIdx++;
      if (telIdx >= liste.length) telIdx = liste.length - 1;
    }
    state.adim = telIdx; state.aktif = true; state.kucuk = true; state.bitti = false;
    root.hidden = true; hap.hidden = false;
    kartIcerigiGuncelle();
    try { el.hapMaskot.innerHTML = maskotHtml(adim() ? adim().kim : 'ayaz', 'selam', 24, {}); } catch (e) { }
    hapKonumu();
    buOturumDers = ders.id;
    kaydet();
    devamEt();
  }
  function durum() {
    var km = konumMetni();
    var toplam = km.toplam;
    if (!toplam) {
      var ilk = ilkYukluDers();
      if (ilk && Array.isArray(ilk.adimlar)) {
        toplam = ilk.adimlar.filter(function (s) { return !(isTelefon() && s.telefondaAtla); }).length;
      }
    }
    return { aktif: !!state.aktif, alistirma: !!alistirmaAktif, ders: state.ders || null, adim: state.aktif ? (km.no || 0) : 0, toplam: toplam };
  }
  function denetim() {
    var s = null;
    try { s = adim(); } catch (e) { }
    try { odakKipiGuncelle(); } catch (e) { }
    var karart = 0, kartHedef = 0, kartGrup = 0, ek = [];
    try { karart = document.querySelectorAll('.dk-group.tur-karart').length; } catch (e) { }
    try {
      if (s && card) {
        var hAd = hedefAdi(s);
        var hEl = hAd ? hedefBul(hAd) : null;
        var cr = card.getBoundingClientRect();
        if (hEl && cr.width > 0 && cr.height > 0) {
          var hr = hEl.getBoundingClientRect();
          if (hr.width > 0 && hr.height > 0) {
            kartHedef = Math.round(kesisimAlani({ x: cr.left, y: cr.top, w: cr.width, h: cr.height }, { x: hr.left, y: hr.top, w: hr.width, h: hr.height }));
          }
          var gEl = hedefGrupEl(hEl);
          if (gEl) {
            var gr = gEl.getBoundingClientRect();
            if (gr.width > 0 && gr.height > 0) {
              kartGrup = Math.round(kesisimAlani({ x: cr.left, y: cr.top, w: cr.width, h: cr.height }, { x: gr.left, y: gr.top, w: gr.width, h: gr.height }));
            }
          }
        }
      }
    } catch (e) { }
    try { ek = dersEkPanelleriHesapla(); } catch (e) { }
    return { ders: state.ders || null, adim: s && s.id ? s.id : null, ekPaneller: ek, karartilanGrup: karart, kartHedefKesisim: kartHedef, kartGrupKesisim: kartGrup };
  }
  function ozet() {
    var liste = birlesikKatalog();
    var tamamSayi = 0, siradaki = null, i;
    for (i = 0; i < liste.length; i++) {
      if (state.tamam[liste[i].id]) tamamSayi++;
      else if (!siradaki) siradaki = { id: liste[i].id, baslik: liste[i].baslik, sira: liste[i].sira, yuklu: !!liste[i].yuklu };
    }
    var aktifDersId = (state.ders && !state.tamam[state.ders]) ? state.ders : null;
    return { toplam: liste.length, tamamSayi: tamamSayi, tamam: Object.assign({}, state.tamam), alistirmaTamam: Object.assign({}, state.alistirmaTamam), gosterAyar: Object.assign({}, state.gosterAyar), kartYeri: state.kartYeri === 'kosede-sabit' ? 'kosede-sabit' : 'otomatik', siradaki: siradaki, aktifDers: aktifDersId, d01Tamam: !!state.tamam[DERS_ID_BIRINCI], derslerHazir: derslerHazir || window._rowlDerslerHazir === true };
  }
  /* --- Öğrenme merkezi --- */
  function merkezHtml() {
    var liste = birlesikKatalog();
    var tamamSayi = 0;
    liste.forEach(function (d) { if (state.tamam[d.id]) tamamSayi++; });
    var oran = liste.length ? Math.round((tamamSayi / liste.length) * 100) : 0;
    var siradakiId = null;
    for (var i = 0; i < liste.length; i++) if (!state.tamam[liste[i].id]) { siradakiId = liste[i].id; break; }
    var bolumler = SEVIYELER.map(function (sv) {
      var dersler = liste.filter(function (d) { var sev = typeof d.seviye === 'number' ? d.seviye : 1; return sev === sv.seviye || (sv.seviye === 4 && sev === 5); });
      if (!dersler.length) return '';
      var bittiSayi = dersler.filter(function (d) { return !!state.tamam[d.id]; }).length;
      var satirlar = dersler.map(function (d) {
        var yuklu = !!d.yuklu;
        var tamam = !!state.tamam[d.id];
        var yari = !tamam && state.ders === d.id;
        var dugme = '';
        if (!yuklu) dugme = '<button type="button" class="b ghost" disabled>Yakında</button>';
        else if (tamam) dugme = '<button type="button" class="b sec">' + ico('check', 14) + '<span>Tekrar</span></button>';
        else if (yari) dugme = '<button type="button" class="b pri">Devam et</button>';
        else dugme = '<button type="button" class="b pri">Başla</button>';
        var siraMetni = typeof d.sira === 'number' ? d.sira : '';
        var sureMetni = (typeof d.sure === 'number' && d.sure) ? (d.sure + ' dk') : '';
        var sonrakiEtiketi = (siradakiId === d.id) ? '<span class="tur-merkez-sonraki">Sıradaki</span>' : '';
        var alistirmaEtiketi = state.alistirmaTamam[d.id] ? '<span class="tur-merkez-alistirma" title="Alıştırma tamam" aria-label="Alıştırma tamam">' + ico('check', 12) + '<span>Alıştırma</span></span>' : '';
        var menuDugme = yuklu ? '<span class="tur-merkez-menu-wrap"><button type="button" class="ib tur-merkez-menu-btn" data-tur-merkez-menu="' + esc(d.id) + '" aria-label="Ders seçenekleri" aria-haspopup="menu"><span aria-hidden="true">...</span></button></span>' : '';
        return '<div class="tur-merkez-satir' + (yuklu ? '' : ' tur-pasif') + '" role="button" tabindex="0" data-tur-merkez-ders="' + esc(d.id) + '" aria-label="' + esc(d.baslik || d.id) + '">' +
          '<span class="tur-merkez-no">' + esc(siraMetni) + '</span>' +
          '<span class="tur-merkez-ana"><span class="tur-merkez-baslik">' + esc(d.baslik || '') + sonrakiEtiketi + alistirmaEtiketi + '</span>' +
          '<span class="tur-merkez-ozet">' + esc(d.ozet || '') + '</span></span>' +
          '<span class="tur-merkez-sure">' + esc(sureMetni) + '</span>' +
          '<span class="tur-merkez-btn">' + dugme + '</span>' + menuDugme + '</div>';
      }).join('');
      var ayarAcik = gosterAyarAcik(sv.seviye);
      var ayarSatiri = '<div class="tur-goster-ayar"><button type="button" class="tur-anahtar' + (ayarAcik ? ' on' : '') + '" role="switch" aria-checked="' + (ayarAcik ? 'true' : 'false') + '" aria-label="Adımları önce göster" data-tur-goster-ayar="' + esc(sv.seviye) + '"><span></span></button><span>Adımları önce göster</span></div>';
      var rozet = sv.rozet ? '<span class="tur-merkez-seviye-rozet">' + esc(sv.rozet) + '</span>' : '';
      return '<div class="tur-merkez-seviye">' + esc(sv.ad) + rozet + '<span class="tur-merkez-seviye-sayi">' + bittiSayi + '/' + dersler.length + '</span></div>' + ayarSatiri + satirlar;
    }).join('');
    var kartYeriAyari = isTelefon() ? '' : '<div class="tur-kart-yeri-ayar"><label for="tur-kart-yeri">Kart yeri:</label><select id="tur-kart-yeri" data-tur-kart-yeri><option value="otomatik"' + (kartYeriSabitMi() ? '' : ' selected') + '>Otomatik</option><option value="kosede-sabit"' + (kartYeriSabitMi() ? ' selected' : '') + '>Köşede sabit</option></select></div>';
    return '<div class="tur-dlg tur-merkez-dlg" role="dialog" aria-modal="true" aria-labelledby="tur-merkez-baslik">' +
      '<div class="tur-merkez-ust"><div class="tur-merkez-maskotlar"><div class="tur-merkez-maskot">' + maskotHtml('ayaz', 'selam', 56, {}) + '</div><div class="tur-merkez-maskot">' + maskotHtml('duman', 'selam', 56, {}) + '</div></div>' +
      '<div class="tur-merkez-basliklar"><h2 class="tur-merkez-baslik2" id="tur-merkez-baslik" tabindex="-1" data-tur-odak>Öğrenme merkezi</h2>' +
      '<p class="tur-merkez-aciklama">Rowl&#39;u adım adım öğren. Her ders tek bir özelliği anlatır.</p></div>' +
      '<button type="button" class="b ghost tur-merkez-kapat" data-tur-merkez-kapat>Kapat</button></div>' +
      '<div class="tur-merkez-ilerleme"><span>' + tamamSayi + '/' + liste.length + ' ders tamam</span><div class="tur-merkez-bar"><div class="tur-merkez-bar-ic" style="width:' + oran + '%"></div></div></div>' +
      kartYeriAyari +
      '<div class="tur-merkez-liste">' + bolumler + '</div></div>';
  }
  function merkezDersBaslat(id) {
    var ders = dersBul(id);
    if (!ders) return;
    var yari = !state.tamam[id] && state.ders === id;
    modalKapat(null);
    if (yari) surdur(id);
    else baslat(id);
  }
  function kayanKutuKonumla(kutu, capa) {
    if (!kutu || isTelefon()) return;
    try {
      var r = (capa && capa.getBoundingClientRect) ? capa.getBoundingClientRect() : { left: 8, top: 8, bottom: 34, right: 8 };
      var w = kutu.offsetWidth || 280, h = kutu.offsetHeight || 120;
      var x = r.left, y = r.bottom + 6;
      if (x + w > window.innerWidth - 8) x = window.innerWidth - w - 8;
      if (y + h > window.innerHeight - 8) y = Math.max(8, r.top - h - 6);
      kutu.style.left = Math.max(8, Math.round(x)) + 'px';
      kutu.style.top = Math.max(8, Math.round(y)) + 'px';
    } catch (e) { }
  }
  function merkezMenuKapat() {
    var temizle = merkezMenuTemizle;
    merkezMenuTemizle = null;
    if (temizle) { try { temizle(); } catch (e) { } return; }
    try { if (merkezMenuEl) merkezMenuEl.remove(); } catch (e) { }
    merkezMenuEl = null;
  }
  function merkezBastanBasla(id) {
    if (!dersBul(id)) return;
    merkezMenuKapat();
    delete state.tamam[id];
    delete state.alistirmaTamam[id];
    state.ders = id; state.adim = 0; state.aktif = false; state.kucuk = false; state.bitti = false; state.kapali = false;
    buOturumDers = null;
    secimYapildi = false;
    Object.keys(otomatikGosterilmis).forEach(function (k) { if (k.indexOf(id + ':') === 0) delete otomatikGosterilmis[k]; });
    try { alistirmaGizle(); } catch (e) { }
    try { hayaletDurdur(); } catch (e) { }
    if (modalTip) modalKapat(null);
    kaydet();
    baslat(id);
  }
  function merkezMenuAc(id, capa) {
    if (!dersBul(id)) return false;
    merkezMenuKapat();
    var kutu = document.createElement('div');
    kutu.className = 'tur-merkez-menu fl';
    kutu.setAttribute('role', 'menu');
    kutu.setAttribute('aria-label', 'Ders seçenekleri');
    kutu.dataset.turMerkezMenuId = id;
    kutu.innerHTML =
      '<button type="button" class="tur-menu-ogesi" data-tur-mm-biliyorum>Biliyorum olarak işaretle</button>' +
      '<button type="button" class="tur-menu-ogesi" data-tur-mm-bastan>Baştan başla</button>';
    document.body.appendChild(kutu);
    merkezMenuEl = kutu;
    kayanKutuKonumla(kutu, capa);
    var kapat = function () {
      document.removeEventListener('keydown', tus, true);
      document.removeEventListener('pointerdown', disari, true);
      if (merkezMenuEl === kutu) { merkezMenuEl = null; merkezMenuTemizle = null; }
      try { kutu.remove(); } catch (e) { }
    };
    var tus = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); }
    };
    var disari = function (e) {
      if (kutu.contains(e.target)) return;
      if (capa && (e.target === capa || (capa.contains && capa.contains(e.target)))) return;
      kapat();
    };
    merkezMenuTemizle = kapat;
    document.addEventListener('keydown', tus, true);
    document.addEventListener('pointerdown', disari, true);
    kutu.querySelector('[data-tur-mm-biliyorum]').addEventListener('click', function () {
      kapat();
      state.tamam[id] = true;
      kaydet();
      if (modalTip === 'merkez' && scrimEl) scrimEl.innerHTML = merkezHtml();
    });
    kutu.querySelector('[data-tur-mm-bastan]').addEventListener('click', function () {
      kapat();
      merkezBastanBasla(id);
    });
    try { var ilk = kutu.querySelector('button'); if (ilk) ilk.focus({ preventScroll: true }); } catch (e) { }
    return true;
  }
  function merkez() {
    if (!scrimEl) { window.setTimeout(merkez, 50); return; }
    if (modalTip === 'merkez') {
      scrimEl.innerHTML = merkezHtml();
      return;
    }
    if (modalTip) modalKapat(null);
    modalAc('merkez', merkezHtml(), null);
  }
  /* --- Yerinde yardım (E) --- */
  var YARDIM_YEDEK = {
    degiskenler: 'o04-degisken', sorunlar: 'o07-yayimla', sahneler: 'd01-ilk-oyun', denetci: 'd01-ilk-oyun',
    karakterler: 't02-karakter', karakter: 't02-karakter', varliklar: 'o01-varliklar', animasyon: 'u01-animasyon',
    'oyuncu-arayuzu': 'o05-oyuncu-arayuzu', 'onizleme-oyun': 'd01-ilk-oyun', oyna: 'd01-ilk-oyun', onizleme: 'd01-ilk-oyun', nesneler: 'o02-sahne',
    mikser: 'o03-ses', seslendirme: 'u05-ses-mikser', galeri: 'u14-oyuncu-test', derleme: 'o07-yayimla',
    surumler: 'u10-surumler', betik: 'u09-lua', konsol: 'u09-lua', ceviri: 'u11-ceviri', git: 'u12-git', yardimci: 'u13-yardimci'
  };
  function yardimDersiBul(id) {
    if (!id) return null;
    var liste = yukluDersler(), i;
    for (i = 0; i < liste.length; i++) {
      var d = liste[i];
      if (d && d.yardim && typeof d.yardim === 'object' && Object.prototype.hasOwnProperty.call(d.yardim, id)) return d;
    }
    var yedekId = YARDIM_YEDEK[id];
    return yedekId ? dersBul(yedekId) : null;
  }
  function yardimVar(id) { return !!yardimDersiBul(id); }
  function yardimKutuKapat() {
    var temizle = yardimTemizle;
    yardimTemizle = null;
    if (temizle) { try { temizle(); } catch (e) { } return; }
    try { if (yardimKutuEl) yardimKutuEl.remove(); } catch (e) { }
    yardimKutuEl = null;
  }
  function yardimAc(id, capa) {
    var ders = yardimDersiBul(id);
    if (!ders) return false;
    if (yardimKutuEl && yardimKutuEl.dataset && yardimKutuEl.dataset.turYardimId === String(id) && yardimKutuEl._capa === capa) { yardimKutuKapat(); return true; }
    yardimKutuKapat();
    var sira = (typeof ders.sira === 'number') ? ders.sira : null;
    if (sira === null) {
      for (var i = 0; i < KATALOG.length; i++) if (KATALOG[i].id === ders.id) { sira = KATALOG[i].sira; break; }
    }
    var baslik = (sira !== null && sira !== undefined ? ('Ders ' + sira + ' · ') : '') + (ders.baslik || ders.id);
    var kutu = document.createElement('div');
    kutu.className = 'tur-yardim-kutu fl';
    kutu.setAttribute('role', 'dialog');
    kutu.setAttribute('aria-label', baslik);
    kutu.dataset.turYardimId = String(id);
    kutu._capa = capa || null;
    kutu.innerHTML =
      '<div class="tur-yardim-baslik">' + esc(baslik) + '</div>' +
      '<p class="tur-yardim-ozet">' + esc(ders.ozet || '') + '</p>' +
      '<div class="tur-yardim-btnler"><button type="button" class="b pri" data-tur-yardim-ac>Dersi aç</button>' +
      '<button type="button" class="b ghost" data-tur-yardim-kapat>Kapat</button></div>';
    document.body.appendChild(kutu);
    yardimKutuEl = kutu;
    kayanKutuKonumla(kutu, capa);
    var kapat = function (odagaDon) {
      document.removeEventListener('keydown', tus, true);
      document.removeEventListener('pointerdown', disari, true);
      if (yardimKutuEl === kutu) { yardimKutuEl = null; yardimTemizle = null; }
      try { kutu.remove(); } catch (e) { }
      if (odagaDon && capa && capa.focus) { try { capa.focus({ preventScroll: true }); } catch (e) { try { capa.focus(); } catch (e2) { } } }
    };
    var tus = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(true); }
    };
    var disari = function (e) {
      if (kutu.contains(e.target)) return;
      if (capa && (e.target === capa || (capa.contains && capa.contains(e.target)))) return;
      kapat(false);
    };
    yardimTemizle = kapat;
    document.addEventListener('keydown', tus, true);
    document.addEventListener('pointerdown', disari, true);
    kutu.querySelector('[data-tur-yardim-kapat]').addEventListener('click', function () { kapat(true); });
    kutu.querySelector('[data-tur-yardim-ac]').addEventListener('click', function () {
      var hedefId = ders.id;
      kapat(false);
      if (modalTip && scrimEl) modalKapat(null);
      baslat(hedefId);
    });
    try { var odakBtn = kutu.querySelector('[data-tur-yardim-ac]'); if (odakBtn) odakBtn.focus({ preventScroll: true }); } catch (e) { }
    return true;
  }
  function paletKayit(ekle) {
    if (typeof ekle !== 'function') return;
    try { ekle({ label: 'Öğrenme merkezi', run: function () { merkez(); } }); } catch (e) { }
    try {
      var o = ozet();
      if (o && o.aktifDers) {
        var aktifId = o.aktifDers;
        ekle({ label: 'Dersi sürdür', run: function () { surdur(aktifId); } });
      }
    } catch (e) { }
  }

  function isaret(ad) {
    if (ad === 'secim') { secimYapildi = true; }
    bittiKontrol();
  }

  /* --- olaylar --- */
  function olaylariBagla() {
    document.addEventListener('rowl:dersler', function () {
      derslerHazir = true;
      if (modalTip === 'merkez' && scrimEl) scrimEl.innerHTML = merkezHtml();
      if (bekleyenDersId) {
        var bekId = bekleyenDersId;
        if (dersBul(bekId)) {
          bekleyenDersId = null;
          if (modalTip === 'merkez') modalKapat(null);
          if (!modalTip) baslat(bekId);
        }
      }
      /* Yükleyici sonradan gelen ders için açılışta yarım kalanı da gösterebilir (aşağıdaki kalıcılık). */
      if (!state.aktif && state.ders && !state.tamam[state.ders] && !state.kapali && !modalTip) {
        var sorguVarMi = null;
        try { sorguVarMi = new URLSearchParams(window.location.search); } catch (e) { sorguVarMi = null; }
        if (dersBul(state.ders) && !(sorguVarMi && (sorguVarMi.get('tur') === '1' || sorguVarMi.get('ders') || sorguVarMi.get('merkez') === '1'))) {
          hapGosterKalinti();
        }
      }
      /* Dersler yüklendi: "?" düğmeleri yardimVar'a göre çizilsin diye bir kez yeniden çiz. */
      if (!derslerRenderYapildi) {
        derslerRenderYapildi = true;
        try { if (typeof render === 'function') render(); } catch (e) { }
      }
    });
    if (scrimEl) scrimEl.addEventListener('click', function (e) {
      if (modalTip !== 'merkez') return;
      var kapatBtn = e.target.closest ? e.target.closest('[data-tur-merkez-kapat]') : null;
      if (kapatBtn) { modalKapat(null); return; }
      var ayarBtn = e.target.closest ? e.target.closest('[data-tur-goster-ayar]') : null;
      if (ayarBtn) {
        var seviye = ayarBtn.getAttribute('data-tur-goster-ayar');
        state.gosterAyar[String(seviye)] = !gosterAyarAcik(Number(seviye));
        kaydet();
        scrimEl.innerHTML = merkezHtml();
        try {
          var yeniBtn = scrimEl.querySelector('[data-tur-goster-ayar="' + seviye + '"]');
          if (yeniBtn) yeniBtn.focus({ preventScroll: true });
        } catch (err) { }
        return;
      }
      var menuBtn = e.target.closest ? e.target.closest('[data-tur-merkez-menu]') : null;
      if (menuBtn) {
        var menuId = menuBtn.getAttribute('data-tur-merkez-menu');
        if (merkezMenuEl && merkezMenuEl.dataset && merkezMenuEl.dataset.turMerkezMenuId === menuId) merkezMenuKapat();
        else merkezMenuAc(menuId, menuBtn);
        return;
      }
      var satir = e.target.closest ? e.target.closest('[data-tur-merkez-ders]') : null;
      if (satir) {
        if (satir.classList.contains('tur-pasif')) return;
        merkezDersBaslat(satir.getAttribute('data-tur-merkez-ders'));
      }
    });
    if (scrimEl) scrimEl.addEventListener('change', function (e) {
      var sel = e.target.closest ? e.target.closest('[data-tur-kart-yeri]') : null;
      if (!sel) return;
      state.kartYeri = sel.value === 'kosede-sabit' ? 'kosede-sabit' : 'otomatik';
      kaydet();
    });
    document.addEventListener('rowl:render', function () {
      if (hikayeIsaretliMi()) {
        if (hikayeErteleTimer !== null) { try { clearTimeout(hikayeErteleTimer); } catch (e) { } }
        hikayeErteleTimer = window.setTimeout(function () {
          hikayeErteleTimer = null;
          try { hikayeKaydet(false); } catch (e) { }
        }, 500);
      }
      if (alistirmaAktif) {
        try { alistirmaYokla(); } catch (e) { }
        try { odakTemizle(); } catch (e) { }
        try { dersPencereButcesiKontrol(); } catch (e) { }
        return;
      }
      if (!state.aktif || state.kucuk) return;
      try { odakKipiGuncelle(); } catch (e) { }
      try { dersPencereButcesiKontrol(); } catch (e) { }
      window.requestAnimationFrame(function () { bittiKontrol(); });
    });
    document.addEventListener('input', function () {
      if (!state.aktif || state.kucuk) return;
      window.requestAnimationFrame(function () { bittiKontrol(); });
    }, true);
    window.addEventListener('resize', function () {
      if (hap && !hap.hidden) hapKonumu();
      try { odakKipiGuncelle(); } catch (e) { }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && (yardimKutuEl || merkezMenuEl)) return;
      if (modalTip) {
        if (e.key === 'Escape') {
          e.preventDefault(); e.stopPropagation();
          if (modalTip === 'kapatma') modalKapat('devam');
          else if (modalTip === 'onay') modalKapat(false);
          else modalKapat(null);
        } else if (modalTip === 'merkez' && (e.key === 'Enter' || e.key === ' ')) {
          if (e.target && e.target.closest && (e.target.closest('[data-tur-goster-ayar]') || e.target.closest('[data-tur-merkez-menu]') || e.target.closest('[data-tur-merkez-kapat]') || e.target.closest('[data-tur-kart-yeri]'))) return;
          var satirK = e.target && e.target.closest ? e.target.closest('[data-tur-merkez-ders]') : null;
          if (satirK && !satirK.classList.contains('tur-pasif')) {
            e.preventDefault(); e.stopPropagation();
            merkezDersBaslat(satirK.getAttribute('data-tur-merkez-ders'));
          }
        }
        return;
      }
      if (alistirmaAktif) return;
      if (!state.aktif || state.kucuk) return;
      var hedef = e.target;
      var kartIcinde = !!(hedef && hedef.closest && hedef.closest('.tur-card'));
      var yaziyor = !!(hedef && hedef.closest && hedef.closest('input,textarea,select,[contenteditable="true"]'));
      if (e.key === 'Escape') {
        if (yaziyor && !kartIcinde) return;
        if (document.querySelector('#menu,.submenu,.scrim,.dk-dial-bg')) return;
        e.preventDefault(); e.stopPropagation();
        kucult();
        return;
      }
      if (!e.shiftKey && e.altKey && e.key === 'ArrowLeft') {
        if (yaziyor) return;
        e.preventDefault();
        geri();
        return;
      }
      if (e.key === 'Enter' && adim() && adim().tur === 'bilgi') {
        if (yaziyor) return;
        if (hedef && (hedef.tagName === 'BUTTON' || hedef.tagName === 'A' || hedef.tagName === 'SELECT')) return;
        if (hedef && hedef.closest && hedef.closest('button,a,select')) return;
        e.preventDefault();
        sonraki();
      }
    }, true);
    pollTimer = window.setInterval(function () { bittiKontrol(); }, 400);
    window.setInterval(bantTik, 250);
    try {
      if (typeof MutationObserver === 'function' && document.body) {
        menuObserver = new MutationObserver(function () { menuDurumuGuncelle(); });
        menuObserver.observe(document.body, { childList: true });
      }
    } catch (e) { }
    menuDurumuGuncelle();
  }

  function oyPickSar() {
    try {
      if (typeof A !== 'undefined' && A && typeof A.oyPick === 'function' && !A.oyPick._turSarili) {
        var eski = A.oyPick;
        var sarmali = function () {
          var sonuc = eski.apply(null, arguments);
          isaret('secim');
          return sonuc;
        };
        sarmali._turSarili = true;
        A.oyPick = sarmali;
      }
    } catch (e) { }
  }

  function baslatKurulum() {
    kurDom();
    olaylariBagla();
    oyPickSar();

    var sorgu = null;
    try { sorgu = new URLSearchParams(window.location.search); } catch (e) { sorgu = null; }
    var merkezParam = sorgu && sorgu.get('merkez') === '1';
    var dersParam = sorgu ? sorgu.get('ders') : null;
    var turParam = sorgu && sorgu.get('tur') === '1';
    if (merkezParam) {
      window.setTimeout(function () { merkez(); }, 30);
      return;
    }
    if (dersParam) {
      window.setTimeout(function () { baslat(dersParam); }, 30);
      return;
    }
    if (turParam) {
      /* 1. ders bitti/kapandıysa yenilemede hiçbir şey açılmasın (açık baslat() çağrısı sürer). */
      if (state.tamam[DERS_ID_BIRINCI] || (state.kapali && state.ders === DERS_ID_BIRINCI)) return;
      window.setTimeout(function () { baslat(); }, 30);
      return;
    }
    if (state.ders && !state.tamam[state.ders] && !state.kapali) {
      if (!hapGosterKalinti()) {
        /* Ders dosyası sonradan yüklenecekse rowl:dersler olayında gösterilir. */
      }
    }
  }

  var yardim = {
    bs: bs,
    git: goGuvenli,
    goGuvenli: goGuvenli,
    go: goGuvenli,
    panelAc: panelAc,
    panelHazirla: panelHazirla,
    isTelefon: isTelefon,
    hedefBul: hedefBul,
    ustteMi: ustteMi,
    hedefListe: hedefListe,
    isaret: isaret,
    oyPickSar: oyPickSar,
    secimYapildiMi: function () { return !!secimYapildi; },
    secimSifirla: function () { secimYapildi = false; },
    telefonSayfasiniKapatGerekirse: telefonSayfasiniKapatGerekirse,
    bosProjeAc: bosProjeAc,
    dersProjeAc: dersProjeAc,
    kurulumCalistir: kurulumCalistir,
    maskotHtml: maskotHtml,
    aktifDers: aktifDers,
    dersBul: dersBul,
    hizliHikaye: hizliHikaye,
    ilkSahne: ilkSahne,
    sahneler: sahneler,
    ilkKarakter: ilkKarakter,
    karakterler: karakterler,
    secimBloklari: secimBloklari,
    degiskenler: degiskenler,
    hikayeKaydet: hikayeKaydet,
    hikayeVar: hikayeKaydiVar,
    hikayeAc: function () {
      try { if (typeof window.ROWL_HIKAYEM_AC === 'function') return !!window.ROWL_HIKAYEM_AC(); } catch (e) { }
      try { return !!(hikayeAcVeyaKur() || {}).acildi; } catch (e) { return false; }
    },
    yardimVar: yardimVar,
    yardimAc: yardimAc
  };
  try {
    Object.defineProperty(yardim, 'secimYapildi', {
      enumerable: true,
      configurable: true,
      get: function () { return !!secimYapildi; }
    });
  } catch (e) { yardim.secimYapildi = false; }

  window.TUR = {
    baslat: baslat,
    merkez: merkez,
    devam: function (dersId) { if (dersId) surdur(dersId); else if (state.aktif && !state.bitti) devamEt(); else surdur(state.ders); },
    surdur: surdur,
    durum: durum,
    ozet: ozet,
    paletKayit: paletKayit,
    paletOgeleri: function () {
      var out = [{ label: 'Öğrenme merkezi', run: function () { merkez(); } }];
      var o = ozet();
      if (o && o.aktifDers) out.push({ label: 'Dersi sürdür', run: function () { surdur(o.aktifDers); } });
      return out;
    },
    yardim: yardim,
    yardimVar: yardimVar,
    yardimAc: yardimAc,
    yardimDers: function (id) { var d = yardimDersiBul(id); return d ? d.id : null; },
    hizliHikaye: hizliHikaye,
    _isaret: isaret,
    _denetim: denetim,
    _git: function (i) { goster(i); }, /* test kancası: ders denetçisi adıma doğrudan atlar */
  };

  try {
    if (typeof A !== 'undefined' && A && typeof A === 'object') {
      A.panelYardim = function (el) {
        try { yardimAc(el && el.dataset ? el.dataset.p : null, el); } catch (e) { }
      };
    }
  } catch (e) { }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslatKurulum);
  else baslatKurulum();
})();
