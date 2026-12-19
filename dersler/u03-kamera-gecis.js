/* V4 Ustalık 3 (DERS-PLANI-V4.md U3, eski d16): ilk sahneye Kamera ve Geçiş bileşeni ekle, yakınlaştır,
   geçiş türünü seç, Oyna'da gör. Ekran efekti alıştırmada. Ek pencere: yalnız Oyna (sonda). */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var DP = '[data-dk-panel="denetci"]';

  var sahneId = function () { try { return (S.start && S.scenes[S.start]) ? S.start : Object.keys(S.scenes)[0]; } catch (e) { return null; } };
  var sahne = function () { var id = sahneId(); return id ? S.scenes[id] : null; };
  var comp = function (t) { var s = sahne(); return s && Array.isArray(s.comps) ? s.comps.filter(function (c) { return c && c.t === t; })[0] || null : null; };
  var sahneSec = function () {
    try {
      var id = sahneId(); if (!id) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== id || !(U.sel && U.sel.k === 'scene' && U.sel.id === id)) { U.scene = id; U.sel = { k: 'scene', id: id }; renderle(); }
    } catch (e) { }
  };
  var menuAcik = function () { return !!document.querySelector('#menu'); };
  var menuOgesi = function (ad) {
    return function () {
      if (menuAcik()) return 'css:#menu .comp-pop-list > :nth-child(' + (ad === 'Kamera' ? 1 : 2) + ')';
      return 'css:' + DP + ' [data-a="compAdd"][data-sc="scene"]';
    };
  };
  var sahneAdi = function () { var s = sahne(); return s && s.title ? s.title : 'ilk sahne'; };

  return {
    id: 'u03-kamera-gecis',
    seviye: 3,
    sira: 3,
    baslik: 'Kamera ve sahne geçişi',
    ozet: 'İlk sahnene kamera ekle, yakınlaştır, geçiş türünü seç ve oyunda gör.',
    sure: 5,
    proje: 'hikaye',
    yardim: { denetci: 'kamera-ekle' },
    kurulum: function () {
      git('yaz');
      sahneSec();
    },
    karsilama: {
      baslik: 'Kamera ve sahne geçişi',
      metin: 'İlk sahnene kamera ve geçiş ekleyip oyunda göreceksin. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Sahneye kamera ve geçiş ekledin, ayarladın ve oyunda gördün.',
      ipucu: 'Bir satıra özel kamera ya da sarsıntı istersen satırın Satır içi efekt menüsünü kullan.'
    },
    ogrenilenler: ['Bileşen: sahneye eklenen özellik', 'Kamera: yakınlaştır, kaydır, sarsıntı', 'Geçiş: sahne nasıl açılır'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Sahnenin kenarlarını karart.',
      gorevler: [
        { metin: 'Bir Efekt bileşeni ekle ve Vinyet\'i 40 yap', bitti: function () { var e = comp('efekt'); return !!(e && Number(e.vinyet || 0) > 0); } }
      ],
      ipuclari: ['Oyna açıksa önce Kapat\'a bas; Denetçi görünür.', 'Sahneyi seç; Denetçi\'nin altındaki Bileşen ekle menüsünde Efekt var.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Bileşen', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Kamera ve geçiş sahnenin bileşenleridir. Denetçi\'de eklenir, oyunda kendiliğinden çalışır.' },
      { id: 'kamera-ekle', bolum: 'Kamera', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: sahneSec,
        hedef: menuOgesi('Kamera'),
        metin: 'Denetçi\'nin altında Bileşen ekle\'ye bas ve Kamera\'yı seç.',
        gorev: 'Kamera ekle', gosterim: { eylem: 'sec', metin: 'Kamera' },
        bitti: function () { return !!comp('kamera'); } },
      { id: 'yakinlas', bolum: 'Kamera', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: sahneSec,
        hedef: 'css:' + DP + ' input[data-dlabel="Yakınlaştır"]',
        metin: 'Yakınlaştır alanına 130 yaz. Sahne oyunda bu kadar yakın görünür.',
        gorev: 'Yakınlaştırmayı 130 yap', gosterim: { eylem: 'yaz', metin: '130' },
        bitti: function () { var k = comp('kamera'); return !!(k && Number(k.zoom) >= 110); } },
      { id: 'gecis-ekle', bolum: 'Geçiş', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: sahneSec,
        hedef: menuOgesi('Geçiş'),
        metin: 'Şimdi Bileşen ekle\'den Geçiş\'i seç. Geçiş, sahnenin nasıl açılacağıdır.',
        gorev: 'Geçiş ekle', gosterim: { eylem: 'sec', metin: 'Geçiş' },
        bitti: function () { return !!comp('gecis'); } },
      { id: 'gecis-turu', bolum: 'Geçiş', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: sahneSec,
        hedef: 'css:' + DP + ' [data-tur="gecis-turu"] select',
        metin: 'Geçiş türü listesinden İris içeri\'yi seç. Sahne bir daire gibi açılır.',
        gorev: 'Geçiş türünü seç',
        bitti: function () { var g = comp('gecis'); return !!(g && g.kind && g.kind !== 'siyaha-solma'); } },
      { id: 'oyna', bolum: 'Oyunda gör', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { if (U.scene !== sahneId()) { U.scene = sahneId(); renderle(); } } catch (e) { } },
        metin: 'Oyna\'ya bas. Oyun bu sahneden başlar.',
        gorev: 'Oyna\'ya bas',
        bitti: function () { return pg('oyna'); } },
      { id: 'gor', bolum: 'Oyunda gör', kim: 'ayaz', poz: 'goster', hedef: 'css:.game', tur: 'bilgi', bekleme: 1500,
        metin: 'Sahne daire gibi açıldı ve kamera yakın duruyor. İstersen Baştan oyna ile tekrar izle.' }
    ]
  };
})());
