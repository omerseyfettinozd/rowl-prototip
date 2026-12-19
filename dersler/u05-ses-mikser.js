/* V4 Ustalık 5 (DERS-PLANI-V4.md U5, eski d06 mikser + d19): ilk sahneye döngülü bir ortam sesi ekle,
   Mikser'de ortam kanalını müziğin altına çek ve önizle. Filtre alıştırmada. Ek pencere: yalnız Mikser. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tgm = function (sel) { return function () { return Tq(sel) ? 'css:' + sel : 'css:.game [data-a="oyQmenu"]'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Tson2 = function (dersId, adimId, pid, et) { return function () { var d = (window.ROWL_DERSLER || []).filter(function (x) { return x.id === dersId; })[0]; var st = d ? d.adimlar.filter(function (a) { return a.id === adimId; })[0] : null; return Tson(st ? st.hedef : null, pid, et)(); }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var DP = '[data-dk-panel="denetci"]', MP = '[data-dk-panel="mikser"]';
  var taban = {};

  var sahneId = function () { try { return (S.start && S.scenes[S.start]) ? S.start : Object.keys(S.scenes)[0]; } catch (e) { return null; } };
  var comps = function () { try { var s = S.scenes[sahneId()]; return (s && Array.isArray(s.comps)) ? s.comps : []; } catch (e) { return []; } };
  /* Ders sırasında eklenen ses bileşeninin sırası (yoksa -1) */
  var yeniIdx = function () {
    var l = comps();
    for (var i = l.length - 1; i >= (taban.n || 0); i--) if (l[i] && l[i].t === 'ses') return i;
    return -1;
  };
  var yeni = function () { var i = yeniIdx(); return i >= 0 ? comps()[i] : null; };
  var alan = function (k, etiket) {
    return function () { var i = yeniIdx(); return 'css:' + DP + ' ' + etiket + '[on' + (etiket === 'button' ? 'click' : 'change') + '^="compSetS(\'scene\',' + i + ',\'' + k + '\'"]'; };
  };
  var ortamDosyasi = function () {
    try {
      var a = (S.assets || []).filter(function (x) { return x.kind === 'audio' || x.tur === 'ses' || /\.(ogg|mp3|wav)$/i.test(x.name || ''); });
      var y = a.filter(function (x) { return /yagmur|yağmur|ruzgar|rüzgar|dalga/i.test(x.name || ''); })[0] || a[0];
      return y ? y.name : 'bir ses dosyası';
    } catch (e) { return 'bir ses dosyası'; }
  };
  var kanal = function (id) { try { return ((S.mixer && S.mixer.channels) || []).filter(function (c) { return c.id === id; })[0] || null; } catch (e) { return null; } };
  var sahneSec = function () {
    try {
      var id = sahneId(); if (!id) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== id || !(U.sel && U.sel.k === 'scene' && U.sel.id === id)) { U.scene = id; U.sel = { k: 'scene', id: id }; renderle(); }
    } catch (e) { }
  };
  var mikserAc = function () { try { if (!pg('mikser')) DOCK.openPanel('mikser'); } catch (e) { } };

  return {
    id: 'u05-ses-mikser',
    seviye: 3,
    sira: 5,
    baslik: 'Ortam sesi ve mikser',
    ozet: 'Sahneye döngülü bir ortam sesi ekle, mikserde dengesini kur ve önizle.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'mikser',
    yardim: { mikser: 'mikser' },
    kurulum: function () {
      taban = { n: comps().length };
      if (!window.__u05Dinle) {
        window.__u05Dinle = true;
        document.addEventListener('click', function (e) {
          try { if (e.target.closest && e.target.closest('[data-a="sesOnizle"][data-id="ambient"]')) taban.dinlendi = true; } catch (er) { }
        }, true);
      }
      try { var o = kanal('ambient'); taban.ortamSeviye = o ? o.vol : null; } catch (e) { }
      git('yaz');
      sahneSec();
    },
    karsilama: {
      baslik: 'Ortam sesi ve mikser',
      metin: 'Sahnene yağmur gibi bir ortam sesi ekleyip müzikle dengesini kuracaksın. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Döngülü bir ortam sesi ekledin ve mikserde müziğin altına yerleştirdin.',
      ipucu: 'Mikserdeki Bastırma açıkken seslendirme çalınca müzik kendiliğinden kısılır.'
    },
    ogrenilenler: ['Ortam sesi müzikten ayrı bir kanalda çalar', 'Döngü açıkken ses hiç susmaz', 'Mikser kanalların dengesini kurar'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Müziği eski bir radyodan geliyormuş gibi yap.',
      gorevler: [
        { metin: 'Mikserde Müzik kanalına Radyo filtresi ver', bitti: function () { var m = kanal('music'); return !!(m && m.filtre && m.filtre !== 'yok'); } }
      ],
      ipuclari: ['Müzik kartında Filtre yok yazan listeyi aç.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Ortam', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Müziğin yanında yağmur ya da rüzgâr gibi bir ortam sesi sahneyi canlandırır. Ortam sesi de bir sahne bileşenidir.' },
      { id: 'ses-ekle', telefonHedef: Tson2('u05-ses-mikser','ses-ekle','denetci'), telefonMetin: 'Denetçi\'yi aç (panel başlığı). Altındaki Bileşen ekle\'ye bas ve Ses\'i seç.', bolum: 'Ortam', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: sahneSec,
        hedef: function () {
          if (document.querySelector('#menu .comp-pop-list')) return 'css:#menu .comp-pop-list > :nth-child(3)';
          return 'css:' + DP + ' [data-a="compAdd"][data-sc="scene"]';
        },
        metin: 'Denetçi\'nin altında Bileşen ekle\'ye bas ve Ses\'i seç.',
        gorev: 'Ses bileşeni ekle', gosterim: { eylem: 'sec', metin: 'Ses' },
        bitti: function () { return !!yeni(); } },
      { id: 'tur', telefonHedef: Tson2('u05-ses-mikser','tur','denetci'), bolum: 'Ortam', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: sahneSec,
        hedef: alan('kind', 'select'),
        metin: 'Tür listesinden Ortam sesi\'ni seç. Kanal da kendiliğinden Ortam olur.',
        gorev: 'Türü Ortam sesi yap',
        bitti: function () { var c = yeni(); return !!(c && c.kind === 'ortam'); } },
      { id: 'dosya', telefonHedef: Tson2('u05-ses-mikser','dosya','denetci'), bolum: 'Ortam', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: sahneSec,
        hedef: alan('asset', 'select'),
        metin: function () { return 'Ses dosyası listesinden ' + ortamDosyasi() + ' dosyasını seç.'; },
        gorev: 'Ses dosyasını seç',
        bitti: function () { var c = yeni(); return !!(c && c.asset); } },
      { id: 'dongu', telefonHedef: Tson2('u05-ses-mikser','dongu','denetci'), bolum: 'Ortam', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: sahneSec,
        hedef: alan('loop', 'button'),
        metin: 'Döngü anahtarını aç. Ortam sesi sahne boyunca hiç susmaz.',
        gorev: 'Döngüyü aç',
        bitti: function () { var c = yeni(); return !!(c && c.loop); } },
      { id: 'seviye', bolum: 'Mikser', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: mikserAc,
        hedef: 'css:' + MP + ' input[type="range"][aria-label="Ortam seviyesi"]',
        metin: 'Mikser\'i açtım; her ses türünün kendi kanalı var. Ortam kaydırıcısını %40 civarına çek.',
        gorev: 'Ortamı kıs',
        bitti: function () { var o = kanal('ambient'); return !!(o && o.vol <= 50 && o.vol !== taban.ortamSeviye); } },
      { id: 'onizle', bolum: 'Mikser', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 1200,
        hazirla: mikserAc,
        hedef: 'css:' + MP + ' [data-a="sesOnizle"][data-id="ambient"]',
        metin: 'Ortam kartında Önizle\'ye bas ve sesi dinle. Kanal çubuğu sesle birlikte oynar.',
        gorev: 'Ortamı önizle',
        bitti: function () {
          return !!taban.dinlendi;
        } }
    ]
  };
})());
