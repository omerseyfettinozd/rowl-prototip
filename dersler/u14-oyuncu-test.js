/* V4 Ustalık 14 (DERS-PLANI-V4.md U14, eski d21 + d10 oyun içi): oyunu oyuncu gibi dene. İlerle, hızlı kaydet,
   ilerle, hızlı yükle, geçmişe bak. Alıştırma: bir adım geri sar. Ek pencere: Oyna. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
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
      { id: 'ilerle', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 900,
        hazirla: function () { if (taban.h0 === undefined) taban.h0 = gecmis(); },
        metin: 'Ekrana iki kez tıkla, iki satır ilerle.',
        gorev: 'İki satır ilerle',
        bitti: function () { if (taban.h0 === undefined) taban.h0 = gecmis(); return gecmis() >= taban.h0 + 2; } },
      { id: 'kaydet', bolum: 'Kaydet', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:.game [data-a="oyHizliKaydet"]', yer: 'alt',
        metin: 'Hızlı kaydet\'e bas. Oyun bu anı saklar; kayıt yuvası seçmen gerekmez.',
        gorev: 'Hızlı kaydet',
        bitti: function () { return !!taban.kaydedildi; } },
      { id: 'ilerle2', bolum: 'Kaydet', kim: 'ayaz', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 900,
        metin: 'Biraz daha ilerle: ekrana tıkla ya da bir seçenek seç.',
        gorev: 'İlerle',
        bitti: function () { return !!(taban.kayitKonum && konum() && konum() !== taban.kayitKonum); } },
      { id: 'yukle', bolum: 'Kaydet', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1000,
        hedef: 'css:.game [data-a="oyHizliYukle"]', yer: 'alt',
        metin: 'Hızlı yükle\'ye bas. Oyun kaydettiğin satıra geri döner.',
        gorev: 'Hızlı yükle',
        bitti: function () { return !!taban.yuklendi; } },
      { id: 'gecmis', bolum: 'Geçmiş', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 1000,
        hedef: 'css:.game [data-a="oyOpenSub"][data-sub="log"]', yer: 'alt',
        metin: 'Geçmiş\'e bas. Oyuncu kaçırdığı satırı burada yeniden okur.',
        gorev: 'Geçmişi aç',
        bitti: function () { var o = oy(); return !!(o && o.screen === 'log'); } },
      { id: 'gor', bolum: 'Geçmiş', kim: 'duman', poz: 'goster', hedef: 'css:.game', tur: 'bilgi',
        metin: 'Okunan satırlar sırayla burada. Uzun sahnelerde oyuncunun en çok kullandığı ekranlardan biridir.' }
    ]
  };
})());
