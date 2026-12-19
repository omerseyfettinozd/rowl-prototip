/* V4 Ustalık 13 (DERS-PLANI-V4.md U13, eski d26): yapay zekâ yardımcısı. Satır seç, sahneyi özetlet,
   satıra 3 seçenek önert, Uygula ile seçim bloğu ekle, gör. Alıştırma: Geri al ile kaldır. Ek pencere: Yardımcı. */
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
  var YP = '[data-dk-panel="yardimci"]';
  var taban = {};

  var sahne = function () { try { return S.scenes[S.start] || null; } catch (e) { return null; } };
  var satir = function () {
    try {
      var s = sahne(); if (!s) return null;
      if (taban.bid) { var b0 = s.blocks.filter(function (b) { return b.id === taban.bid; })[0]; if (b0) return b0; }
      var l = s.blocks.filter(function (x) { return (x.t === 'narr' || x.t === 'line') && x.text; });
      var b = l[l.length - 1] || null;
      if (b) taban.bid = b.id;
      return b;
    } catch (e) { return null; }
  };
  var mesajSayisi = function () { return document.querySelectorAll(YP + ' .bh-msg').length; };
  var yeniSecim = function () {
    try { return sahne().blocks.filter(function (b) { return b.t === 'choice' && (taban.secimler || []).indexOf(b.id) < 0; })[0] || null; } catch (e) { return null; }
  };
  var yardimciPaneli = function () { try { if (U.view !== 'yaz') git('yaz'); if (!pg('yardimci')) DOCK.openPanel('yardimci'); } catch (e) { } };
  var sahneyeDon = function () { try { if (U.view !== 'yaz') git('yaz'); if (U.scene !== S.start) { U.scene = S.start; renderle(); } } catch (e) { } };

  return {
    id: 'u13-yardimci',
    seviye: 3,
    sira: 13,
    baslik: 'Yardımcı: özet ve seçenek önerisi',
    ozet: 'Yardımcıya sahneni özetlet, bir satıra seçenek önert ve öneriyi tek tıkla ekle.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'yardimci',
    yardim: { yardimci: 'oner' },
    kurulum: function () {
      taban = {};
      try { taban.secimler = sahne().blocks.filter(function (b) { return b.t === 'choice'; }).map(function (b) { return b.id; }); } catch (e) { taban.secimler = []; }
      satir();
      sahneyeDon();
      yardimciPaneli();
    },
    karsilama: {
      baslik: 'Yardımcı',
      metin: 'Yardımcıya sahneni özetletecek ve bir satıra seçenek önerteceksin. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Sahneni özetlettin, bir satıra seçenek önerttin ve öneriyi ekledin.',
      ipucu: 'Yardımcı yalnız önerir; neyi tutacağına sen karar verirsin. Yazım denetimi ve Akışta sorun bul da aynı pencerede.'
    },
    ogrenilenler: ['Yardımcı seçili satır ve sahne üzerinde çalışır', 'Uygula öneriyi projeye yazar', 'Beğenmediğin öneriyi Geri al kaldırır'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Öneriyi beğenmediysen geri alabilirsin.',
      gorevler: [
        { metin: 'Geri al ile eklenen seçim bloğunu kaldır', bitti: function () { return !!(taban.eklendi && !yeniSecim()); } }
      ],
      ipuclari: ['Üst çubuktaki Geri al düğmesine bas ya da Ctrl+Z kullan.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Yardımcı', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Takıldığında Yardımcı sana fikir verir. O önerir, sen seçersin; proje verin bu bilgisayardan çıkmaz.' },
      { id: 'ozet', bolum: 'Yardımcı', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1200,
        hazirla: function () { yardimciPaneli(); if (taban.m0 === undefined) taban.m0 = mesajSayisi(); },
        hedef: 'css:' + YP + ' [data-tur="yardimci-komut-ozet"]',
        metin: 'Yardımcı penceresini açtım. Bu sahneyi özetle\'ye bas ve yanıtı oku.',
        gorev: 'Sahneyi özetlet',
        bitti: function () { if (taban.m0 === undefined) taban.m0 = mesajSayisi(); return mesajSayisi() >= taban.m0 + 2; } },
      { id: 'sec', telefonMetin: 'Şimdi sahnenin son satırına dokun. Yardımcı seçili satırla çalışır.', telefonHedef: Tson2('u13-yardimci','sec','yaz'), bolum: 'Öneri', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: sahneyeDon,
        hedef: function () { var b = satir(); return 'css:.blk[data-b="' + (b ? b.id : '') + '"]'; },
        metin: 'Şimdi sahnenin son satırına tıkla. Yardımcı seçili satırla çalışır.',
        gorev: 'Satırı seç',
        bitti: function () { try { var b = satir(); return !!(b && U.sel && U.sel.k === 'block' && U.sel.id === b.id); } catch (e) { return false; } } },
      { id: 'oner', bolum: 'Öneri', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1200,
        hazirla: yardimciPaneli,
        hedef: 'css:' + YP + ' [data-tur="yardimci-komut-sec"]',
        metin: 'Bu satıra 3 seçenek öner\'e bas. Yardımcı satıra uyan üç seçenek yazar.',
        gorev: 'Seçenek önert',
        bitti: function () { var l = document.querySelectorAll(YP + ' [data-tur="yardimci-uygula"]'); return l.length > 0 || !!taban.eklendi; } },
      { id: 'uygula', bolum: 'Öneri', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 1000,
        hazirla: yardimciPaneli,
        hedef: function () { var l = document.querySelectorAll(YP + ' [data-tur="yardimci-uygula"]'); var e = l[l.length - 1]; return e ? 'css:' + YP + ' [data-tur="yardimci-uygula"][data-mi="' + e.dataset.mi + '"]' : 'css:' + YP + ' [data-tur="yardimci-uygula"]'; },
        metin: 'Uygula\'ya bas. Üç seçenek satırın altına yeni bir seçim olarak eklenir.',
        gorev: 'Öneriyi uygula',
        bitti: function () { if (yeniSecim()) taban.eklendi = true; return !!taban.eklendi; } },
      { id: 'gor', telefonHedef: Tson2('u13-yardimci','gor','yaz'), bolum: 'Öneri', kim: 'duman', poz: 'goster', tur: 'bilgi',
        hazirla: sahneyeDon,
        hedef: function () { var c = yeniSecim(); return c ? 'css:.blk[data-b="' + c.id + '"]' : null; },
        metin: 'Seçim satırın altında. Seçeneklerin henüz hedefi yok; Akış\'ta onları bir sahneye bağlarsın.' }
    ]
  };
})());
