/* V4 Ustalık 8 (DERS-PLANI-V4.md U8, eski d23): kod yazmadan blok betik. Yeni betik, Blok biçimi,
   Eğer bloğu, Değilse içine Bildirim, metni yaz, Çalıştır ve sonucu gör. Satır olayına bağlamak alıştırmada.
   Ek pencere: yalnız Betik. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var BP = '[data-dk-panel="betik"]';
  var taban = {};

  var yeniBetik = function () {
    try { return (S.scripts || []).filter(function (s) { return (taban.betikler || []).indexOf(s.id) < 0; })[0] || null; } catch (e) { return null; }
  };
  var scid = function () { var s = yeniBetik(); return s ? s.id : ''; };
  var eger = function () { var s = yeniBetik(); return s && Array.isArray(s.bloks) ? s.bloks.filter(function (b) { return b.t === 'eger'; })[0] || null : null; };
  var bildir = function () { var e = eger(); return e && Array.isArray(e.dis) ? e.dis.filter(function (b) { return b.t === 'bildir'; })[0] || null : null; };
  var degAdi = function () {
    try {
      var e = eger(), v = e && (S.vars || []).filter(function (x) { return x.id === e.kosulVar; })[0];
      if (!v) v = (S.vars || []).filter(function (x) { return (x.tur || 'num') === 'num'; })[0];
      return v ? v.name : 'değişken';
    } catch (er) { return 'değişken'; }
  };
  var betikPaneli = function () { try { if (U.view !== 'yaz') git('yaz'); if (!pg('betik')) DOCK.openPanel('betik'); } catch (e) { } };

  return {
    id: 'u08-blok-betik',
    seviye: 3,
    sira: 8,
    baslik: 'Blok betik: kod yazmadan',
    ozet: 'Blokları dizerek bir kural yaz: değişken yetmezse oyuncuya bildirim göster.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'betik',
    yardim: { betik: 'yeni' },
    kurulum: function () {
      taban = { betikler: (S.scripts || []).map(function (s) { return s.id; }) };
      try {
        if (!Array.isArray(S.vars) || !S.vars.some(function (v) { return (v.tur || 'num') === 'num'; })) {
          mut('Ders hazırlığı', function () {
            if (!Array.isArray(S.vars)) S.vars = [];
            S.vars.unshift({ id: 'guven', name: 'güven', tur: 'num', kapsam: 'oyun', v: 0 });
          });
        }
      } catch (e) { }
      git('yaz');
      betikPaneli();
    },
    karsilama: {
      baslik: 'Blok betik',
      metin: 'Kod yazmadan, blokları dizerek küçük bir kural kuracaksın. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Blokları dizerek bir kural kurdun ve çalıştırıp sonucunu gördün.',
      ipucu: 'Paletin altındaki Lua\'ya çevir bölümü blokların kod karşılığını gösterir; Lua öğrenmenin kolay yolu.'
    },
    ogrenilenler: ['Betik: oyunda kendi kendine çalışan kural', 'Eğer bloğu iki yol açar: Doğruysa ve Değilse', 'Buraya ekle, bloğun nereye gireceğini seçer'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Koşul doğru olunca da bir şey olsun.',
      gorevler: [
        { metin: 'Doğruysa içine de bir Bildirim ekle', bitti: function () { var e = eger(); return !!(e && Array.isArray(e.ic) && e.ic.some(function (b) { return b.t === 'bildir'; })); } }
      ],
      ipuclari: ['Önce Doğruysa altındaki Buraya ekle\'ye bas, sonra paletten Bildirim\'e.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Betik', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Betik, oyunda kendi kendine çalışan bir kuraldır. Blok biçiminde kod yazmadan, blokları dizerek kurarsın.' },
      { id: 'yeni', bolum: 'Betik', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: 'css:' + BP + ' [data-a="p2ScriptNew"]',
        metin: 'Betik penceresini açtım. Yeni betik düğmesine bas.',
        gorev: 'Yeni betik aç',
        bitti: function () { return !!yeniBetik(); } },
      { id: 'blok', bolum: 'Betik', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: function () { return 'css:' + BP + ' [data-a="betikMod"][data-m="blok"][data-scid="' + scid() + '"]'; },
        metin: 'Üstte Lua yerine Blok\'a bas. Kod alanı blok paletine dönüşür.',
        gorev: 'Blok biçimine geç',
        bitti: function () { var s = yeniBetik(); return !!(s && s.mode === 'blok'); } },
      { id: 'eger', bolum: 'Bloklar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: function () { return 'css:' + BP + ' [data-a="betikBlokEkle"][data-t="eger"][data-scid="' + scid() + '"]'; },
        metin: function () { return 'Paletten Eğer\'e bas. Hazır koşul: “' + degAdi() + '” 1 ya da daha büyükse.'; },
        gorev: 'Eğer bloğu ekle',
        bitti: function () { return !!eger(); } },
      { id: 'hedef', bolum: 'Bloklar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: function () { var e = eger(); return 'css:' + BP + ' [data-a="betikBlokHedef"][data-yol="' + (e ? e.id : '') + ':dis"]'; },
        metin: 'Değilse altındaki Buraya ekle\'ye bas. Sıradaki blok oraya girer.',
        gorev: 'Değilse\'yi hedefle',
        bitti: function () { if (bildir()) return true; var b = document.querySelector(BP + ' [data-a="betikBlokHedef"].on, ' + BP + ' [data-a="betikBlokHedef"][aria-pressed="true"]'); var e = eger(); return !!(b && e && b.dataset.yol === e.id + ':dis'); } },
      { id: 'bildir', bolum: 'Bloklar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: function () { return 'css:' + BP + ' [data-a="betikBlokEkle"][data-t="bildir"][data-scid="' + scid() + '"]'; },
        metin: 'Şimdi paletten Bildirim\'e bas. Bildirim, Değilse\'nin içine girer.',
        gorev: 'Bildirim ekle',
        ipucu: 'Bildirim en alta düştüyse sil, Değilse\'nin Buraya ekle düğmesine bas ve yeniden ekle.',
        bitti: function () { return !!bildir(); } },
      { id: 'metin', bolum: 'Bloklar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: function () { var b = bildir(); return 'css:' + BP + ' input[data-bid="' + (b ? b.id : '') + '"][data-alan="metin"]'; },
        metin: 'Bildirim metnine Önce güvenini kazan. yaz ve alandan çık.',
        gorev: 'Bildirim metnini yaz', gosterim: { eylem: 'yaz', metin: 'Önce güvenini kazan.' },
        bitti: function () { var b = bildir(); return !!(b && b.metin && b.metin !== 'Merhaba'); } },
      { id: 'calistir', bolum: 'Çalıştır', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1200,
        hazirla: betikPaneli,
        hedef: 'css:' + BP + ' [data-tur="betik-calistir"]',
        metin: function () { return 'Çalıştır\'a bas. “' + degAdi() + '” henüz 1 değil; bu yüzden bildirim görünür.'; },
        gorev: 'Betiği çalıştır',
        bitti: function () { var b = bildir(), c = document.querySelector(BP + ' [data-tur="betik-cikti"]'); return !!(b && c && c.textContent.indexOf(b.metin) >= 0); } }
    ]
  };
})());
