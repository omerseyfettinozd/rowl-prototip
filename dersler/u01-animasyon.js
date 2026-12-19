/* V4 Ustalık 1 (DERS-PLANI-V4.md U1, eski d08): kısa bir hareket kur. Karakterde "Hareket" klibi aç,
   bir ana kareyi büyüt, oynat, bir satıra bağla ve oyunda gör.
   Ek pencere: Karakter (Animasyon aynı yerde sekme olarak açılır); Oyna adımında kapanır. */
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
  var kisa = function (x) { x = String(x || '').replace(/<[^>]*>/g, '').trim(); return x.length <= 28 ? x : x.slice(0, 28).replace(/\s+\S*$/, '').replace(/[.,;:!?]+$/, '') + '…'; };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var ANIM = '[data-dk-panel="animasyon"]';
  var taban = {};

  /* Çalışılan satır: konuşan bir karakterin ilk satırı; karakter o satırın sahibi. */
  var satirBul = function () {
    try {
      if (taban.sid && S.scenes[taban.sid]) {
        var b0 = S.scenes[taban.sid].blocks.filter(function (b) { return b.id === taban.bid; })[0];
        if (b0) return { sid: taban.sid, b: b0 };
      }
      var ids = [S.start].concat(Object.keys(S.scenes));
      for (var i = 0; i < ids.length; i++) {
        var s = S.scenes[ids[i]]; if (!s || !Array.isArray(s.blocks)) continue;
        for (var j = 0; j < s.blocks.length; j++) {
          var b = s.blocks[j];
          if (b.t === 'line' && b.who && S.characters[b.who]) { taban.sid = ids[i]; taban.bid = b.id; return { sid: ids[i], b: b }; }
        }
      }
    } catch (e) { }
    return null;
  };
  var karakter = function () { var r = satirBul(); return r ? S.characters[r.b.who] : null; };
  var karakterId = function () { var r = satirBul(); return r ? r.b.who : null; };
  var klip = function () {
    try {
      var c = karakter(); if (!c || !Array.isArray(c.anims)) return null;
      var l = c.anims.filter(function (a) { return (taban.klipler || []).indexOf(a.id) < 0; });
      return l[0] || null;
    } catch (e) { return null; }
  };
  var konumIz = function () { var k = klip(); return k && Array.isArray(k.tracks) ? k.tracks.filter(function (t) { return t.t === 'konumy'; })[0] || null : null; };
  var anahtar = function (f) { var t = konumIz(); return t ? t.keys.filter(function (k) { return k.f === f; })[0] || null : null; };
  var ae = function () { try { return AE; } catch (e) { return null; } };

  var karakterPaneli = function () {
    try {
      var id = karakterId(); if (!id) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.char !== id || U.ctab !== 'anim') { U.char = id; U.ctab = 'anim'; renderle(); }
      if (!pg('karakter') && !pg('animasyon')) DOCK.openPanel('karakter');
    } catch (e) { }
  };
  var animasyonPaneli = function () {
    try {
      var k = klip(), id = karakterId(); if (!k || !id) return;
      if (U.clip !== k.id) { U.char = id; U.animOwner = { k: 'char', id: id }; U.clip = k.id; renderle(); }
      if (!pg('animasyon')) DOCK.openPanel('animasyon');
      /* Pencere bütçesi: Animasyon açılınca Karakter penceresi kapanır (aynı yerde tek ek pencere). */
      kapat('karakter');
    } catch (e) { }
  };
  var kapat = function (p) { try { var d = DOCK.duzenAnlik && JSON.stringify(DOCK.duzenAnlik()); if (pg(p) || (d && d.indexOf('"' + p + '"') >= 0)) DOCK.closePanel(p); } catch (e) { } };
  var basaSar = function () { try { var a = ae(); if (a && !a.playing) { a.f = 0; if (typeof aeSetFrame === 'function') aeSetFrame(0); } } catch (e) { } };
  var satiriSec = function () {
    try {
      kapat('animasyon'); kapat('karakter');
      var r = satirBul(); if (!r) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== r.sid || !(U.sel && U.sel.id === r.b.id)) { U.scene = r.sid; U.sel = { k: 'block', id: r.b.id }; renderle(); }
    } catch (e) { }
  };
  var basaDon = function () {
    try { if (U.view !== 'yaz') git('yaz'); var r = satirBul(); if (r && U.scene !== S.start) { U.scene = S.start; renderle(); } } catch (e) { }
  };

  return {
    id: 'u01-animasyon',
    seviye: 3,
    sira: 1,
    baslik: 'Animasyon: kısa bir hareket',
    ozet: 'Karakterine zıplama hareketi yap, ana karesini büyüt ve bir satırda oynat.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'karakter',
    yardim: { karakter: 'yeni-klip', animasyon: 'ana-kare' },
    kurulum: function () {
      taban = {};
      var r = satirBul(), c = karakter();
      taban.klipler = c && Array.isArray(c.anims) ? c.anims.map(function (a) { return a.id; }) : [];
      /* Hareketin görünmesi için karakterin bir resmi olmalı; yoksa örnek ifadeleri koy. */
      try {
        if (c && (!Array.isArray(c.exprs) || !c.exprs.length) && typeof SEED !== 'undefined' && SEED.characters && SEED.characters.nuri) {
          mut('Örnek ifadeler', function () {
            c.exprs = JSON.parse(JSON.stringify(SEED.characters.nuri.exprs || []));
            if (r && c.exprs[0]) r.b.face = c.exprs[0].id;
          });
        }
        if (c && !Array.isArray(c.anims)) c.anims = [];
      } catch (e) { }
      git('yaz');
      karakterPaneli();
    },
    karsilama: {
      baslik: 'Animasyon: kısa bir hareket',
      metin: 'Karakterine küçük bir zıplama hareketi yapacak ve onu bir repliğinde oynatacaksın. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Bir hareket klibi kurdun, ana karesini büyüttün ve repliğe bağlayıp oyunda gördün.',
      ipucu: 'Klibin "Ne zaman oynar" ayarıyla hareket boşta ya da konuşurken kendiliğinden de oynayabilir.'
    },
    ogrenilenler: ['Klip: karakterin bir hareketi', 'Ana kare: değerin değiştiği an', 'Satırda oynat: hareket bir replikle başlar'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Aynı klibe Saydamlık izi ekle ve döngüyü aç.',
      gorevler: [
        { metin: 'Klibe Saydamlık izi ekle', bitti: function () { var k = klip(); return !!(k && k.tracks.some(function (t) { return t.t === 'saydam'; })); } },
        { metin: 'Döngüyü aç', bitti: function () { var k = klip(); return !!(k && k.loop === true); } }
      ],
      ipuclari: ['Oyna açıksa önce Kapat\'a bas. Karakterler\'den karakterini aç, Animasyonlar sekmesinde klibi seç ve Zaman çizelgesinde aç düğmesine bas; İz ekle ve Döngü orada.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Klip', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Animasyon karakteri canlı gösterir. Her hareket bir klip olarak saklanır.' },
      { id: 'yeni-klip', bolum: 'Klip', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: karakterPaneli,
        hedef: function () {
          var m = document.querySelector('#menu .mi');
          if (m) { var it = [].slice.call(document.querySelectorAll('#menu .mi')).filter(function (e) { return e.textContent.indexOf('Hareket') >= 0; })[0]; if (it) return 'css:#menu .mi[data-i="' + it.getAttribute('data-i') + '"]'; }
          return 'css:[data-dk-panel="karakter"] [data-a="clipNew"]';
        },
        metin: 'Yeni animasyon\'a bas ve listeden Hareket (ana karelerle) seç.',
        gorev: 'Hareket klibi oluştur', gosterim: { eylem: 'sec', metin: 'Hareket (ana karelerle)' },
        bitti: function () { return !!klip(); } },
      { id: 'ana-kare', telefonMetin: 'Ortadaki elmasa dokun. Elmas ana karedir: karakterin en yukarıda olduğu an.', bolum: 'Ana kare', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: function () { animasyonPaneli(); basaSar(); },
        hedef: function () { var t = konumIz(); return t ? 'css:' + ANIM + ' .kdia[data-tr="' + t.id + '"][data-f="12"]' : 'css:' + ANIM; },
        metin: 'Ortadaki elmasa tıkla. Elmas ana karedir: karakterin en yukarıda olduğu an.',
        gorev: 'Ortadaki ana kareyi seç',
        bitti: function () { var t = konumIz(), a = ae(); return !!(t && a && a.key && a.key.tr === t.id && a.key.f === 12); } },
      { id: 'deger', telefonMetin: 'Değer alanına -8 yaz ve alandan çık. Zıplama büyür.', bolum: 'Ana kare', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: animasyonPaneli,
        hedef: 'css:' + ANIM + ' input[onchange^="aeKeySet(\'v\'"]',
        metin: 'Sağdaki Değer alanına -8 yaz ve alandan çık. Zıplama büyür.',
        gorev: 'Değeri -8 yap', gosterim: { eylem: 'yaz', metin: '-8' },
        bitti: function () { var k = anahtar(12); return !!(k && Number(k.v) <= -6); } },
      { id: 'oynat', bolum: 'Ana kare', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: animasyonPaneli,
        hedef: 'css:' + ANIM + ' [data-a="aePlay"]', bekleme: 1200,
        metin: 'Oynat düğmesine bas ve hareketi izle.',
        gorev: 'Klibi oynat',
        bitti: function () { var a = ae(); if (a && (a.playing || a.f > 0)) taban.oynadi = true; return !!taban.oynadi; } },
      { id: 'satira-bagla', telefonHedef: Tson2('u01-animasyon','satira-bagla','denetci'), telefonMetin: function () { var r = satirBul(), t = r ? kisa(r.b.text) : ''; return (t ? '“' + t + '” satırını' : 'Karakterin satırını') + ' seçtim. Denetçi\'de Bu satırda oynasın listesinden Hareket\'i seç.'; }, bolum: 'Satır', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: satiriSec,
        hedef: 'css:[data-dk-panel="denetci"] select[onchange^="setLine(\'anim\'"]',
        metin: function () { var r = satirBul(), t = r ? kisa(r.b.text) : ''; return (t ? '“' + t + '” satırını' : 'Karakterin satırını') + ' seçtim. Sağda Bu satırda oynasın listesinden Hareket\'i seç.'; },
        gorev: 'Klibi satıra bağla', gosterim: { eylem: 'sec', metin: 'Hareket' },
        bitti: function () { var r = satirBul(), k = klip(); return !!(r && k && r.b.anim === k.id); } },
      { id: 'oyna', bolum: 'Oyunda gör', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: basaDon,
        metin: 'Oyna\'ya bas. Oyun baştan başlar.',
        gorev: 'Oyna\'ya bas',
        bitti: function () { return pg('oyna'); } },
      { id: 'gor', telefonMetin: function () { var r = satirBul(); var t = r ? kisa(r.b.text) : ''; return 'Ekrana dokunarak ilerle' + (t ? ' ve “' + t + '” satırına gel' : '') + '. Karakter zıplar.'; }, bolum: 'Oyunda gör', kim: 'duman', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 1500,
        metin: function () { var r = satirBul(); var t = r ? kisa(r.b.text) : ''; return 'Ekrana tıklayarak ilerle' + (t ? ' ve “' + t + '” satırına gel' : '') + '. Karakter zıplar.'; },
        gorev: 'Hareketi oyunda gör',
        bitti: function () {
          if (taban.goruldu) return true;
          try { var k = klip(); if (k && document.querySelector('.game .anim[data-elle="' + k.id + '"]')) taban.goruldu = true; } catch (e) { }
          return !!taban.goruldu;
        } }
    ]
  };
})());
