/* V4 Ustalık 2 (DERS-PLANI-V4.md U2, eski d18 + d02 ifade kısmı): katmanlı ifade. Var olan ifadeyi çoğalt,
   adını ver, Yüz katmanını değiştir, bir repliğe ver ve önizlemede gör.
   Yalnız Yüz katmanı kullanılır: örnek resimler tam boy olduğundan gövde/kıyafet katmanı yüzü örterdi.
   Ek pencere: Karakter; satır adımında kapanır. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tgm = function (sel) { return function () { return Tq(sel) ? 'css:' + sel : 'css:.game [data-a="oyQmenu"]'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Tson2 = function (dersId, adimId, pid, et) { return function () { var d = (window.ROWL_DERSLER || []).filter(function (x) { return x.id === dersId; })[0]; var st = d ? d.adimlar.filter(function (a) { return a.id === adimId; })[0] : null; return Tson(st ? st.hedef : null, pid, et)(); }; };
  var kisa = function (x) { x = String(x || '').replace(/<[^>]*>/g, '').trim(); return x.length <= 28 ? x : x.slice(0, 28).replace(/\s+\S*$/, '').replace(/[.,;:!?]+$/, '') + '…'; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var KP = '[data-dk-panel="karakter"]';
  var taban = {};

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
  var karakterId = function () { var r = satirBul(); return r ? r.b.who : null; };
  var karakter = function () { var id = karakterId(); return id ? S.characters[id] : null; };
  var yeniIfade = function () {
    try { var c = karakter(); return (c.exprs || []).filter(function (e) { return (taban.ifadeler || []).indexOf(e.id) < 0; })[0] || null; } catch (e) { return null; }
  };
  var kapat = function (p) { try { var d = DOCK.duzenAnlik && JSON.stringify(DOCK.duzenAnlik()); if (pg(p) || (d && d.indexOf('"' + p + '"') >= 0)) DOCK.closePanel(p); } catch (e) { } };
  var ifadePaneli = function () {
    try {
      var id = karakterId(), c = karakter(); if (!id || !c) return;
      if (U.view !== 'yaz') git('yaz');
      var n = yeniIfade();
      var hedefIfade = n ? n.id : (c.exprs[0] && c.exprs[0].id);
      if (U.char !== id || U.ctab !== 'ifadeler' || (hedefIfade && U.expr !== hedefIfade)) { U.char = id; U.ctab = 'ifadeler'; U.expr = hedefIfade; renderle(); }
      if (!pg('karakter')) DOCK.openPanel('karakter');
    } catch (e) { }
  };
  var satiriSec = function () {
    try {
      kapat('karakter');
      var r = satirBul(); if (!r) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== r.sid || !(U.sel && U.sel.id === r.b.id)) { U.scene = r.sid; U.sel = { k: 'block', id: r.b.id }; renderle(); }
    } catch (e) { }
  };
  var ifadeAdi = function () { var n = yeniIfade(); return n ? n.name : 'yeni ifade'; };

  return {
    id: 'u02-ifadeler',
    seviye: 3,
    sira: 2,
    baslik: 'İfadeler ve katmanlar',
    ozet: 'Var olan ifadeden yeni bir ifade yap, yüz katmanını değiştir ve bir replikte kullan.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'karakter',
    yardim: { karakter: 'cogalt' },
    kurulum: function () {
      taban = {};
      var c = karakter(), r = satirBul();
      try {
        if (c) {
          mut('Ders hazırlığı', function () {
            if ((!Array.isArray(c.exprs) || !c.exprs.length) && typeof SEED !== 'undefined' && SEED.characters && SEED.characters.nuri) {
              c.exprs = JSON.parse(JSON.stringify(SEED.characters.nuri.exprs || []));
              if (r && c.exprs[0]) r.b.face = c.exprs[0].id;
            }
            /* Her ifadenin resmi Yüz katmanına bir parça olarak girsin (yoksa). */
            if (!c.katmanParcalari || typeof c.katmanParcalari !== 'object') c.katmanParcalari = {};
            ['govde', 'yuz', 'kiyafet', 'aksesuar'].forEach(function (k) { if (!Array.isArray(c.katmanParcalari[k])) c.katmanParcalari[k] = []; });
            (c.exprs || []).forEach(function (e) {
              if (!e.art) return;
              var pid = 'yuz-' + e.art;
              if (!c.katmanParcalari.yuz.some(function (p) { return p.id === pid; })) c.katmanParcalari.yuz.push({ id: pid, ad: e.name + ' yüzü', art: e.art });
            });
          });
        }
      } catch (e) { }
      c = karakter();
      taban.ifadeler = c && Array.isArray(c.exprs) ? c.exprs.map(function (e) { return e.id; }) : [];
      git('yaz');
      ifadePaneli();
    },
    karsilama: {
      baslik: 'İfadeler ve katmanlar',
      metin: 'Karakterine yeni bir yüz ifadesi yapacak ve onu bir repliğinde kullanacaksın. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Bir ifadeyi çoğalttın, adını verdin, yüz katmanını değiştirdin ve bir replikte kullandın.',
      ipucu: 'Gövde, kıyafet ve aksesuar katmanlarına kendi resim parçalarını artı düğmesiyle ekleyebilirsin.'
    },
    ogrenilenler: ['İfade: karakterin bir yüzü', 'Katman: yüz, gövde, kıyafet ayrı parçalar', 'Her replik kendi ifadesini seçer'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'İfade değişirken yüz yumuşakça karışsın.',
      gorevler: [
        { metin: 'Karakterin Harman süresini 0,5 sn yap', bitti: function () { var c = karakter(); return !!(c && Number(c.harman) > 0); } }
      ],
      ipuclari: ['Oyna açıksa önce Kapat\'a bas. Karakterler\'den karakterini aç; İfadeler sekmesinin altında İfade harmanı bölümü var.']
    },
    adimlar: [
      { id: 'neden', bolum: 'İfade', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'İfade karakterin yüzüdür. Yeni ifadeyi var olandan çoğaltıp yalnız yüzünü değiştirerek yaparsın.' },
      { id: 'cogalt', bolum: 'İfade', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: ifadePaneli,
        hedef: 'css:' + KP + ' [data-a="exDup"]',
        metin: function () { var c = karakter(), e = c && c.exprs && c.exprs[0]; return (e ? e.name + ' seçili. ' : '') + 'Çoğalt\'a bas; yeni ifade bundan kopyalanır.'; },
        gorev: 'İfadeyi çoğalt',
        bitti: function () { return !!yeniIfade(); } },
      { id: 'ad', bolum: 'İfade', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: ifadePaneli,
        hedef: 'css:' + KP + ' [data-tur="ifade-ad-alani"]',
        metin: 'Ad alanına Şaşkın yaz ve alandan çık.',
        gorev: 'Yeni ifadeye ad ver', gosterim: { eylem: 'yaz', metin: 'Şaşkın' },
        bitti: function () { var n = yeniIfade(); return !!(n && n.name && !/ 2$/.test(n.name)); } },
      { id: 'yuz', bolum: 'Katman', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: ifadePaneli,
        hedef: 'css:' + KP + ' [data-tur="katman-yuz"]',
        metin: 'Katmanlar bölümünde Yüz listesinden başka bir yüz seç. Önizleme hemen değişir.',
        gorev: 'Yüz katmanını değiştir',
        bitti: function () { var n = yeniIfade(); return !!(n && n.katmanlar && n.katmanlar.yuz && n.katmanlar.yuz !== 'yuz-' + n.art); } },
      { id: 'satira-ver', telefonHedef: Tson2('u02-ifadeler','satira-ver','denetci'), telefonMetin: function () { var r = satirBul(), t = r ? kisa(r.b.text) : ''; return (t ? '“' + t + '” satırını seçtim. ' : '') + 'Denetçi\'de Yüz ifadesi\'ne bas ve “' + ifadeAdi() + '” ifadesini seç.'; }, bolum: 'Replik', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: satiriSec,
        hedef: function () {
          var n = yeniIfade();
          if (n && document.querySelector('#menu .ecard')) return 'css:#menu .ecard[data-x="' + n.id + '"]';
          return 'css:[data-dk-panel="denetci"] [data-a="exprPick"]';
        },
        metin: function () { var r = satirBul(), t = r ? kisa(r.b.text) : ''; return (t ? '“' + t + '” satırını seçtim. ' : '') + 'Sağda Yüz ifadesi\'ne bas ve “' + ifadeAdi() + '” ifadesini seç.'; },
        gorev: 'Yeni ifadeyi satıra ver',
        bitti: function () { var r = satirBul(), n = yeniIfade(); return !!(r && n && r.b.face === n.id); } },
      { id: 'oyna', bolum: 'Oyunda gör', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { if (U.view !== 'yaz') git('yaz'); if (U.scene !== S.start) { U.scene = S.start; renderle(); } } catch (e) { } },
        metin: 'Oyna\'ya bas. Oyun baştan başlar.',
        gorev: 'Oyna\'ya bas',
        bitti: function () { return pg('oyna'); } },
      { id: 'gor', telefonMetin: function () { var r = satirBul(), t = r ? kisa(r.b.text) : ''; return 'Ekrana dokunarak ilerle' + (t ? ' ve “' + t + '” satırına gel' : '') + '. Karakter yeni yüzüyle konuşur.'; }, bolum: 'Oyunda gör', kim: 'duman', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 1500,
        metin: function () { var r = satirBul(), t = r ? kisa(r.b.text) : ''; return 'Ekrana tıklayarak ilerle' + (t ? ' ve “' + t + '” satırına gel' : '') + '. Karakter yeni yüzüyle konuşur.'; },
        gorev: 'Yeni yüzü oyunda gör',
        bitti: function () {
          if (taban.goruldu) return true;
          try { var n = yeniIfade(); if (n && document.querySelector('.game .anim[data-ae="' + n.id + '"]')) taban.goruldu = true; } catch (e) { }
          return !!taban.goruldu;
        } }
    ]
  };
})());
