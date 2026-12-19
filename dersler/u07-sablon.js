/* V4 Ustalık 7 (DERS-PLANI-V4.md U7, eski d22): Akışta şablonla hızlı sahne. Seçimli bir sahneyi şablon olarak kaydet,
   şablondan yeni sahne ekle ve Yaz'da içini gör. Yeni sahneyi bir seçeneğe bağlamak alıştırmada.
   Ek pencere: Düğüm kitaplığı (sonda kapanır). */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var KP = '[data-dk-panel="dugum"]';
  var taban = {};

  var sablonlar = function () { try { return (S.project && Array.isArray(S.project.nodeTemplates)) ? S.project.nodeTemplates : []; } catch (e) { return []; } };
  var kaynak = function () {
    try {
      if (taban.kaynak && S.scenes[taban.kaynak]) return taban.kaynak;
      var ids = Object.keys(S.scenes);
      var secimli = ids.filter(function (id) { return (S.scenes[id].blocks || []).some(function (b) { return b.t === 'choice'; }); });
      var k = secimli.filter(function (id) { return id !== S.start; })[0] || secimli[0] || ids.filter(function (id) { return id !== S.start; })[0] || ids[0];
      taban.kaynak = k; return k;
    } catch (e) { return null; }
  };
  var kaynakAdi = function () { var k = kaynak(); return k && S.scenes[k] ? S.scenes[k].title : 'bir sahne'; };
  var yeniSablon = function () { var l = sablonlar(); return l.filter(function (t) { return (taban.sablonlar || []).indexOf(t.id) < 0; })[0] || null; };
  var yeniSahne = function () { try { return Object.keys(S.scenes).filter(function (id) { return (taban.sahneler || []).indexOf(id) < 0; })[0] || null; } catch (e) { return null; } };
  var akis = function () { try { if (U.view !== 'akis') git('akis'); } catch (e) { } };
  var kitaplik = function () { akis(); try { if (!pg('dugum')) DOCK.openPanel('dugum'); } catch (e) { } };

  return {
    id: 'u07-sablon',
    seviye: 3,
    sira: 7,
    baslik: 'Şablonla hızlı sahne',
    ozet: 'Bir sahneyi şablon olarak kaydet ve şablondan tek tıkla yeni sahne ekle.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'dugum',
    yardim: { dugum: 'kaydet' },
    kurulum: function () {
      taban = {
        sablonlar: sablonlar().map(function (t) { return t.id; }),
        sahneler: Object.keys(S.scenes)
      };
      var k = kaynak();
      git('akis');
      try {
        /* Seçim adımı gerçek olsun: kaynak dışında bir sahne seçili başlasın */
        var diger = Object.keys(S.scenes).filter(function (id) { return id !== k; })[0];
        if (diger && U.scene === k) { U.scene = diger; U.sel = { k: 'scene', id: diger }; renderle(); }
      } catch (e) { }
    },
    karsilama: {
      baslik: 'Şablonla hızlı sahne',
      metin: 'Seçimli bir sahneyi şablon yapıp ondan tek tıkla yeni bir sahne ekleyeceksin. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Bir sahneyi şablon olarak kaydettin ve şablondan yeni bir sahne ekledin.',
      ipucu: 'Yaz\'da bir bloğu seçip Bu bloğu kaydet dersen tek bir bloğu da şablon yapabilirsin.'
    },
    ogrenilenler: ['Şablon: kaydedilmiş sahne düzeni', 'Şablondan eklenen sahne bağımsız bir kopyadır', 'Yeni sahneyi bir seçeneğe bağlamayı unutma'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Yeni sahneye oyuncu ulaşabilsin.',
      gorevler: [
        { metin: 'Bir seçeneğin hedefini yeni sahne yap', bitti: function () {
          var y = yeniSahne(); if (!y) return false;
          try { return Object.keys(S.scenes).some(function (id) { return id !== y && (S.scenes[id].blocks || []).some(function (b) { return b.t === 'choice' && (b.options || []).some(function (o) { return o.to === y; }); }); }); } catch (e) { return false; }
        } }
      ],
      ipuclari: ['Akışta bir seçeneğin noktasını yeni sahnenin üstüne sürükle; ya da Yaz\'da seçimi seçip seçeneğin hedef listesinden yeni sahneyi seç.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Şablon', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Benzer sahneleri her seferinde baştan kurmak yorar. Bir sahneyi şablon yapıp tek tıkla yenisini eklersin.' },
      { id: 'sahne-sec', bolum: 'Şablon', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: akis,
        hedef: function () { return 'css:.node[data-n="' + kaynak() + '"]'; },
        metin: function () { return 'Haritada “' + kaynakAdi() + '” sahnesine tıkla.'; },
        gorev: 'Sahneyi seç',
        bitti: function () { return U.scene === kaynak(); } },
      { id: 'ad', bolum: 'Şablon', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: kitaplik,
        hedef: 'css:' + KP + ' #p2-tpl-name',
        metin: 'Düğüm kitaplığını açtım. Şablon adı alanına Seçim sahnesi yaz.',
        gorev: 'Şablona ad ver', gosterim: { eylem: 'yaz', metin: 'Seçim sahnesi' },
        bitti: function () { if (yeniSablon()) return true; var i = document.querySelector(KP + ' #p2-tpl-name'); return !!(i && i.value.trim()); } },
      { id: 'kaydet', bolum: 'Şablon', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: kitaplik,
        hedef: 'css:' + KP + ' [data-tur="sablon-sahne-kaydet"]',
        metin: 'Bu sahneyi kaydet\'e bas. Şablon, Şablonlarım listesine girer.',
        gorev: 'Şablonu kaydet',
        bitti: function () { return !!yeniSablon(); } },
      { id: 'ekle', bolum: 'Yeni sahne', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: kitaplik,
        hedef: function () { var t = yeniSablon(); return 'css:' + KP + ' .p2-tpl-row [data-a="p2TplAdd"][data-id="' + (t ? t.id : '') + '"]'; },
        metin: function () { var t = yeniSablon(); return 'Listede “' + (t ? t.ad : 'şablon') + '” satırına tıkla. Haritaya yeni bir sahne olarak eklenir.'; },
        gorev: 'Şablondan sahne ekle',
        bitti: function () { return !!yeniSahne(); } },
      { id: 'yaz-ac', bolum: 'Yeni sahne', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: function () { try { var y = yeniSahne(); if (y && U.scene !== y) { U.scene = y; U.sel = { k: 'scene', id: y }; renderle(); } } catch (e) { } },
        hedef: 'css:[data-dk-panel="denetci"] [data-a="openYaz"]',
        metin: 'Yeni sahne seçili. Denetçi\'de Yaz kipinde aç\'a bas.',
        gorev: 'Yeni sahneyi Yaz\'da aç',
        bitti: function () { var y = yeniSahne(); return !!(y && (U.view === 'yaz' || pg('yaz')) && U.scene === y); } },
      { id: 'gor', bolum: 'Yeni sahne', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-dk-panel="yaz"]', tur: 'bilgi',
        metin: 'Şablondaki satırlar ve seçim hazır geldi. Şimdi yalnız değişecek yerleri yazman yeter.' }
    ]
  };
})());
