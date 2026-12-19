/* V4 Tür 2 (DERS-PLANI-V4.md Y2, eski d27): noktala-tıkla ve envanter. Eşya tanımla, sahnedeki çekmeceyi tıklanabilir yap,
   tıklayınca eşyayı çantaya ver, oyunda dene. Hikâyem'e kendi küçük sahnesini ("Eski oda") ve gerekirse bir Çanta listesi ekler.
   Ek pencere: Eşyalar (Sahne adımında kapanır), sonra Oyna. */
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

  var yeniId = function (taban0, var0) {
    var id = taban0, n = 2;
    while (var0(id)) { id = taban0 + '-' + n; n++; }
    return id;
  };
  var listeVar = function (v) { return !!(v && (Array.isArray(v.v) || /list/i.test(String(v.type || v.tur || '')))); };
  var sahne = function () { try { return (taban.sahneId && S.scenes[taban.sahneId]) || null; } catch (e) { return null; } };
  var nesne = function (id) {
    var sc = sahne(); if (!sc || !Array.isArray(sc.objs)) return null;
    for (var i = 0; i < sc.objs.length; i++) if (sc.objs[i].id === id) return sc.objs[i];
    return null;
  };
  var tikla = function (o) {
    if (!o || !Array.isArray(o.comps)) return null;
    for (var i = 0; i < o.comps.length; i++) if (o.comps[i].t === 'tikla') return o.comps[i];
    return null;
  };
  var yeniEsya = function () {
    try {
      for (var i = 0; i < (S.esyalar || []).length; i++) if ((taban.esyalar || []).indexOf(S.esyalar[i].id) < 0) return S.esyalar[i];
    } catch (e) { }
    return null;
  };
  var esyaAdli = function () { var e = yeniEsya(); return !!(e && e.ad && String(e.ad).trim() && String(e.ad).trim() !== 'Yeni eşya'); };
  var cantada = function () {
    try {
      var e = yeniEsya(), o = window.OY || (typeof OY !== 'undefined' ? OY : null);
      if (!e || !o || !o.st) return false;
      if (window.ROWL && ROWL.canta && typeof ROWL.canta.varMi === 'function') return !!ROWL.canta.varMi(o, e.id, taban.cantaId || '');
      var d = o.st.vars ? o.st.vars[taban.cantaId] : null;
      return Array.isArray(d) && d.indexOf(e.id) >= 0;
    } catch (x) { return false; }
  };
  var oyunEkrani = function () { try { var o = window.OY || (typeof OY !== 'undefined' ? OY : null); return o ? o.screen : ''; } catch (e) { return ''; } };
  var menuAcik = function () { try { return !!document.querySelector('#menu [data-dk-toggle]'); } catch (e) { return false; } };
  var nesneyiSec = function (id) {
    try { U.scene = taban.sahneId; U.obj = id; U.sahneInspTab = 'obj'; } catch (e) { }
    git('sahne'); renderle();
  };

  return {
    id: 'y02-noktala-envanter',
    seviye: 4,
    sira: 2,
    baslik: 'Noktala-tıkla ve envanter',
    ozet: 'Eşya tanımla, sahnedeki bir nesneyi tıklanabilir yap ve eşyayı oyuncunun çantasına koy.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'esyalar',
    yardim: { esyalar: 'esyalar', 'onizleme-oyun': 'oyna' },
    kurulum: function () {
      var notlar = [];
      taban = { esyalar: (S.esyalar || []).map(function (e) { return e.id; }) };
      try {
        if (!Array.isArray(S.vars)) S.vars = [];
        var canta = null;
        S.vars.forEach(function (v) { if (!canta && listeVar(v)) canta = v; });
        if (!canta) {
          var vid = yeniId('canta', function (x) { return S.vars.some(function (v) { return v.id === x; }); });
          S.vars.push({ id: vid, name: 'Çanta', v: [], type: 'liste' });
          canta = S.vars[S.vars.length - 1];
          notlar.push('Çanta için bir liste ekledim.');
        }
        taban.cantaId = canta.id;
        var sid = null;
        Object.keys(S.scenes).forEach(function (k) { if (!sid && S.scenes[k] && S.scenes[k].title === 'Eski oda') sid = k; });
        if (!sid) {
          sid = yeniId('y02-eski-oda', function (x) { return !!S.scenes[x]; });
          var pre = sid;
          S.scenes[sid] = {
            title: 'Eski oda', bg: null, x: 900, y: 120,
            blocks: [{ id: pre + '-n1', t: 'narr', text: 'Küçük oda kilitli. Çekmece yarı açık duruyor.' }],
            objs: [
              { id: pre + '-bg', name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
              { id: pre + '-cekmece', name: 'Çekmece', x: 28, y: 52, w: 22, comps: [{ t: 'metin', text: 'Çekmece', size: 6 }] },
              { id: pre + '-kapi', name: 'Kapı', x: 76, y: 52, w: 18, comps: [{ t: 'metin', text: 'Kapı', size: 6 }] },
              { id: pre + '-kutu', name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] }
            ]
          };
          if (Array.isArray(S.chapters) && S.chapters[0] && Array.isArray(S.chapters[0].scenes) && S.chapters[0].scenes.indexOf(sid) < 0) S.chapters[0].scenes.push(sid);
          notlar.push('Hikâyene Eski oda sahnesini ekledim.');
        }
        taban.sahneId = sid;
        var sc = S.scenes[sid];
        (sc.objs || []).forEach(function (o) {
          if (o.name === 'Çekmece') taban.cekmeceId = o.id;
          if (o.name === 'Kapı') taban.kapiId = o.id;
        });
        U.scene = sid; U.sel = { k: 'scene', id: sid }; U.obj = null;
        git('yaz'); renderle();
        try { var y = Y(); if (typeof y.hikayeKaydet === 'function') y.hikayeKaydet(true); } catch (e) { }
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Noktala-tıkla ve envanter',
      metin: 'Bir eşya tanımlayıp sahnedeki çekmeceye bağlayacak, oyunda tıklayıp çantanda göreceksin. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Eşyayı tanımladın, çekmeceyi tıklanabilir yaptın ve anahtar oyunda çantana girdi.',
      ipucu: 'Hikâyene Eski oda sahnesi eklendi; asıl hikâyen olduğu gibi duruyor.'
    },
    ogrenilenler: ['Eşya: çantaya girebilen bir nesne', 'Tıklanınca bileşeni nesneyi tıklanabilir yapar', 'Tıklanınca eylemi eşya verebilir'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Kapıyı anahtarsız açılmaz yap.',
      gorevler: [
        { metin: 'Kapıya Tıklanınca bileşeni ekle', bitti: function () { return !!tikla(nesne(taban.kapiId)); } },
        { metin: 'Gerekli eşyayı anahtar yap', bitti: function () { var c = tikla(nesne(taban.kapiId)), e = yeniEsya(); return !!(c && e && c.gerek === e.id); } },
        { metin: 'Anahtar yoksa gösterilecek satırı yaz', bitti: function () { var c = tikla(nesne(taban.kapiId)); return !!(c && c.yokMetin && String(c.yokMetin).trim()); } }
      ],
      ipuclari: [
        'Oyna penceresini Kapat ile kapat; Sahne sekmesinde Kapı\'yı seç. Sağda Tıklanınca bileşeni ekle düğmesi var.',
        'Gerekli eşya listesinden anahtarını seç, altındaki satıra Anahtar gerekli yaz.'
      ]
    },
    adimlar: [
      { id: 'neden', bolum: 'Eşya', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Noktala-tıkla oyunlarında oyuncu sahnedeki şeylere tıklar ve bulduğu eşyayı çantasına koyar. Önce eşyanın kendisini tanımlayacağız.' },
      { id: 'esyalar', telefonMetin: '⋯ menüsünden Pencereler\'i aç, Tüm pencereler\'e bas ve Eşyalar\'ı seç. Oyundaki eşyalar burada tanımlanır.', telefonHedef: Tpen('esyalar', true), bolum: 'Eşya', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return menuAcik() ? 'css:[data-dk-toggle="esyalar"]' : 'pencereler'; },
        hazirla: function () { git('yaz'); },
        metin: 'Pencereler\'e bas ve Eşyalar\'ı seç. Oyundaki eşyalar burada tanımlanır.',
        gorev: 'Eşyalar penceresini aç',
        bitti: function () { return pg('esyalar'); } },
      { id: 'esya', bolum: 'Eşya', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { return yeniEsya() ? 'esya-ad' : 'esya-ekle'; },
        metin: function () { return yeniEsya() ? 'Adını Paslı anahtar yap ve Enter\'a bas.' : 'Eşya ekle\'ye bas. Sonra adını Paslı anahtar yap.'; },
        gorev: 'Paslı anahtar adında bir eşya ekle', gosterim: { eylem: 'yaz', metin: 'Paslı anahtar' },
        ipucu: { kim: 'duman', metin: 'Yeni eşya listenin sonuna eklenir ve adı seçili gelir.' },
        bitti: function () { return esyaAdli(); } },
      { id: 'cekmece', telefonMetin: function () { try { if (U.view !== 'sahne') return 'Alttaki Sahne sekmesine bas. Eşyayı bir nesneye bağlayacağız.'; } catch (e) { } return 'Sahnede Çekmece\'ye dokun. Oyuncu da ona dokunacak.'; }, telefonHedef: function () { try { if (U.view !== 'sahne') return 'kip-sahne'; } catch (e) { } return taban.cekmeceId ? 'css:#stage .ob[data-o="' + taban.cekmeceId + '"]' : 'sahne-tuval'; }, bolum: 'Tıklanabilir nesne', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: function () { kapat('esyalar'); },
        hedef: function () {
          try { if (U.view !== 'sahne') return 'kip-sahne'; } catch (e) { }
          return taban.cekmeceId ? 'css:.orow[data-o="' + taban.cekmeceId + '"] .onm' : 'sahne-tuval';
        },
        metin: function () {
          try { if (U.view !== 'sahne') return 'Üstteki Sahne sekmesine bas. Eşyayı bir nesneye bağlayacağız.'; } catch (e) { }
          return 'Nesneler listesinden Çekmece\'yi seç. Oyuncu ona tıklayacak.';
        },
        gorev: 'Sahne kipinde Çekmece\'yi seç',
        bitti: function () { try { return U.view === 'sahne' && U.obj === taban.cekmeceId; } catch (e) { return false; } } },
      { id: 'tikla', bolum: 'Tıklanabilir nesne', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: function () { try { if (U.obj !== taban.cekmeceId || U.view !== 'sahne') nesneyiSec(taban.cekmeceId); } catch (e) { } },
        hedef: function () {
          try { return document.querySelector('.comp-pop-item[data-ct="tikla"]') ? 'css:.comp-pop-item[data-ct="tikla"]' : 'tikla-bilesen-ekle'; } catch (e) { return 'tikla-bilesen-ekle'; }
        },
        metin: 'Bileşen, nesneye davranış katan parçadır. Tıklanınca bileşeni ekle düğmesine bas; çekmece tıklanabilir olur.',
        gorev: 'Tıklanınca bileşeni ekle',
        ipucu: { kim: 'duman', metin: 'Listede kaydır ya da arama kutusuna Tıkla yaz.' },
        bitti: function () { return !!tikla(nesne(taban.cekmeceId)); } },
      { id: 'esya-ver', bolum: 'Tıklanabilir nesne', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: function () { try { if (U.obj !== taban.cekmeceId) nesneyiSec(taban.cekmeceId); } catch (e) { } },
        hedef: function () { var c = tikla(nesne(taban.cekmeceId)); return c && c.act === 'esya' ? 'tikla-verilecek-esya' : 'tikla-eylem'; },
        metin: function () {
          var c = tikla(nesne(taban.cekmeceId));
          return c && c.act === 'esya' ? 'Verilecek eşya olarak Paslı anahtar\'ı seç.' : 'Tıklanınca\'yı Eşya ver yap. Oyuncu çekmeceye tıklayınca bir eşya alır.';
        },
        gorev: 'Çekmece anahtarı versin',
        gosterim: function () { var c = tikla(nesne(taban.cekmeceId)); var e = yeniEsya(); return c && c.act === 'esya' ? { eylem: 'sec', metin: e ? e.ad : '' } : { eylem: 'sec', metin: 'Eşya ver' }; },
        bitti: function () { var c = tikla(nesne(taban.cekmeceId)), e = yeniEsya(); return !!(c && e && c.act === 'esya' && c.item === e.id); } },
      { id: 'oyna', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { U.scene = taban.sahneId; U.sel = { k: 'scene', id: taban.sahneId }; U.obj = null; renderle(); } catch (e) { } },
        metin: 'Oyna\'ya bas. Oyun Eski oda sahnesinden başlar.',
        gorev: 'Oyna\'ya bas',
        bitti: function () { return pg('oyna'); } },
      { id: 'cekmeceye-tikla', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 1500,
        hedef: function () {
          try {
            if (!cantada()) return taban.cekmeceId ? 'css:.env-area[data-o="' + taban.cekmeceId + '"]' : 'css:.game';
            var b = document.querySelector('[data-tur="canta-ac"]');
            if (b && b.getClientRects().length && b.getBoundingClientRect().width > 0) return 'canta-ac';
          } catch (e) { }
          return 'css:.game';
        },
        metin: function () { return cantada() ? 'Anahtar çantada. Çanta düğmesine bas ve gör.' : 'Çekmeceye tıkla. Anahtar çantana girer.'; },
        gorev: 'Çekmeceye tıkla ve çantayı aç',
        ipucu: { kim: 'duman', metin: 'Çekmeceyi göremezsen Alanları göster\'e bas; klavyede I tuşu çantayı açar.' },
        bitti: function () { return cantada() && oyunEkrani() === 'canta'; } },
      { id: 'kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'sevin', hedef: 'css:.game', tur: 'bilgi',
        metin: 'Paslı anahtar çantanda. Aynı yolla her nesneye bir eşya, satır ya da sahne bağlayabilirsin.' }
    ]
  };
})());
