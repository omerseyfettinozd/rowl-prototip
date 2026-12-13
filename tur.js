/* Öğretici tur motoru ve senaryo (GOREV-O3). Tam ekran SVG örtü + delik, yüzen kart.
   Bağımlılıklar korunur: MASKOT (maskotlar.js) ve ROWL_BOS_PROJE yoksa da motor çalışır;
   data-tur öğeleri yoksa adım "hedef yok" davranışına düşer. */
(function () {
  'use strict';

  var ANAHTAR = 'rowl-tur';
  var KART_GENISLIK = 340, KORNER_GENISLIK = 300, GAP = 12, KENAR = 8, DOLGU = 6;
  var mqTelefon = window.matchMedia('(max-width: 760px)');
  var isTelefon = function () { return mqTelefon.matches; };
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
  var bosProjeAc = function () {
    try {
      if (typeof window.ROWL_BOS_PROJE === 'function') window.ROWL_BOS_PROJE('İlk oyunum', 'bos');
    } catch (e) { }
  };
  var goGuvenli = function (v) { try { if (typeof go === 'function') go(v); } catch (e) { } };
  var panelAc = function (ad) { try { window.DOCK && window.DOCK.openPanel && window.DOCK.openPanel(ad); } catch (e) { } };
  /* Dinamik alanlar: hedef/gorev/ipucu/metin bir işlev de olabilir; her okumada çözülür. */
  var alanDeger = function (v) { try { return typeof v === 'function' ? v() : v; } catch (e) { return null; } };
  var hedefAdi = function (s) { var v = alanDeger(s ? s.hedef : null); return v ? String(v) : null; };
  var gorevMetni = function (s) { var v = alanDeger(s ? s.gorev : ''); return v == null ? '' : String(v); };
  var ipucuBilgi = function (s) {
    var v = alanDeger(s ? s.ipucu : null);
    if (!v) return null;
    if (typeof v === 'string') return { kim: 'duman', metin: v };
    return v;
  };

  var secimYapildi = false;
  var panelHazirla = function (ad) {
    return function () {
      try { if (typeof U !== 'undefined' && U.view === 'projeler') goGuvenli('yaz'); } catch (e) { }
      panelAc(ad);
    };
  };

  /* --- senaryo --- */
  var ADIMLAR = [
    { id: 'kipler', bolum: 'Tanış', kim: 'ayaz', poz: 'anlat', hedef: 'kipler', tur: 'bilgi', metin: "Burası editör. Üç çalışma kipin var: Yaz'da metni yazarsın, Akış'ta dalları görürsün, Sahne'de ekranı düzenlersin." },
    { id: 'sahneler', bolum: 'Tanış', kim: 'duman', poz: 'goster', hedef: 'sahneler', tur: 'bilgi', metin: 'Soldaki liste sahnelerin. Oyunun her bölümü bir sahne; şimdilik tek sahnen var.', telefonMetin: 'Sahnelerin bu panelde. Oyunun her bölümü bir sahne; şimdilik tek sahnen var.', hazirla: panelHazirla('sahneler') },
    { id: 'sahne-adi', bolum: 'Yaz', kim: 'ayaz', poz: 'goster', hedef: 'sahne-adi', tur: 'eylem', metin: 'Önce sahnene bir ad ver. Başlığa tıkla ve yaz.', gorev: 'Sahnenin adını değiştir (ör. Terk edilmiş istasyon)', bitti: function () { var s = bs(); return !!(s && s.title && s.title.trim() && s.title !== 'Başlangıç'); } },
    { id: 'yeni-blok-narr', bolum: 'Yaz', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem', metin: 'Şimdi ilk satırını yaz. Anlatım, oyuncunun okuyacağı betimlemedir.', gorev: "Bir anlatım satırı yaz ve Enter'a bas", ipucu: { kim: 'duman', metin: 'Satıra / yazarsan ekleyebileceğin her şeyi görürsün.' }, bitti: function () { var s = bs(); return !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'narr' && b.text && b.text.trim(); })); } },
    { id: 'arka-plan', bolum: 'Yaz', kim: 'ayaz', poz: 'goster', hedef: function () { try { return (typeof U !== 'undefined' && U.sel && U.sel.k === 'scene') ? 'arka-plan-sec' : 'arka-plan'; } catch (e) { return 'arka-plan'; } }, yer: 'sag', tur: 'eylem', metin: "Oyuncu nerede? Arka plan çipine dokun, sonra Denetçi'den bir görsel seç.", gorev: 'Bir arka plan seç', bitti: function () { var s = bs(); return !!(s && s.bg); } },
    { id: 'karakterler', bolum: 'Yaz', kim: 'duman', poz: 'selam', hedef: function () { try { return (typeof U !== 'undefined' && U.view === 'karakter') ? 'karakter-yeni' : 'karakterler'; } catch (e) { return 'karakterler'; } }, tur: 'eylem', metin: "Hikâyede biri konuşmalı. Karakterler'e gir ve yeni bir karakter oluştur.", gorev: 'Yeni bir karakter oluştur', bitti: function () { try { return typeof S !== 'undefined' && !!S.characters && Object.keys(S.characters).length > 0; } catch (e) { return false; } } },
    { id: 'karakter-ad', bolum: 'Yaz', kim: 'duman', poz: 'goster', hedef: 'karakter-ad', tur: 'eylem', metin: 'Ona bir ad ver. Oyuncu bu adı konuşma kutusunda görecek.', gorev: 'Karakterin adını değiştir', bitti: function () { try { if (typeof S === 'undefined' || !S.characters) return false; var ids = Object.keys(S.characters); if (!ids.length) return false; var ilk = S.characters[ids[0]], ad = ilk && ilk.name ? String(ilk.name).trim() : ''; return !!ad && ad !== 'Yeni karakter'; } catch (e) { return false; } } },
    { id: 'yeni-blok-line', bolum: 'Yaz', kim: 'ayaz', poz: 'goster', hedef: 'yeni-blok', tur: 'eylem', metin: 'Karakterini konuştur. Yeni satırda konuşanı seç ve repliğini yaz.', gorev: 'Bir konuşma satırı yaz', ipucu: function () { try { return (typeof U !== 'undefined' && U.view === 'karakter') ? { kim: 'duman', metin: "Üstteki Yaz'a dokunup geri dön." } : null; } catch (e) { return null; } }, hazirla: function () { goGuvenli('yaz'); }, bitti: function () { var s = bs(); return !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'line' && b.text && b.text.trim(); })); } },
    { id: 'denetci', bolum: 'Yaz', kim: 'ayaz', poz: 'anlat', hedef: 'denetci', tur: 'bilgi', metin: "Seçili satırın ayarları sağdaki Denetçi'de: ifade, ekrandaki yeri, efektler.", telefonMetin: "Seçili satırın ayarları Denetçi'de: konuşan, ifade, ekrandaki yeri.", hazirla: panelHazirla('denetci') },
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
    { id: 'yeni-sahne', bolum: 'Dallan', kim: 'ayaz', poz: 'goster', hedef: 'yeni-sahne', tur: 'eylem', metin: 'Her seçenek bir yere gitmeli. Yeni bir sahne oluştur.', gorev: 'Yeni bir sahne oluştur', hazirla: panelHazirla('sahneler'), bitti: function () { try { return typeof S !== 'undefined' && !!S.scenes && Object.keys(S.scenes).length >= 2; } catch (e) { return false; } } },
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
    { id: 'kip-akis', bolum: 'Gör', kim: 'duman', poz: 'goster', hedef: 'kip-akis', tur: 'eylem', metin: "Hikâyeni kuşbakışı görmek ister misin? Akış'a geç.", gorev: 'Akış kipine geç', bitti: function () { try { return typeof U !== 'undefined' && U.view === 'akis'; } catch (e) { return false; } } },
    { id: 'akis-tuval', bolum: 'Gör', kim: 'ayaz', poz: 'anlat', hedef: 'akis-tuval', tur: 'bilgi', metin: 'Her kutu bir sahne, oklar oyuncunun gidebileceği yollar. Kutuları sürükleyerek yerleştirebilirsin.' },
    { id: 'kip-sahne', bolum: 'Gör', kim: 'duman', poz: 'goster', hedef: 'kip-sahne', tur: 'eylem', metin: 'Sahne kipinde oyuncunun ekranda ne göreceğini düzenlersin.', gorev: 'Sahne kipine geç', bitti: function () { try { return typeof U !== 'undefined' && U.view === 'sahne'; } catch (e) { return false; } } },
    { id: 'sahne-tuval', bolum: 'Gör', kim: 'ayaz', poz: 'anlat', hedef: 'sahne-tuval', tur: 'bilgi', metin: 'Arka plan ve konuşma kutusu burada. Karakterlerine resim ekleyince onlar da burada görünür; nesneleri sürükleyip yerleştirebilirsin.' },
    { id: 'pencereler', bolum: 'Gör', kim: 'duman', poz: 'selam', hedef: 'pencereler', tur: 'bilgi', metin: 'Paneller senin. Bir sekmeyi tutup başka yere sürükleyebilir, Pencereler menüsünden düzeni sıfırlayabilirsin.', telefondaAtla: true },
    { id: 'oyna', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem', metin: "Sıra en güzel kısımda. Oyna'ya bas ve oyununu dene.", gorev: "Oyna'ya bas", bitti: function () { try { return typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay)); } catch (e) { return false; } } },
    { id: 'oyun-secimi', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem', metin: 'Seçimini yap ve hikâyenin seni nereye götürdüğünü gör.', gorev: 'Bir seçim yap', bekleme: 2500, bitti: function () { return !!secimYapildi; } },
    { id: 'disa-aktar', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'disa-aktar', tur: 'bilgi', metin: 'Hazır olduğunda Dışa aktar ile oyununu bilgisayar, Android ya da web için paketlersin.', hazirla: function () {
      try {
        if (typeof U === 'undefined') return;
        if (U.stagePlay && typeof A !== 'undefined' && A && typeof A.stageEdit === 'function') { A.stageEdit(); return; }
        var geri = U.back && ['yaz', 'akis', 'sahne'].indexOf(U.back) >= 0 ? U.back : 'yaz';
        if (U.view === 'onizleme' || ['projeler', 'karakter', 'varliklar', 'oyuncu-arayuzu', 'animasyon'].indexOf(U.view) >= 0) goGuvenli(geri);
      } catch (e) { }
    } }
  ];
  var ILK_EYLEM = 2; // 3. adım (indeks 2): sahne adı eylem adımı

  /* --- durum --- */
  var SURUM = 2;
  var EKLEME_INDEKSI = 6; /* 6b adımı yeni dizide bu indekse girdi; eski (v1) kayıtların >=6 adımları +1 kaydırılır. */
  var state = { aktif: false, adim: 0, kucuk: false, bitti: false, doneGosterildi: false, varisTamam: false, girisZamani: 0 };
  var yuklenen = null;
  try {
    var ham = localStorage.getItem(ANAHTAR);
    if (ham) yuklenen = JSON.parse(ham);
  } catch (e) { yuklenen = null; }
  if (yuklenen && typeof yuklenen.adim === 'number' && isFinite(yuklenen.adim)) {
    var kayitliAdim = Math.floor(yuklenen.adim);
    var kayitliSurum = (typeof yuklenen.v === 'number' && isFinite(yuklenen.v)) ? yuklenen.v : 1;
    if (kayitliSurum < SURUM && kayitliAdim >= EKLEME_INDEKSI) kayitliAdim += 1;
    if (kayitliAdim >= 0 && kayitliAdim < ADIMLAR.length) state.adim = kayitliAdim;
  }
  if (yuklenen && yuklenen.bitti) state.bitti = true;

  /* Yalnız durum değişince kaydedilir; beforeunload/pagehide'da bilerek kaydedilmez. */
  var kaydet = function () {
    try { localStorage.setItem(ANAHTAR, JSON.stringify({ v: SURUM, adim: state.adim, kucuk: !!state.kucuk, bitti: !!state.bitti })); } catch (e) { }
  };

  var gorunurIndeksler = function () {
    var tel = isTelefon(), out = [], i;
    for (i = 0; i < ADIMLAR.length; i++) if (!(tel && ADIMLAR[i].telefondaAtla)) out.push(i);
    return out;
  };
  var konumMetni = function () {
    var g = gorunurIndeksler(), p = g.indexOf(state.adim);
    return { no: p >= 0 ? p + 1 : 0, toplam: g.length, sira: p };
  };

  /* --- DOM --- */
  var root, svgEl, fillPath, ringEl, card, hap, liveEl, scrimEl;
  var el = {};
  var rafId = null, autoTimer = null, pollTimer = null;
  var dispRect = null, lastSide = '', maskotSig = '', ipucuSig = '', yokGoster = null, lastTargetEl = null, kaydirildiEl = null;
  var lastDinamikSig = '', denetciAcmaAnahtar = null, menuObserver = null, menuAcik = false;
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
      '<div class="tur-foot"><span class="tur-prog"><span data-tur-prog></span><span class="tur-bolum" data-tur-bolum></span></span><span class="tur-sp"></span>' +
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
    el.geri = card.querySelector('[data-tur-geri]');
    el.ileri = card.querySelector('[data-tur-ileri]');
    el.hapMaskot = hap.querySelector('[data-tur-hap-maskot]');
    el.hapText = hap.querySelector('[data-tur-hap-text]');

    card.querySelector('[data-tur-kucult]').addEventListener('click', function () { kucult(); });
    card.querySelector('[data-tur-kapat]').addEventListener('click', function () { kapatmaSor(); });
    card.querySelector('[data-tur-goster]').addEventListener('click', function () { hazirlaCalistir(ADIMLAR[state.adim]); });
    el.geri.addEventListener('click', function () { geri(); });
    el.ileri.addEventListener('click', function () { ileri(); });
    hap.querySelector('[data-tur-devam]').addEventListener('click', function () { devamEt(); });
    scrimEl.addEventListener('click', function (e) {
      if (e.target !== scrimEl) return;
      if (modalTip === 'kapatma') modalKapat('devam');
      else if (modalTip === 'onay') modalKapat(false);
      else modalKapat(null);
    });
  }

  function adim() { return ADIMLAR[state.adim] || ADIMLAR[0]; }
  function adimMetni(s) {
    if (!s) return '';
    if (isTelefon()) { var tm = alanDeger(s.telefonMetin); if (tm) return String(tm); }
    var m = alanDeger(s.metin);
    return m == null ? '' : String(m);
  }
  function dinamikImza(s, hAd) {
    var ip = ipucuBilgi(s);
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
    root.classList.toggle('tur-menu-acik', acik);
  }
  function telefonSayfasiniKapatGerekirse() {
    if (!isTelefon()) return;
    var sheet = null;
    try { sheet = document.querySelector('#dk-msheet'); } catch (e) { sheet = null; }
    if (!sheet) return;
    var hAd = hedefAdi(adim()), icinde = false, i;
    if (hAd) {
      var list = document.querySelectorAll('[data-tur="' + hAd + '"]');
      for (i = 0; i < list.length; i++) {
        var e2 = list[i];
        if (!sheet.contains(e2)) continue;
        if (e2.closest && e2.closest('.tur-root')) continue;
        var r = e2.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) { icinde = true; break; }
      }
    }
    if (icinde) return;
    try {
      if (typeof A !== 'undefined' && A && typeof A.dkCloseSheet === 'function') A.dkCloseSheet();
      else if (window.DOCK && typeof window.DOCK.handleEsc === 'function') window.DOCK.handleEsc();
    } catch (e) { }
  }
  function maskotBoyut() { return isTelefon() ? 40 : 56; }

  function maskotGuncelle(yon) {
    var s = adim();
    var sig = s.kim + '|' + s.poz + '|' + maskotBoyut() + '|' + (yon || '');
    if (sig === maskotSig) return;
    maskotSig = sig;
    var opt = s.poz === 'goster' ? { yon: yon || 'sag' } : {};
    el.maskot.innerHTML = maskotHtml(s.kim, s.poz, maskotBoyut(), opt);
  }

  function kartIcerigiGuncelle() {
    var s = adim(), km = konumMetni(), tel = isTelefon();
    if (telefonKategori !== tel) { telefonKategori = tel; maskotSig = ''; ipucuSig = ''; }
    el.speaker.textContent = s.kim === 'duman' ? 'Duman' : 'Ayaz';
    el.text.textContent = adimMetni(s);
    maskotGuncelle(lastSide === 'sol' ? 'sag' : (lastSide === 'sag' ? 'sol' : 'sag'));
    var ip = ipucuBilgi(s);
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
    el.hapText.textContent = 'Öğretici: ' + (km.no ? km.no : 0) + ' / ' + km.toplam;
    bittiUI();
  }

  function bittiUI() {
    var s = adim();
    if (s.tur === 'eylem') {
      el.gorevIc.innerHTML = state.doneGosterildi ? ico('check', 14) : ico('chev', 14);
      el.gorev.classList.toggle('tur-ok', !!state.doneGosterildi);
    }
    el.geri.hidden = konumMetni().sira <= 0;
    if (s.tur === 'bilgi') { el.ileri.hidden = false; el.ileri.textContent = 'İleri'; }
    else if (state.doneGosterildi) { el.ileri.hidden = false; el.ileri.textContent = state.varisTamam ? 'İleri' : 'Tamam'; }
    else { el.ileri.hidden = true; }
  }

  /* --- hedef bulma --- */
  function hedefBul(ad) {
    if (!ad) return null;
    var list = document.querySelectorAll('[data-tur="' + ad + '"]');
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.closest && e.closest('.tur-root')) continue;
      var r = e.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) continue;
      var stl = window.getComputedStyle(e);
      if (stl.display === 'none' || stl.visibility === 'hidden') continue;
      if (e.offsetParent === null && stl.position !== 'fixed') continue;
      return e;
    }
    return null;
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
  function kartKonumuMasaustu(tr, ozelKorner, tercih) {
    var cw = card.offsetWidth || KART_GENISLIK, ch = card.offsetHeight || 200;
    var W = window.innerWidth, H = window.innerHeight;
    card.classList.remove('tur-p-alt'); card.classList.remove('tur-p-ust');
    card.style.right = ''; card.style.bottom = '';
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
    var adayHesapla = function (a) {
      var kx2 = Math.max(KENAR, Math.min(a.x, Math.max(KENAR, W - cw - KENAR)));
      var ky2 = Math.max(KENAR, Math.min(a.y, Math.max(KENAR, H - ch - KENAR)));
      var skor = kesisimAlani({ x: kx2, y: ky2, w: cw, h: ch }, hedefKutu);
      return { ad: a.ad, x: kx2, y: ky2, skor: skor, tam: skor === 0 && kx2 === Math.round(a.x) && ky2 === Math.round(a.y) };
    };
    var enIyi = null, i;
    /* Tercih edilen taraf önce: tam sığarsa onu kullan, sığmazsa aşağıdaki bugünkü sıraya dön.
       sag'da önce ekranın sağını (Denetçi üstünü) dene: dar hedefte kart Yaz sütununda kalıp alttaki satırı örtmesin. */
    if (tercih === 'sag') {
      var sr = adayHesapla({ ad: 'sag', x: W - cw - KENAR, y: tr.top });
      if (sr.skor === 0) enIyi = sr;
    }
    if (!enIyi && (tercih === 'sag' || tercih === 'sol' || tercih === 'alt' || tercih === 'ust')) {
      for (i = 0; i < adaylar.length; i++) {
        if (adaylar[i].ad !== tercih) continue;
        var t = adayHesapla(adaylar[i]);
        if (t.tam) enIyi = t;
        break;
      }
    }
    if (!enIyi) {
      for (i = 0; i < adaylar.length; i++) {
        var h = adayHesapla(adaylar[i]);
        if (!enIyi || h.skor < enIyi.skor) enIyi = h;
        if (h.tam) { enIyi = h; break; }
      }
    }
    card.style.left = Math.round(enIyi.x) + 'px';
    card.style.top = Math.round(enIyi.y) + 'px';
    return enIyi.ad;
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
          return 'ust';
        }
      }
    }
    card.classList.add('tur-p-alt'); card.classList.remove('tur-p-ust');
    var barUstu = altBarUstu();
    if (barUstu !== null) card.style.bottom = Math.round((H - barUstu) + KENAR) + 'px';
    return 'alt';
  }

  function konumGuncelle() {
    var s = adim();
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
      if (rectEkrandaMi(r)) { tr = r; bulundu = true; }
      else if (kaydirildiEl !== hedefEl) {
        kaydirildiEl = hedefEl;
        try { hedefEl.scrollIntoView({ block: 'center' }); } catch (e) { }
        var r2 = hedefEl.getBoundingClientRect();
        if (rectEkrandaMi(r2)) { tr = r2; bulundu = true; }
      }
    }
    var yok = !ozelKorner && !bulundu;
    if (yok !== yokGoster) { yokGoster = yok; el.yok.hidden = !yok; }
    if (!bulundu && !ozelKorner) dispRect = null;

    var yan = '';
    if (isTelefon()) yan = kartKonumuTelefon(tr, ozelKorner);
    else yan = kartKonumuMasaustu(tr, ozelKorner, alanDeger(s.yer));

    if (bulundu && tr) {
      var genis = { x: tr.left - DOLGU, y: tr.top - DOLGU, w: tr.width + DOLGU * 2, h: tr.height + DOLGU * 2 };
      delikCiz(genis);
    } else { delikCiz(null); }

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
    if (!state.aktif || state.kucuk || modalTip) return;
    konumGuncelle();
    rafId = window.requestAnimationFrame(dongu);
  }
  function donguBaslat() { if (rafId === null && state.aktif && !state.kucuk && !modalTip) rafId = window.requestAnimationFrame(dongu); }
  function donguDurdur() { if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; } }
  function zamanlaKapat() { if (autoTimer !== null) { clearTimeout(autoTimer); autoTimer = null; } }

  function bittiKontrol() {
    if (!state.aktif || state.kucuk || modalTip) return;
    var s = adim();
    if (s.tur !== 'eylem' || typeof s.bitti !== 'function') return;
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
    var i = state.adim + 1;
    while (i < ADIMLAR.length && isTelefon() && ADIMLAR[i].telefondaAtla) i++;
    return i;
  }
  function oncekiIndeks() {
    var i = state.adim - 1;
    while (i >= 0 && isTelefon() && ADIMLAR[i].telefondaAtla) i--;
    return i;
  }
  function sonraki() {
    zamanlaKapat();
    var i = sonrakiIndeks();
    if (i >= ADIMLAR.length) { bitir(); return; }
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
    var editorde = tv === 'yaz' || tv === 'akis' || tv === 'sahne';
    if (hAd === 'sahne-adi' || hAd === 'yeni-blok' || hAd === 'arka-plan' || hAd === 'secim-blok') goGuvenli('yaz');
    else if (hAd === 'akis-tuval' || hAd === 'kip-akis') goGuvenli('akis');
    else if (hAd === 'sahne-tuval' || hAd === 'kip-sahne') goGuvenli('sahne');
    else if (hAd === 'karakter-yeni' || hAd === 'karakter-ad') goGuvenli('karakter');
    else if (hAd === 'arka-plan-sec') { if (!editorde) goGuvenli('yaz'); panelAc('denetci'); }
    else if (hAd === 'sorunlar' || hAd === 'sahneler' || hAd === 'denetci') { if (!editorde) goGuvenli('yaz'); panelAc(hAd); }
    else if (hAd === 'yeni-sahne') { goGuvenli('yaz'); panelAc('sahneler'); }
    else if (hAd === 'secenek-hedef') {
      for (var si = 0; si < ADIMLAR.length; si++) {
        if (ADIMLAR[si].id === 'secenek-hedef' && ADIMLAR[si].hazirla) { ADIMLAR[si].hazirla(); break; }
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
    if (idx < 0 || idx >= ADIMLAR.length) return;
    if (isTelefon() && ADIMLAR[idx].telefondaAtla) {
      var j = idx + 1;
      while (j < ADIMLAR.length && ADIMLAR[j].telefondaAtla) j++;
      if (j >= ADIMLAR.length) { bitir(); return; }
      idx = j;
    }
    zamanlaKapat();
    state.adim = idx; state.aktif = true; state.kucuk = false; state.bitti = false;
    state.doneGosterildi = false; state.girisZamani = Date.now();
    state.varisTamam = girisBittiMi(ADIMLAR[idx]);
    dispRect = null; lastSide = ''; maskotSig = ''; ipucuSig = ''; yokGoster = null; lastTargetEl = null; kaydirildiEl = null;
    lastDinamikSig = ''; denetciAcmaAnahtar = null;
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
    if (typeof s.hazirla === 'function') { try { s.hazirla(); } catch (e) { } }
    telefonSayfasiniKapatGerekirse();
    menuDurumuGuncelle();
    /* hazirla() adımı hazırlar; varsayılan hazırlama yalnız "Göster" düğmesiyle
       çalışır (görevi motorun kullanıcı yerine yapmaması için kendiliğinden koşulmaz). */
    donguBaslat();
    try { el.speaker.focus({ preventScroll: true }); } catch (e) { try { el.speaker.focus(); } catch (e2) { } }
  }
  function kucult() {
    if (!state.aktif) return;
    zamanlaKapat();
    state.kucuk = true;
    donguDurdur();
    root.hidden = true;
    kartIcerigiGuncelle();
    try { el.hapMaskot.innerHTML = maskotHtml(adim().kim, 'selam', 24, {}); } catch (e) { }
    hap.hidden = false;
    hapKonumu();
    kaydet();
  }
  function hapKonumu() {
    var H = window.innerHeight;
    var ust = altBarUstu();
    var alt = ust !== null ? (H - ust) + KENAR : (isTelefon() ? 0 : 36);
    if (isTelefon() && ust === null) alt = 72;
    hap.style.bottom = Math.round(alt) + 'px';
    hap.style.top = '';
  }
  function devamEt() {
    if (!state.aktif || state.bitti) return;
    if (!state.kucuk) { donguBaslat(); return; }
    state.kucuk = false;
    state.doneGosterildi = false; state.girisZamani = Date.now();
    state.varisTamam = girisBittiMi(adim());
    hap.hidden = true;
    root.hidden = false;
    kartIcerigiGuncelle();
    duyur();
    kaydet();
    donguBaslat();
    try { el.speaker.focus({ preventScroll: true }); } catch (e) { }
    setTimeout(bittiKontrol, 60);
  }
  function durdur(bittiBayrak) {
    zamanlaKapat();
    donguDurdur();
    state.aktif = false; state.kucuk = false; state.bitti = !!bittiBayrak;
    root.hidden = true; hap.hidden = true;
    kaydet();
  }
  function bitir() {
    state.adim = ADIMLAR.length - 1;
    durdur(true);
    bitisKarti();
  }

  /* --- diyaloglar --- */
  function modalAc(tip, html, kurulum) {
    if (!scrimEl) return;
    modalTip = tip;
    donguDurdur();
    scrimEl.innerHTML = html;
    scrimEl.hidden = false;
    if (kurulum) kurulum(scrimEl);
    var odak = scrimEl.querySelector('[data-tur-odak]') || scrimEl.querySelector('button');
    try { if (odak) odak.focus({ preventScroll: true }); } catch (e) { }
  }
  function modalKapat(deger) {
    var cozum = modalResolver;
    modalTip = null; modalResolver = null;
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
  function karsilamaKarti() {
    modalAc('karsilama',
      '<div class="tur-dlg" role="dialog" aria-modal="true" aria-labelledby="tur-karsilama-baslik">' +
      '<div class="tur-iki-maskot"><div class="tur-maskot">' + maskotHtml('ayaz', 'selam', 112, {}) + '</div><div class="tur-maskot">' + maskotHtml('duman', 'selam', 112, {}) + '</div></div>' +
      '<h2 class="tur-dlg-baslik" id="tur-karsilama-baslik" tabindex="-1" data-tur-odak>İlk hikâyeli oyununu birlikte yapalım</h2>' +
      '<p class="tur-dlg-metin">Ben Ayaz, bu da Duman. Birlikte küçük, dallanan bir hikâye yazıp oynayacağız. Yaklaşık 10 dakika sürer; istediğin an durabilirsin.</p>' +
      '<div class="tur-dlg-btnler"><button type="button" class="b pri" data-tur-basla>Hadi başlayalım</button><button type="button" class="b sec" data-tur-sonra>Sonra</button></div></div>',
      function (kutu) {
        kutu.querySelector('[data-tur-basla]').addEventListener('click', function () {
          modalKapat(null);
          secimYapildi = false;
          bosProjeAc();
          goster(0);
        });
        kutu.querySelector('[data-tur-sonra]').addEventListener('click', function () { modalKapat(null); });
      });
  }
  function bitisKarti() {
    var og = ['Sahne ve anlatım', 'Karakter ve konuşma', 'Seçim ve dallanma', 'Akış ve Sahne kipleri', 'Oynayarak deneme'];
    var liste = og.map(function (o) { return '<div class="tur-og-row"><span class="tur-og-ic">' + ico('check', 14) + '</span><span>' + esc(o) + '</span></div>'; }).join('');
    modalAc('bitis',
      '<div class="tur-dlg" role="dialog" aria-modal="true" aria-labelledby="tur-bitis-baslik">' +
      '<div class="tur-iki-maskot"><div class="tur-maskot">' + maskotHtml('ayaz', 'sevin', 112, {}) + '</div><div class="tur-maskot">' + maskotHtml('duman', 'sevin', 112, {}) + '</div></div>' +
      '<h2 class="tur-dlg-baslik" id="tur-bitis-baslik" tabindex="-1" data-tur-odak>İlk hikâyeli oyunun hazır</h2>' +
      '<p class="tur-dlg-metin">Sahne yazdın, karakter konuşturdun, dallanan bir seçim kurdun ve oyununu oynadın.</p>' +
      '<div class="tur-ogrenilenler">' + liste + '</div>' +
      '<div class="tur-dlg-ipucu"><div class="tur-maskot">' + maskotHtml('duman', 'selam', 28, {}) + '</div><span>Bir sonraki adım: değişkenlerle seçimlerin sonucunu hatırlat.' + (isTelefon() ? '' : ' Ctrl K ile her komutu bulabilirsin.') + '</span></div>' +
      '<div class="tur-dlg-btnler"><button type="button" class="b pri" data-tur-devam-yaz>Yazmaya devam et</button><button type="button" class="b sec" data-tur-bastan>Baştan oyna</button></div></div>',
      function (kutu) {
        kutu.querySelector('[data-tur-devam-yaz]').addEventListener('click', function () { modalKapat(null); });
        kutu.querySelector('[data-tur-bastan]').addEventListener('click', function () {
          modalKapat(null);
          secimYapildi = false;
          bosProjeAc();
          goster(0);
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
          scrimEl.hidden = true; scrimEl.innerHTML = '';
          durdur(true);
          state.adim = adimKayit;
          kaydet();
        });
        kutu.querySelector('[data-tur-kapat-hayir]').addEventListener('click', function () { modalKapat('devam'); });
      });
  }

  /* --- genel API --- */
  function baslat() {
    if (!scrimEl) { window.setTimeout(baslat, 50); return; }
    if (modalTip) return;
    if (state.aktif && !state.bitti) { devamEt(); return; }
    var gorunum = null;
    try { gorunum = (typeof U !== 'undefined') ? U.view : null; } catch (e) { }
    if (gorunum && gorunum !== 'projeler') {
      onayModal(
        '<div class="tur-dlg tur-dlg-kucuk" role="alertdialog" aria-modal="true" aria-labelledby="tur-onay-baslik">' +
        '<h2 class="tur-dlg-baslik tur-dlg-baslik-sol" id="tur-onay-baslik" tabindex="-1" data-tur-odak>Yeni bir boş proje açılacak; şu anki proje listede kalır.</h2>' +
        '<div class="tur-dlg-btnler tur-dlg-btnler-sag"><button type="button" class="b sec" data-tur-onay-hayir>Vazgeç</button><button type="button" class="b pri" data-tur-onay-evet>Boş projeyi aç</button></div></div>'
      ).then(function (ok) {
        if (ok === true) karsilamaKarti();
      }, function () { });
      var hayir = scrimEl.querySelector('[data-tur-onay-hayir]');
      var evet = scrimEl.querySelector('[data-tur-onay-evet]');
      if (hayir) hayir.addEventListener('click', function () { modalKapat(false); });
      if (evet) evet.addEventListener('click', function () { modalKapat(true); });
      return;
    }
    karsilamaKarti();
  }
  function durum() {
    var km = konumMetni();
    return { aktif: !!state.aktif, adim: state.aktif ? (km.no || 0) : 0, toplam: km.toplam };
  }
  function isaret(ad) {
    if (ad === 'secim') { secimYapildi = true; }
    bittiKontrol();
  }

  /* --- olaylar --- */
  function olaylariBagla() {
    document.addEventListener('rowl:render', function () {
      if (!state.aktif || state.kucuk) return;
      window.requestAnimationFrame(function () { bittiKontrol(); });
    });
    document.addEventListener('input', function () {
      if (!state.aktif || state.kucuk) return;
      window.requestAnimationFrame(function () { bittiKontrol(); });
    }, true);
    window.addEventListener('resize', function () {
      if (hap && !hap.hidden) hapKonumu();
    });
    document.addEventListener('keydown', function (e) {
      if (modalTip) {
        if (e.key === 'Escape') {
          e.preventDefault(); e.stopPropagation();
          if (modalTip === 'kapatma') modalKapat('devam');
          else if (modalTip === 'onay') modalKapat(false);
          else modalKapat(null);
        }
        return;
      }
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
      if (e.altKey && e.key === 'ArrowLeft') {
        if (yaziyor) return;
        e.preventDefault();
        geri();
        return;
      }
      if (e.key === 'Enter' && adim().tur === 'bilgi') {
        if (yaziyor) return;
        if (hedef && (hedef.tagName === 'BUTTON' || hedef.tagName === 'A' || hedef.tagName === 'SELECT')) return;
        if (hedef && hedef.closest && hedef.closest('button,a,select')) return;
        e.preventDefault();
        sonraki();
      }
    }, true);
    pollTimer = window.setInterval(function () { bittiKontrol(); }, 400);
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
    if (sorgu && sorgu.get('tur') === '1') {
      /* Tur bitti/kapandıysa yenilemede hiçbir şey açılmasın (açık baslat() çağrısı sürer). */
      if (yuklenen && yuklenen.bitti) return;
      window.setTimeout(function () { baslat(); }, 30);
      return;
    }
    if (yuklenen && !yuklenen.bitti && typeof yuklenen.adim === 'number') {
      var idx = state.adim;
      if (isTelefon() && ADIMLAR[idx].telefondaAtla) {
        idx++;
        while (idx < ADIMLAR.length && ADIMLAR[idx].telefondaAtla) idx++;
        if (idx >= ADIMLAR.length) idx = ADIMLAR.length - 1;
      }
      if (idx >= ILK_EYLEM) {
        /* Boş proje bellekte tutulduğu için yenilemede kayboldu: ilk eylem adımından sür. */
        idx = ILK_EYLEM;
        secimYapildi = false;
        bosProjeAc();
      }
      state.adim = idx;
      state.aktif = true;
      state.kucuk = true;
      state.bitti = false;
      root.hidden = true;
      kartIcerigiGuncelle();
      try { el.hapMaskot.innerHTML = maskotHtml(adim().kim, 'selam', 24, {}); } catch (e) { }
      hap.hidden = false;
      hapKonumu();
      kaydet();
    }
  }

  window.TUR = {
    baslat: baslat,
    devam: function () { devamEt(); },
    durum: durum,
    _isaret: isaret
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslatKurulum);
  else baslatKurulum();
})();
