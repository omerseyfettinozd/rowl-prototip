/* V4 Ustalık 10 (DERS-PLANI-V4.md U10, eski d24): sürümlerle güvende çalış. Anlık görüntü al, bir satırı değiştir,
   değişik hâlin de görüntüsünü al, ilk görüntüyü geri yükle. Fark göstermek alıştırmada. Ek pencere: Sürümler. */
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
  var VP = '[data-dk-panel="surumler"]';
  var taban = {};

  var yeniSurumler = function () {
    try { return (S.versions || []).filter(function (v) { return (taban.surumler || []).indexOf(v.id) < 0 && /Elle/.test(v.label || ''); }); } catch (e) { return []; }
  };
  var ilkSurum = function () {
    try { if (taban.ilk) return (S.versions || []).filter(function (v) { return v.id === taban.ilk; })[0] || null; } catch (e) { }
    var l = yeniSurumler(); if (!l.length) return null;
    var en = l[l.length - 1]; /* listeye yenisi başa eklenir: en eskisi sondadır */
    taban.ilk = en.id; return en;
  };
  var satir = function () {
    try {
      var s = S.scenes[S.start]; if (!s) return null;
      if (taban.bid) { var b0 = s.blocks.filter(function (b) { return b.id === taban.bid; })[0]; if (b0) return b0; }
      var b = s.blocks.filter(function (x) { return x.t === 'narr' || x.t === 'line'; })[0] || null;
      if (b) { taban.bid = b.id; taban.metin = String(b.text || ''); }
      return b;
    } catch (e) { return null; }
  };
  var satiriSec = function () {
    try {
      var b = satir(); if (!b) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== S.start || !(U.sel && U.sel.id === b.id)) { U.scene = S.start; U.sel = { k: 'block', id: b.id }; renderle(); }
    } catch (e) { }
  };
  var surumPaneli = function () { try { if (U.view !== 'yaz') git('yaz'); if (!pg('surumler')) DOCK.openPanel('surumler'); } catch (e) { } };
  var degisti = function () { var b = satir(); return !!(b && String(b.text || '') !== taban.metin); };

  return {
    id: 'u10-surumler',
    seviye: 3,
    sira: 10,
    baslik: 'Sürümler: geri dönüş yolu',
    ozet: 'Anlık görüntü al, bir şeyi değiştir ve eski hâle tek tıkla geri dön.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'surumler',
    yardim: { surumler: 'al' },
    kurulum: function () {
      taban = { surumler: (S.versions || []).map(function (v) { return v.id; }) };
      satir();
      git('yaz');
      surumPaneli();
    },
    karsilama: {
      baslik: 'Sürümler',
      metin: 'Projenin anlık görüntüsünü alıp bir değişikliği tek tıkla geri alacaksın. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Anlık görüntü aldın, bir satırı değiştirdin ve eski hâle geri döndün.',
      ipucu: 'Riskli bir değişiklikten önce görüntü almayı alışkanlık yap; otomatik kayıt da arkada görüntü alır.'
    },
    ogrenilenler: ['Anlık görüntü: projenin o anki kopyası', 'Geri yükle eski hâle döner', 'Geri yüklemeden önceki hâl de saklanır'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'İki sürüm arasında neyin değiştiğine bak.',
      gorevler: [
        { metin: 'İki sürümü işaretle ve Farkı göster\'e bas', bitti: function () { if (document.querySelector('.b4-diff')) taban.farkBakildi = true; return !!taban.farkBakildi; } }
      ],
      ipuclari: ['Sürüm satırlarındaki Fark için işaretle düğmesine iki kez (iki satırda) bas, sonra üstte Farkı göster\'e.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Sürüm', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Büyük bir değişiklikten önce projenin fotoğrafını çek. Beğenmezsen o fotoğrafa geri dönersin.' },
      { id: 'al', bolum: 'Sürüm', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: surumPaneli,
        hedef: 'css:' + VP + ' [data-tur="surum-al"]',
        metin: 'Sürümler penceresini açtım. Anlık görüntü al\'a bas.',
        gorev: 'Anlık görüntü al',
        bitti: function () { return !!ilkSurum(); } },
      { id: 'degistir', telefonHedef: Tson2('u10-surumler','degistir','yaz'), bolum: 'Değişiklik', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: satiriSec,
        hedef: function () { var b = satir(); return 'css:.tx[data-keep="t' + (b ? b.id : '') + '"]'; },
        metin: 'Şimdi bu satırı değiştir; örneğin sonuna birkaç sözcük ekle.',
        gorev: 'Satırı değiştir',
        bitti: function () { return degisti(); } },
      { id: 'al2', bolum: 'Değişiklik', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: surumPaneli,
        hedef: 'css:' + VP + ' [data-tur="surum-al"]',
        metin: 'Değişik hâlin de görüntüsünü al. Artık iki fotoğrafın var.',
        gorev: 'İkinci görüntüyü al',
        bitti: function () { return yeniSurumler().length >= 2; } },
      { id: 'yukle', bolum: 'Geri dön', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: surumPaneli,
        hedef: function () {
          if (document.querySelector('.scrim .dlgw [data-x="1"]')) return 'css:.scrim .dlgw [data-x="1"]';
          var v = ilkSurum(); return 'css:' + VP + ' [data-a="b4VerYukle"][data-id="' + (v ? v.id : '') + '"]';
        },
        metin: 'En yeni iki görüntüden alttakini seç; o ilk aldığındır. Geri yükle düğmesine bas ve onayla.',
        gorev: 'İlk görüntüyü geri yükle',
        bitti: function () { var b = satir(); return !!(yeniSurumler().length >= 2 && b && String(b.text || '') === taban.metin); } },
      { id: 'gor', telefonHedef: Tson2('u10-surumler','gor','yaz'), bolum: 'Geri dön', kim: 'duman', poz: 'goster', tur: 'bilgi',
        hazirla: satiriSec,
        hedef: function () { var b = satir(); return 'css:.tx[data-keep="t' + (b ? b.id : '') + '"]'; },
        metin: 'Satır eski hâline döndü. Değiştirdiğin hâl de listede duruyor; istersen ona da dönebilirsin.' }
    ]
  };
})());
