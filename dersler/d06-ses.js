(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var bas = { musicVol: 78, ambientVol: 62, sfxMute: false };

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
  var sesCompIndex = function () {
    var s = sahne();
    if (!s || !Array.isArray(s.comps)) return -1;
    for (var i = 0; i < s.comps.length; i++) if (s.comps[i].t === 'ses') return i;
    return -1;
  };
  var sesComp = function () { var i = sesCompIndex(); var s = sahne(); return i >= 0 && s ? s.comps[i] : null; };
  var compHedef = function (parca) {
    var i = sesCompIndex();
    if (i < 0) return 'css:.comp .cb select.field';
    var kart = '[data-tur="denetci"] .comp-list>section.comp:nth-child(' + (i + 1) + ')';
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
  var muzikId = function () { return varlikId(['deniz-gece.ogg'], ['music']); };
  var efektId = function () { return varlikId(['yagmur-cam.ogg'], ['sound']); };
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
  var pg = function (id) { try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; } };

  return {
    id: 'd06-ses',
    seviye: 2,
    sira: 6,
    baslik: 'Ses ve müzik',
    ozet: 'Sahne müziği bağla, satıra ses efekti koy ve mikserde kanalları ayarla.',
    sure: 8,
    proje: 'hikaye',
    kapsam: ['OY-59', 'OY-60', 'OY-61', 'OY-04'],
    kapsamBilgi: ['OY-62'],
    yardim: { denetci: 'ses-bileseni-ekle', mikser: 'mikser-sessiz', 'onizleme-oyun': 'oyna-ac' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!muzikId()) eksik.push('müzik dosyası');
        if (!efektId()) eksik.push('ses efekti dosyası');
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
        if (!Array.isArray(S.assets)) S.assets = [];
        if (!muzikId()) {
          S.assets.unshift({ id: 'ders-muzik', name: 'deniz-gece.ogg', kind: 'music', meta: 'Müzik, döngü', seed: 3, scope: 'proje', folder: null });
          notlar.push('Kitaplığında müzik olmadığı için örnek bir müzik ekledim.');
        }
        if (!efektId()) {
          S.assets.unshift({ id: 'ders-efekt', name: 'yagmur-cam.ogg', kind: 'sound', meta: 'Ses', seed: 9, scope: 'proje', folder: null });
          notlar.push('Örnek bir ses efekti ekledim.');
        }
        if (!satirBul()) {
          var kar = null;
          try { kar = Y.ilkKarakter && Y.ilkKarakter(); } catch (e) { }
          var sc = sahne();
          if (kar && sc) {
            if (!Array.isArray(sc.blocks)) sc.blocks = [];
            sc.blocks.push({ id: 'ders-satir', t: 'line', who: kar.id, face: (kar.exprs && kar.exprs[0] && kar.exprs[0].id) || '', pos: 'orta', text: 'Bu sesi duyuyor musun?' });
            notlar.push('Ses efekti koymak için sahnene bir konuşma satırı ekledim.');
          }
        }
        var m = kanal('music'), a = kanal('ambient'), fx = kanal('sfx');
        bas.musicVol = m && typeof m.vol === 'number' ? m.vol : 78;
        bas.ambientVol = a && typeof a.vol === 'number' ? a.vol : 62;
        bas.sfxMute = fx ? !!fx.mute : false;
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Sesleri yardımsız ayarla: geçişi, efekti ve ortamı sen yönet.',
      gorevler: [
        {
          metin: 'Sahnenin müzik geçiş türünü Solma yap',
          bitti: function () { try { var s = sahne(); return !!(s && s.musicGecis === 'solma'); } catch (e) { return false; } }
        },
        {
          metin: 'Ses efekti kanalını (SFX) sessize al',
          bitti: function () { var ch = kanal('sfx'); return !!(ch && ch.mute === true); }
        },
        {
          metin: 'Ortam kanalının seviyesini değiştir',
          bitti: function () { var ch = kanal('ambient'); return !!(ch && ch.vol !== bas.ambientVol); }
        }
      ],
      ipuclari: [
        'Geçiş, sahne Denetçisi\'ndeki Müzik geçişi bölümünde.',
        'Mikseri aç ve Ses efekti kartındaki Sessiz düğmesine bas.',
        'Ortam kaydırıcısını oynat; dersin başında kaydettiğim seviyeden farklı olsun.'
      ]
    },
    karsilama: {
      baslik: 'Ses ve müzik',
      metin: 'Kendi hikâyene sahne müziği bağlayacak, bir satıra ses efekti koyacak ve mikseri deneyeceksin. Yaklaşık 8 dakika sürer.'
    },
    bitis: {
      metin: 'Ses düzenin hazır: sahne müziğin çalıyor, efektlerin yerinde ve mikserin dengede.',
      ipucu: 'Bir sonraki adım: konuşma sesini ve seslendirmeyi ustaca ayarlamak.'
    },
    ogrenilenler: [
      'Sahne bileşeni olarak müzik ekleme',
      'Müzik geçiş türleri (anında, solma, çapraz)',
      'Satır içi ses efekti ve seslendirme dosyası bağlama',
      'Mikserde sessiz, tek ve seviye ayarı',
      'Oyna panelinde sesleri duyma'
    ],
    adimlar: [
      {
        id: 'ses-katmanlari', bolum: 'Sahne müziği', kim: 'ayaz', poz: 'anlat', hedef: 'denetci', tur: 'bilgi',
        metin: 'Ses üç yerde yaşar: sahne müziği ve ortamı, satır içi efektler ve mikser. Ayarladıkların Oyna panelinde gerçekten çalar; dosyası olmayan ses prototipte üretilir.',
        hazirla: yazSahne
      },
      {
        id: 'ses-bileseni-ekle', bolum: 'Sahne müziği', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="compAdd"][data-sc="scene"]', tur: 'eylem',
        metin: 'Müziği sahneye bileşen olarak ekleriz. Bileşen ekle düğmesine basıp listeden Ses\'i seç.',
        gorev: 'Sahneye ses bileşeni ekle',
        ipucu: { kim: 'duman', metin: 'Açılan listede Ses, müzik, ortam ve efekti tek kartta toplar.' },
        hazirla: yazSahne,
        bitti: function () { return !!sesComp(); }
      },
      {
        id: 'ses-turu-muzik', bolum: 'Sahne müziği', kim: 'ayaz', poz: 'goster', hedef: function () { return compHedef('tur'); }, tur: 'eylem',
        metin: 'Tür alanından Müzik\'i seç. Böylece bu bileşen sahne boyunca çalan müzik olur.',
        gorev: 'Ses türünü Müzik yap',
        hazirla: yazSahne,
        bitti: function () { var c = sesComp(); return !!(c && c.kind === 'muzik'); }
      },
      {
        id: 'muzik-dosyasi-sec', bolum: 'Sahne müziği', kim: 'duman', poz: 'goster', hedef: function () { return compHedef('dosya'); }, tur: 'eylem',
        metin: 'Şimdi müzik dosyasını seç: deniz-gece.ogg. Dosya listesinde projenin sesleri görünür.',
        gorev: 'Müzik dosyasını seç (deniz-gece.ogg)',
        hazirla: yazSahne,
        bitti: function () { var c = sesComp(); var id = muzikId(); return !!(c && id && c.asset === id); }
      },
      {
        id: 'muzik-dongusu', bolum: 'Sahne müziği', kim: 'ayaz', poz: 'goster', hedef: function () { return compHedef('dongu'); }, tur: 'eylem',
        metin: 'Müziğin dönmesi gerekir. Döngü anahtarını aç; seviye kaydırıcısı da aynı kartta durur.',
        gorev: 'Müzik döngüsünü aç',
        ipucu: { kim: 'duman', metin: 'Solma süreleri ve kanal alanı da aynı kartta; kanal, sesi mikserdeki kanala bağlar.' },
        hazirla: yazSahne,
        bitti: function () { var c = sesComp(); return !!(c && c.loop === true); }
      },
      {
        id: 'muzik-gecisi', bolum: 'Sahne müziği', kim: 'ayaz', poz: 'goster', hedef: 'sahne-muzik-gecisi', tur: 'eylem',
        metin: 'Sahne değişince müzik nasıl geçsin? Sahneye girişte Çapraz geçişi seç; eski müzik yumuşakça yenisine bağlanır.',
        gorev: 'Müzik geçiş türünü Çapraz geçiş yap',
        gosterim: { eylem: 'sec', metin: 'Çapraz geçiş' },
        hazirla: yazSahne,
        bitti: function () { var s = sahne(); return !!(s && s.musicGecis === 'capraz'); }
      },
      {
        id: 'gecis-turleri', bolum: 'Sahne müziği', kim: 'duman', poz: 'dusun', hedef: 'sahne-muzik-gecisi', tur: 'bilgi',
        metin: 'Üç tür var: Anında müzik hemen değişir, Solma eskiyi soldurur, Çapraz ikisini bağlar. Boş bırakırsan proje varsayılanı kullanılır; varsayılan şimdi Çapraz geçiş.',
        hazirla: yazSahne
      },
      {
        id: 'satir-efekti-ekle', bolum: 'Ses efekti', kim: 'duman', poz: 'goster', hedef: 'a:fxAdd', tur: 'eylem',
        metin: 'Tek seferlik sesler satırın içinde olur. Karakterinin konuşma satırını seçip satır içi efekt ekleyelim.',
        gorev: 'Satıra Ses çal efekti ekle',
        ipucu: { kim: 'duman', metin: 'Menüden Ses çal\'ı seç; efekt satır başında ya da sonunda çalabilir.' },
        hazirla: yazSatir,
        bitti: function () {
          var b = ilkSatir();
          return !!(b && Array.isArray(b.effects) && b.effects.some(function (f) { return f.t === 'ses'; }));
        }
      },
      {
        id: 'efekt-dosyasi-sec', bolum: 'Ses efekti', kim: 'ayaz', poz: 'goster', hedef: 'css:.comp-sub .cb .comp-stack>div:nth-child(1)>select.field', tur: 'eylem',
        metin: 'Efektin dosyasını seç: yağmur-cam.ogg. Bu ses o satır ekrana gelince duyulur.',
        gorev: 'Efekt dosyası seç (yağmur-cam.ogg)',
        hazirla: yazSatir,
        bitti: function () {
          var b = ilkSatir(); var id = efektId();
          return !!(b && id && Array.isArray(b.effects) && b.effects.some(function (f) { return f.t === 'ses' && f.asset === id; }));
        }
      },
      {
        id: 'satir-sesi-bagla', bolum: 'Ses efekti', kim: 'ayaz', poz: 'goster', hedef: 'satir-ses-dosyasi', tur: 'eylem',
        metin: 'Satırın kendi seslendirmesini de bağlayabilirsin. Ses dosyası alanından bir ses seç; Dinle düğmesi belirir ve oyun satırı konuşurken bu sesi çalar.',
        gorev: 'Konuşma satırına bir ses dosyası bağla',
        gosterim: { eylem: 'sec', metin: 'dalga-kaya.ogg' },
        hazirla: yazSatir,
        bitti: function () { var b = ilkSatir(); return !!(b && b.ses); }
      },
      {
        id: 'mikser-sessiz', bolum: 'Ses mikseri', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="p3MixMute"][data-id="music"]', tur: 'eylem',
        metin: 'Mikser bütün kanalların dengesini tutar. Müzik kanalını sessize alıp farkı gör.',
        gorev: 'Müzik kanalını sessize al',
        hazirla: function () {
          mikserAc(function () {
            var ch = kanal('music');
            if (ch) ch.mute = false;
          });
        },
        bitti: function () { var ch = kanal('music'); return !!(ch && ch.mute === true); }
      },
      {
        id: 'mikser-seviye', bolum: 'Ses mikseri', kim: 'ayaz', poz: 'goster', hedef: 'css:input[aria-label="Müzik seviyesi"]', tur: 'eylem',
        metin: 'Kanalın seviyesini kaydırıcıdan değiştir. Ana çıkış da aynı panelde, en üstte durur.',
        gorev: 'Müzik kanal seviyesini değiştir',
        hazirla: function () {
          mikserAc(function () {
            var ch = kanal('music');
            if (ch) ch.vol = bas.musicVol;
          });
        },
        bitti: function () { var ch = kanal('music'); return !!(ch && ch.vol !== bas.musicVol); }
      },
      {
        id: 'mikser-tek', bolum: 'Ses mikseri', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="p3MixSolo"][data-id="ambient"]', tur: 'eylem',
        metin: 'Tek düğmesi yalnız o kanalı bırakır, ötekileri susturur. Ortam kanalında deneyelim.',
        gorev: 'Ortam kanalını Tek yap',
        ipucu: { kim: 'duman', metin: 'Sıfırla düğmesi mikseri baştan yazar; korkmadan dene.' },
        hazirla: function () {
          mikserAc(function () {
            var ch = kanal('ambient');
            if (ch) ch.solo = false;
          });
        },
        bitti: function () { var ch = kanal('ambient'); return !!(ch && ch.solo === true); }
      },
      {
        id: 'kanallar-bilgi', bolum: 'Ses mikseri', kim: 'ayaz', poz: 'anlat', hedef: 'mikser-cihaz', tur: 'bilgi',
        metin: 'Beş kanal var: Müzik, Ortam, Ses efekti, Seslendirme ve Arayüz. Her kanalda seviye eğrisi seçilir: Doğrusal ya da Eşit güç. Filtreleri ve VU göstergesini Ses ustalığı dersinde deneyeceksin.',
        hazirla: function () { mikserAc(null); }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Sıra dinlemekte. Oyna panelini aç ve az önce kurduğun sesleri oyunda duy.',
        gorev: "Oyna'ya bas",
        bitti: function () {
          try { return pg('oyna') || (typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay))); }
          catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-ilerle', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="oyNext"]', tur: 'eylem',
        metin: 'Oyun alanına dokunarak ilk satırları ilerlet. Müziği ve satırdaki efekti duyacaksın; konuşma satırında bağlı sesin de çalar.',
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
        id: 'ses-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Müziği sahneye bağladın, satıra efekt koydun ve kanalları dengeledin. Hepsi aynı ayarlardan oyununda duyulur.'
      }
    ]
  };
})());
