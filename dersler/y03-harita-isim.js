/* V4 Tür 3 (DERS-PLANI-V4.md Y3, eski d28): oyuncudan isim al (metin girişi) ve haritadan yer seçtir. Hikâyem'e kendi küçük
   sahnelerini ("Kayıt defteri", "Liman") ve gerekirse bir "Oyuncunun adı" değişkeni ekler.
   Ek pencere: Haritalar (Oyna adımında kapanır), sonra Oyna. */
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
  var kapat = function (id) { try { if (pg(id)) DOCK.closePanel(id); } catch (e) { } };
  var taban = {};

  var oy = function () { try { return window.OY || (typeof OY !== 'undefined' ? OY : null); } catch (e) { return null; } };
  var yeniId = function (t, varMi) { var id = t, n = 2; while (varMi(id)) { id = t + '-' + n; n++; } return id; };
  var sahneBul = function (baslik) {
    var bulunan = null;
    try { Object.keys(S.scenes).forEach(function (k) { if (!bulunan && S.scenes[k] && S.scenes[k].title === baslik) bulunan = k; }); } catch (e) { }
    return bulunan;
  };
  var bloklar = function (t) {
    try { var sc = S.scenes[taban.sahneId]; return (sc.blocks || []).filter(function (b) { return b && b.t === t; }); } catch (e) { return []; }
  };
  var metinBlogu = function () { var l = bloklar('metin-girisi'); return l.length ? l[l.length - 1] : null; };
  var haritaBlogu = function () { var l = bloklar('harita-ac'); return l.length ? l[l.length - 1] : null; };
  var yeniHarita = function () {
    try {
      for (var i = 0; i < (S.haritalar || []).length; i++) if ((taban.haritalar || []).indexOf(S.haritalar[i].id) < 0) return S.haritalar[i];
    } catch (e) { }
    return null;
  };
  var pim = function () { var h = yeniHarita(); return h && Array.isArray(h.pins) && h.pins.length ? h.pins[0] : null; };
  var menuAcik = function () { try { return !!document.querySelector('#menu [data-dk-toggle]'); } catch (e) { return false; } };
  var blokSec = function (b) {
    try { U.scene = taban.sahneId; if (b) U.sel = { k: 'block', id: b.id }; } catch (e) { }
    git('yaz'); renderle();
  };
  var adAl = function (id) { try { return (S.vars.filter(function (v) { return v.id === id; })[0] || {}).name || id; } catch (e) { return id; } };

  return {
    id: 'y03-harita-isim',
    seviye: 4,
    sira: 3,
    baslik: 'Harita ve oyuncudan isim alma',
    ozet: 'Oyuncuya adını sor, yazdığını değişkende sakla ve haritadan yer seçtirip sahneyi değiştir.',
    sure: 8,
    proje: 'hikaye',
    pencere: 'haritalar',
    yardim: { haritalar: 'haritalar', 'onizleme-oyun': 'oyna' },
    kurulum: function () {
      var notlar = [];
      taban = { haritalar: (S.haritalar || []).map(function (h) { return h.id; }) };
      try {
        if (!Array.isArray(S.vars)) S.vars = [];
        if (!Array.isArray(S.haritalar)) S.haritalar = [];
        var deg = null;
        S.vars.forEach(function (v) { if (!deg && v && v.id === 'oyuncuAdi') deg = v; });
        if (!deg) {
          /* Blok varsayılan olarak ilk değişkeni seçer; ilk sırada ders değişkeni olmasın ki kişi kendisi seçsin. */
          if (!S.vars.length) S.vars.push({ id: yeniId('not', function (x) { return S.vars.some(function (v) { return v.id === x; }); }), name: 'Not', v: '' });
          S.vars.push({ id: 'oyuncuAdi', name: 'Oyuncunun adı', v: '' });
          notlar.push('Oyuncunun adı değişkenini ekledim.');
        } else if (S.vars[0] === deg && S.vars.length === 1) {
          S.vars.unshift({ id: yeniId('not', function (x) { return S.vars.some(function (v) { return v.id === x; }); }), name: 'Not', v: '' });
        }
        taban.degId = 'oyuncuAdi';
        var liman = sahneBul('Liman');
        if (!liman) {
          liman = yeniId('y03-liman', function (x) { return !!S.scenes[x]; });
          S.scenes[liman] = { title: 'Liman', bg: null, x: 900, y: 300, blocks: [{ id: liman + '-n1', t: 'narr', text: 'Deniz kokusu geliyor. Martılar iskelede bekliyor.' }], objs: [] };
          if (Array.isArray(S.chapters) && S.chapters[0] && Array.isArray(S.chapters[0].scenes) && S.chapters[0].scenes.indexOf(liman) < 0) S.chapters[0].scenes.push(liman);
        }
        taban.limanId = liman;
        var sid = sahneBul('Kayıt defteri');
        if (!sid) {
          sid = yeniId('y03-defter', function (x) { return !!S.scenes[x]; });
          S.scenes[sid] = {
            title: 'Kayıt defteri', bg: null, x: 600, y: 120,
            blocks: [{ id: sid + '-n1', t: 'narr', text: 'Kayıp defterine adını yazmanı istiyorlar.' }],
            objs: [
              { id: sid + '-bg', name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
              { id: sid + '-kutu', name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] }
            ]
          };
          if (Array.isArray(S.chapters) && S.chapters[0] && Array.isArray(S.chapters[0].scenes) && S.chapters[0].scenes.indexOf(sid) < 0) S.chapters[0].scenes.push(sid);
          notlar.push('Hikâyene Kayıt defteri ve Liman sahnelerini ekledim.');
        }
        taban.sahneId = sid;
        U.scene = sid; U.sel = { k: 'scene', id: sid };
        git('yaz'); renderle();
        try { var y = Y(); if (typeof y.hikayeKaydet === 'function') y.hikayeKaydet(true); } catch (e) { }
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Harita ve oyuncudan isim alma',
      metin: 'Oyuncuya adını soracak, sonra haritadan bir yer seçtirip sahneyi değiştireceksin. Yaklaşık 8 dakika sürer.'
    },
    bitis: {
      metin: 'Oyuncunun adını bir değişkene yazdırdın ve haritadan seçilen yere sahneyi değiştirdin.',
      ipucu: 'Hikâyene Kayıt defteri ve Liman sahneleri eklendi; asıl hikâyen olduğu gibi duruyor.'
    },
    ogrenilenler: ['Metin girişi oyuncunun yazdığını değişkene yazar', 'Harita: resim üstünde pimler, her pim bir sahneye gider', 'Haritayı aç bloğu haritayı oyunda gösterir'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Haritanı ve metin girişini biraz daha geliştir.',
      gorevler: [
        { metin: 'Haritaya ikinci bir pim koy ve sahnesini seç', bitti: function () { var h = yeniHarita(); return !!(h && h.pins && h.pins.length >= 2 && h.pins[1].sahne); } },
        { metin: 'İkinci pimi Gizli yap', bitti: function () { var h = yeniHarita(); return !!(h && h.pins && h.pins.length >= 2 && h.pins[1].gizli); } },
        { metin: 'Metin girişine en uzun sınırı koy (ör. 12)', bitti: function () { var b = metinBlogu(); return !!(b && Number(b.enUzun) > 0); } }
      ],
      ipuclari: [
        'Oyna penceresini Kapat ile kapat. Pencereler\'den Haritalar\'ı aç; harita alanına bir kez daha tıkla.',
        'Pimi seçince altında Görünür düğmesi çıkar; basınca pim Gizli olur.',
        'Yaz\'da Metin girişi bloğunu seç; sağda En uzun alanına bir sayı yaz.'
      ]
    },
    adimlar: [
      { id: 'neden', bolum: 'Ad sor', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Bazı oyunlar oyuncunun adını sorar, bazıları haritadan yer seçtirir. İkisini de Kayıt defteri sahnesinde kuracağız.' },
      { id: 'metin-ekle', telefonMetin: 'Yazma satırına dokun, / yaz ve listeden Metin girişi\'ni seç. Oyuncu bu blokta bir şey yazacak.', bolum: 'Ad sor', kim: 'duman', poz: 'goster', hedef: 'yeni-blok', tur: 'eylem', yer: 'sag',
        hazirla: function () { blokSec(null); },
        metin: 'Yazma satırına / yaz ve listeden Metin girişi\'ni seç. Oyuncu bu blokta bir şey yazacak.',
        gorev: 'Metin girişi bloğunu ekle', gosterim: { eylem: 'yaz', metin: '/' },
        ipucu: { kim: 'duman', metin: 'Metin girişi, listede Oyun türleri grubunda.' },
        bitti: function () { return !!metinBlogu(); } },
      { id: 'metin-ayar', telefonHedef: Tson2('y03-harita-isim','metin-ayar','denetci'), telefonMetin: function () { var b = metinBlogu(); return b && b.soru && String(b.soru).trim() ? 'Denetçi\'de Yazılacak değişkeni Oyuncunun adı yap. Oyuncu yazınca ad buraya konur.' : 'Denetçi\'de Soru alanına adını sorduran bir cümle yaz ve Enter\'a bas. Değişken, değer saklayan bir kutudur.'; }, bolum: 'Ad sor', kim: 'ayaz', poz: 'goster', tur: 'eylem', yer: 'sag',
        hazirla: function () { blokSec(metinBlogu()); },
        hedef: function () { var b = metinBlogu(); return b && b.soru && String(b.soru).trim() ? 'metin-degisken' : 'metin-soru'; },
        metin: function () {
          var b = metinBlogu();
          return b && b.soru && String(b.soru).trim() ? 'Yazılacak değişkeni Oyuncunun adı yap. Oyuncu yazınca ad buraya konur.' : 'Soru alanına adını sorduran bir cümle yaz ve Enter\'a bas. Değişken, değer saklayan bir kutudur.';
        },
        gorev: 'Soruyu yaz, değişkeni Oyuncunun adı yap',
        gosterim: function () { var b = metinBlogu(); return b && b.soru && String(b.soru).trim() ? { eylem: 'sec', metin: adAl(taban.degId) } : { eylem: 'yaz', metin: 'Adın ne?' }; },
        bitti: function () { var b = metinBlogu(); return !!(b && b.soru && String(b.soru).trim() && b.degisken === taban.degId); } },
      { id: 'haritalar', telefonMetin: '⋯ menüsünden Pencereler\'i aç, Tüm pencereler\'e bas ve Haritalar\'ı seç. Harita, resmin üstünde gidilecek yerler gösterir.', telefonHedef: Tpen('haritalar', true), bolum: 'Harita', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return menuAcik() ? 'css:[data-dk-toggle="haritalar"]' : 'pencereler'; },
        hazirla: function () { blokSec(null); },
        metin: 'Pencereler\'e bas ve Haritalar\'ı seç. Harita, resmin üstünde gidilecek yerler gösterir.',
        gorev: 'Haritalar penceresini aç',
        bitti: function () { return pg('haritalar'); } },
      { id: 'harita', bolum: 'Harita', kim: 'duman', poz: 'goster', tur: 'eylem', yer: 'sag',
        hedef: function () { return yeniHarita() ? 'harita-resim' : 'harita-ekle'; },
        metin: function () { return yeniHarita() ? 'Haritaya bir resim seç. Resim, haritanın zeminidir.' : 'Harita ekle\'ye bas. Sonra ona bir resim seçeceksin.'; },
        gorev: 'Harita ekle ve bir resim seç',
        gosterim: function () { return yeniHarita() ? { eylem: 'sec', metin: 'Resim' } : { eylem: 'tikla' }; },
        bitti: function () { var h = yeniHarita(); return !!(h && h.resim); } },
      { id: 'pim', telefonMetin: function () { var p = pim(); if (!p) return 'Harita alanına dokun. Dokunduğun yere bir pim, yani yer işareti konur.'; if (!p.ad || String(p.ad).trim() === 'Yeni yer') return 'Pimin adını Liman yap ve Enter\'a bas.'; return 'Gidilecek sahne olarak Liman\'ı seç. Oyuncu pime dokununca oraya gider.'; }, bolum: 'Harita', kim: 'ayaz', poz: 'goster', tur: 'eylem', yer: 'sag',
        hedef: function () {
          var p = pim();
          if (!p) return 'harita-alan';
          if (!p.ad || String(p.ad).trim() === 'Yeni yer') return 'harita-pin-ad';
          return 'harita-pin-sahne';
        },
        metin: function () {
          var p = pim();
          if (!p) return 'Harita alanına tıkla. Tıkladığın yere bir pim, yani yer işareti konur.';
          if (!p.ad || String(p.ad).trim() === 'Yeni yer') return 'Pimin adını Liman yap ve Enter\'a bas.';
          return 'Gidilecek sahne olarak Liman\'ı seç. Oyuncu pime tıklayınca oraya gider.';
        },
        gorev: 'Pim koy, adını yaz ve sahnesini seç',
        gosterim: function () { var p = pim(); return p && p.ad && String(p.ad).trim() !== 'Yeni yer' ? { eylem: 'sec', metin: 'Liman' } : (p ? { eylem: 'yaz', metin: 'Liman' } : { eylem: 'tikla' }); },
        bitti: function () { var p = pim(); return !!(p && p.ad && String(p.ad).trim() && String(p.ad).trim() !== 'Yeni yer' && p.sahne && S.scenes[p.sahne] && p.sahne !== taban.sahneId); } },
      { id: 'harita-blok', telefonHedef: Tson2('y03-harita-isim','harita-blok','yaz'), telefonMetin: function () { return haritaBlogu() ? 'Blokta az önce kurduğun haritayı seç.' : 'Yazma satırına dokun, / yaz ve Haritayı aç\'ı seç. Oyun bu blokta haritayı gösterir.'; }, bolum: 'Oyuna koy', kim: 'duman', poz: 'goster', tur: 'eylem', yer: 'sag',
        hazirla: function () { blokSec(haritaBlogu() || null); },
        hedef: function () { return haritaBlogu() ? 'harita-blok-harita' : 'yeni-blok'; },
        metin: function () { return haritaBlogu() ? 'Blokta az önce kurduğun haritayı seç.' : 'Yazma satırına / yaz ve Haritayı aç\'ı seç. Oyun bu blokta haritayı gösterir.'; },
        gorev: 'Haritayı aç bloğunu ekle ve haritanı seç',
        gosterim: function () { var h = yeniHarita(); return haritaBlogu() ? { eylem: 'sec', metin: h ? h.ad : '' } : { eylem: 'yaz', metin: '/' }; },
        bitti: function () { var b = haritaBlogu(), h = yeniHarita(); return !!(b && h && b.harita === h.id); } },
      { id: 'oyna', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 1500,
        hazirla: function () { kapat('haritalar'); try { U.scene = taban.sahneId; U.sel = { k: 'scene', id: taban.sahneId }; renderle(); } catch (e) { } },
        hedef: function () {
          try { if (document.querySelector('[data-tur="metin-giris-kutu"]')) return 'metin-giris-kutu'; } catch (e) { }
          return pg('oyna') ? 'css:.game' : 'oyna';
        },
        metin: 'Oyna\'ya bas, satırı geç, adını yazıp Tamam\'a bas. Adın değişkene yazılır.',
        gorev: 'Oyna\'ya bas ve adını yaz',
        bitti: function () { try { var o = oy(); return !!(o && o.st && o.st.vars && String(o.st.vars[taban.degId] || '').trim()); } catch (e) { return false; } } },
      { id: 'yer', telefonMetin: 'Oyun haritayı açtı. Pimine dokun; sahnesine geçersin.', bolum: 'Oyna', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1500,
        hedef: function () {
          try { if (document.querySelector('[data-tur="harita-yer-sec"]')) return 'harita-yer-sec'; } catch (e) { }
          return document.querySelector('[data-tur="harita-ac-dugme"]') ? 'harita-ac-dugme' : 'css:.game';
        },
        metin: 'Oyun haritayı açtı. Pimine tıkla; sahnesine geçersin.',
        gorev: 'Haritadan yer seç',
        bitti: function () { try { var p = pim(), o = oy(); return !!(p && o && o.st && o.st.sid === p.sahne); } catch (e) { return false; } } },
      { id: 'kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'sevin', hedef: 'css:.game', tur: 'bilgi',
        metin: function () {
          var p = pim(); var sc = p && S.scenes[p.sahne];
          return 'Adın değişkende duruyor ve harita seni ' + (sc ? sc.title : 'yeni sahneye') + ' sahnesine götürdü. Aynı iki blokla her oyunda ad sorup yer seçtirebilirsin.';
        } }
    ]
  };
})());
