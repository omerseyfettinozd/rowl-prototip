/* "Bu ne?" ipuçları (DERS-PLANI-V4 §5): öğreticiyi açmamış kişi bir pencereyi ilk kez kendisi açınca
   pencerenin köşesinde kısa bir balon çıkar. Pencere başına bir kez; Ayarlar > İpuçları'ndan kapatılır.
   Ders ya da alıştırma sürerken hiç çıkmaz, o sırada açılan pencereler "görülmüş" sayılır.
   Telefonda (max-width 760px) hiç çıkmaz. Anahtarlar: rowl-bune-gorulen, rowl-bune-acik. */
(function () {
  'use strict';
  var GORULEN_KEY = 'rowl-bune-gorulen';
  var ACIK_KEY = 'rowl-bune-acik';

  /* Metin tablosu: pencere kimliği: [kısa ad, açıklama (en çok 2 cümle), ders bağlantısı etiketi] */
  var METIN = {
    sahneler: ['Sahneler', 'Hikâyenin sahneleri burada sıralanır. Birini seçince Yaz o sahneyi gösterir.', 'Sahneler dersini aç'],
    karakterler: ['Karakterler', 'Hikâyedeki kişiler burada durur. Birine tıklayıp adını ve rengini değiştirebilirsin.', 'Karakter dersini aç'],
    nesneler: ['Nesneler', 'Seçili sahnedeki metin ve görsel nesneler burada listelenir. Sırasını ve görünürlüğünü buradan ayarlarsın.', 'Sahne dersini aç'],
    yaz: ['Yaz', 'Hikâyenin satırlarını burada yazarsın. Her satır bir konuşma, anlatı ya da seçimdir.', 'İlk satır dersini aç'],
    akis: ['Akış', 'Sahnelerin birbirine nasıl bağlandığını bir harita gibi gösterir. Okları sürükleyerek yolu değiştirirsin.', 'Akış dersini aç'],
    sahne: ['Sahne', 'Arka planı ve nesneleri burada yerleştirirsin. Sürükleyerek taşı, köşelerinden büyüt.', 'Sahne dersini aç'],
    karakter: ['Karakter düzenleyici', 'Karakterin yüzünü, ifadelerini ve katmanlarını burada hazırlarsın.', 'Karakter dersini aç'],
    varliklar: ['Varlıklar', 'Resim, ses ve müzik dosyaların burada durur. Birini sahneye sürükleyerek kullanırsın.', 'Varlıklar dersini aç'],
    animasyon: ['Animasyon', 'Karakter ve nesnelere hareket verirsin. Ana kareleri zaman çizgisinde ayarlarsın.', 'Animasyon dersini aç'],
    'oyuncu-arayuzu': ['Oyuncu arayüzü', 'Oyuncunun göreceği başlık ekranını, düğmeleri ve yazıları burada düzenlersin.', 'Oyuncu ekranı dersini aç'],
    oyna: ['Oyna', 'Oyununu baştan oyuncu gibi dener. Seçimleri yapıp sonlara kadar gidebilirsin.', 'Oyna dersini aç'],
    onizleme: ['Önizleme', 'Seçtiğin satırın oyunda nasıl görüneceğini gösterir. Yazdıkça kendiliğinden güncellenir.', 'İlk satır dersini aç'],
    denetci: ['Denetçi', 'Seçtiğin öğenin ayrıntılarını burada değiştirirsin. İçeriği seçime göre değişir.', 'İlk satır dersini aç'],
    'varlik-mini': ['Varlık listesi', 'Varlıkların küçük bir listesi. Yazarken hızlıca bir resim ya da ses seçmek için.', 'Varlıklar dersini aç'],
    konsol: ['Konsol', 'Betiklerin yazdığı mesajlar ve hatalar burada görünür. Betik denerken buraya bak.', 'Betik dersini aç'],
    sorunlar: ['Sorunlar', 'Hikâyende eksik ya da hatalı yerleri listeler. Birine tıklayınca o yere gidersin.', 'Yayımla dersini aç'],
    degiskenler: ['Değişkenler', 'Oyunun hatırladığı sayıları ve işaretleri burada tanımlarsın. Koşullar bunlara göre çalışır.', 'Değişkenler dersini aç'],
    dugum: ['Düğüm kitaplığı', 'Akışa ekleyebileceğin hazır düğümler burada. Birini tuvale sürükleyerek kullanırsın.', 'Akış dersini aç'],
    gecmis: ['Diyalog geçmişi', 'Oyunda şimdiye kadar geçen satırları gösterir. Oyunu denerken neyin söylendiğini görürsün.', 'Oyuncu gözüyle dene dersini aç'],
    betik: ['Betik', 'Oyuna kural eklemek için kod ya da blok yazarsın. Kod bilmesen de blokla başlayabilirsin.', 'Lua dersini aç'],
    kayit: ['Kayıt yuvaları', 'Oyuncunun kaydettiği yuvaları gösterir. Kayıt ve yükleme davranışını burada denersin.', 'Sonlar ve kayıt dersini aç'],
    ceviri: ['Çeviri masası', 'Hikâyeni başka dillere çevirirsin. Eksik çeviriler burada işaretlenir.', 'Çeviri dersini aç'],
    magaza: ['Varlık mağazası', 'Hazır resim, ses ve müzik paketlerine göz atarsın. Beğendiğini projene eklersin.', 'Varlıklar dersini aç'],
    derleme: ['Derleme', 'Oyununu paylaşılabilir hâle getirir. Derleme bitince bağlantıyı buradan alırsın.', 'Yayımla dersini aç'],
    'geri-alma': ['Geri alma geçmişi', 'Yaptığın değişiklikleri sırayla listeler. Birine tıklayıp o ana dönebilirsin.', 'Oyna, geri al, kaydet dersini aç'],
    surumler: ['Sürümler', 'Projenin anlık görüntülerini saklar. İstediğin eski sürüme tek tıkla dönersin.', 'Sürümler dersini aç'],
    galeri: ['Galeri ve başarımlar', 'Oyuncunun açabileceği resimleri ve başarımları burada tanımlarsın.', 'Oyuncu gözüyle dene dersini aç'],
    mikser: ['Ses', 'Sahne müziği ve efektleri burada. Seslerin yüksekliğini dengelersin.', 'Ses dersini aç'],
    seslendirme: ['Seslendirme', 'Satırlara ses kaydı bağlarsın. Hangi satırın sesi eksik, burada görürsün.', 'Ses mikseri dersini aç'],
    etkinlik: ['Etkinlik verisi', 'Editörde yaptığın işlerin kaydı burada tutulur. Neyin toplandığını buradan görürsün.'],
    yardim: ['Yardım', 'Editörün kısayollarını ve kısa açıklamalarını bulursun. Aradığını yazarak da bulabilirsin.'],
    sozluk: ['Sözlük', 'Oyunda özel anlamı olan sözcükleri burada tanımlarsın. Oyuncu bunlara tıklayıp açıklamayı okur.'],
    esyalar: ['Eşyalar', 'Oyuncunun toplayabileceği eşyaları burada tanımlarsın. Her eşyanın adı ve resmi olur.', 'Eşya dersini aç'],
    haritalar: ['Haritalar', 'Oyuncunun gezebileceği haritaları ve yerleri burada kurarsın.', 'Harita dersini aç'],
    'konusma-sesi': ['Konuşma sesi', 'Karakterlerin konuşurken çıkardığı kısa sesleri burada seçersin.'],
    ekicerik: ['Ek içerik', 'Oyuna sonradan eklenebilecek bölümleri burada tanımlarsın.'],
    git: ['Git', 'Değişikliklerini takım arkadaşlarınla paylaşırsın. Gönder ve al düğmeleri buradadır.', 'Takımla çalışma dersini aç'],
    analitik: ['Oyuncu analitiği', 'Oyuncuların hikâyede nerede seçim yaptığını ve nerede bıraktığını gösterir.'],
    yardimci: ['Yardımcı', 'Sahneni özetler ve satırlar için öneri sunar. Önerileri tek tıkla ekleyebilirsin.', 'Yardımcı dersini aç']
  };

  function oku(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yaz(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function acikMi() { return oku(ACIK_KEY) !== '0'; }
  function gorulen() {
    try { var o = JSON.parse(oku(GORULEN_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }
  function gorulduIsaretle(pid) { var o = gorulen(); if (!o[pid]) { o[pid] = 1; yaz(GORULEN_KEY, JSON.stringify(o)); } }
  function telefon() { return window.matchMedia && matchMedia('(max-width:760px)').matches; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function turDurum() {
    try { return window.TUR && TUR.durum ? TUR.durum() : null; } catch (e) { return null; }
  }
  function dersAktif() {
    var d = turDurum();
    return !!(d && (d.aktif || d.alistirma));
  }

  /* --- balon --- */
  var el = null, hedefPid = null, zamanlayici = null;
  function kapat() {
    if (zamanlayici) { clearTimeout(zamanlayici); zamanlayici = null; }
    document.removeEventListener('pointerdown', disTik, true);
    document.removeEventListener('keydown', tus, true);
    if (el) { try { el.remove(); } catch (e) { } }
    el = null; hedefPid = null;
  }
  function disTik(e) {
    if (el && el.contains(e.target)) return;
    kapat();
  }
  function tus(e) { if (e.key === 'Escape') kapat(); }
  function konumla() {
    if (!el || !hedefPid) return;
    var g = document.querySelector('[data-dk-panel="' + hedefPid + '"]');
    if (!g) { kapat(); return; }
    var r = g.getBoundingClientRect();
    if (r.width < 120 || r.height < 60) { kapat(); return; }
    var w = el.offsetWidth, h = el.offsetHeight;
    var sol = Math.min(Math.max(8, r.right - w - 10), window.innerWidth - w - 8);
    var ust = Math.min(Math.max(8, r.bottom - h - 10), window.innerHeight - h - 8);
    el.style.left = sol + 'px';
    el.style.top = ust + 'px';
  }
  function goster(pid) {
    var m = METIN[pid];
    if (!m) return;
    kapat();
    var dersId = null;
    try { dersId = window.TUR && TUR.yardimDers ? TUR.yardimDers(pid) : null; } catch (e) { }
    el = document.createElement('div');
    el.className = 'bune';
    el.setAttribute('role', 'status');
    el.setAttribute('data-bune', pid);
    el.innerHTML = '<div class="bune-baslik">' + esc(m[0]) + '</div><p class="bune-metin">' + esc(m[1]) + '</p>' +
      (dersId && m[2] ? '<button type="button" class="bune-bag" data-bune-ders="' + esc(dersId) + '">' + esc(m[2]) + '</button>' : '') +
      '<button type="button" class="bune-x" data-bune-x aria-label="İpucunu kapat">&times;</button>';
    document.body.appendChild(el);
    hedefPid = pid;
    gorulduIsaretle(pid);
    konumla();
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-bune-x]')) { kapat(); return; }
      var b = e.target.closest('[data-bune-ders]');
      if (b) {
        var id = b.getAttribute('data-bune-ders');
        kapat();
        try { TUR.baslat(id); } catch (err) { }
      }
    });
    document.addEventListener('pointerdown', disTik, true);
    document.addEventListener('keydown', tus, true);
    zamanlayici = setTimeout(kapat, 14000);
  }

  /* --- pencere açılışını izle --- */
  var onceki = null, oncekiGorunum = null, sonEylem = 0, bekle = null;
  ['pointerdown', 'keydown'].forEach(function (t) {
    document.addEventListener(t, function () { sonEylem = Date.now(); }, true);
  });
  function gorunenler() {
    var out = {};
    try {
      if (!window.DOCK || !DOCK.panels || typeof U === 'undefined') return null;
      DOCK.panels.forEach(function (p) { if (DOCK.panelGorunur(p.id)) out[p.id] = 1; });
    } catch (e) { return null; }
    return out;
  }
  function render() {
    var gor = null, gv = null;
    try { gv = U.view; } catch (e) { }
    var simdi = gorunenler();
    if (!simdi || telefon()) { onceki = null; return; }
    if (!Object.keys(simdi).length) { onceki = null; return; } /* proje ekranı vb. */
    var yeniler = [];
    if (onceki && gv === oncekiGorunum) {
      Object.keys(simdi).forEach(function (k) { if (!onceki[k]) yeniler.push(k); });
    }
    onceki = simdi; oncekiGorunum = gv;
    if (el && hedefPid && !simdi[hedefPid]) kapat();
    if (el) { konumla(); }
    if (!yeniler.length) return;
    if (dersAktif()) { yeniler.forEach(gorulduIsaretle); return; }
    if (!acikMi() || yeniler.length !== 1) return;
    if (Date.now() - sonEylem > 1500) return; /* kişi açmadıysa (düzen yüklemesi vb.) gösterme */
    var pid = yeniler[0], g = gorulen();
    if (g[pid] || !METIN[pid]) return;
    if (bekle) clearTimeout(bekle);
    bekle = setTimeout(function () {
      bekle = null;
      if (dersAktif() || !acikMi() || telefon()) return;
      var s = gorunenler();
      if (!s || !s[pid] || gorulen()[pid]) return;
      goster(pid);
    }, 350);
  }
  document.addEventListener('rowl:render', function () { try { render(); } catch (e) { } });
  window.addEventListener('resize', function () { try { konumla(); } catch (e) { } });

  /* --- Ayarlar sekmesi --- */
  function ayarHtml() {
    var ac = acikMi();
    return '<div style="font-weight:600;font-size:14px;margin-bottom:6px">Pencere ipuçları</div>' +
      '<div class="dk-aprow"><div class="dk-aphead"><span>Pencere ipuçlarını göster</span>' +
      '<button class="sw ' + (ac ? 'on' : '') + '" role="switch" aria-checked="' + ac + '" data-a="buneToggle" data-tur="bune-anahtar" aria-label="Pencere ipuçlarını göster"></button></div>' +
      '<div class="cap">Bir pencereyi ilk kez açınca köşede kısa bir açıklama çıkar. Her pencere için bir kez.</div></div>' +
      '<div class="dk-aprow"><div class="dk-aphead"><span>İpuçlarını sıfırla</span>' +
      '<button class="b ghost" style="height:26px;padding:0 8px" data-a="buneSifirla" data-tur="bune-sifirla">Sıfırla</button></div>' +
      '<div class="cap">Görülen ipuçları unutulur; pencereler yeniden ilk kez açılmış sayılır.</div></div>';
  }
  if (window.ROWL && ROWL.kanca) {
    ROWL.kanca('editorAyar', function () { return [{ id: 'bune-ipuclari', ad: 'İpuçları', ikon: 'book', html: ayarHtml }]; });
  }
  try {
    if (typeof A !== 'undefined' && A) {
      A.buneToggle = function (b) {
        var yeni = !acikMi();
        yaz(ACIK_KEY, yeni ? '1' : '0');
        if (!yeni) kapat();
        b.classList.toggle('on', yeni);
        b.setAttribute('aria-checked', String(yeni));
        try { toast('Pencere ipuçları ' + (yeni ? 'açık' : 'kapalı')); } catch (e) { }
      };
      A.buneSifirla = function () {
        yaz(GORULEN_KEY, '{}');
        kapat();
        try { toast('İpuçları sıfırlandı'); } catch (e) { }
      };
    }
  } catch (e) { }

  window.BUNE = { sifirla: function () { yaz(GORULEN_KEY, '{}'); }, metin: METIN, acik: acikMi };
})();
