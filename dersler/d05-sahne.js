(function () {
  'use strict';

  var Y = function () { try { return (window.TUR && window.TUR.yardim) || {}; } catch (e) { return {}; } };
  var bas = { objIds: [], karComps: 0, parX: 100, karX: null, karY: null, karW: null, bg: null, enter: 'yok', dersNesneId: null };
  var baslangic = {};

  var gitGuvenli = function (v) {
    var y = Y();
    try { if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } } catch (e) { }
    try { if (typeof y.git === 'function') { y.git(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var dogrudanGit = function (v) {
    try { if (typeof go === 'function') { go(v); return; } } catch (e) { }
    gitGuvenli(v);
  };
  var panelAc2 = function (ad) {
    var y = Y();
    try { if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
    renderle();
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var panelGorunur2 = function (id) {
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(id); } catch (e) { }
    try { return !!(window.DOCK && window.DOCK.panelGorunur && window.DOCK.panelGorunur(id)); } catch (e) { return false; }
  };

  var ilkSahneId = function () {
    try { var y = Y(); var s = typeof y.ilkSahne === 'function' ? y.ilkSahne() : null; if (s && s.id) return s.id; } catch (e) { }
    try { return (S.start && S.scenes[S.start]) ? S.start : (Object.keys(S.scenes || {})[0] || null); } catch (e) { return null; }
  };
  var sahneById = function (id) {
    try { return (typeof S !== 'undefined' && S.scenes && S.scenes[id]) || null; } catch (e) { return null; }
  };
  var ilkSahne = function () { var id = ilkSahneId(); return id ? sahneById(id) : null; };
  var objsFn = function () {
    var id = ilkSahneId();
    try { if (typeof ensureObjs === 'function' && id) { var l = ensureObjs(id); if (Array.isArray(l)) return l; } } catch (e) { }
    try { var s = id ? sahneById(id) : null; return (s && Array.isArray(s.objs)) ? s.objs : []; } catch (e) { return []; }
  };
  var objById2 = function (id) {
    var l = objsFn();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  };
  var bgObj = function () {
    var l = objsFn();
    for (var i = 0; i < l.length; i++) if (l[i].comps && l[i].comps.some(function (c) { return c.t === 'resim' && c.bg; })) return l[i];
    return null;
  };
  var karakterObj = function () {
    var l = objsFn(), i, o;
    for (i = 0; i < l.length; i++) if (l[i].id === 'dr2-karakter') return l[i];
    for (i = 0; i < l.length; i++) { o = l[i]; if (o.comps && o.comps.some(function (c) { return c.t === 'karakter'; })) return o; }
    return null;
  };
  var bolumObj = function () {
    var l = objsFn(), i;
    for (i = 0; i < l.length; i++) if (l[i].id === 'dr2-bolum') return l[i];
    for (i = 0; i < l.length; i++) if (l[i].hidden && l[i].comps && l[i].comps.some(function (c) { return c.t === 'metin'; })) return l[i];
    return null;
  };
  var yeniNesne = function () {
    var l = objsFn(), i;
    if (bas.dersNesneId) { var f = objById2(bas.dersNesneId); if (f) return f; }
    for (i = 0; i < l.length; i++) {
      if (bas.objIds.indexOf(l[i].id) < 0) { bas.dersNesneId = l[i].id; return l[i]; }
    }
    return null;
  };
  var bgComp = function () {
    var o = bgObj();
    if (!o || !Array.isArray(o.comps)) return null;
    for (var i = 0; i < o.comps.length; i++) if (o.comps[i].t === 'resim' && o.comps[i].bg) return o.comps[i];
    return null;
  };
  var fxNorm = { effect: 'yok', duration: 0.6, direction: 'sag' };

  var nesneSec = function (id, panel) {
    try {
      var sid = ilkSahneId();
      if (sid) U.scene = sid;
      U.obj = id;
      U.sahneInspTab = 'obj';
    } catch (e) { }
    dogrudanGit('sahne');
    if (panel) panelAc2(panel);
    renderle();
    try {
      var sid2 = ilkSahneId();
      if (sid2) U.scene = sid2;
      U.obj = id;
      U.sahneInspTab = 'obj';
    } catch (e) { }
    renderle();
  };
  var sahnePanel = function (panel) {
    try {
      var sid = ilkSahneId();
      if (sid) U.scene = sid;
      if (typeof A !== 'undefined' && A && typeof A.stageEdit === 'function' && U.stagePlay) A.stageEdit();
    } catch (e) { }
    dogrudanGit('sahne');
    panelAc2(panel || 'nesneler');
    renderle();
  };
  var karSecDenetci = function () { var o = karakterObj(); if (o) nesneSec(o.id, 'denetci'); };
  var bgSecDenetci = function () { var o = bgObj(); if (o) nesneSec(o.id, 'denetci'); };

  function kurulumFn() {
    var notlar = [];
    try {
      var id = ilkSahneId();
      var sc = id ? sahneById(id) : null;
      if (!sc) return undefined;
      try { if (typeof ensureObjs === 'function') ensureObjs(id); } catch (e) { }
      if (!Array.isArray(sc.objs)) sc.objs = [];
      var satirSayi = Array.isArray(sc.blocks) ? sc.blocks.length : 0;
      if (!karakterObj()) {
        var charId = null;
        try { var y = Y(); var k = typeof y.ilkKarakter === 'function' ? y.ilkKarakter() : null; if (k && k.id) charId = k.id; } catch (e) { }
        if (!charId) { try { charId = Object.keys(S.characters || {})[0] || null; } catch (e) { } }
        if (charId && S.characters[charId]) {
          sc.objs.push({
            id: 'dr2-karakter', name: S.characters[charId].name || 'Karakter', x: 70, y: 90, w: 30,
            vis: satirSayi >= 2 ? { k: 'from', n: 2 } : { k: 'hep' },
            comps: [{ t: 'karakter', char: charId }],
            enter: JSON.parse(JSON.stringify(fxNorm)), exit: JSON.parse(JSON.stringify(fxNorm))
          });
          notlar.push('Sahnene, karakterinin bir nesnesini ekledim.');
        }
      }
      if (!bolumObj()) {
        sc.objs.push({
          id: 'dr2-bolum', name: 'Bölüm adı', x: 50, y: 14, w: 40, hidden: true,
          comps: [{ t: 'metin', text: 'I. Başlangıç', size: 6 }],
          enter: JSON.parse(JSON.stringify(fxNorm)), exit: JSON.parse(JSON.stringify(fxNorm))
        });
        notlar.push('Gizli bir Bölüm adı nesnesi ekledim.');
      }
      try {
        if (typeof U !== 'undefined') { U.scene = id; U.sel = { k: 'scene', id: id }; }
      } catch (e) { }
    } catch (e) { }
    try {
      var l = objsFn();
      bas.objIds = l.map(function (o) { return o.id; });
      bas.dersNesneId = null;
      var o = karakterObj();
      bas.karComps = o && Array.isArray(o.comps) ? o.comps.length : 0;
      bas.karX = o ? o.x : null;
      bas.karY = o ? o.y : null;
      bas.karW = o ? o.w : null;
      bas.enter = (o && o.enter && o.enter.effect) ? o.enter.effect : 'yok';
      bas.bg = sc ? sc.bg : null;
      var bc = bgComp();
      bas.parX = (bc && typeof bc.parX === 'number') ? bc.parX : 100;
    } catch (e) { }
    return notlar.length ? notlar.join(' ') : undefined;
  }

  var alistirmaSnap = function () {
    if (baslangic.snap) return baslangic.snap;
    var snap = { ids: [], compsToplam: 0, vis: {}, enter: {} };
    try {
      objsFn().forEach(function (o) {
        snap.ids.push(o.id);
        snap.compsToplam += Array.isArray(o.comps) ? o.comps.length : 0;
        snap.vis[o.id] = o.vis ? (o.vis.k + ':' + (o.vis.n || '')) : 'hep';
        snap.enter[o.id] = (o.enter && o.enter.effect) || 'yok';
      });
    } catch (e) { }
    baslangic.snap = snap;
    return snap;
  };

  (window.ROWL_DERSLER = window.ROWL_DERSLER || []).push({
    id: 'd05-sahne',
    seviye: 2,
    sira: 5,
    baslik: 'Sahne kipi: nesneler ve yerleşim',
    ozet: 'Sahneye nesneler ekle, yerleştir ve katman düzenini kur.',
    sure: 9,
    proje: 'hikaye',
    kapsam: ['HK-02', 'HK-03', 'ED-06', 'ED-07', 'ED-08', 'ED-22', 'ED-23', 'EK-07', 'OY-43', 'OY-44'],
    yardim: { nesneler: 'nesneler-paneli', denetci: 'nesneyi-tasi', 'onizleme-oyun': 'oyunu-ac' },
    gerekli: function () {
      var eksik = [];
      try { if (!karakterObj()) eksik.push('sahnede bir karakter nesnesi'); } catch (e) { }
      return eksik;
    },
    kurulum: kurulumFn,
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Sahmeni yardımsız büyüt: bir nesne ekle, bir nesnenin görünme zamanını değiştir, birine de bileşen ya da giriş efekti ver.',
      gorevler: [
        {
          metin: 'Sahneye bir nesne daha ekle',
          bitti: function () {
            var snap = alistirmaSnap();
            return objsFn().some(function (o) { return snap.ids.indexOf(o.id) < 0; });
          }
        },
        {
          metin: 'Bir nesnenin görünme zamanını değiştir',
          bitti: function () {
            var snap = alistirmaSnap();
            return objsFn().some(function (o) {
              if (snap.ids.indexOf(o.id) < 0) return false;
              var cur = o.vis ? (o.vis.k + ':' + (o.vis.n || '')) : 'hep';
              return cur !== snap.vis[o.id];
            });
          }
        },
        {
          metin: 'Bir nesneye bileşen ekle ya da giriş efektini değiştir',
          bitti: function () {
            var snap = alistirmaSnap(), toplam = 0, efektDegisti = false;
            objsFn().forEach(function (o) {
              toplam += Array.isArray(o.comps) ? o.comps.length : 0;
              if (snap.ids.indexOf(o.id) >= 0 && ((o.enter && o.enter.effect) || 'yok') !== snap.enter[o.id]) efektDegisti = true;
            });
            return toplam > snap.compsToplam || efektDegisti;
          }
        }
      ],
      ipuclari: [
        'Nesne ekle düğmesinden bir tür seç.',
        'Nesneyi seç, Denetçi’de Ne zaman görünsün alanını değiştir.',
        'Bileşen ekle düğmesi Denetçi’nin altındadır; giriş efekti de orada.'
      ]
    },
    karsilama: {
      baslik: 'Sahne kipi: nesneler ve yerleşim',
      metin: 'Kendi sahneni açacak, karakterini taşıyacak, arka planına paralaks verecek ve giriş efekti ekleyeceksin. Yaklaşık 9 dakika sürer.'
    },
    bitis: {
      metin: 'Nesnelerle çalıştın, karakterini taşıdın, bileşen ve paralaks ekledin, giriş efekti verdin ve sahmeni oyunda gördün.',
      ipucu: 'Bir sonraki adım: Ses ve müzik. Kamera ve ekran efektleri güzelleştirme dersinde.'
    },
    ogrenilenler: [
      'Sahne kipinde nesne seçme, taşıma, canlı önizleme ve boyutlandırma',
      'Hiyerarşi paneli, katman sırası ve görünürlük',
      'Nesne ekleme ve bileşen ekleme',
      'Arka plan ve paralaks ayarı',
      'Nesne giriş ve çıkış efekti',
      'Sahneni oyunda görme'
    ],
    adimlar: [
      {
        id: 'sahne-kip-bilgi', bolum: 'Tanış', kim: 'ayaz', poz: 'anlat', hedef: 'kip-sahne', tur: 'bilgi',
        metin: 'Sahne kipi, oyuncunun göreceği ekranı düzenler. Buradaki her şey bir nesnedir: arka plan, karakterler ve yazılar nesne olarak durur. Tuval, Nesneler listesi ve Denetçi birlikte sahne düzenleme alanını kurar.',
        hazirla: function () { gitGuvenli('yaz'); }
      },
      {
        id: 'sahne-kipine-gec', bolum: 'Tanış', kim: 'duman', poz: 'goster', hedef: 'kip-sahne', tur: 'eylem',
        metin: 'Sahne kipine geçelim. Buradan itibaren oyunun görsel düzenlemesini yapacaksın.',
        gorev: 'Sahne kipine geç',
        hazirla: function () { gitGuvenli('yaz'); },
        bitti: function () {
          try { var y = Y(); return typeof y.hedefBul === 'function' ? !!y.hedefBul('sahne-tuval') : false; } catch (e) { return false; }
        }
      },
      {
        id: 'nesneler-paneli', bolum: 'Nesneler', kim: 'ayaz', poz: 'anlat', hedef: 'css:.otree', tur: 'bilgi',
        metin: 'Nesneler paneli listedeki her nesneyi gösterir. Girinti, nesnenin başka bir nesnenin içinde olduğunu söyler; göz düğmesi gizler ya da gösterir.',
        telefonMetin: 'Nesneler paneli her nesneyi listeler. Girinti içinde olmayı gösterir, göz düğmesi gizler ya da gösterir.',
        hazirla: function () { sahnePanel('nesneler'); }
      },
      {
        id: 'karakter-nesnesini-sec', bolum: 'Nesneler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Önce karakterinin nesnesini seçelim. Listedeki adına dokununca seçimi ve özellikleri Denetçi’de görünür.',
        gorev: 'Karakter nesnesini seç',
        ipucu: { kim: 'duman', metin: 'Kilitli nesneler sahnede kaymaz; kilidi satır menüsünden açabilirsin.' },
        hedef: function () {
          var o = karakterObj();
          return o ? 'css:.orow[data-o="' + o.id + '"] .onm' : 'css:.otree';
        },
        hazirla: function () { sahnePanel('nesneler'); },
        bitti: function () { var o = karakterObj(); try { return !!(o && typeof U !== 'undefined' && U.obj === o.id); } catch (e) { return false; } }
      },
      {
        id: 'nesne-ekle', bolum: 'Nesneler', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-dk-panel="nesneler"] [data-a="objAdd"]', tur: 'eylem',
        metin: 'Sahneye kendi nesneni ekle. Nesne ekle düğmesinden bir Metin nesnesi seç.',
        gorev: 'Bir metin nesnesi ekle',
        gosterim: { eylem: 'sec', metin: 'Metin' },
        ipucu: { kim: 'duman', metin: 'Boş nesne bir gruptur; içine sürüklediğin nesneler onunla birlikte taşınır.' },
        hazirla: function () { sahnePanel('nesneler'); },
        bitti: function () { return !!yeniNesne(); }
      },
      {
        id: 'katman-sirasi', bolum: 'Nesneler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Listedeki sıra, sahnedeki üst üste binme sırasıdır. Bölüm adı satırını karakterin üstüne sürükleyip sırasını değiştir.',
        gorev: 'Bölüm adı satırını karakterin üstüne sürükle',
        telefondaAtla: true,
        hedef: function () {
          var o = bolumObj();
          return o ? 'css:.orow[data-o="' + o.id + '"]' : 'css:.otree';
        },
        gosterim: {
          eylem: 'surukle', hedef2: function () {
            var o = karakterObj();
            return o ? 'css:.orow[data-o="' + o.id + '"]' : 'css:.otree';
          }
        },
        hazirla: function () { sahnePanel('nesneler'); },
        bitti: function () {
          var l = objsFn(), k = karakterObj(), b = bolumObj();
          if (!k || !b) return false;
          var ik = -1, ib = -1, i;
          for (i = 0; i < l.length; i++) { if (l[i].id === k.id) ik = i; if (l[i].id === b.id) ib = i; }
          return ik >= 0 && ib >= 0 && ib < ik;
        }
      },
      {
        id: 'nesneyi-tasi', bolum: 'Yerleştir', kim: 'duman', poz: 'goster', hedef: 'css:input[data-k="X"]', tur: 'eylem',
        metin: 'Karakteri sahnede sürükleyerek de taşıyabilirsin. Burada X alanına yeni bir değer yazıp alandan çık; örneğin 62. Tuval bunu anında gösterir.',
        gorev: 'Karakteri X alanından taşı',
        gosterim: { eylem: 'yaz', metin: '62' },
        ipucu: { kim: 'duman', metin: 'Kısayol: nesne seçiliyken ok tuşlarıyla da taşıyabilirsin; Shift hızlı taşır.' },
        hazirla: karSecDenetci,
        bitti: function () {
          var o = karakterObj();
          return !!(o && (o.x !== bas.karX || o.y !== bas.karY));
        }
      },
      {
        id: 'nesne-boyutu', bolum: 'Yerleştir', kim: 'ayaz', poz: 'goster', hedef: 'css:input[data-k="Genişlik"]', tur: 'eylem',
        metin: 'Boyutu Denetçi’den de ayarlayabilirsin. Genişliği değiştirip sahnede nasıl göründüğüne bak.',
        gorev: 'Karakterin genişliğini değiştir',
        gosterim: { eylem: 'yaz', metin: '38' },
        ipucu: { kim: 'duman', metin: 'Sahnede kenar tutamacını sürüklemek de genişliği değiştirir.' },
        hazirla: karSecDenetci,
        bitti: function () { var o = karakterObj(); return !!(o && o.w !== bas.karW); }
      },
      {
        id: 'bolum-adini-goster', bolum: 'Yerleştir', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Bölüm adı gizli duruyor. Göz düğmesine basıp sahnede görünür yapalım.',
        gorev: 'Bölüm adını göster (göz düğmesi)',
        hedef: function () {
          var o = bolumObj();
          return o ? 'css:.orow[data-o="' + o.id + '"] .oeye' : 'css:.otree .oeye';
        },
        hazirla: function () { sahnePanel('nesneler'); },
        bitti: function () { var o = bolumObj(); return !!(o && !o.hidden); }
      },
      {
        id: 'gorunme-zamani', bolum: 'Yerleştir', kim: 'ayaz', poz: 'goster', hedef: 'css:.vis-row select.field', tur: 'eylem',
        metin: 'Nesneler belli bir satırdan itibaren de görünebilir. Karakter için bunu Sahne boyunca yapalım; satırdan itibaren ve satıra kadar seçenekleri de var.',
        gorev: 'Karakterin görünme zamanını Sahne boyunca yap',
        gosterim: { eylem: 'sec', metin: 'Sahne boyunca' },
        hazirla: karSecDenetci,
        bitti: function () { var o = karakterObj(); return !!(o && (!o.vis || o.vis.k === 'hep')); }
      },
      {
        id: 'bilesen-ekle', bolum: 'Bileşenler', kim: 'ayaz', poz: 'goster', hedef: 'nesne-bilesen-ekle', tur: 'eylem',
        metin: 'Nesneye davranışını bileşenler verir. Bileşen ekle düğmesinden, karakterde olmayan Resim bileşenini seç.',
        gorev: 'Karakter nesnesine Resim bileşeni ekle',
        gosterim: { eylem: 'sec', metin: 'Resim' },
        hazirla: karSecDenetci,
        bitti: function () { var o = karakterObj(); return !!(o && Array.isArray(o.comps) && o.comps.length > bas.karComps); }
      },
      {
        id: 'arka-plan-degistir', bolum: 'Bileşenler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Arka plan da bir nesnedir. Onu seçtim; Resim seçicisinden kasaba akşamı görselini seç, sahnenin havası değişsin.',
        gorev: 'Arka planı Kasaba akşamı yap',
        gosterim: {
          eylem: 'sec', metin: function () {
            try {
              var a = (S.assets || []).filter(function (x) { return x.art === 'town'; })[0];
              return a ? String(a.name || '') : '';
            } catch (e) { return ''; }
          }
        },
        hedef: 'css:.comp .cb select.field',
        hazirla: bgSecDenetci,
        bitti: function () {
          var s = ilkSahne();
          return !!(s && (s.bg !== bas.bg || s.bgUrl));
        }
      },
      {
        id: 'paralaks', bolum: 'Bileşenler', kim: 'duman', poz: 'goster', hedef: 'paralaks', tur: 'eylem',
        metin: 'Paralaks X’i değiştir; örneğin 60 yaz. Kamera kayarken arka plan öndekinden yavaş ya da hızlı kayar, %100 önle aynı hız demektir.',
        gorev: 'Paralaks X değerini değiştir',
        gosterim: { eylem: 'yaz', metin: '60' },
        hazirla: bgSecDenetci,
        bitti: function () {
          var c = bgComp();
          return !!(c && typeof c.parX === 'number' && c.parX !== bas.parX);
        }
      },
      {
        id: 'giris-efekti', bolum: 'Bileşenler', kim: 'ayaz', poz: 'goster', hedef: 'nesne-giris-efekti', tur: 'eylem',
        metin: 'Karakter nesnesinde Görünürken efekti seç; örneğin Çapraz solma. Nesne sahneye bu efektle girer.',
        gorev: 'Karaktere bir giriş efekti ver',
        gosterim: { eylem: 'sec', metin: 'Çapraz solma' },
        hazirla: karSecDenetci,
        bitti: function () {
          var o = karakterObj();
          return !!(o && o.enter && o.enter.effect && o.enter.effect !== 'yok' && o.enter.effect !== bas.enter);
        }
      },
      {
        id: 'cikis-efekti', bolum: 'Bileşenler', kim: 'ayaz', poz: 'anlat', hedef: 'nesne-cikis-efekti', tur: 'bilgi',
        metin: 'Kaybolurken bölümünde aynı etki türlerini nesnenin çıkışına verebilirsin. Önizle düğmesi efekti sahnede oynatıp gösterir.',
        hazirla: karSecDenetci
      },
      {
        id: 'onizleme-paneli', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'onizleme', tur: 'eylem',
        metin: 'Şimdi de Önizleme paneline bak. Sahne kipinde canlı önizleme açıktır; oyun alanına dokunup satırların nasıl göründüğünü ilerlet.',
        gorev: 'Önizleme panelinde satır ilerlet',
        hazirla: function () {
          sahnePanel('onizleme');
          try { if (typeof U !== 'undefined') U.pvStep = null; } catch (e) { }
          renderle();
        },
        bitti: function () {
          try { return panelGorunur2('onizleme') && typeof U !== 'undefined' && U.pvStep != null; } catch (e) { return false; }
        }
      },
      {
        id: 'oyunu-ac', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Bakalım nasıl görünüyor? Oyna’ya basıp sahneni oyunda görelim.',
        gorev: 'Oyna’ya bas',
        hazirla: function () { sahnePanel('nesneler'); },
        bitti: function () {
          try { return panelGorunur2('oyna') || (typeof U !== 'undefined' && !!U.stagePlay); } catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-gor', bolum: 'Oyna', kim: 'ayaz', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Satırları ilerlet ve yerleştirdiğin karakteri, arka planı gör. Giriş efektin de burada çalışır.',
        gorev: 'Oyunda satırları ilerlet',
        bekleme: 2500,
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY.st && OY.st.sid === ilkSahneId() && OY.st.last); } catch (e) { return false; }
        }
      }
    ]
  });
})();
