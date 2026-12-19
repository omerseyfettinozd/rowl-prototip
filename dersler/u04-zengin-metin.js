/* V4 Ustalık 4 (DERS-PLANI-V4.md U4, eski d17): ilk sahnedeki bir satırda bir sözcüğü seç, Kalın + Renk + Dalga ver,
   önizlemede ve oyunda gör. Bekle etiketi alıştırmada. Ek pencere: yalnız Oyna (sonda). */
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
  var taban = {};

  var sahneId = function () { try { return (S.start && S.scenes[S.start]) ? S.start : Object.keys(S.scenes)[0]; } catch (e) { return null; } };
  var duzMetin = function (t) { return String(t || '').replace(/<[^>]*>/g, ''); };
  var enUzun = function (t) {
    var w = duzMetin(t).split(/[\s.,!?;:…“”"'()]+/).filter(Boolean);
    return w.sort(function (a, b) { return b.length - a.length; })[0] || '';
  };
  var satir = function () {
    try {
      var s = S.scenes[sahneId()]; if (!s) return null;
      if (taban.bid) { var b0 = s.blocks.filter(function (b) { return b.id === taban.bid; })[0]; if (b0) return b0; }
      var aday = s.blocks.filter(function (b) { return (b.t === 'narr' || b.t === 'line') && typeof b.text === 'string'; });
      var b = aday.filter(function (x) { return x.text.indexOf('<') < 0 && enUzun(x.text).length >= 4; })[0] || aday[0] || null;
      if (b) { taban.bid = b.id; taban.sozcuk = enUzun(b.text); }
      return b;
    } catch (e) { return null; }
  };
  var metin = function () { var b = satir(); return b ? String(b.text || '') : ''; };
  var sozcuk = function () { satir(); return taban.sozcuk || 'bir sözcük'; };
  var txSec = function () { var b = satir(); return b ? '.tx[data-keep="t' + b.id + '"]' : '.tx'; };
  var satiriSec = function () {
    try {
      var b = satir(); if (!b) return;
      if (U.view !== 'yaz') git('yaz');
      var id = sahneId();
      if (U.scene !== id || !(U.sel && U.sel.id === b.id)) { U.scene = id; U.sel = { k: 'block', id: b.id }; renderle(); }
    } catch (e) { }
  };
  var secili = function () {
    try {
      var s = window.getSelection(); if (!s || s.isCollapsed || !String(s).trim()) return false;
      var tx = document.querySelector(txSec());
      return !!(tx && tx.contains(s.anchorNode));
    } catch (e) { return false; }
  };

  return {
    id: 'u04-zengin-metin',
    seviye: 3,
    sira: 4,
    baslik: 'Zengin metin: sözcüğü öne çıkar',
    ozet: 'Bir sözcüğü kalın, renkli ve dalgalı yap; önizlemede ve oyunda gör.',
    sure: 5,
    proje: 'hikaye',
    yardim: { denetci: 'kalin' },
    kurulum: function () {
      taban = {};
      satir();
      git('yaz');
      satiriSec();
    },
    karsilama: {
      baslik: 'Zengin metin',
      metin: 'Bir satırdaki tek bir sözcüğü kalın, renkli ve dalgalı yapacaksın. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Bir sözcüğü seçip Kalın, Renk ve Dalga verdin; sonucu oyunda gördün.',
      ipucu: 'Etiketler satırın içine yazılır. Bir etiketi silmek için satırda onu silmen yeter.'
    },
    ogrenilenler: ['Önce sözcüğü seç, sonra biçim düğmesine bas', 'Biçimler üst üste eklenir', 'Önizleme sonucu hemen gösterir'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Okurken küçük bir duraksama koy.',
      gorevler: [
        { metin: 'Bir sözcüğün önüne Bekle ekle', bitti: function () { try { return S.scenes[sahneId()].blocks.some(function (b) { return /<pause=/.test(String(b.text || '')); }); } catch (e) { return false; } } }
      ],
      ipuclari: ['Oyna açıksa önce Kapat\'a bas; satır görünür.', 'Sözcüğe çift tıkla, sonra sağdaki Biçim bölümünde Bekle\'ye bas.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Biçim', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Tek bir sözcüğü öne çıkarmak duyguyu güçlendirir. Biçim, satırın içine küçük etiketlerle yazılır.' },
      { id: 'sec', telefonMetin: function () { return '“' + sozcuk() + '” sözcüğüne çift dokun; sözcük seçilsin.'; }, bolum: 'Biçim', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: satiriSec,
        hedef: function () { return 'css:' + txSec(); },
        metin: function () { return '“' + sozcuk() + '” sözcüğüne çift tıkla; sözcük seçilsin.'; },
        gorev: 'Sözcüğü seç',
        bitti: function () { if (taban.secildi || /<b>/.test(metin())) return true; if (secili()) taban.secildi = true; return !!taban.secildi; } },
      { id: 'kalin', telefonMetin: 'Biçim bölümünde Kalın\'a bas. Seçili sözcük kalın olur.', bolum: 'Biçim', kim: 'ayaz', poz: 'goster', hedef: 'zg-kalin', tur: 'eylem',
        metin: 'Sağda Biçim bölümünde Kalın\'a bas. Seçili sözcük kalın olur.',
        gorev: 'Kalın yap',
        ipucu: 'Sözcük seçili değilse önce ona yeniden çift tıkla.',
        bitti: function () { return /<b>/.test(metin()); } },
      { id: 'renk', bolum: 'Biçim', kim: 'duman', poz: 'goster', hedef: 'zg-renk-dugme', tur: 'eylem',
        metin: 'Sözcük hâlâ seçili. Renk\'e bas; hazır sarı renk uygulanır.',
        gorev: 'Renk ver',
        bitti: function () { return /<color=/.test(metin()); } },
      { id: 'dalga', bolum: 'Biçim', kim: 'ayaz', poz: 'goster', hedef: 'zg-dalga', tur: 'eylem',
        metin: 'Son olarak Dalga\'ya bas. Sözcük oyunda yukarı aşağı dalgalanır.',
        gorev: 'Dalga ver',
        bitti: function () { return /<wave/.test(metin()); } },
      { id: 'onizleme', bolum: 'Biçim', kim: 'duman', poz: 'goster', hedef: 'zg-onizleme', tur: 'bilgi',
        metin: 'Önizleme kutusunda sonucu gör. Satırın kendisinde etiketler soluk görünür; oyuncu onları görmez.' },
      { id: 'oyna', bolum: 'Oyunda gör', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { if (U.scene !== sahneId()) { U.scene = sahneId(); renderle(); } } catch (e) { } },
        metin: 'Oyna\'ya bas. Oyun bu sahneden başlar.',
        gorev: 'Oyna\'ya bas',
        bitti: function () { return pg('oyna'); } },
      { id: 'gor', bolum: 'Oyunda gör', kim: 'duman', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 1500,
        metin: function () { if (document.querySelector('.game .zg-wave')) return 'Sözcük oyunda dalgalanıyor. İstersen ekrana tıklayıp ilerle, hazırsan İleri\'ye bas.'; var t = duzMetin(metin()).slice(0, 30); return 'Ekrana tıklayarak ilerle' + (t ? ' ve “' + t + '” satırına gel' : '') + '. Sözcük dalgalanır.'; },
        gorev: 'Sözcüğü oyunda gör',
        bitti: function () { if (!taban.goruldu && document.querySelector('.game .zg-wave')) taban.goruldu = true; return !!taban.goruldu; } }
    ]
  };
})());
