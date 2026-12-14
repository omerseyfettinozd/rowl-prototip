(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var bas = { muzikBasAcik: true, sonSayi: 0, exSonSayi: null };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var panelAcGuvenli = function (ad) {
    try { panelAc(ad); } catch (e) { }
    try { setTimeout(function () { try { panelAc(ad); } catch (e) { } }, 70); } catch (e) { }
  };
  var sahneListesi = function () { try { return (Y.sahneler && Y.sahneler()) || []; } catch (e) { return []; } };
  var sahneBul = function (id) {
    try { if (id && S.scenes && S.scenes[id]) return S.scenes[id]; } catch (e) { }
    return null;
  };
  var ilkSahneId = function () {
    try {
      var s = Y.ilkSahne && Y.ilkSahne();
      if (s && s.id) return s.id;
      if (S.start && S.scenes && S.scenes[S.start]) return S.start;
      var ler = sahneListesi();
      return ler.length ? ler[0].id : null;
    } catch (e) { return null; }
  };
  var secimHedefi = function (sid) {
    try {
      var hedefler = (Y.secimBloklari && Y.secimBloklari()) || [];
      for (var i = 0; i < hedefler.length; i++) {
        var b = hedefler[i];
        if (b && b.sceneId === sid && Array.isArray(b.options)) {
          for (var j = 0; j < b.options.length; j++) {
            var o = b.options[j];
            if (o && o.to && o.to !== sid && sahneBul(o.to)) return o.to;
          }
        }
      }
    } catch (e) { }
    return null;
  };
  var sonSahneId = function () {
    try {
      var basId = ilkSahneId();
      var h = basId && secimHedefi(basId);
      if (h) return h;
      var ler = sahneListesi();
      for (var i = 0; i < ler.length; i++) if (ler[i].id !== basId) return ler[i].id;
    } catch (e) { }
    return null;
  };
  var sonSecenekIndex = function () {
    try {
      var basId = ilkSahneId(), sonId = sonSahneId();
      var bloklar = (Y.secimBloklari && Y.secimBloklari()) || [];
      for (var i = 0; i < bloklar.length; i++) {
        var b = bloklar[i];
        if (b && b.sceneId === basId && Array.isArray(b.options)) {
          for (var j = 0; j < b.options.length; j++) if (b.options[j] && b.options[j].to === sonId) return j;
        }
      }
    } catch (e) { }
    return -1;
  };
  var bolum2 = function () {
    try {
      if (!Array.isArray(S.chapters)) return null;
      for (var i = 0; i < S.chapters.length; i++) if (S.chapters[i].id === 'c2') return S.chapters[i];
      return S.chapters.length > 1 ? S.chapters[1] : null;
    } catch (e) { return null; }
  };
  var muzikParca = function () {
    try { return (Array.isArray(S.muzikOdasi) && S.muzikOdasi.length) ? S.muzikOdasi[0] : null; } catch (e) { return null; }
  };
  var sahneSec = function (sid) {
    try {
      if (sid && typeof U !== 'undefined') { U.scene = sid; U.sel = { k: 'scene', id: sid }; }
    } catch (e) { }
    try { goGuvenli('yaz'); } catch (e) { }
    panelAcGuvenli('denetci');
    renderle();
  };
  var sonSahneyeGit = function () { sahneSec(sonSahneId()); };
  var ekIcerikAc = function () {
    try { goGuvenli('yaz'); } catch (e) { }
    panelAcGuvenli('ekicerik');
    renderle();
  };
  var oynaBasla = function () {
    try { if (typeof U !== 'undefined' && S.start) U.scene = S.start; } catch (e) { }
    panelAcGuvenli('oyna');
    try {
      if (typeof OY !== 'undefined' && OY && S.start) { OY.reset(S.start); OY.screen = 'play'; OY.draw(false); }
    } catch (e) { }
    renderle();
  };
  var baslikHazirla = function () {
    try {
      if (typeof OY !== 'undefined' && OY) { OY.screen = 'title'; if (OY.draw) OY.draw(false); }
    } catch (e) { }
    renderle();
  };
  var hizliMenuAcikGerekli = function () {
    try {
      var more = document.querySelector('.oy-qmenu .oy-qmore');
      return !!(more && more.getBoundingClientRect().width > 0 && !document.querySelector('.oy-qmenu.open'));
    } catch (e) { return false; }
  };
  var baslikHedefi = function () {
    try {
      if (typeof OY !== 'undefined' && OY.screen === 'title') return 'css:.oy-title';
      if (typeof OY !== 'undefined' && OY.screen === 'pause') return 'css:.oy-pause-card [data-a="oyTitle"]';
      var bar = document.querySelector('.pg-oyna-bar [data-a="oyTitle"]');
      if (bar && bar.getBoundingClientRect().width > 0) return 'css:.pg-oyna-bar [data-a="oyTitle"]';
      if (hizliMenuAcikGerekli()) return 'a:oyQmenu';
      return 'a:oyPause';
    } catch (e) { return 'a:oyTitle'; }
  };
  var muzikHedefi = function () {
    try {
      if (typeof OY !== 'undefined' && OY.screen === 'muzikodasi') return 'muzodasi-cal';
      return 'css:[data-a="oyEkranAc"][data-ekran="muzikodasi"]';
    } catch (e) { return 'css:[data-a="oyEkranAc"][data-ekran="muzikodasi"]'; }
  };
  var oynaHedefi = function () {
    try {
      if (typeof OY !== 'undefined' && OY.st && OY.st.choice) {
        var i = sonSecenekIndex();
        if (i >= 0) return 'css:.opts .opt[data-i="' + i + '"]';
      }
      if (typeof OY !== 'undefined' && OY.screen === 'play') return 'a:oyNext';
      return 'a:oyNewGame';
    } catch (e) { return 'a:oyNewGame'; }
  };
  var sonlarHedefi = function () {
    try {
      if (typeof OY !== 'undefined' && OY.screen === 'sonlar') return 'a:b3SonTekrar';
      if (typeof OY !== 'undefined' && OY.screen === 'pause') return 'css:[data-a="oyEkranAc"][data-ekran="sonlar"]';
      if (hizliMenuAcikGerekli()) return 'a:oyQmenu';
      return 'a:oyPause';
    } catch (e) { return 'a:oyPause'; }
  };
  var parcaBasCss = function () { return 'css:input[onchange*="baslangictanAc"]'; };
  var bolumSecCss = function () {
    var c2 = bolum2();
    if (c2 && c2.id) return 'css:input[onchange*="' + c2.id + '"]';
    return 'css:input[onchange*="bolumSecilebilir"]';
  };

  return {
    id: 'd20-ek-icerik',
    seviye: 3,
    sira: 16,
    baslik: 'Müzik odası, sonlar ve bölümler',
    ozet: 'Sahneyi son işaretle, parçayı müzik odasında çal ve bölümleri düzenle.',
    sure: 9,
    proje: 'hikaye',
    kapsam: ['OY-28', 'EK-29', 'OY-31', 'ED-21', 'ED-07'],
    kapsamBilgi: [],
    yardim: { denetci: 'son-isaretle', ekicerik: 'muzik-bas-acik-kapat', 'onizleme-oyun': 'oyna-baslik' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!muzikParca()) eksik.push('müzik odası parçası');
        if (!sonSahneId()) eksik.push('son işaretlenecek sahne');
        if (!bolum2()) eksik.push('ikinci bölüm');
        var basId = ilkSahneId();
        if (basId && !secimHedefi(basId)) eksik.push('başlangıç sahnesinde seçim');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (!Array.isArray(S.assets)) S.assets = [];
        var muzVarligi = null;
        for (var i = 0; i < S.assets.length; i++) if (S.assets[i].kind === 'music') { muzVarligi = S.assets[i]; break; }
        if (!muzVarligi) {
          muzVarligi = { id: 'ders-muzik', name: 'deniz-gece.ogg', kind: 'music', meta: 'Müzik, döngü', seed: 3, scope: 'proje', folder: null };
          S.assets.unshift(muzVarligi);
          notlar.push('Kitaplığında müzik olmadığı için örnek bir parça ekledim.');
        }
        if (!Array.isArray(S.muzikOdasi) || !S.muzikOdasi.length) {
          S.muzikOdasi = [{
            id: 'mz-' + muzVarligi.id, ad: String(muzVarligi.name || '').replace(/\.[^.]+$/, ''),
            asset: muzVarligi.id, assetName: muzVarligi.name || '', sanatci: '', not: '',
            unlock_on_play: true, baslangictanAc: true, when: null
          }];
        }
        if (!Array.isArray(S.chapters) || !S.chapters.length) {
          S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [], selectable: true, unlock_when: null, default_vars: {} }];
        }
        if (!bolum2()) {
          S.chapters.push({ id: 'c2', name: '2. Bölüm', scenes: [], selectable: true, unlock_when: null, default_vars: {} });
          notlar.push('İkinci bir bölüm ekledim; sahneni oraya taşıyacaksın.');
        }
        var parca = muzikParca();
        var basSahne = sahneBul(ilkSahneId());
        if (parca && basSahne) {
          var adlar = [parca.assetName, parca.asset, parca.id, parca.ad];
          var muzVar = false;
          for (var k in S.scenes) {
            var sc = S.scenes[k];
            if (sc && sc.music && adlar.indexOf(sc.music) >= 0) { muzVar = true; break; }
          }
          if (!muzVar) {
            basSahne.music = parca.assetName || parca.asset || parca.ad || '';
            notlar.push('Başlangıç sahnene müzik ekledim; oyunda duyulunca parça müzik odasında açılır.');
          }
        }
        bas.muzikBasAcik = parca ? !!parca.baslangictanAc : true;
        bas.exSonSayi = null;
        var sayi = 0;
        for (var sid in S.scenes) if (S.scenes[sid] && S.scenes[sid].son) sayi++;
        bas.sonSayi = sayi;
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Ek içeriği yardımsız tamamla: bir sahne daha son işaretle, parçayı ve bölümü aç.',
      gorevler: [
        {
          metin: 'Bir sahneyi daha son olarak işaretle',
          bitti: function () {
            try {
              var sayi = 0;
              for (var sid in S.scenes) if (S.scenes[sid] && S.scenes[sid].son) sayi++;
              if (bas.exSonSayi === null) { bas.exSonSayi = sayi; return false; }
              return sayi > bas.exSonSayi;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Müzik parçasını baştan açık yap (Ek içerik paneli)',
          bitti: function () { var p = muzikParca(); return !!(p && p.baslangictanAc === true); }
        },
        {
          metin: '2. Bölümü yeniden seçilebilir yap (Ek içerik paneli)',
          bitti: function () { var c2 = bolum2(); return !!(c2 && c2.selectable === true); }
        }
      ],
      ipuclari: [
        'Sahneyi seç, Denetçi\'deki Ek içerik bölümünden Bu bir sonu işaretle.',
        'Ek içerik panelinde parçanın Baştan açık işaretini aç.',
        'Ek içerik panelinde 2. Bölümün işaretini geri aç.'
      ]
    },
    karsilama: {
      baslik: 'Müzik odası, sonlar ve bölümler',
      metin: 'Kendi hikâyende bir sahneyi son işaretleyecek, müziği odaya alacak ve bölümleri düzenleyeceksin. Yaklaşık 9 dakika sürer.'
    },
    bitis: {
      metin: 'Sonunu işaretledin, parçayı odada çaldın ve bölümleri kurdun.',
      ipucu: 'Sırada oyuncunun gözünden bakmak var: kayıt, tercih ve giriş ayarları.'
    },
    ogrenilenler: [
      'Sahneyi son işaretleme ve sonun adı',
      'Müzik odası: baştan açık ve oyunda duyunca açma',
      'Sahneyi bölüme taşıma',
      'Bölüm seçme ekranı ve seçilebilir işareti',
      'Açılan sonları görme ve tekrar izleme'
    ],
    adimlar: [
      {
        id: 'ek-icerik-giris', bolum: 'Açılan sonlar', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Bu derste üç ek ekranı kuracaksın: açılan sonlar, müzik odası ve bölüm seçme. Hepsi oyuncunun menülerinde görünür; kilitleri tarayıcıda saklanır.',
        hazirla: ekIcerikAc
      },
      {
        id: 'son-isaretle', bolum: 'Açılan sonlar', kim: 'ayaz', poz: 'goster', hedef: 'bu-bir-son', tur: 'eylem',
        metin: 'Seçiminden gidilen sahneyi seçtim. Denetçi\'deki Ek içerik bölümünde Bu bir sonu işaretle.',
        gorev: 'Sahneyi son olarak işaretle',
        hazirla: sonSahneyeGit,
        bitti: function () { var sc = sahneBul(sonSahneId()); return !!(sc && sc.son === true); }
      },
      {
        id: 'son-adi', bolum: 'Açılan sonlar', kim: 'duman', poz: 'goster', hedef: 'sonun-adi', tur: 'eylem',
        metin: 'Sonuna bir ad ver. Oyuncu bu sahneye ulaşınca adıyla Açılan sonlar ekranına eklenir.',
        gorev: 'Sonun adını yaz',
        gosterim: { eylem: 'yaz', metin: 'Benim sonum' },
        hazirla: sonSahneyeGit,
        bitti: function () { var sc = sahneBul(sonSahneId()); return !!(sc && sc.sonAd && String(sc.sonAd).trim().length >= 3); }
      },
      {
        id: 'muzik-bas-acik-kapat', bolum: 'Müzik odası', kim: 'ayaz', poz: 'goster', hedef: parcaBasCss, tur: 'eylem',
        metin: 'Şimdi Ek içerik panelindeki Müzik odası bölümüne bak. Parçanın Baştan açık işaretini kaldır; böylece parça yalnız duyulunca açılır.',
        gorev: 'Parçanın Baştan açık işaretini kaldır',
        hazirla: ekIcerikAc,
        bitti: function () { var p = muzikParca(); return !!(p && p.baslangictanAc === false); }
      },
      {
        id: 'muzik-secimi', bolum: 'Müzik odası', kim: 'duman', poz: 'dusun', hedef: parcaBasCss, tur: 'bilgi',
        metin: 'Parça üç yolla açılır: baştan açık işareti, sahnede duyulunca ve kayıtlı bir koşul tutunca. Panelde ilk ikisini ayarlarsın; başlangıç müziğini duyunca parça açılacak.',
        hazirla: ekIcerikAc
      },
      {
        id: 'sahne-bolumu-tasi', bolum: 'Bölümler', kim: 'ayaz', poz: 'goster', hedef: 'sahne-bolumu', tur: 'eylem',
        metin: 'Son sahnen aynı zamanda ikinci bölümün ilk sahnesi olsun. Denetçi\'deki Bölüm listesinden 2. Bölümü seç.',
        gorev: 'Sahneyi 2. Bölüme taşı',
        gosterim: { eylem: 'sec', metin: '2. Bölüm' },
        hazirla: sonSahneyeGit,
        bitti: function () {
          var c2 = bolum2(), sid = sonSahneId();
          return !!(c2 && sid && Array.isArray(c2.scenes) && c2.scenes.indexOf(sid) >= 0);
        }
      },
      {
        id: 'bolum-secilemez', bolum: 'Bölümler', kim: 'duman', poz: 'goster', hedef: bolumSecCss, tur: 'eylem',
        metin: 'Ek içerik panelinde Bölümler bölümüne bak. 2. Bölümün işaretini kaldır; seçim kapalıyken bu bölümden başlanamaz.',
        gorev: '2. Bölümün seçilebilir işaretini kaldır',
        hazirla: ekIcerikAc,
        bitti: function () { var c2 = bolum2(); return !!(c2 && c2.selectable === false); }
      },
      {
        id: 'oyna-baslik', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: baslikHedefi, tur: 'eylem',
        metin: 'Sıra oyunda. Oyna panelini aç ve Başlık ekranına git; ek ekranların düğmelerini orada göreceksin.',
        gorev: 'Başlık ekranına git',
        hazirla: oynaBasla,
        bitti: function () { try { return typeof OY !== 'undefined' && OY.screen === 'title'; } catch (e) { return false; } }
      },
      {
        id: 'bolumler-ekrani', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="oyEkranAc"][data-ekran="bolumler"]', tur: 'eylem',
        metin: 'Başlık ekranındaki Bölümler düğmesine bas. 2. Bölümün kilitli ve Seçim kapalı görüneceğini göreceksin.',
        gorev: 'Bölümler ekranını aç',
        hazirla: baslikHazirla,
        bitti: function () { try { return typeof OY !== 'undefined' && OY.screen === 'bolumler'; } catch (e) { return false; } }
      },
      {
        id: 'muzik-odasi-cal', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: muzikHedefi, tur: 'eylem',
        metin: 'Geri dönüp Müzik odasını aç. Başlangıç müziğini duyduğun için parça açık olacak; Çal düğmesine bas.',
        gorev: 'Müzik odasında parçayı çal',
        hazirla: baslikHazirla,
        bitti: function () {
          try {
            var p = muzikParca();
            return !!(p && typeof B3 !== 'undefined' && B3.calan === p.id);
          } catch (e) { return false; }
        }
      },
      {
        id: 'yeni-oyun-sona-git', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: oynaHedefi, tur: 'eylem',
        metin: 'Yeni oyun başlat, satırları ilerlet ve seçimde sonuna giden seçeneği seç. Sahneye ulaşınca sonun açıldığını göreceksin.',
        gorev: 'Seçimde son sahnesine giden seçeneği seç',
        bekleme: 1600,
        hazirla: baslikHazirla,
        bitti: function () {
          try { return typeof OY !== 'undefined' && OY.st && OY.st.sid === sonSahneId(); } catch (e) { return false; }
        }
      },
      {
        id: 'sonlar-ekrani', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: sonlarHedefi, tur: 'eylem',
        metin: 'Hızlı menüden duraklatıp Açılan sonlar ekranını aç. Sonunun adıyla ve açılma tarihiyle listede olduğunu göreceksin.',
        gorev: 'Açılan sonlar ekranını aç',
        hazirla: function () {
          try {
            if (typeof OY !== 'undefined' && OY) { OY.screen = 'play'; OY.qmenuOpen = false; OY.draw(false); }
          } catch (e) { }
          renderle();
        },
        bitti: function () { try { return typeof OY !== 'undefined' && OY.screen === 'sonlar'; } catch (e) { return false; } }
      },
      {
        id: 'son-tekrar', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'a:b3SonTekrar', tur: 'eylem',
        metin: 'Son satırındaki Son sahneyi tekrar izle düğmesine bas. Oyun aynı sahneden yeniden başlar; kaldığın yerden de sürer.',
        gorev: 'Son sahneyi tekrar izle',
        hazirla: function () {
          try {
            if (typeof OY !== 'undefined' && OY && OY.screen !== 'sonlar' && typeof OY.ekranAc === 'function') OY.ekranAc('sonlar');
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          try { return typeof OY !== 'undefined' && OY.screen === 'play' && OY.st && OY.st.sid === sonSahneId(); } catch (e) { return false; }
        }
      },
      {
        id: 'ek-icerik-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Sonunu işaretledin, müziğini odada çaldın ve bölümleri düzenledin. Oyuncu bunları kendi menülerinde hazır bulur.'
      }
    ]
  };
})());
