/* V4 Ustalık 14 (DERS-PLANI-V4.md U14, eski d21 + d10 oyun içi): oyunu oyuncu gibi dene. İlerle, hızlı kaydet,
   ilerle, hızlı yükle, geçmişe bak. Alıştırma: bir adım geri sar. Ek pencere: Oyna. */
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

  var oy = function () { try { return window.OY || (typeof OY !== 'undefined' ? OY : null); } catch (e) { return null; } };
  var gecmis = function () { var o = oy(); return o && Array.isArray(o.hist) ? o.hist.length : 0; };
  var konum = function () { var o = oy(); try { return o && o.st ? JSON.stringify([o.st.sc, o.st.i, o.st.last]) : ''; } catch (e) { return ''; } };
  /* Oyun çubuğundaki düğmelere basıldığını yakala (yalnız bu ders açıkken). */
  var dinle = function () {
    if (window.__u14Dinle) return;
    window.__u14Dinle = function (e) {
      try {
        var b = e.target && e.target.closest && e.target.closest('[data-a]'); if (!b) return;
        var a = b.dataset.a;
        if (a === 'oyHizliKaydet') { taban.kaydedildi = true; setTimeout(function () { taban.kayitKonum = konum(); }, 50); }
        if (a === 'oyHizliYukle') setTimeout(function () { taban.yuklendi = true; }, 300);
        if (a === 'oyBack') taban.geriSarildi = true;
      } catch (x) { }
    };
    document.addEventListener('click', window.__u14Dinle, true);
  };

  return {
    id: 'u14-oyuncu-test',
    seviye: 3,
    sira: 14,
    baslik: 'Oyuncu gözüyle dene',
    ozet: 'Oyunu oyuncu gibi oyna: hızlı kaydet, hızlı yükle ve geçmişe bak.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'oyna',
    yardim: { oyna: 'hizli-kaydet', 'onizleme-oyun': 'hizli-kaydet' },
    kurulum: function () {
      taban = {};
      dinle();
      try { if (U.view !== 'yaz') git('yaz'); if (U.scene !== S.start) { U.scene = S.start; renderle(); } } catch (e) { }
    },
    karsilama: {
      baslik: 'Oyuncu gözüyle',
      metin: 'Oyununu bir oyuncu gibi oynayıp kaydedecek, geri yükleyecek ve geçmişe bakacaksın. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Oyunu oyuncu gibi denedin: hızlı kaydettin, geri yükledin ve geçmişe baktın.',
      ipucu: 'Yayımlamadan önce oyunu baştan sona bir oyuncu gibi oyna; takıldığın yer oyuncunun da takılacağı yerdir.'
    },
    ogrenilenler: ['Hızlı kaydet o anı tek tıkla saklar', 'Hızlı yükle o ana geri döner', 'Geçmiş okunan satırları gösterir'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Geçmişi kapat, bir satır ilerle ve bir adım geri sar.',
      gorevler: [
        { metin: 'Bir adım geri düğmesine bas', bitti: function () { return !!taban.geriSarildi; } }
      ],
      ipuclari: ['Geri düğmesi oyun çubuğunun solundaki geri sarma okudur; klavyede sol ok.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Oyna', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Yazdığını en iyi oyuncu gözüyle sınarsın. Oyuncunun kullandığı düğmeler sende de çalışır.' },
      { id: 'oyna', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { if (U.view !== 'yaz') git('yaz'); } catch (e) { } },
        metin: 'Oyna\'ya bas. Oyun baştan başlar.',
        gorev: 'Oyna\'ya bas',
        bitti: function () { return pg('oyna'); } },
      { id: 'ilerle', telefonMetin: 'Ekrana iki kez dokun, iki satır ilerle.', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 900,
        hazirla: function () { if (taban.h0 === undefined) taban.h0 = gecmis(); },
        metin: 'Ekrana iki kez tıkla, iki satır ilerle.',
        gorev: 'İki satır ilerle',
        bitti: function () { if (taban.h0 === undefined) taban.h0 = gecmis(); return gecmis() >= taban.h0 + 2; } },
      { id: 'kaydet', telefonMetin: 'Oyunun köşesindeki … düğmesine, sonra Hızlı kaydet\'e bas. Oyun bu anı saklar; kayıt yuvası seçmen gerekmez.', telefonHedef: Tgm('.game [data-a="oyHizliKaydet"]'), bolum: 'Kaydet', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:.game [data-a="oyHizliKaydet"]', yer: 'alt',
        metin: 'Hızlı kaydet\'e bas. Oyun bu anı saklar; kayıt yuvası seçmen gerekmez.',
        gorev: 'Hızlı kaydet',
        bitti: function () { return !!taban.kaydedildi; } },
      { id: 'ilerle2', telefonMetin: 'Biraz daha ilerle: ekrana dokun ya da bir seçenek seç.', bolum: 'Kaydet', kim: 'ayaz', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 900,
        metin: 'Biraz daha ilerle: ekrana tıkla ya da bir seçenek seç.',
        gorev: 'İlerle',
        bitti: function () { return !!(taban.kayitKonum && konum() && konum() !== taban.kayitKonum); } },
      { id: 'yukle', telefonMetin: 'Oyunun köşesindeki … düğmesine, sonra Hızlı yükle\'ye bas. Oyun kaydettiğin satıra geri döner.', telefonHedef: Tgm('.game [data-a="oyHizliYukle"]'), bolum: 'Kaydet', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1000,
        hedef: 'css:.game [data-a="oyHizliYukle"]', yer: 'alt',
        metin: 'Hızlı yükle\'ye bas. Oyun kaydettiğin satıra geri döner.',
        gorev: 'Hızlı yükle',
        bitti: function () { return !!taban.yuklendi; } },
      { id: 'gecmis', telefonMetin: 'Oyunun köşesindeki … düğmesine, sonra Geçmiş\'e bas. Oyuncu kaçırdığı satırı burada yeniden okur.', telefonHedef: Tgm('.game [data-a="oyOpenSub"][data-sub="log"]'), bolum: 'Geçmiş', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 1000,
        hedef: 'css:.game [data-a="oyOpenSub"][data-sub="log"]', yer: 'alt',
        metin: 'Geçmiş\'e bas. Oyuncu kaçırdığı satırı burada yeniden okur.',
        gorev: 'Geçmişi aç',
        bitti: function () { var o = oy(); return !!(o && o.screen === 'log'); } },
      { id: 'gor', bolum: 'Geçmiş', kim: 'duman', poz: 'goster', hedef: 'css:.game', tur: 'bilgi',
        metin: 'Okunan satırlar sırayla burada. Uzun sahnelerde oyuncunun en çok kullandığı ekranlardan biridir.' }
    ]
  };
})());
