/* V4 Orta 3 (DERS-PLANI-V4.md O3): sahne müziği, satıra ses efekti, ses düzeyi, Oyna'da dinle. Ek pencere: Oyna. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tgm = function (sel) { return function () { return Tq(sel) ? 'css:' + sel : 'css:.game [data-a="oyQmenu"]'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var taban = {};
  var ilk = function () { try { return S.start && S.scenes[S.start] ? S.start : Object.keys(S.scenes)[0]; } catch (e) { return null; } };
  var sahne = function () { var id = ilk(); return id ? S.scenes[id] : null; };
  var varlik = function (ad, tur) {
    try {
      var l = S.assets || [], i;
      for (i = 0; i < l.length; i++) if (l[i].name === ad) return l[i];
      for (i = 0; i < l.length; i++) if (l[i].kind === tur) return l[i];
    } catch (e) { }
    return null;
  };
  var muzik = function () { return varlik('deniz-gece.ogg', 'music'); };
  var efekt = function () { return varlik('yagmur-cam.ogg', 'sound'); };
  /* Efekt eklenecek satır: ilk sahnenin ilk anlatım ya da konuşma satırı. */
  var satir = function () {
    var s = sahne(); if (!s || !s.blocks) return null;
    for (var i = 0; i < s.blocks.length; i++) if (s.blocks[i].t === 'narr' || s.blocks[i].t === 'line') return s.blocks[i];
    return null;
  };
  var sesFx = function () {
    var b = satir(); if (!b || !Array.isArray(b.effects)) return null;
    for (var i = b.effects.length - 1; i >= 0; i--) if (b.effects[i].t === 'ses') return b.effects[i];
    return null;
  };
  /* Satırda önceden efekt varsa yeni eklenen efektin (sonuncu) denetçideki sırası. */
  var fxSira = function () { var b = satir(), f = sesFx(); return (b && f && Array.isArray(b.effects)) ? b.effects.indexOf(f) : 0; };
  var yazdaSahne = function () {
    try { if (U.view !== 'yaz') git('yaz'); if (U.scene !== ilk()) { U.scene = ilk(); renderle(); } } catch (e) { }
  };
  var satirSecili = function () {
    yazdaSahne();
    try { var b = satir(); if (b && !(U.sel && U.sel.k === 'block' && U.sel.id === b.id)) { U.sel = { k: 'block', id: b.id }; renderle(); } } catch (e) { }
  };
  var sahneSecili = function () {
    yazdaSahne();
    try { if (!(U.sel && U.sel.k === 'scene')) { U.sel = { k: 'scene', id: ilk() }; renderle(); } } catch (e) { }
  };
  return {
    id: 'o03-ses',
    seviye: 2,
    sira: 3,
    baslik: 'Ses ve müzik',
    ozet: 'İlk sahneye müzik koy, bir satıra ses efekti ekle, sesini ayarla ve oyunda dinle.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'oyna',
    yardim: { mikser: 'muzik-sec' },
    kurulum: function () {
      taban = {};
      try { var s = sahne(); taban.muzik = s ? (s.music || '') : ''; var b = satir(); taban.fx = b && Array.isArray(b.effects) ? b.effects.length : 0; } catch (e) { }
      /* Hikâyem'in ilk sahnesinde müzik zaten seçili gelir; adım baştan tamam görünmesin diye dersin hazırlığında boşalt. */
      try { var s0 = sahne(); if (s0 && s0.music) { if (typeof mut === 'function') mut('Ders hazırlığı', function () { s0.music = ''; }); else s0.music = ''; } } catch (e) { }
      git('yaz');
      try {
        /* Denetçi sahne yerine bir blok göstersin ki müzik düğmesi adımı bir şey değiştirsin (U.sel asla null olmamalı). */
        var s2 = sahne(), son = s2 && s2.blocks && s2.blocks.length ? s2.blocks[s2.blocks.length - 1] : null;
        U.scene = ilk(); U.sel = son ? { k: 'block', id: son.id } : { k: 'scene', id: ilk() }; renderle();
      } catch (e) { }
    },
    karsilama: {
      baslik: 'Ses ve müzik',
      metin: 'İlk sahnene deniz müziği ve yağmur sesi ekleyeceğiz. Yaklaşık 6 dakika sürer. Hoparlörünü aç.'
    },
    bitis: {
      metin: 'Sahneye müzik koydun, bir satıra ses efekti ekleyip düzeyini ayarladın ve oyunda dinledin.',
      ipucu: 'Müzik bir sonraki sahnede de sürer; o sahnede başka müzik seçince değişir.'
    },
    ogrenilenler: ['Sahne müziği: sahne boyunca çalar', 'Ses efekti: bir satırda bir kez çalar', 'Ses seviyesini kaydırıcıyla ayarlamak'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Başka bir satıra dalga sesi ekle.',
      gorevler: [
        {
          metin: 'Başka bir satıra dalga-kaya.ogg sesini ekle', bitti: function () {
            try {
              var d = varlik('dalga-kaya.ogg', 'sound'); if (!d) return false;
              return Object.keys(S.scenes).some(function (id) {
                return (S.scenes[id].blocks || []).some(function (b) { return Array.isArray(b.effects) && b.effects.some(function (f) { return f.t === 'ses' && f.asset === d.id; }); });
              });
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: ['Satırı seç, Denetçi\'de Satır içi efekt\'e bas, Ses çal\'ı seç.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Müzik', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Müzik sahnenin havasını verir. Ses efekti ise tek bir anı vurgular.' },
      { id: 'muzik-cip', telefonMetin: 'Sahne adının altındaki müzik düğmesine dokun. Sahnenin ayarları Denetçi\'de açılır.', bolum: 'Müzik', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: yazdaSahne,
        hedef: 'css:[data-dk-panel="yaz"] .chips > [data-a="selScene"]:nth-child(2)',
        metin: 'Sahne adının altındaki müzik düğmesine bas. Sahnenin ayarları sağda açılır.',
        gorev: 'Müzik düğmesine bas',
        bitti: function () { try { return !!(U.sel && U.sel.k === 'scene'); } catch (e) { return false; } } },
      { id: 'muzik-sec', telefonMetin: 'Denetçi\'yi aç (panel başlığı) ve müzik listesinden deniz-gece.ogg\'u seç. Bu sahne açılınca o çalar.', telefonHedef: Tson('sahne-muzik','denetci'), bolum: 'Müzik', kim: 'duman', poz: 'goster', hedef: 'sahne-muzik', tur: 'eylem',
        hazirla: sahneSecili,
        metin: 'Müzik listesinden deniz-gece.ogg\'u seç. Bu sahne açılınca o çalar.',
        gorev: 'Sahne müziğini seç', gosterim: { eylem: 'sec', metin: 'deniz-gece.ogg' },
        bitti: function () { var s = sahne(), m = muzik(); return !!(s && s.music && (!m || s.music === m.name || s.music === m.id)); } },
      { id: 'satir-sec', telefonMetin: function () { var b = satir(); return 'Şimdi bir satıra yağmur sesi koyalım. ' + (b ? '“' + String(b.text || '').slice(0, 30) + '”' : 'İlk') + ' satırına dokun.'; }, telefonHedef: Tson(function () { var b = satir(); return b ? 'css:[data-dk-panel="yaz"] .blk[data-b="' + b.id + '"]' : null; },'yaz'), bolum: 'Efekt', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: yazdaSahne,
        hedef: function () { var b = satir(); return b ? 'css:[data-dk-panel="yaz"] .blk[data-b="' + b.id + '"]' : null; },
        metin: function () { var b = satir(); return 'Şimdi bir satıra yağmur sesi koyalım. ' + (b ? '“' + String(b.text || '').slice(0, 30) + '”' : 'İlk') + ' satırına tıkla.'; },
        gorev: 'Satırı seç',
        bitti: function () { var b = satir(); try { return !!(b && U.sel && U.sel.k === 'block' && U.sel.id === b.id); } catch (e) { return false; } } },
      { id: 'efekt-ekle', telefonMetin: 'Denetçi\'yi aç, Satır içi efekt\'e bas ve Ses çal\'ı seç.', telefonHedef: Tson('a:fxAdd','denetci'), bolum: 'Efekt', kim: 'ayaz', poz: 'goster', hedef: 'a:fxAdd', tur: 'eylem',
        hazirla: satirSecili,
        metin: 'Sağda Satır içi efekt\'e bas ve Ses çal\'ı seç.',
        gorev: 'Satıra Ses çal efekti ekle', gosterim: { eylem: 'sec', metin: 'Ses çal' },
        bitti: function () { var b = satir(); return !!(b && Array.isArray(b.effects) && b.effects.length > taban.fx && sesFx()); } },
      { id: 'efekt-dosya', telefonHedef: Tson(function () { return 'css:[data-dk-panel="denetci"] select[onchange^="fxSet(' + fxSira() + ',\'asset\'"]'; },'denetci'), bolum: 'Efekt', kim: 'duman', poz: 'goster', hedef: function () { return 'css:[data-dk-panel="denetci"] select[onchange^="fxSet(' + fxSira() + ',\'asset\'"]'; }, tur: 'eylem',
        hazirla: satirSecili,
        metin: 'Ses listesinden yagmur-cam.ogg\'u seç. Satır ekrana gelince çalar.',
        gorev: 'Efektin sesini seç', gosterim: { eylem: 'sec', metin: 'yagmur-cam.ogg' },
        bitti: function () { var f = sesFx(); return !!(f && f.asset); } },
      { id: 'ses-duzeyi', telefonHedef: Tson(function () { return 'css:[data-dk-panel="denetci"] input[type="range"][onchange^="fxSet(' + fxSira() + ',\'vol\'"]'; },'denetci'), bolum: 'Efekt', kim: 'ayaz', poz: 'goster', hedef: function () { return 'css:[data-dk-panel="denetci"] input[type="range"][onchange^="fxSet(' + fxSira() + ',\'vol\'"]'; }, tur: 'eylem',
        hazirla: satirSecili,
        metin: 'Yağmur müziği bastırmasın. Seviye kaydırıcısını biraz sola çek.',
        gorev: 'Seviyeyi düşür',
        bitti: function () { var f = sesFx(); return !!(f && Number(f.vol) < 80); } },
      { id: 'oyna', bolum: 'Dinle', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Oyna\'ya bas ve dinle: önce müzik, ilk satırda yağmur.',
        gorev: 'Oyunu oyna',
        bitti: function () { return pg('oyna'); } },
      { id: 'dinle', telefonMetin: 'Yağmuru ilk satırda duydun. Ekrana dokunup ilerle; müzik sürer.', bolum: 'Dinle', kim: 'ayaz', poz: 'sevin', hedef: 'css:.game', tur: 'eylem', bekleme: 1500,
        metin: 'Yağmuru ilk satırda duydun. Ekrana tıklayıp ilerle; müzik sürer.',
        gorev: 'İki satır ilerle',
        bitti: function () { try { return !!(typeof OY !== 'undefined' && OY.st && (OY.st.bi >= 2 || OY.st.sid !== ilk() || OY.st.ended)); } catch (e) { return false; } } }
    ]
  };
})());
