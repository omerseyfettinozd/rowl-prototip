/* V4 Ustalık 11 (DERS-PLANI-V4.md U11, eski d12): hikâyeye yeni dil ekle, ilk satırı çevir, oyunda o dili seçip gör.
   Durum (İncelendi) alıştırmada. Ek pencere: önce Çeviri, Oyna açılmadan kapanır. */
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
  var kapat = function (p) { try { if (pg(p)) DOCK.closePanel(p); } catch (e) { } };
  var CP = '[data-dk-panel="ceviri"]';
  var taban = {};

  var diller = function () { try { return (S.project && Array.isArray(S.project.diller)) ? S.project.diller : []; } catch (e) { return []; } };
  var yeniDil = function () {
    var l = diller().filter(function (d) { return d && (taban.diller || []).indexOf(d.code) < 0; });
    return l.length ? l[l.length - 1] : null;
  };
  var dilAd = function () { var d = yeniDil(); return d ? d.ad : 'yeni dil'; };
  var satir = function () {
    try {
      var s = S.scenes[S.start];
      var b = s && s.blocks.filter(function (x) { return x.t === 'narr' || x.t === 'line'; })[0];
      return b ? { key: S.start + '.' + b.id, b: b } : null;
    } catch (e) { return null; }
  };
  var ceviri = function () {
    try { var r = satir(), d = yeniDil(); if (!r || !d) return ''; var t = S.translations && S.translations[r.key]; return t ? String(t[d.code] || '') : ''; } catch (e) { return ''; }
  };
  var ceviriPaneli = function () { try { if (U.view !== 'yaz') git('yaz'); if (!pg('ceviri')) DOCK.openPanel('ceviri'); } catch (e) { } };
  var oyunDili = function () { try { return window._rowlDil || ''; } catch (e) { return ''; } };

  return {
    id: 'u11-ceviri',
    seviye: 3,
    sira: 11,
    baslik: 'Çeviri: hikâyen başka dilde',
    ozet: 'Yeni bir dil ekle, ilk satırı çevir ve oyunda o dili seçip gör.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'ceviri',
    yardim: { ceviri: 'dil-ekle', 'onizleme-oyun': 'dil' },
    kurulum: function () {
      try { if (!S.project.diller) diller(); } catch (e) { }
      taban = { diller: diller().map(function (d) { return d.code; }), oyunDili: oyunDili() };
      git('yaz');
      ceviriPaneli();
    },
    karsilama: {
      baslik: 'Çeviri',
      metin: 'Hikâyene yeni bir dil ekleyip bir satırını çevirecek ve oyunda o dilde göreceksin. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Hikâyene yeni bir dil ekledin, bir satırı çevirdin ve oyunda o dilde gördün.',
      ipucu: 'Çevirileri gözden geçirince satırın durumunu İncelendi yap; Çeviri penceresi eksikleri de gösterir.'
    },
    ogrenilenler: ['Dil ekle yeni bir hedef dil açar', 'Her satırın çevirisi Çeviri penceresinde yazılır', 'Oyuncu dili oyunun Ayarlar ekranından seçer'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Oyunun dilini yeniden Türkçe yap.',
      gorevler: [
        { metin: 'Ayarlar\'dan dili Türkçe seç', bitti: function () { return oyunDili() === 'tr'; } }
      ],
      ipuclari: ['Oyundaki Ayarlar düğmesine bas, Dil listesinden Türkçe (kaynak) seç.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Dil', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Çeviri, hikâyeni başka dilleri konuşan oyunculara açar. Her satırın her dil için ayrı bir karşılığı olur.' },
      { id: 'dil-ekle', bolum: 'Dil', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: ceviriPaneli,
        hedef: 'css:' + CP + ' [data-tur="ceviri-dil-ekle"]',
        metin: 'Çeviri penceresini açtım. Dil ekle\'ye bas.',
        gorev: 'Yeni dil ekle',
        bitti: function () { return !!yeniDil(); } },
      { id: 'yaz', bolum: 'Çeviri', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: function () {
          ceviriPaneli();
          try { var d = yeniDil(), sel = document.querySelector(CP + ' [data-tur="ceviri-hedef-dil"]'); if (d && sel && sel.value !== d.code) P2.onTrLang(d.code); } catch (e) { }
        },
        hedef: function () { var r = satir(); return 'css:' + CP + ' [data-p2-tr-key="' + (r ? r.key : '') + '"] input.p2-vin'; },
        metin: function () { return 'İlk satırın ' + dilAd() + ' karşılığını yaz. Bilmiyorsan birkaç sözcük de olur.'; },
        gorev: 'İlk satırı çevir',
        ipucu: 'Renk gibi etiketler varsa onları olduğu gibi bırak, yalnız sözcükleri çevir.',
        bitti: function () { return ceviri().trim().length >= 3; } },
      { id: 'oyna', bolum: 'Oyunda gör', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { kapat('ceviri'); try { if (U.view !== 'yaz') git('yaz'); if (U.scene !== S.start) { U.scene = S.start; renderle(); } } catch (e) { } },
        metin: 'Çeviri penceresini kapattım. Oyna\'ya bas.',
        gorev: 'Oyna\'ya bas',
        bitti: function () { return pg('oyna'); } },
      { id: 'ayarlar', telefonMetin: 'Oyunun köşesindeki … düğmesine, sonra Ayarlar\'a bas. Oyuncu dili orada seçer.', telefonHedef: Tgm('.game [data-a="oyOpenSub"][data-sub="settings"]'), bolum: 'Oyunda gör', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:.game [data-a="oyOpenSub"][data-sub="settings"]', yer: 'alt',
        metin: 'Oyunun Ayarlar düğmesine bas. Oyuncu dili orada seçer.',
        gorev: 'Ayarlar\'ı aç',
        bitti: function () { try { return OY.screen === 'settings' || oyunDili() === (yeniDil() || {}).code; } catch (e) { return false; } } },
      { id: 'dil', bolum: 'Oyunda gör', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:.game [data-tur="oyun-dili"]',
        metin: function () { return 'Dil listesinden ' + dilAd() + ' seç.'; },
        gorev: 'Oyun dilini değiştir',
        bitti: function () { var d = yeniDil(); return !!(d && oyunDili() === d.code); } },
      { id: 'geri', bolum: 'Oyunda gör', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:.game [data-a="oyCloseSub"]',
        metin: 'Geri\'ye bas ve oyuna dön. İlk satır artık senin çevirinle görünür.',
        gorev: 'Oyuna dön',
        bitti: function () { try { return OY.screen !== 'settings'; } catch (e) { return false; } } },
      { id: 'gor', bolum: 'Oyunda gör', kim: 'duman', poz: 'goster', hedef: 'css:.game', tur: 'bilgi',
        metin: 'Çevrilen satır yeni dilde, çevrilmeyen satırlar Türkçe kalır. Eksikleri Çeviri penceresi gösterir.' }
    ]
  };
})());
