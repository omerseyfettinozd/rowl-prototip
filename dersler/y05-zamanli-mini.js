/* V4 Oyun türleri 5 (DERS-PLANI-V4.md Y5, eski d30): süreli seçim ve hızlı tepki. Seçime süre ve varsayılan ver,
   hızlı tepki bloğu ekle, Oyna'da ikisini dene. Mini oyunlar yalnız bitiş ipucunda. Ek pencere: Oyna. */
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
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var panelAc = function (ad) { try { Y().panelAc(ad); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var oy = function () { try { return window.OY || (typeof OY !== 'undefined' ? OY : null); } catch (e) { return null; } };
  var bas = { ids: {} };
  var taban = {};

  var ilkId = function () { try { var s = Y().ilkSahne(); return s && s.id ? s.id : null; } catch (e) { return null; } };
  var ilkSahne = function () { try { var id = ilkId(); return id ? S.scenes[id] : null; } catch (e) { return null; } };
  var bloklar = function (tip) {
    var s = ilkSahne();
    return s && Array.isArray(s.blocks) ? s.blocks.filter(function (b) { return b && b.t === tip; }) : [];
  };
  var ilkSecim = function () { return bloklar('choice')[0] || null; };
  var qte0 = function () { return bloklar('hizli-tepki').filter(function (b) { return !bas.ids[b.id]; })[0] || null; };
  var secenekAdi = function (i) {
    var b = ilkSecim();
    return b && Array.isArray(b.options) && b.options[i] && String(b.options[i].text || '').trim() ? String(b.options[i].text).trim() : (i + 1) + '. seçenek';
  };
  var yazaGit = function () {
    git('yaz');
    try { var id = ilkId(); if (id) { U.scene = id; U.sel = { k: 'scene', id: id }; } } catch (e) { }
    renderle();
  };
  var blokSec = function (b) {
    git('yaz');
    try { var id = ilkId(); if (id) { U.scene = id; U.sel = b ? { k: 'block', id: b.id } : { k: 'scene', id: id }; } } catch (e) { }
    renderle();
    panelAc('denetci');
    renderle();
  };
  var menuHedef = function (etiket) {
    return function () {
      try {
        var its = document.querySelectorAll('#menu .mi');
        for (var i = 0; i < its.length; i++) if (its[i].textContent.indexOf(etiket) >= 0) return 'css:#menu .mi[data-i="' + its[i].getAttribute('data-i') + '"]';
      } catch (e) { }
      return 'yeni-blok';
    };
  };
  var dinle = function () {
    if (window.__y05Dinle) return;
    window.__y05Dinle = function (e) {
      try { if (e.target && e.target.closest && e.target.closest('[data-tur="qte-dugme"]')) taban.qteBasildi = true; } catch (x) { }
    };
    document.addEventListener('click', window.__y05Dinle, true);
  };

  return {
    id: 'y05-zamanli-mini',
    seviye: 4,
    sira: 5,
    baslik: 'Zamanlı seçim ve hızlı tepki',
    ozet: 'Seçime süre ver, süre dolunca varsayılanı seçtir; araya hızlı tepki ekle.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'oyna',
    kapsam: ['EK-02', 'EK-06', 'EK-25', 'HK-22'],
    yardim: { yaz: 'qte-ekle', denetci: 'zamanli-sure', 'onizleme-oyun': 'oyna' },
    gerekli: function () {
      var eksik = [];
      try {
        var sc = ilkSecim();
        if (!sc) eksik.push('ilk sahnede seçim bloğu');
        else if (!Array.isArray(sc.options) || sc.options.length < 2) eksik.push('seçimde ikinci seçenek');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        taban = {};
        bas = { ids: {} };
        bloklar('hizli-tepki').forEach(function (b) { bas.ids[b.id] = true; });
        dinle();
        var s = ilkSahne();
        var diger = [];
        Object.keys(S.scenes || {}).forEach(function (k) { if (k !== ilkId()) diger.push(k); });
        var sc = ilkSecim();
        if (!sc && s) {
          if (!Array.isArray(s.blocks)) s.blocks = [];
          s.blocks.push({ id: 'ders-zamanli-secimi', t: 'choice', options: [{ text: 'Birinci seçenek', to: diger[0] || null }, { text: 'İkinci seçenek', to: diger[1] || diger[0] || null }] });
          notlar.push('Zamanlı seçim için ilk sahnene bir seçim ekledim.');
        } else if (sc && Array.isArray(sc.options) && sc.options.length < 2) {
          sc.options.push({ text: 'İkinci seçenek', to: diger[0] || null });
          notlar.push('Seçimine ikinci bir seçenek ekledim.');
        }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Zamanlı seçim ve hızlı tepki',
      metin: 'Seçimine süre verecek, süre dolunca hangi yolun seçileceğini belirleyecek ve araya bir hızlı tepki ekleyeceksin. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Seçimine süre verdin, hızlı tepkiye bastın ve süre dolunca varsayılan yolun seçildiğini gördün. Hızlı tepkiyi Hikâyem\'in ilk sahnesine ekledin; istersen silebilirsin.',
      ipucu: 'Mini oyunlar da aynı yerden eklenir: yeni satırda / yaz, Mini oyun\'u seç. Kart eşleştirme, sıralama ve sayı tahmini var.'
    },
    ogrenilenler: ['Seçime süre verince çubuk dolar ve oyuncu acele eder', 'Süre dolunca varsayılan seçenek kendiliğinden seçilir', 'Hızlı tepki oyuncudan süre dolmadan tuşa basmasını ister'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Oyna\'yı kapat, hızlı tepkinin tuşunu ve süresini değiştir.',
      gorevler: [
        { metin: 'Oyna\'yı kapat', bitti: function () { return !pg('oyna'); } },
        { metin: 'Hızlı tepki tuşunu Enter yap', bitti: function () { var b = qte0(); return !!(b && b.tus === 'enter'); } },
        { metin: 'Hızlı tepki süresini 2 saniye yap', bitti: function () { var b = qte0(); return !!(b && Number(b.sure) === 2); } }
      ],
      ipuclari: ['Oyna\'nın sağ üstündeki Kapat düğmesine bas.', 'Hızlı tepki bloğunu seç; Tuş alanından Enter\'ı seç.', 'Aynı bloğun Süre alanına 2 yaz, Tab\'a bas.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Süre', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Süre koymak oyuncuyu aceleye getirir; karar vermezse oyun onun yerine seçer. Önce seçime süre vereceğiz.',
        hazirla: yazaGit },
      { id: 'secim-sec', telefonMetin: 'Sahnendeki seçim bloğuna dokun. Ayarları Denetçi\'de açılır.', bolum: 'Süreli seçim', kim: 'duman', poz: 'goster', hedef: 'secim-blok', tur: 'eylem',
        metin: 'Sahnendeki seçim bloğuna tıkla. Ayarları sağda Denetçi\'de açılır.',
        gorev: 'Seçim bloğunu seç',
        hazirla: yazaGit,
        bitti: function () { try { var b = ilkSecim(); return !!(b && U.sel && U.sel.k === 'block' && U.sel.id === b.id); } catch (e) { return false; } } },
      { id: 'zamanli-sure', telefonHedef: Tson2('y05-zamanli-mini','zamanli-sure','denetci'), bolum: 'Süreli seçim', kim: 'ayaz', poz: 'goster', hedef: 'zamanli-sure', tur: 'eylem',
        metin: 'Süre alanına 5 yaz. Oyuncunun seçmek için 5 saniyesi olur.',
        gorev: 'Süreyi 5 saniye yap',
        ipucu: { kim: 'duman', metin: 'Süre 0 olursa seçim süresiz bekler.' },
        gosterim: { eylem: 'yaz', metin: '5' },
        hazirla: function () { blokSec(ilkSecim()); },
        bitti: function () { var b = ilkSecim(); return !!(b && Number(b.sure) === 5); } },
      { id: 'zamanli-varsayilan', telefonHedef: Tson2('y05-zamanli-mini','zamanli-varsayilan','denetci'), bolum: 'Süreli seçim', kim: 'duman', poz: 'goster', hedef: 'zamanli-varsayilan', tur: 'eylem',
        metin: function () { return 'Süre dolunca seçilecek yolu belirle: ikinci seçeneği, ' + secenekAdi(1) + ', seç.'; },
        gorev: function () { return secenekAdi(1) + ' seçeneğini varsayılan yap'; },
        gosterim: { eylem: 'sec', metin: function () { return secenekAdi(1); } },
        hazirla: function () { blokSec(ilkSecim()); },
        bitti: function () { var b = ilkSecim(); return !!(b && Number(b.varsayilanSecenek) === 1); } },
      { id: 'qte-ekle', bolum: 'Hızlı tepki', kim: 'ayaz', poz: 'goster', hedef: menuHedef('Hızlı tepki'), tur: 'eylem',
        metin: 'Yeni satıra / yaz, Hızlı tepki\'yi seç. Oyuncu süre dolmadan bir tuşa basmak zorunda kalır.',
        gorev: 'Hızlı tepki bloğu ekle',
        ipucu: { kim: 'duman', metin: 'Hızlı tepki, Oyun türleri bölümündedir.' },
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazaGit,
        bitti: function () { return !!qte0(); } },
      { id: 'oyna', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Oyna\'ya bas. Hızlı tepki seçimden önce gelir.',
        gorev: 'Oyna\'ya bas',
        hazirla: yazaGit,
        bitti: function () { return pg('oyna'); } },
      { id: 'bas', telefonMetin: 'Ekrana dokunarak ilerle. Hızlı tepki çıkınca süre dolmadan Bas! düğmesine bas.', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 600,
        hedef: function () {
          try { if (document.querySelector('[data-tur="qte-dugme"]')) return 'qte-dugme'; } catch (e) { }
          return 'css:.game';
        },
        metin: 'Ekrana tıklayarak ilerle. Hızlı tepki çıkınca süre dolmadan Bas! düğmesine bas.',
        gorev: 'Bas! düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Boşluk tuşu da çalışır.' },
        bitti: function () {
          try { var o = oy(); return !!(taban.qteBasildi || (qte0() && o && o.st && o.st.choice)); } catch (e) { return false; }
        } },
      { id: 'sure-bekle', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: 'css:.game', tur: 'eylem', bekleme: 800,
        metin: 'Seçim çubuğu eriyor. Hiçbir şeye dokunma; süre bitince varsayılan yol seçilir.',
        gorev: 'Sürenin dolmasını bekle',
        bitti: function () {
          try {
            var o = oy();
            if (o && o.st && o.st.choice) { taban.goruldu = true; return false; }
            return !!taban.goruldu;
          } catch (e) { return false; }
        } }
    ]
  };
})());
