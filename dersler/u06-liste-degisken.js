/* V4 Ustalık 6 (DERS-PLANI-V4.md U6, eski d15): liste değişkeni. Yeni bir liste değişkeni aç, adını ver,
   bir seçeneğe "Listeye ekle" etkisi koy ve oyunda listenin dolduğunu gör. Kalıcı kapsam alıştırmada.
   Ek pencere: Değişkenler (sonda kapanır); Oyna sonda açılır. */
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
  var VP = '[data-dk-panel="degiskenler"]', DP = '[data-dk-panel="denetci"]';
  var taban = {};

  var yeniVar = function () {
    try { return (S.vars || []).filter(function (v) { return (taban.vars || []).indexOf(v.id) < 0; })[0] || null; } catch (e) { return null; }
  };
  var secimBul = function () {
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
          if (b.t === 'choice' && Array.isArray(b.options) && b.options.length) { taban.sid = ids[i]; taban.bid = b.id; return { sid: ids[i], b: b }; }
        }
      }
    } catch (e) { }
    return null;
  };
  var secenek = function () { var r = secimBul(); return r ? r.b.options[0] : null; };
  var opIdx = function () {
    var o = secenek(), v = yeniVar(); if (!o || !Array.isArray(o.ops)) return -1;
    if (v) for (var i = 0; i < o.ops.length; i++) if (o.ops[i] && o.ops[i].var === v.id) return i;
    return o.ops.length > (taban.opSayi || 0) ? o.ops.length - 1 : -1;
  };
  var yeniOp = function () { var o = secenek(), i = opIdx(); return (o && i >= 0) ? o.ops[i] : null; };
  var opAlan = function (k) {
    return function () { var r = secimBul(); return 'css:' + DP + ' [data-a="optOpSet"][data-b="' + (r ? r.b.id : '') + '"][data-i="0"][data-j="' + opIdx() + '"][data-k="' + k + '"]'; };
  };
  var degiskenPaneli = function () { try { if (U.view !== 'yaz') git('yaz'); if (!pg('degiskenler')) DOCK.openPanel('degiskenler'); } catch (e) { } };
  var secimiSec = function () {
    try {
      var r = secimBul(); if (!r) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== r.sid || !(U.sel && U.sel.id === r.b.id)) { U.scene = r.sid; U.sel = { k: 'block', id: r.b.id }; renderle(); }
    } catch (e) { }
  };
  var listeAdi = function () { var v = yeniVar(); return v ? v.name : 'listen'; };
  var secenekAdi = function () { var o = secenek(); return o ? o.text : 'ilk seçenek'; };

  return {
    id: 'u06-liste-degisken',
    seviye: 3,
    sira: 6,
    baslik: 'Liste değişkeni: topladıkların',
    ozet: 'Bir liste değişkeni aç, bir seçimle listeye öğe ekle ve oyunda listenin dolduğunu gör.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'degiskenler',
    yardim: { degiskenler: 'ekle' },
    kurulum: function () {
      taban = { vars: (S.vars || []).map(function (v) { return v.id; }) };
      var o = secenek();
      taban.opSayi = o && Array.isArray(o.ops) ? o.ops.length : 0;
      git('yaz');
      degiskenPaneli();
    },
    karsilama: {
      baslik: 'Liste değişkeni',
      metin: 'Oyuncunun bulduklarını tutan bir liste yapacak ve bir seçimle listeye öğe ekleyeceksin. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Bir liste değişkeni açtın, bir seçimle ona öğe ekledin ve oyunda listenin dolduğunu gördün.',
      ipucu: 'Koşullarda İçerir karşılaştırmasıyla listede bir öğe var mı diye bakabilirsin.'
    },
    ogrenilenler: ['Liste birden çok öğe tutar', 'Listeye ekle etkisi seçimde çalışır', 'Kalıcı değişken yeni oyunda da kalır'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Liste yeni oyunda da dolu kalsın.',
      gorevler: [
        { metin: 'Listenin kapsamını Tüm oyunlar (kalıcı) yap', bitti: function () { var v = yeniVar(); return !!(v && v.kapsam === 'kalici'); } }
      ],
      ipuclari: ['Oyna açıksa önce Kapat\'a bas; Değişkenler penceresi görünür.', 'Değişkenler penceresinde listenin altındaki Bu oyun yazan menüyü aç.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Liste', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Sayı tek bir değer tutar; liste ise oyuncunun bulduğu eşyalar gibi birçok öğe tutar.' },
      { id: 'ekle', bolum: 'Liste', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: degiskenPaneli,
        hedef: 'css:' + VP + ' [data-a="p2VarAdd"]',
        metin: 'Değişkenler penceresini açtım. Ekle\'ye bas.',
        gorev: 'Değişken ekle',
        bitti: function () { return !!yeniVar(); } },
      { id: 'tur', bolum: 'Liste', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: degiskenPaneli,
        hedef: function () {
          if (document.querySelector('#menu .mi[data-i="3"]')) return 'css:#menu .mi[data-i="3"]';
          var v = yeniVar(); return 'css:' + VP + ' [data-p2-var-ctx="' + (v ? v.id : '') + '"] [data-tur="degisken-tur"]';
        },
        metin: 'Yeni değişkenin Sayı yazan tür düğmesine bas ve Liste\'yi seç.',
        gorev: 'Türü Liste yap', gosterim: { eylem: 'sec', metin: 'Liste' },
        bitti: function () { var v = yeniVar(); return !!(v && v.tur === 'list'); } },
      { id: 'ad', bolum: 'Liste', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: degiskenPaneli,
        hedef: function () { var v = yeniVar(); return 'css:' + VP + ' [data-p2-var-ctx="' + (v ? v.id : '') + '"] input.p2-vin'; },
        metin: 'Adını Bulunanlar yap ve alandan çık.',
        gorev: 'Listeye ad ver', gosterim: { eylem: 'yaz', metin: 'Bulunanlar' },
        bitti: function () { var v = yeniVar(); return !!(v && v.name && v.name !== 'Yeni değişken'); } },
      { id: 'etki-ekle', telefonHedef: Tson2('u06-liste-degisken','etki-ekle','denetci'), telefonMetin: function () { return 'Seçimi açtım. Denetçi\'de “' + secenekAdi() + '” seçeneğinde Etki ekle\'ye bas.'; }, bolum: 'Seçim', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: secimiSec,
        hedef: function () { var r = secimBul(); return 'css:' + DP + ' [data-a="optOpAdd"][data-b="' + (r ? r.b.id : '') + '"][data-i="0"]'; },
        metin: function () { return 'Seçimi açtım. “' + secenekAdi() + '” seçeneğinde Etki ekle\'ye bas.'; },
        gorev: 'Seçeneğe etki ekle',
        bitti: function () { var o = secenek(); return !!(o && Array.isArray(o.ops) && (o.ops.length > (taban.opSayi || 0) || opIdx() >= 0)); } },
      { id: 'etki-degisken', telefonHedef: Tson2('u06-liste-degisken','etki-degisken','denetci'), bolum: 'Seçim', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: secimiSec,
        hedef: opAlan('var'),
        metin: function () { var op = yeniOp(), v = yeniVar(); if (op && v && op.var === v.id) return 'Etkide değişken olarak “' + listeAdi() + '” zaten seçili ve işlem Listeye ekle. İleri\'ye bas.'; return 'Yeni etkide değişken olarak “' + listeAdi() + '” listesini seç. İşlem kendiliğinden Listeye ekle olur.'; },
        gorev: 'Listeyi seç',
        bitti: function () { var op = yeniOp(), v = yeniVar(); return !!(op && v && op.var === v.id); } },
      { id: 'etki-deger', telefonHedef: Tson2('u06-liste-degisken','etki-deger','denetci'), bolum: 'Seçim', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: secimiSec,
        hedef: opAlan('value'),
        metin: 'Değer alanına Kibrit yaz ve alandan çık. Bu seçimi yapan oyuncu kibriti bulmuş olur.',
        gorev: 'Eklenecek öğeyi yaz', gosterim: { eylem: 'yaz', metin: 'Kibrit' },
        bitti: function () { var op = yeniOp(); return !!(op && String(op.value || '').trim() && String(op.value) !== '1'); } },
      { id: 'oyna', bolum: 'Oyunda gör', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { if (U.scene !== S.start) { U.scene = S.start; renderle(); } } catch (e) { } },
        metin: 'Oyna\'ya bas. Oyun baştan başlar.',
        gorev: 'Oyna\'ya bas',
        bitti: function () { return pg('oyna'); } },
      { id: 'gor', telefonMetin: function () { return 'İlerle ve “' + secenekAdi() + '” seçeneğini seç. Değişkenler listesinde “' + listeAdi() + '” dolar.'; }, bolum: 'Oyunda gör', kim: 'ayaz', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 1500,
        metin: function () { return 'İlerle ve “' + secenekAdi() + '” seçeneğini seç. Sağdaki Değişkenler\'de “' + listeAdi() + '” dolar.'; },
        gorev: 'Listenin dolduğunu gör',
        bitti: function () {
          if (taban.goruldu) return true;
          try {
            var op = yeniOp(), p = document.querySelector('[data-dk-panel="oyna"]');
            if (op && p && p.innerText.indexOf(String(op.value)) >= 0 && p.innerText.indexOf(listeAdi()) >= 0) taban.goruldu = true;
          } catch (e) { }
          return !!taban.goruldu;
        } }
    ]
  };
})());
