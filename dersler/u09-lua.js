/* V4 Ustalık 9 (DERS-PLANI-V4.md U9, eski d11): Lua ile ilk satır, çalıştır, bilerek hata yap, hatayı oku, düzelt.
   var_set alıştırmada. Ek pencere: yalnız Betik. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var BP = '[data-dk-panel="betik"]';
  var taban = {};

  var yeniBetik = function () {
    try { return (S.scripts || []).filter(function (s) { return (taban.betikler || []).indexOf(s.id) < 0; })[0] || null; } catch (e) { return null; }
  };
  var kod = function () { var s = yeniBetik(); return s ? String(s.code || '') : ''; };
  var cikti = function () { var c = document.querySelector(BP + ' [data-tur="betik-cikti"]'); return c ? c.textContent : ''; };
  var mesaj = function () { var m = /rowl\.notify\(\s*"([^"]*)"/.exec(kod()); return m ? m[1] : ''; };
  var acik = function () { return /rowl\.notify\(\s*"[^"]*"\s*\)/.test(kod()); };
  var kirik = function () { return /rowl\.notify\(\s*"[^"]*"\s*$/m.test(kod()); };
  var ilkSayi = function () { try { var v = (S.vars || []).filter(function (x) { return (x.tur || 'num') === 'num'; })[0]; return v ? v.name : 'güven'; } catch (e) { return 'güven'; } };
  var betikPaneli = function () { try { if (U.view !== 'yaz') git('yaz'); if (!pg('betik')) DOCK.openPanel('betik'); } catch (e) { } };

  return {
    id: 'u09-lua',
    seviye: 3,
    sira: 9,
    baslik: 'Lua betik: ilk satırın ve ilk hatan',
    ozet: 'Lua ile bir satır yaz, çalıştır, bilerek hata yapıp hata kutusunu oku ve düzelt.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'betik',
    yardim: { betik: 'yaz' },
    kurulum: function () {
      taban = { betikler: (S.scripts || []).map(function (s) { return s.id; }) };
      git('yaz');
      betikPaneli();
    },
    karsilama: {
      baslik: 'Lua betik',
      metin: 'Lua ile ilk satırını yazacak, bilerek bir hata yapıp nasıl okunduğunu göreceksin. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Lua ile bir satır yazdın, çalıştırdın, hatayı okuyup düzelttin.',
      ipucu: 'Kullanılabilen komutlar Betik penceresindeki Şemalar sekmesinde anlatılır.'
    },
    ogrenilenler: ['rowl.notify oyuncuya kısa bir mesaj gösterir', 'Çalıştır betiği hemen dener', 'Hata kutusu sorunu ve satırını söyler'],
    alistirma: {
      baslik: 'Kendin dene',
      get metin() { return 'Betikle bir değişkeni değiştir: rowl.var_set("' + ilkSayi() + '", 1)'; },
      gorevler: [
        { metin: 'rowl.var_set satırı ekle ve çalıştır', bitti: function () { return /rowl\.var_set\(/.test(kod()) && cikti().indexOf('Değişen değişkenler') >= 0; } }
      ],
      ipuclari: ['Yeni bir satıra yaz ve Çalıştır\'a bas; çıktıda değişen değer görünür.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Lua', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Bloklar yetmediğinde Lua yazarsın. Lua küçük ve okunaklı bir dildir; her satır bir komuttur.' },
      { id: 'yeni', bolum: 'Lua', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: 'css:' + BP + ' [data-a="p2ScriptNew"]',
        metin: 'Betik penceresini açtım. Yeni betik düğmesine bas.',
        gorev: 'Yeni betik aç',
        bitti: function () { return !!yeniBetik(); } },
      { id: 'yaz', bolum: 'Lua', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: 'css:' + BP + ' #p2-lua-ta',
        metin: 'Kodun en üstüne yeni bir satır aç ve rowl.notify("Fener yanıyor") yaz.',
        gorev: 'İlk satırı yaz',
        ipucu: 'Tırnakları ve iki parantezi de yaz. Büyük küçük harf önemlidir.',
        bitti: function () { return acik(); } },
      { id: 'calistir', bolum: 'Lua', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1000,
        hazirla: betikPaneli,
        hedef: 'css:' + BP + ' [data-tur="betik-calistir"]',
        metin: 'Çalıştır\'a bas. Mesaj ekranda ve alttaki çıktıda görünür.',
        gorev: 'Betiği çalıştır',
        bitti: function () { var m = mesaj(); return !!(m && cikti().indexOf(m) >= 0); } },
      { id: 'hata', bolum: 'Hata', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: betikPaneli,
        hedef: 'css:' + BP + ' #p2-lua-ta',
        metin: 'Şimdi bilerek hata yapalım: o satırın sonundaki ) işaretini sil.',
        gorev: 'Parantezi sil',
        bitti: function () { if (kirik()) taban.kirildi = true; return !!taban.kirildi; } },
      { id: 'hata-oku', bolum: 'Hata', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1000,
        hazirla: betikPaneli,
        hedef: 'css:' + BP + ' [data-tur="betik-calistir"]',
        metin: 'Çalıştır\'a bas. Hata kutusu sorunu ve satırını söyler; asıl hata bazen bir üst satırdadır.',
        gorev: 'Hatayı gör',
        bitti: function () { return /Satır \d+/.test(cikti()); } },
      { id: 'duzelt', bolum: 'Hata', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 1000,
        hazirla: betikPaneli,
        hedef: function () { return acik() ? 'css:' + BP + ' [data-tur="betik-calistir"]' : 'css:' + BP + ' #p2-lua-ta'; },
        metin: 'Parantezi geri koy ve yeniden Çalıştır\'a bas. Hata kaybolur.',
        gorev: 'Hatayı düzelt',
        bitti: function () { var m = mesaj(); return !!(acik() && m && cikti().indexOf(m) >= 0 && !/Satır \d+/.test(cikti())); } }
    ]
  };
})());
