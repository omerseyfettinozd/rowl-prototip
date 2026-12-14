(function () {
  'use strict';

  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = { esyaIds: [], cantaId: '', sahneId: '', kapiId: '', exDropSatir: null, exVarIds: null };

  var git = function (v) {
    try { var y = Y(); if (typeof y.git === 'function') { y.git(v); return; } if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var panelAc = function (ad) {
    try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var gorunur = function (id) {
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(id); } catch (e) { }
    try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(id); } catch (e) { }
    return false;
  };
  var Sglobal = function () { try { return (typeof S !== 'undefined' && S) || null; } catch (e) { return null; } };
  var kimlik = function (onEk, taban) {
    var s = Sglobal(); if (!s) return taban;
    var id = taban, n = 2;
    var varMi = function (x) {
      try { return !!((s.scenes && s.scenes[x]) || (s.esyalar || []).some(function (e) { return e.id === x; }) || (s.haritalar || []).some(function (h) { return h.id === x; })); } catch (e) { return false; }
    };
    while (varMi(id)) { id = taban + '-' + n; n++; }
    return id;
  };
  var sahneBul = function () {
    var s = Sglobal(); if (!s || !s.scenes) return null;
    if (bas.sahneId && s.scenes[bas.sahneId]) return s.scenes[bas.sahneId];
    var ids = Object.keys(s.scenes);
    for (var i = 0; i < ids.length; i++) if (s.scenes[ids[i]] && s.scenes[ids[i]].title === 'Kilitli kapı') { bas.sahneId = ids[i]; return s.scenes[ids[i]]; }
    return null;
  };
  var kapıBul = function () {
    var sc = sahneBul(); if (!sc || !Array.isArray(sc.objs)) return null;
    var i, o;
    for (i = 0; i < sc.objs.length; i++) { o = sc.objs[i]; if (o && o.id === bas.kapiId) return o; }
    for (i = 0; i < sc.objs.length; i++) { o = sc.objs[i]; if (o && o.name === 'Eski kapı') { bas.kapiId = o.id; return o; } }
    for (i = 0; i < sc.objs.length; i++) { o = sc.objs[i]; if (o && Array.isArray(o.comps) && o.comps.some(function (c) { return c.t === 'tikla'; })) { bas.kapiId = o.id; return o; } }
    return null;
  };
  var tiklaComp = function () {
    var o = kapıBul(); if (!o || !Array.isArray(o.comps)) return null;
    for (var i = 0; i < o.comps.length; i++) if (o.comps[i].t === 'tikla') return o.comps[i];
    return null;
  };
  var yeniEsya = function () {
    var s = Sglobal(); if (!s || !Array.isArray(s.esyalar)) return null;
    for (var i = 0; i < s.esyalar.length; i++) if (bas.esyaIds.indexOf(s.esyalar[i].id) < 0 && s.esyalar[i].id !== bas.decoyEsyaId) return s.esyalar[i];
    return null;
  };
  var esyaVerBlogu = function () {
    var sc = sahneBul(); if (!sc || !Array.isArray(sc.blocks)) return null;
    var bulunan = null;
    sc.blocks.forEach(function (b) { if (b && b.t === 'esya-ver') bulunan = b; });
    return bulunan;
  };
  var seciliSahneyeGit = function (kip) {
    try { var u = (typeof U !== 'undefined') ? U : null; if (u && bas.sahneId) { u.scene = bas.sahneId; u.sel = { k: 'scene', id: bas.sahneId }; } } catch (e) { }
    if (kip) git(kip);
    renderle();
  };
  var kapiyiSec = function () {
    try {
      var u = (typeof U !== 'undefined') ? U : null;
      if (u) { u.scene = bas.sahneId; u.obj = bas.kapiId; u.sahneInspTab = 'obj'; }
    } catch (e) { }
    git('sahne');
    panelAc('denetci');
    renderle();
  };
  var esyalarPaneli = function () { git('yaz'); panelAc('esyalar'); };

  (window.ROWL_DERSLER = window.ROWL_DERSLER || []).push({
    id: 'd27-noktala-envanter',
    seviye: 5,
    sira: 27,
    baslik: 'Noktala-tıkla ve envanter',
    ozet: 'Eşya tanımla, çantaya ver, sahnede tıklanabilir kapı kur ve oyunda kullan.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['EK-01', 'HK-20', 'ED-07', 'ED-08'],
    kapsamBilgi: ['EK-08'],
    yardim: { esyalar: 'esyalar-paneli-bilgi', denetci: 'tikla-bilesen-ekle', 'onizleme-oyun': 'oyuna-bas' },
    gerekli: function () {
      var s = Sglobal(); var eksik = [];
      try {
        if (!s) return ['proje'];
        if (!Array.isArray(s.esyalar)) eksik.push('esyalar');
        if (!(s.vars || []).some(function (v) { return v.id === 'canta' || Array.isArray(v.v) || /list/i.test(String(v.type || v.tur || '')); })) eksik.push('canta');
        if (!sahneBul()) eksik.push('sahne');
      } catch (e) { }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      var s = Sglobal(); if (!s) return '';
      try {
        if (!Array.isArray(s.esyalar)) s.esyalar = [];
        if (!Array.isArray(s.vars)) s.vars = [];
        if (!s.scenes || typeof s.scenes !== 'object' || Array.isArray(s.scenes)) s.scenes = {};
        bas.esyaIds = s.esyalar.map(function (e) { return e.id; });
        bas.exDropSatir = null; bas.exVarIds = null;
        if (!s.esyalar.length) {
          var decoyId = 'esya-eski-lamba', decoyN = 2;
          while (s.esyalar.some(function (e) { return e.id === decoyId; })) { decoyId = 'esya-eski-lamba' + decoyN; decoyN++; }
          s.esyalar.push({ id: decoyId, ad: 'Eski lamba', aciklama: 'Raflarda duran eski bir lamba anahtarı.', ikon: 'grid', resim: '' });
          bas.decoyEsyaId = decoyId;
        }
        var cantaVar = null;
        s.vars.forEach(function (v) { if (!cantaVar && v && (v.id === 'canta' || Array.isArray(v.v) || /list/i.test(String(v.type || v.tur || '')))) cantaVar = v; });
        if (cantaVar) { bas.cantaId = cantaVar.id; }
        else {
          var yeniId = 'canta', sayi = 2;
          while (s.vars.some(function (v) { return v.id === yeniId; })) { yeniId = 'canta' + sayi; sayi++; }
          s.vars.push({ id: yeniId, name: 'Çanta', v: [], type: 'liste' });
          bas.cantaId = yeniId;
          notlar.push('Çantan için bir liste değişkeni ekledim.');
        }
        var sc = sahneBul();
        if (!sc) {
          var sid = kimlik('d27', 'd27-kapi');
          sc = {
            title: 'Kilitli kapı', bg: null, x: 900, y: 120,
            blocks: [{ id: sid + '-n1', t: 'narr', text: 'Eski kapıda paslı bir kilit var.' }],
            objs: [
              { id: sid + '-o1', name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
              { id: sid + '-kapi', name: 'Eski kapı', x: 76, y: 55, w: 18, comps: [{ t: 'metin', text: 'Eski kapı', size: 5 }] },
              { id: sid + '-o7', name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] }
            ]
          };
          s.scenes[sid] = sc;
          bas.sahneId = sid;
          if (Array.isArray(s.chapters) && s.chapters[0] && Array.isArray(s.chapters[0].scenes) && s.chapters[0].scenes.indexOf(sid) < 0) s.chapters[0].scenes.push(sid);
          notlar.push('Kilitli kapı sahnesini hazırladım.');
        }
        if (!Array.isArray(sc.objs)) sc.objs = [];
        var kapi = kapıBul();
        if (!kapi) {
          var oid = bas.sahneId + '-kapi', sayi2 = 2;
          while (sc.objs.some(function (o) { return o.id === oid; })) { oid = bas.sahneId + '-kapi' + sayi2; sayi2++; }
          kapi = { id: oid, name: 'Eski kapı', x: 76, y: 55, w: 18, comps: [{ t: 'metin', text: 'Eski kapı', size: 5 }] };
          sc.objs.push(kapi);
          if (notlar.join(' ').indexOf('Kilitli kapı') < 0) notlar.push('Sahnene Eski kapı nesnesini ekledim.');
        }
        bas.kapiId = kapi.id;
        var sahneSayisi = Object.keys(s.scenes).length;
        if (sahneSayisi < 2) {
          var arkId = kimlik('d27', 'd27-arkasi');
          s.scenes[arkId] = { title: 'Kapının arkası', bg: null, x: 1200, y: 120, blocks: [{ id: arkId + '-n1', t: 'narr', text: 'Kapının arkası sessiz.' }], objs: [] };
          if (Array.isArray(s.chapters) && s.chapters[0] && Array.isArray(s.chapters[0].scenes) && s.chapters[0].scenes.indexOf(arkId) < 0) s.chapters[0].scenes.push(arkId);
        }
        try { if (typeof U !== 'undefined' && U) { U.scene = bas.sahneId; U.sel = { k: 'scene', id: bas.sahneId }; } } catch (e) { }
        renderle();
        try { var y = Y(); if (typeof y.hikayeKaydet === 'function') y.hikayeKaydet(true); } catch (e) { }
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Noktala-tıkla ve envanter',
      metin: 'Eşya tanımlayıp çantaya verecek, sahnedeki kapıyı tıklanabilir yapacak ve hepsini oyunda deneyeceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Eşyan çantada, kapı tıklanabilir ve ikisi de oyunda çalışıyor.',
      ipucu: 'Sıradaki ders: harita ve metin girişiyle oyuncuna yol göster.'
    },
    ogrenilenler: ['Eşya ve çanta', 'Eşya ver bloğu', 'Tıklanınca bileşeni', 'Alanları göster ve tıklama', 'Çantayı oyunda açma'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Kapını yardımsız güçlendir: gerekli eşyayı ata, bırakma eylemi kur ve Eşya varsa bloğu ekle.',
      gorevler: [
        {
          metin: 'Kapıya gerekli eşyayı ata ve yoksa gösterilecek satırı yaz',
          bitti: function () {
            try {
              var c = tiklaComp(); var e = yeniEsya();
              return !!(c && e && c.gerek === e.id && c.yokMetin && String(c.yokMetin).trim());
            } catch (err) { return false; }
          }
        },
        {
          metin: 'Eşya bırakılınca kapının yapacağı eylemi ayarla (satır göster)',
          bitti: function () {
            try {
              var c = tiklaComp();
              if (bas.exDropSatir === null) { bas.exDropSatir = c ? String(c.dropSatir || '') : ''; return false; }
              return !!(c && c.dropAct === 'satir' && c.dropSatir && String(c.dropSatir).trim() && String(c.dropSatir) !== bas.exDropSatir);
            } catch (err) { return false; }
          }
        },
        {
          metin: 'Eşya varsa bloğu ekle; varsa ve yoksa gidilecek sahneleri seç',
          bitti: function () {
            try {
              var s = Sglobal(); if (!s || !s.scenes) return false;
              var idsSimdi = [];
              Object.keys(s.scenes).forEach(function (sid) {
                var sc = s.scenes[sid];
                (sc.blocks || []).forEach(function (b) { if (b.t === 'esya-varsa') idsSimdi.push(b.id); });
              });
              if (bas.exVarIds === null) { bas.exVarIds = idsSimdi; return false; }
              var bulundu = false;
              Object.keys(s.scenes).forEach(function (sid) {
                var sc = s.scenes[sid];
                (sc.blocks || []).forEach(function (b) {
                  if (b.t === 'esya-varsa' && bas.exVarIds.indexOf(b.id) < 0 && b.item && s.scenes[b.to] && s.scenes[b.elseTo] && b.to !== b.elseTo) bulundu = true;
                });
              });
              return bulundu;
            } catch (err) { return false; }
          }
        }
      ],
      ipuclari: [
        'Sahne kipinde kapıyı seç: gerekli eşya listesinden eşyanı seç, yoksa satırına bir cümle yaz.',
        'Aynı kartta bırakma eylemini Satır göster yap ve görünecek satırı yaz.',
        'Yaz kipinde / ile Eşya varsa bloğu ekle; eşyayı ve iki sahneyi seç.'
      ]
    },
    adimlar: [
      {
        id: 'esyalar-paneli-bilgi', bolum: 'Çanta', kim: 'ayaz', poz: 'anlat', hedef: 'esyalar-paneli', tur: 'bilgi',
        metin: 'Çanta, bir liste değişkeninde durur: aldığın eşyaların kimlikleri orada birikir. Eşyaları bu panelde tanımlarsın; ad, açıklama, simge ve istersen resim girersin.',
        telefonMetin: 'Çanta bir liste değişkeninde durur. Eşyaları bu panelde tanımlarsın: ad, açıklama, simge ve istersen resim.',
        hazirla: esyalarPaneli
      },
      {
        id: 'esya-ekle', bolum: 'Çanta', kim: 'duman', poz: 'goster', hedef: 'esya-ekle', tur: 'eylem', yer: 'sag',
        metin: 'İlk eşyanı ekleyelim. Böylece çantaya verilecek bir şeyin olur.',
        gorev: 'Eşya ekle düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Eşya listenin sonuna eklenir ve düzenleme alanı açılır.' },
        hazirla: esyalarPaneli,
        bitti: function () { return !!yeniEsya(); }
      },
      {
        id: 'esya-ad', bolum: 'Çanta', kim: 'ayaz', poz: 'goster', hedef: 'esya-ad', tur: 'eylem', yer: 'sag',
        metin: 'Eşyana oyuncunun anlayacağı bir ad ver. Çantada bu adla görünecek.',
        gorev: 'Eşyanın adını yaz (ör. Paslı anahtar)',
        gosterim: { eylem: 'yaz', metin: 'Paslı anahtar' },
        hazirla: esyalarPaneli,
        bitti: function () { var e = yeniEsya(); return !!(e && e.ad && String(e.ad).trim() && String(e.ad).trim() !== 'Yeni eşya'); }
      },
      {
        id: 'esya-ikon', bolum: 'Çanta', kim: 'duman', poz: 'goster', hedef: 'esya-ikon', tur: 'eylem', yer: 'sag',
        metin: 'Simge listesinden kilit simgesini seç. Anahtarın çantada nasıl görüneceğini simge belirler.',
        gorev: 'Simge olarak lock seç',
        gosterim: { eylem: 'sec', metin: 'lock' },
        hazirla: esyalarPaneli,
        bitti: function () { var e = yeniEsya(); return !!(e && e.ikon && e.ikon !== 'grid'); }
      },
      {
        id: 'sahne-kipine-gec', bolum: 'Tıklanabilir kapı', kim: 'ayaz', poz: 'goster', hedef: 'kip-sahne', tur: 'eylem',
        metin: 'Şimdi kapını hazırlayalım. Sahne kipinde nesnelere tıklanabilir alan verebilirsin.',
        gorev: 'Sahne kipine geç',
        hazirla: function () { git('yaz'); },
        bitti: function () { return gorunur('sahne') || (function () { try { return typeof U !== 'undefined' && U.view === 'sahne'; } catch (e) { return false; } })(); }
      },
      {
        id: 'kapi-sec', bolum: 'Tıklanabilir kapı', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Nesneler listesinde Eski kapı nesnesini seçelim. Seçince özellikleri Denetçi\'de açılır.',
        gorev: 'Eski kapı nesnesini seç',
        hedef: function () { return bas.kapiId ? 'css:.orow[data-o="' + bas.kapiId + '"] .onm' : 'sahne-tuval'; },
        hazirla: function () {
          try { var u = (typeof U !== 'undefined') ? U : null; if (u) { u.scene = bas.sahneId; u.obj = null; } } catch (e) { }
          git('sahne');
          panelAc('nesneler');
          renderle();
        },
        bitti: function () { try { return typeof U !== 'undefined' && U.obj === bas.kapiId; } catch (e) { return false; } }
      },
      {
        id: 'tikla-bilesen-ekle', bolum: 'Tıklanabilir kapı', kim: 'ayaz', poz: 'goster', tur: 'eylem', yer: 'sag',
        metin: 'Kapıya Tıklanınca bileşenini ekleyelim. Açılan listede bileşen en altta; arama kutusuna da yazabilirsin.',
        gorev: 'Tıklanınca bileşenini ekle',
        ipucu: { kim: 'duman', metin: 'Listede kaydır ya da arama kutusuna Tıkla yaz.' },
        hedef: function () {
          try { return document.querySelector('.comp-pop-item[data-ct="tikla"]') ? 'css:.comp-pop-item[data-ct="tikla"]' : 'tikla-bilesen-ekle'; } catch (e) { return 'tikla-bilesen-ekle'; }
        },
        hazirla: kapiyiSec,
        bitti: function () { return !!tiklaComp(); }
      },
      {
        id: 'tikla-eylem', bolum: 'Tıklanabilir kapı', kim: 'ayaz', poz: 'goster', hedef: 'tikla-eylem', tur: 'eylem', yer: 'sag',
        metin: 'Tıklanınca ne olacağını seçelim. Kapıda bir satır göstererek başlayacağız.',
        gorev: 'Tıklanınca eylemini Satır göster yap',
        gosterim: { eylem: 'sec', metin: 'Satır göster' },
        hazirla: kapiyiSec,
        bitti: function () { var c = tiklaComp(); return !!(c && c.act === 'satir'); }
      },
      {
        id: 'tikla-satir', bolum: 'Tıklanabilir kapı', kim: 'duman', poz: 'goster', hedef: 'tikla-satir', tur: 'eylem', yer: 'sag',
        metin: 'Gösterilecek satırı yaz. Oyuncu kapıya tıklayınca bu cümleyi görecek.',
        gorev: 'Gösterilecek satırı yaz (ör. Kilitli görünüyor. Anahtar gerekli.)',
        gosterim: { eylem: 'yaz', metin: 'Kilitli görünüyor. Anahtar gerekli.' },
        hazirla: kapiyiSec,
        bitti: function () { var c = tiklaComp(); return !!(c && c.satir && String(c.satir).trim()); }
      },
      {
        id: 'tikla-secenekler', bolum: 'Tıklanabilir kapı', kim: 'ayaz', poz: 'anlat', hedef: 'tikla-gerekli-esya', tur: 'bilgi', yer: 'sag',
        metin: 'Gerekli eşya atarsan kapı eşyasız açılmaz ve yoksa satırın görünür; imleç biçimi ile Bir kez de buradan ayarlanır. Eylem olarak sahneye git, eşya ver ve değişken işlemi de seçenekler arasında.',
        hazirla: kapiyiSec
      },
      {
        id: 'esya-ver-blok', bolum: 'Eşyayı oyuncuya ver', kim: 'duman', poz: 'goster', hedef: 'yeni-blok', tur: 'eylem', yer: 'sag',
        metin: 'Kapıya tıklamadan önce oyuncu anahtarı alsın. Yaz kipinde Eşya ver bloğu ekliyoruz.',
        gorev: 'Satır ekleme alanına / yazıp Eşya ver bloğunu ekle',
        ipucu: { kim: 'duman', metin: 'Eğik çizgi menüsünde Eşya ver, Envanter grubundadır.' },
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: function () { seciliSahneyeGit('yaz'); },
        bitti: function () { return !!esyaVerBlogu(); }
      },
      {
        id: 'esya-ver-sec', bolum: 'Eşyayı oyuncuya ver', kim: 'ayaz', poz: 'goster', hedef: 'esya-blok-esya', tur: 'eylem', yer: 'sag',
        metin: 'Blokta, az önce eklediğin eşyayı seç. Oyun bu sahneye gelince eşya çantaya eklenir.',
        gorev: 'Blokta eklediğin eşyayı seç',
        gosterim: function () { var e = yeniEsya(); return { eylem: 'sec', metin: e ? e.ad : '' }; },
        hazirla: function () {
          seciliSahneyeGit('yaz');
          try {
            var b = esyaVerBlogu();
            if (b && typeof U !== 'undefined') { U.sel = { k: 'block', id: b.id }; U.scene = bas.sahneId; }
          } catch (e) { }
          panelAc('denetci');
          renderle();
        },
        bitti: function () {
          var b = esyaVerBlogu(); var e = yeniEsya();
          if (!b) return false;
          if (e) return b.item === e.id;
          var s = Sglobal();
          return !!(s && (s.esyalar || []).some(function (x) { return x.id === b.item; }));
        }
      },
      {
        id: 'oyuna-bas', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Şimdi oyunda deneyelim. Oyna düğmesi, seçili sahneden başlatır; kapının sahnesi hazır.',
        gorev: 'Oyna\'ya bas',
        hazirla: function () { seciliSahneyeGit('yaz'); },
        bitti: function () { return gorunur('oyna') || (function () { try { return typeof U !== 'undefined' && U.view === 'onizleme'; } catch (e) { return false; } })(); }
      },
      {
        id: 'oyunda-ilerle', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: 'css:#game', tur: 'eylem',
        metin: 'Satırı geç. Eşya ver bloğu çalışınca anahtarın çantana eklenecek.',
        gorev: 'Satıra tıklayıp ilerle',
        bekleme: 1500,
        bitti: function () {
          try {
            var oy = (typeof OY !== 'undefined') ? OY : null; var e = yeniEsya();
            if (!oy || !oy.st || !e) return false;
            if (window.ROWL && ROWL.canta && typeof ROWL.canta.varMi === 'function') return !!ROWL.canta.varMi(oy, e.id, bas.cantaId || '');
            var dizi = bas.cantaId && oy.st.vars ? oy.st.vars[bas.cantaId] : null;
            return !!(Array.isArray(dizi) && dizi.indexOf(e.id) >= 0);
          } catch (err) { return false; }
        }
      },
      {
        id: 'alanlari-goster', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'tikla-alanlari-goster', tur: 'eylem',
        metin: 'Tıklanabilir alanlar görünmezdir; Alanları göster düğmesi onları işaretler.',
        gorev: 'Alanları göster düğmesine bas',
        bitti: function () { try { return typeof OY !== 'undefined' && !!OY._alanlar; } catch (e) { return false; } }
      },
      {
        id: 'kapiya-tikla', bolum: 'Oyna', kim: 'duman', poz: 'dusun', tur: 'eylem',
        metin: 'Kapı alanına tıkla. Yazdığın satırın ekranda belirdiğini gör.',
        gorev: 'Kapı alanına tıkla',
        bekleme: 1500,
        hedef: function () { return bas.kapiId ? 'css:.env-area[data-o="' + bas.kapiId + '"]' : null; },
        bitti: function () {
          try {
            var c = tiklaComp(); if (!c) return false;
            return typeof OY !== 'undefined' && !!OY._envMesaj && String(OY._envMesaj).length > 0;
          } catch (e) { return false; }
        }
      },
      {
        id: 'cantayi-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Çanta düğmesine basıp eşyanı gör. Eşya çantandaysa düğme oyunun köşesinde durur; klavyede I tuşu da çantayı açar. Mesaj kutusu yolunu kapatırsa Tamam\'a bas.',
        gorev: 'Çanta düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Düğmeyi göremezsen Duraklat menüsünden de Çanta açılabilir.' },
        bekleme: 1800,
        hedef: function () {
          try {
            var b = document.querySelector('[data-tur="canta-ac"]');
            if (b && b.getClientRects().length && b.getBoundingClientRect().width > 0) return 'canta-ac';
            if (typeof OY !== 'undefined' && OY && OY.screen === 'pause') return 'css:[data-a="oyEkranAc"][data-ekran="canta"]';
          } catch (e) { }
          return 'a:oyPause';
        },
        bitti: function () { try { return typeof OY !== 'undefined' && OY.screen === 'canta'; } catch (e) { return false; } }
      },
      {
        id: 'oyun-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'sevin', hedef: 'canta-incele', tur: 'bilgi', yer: 'sag',
        metin: 'Eşyan çantada; adını ve açıklamanı görüyorsun. Çantadan eşyayı kapı alanına bırakmayı da kapının bırakma eylemiyle ayarlayabilirsin.',
        telefonMetin: 'Eşyan çantada duruyor. Eşyayı alana bırakmayı kapının bırakma eylemiyle ayarlayabilirsin.'
      }
    ]
  });
})();
