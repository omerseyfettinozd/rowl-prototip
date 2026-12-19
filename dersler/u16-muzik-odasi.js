/* V4 Ustalık 16 (DERS-PLANI-V4.md U16, eski d20): müzik odası ve bölümler.
   Ek içerik penceresinde parçayı ve bölümü ayarla, Oyna'da başlık ekranından Müzik odası ve Bölümler ekranlarını gör.
   Ek pencere: Ek içerik (Oyna tam ekran sayfadır, pencere bütçesine girmez). */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tgm = function (sel) { return function () { return Tq(sel) ? 'css:' + sel : 'css:.game [data-a="oyQmenu"]'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Tson2 = function (dersId, adimId, pid, et) { return function () { var d = (window.ROWL_DERSLER || []).filter(function (x) { return x.id === dersId; })[0]; var st = d ? d.adimlar.filter(function (a) { return a.id === adimId; })[0] : null; return Tson(st ? st.hedef : null, pid, et)(); }; };
  'use strict';

  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = {};

  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var oy = function () { try { return window.OY || (typeof OY !== 'undefined' ? OY : null); } catch (e) { return null; } };
  var ekran = function () { var o = oy(); return o ? o.screen : null; };
  var gorunurMu = function (ad) { try { return !!(Y().hedefBul && Y().hedefBul(ad)); } catch (e) { return false; } };
  var panelGorunur = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };

  var sahneListesi = function () { try { return (Y().sahneler && Y().sahneler()) || []; } catch (e) { return []; } };
  var ilkSahneId = function () {
    try {
      var s = Y().ilkSahne && Y().ilkSahne();
      if (s && s.id) return s.id;
      if (S.start && S.scenes && S.scenes[S.start]) return S.start;
      var l = sahneListesi(); return l.length ? l[0].id : null;
    } catch (e) { return null; }
  };
  var parca = function () { try { return (Array.isArray(S.muzikOdasi) && S.muzikOdasi.length) ? S.muzikOdasi[0] : null; } catch (e) { return null; } };
  var bolum2 = function () {
    try {
      if (!Array.isArray(S.chapters)) return null;
      for (var i = 0; i < S.chapters.length; i++) if (S.chapters[i].id === 'c2') return S.chapters[i];
      return S.chapters.length > 1 ? S.chapters[1] : null;
    } catch (e) { return null; }
  };
  /* Başlık ekranına giden düğme: oyun çubuğundaki Başlık ya da duraklatma kartındaki Ana menü. */
  var baslikHedefi = function () {
    try {
      var o = oy();
      if (o && o.screen === 'pause') return 'css:.oy-pause-card [data-a="oyTitle"]';
      var bar = document.querySelector('.pg-oyna-bar [data-a="oyTitle"]');
      if (bar && bar.getBoundingClientRect().width > 0) return 'css:.pg-oyna-bar [data-a="oyTitle"]';
      var more = document.querySelector('.oy-qmenu .oy-qmore');
      if (more && more.getBoundingClientRect().width > 0 && !document.querySelector('.oy-qmenu.open')) return 'a:oyQmenu';
      return 'a:oyPause';
    } catch (e) { return 'a:oyTitle'; }
  };
  var ekAc = function () { try { git('yaz'); renderle(); } catch (e) { } };

  return {
    id: 'u16-muzik-odasi',
    seviye: 3,
    sira: 16,
    baslik: 'Müzik odası ve bölümler',
    ozet: 'Oyuncunun dinleyebileceği bir müzik odası kur ve hikâyeni bölümlere ayır.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'ekicerik',
    yardim: { ekicerik: 'muzik-kilit' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!parca()) eksik.push('müzik odası parçası');
        if (!ilkSahneId()) eksik.push('başlangıç sahnesi');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    /* Yalnız eksik olanı ekler: parça, başlangıç sahnesinde o parçanın müziği, ikinci bölüm. */
    kurulum: function () {
      bas = {};
      var notlar = [];
      try {
        if (!Array.isArray(S.assets)) S.assets = [];
        var muz = null;
        for (var i = 0; i < S.assets.length; i++) if (S.assets[i].kind === 'music') { muz = S.assets[i]; break; }
        if (!muz) {
          muz = { id: 'ders-muzik', name: 'deniz-gece.ogg', kind: 'music', meta: 'Müzik, döngü', seed: 3, scope: 'proje', folder: null };
          S.assets.unshift(muz);
          notlar.push('Kitaplığında müzik yoktu, örnek bir parça ekledim.');
        }
        if (!Array.isArray(S.muzikOdasi) || !S.muzikOdasi.length) {
          S.muzikOdasi = [{ id: 'mz-' + muz.id, ad: String(muz.name || '').replace(/\.[^.]+$/, ''), asset: muz.id, assetName: muz.name || '', sanatci: '', not: '', unlock_on_play: true, baslangictanAc: true, when: null }];
        }
        var p = parca();
        /* Kilit demosu: parça baştan açık gelir, adımda kullanıcı kaldırır. */
        if (p) p.baslangictanAc = true;
        var bs = S.scenes && S.scenes[ilkSahneId()];
        if (p && bs && !bs.music) {
          bs.music = p.assetName || p.asset || p.ad || '';
          notlar.push('Başlangıç sahnene bir müzik koydum; oyunda duyulunca parça odada açılır.');
        }
        if (!Array.isArray(S.chapters) || !S.chapters.length) S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [], selectable: true, unlock_when: null, default_vars: {} }];
        if (!bolum2()) {
          var c1 = S.chapters[0], tasi = null;
          if (c1 && Array.isArray(c1.scenes) && c1.scenes.length > 1) tasi = c1.scenes.pop();
          S.chapters.push({ id: 'c2', name: '2. Bölüm', scenes: tasi ? [tasi] : [], selectable: true, unlock_when: null, default_vars: {} });
          notlar.push('İkinci bir bölüm ekledim' + (tasi ? ' ve son sahneni oraya koydum.' : '.'));
        }
        var c2 = bolum2(); if (c2) c2.selectable = true;
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Müzik odası ve bölümler',
      metin: 'Oyuncunun müziği yeniden dinlediği odayı ve bölüm seçme ekranını ayarlayacaksın. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Parçanın ve bölümün kilidini ayarladın; oyuncu bunları başlık ekranında Müzik odası ve Bölümler olarak görür.',
      ipucu: 'Oyuncunun kayıt, tercih ve girişlerini denemek için Oyuncu gözüyle dene dersine bak.'
    },
    ogrenilenler: [
      'Müzik odası oyuncunun duyduğu parçaları toplar',
      'Baştan açık işareti parçayı baştan herkese açar',
      'Bölüm kutusu oyuncunun o bölümü seçmesini açar ya da kapatır',
      'Her ikisi de oyuncunun başlık ekranında görünür'
    ],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Ayarları eski hâline getir: bölümü aç, parçayı baştan açık yap.',
      gorevler: [
        { metin: '2. Bölümü yeniden seçilebilir yap', bitti: function () { var c = bolum2(); return !!(c && c.selectable === true); } },
        { metin: 'Müzik parçasını Baştan açık yap', bitti: function () { var p = parca(); return !!(p && p.baslangictanAc === true); } }
      ],
      ipuclari: [
        'Pencereler menüsünden Ek içerik\'i aç; Bölümler başlığının altındaki kutuyu işaretle.',
        'Aynı pencerede Müzik odası başlığının altındaki Baştan açık kutusunu işaretle.'
      ]
    },
    adimlar: [
      { id: 'neden', bolum: 'Ek içerik', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Oyuncu duyduğu müziği Müzik odası\'nda yeniden dinler. Bölümleri de ayrı bir ekrandan seçer; kilitleri sen ayarlarsın.' },
      { id: 'ekicerik-ac', telefonMetin: '⋯ menüsünden Pencereler\'i aç, Tüm pencereler\'e bas ve Ek içerik\'i seç. Müzik odası ve bölüm ayarları orada.', telefonHedef: Tpen('ekicerik', true), bolum: 'Ek içerik', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { return gorunurMu('css:[data-dk-toggle="ekicerik"]') ? 'css:[data-dk-toggle="ekicerik"]' : 'pencereler'; },
        metin: 'Pencereler menüsünden Ek içerik\'i aç. Müzik odası ve bölüm ayarları orada.',
        gorev: 'Ek içerik penceresini aç',
        hazirla: function () { git('yaz'); },
        bitti: function () { return panelGorunur('ekicerik'); } },
      { id: 'muzik-kilit', bolum: 'Müzik odası', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:input[onchange*="baslangictanAc"]',
        metin: 'Müzik odasında parçanın Baştan açık kutusunu kaldır. Oyuncu parçayı önce oyunda duymalı.',
        gorev: 'Baştan açık kutusunu kaldır',
        hazirla: function () { if (!panelGorunur('ekicerik')) ekAc(); },
        bitti: function () { var p = parca(); return !!(p && p.baslangictanAc === false); } },
      { id: 'bolum-kilit', bolum: 'Bölümler', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { var c = bolum2(); return c && c.id ? 'css:input[onchange*="\'' + c.id + '\'"]' : 'css:input[onchange*="bolumSecilebilir"]'; },
        metin: 'Bölümler\'de 2. Bölümün kutusunu kaldır. Kapalı bölüm seçme ekranından seçilemez.',
        gorev: '2. Bölümün kutusunu kaldır',
        bitti: function () { var c = bolum2(); return !!(c && c.selectable === false); } },
      { id: 'oyna', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Ek içeriği kapattım. Oyna\'ya bas; müzik çalınca parça odada açılır.',
        gorev: 'Oyna\'ya bas',
        hazirla: function () { git('yaz'); try { if (window.DOCK && DOCK.closePanel && panelGorunur('ekicerik')) DOCK.closePanel('ekicerik'); } catch (e) { } },
        bitti: function () { return panelGorunur('oyna'); } },
      { id: 'baslik', telefonMetin: 'Oyunun köşesindeki … düğmesine bas, Menü\'yü aç ve Başlık ekranı\'nı seç. Oyuncunun ek ekranları orada durur.', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: baslikHedefi, tur: 'eylem', bekleme: 900,
        metin: 'Üstteki Başlık ekranı düğmesine bas. Oyuncunun ek ekranları orada durur.',
        gorev: 'Başlık ekranına git',
        bitti: function () { return ekran() === 'title'; } },
      { id: 'muzik-odasi', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 700,
        hedef: 'css:[data-a="oyEkranAc"][data-ekran="muzikodasi"]',
        metin: 'Müzik odası\'na bas. Duyduğun parça listede açık görünür.',
        gorev: 'Müzik odasını aç',
        bitti: function () { return ekran() === 'muzikodasi'; } },
      { id: 'cal', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'muzodasi-cal', tur: 'eylem',
        metin: 'Çal\'a bas ve parçayı dinle. Oyuncu bunu istediği kadar yapar.',
        gorev: 'Parçayı çal',
        bitti: function () { var p = parca(); try { return !!(p && typeof B3 !== 'undefined' && B3.calan === p.id); } catch (e) { return false; } } },
      { id: 'bolumler', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 700,
        hedef: function () {
          if (ekran() === 'muzikodasi') return 'css:.oy-back-btn';
          return 'css:[data-a="oyEkranAc"][data-ekran="bolumler"]';
        },
        metin: 'Geri dön ve Bölümler\'e bas. 2. Bölümün kapalı olduğunu gör.',
        gorev: 'Bölümler ekranını aç',
        bitti: function () { return ekran() === 'bolumler'; } },
      { id: 'kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Oyuncu parçayı duyunca odada açar. Bölümlerin kilidini de sen koyarsın.' }
    ]
  };
})());
