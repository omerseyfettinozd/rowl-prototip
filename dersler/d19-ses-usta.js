(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var bas = { sesCompSayisi: 0, ton: 200, hiz: 1, bastirma: true, voiceTepe: 0 };
  var alc = {};   /* alıştırmanın ilk yoklamasında alınan ölçümler */
  var alistirmaOlc = function (anahtar, deger) {
    if (!Object.prototype.hasOwnProperty.call(alc, anahtar)) alc[anahtar] = deger;
    return alc[anahtar];
  };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var ilkId = function () {
    try { var s = Y.ilkSahne && Y.ilkSahne(); if (s && s.id) return s.id; } catch (e) { }
    try { if (S.start && S.scenes && S.scenes[S.start]) return S.start; return S.scenes ? Object.keys(S.scenes)[0] : null; } catch (e) { return null; }
  };
  var sahne = function () { try { var id = ilkId(); return id ? S.scenes[id] : null; } catch (e) { return null; } };
  var satirBul = function () {
    try {
      var s = sahne();
      if (s && Array.isArray(s.blocks)) {
        for (var i = 0; i < s.blocks.length; i++) if (s.blocks[i].t === 'line') return { sahneId: ilkId(), blok: s.blocks[i] };
      }
      var ids = (Y.sahneler && Y.sahneler()) || [];
      for (var j = 0; j < ids.length; j++) {
        var sc = ids[j];
        if (sc && Array.isArray(sc.blocks)) {
          for (var k = 0; k < sc.blocks.length; k++) if (sc.blocks[k].t === 'line') return { sahneId: sc.id, blok: sc.blocks[k] };
        }
      }
    } catch (e) { }
    return null;
  };
  var ilkSatir = function () { var r = satirBul(); return r ? r.blok : null; };
  var ilkKarakterNesne = function () {
    try { return (Y.ilkKarakter && Y.ilkKarakter()) || null; } catch (e) { return null; }
  };
  var sesCompListesi = function () {
    var s = sahne();
    if (!s || !Array.isArray(s.comps)) return [];
    var out = [];
    s.comps.forEach(function (c, i) { if (c.t === 'ses') out.push({ c: c, i: i }); });
    return out;
  };
  var ortamComp = function () {
    var liste = sesCompListesi();
    for (var i = 0; i < liste.length; i++) if (liste[i].c.kind === 'ortam') return liste[i];
    return liste.length ? liste[liste.length - 1] : null;
  };
  var compHedef = function (parca) {
    var o = ortamComp();
    if (!o) return 'css:.comp .cb select.field';
    var kart = '[data-tur="denetci"] .comp-list>section.comp:nth-child(' + (o.i + 1) + ')';
    if (parca === 'tur') return 'css:' + kart + ' .comp-stack>div:nth-child(1)>select.field';
    if (parca === 'dosya') return 'css:' + kart + ' .comp-stack>div:nth-child(2)>select.field';
    if (parca === 'dongu') return 'css:' + kart + ' .comp-sw button.sw';
    return 'css:' + kart;
  };
  var varlikId = function (adlar, turler) {
    try {
      var list = (S.assets || []);
      for (var i = 0; i < adlar.length; i++) for (var j = 0; j < list.length; j++) if (list[j].name === adlar[i]) return list[j].id;
      for (var k = 0; k < turler.length; k++) for (var m = 0; m < list.length; m++) if (list[m].kind === turler[k] && list[m].scope === 'proje') return list[m].id;
      for (var n = 0; n < turler.length; n++) for (var p = 0; p < list.length; p++) if (list[p].kind === turler[n]) return list[p].id;
    } catch (e) { }
    return null;
  };
  var kanal = function (id) {
    try {
      if (!S.mixer || !Array.isArray(S.mixer.channels)) return null;
      for (var i = 0; i < S.mixer.channels.length; i++) if (S.mixer.channels[i].id === id) return S.mixer.channels[i];
    } catch (e) { }
    return null;
  };
  var wsHazir = function (panel) {
    try {
      var tv = (typeof U !== 'undefined') ? U.view : null;
      var ws = tv === 'yaz' || tv === 'akis' || tv === 'sahne' || (typeof tv === 'string' && tv.indexOf('ca-') === 0);
      if (!ws) goGuvenli('yaz');
    } catch (e) { }
    try { panelAc(panel); } catch (e) { }
    try { setTimeout(function () { panelAc(panel); }, 60); } catch (e) { }
  };
  var yazSahne = function () {
    try {
      var id = ilkId();
      if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = { k: 'scene', id: id }; U.obj = null; }
    } catch (e) { }
    wsHazir('denetci');
    renderle();
  };
  var yazSatir = function () {
    var r = satirBul();
    try {
      if (r && typeof U !== 'undefined') { U.scene = r.sahneId; U.sel = { k: 'block', id: r.blok.id }; }
    } catch (e) { }
    wsHazir('denetci');
    renderle();
  };
  var mikserAc = function (reset) {
    wsHazir('mikser');
    if (reset) reset();
    renderle();
  };
  var konusmaAc = function () {
    wsHazir('konusma-sesi');
    renderle();
  };
  var pg = function (id) { try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; } };

  return {
    id: 'd19-ses-usta',
    seviye: 3,
    sira: 15,
    baslik: 'Ses ustalığı',
    ozet: 'Ortam yatakları kur, konuşma sesini ayarla, seslendirmeyi bağla ve mikseri ustaca yönet.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['OY-62', 'OY-03', 'OY-04', 'OY-63', 'OY-64', 'ED-36', 'ED-44', 'OY-67', 'OY-14'],
    kapsamBilgi: [],
    yardim: { denetci: 'ortam-bilesen-ekle', 'konusma-sesi': 'blip-ton', seslendirme: 'seslendirme-durum', mikser: 'filtre-telefon', 'onizleme-oyun': 'oyna-ac' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!varlikId(['yagmur-cam.ogg'], ['sound'])) eksik.push('ortam sesi dosyası');
        if (!ilkKarakterNesne()) eksik.push('karakter');
        if (!satirBul()) eksik.push('konuşma satırı');
        if (!S.mixer || !Array.isArray(S.mixer.channels) || !S.mixer.channels.length) eksik.push('mikser kanalları');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (!S.mixer || !Array.isArray(S.mixer.channels) || !S.mixer.channels.length) {
          var temel = null;
          try { temel = JSON.parse(JSON.stringify(SEED.mixer)); } catch (e) { }
          S.mixer = temel || { master: 90, channels: [{ id: 'music', name: 'Müzik', vol: 78 }, { id: 'ambient', name: 'Ortam', vol: 62 }, { id: 'sfx', name: 'Ses efekti', vol: 86 }, { id: 'voice', name: 'Seslendirme', vol: 95 }] };
          notlar.push('Mikser kanallarını ekledim.');
        }
        if (!S.sesAyar || typeof S.sesAyar !== 'object') S.sesAyar = { bastirma: true, bastirmaMiktar: 40, varsayilanGecis: 'capraz', cihaz: 'varsayilan' };
        if (!Array.isArray(S.assets)) S.assets = [];
        if (!varlikId(['yagmur-cam.ogg'], ['sound'])) {
          S.assets.unshift({ id: 'ders-ortam', name: 'yagmur-cam.ogg', kind: 'sound', meta: 'Ses', seed: 9, scope: 'proje', folder: null });
          notlar.push('Ortam için örnek bir ses ekledim.');
        }
        var kar = ilkKarakterNesne();
        if (kar) {
          if (!kar.ses || typeof kar.ses !== 'object') {
            kar.ses = { ton: 200, hiz: 1, acik: true };
            notlar.push('Karakterine bir konuşma sesi ayarladım; birazdan değiştireceksin.');
          }
          bas.ton = kar.ses.ton;
          bas.hiz = kar.ses.hiz;
        }
        if (!satirBul()) {
          var sc = sahne();
          if (kar && sc) {
            if (!Array.isArray(sc.blocks)) sc.blocks = [];
            sc.blocks.push({ id: 'ders-satir', t: 'line', who: kar.id, face: (kar.exprs && kar.exprs[0] && kar.exprs[0].id) || '', pos: 'orta', text: 'Bu sesi duyuyor musun?' });
            notlar.push('Seslendirme bağlamak için sahnene bir konuşma satırı ekledim.');
          }
        }
        var b = ilkSatir();
        bas.satirSes = b && b.ses ? b.ses : '';
        bas.sesCompSayisi = sesCompListesi().length;
        bas.bastirma = S.sesAyar.bastirma !== false;
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Ses ustalığını yardımsız göster: filtre, perde ve bastırma senin elinde.',
      gorevler: [
        {
          metin: 'Ortam kanalına Radyo filtresi seç',
          bitti: function () { var ch = kanal('ambient'); return !!(ch && ch.filtre === 'radyo'); }
        },
        {
          metin: 'Karakterinin konuşma sesi perdesini 240 Hz yap',
          bitti: function () {
            try {
              var kar = ilkKarakterNesne();
              if (!kar || !kar.ses) return false;
              var once = alistirmaOlc('ton', Number(kar.ses.ton));
              return Number(kar.ses.ton) === 240 && Number(kar.ses.ton) !== once;
            } catch (e) { return false; }
          }
        },
        {
          metin: 'Ses bastırmayı kapat',
          bitti: function () { try { return !!(S.sesAyar && S.sesAyar.bastirma === false); } catch (e) { return false; } }
        }
      ],
      ipuclari: [
        'Mikserde Ortam kartındaki filtre listesinden Radyo\'yu seç.',
        'Konuşma sesi panelinde Perde alanına 240 yazıp Enter\'a bas.',
        'Mikserin altındaki Bastırma işaretini kaldır.'
      ]
    },
    karsilama: {
      baslik: 'Ses ustalığı',
      metin: 'Ortam yatağı kuracak, karakterinin konuşma sesini ayarlayacak ve mikserde filtre ile bastırmayı deneyeceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Ortamı müzikle birlikte çaldırdın, konuşma sesini ve seslendirmeyi ayarladın, mikseri ustaca yönettin.',
      ipucu: 'Şimdi sesleri müzik odasında da toplayıp oyuncuna sunabilirsin.'
    },
    ogrenilenler: [
      'Ortam yatağını sahneye kurma ve döngüleme',
      'Konuşma sesi perdesi, hızı ve denemesi',
      'Satıra seslendirme bağlama ve durumu hazır işaretleme',
      'Mikserde filtre, eğri, bastırma ve VU izleme',
      'Geçmiş ekranında sesi yeniden dinleme'
    ],
    adimlar: [
      {
        id: 'ortam-tanit', bolum: 'Ortam yatakları', kim: 'ayaz', poz: 'anlat', hedef: 'denetci', tur: 'bilgi',
        metin: 'Ortam yatağı, sahne boyunca akan sestir: yağmur, dalga, rüzgâr. Müzikle birlikte çalar; sahne değişirken iki yatak çapraz geçişle bağlanır.',
        hazirla: yazSahne
      },
      {
        id: 'ortam-bilesen-ekle', bolum: 'Ortam yatakları', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="compAdd"][data-sc="scene"]', tur: 'eylem',
        metin: 'Sahnene bir ses bileşeni daha ekleyelim; bu kez ortam için. Bileşen ekle düğmesinden Ses\'i seç.',
        gorev: 'Sahneye bir ses bileşeni daha ekle',
        hazirla: yazSahne,
        bitti: function () { return sesCompListesi().length > bas.sesCompSayisi; }
      },
      {
        id: 'ortam-turu', bolum: 'Ortam yatakları', kim: 'ayaz', poz: 'goster', hedef: function () { return compHedef('tur'); }, tur: 'eylem',
        metin: 'Yeni bileşenin türünü Ortam sesi yap. Böylece müzikten ayrı, ortam kanalında çalar.',
        gorev: 'Ses türünü Ortam sesi yap',
        hazirla: yazSahne,
        bitti: function () { var o = ortamComp(); return !!(o && o.c.kind === 'ortam'); }
      },
      {
        id: 'ortam-dosyasi', bolum: 'Ortam yatakları', kim: 'duman', poz: 'goster', hedef: function () { return compHedef('dosya'); }, tur: 'eylem',
        metin: 'Ortam dosyası olarak yağmur-cam.ogg seç. Sahnen yağmur sesiyle dolacak.',
        gorev: 'Ortam dosyası seç (yağmur-cam.ogg)',
        hazirla: yazSahne,
        bitti: function () {
          var o = ortamComp(); var id = varlikId(['yagmur-cam.ogg'], ['sound']);
          return !!(o && id && o.c.asset === id);
        }
      },
      {
        id: 'ortam-dongusu', bolum: 'Ortam yatakları', kim: 'ayaz', poz: 'goster', hedef: function () { return compHedef('dongu'); }, tur: 'eylem',
        metin: 'Ortamın hiç susmaması gerekir. Döngü anahtarını aç.',
        gorev: 'Ortam döngüsünü aç',
        hazirla: yazSahne,
        bitti: function () { var o = ortamComp(); return !!(o && o.c.loop === true); }
      },
      {
        id: 'blip-ton', bolum: 'Konuşma sesi', kim: 'ayaz', poz: 'goster', hedef: 'karakter-blip-ton', tur: 'eylem',
        metin: 'Karakterin yazarken küçük bir ses çıkarır; buna konuşma sesi denir. Konuşma sesi panelinde karakterinin Perde değerini değiştir, örneğin 300 yaz.',
        gorev: 'Konuşma sesi perdesini değiştir',
        gosterim: { eylem: 'yaz', metin: '300' },
        hazirla: function () {
          var kar = ilkKarakterNesne();
          try {
            if (kar && (!kar.ses || typeof kar.ses !== 'object')) kar.ses = { ton: 200, hiz: 1, acik: true };
            if (kar && kar.ses) bas.ton = kar.ses.ton;
          } catch (e) { }
          konusmaAc();
        },
        bitti: function () {
          try {
            var kar = ilkKarakterNesne();
            return !!(kar && kar.ses && Number(kar.ses.ton) !== Number(bas.ton));
          } catch (e) { return false; }
        }
      },
      {
        id: 'blip-hiz', bolum: 'Konuşma sesi', kim: 'duman', poz: 'goster', hedef: 'karakter-blip-hiz', tur: 'eylem',
        metin: 'Hızı da değiştir: örneğin 1.4 yaparsan karakterin daha hızlı konuşur gibi duyulur.',
        gorev: 'Konuşma sesi hızını değiştir',
        gosterim: { eylem: 'yaz', metin: '1.4' },
        hazirla: function () {
          var kar = ilkKarakterNesne();
          try { if (kar && kar.ses) bas.hiz = kar.ses.hiz; } catch (e) { }
          konusmaAc();
        },
        bitti: function () {
          try {
            var kar = ilkKarakterNesne();
            return !!(kar && kar.ses && Number(kar.ses.hiz) !== Number(bas.hiz));
          } catch (e) { return false; }
        }
      },
      {
        id: 'blip-deneme', bolum: 'Konuşma sesi', kim: 'ayaz', poz: 'anlat', hedef: 'karakter-blip-deneme', tur: 'bilgi',
        metin: 'Dene düğmesi ayarladığın sesi hemen duyurur. Blip sesi anahtarını kapatırsan karakterin sessizce konuşur; bu ayar yalnız o karakteri etkiler.',
        hazirla: konusmaAc
      },
      {
        id: 'satir-sesi-dosya', bolum: 'Seslendirme', kim: 'ayaz', poz: 'goster', hedef: 'satir-ses-dosyasi', tur: 'eylem',
        metin: 'Konuşma satırına gerçek bir ses dosyası bağla. Dosyayı seçince Dinle düğmesi belirir; oyunda satır konuşurken bu dosya çalar, yoksa üretilmiş ses duyulur.',
        gorev: 'Konuşma satırına ses dosyası bağla',
        hazirla: yazSatir,
        bitti: function () { var b = ilkSatir(); return !!(b && b.ses && b.ses !== bas.satirSes); }
      },
      {
        id: 'seslendirme-durum', bolum: 'Seslendirme', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var b = ilkSatir();
          return b ? 'css:[data-a="p3VStatus"][data-b="' + b.id + '"]' : 'css:[data-a="p3VStatus"]';
        },
        metin: 'Seslendirme paneli her satırın kayıt durumunu izler. Karakterinin satırındaki Durum menüsünden Hazır işaretle.',
        gorev: 'Satırın seslendirme durumunu Hazır yap',
        ipucu: { kim: 'duman', metin: 'Durum düğmesi bir menü açar; Hazır satırına dokun.' },
        hazirla: function () {
          var r = satirBul();
          try {
            if (r && typeof U !== 'undefined') { U.scene = r.sahneId; U.sel = { k: 'block', id: r.blok.id }; }
            if (typeof S !== 'undefined') {
              if (!S.voices) S.voices = {};
              var v = S.voices[r.blok.id];
              if (!v || v.status !== 'hazir') S.voices[r.blok.id] = { status: 'taslak', file: 'kayit_' + r.blok.id + '.ogg', dur: '0:04' };
            }
          } catch (e) { }
          wsHazir('seslendirme');
          renderle();
        },
        bitti: function () {
          try {
            var b = ilkSatir();
            return !!(b && S.voices && S.voices[b.id] && S.voices[b.id].status === 'hazir');
          } catch (e) { return false; }
        }
      },
      {
        id: 'filtre-telefon', bolum: 'Mikser ustalığı', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-tur="mikser-filtre"][data-kanal="music"]', tur: 'eylem',
        metin: 'Mikserde Müzik kanalına Telefon filtresi seç. Ses daralır, sanki telefondan geliyor gibi olur. Önizle düğmesiyle farkı duyabilirsin.',
        gorev: 'Müzik kanalına Telefon filtresi seç',
        hazirla: function () {
          mikserAc(function () {
            var ch = kanal('music');
            if (ch) ch.filtre = 'yok';
          });
        },
        bitti: function () { var ch = kanal('music'); return !!(ch && ch.filtre === 'telefon'); }
      },
      {
        id: 'egri-esit', bolum: 'Mikser ustalığı', kim: 'duman', poz: 'goster', hedef: 'css:[data-tur="mikser-egri"][data-kanal="music"]', tur: 'eylem',
        metin: 'Kaydırıcının hissini de değiştir: Müzik kanalında Eşit güç eğrisini seç. VU çubuğu ve tepe değeri ses geldikçe hareket eder.',
        gorev: 'Müzik kanalında Eşit güç eğrisini seç',
        hazirla: function () {
          mikserAc(function () {
            var ch = kanal('music');
            if (ch) ch.egri = 'dogrusal';
          });
        },
        bitti: function () { var ch = kanal('music'); return !!(ch && ch.egri === 'esit'); }
      },
      {
        id: 'bastirma-ac', bolum: 'Mikser ustalığı', kim: 'ayaz', poz: 'goster', hedef: 'mikser-bastirma', tur: 'eylem',
        metin: 'Bastırma açıkken seslendirme sırasında müzik kısılır, sözler öne geçer. Mikserin altındaki Bastırma işaretini aç.',
        gorev: 'Ses bastırmayı aç',
        hazirla: function () {
          mikserAc(function () {
            try {
              if (!S.sesAyar || typeof S.sesAyar !== 'object') S.sesAyar = {};
              S.sesAyar.bastirma = false;
            } catch (e) { }
          });
        },
        bitti: function () { try { return !!(S.sesAyar && S.sesAyar.bastirma === true); } catch (e) { return false; } }
      },
      {
        id: 'onizle-vu', bolum: 'Mikser ustalığı', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="sesOnizle"][data-id="music"]', tur: 'eylem',
        metin: 'Mikserde her kanalın Önizle düğmesi sesi hemen duyurur. Müzik kanalında Önizle\'ye bas: VU çubuğu ve tepe değeri ses ölçülürken hareket eder; alttaki satır çıkış cihazını gösterir.',
        gorev: 'Müzik kanalında Önizle\'ye bas ve VU ölçümünü gör',
        ipucu: { kim: 'duman', metin: 'Düğme Durdur olur; bir kez daha basarsan önizleme susar. Çıkış cihazı satırı bağlı cihazı adıyla ya da Varsayılan çıkış diye gösterir.' },
        hazirla: function () {
          mikserAc(function () {
            try { if (window.ROWL && ROWL.ses) ROWL.ses.durdur(); } catch (e) { }
          });
        },
        bitti: function () {
          try {
            var b = document.querySelector('[data-a="sesOnizle"][data-id="music"]');
            if (b && String(b.textContent || '').trim() === 'Durdur') return true;
            if (window.ROWL && ROWL.ses && typeof ROWL.ses.seviye === 'function') {
              var v = ROWL.ses.seviye('music');
              return !!(v && Number(v.tepe) > 0.01);
            }
          } catch (e) { }
          return false;
        }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Kurduğun ortamı ve konuşma sesini oyunda duy. Oyna panelini aç.',
        gorev: "Oyna'ya bas",
        bitti: function () {
          try { return pg('oyna') || (typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay))); }
          catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-ilerle', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="oyNext"]', tur: 'eylem',
        metin: 'Oyun alanına dokunarak ilerle. Ortam yataklarını, konuşma sesini ve bağlı seslendirmeyi duyacaksın.',
        gorev: 'Oyunda en az bir satır ilerlet',
        bekleme: 1500,
        bitti: function () {
          try {
            if (Y.secimYapildiMi && Y.secimYapildiMi()) return true;
            return !!(typeof OY !== 'undefined' && OY && Array.isArray(OY.hist) && OY.hist.length > 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'gecmis-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="oyOpenSub"][data-sub="log"]', tur: 'eylem',
        metin: 'Geçmiş ekranını aç: konuşulan satırların listesi görünür, sesli satırların yanında Dinle düğmesi belirir.',
        gorev: 'Oyunda Geçmiş ekranını aç',
        bitti: function () { try { return !!(typeof OY !== 'undefined' && OY && OY.screen === 'log'); } catch (e) { return false; } }
      },
      {
        id: 'gecmis-dinle', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="sesGecmisDinle"]', tur: 'eylem',
        metin: 'Şimdi sesli bir satırın yanındaki Dinle düğmesine bas. Satırın sesi baştan çalar; Geçmiş, duyduğun satırı canlı tutar.',
        gorev: 'Geçmişte bir satırın sesini yeniden dinle',
        ipucu: { kim: 'duman', metin: 'Dinle görünmüyorsa oyunda ses bağladığın satıra gelene kadar ilerlet, sonra Geçmiş\'i yeniden aç.' },
        hazirla: function () { bas.voiceTepe = 0; renderle(); },
        bitti: function () {
          try {
            if (window.ROWL && ROWL.ses && typeof ROWL.ses.seviye === 'function') {
              var v = ROWL.ses.seviye('voice');
              var t = v && typeof v.tepe === 'number' ? v.tepe : 0;
              if (t > bas.voiceTepe) bas.voiceTepe = t;
            }
            return bas.voiceTepe > 0.02;
          } catch (e) { return false; }
        }
      }
    ]
  };
})());
