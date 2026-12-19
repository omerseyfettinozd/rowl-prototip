/* V4 Orta 2 (DERS-PLANI-V4.md O2): Sahne kipinde nesne koy, taşı, boyutla, oynat. Ek pencere yok (kip değişir, sonda Yaz'a dönülür). */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tgm = function (sel) { return function () { return Tq(sel) ? 'css:' + sel : 'css:.game [data-a="oyQmenu"]'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var taban = {};
  var ikinciSahne = function () {
    try {
      var s = S.scenes[S.start];
      var g = s && s.blocks ? s.blocks.filter(function (b) { return b.t === 'jump' && b.to && S.scenes[b.to]; })[0] : null;
      if (g) return g.to;
      var ids = Object.keys(S.scenes).filter(function (id) { return id !== S.start; });
      return ids[0] || S.start;
    } catch (e) { return null; }
  };
  var calisma = function () { if (!taban.sahne || !S.scenes[taban.sahne]) taban.sahne = ikinciSahne(); return taban.sahne; };
  var nesneler = function () { try { var s = S.scenes[calisma()]; return (s && s.objs) || []; } catch (e) { return []; } };
  /* Dersin eklediği metin nesnesi: kurulumda olmayan ilk metin nesnesi. */
  var yeniMetin = function () {
    var l = nesneler();
    for (var i = 0; i < l.length; i++) {
      var o = l[i];
      if ((taban.ids || []).indexOf(o.id) < 0 && o.comps && o.comps.some(function (c) { return c.t === 'metin'; })) return o;
    }
    return null;
  };
  var yeniMetinler = function () { return nesneler().filter(function (o) { return (taban.ids || []).indexOf(o.id) < 0 && metinComp(o); }); };
  var metinComp = function (o) { return o && o.comps ? o.comps.filter(function (c) { return c.t === 'metin'; })[0] : null; };
  var sahnede = function () {
    try {
      if (U.view !== 'sahne') git('sahne');
      if (U.scene !== calisma()) { U.scene = calisma(); renderle(); }
      if (U.stagePlay && typeof A !== 'undefined' && A.stageEdit) A.stageEdit();
    } catch (e) { }
  };
  var secili = function () {
    sahnede();
    try { var o = yeniMetin(); if (o && U.obj !== o.id) { U.obj = o.id; U.sahneInspTab = 'obj'; renderle(); } } catch (e) { }
  };
  return {
    id: 'o02-sahne',
    seviye: 2,
    sira: 2,
    baslik: 'Sahneyi düzenle',
    ozet: 'Sahne kipinde ekrana bir yazı koy, yerini ve boyunu ayarla, sonra oynatıp gör.',
    sure: 6,
    proje: 'hikaye',
    yardim: { nesneler: 'nesne-ekle', 'sahne-tuval': 'tanit' },
    kurulum: function () {
      taban = {}; calisma();
      try { taban.ids = nesneler().map(function (o) { return o.id; }); } catch (e) { taban.ids = []; }
      try { U.obj = null; if (U.stagePlay && A.stageEdit) A.stageEdit(); } catch (e) { }
      git('yaz');
      try { U.scene = calisma(); renderle(); } catch (e) { }
    },
    karsilama: {
      baslik: 'Sahneyi düzenle',
      metin: 'Yaz kipinde ne söyleneceğini yazdın. Şimdi ekranda neyin nerede duracağını ayarlayacağız. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Sahneye bir yazı koydun, yerini ve boyunu ayarladın, sonra sahneyi oynattın.',
      ipucu: 'Nesne listesinde alttaki nesne ekranda üste çizilir; sırayı, satırı sürükleyerek değiştirirsin.'
    },
    ogrenilenler: ['Sahne kipi: ekranın yerleşimi', 'Nesne eklemek ve yazısını değiştirmek', 'Sürükleyerek taşımak, Denetçi\'de boyutlamak', 'Sahneyi yerinde oynatmak'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Aynı sahneye ikinci bir yazı ekle ve onu ekranın altına taşı.',
      gorevler: [
        {
          metin: 'İkinci bir metin nesnesi ekle', bitti: function () { return yeniMetinler().length >= 2; }
        },
        {
          metin: 'Onu ekranın alt yarısına taşı', bitti: function () { var l = yeniMetinler(); return l.length >= 2 && l.slice(1).some(function (o) { return o.y >= 50; }); }
        }
      ],
      ipuclari: ['Nesne ekle düğmesinden Metin\'i seç, sonra sahnede aşağı sürükle.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Sahne kipi', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Yaz kipi hikâyenin sözlerini tutar. Sahne kipi ise ekranda neyin nerede durduğunu.' },
      { id: 'kip', telefonMetin: function () { var s = S.scenes[calisma()]; return 'Alttaki Sahne sekmesine bas. ' + (s ? s.title : 'Bu') + ' sahnesinin ekranı açılır.'; }, bolum: 'Sahne kipi', kim: 'ayaz', poz: 'goster', hedef: 'kip-sahne', tur: 'eylem',
        hazirla: function () { try { if (U.view === 'yaz' && U.scene !== calisma()) { U.scene = calisma(); renderle(); } } catch (e) { } },
        metin: function () { var s = S.scenes[calisma()]; return 'Üstteki Sahne sekmesine bas. ' + (s ? s.title : 'Bu') + ' sahnesinin ekranı açılır.'; },
        gorev: 'Sahne kipine geç',
        bitti: function () { try { return U.view === 'sahne'; } catch (e) { return false; } } },
      { id: 'tanit', telefonMetin: 'Burada oyuncunun göreceği ekran var. Nesne listesi ve ayarlar panel başlığından açılır.', bolum: 'Sahne kipi', kim: 'duman', poz: 'anlat', hedef: 'sahne-tuval', tur: 'bilgi',
        hazirla: sahnede,
        metin: 'Ortada oyuncunun göreceği ekran var. Solda nesne listesi, sağda seçili nesnenin ayarları durur.' },
      { id: 'nesne-ekle', telefonMetin: 'Alttaki Nesne ekle düğmesine bas ve listeden Metin\'i seç.', telefonHedef: 'css:.dk-actbar [data-a="objAdd"]', bolum: 'Nesne', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-dk-panel="nesneler"] [data-a="objAdd"]', tur: 'eylem',
        hazirla: sahnede,
        metin: 'Nesne ekle düğmesine bas ve listeden Metin\'i seç.',
        gorev: 'Bir metin nesnesi ekle', gosterim: { eylem: 'sec', metin: 'Metin' },
        ipucu: { kim: 'duman', metin: 'Listede alttaki nesne ekranda üstte çizilir.' },
        bitti: function () { return !!yeniMetin(); } },
      { id: 'metin-yaz', telefonMetin: 'Denetçi\'deki yazı kutusuna Kulenin tepesi yaz. Ekrandaki yazı hemen değişir.', telefonHedef: Tson('css:[data-dk-panel="denetci"] textarea','denetci'), bolum: 'Nesne', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-dk-panel="denetci"] textarea', tur: 'eylem',
        hazirla: secili,
        metin: 'Sağdaki yazı kutusuna Kulenin tepesi yaz. Ekrandaki yazı hemen değişir.',
        gorev: 'Yazıyı değiştir', gosterim: { eylem: 'yaz', metin: 'Kulenin tepesi' },
        bitti: function () { var c = metinComp(yeniMetin()); return !!(c && String(c.text || '').trim() && c.text !== 'Yeni metin'); } },
      { id: 'tasi', telefonMetin: 'Panel başlığından Sahne\'yi aç ve yazıyı parmağınla tutup ekranın sol üstüne taşı.', telefonGorev: 'Yazıyı taşı', telefonHedef: Tson(function () { var o = yeniMetin(); return o ? 'css:#stage .ob[data-o="' + o.id + '"]' : 'sahne-tuval'; },'sahne','Sahne'), bolum: 'Yerleşim', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: secili,
        hedef: function () { var o = yeniMetin(); return o ? 'css:#stage .ob[data-o="' + o.id + '"]' : 'sahne-tuval'; },
        metin: 'Yazıyı sürükleyip ekranın sol üstüne taşı.',
        gorev: 'Yazıyı sürükleyerek taşı',
        bitti: function () { var o = yeniMetin(); return !!(o && (Math.abs(o.x - 50) > 4 || Math.abs(o.y - 20) > 4)); } },
      { id: 'boyut', telefonMetin: 'Denetçi\'deki Büyüklük kaydırıcısını sağa çek. Yazı ekranda büyür.', telefonHedef: Tson('css:[data-dk-panel="denetci"] input[onchange*="size"]','denetci'), bolum: 'Yerleşim', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-dk-panel="denetci"] input[onchange*="size"]', tur: 'eylem',
        hazirla: secili,
        metin: 'Sağdaki Büyüklük kaydırıcısını sağa çek. Yazı ekranda büyür.',
        gorev: 'Yazıyı büyüt',
        bitti: function () { var c = metinComp(yeniMetin()); return !!(c && Number(c.size) !== 5); } },
      { id: 'oynat', telefonMetin: 'Alttaki Düzenle/Oyna düğmesine bas. Sahne burada, olduğu yerde oynar.', telefonHedef: 'css:.dk-actbar [data-a="stagePlay"]', bolum: 'Dene', kim: 'duman', poz: 'goster', hedef: 'css:[data-dk-panel="sahne"] [data-a="stagePlay"]', tur: 'eylem',
        hazirla: function () { sahnede(); },
        metin: 'Sahnenin üstündeki Oyna\'ya bas. Sahne burada, olduğu yerde oynar.',
        gorev: 'Sahneyi oynat',
        bitti: function () { try { return !!U.stagePlay; } catch (e) { return false; } } },
      { id: 'yaza-don', telefonMetin: 'Yazdığın metin oyunda görünüyor. Alttaki Yaz sekmesiyle yazmaya dön.', bolum: 'Dene', kim: 'ayaz', poz: 'sevin', hedef: 'kip-yaz', tur: 'eylem',
        metin: 'Yazdığın metin oyunda görünüyor. Üstteki Yaz sekmesiyle yazmaya dön.',
        gorev: 'Yaz kipine dön',
        bitti: function () { try { return U.view === 'yaz'; } catch (e) { return false; } } }
    ]
  };
})());
