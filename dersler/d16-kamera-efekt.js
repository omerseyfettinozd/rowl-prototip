(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = { parcacikSayi: 0, donusOnceYok: false };
  var videoIzle = false;
  var alcParcacik = null;
  var alcParcacikBaslangic = function () {
    if (alcParcacik === null) alcParcacik = tumParcacikSayi();
    return alcParcacik;
  };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var git = function (v) { try { var y = Y(); if (typeof y.goGuvenli === 'function') y.goGuvenli(v); else if (typeof y.git === 'function') y.git(v); } catch (e) { } try { if (typeof go === 'function') go(v); } catch (e) { } };
  var panelAc = function (ad) { try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { } try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { } };
  var pg = function (id) { try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(id); } catch (e) { } try { return typeof panelGorunur === 'function' && !!panelGorunur(id); } catch (e) { return false; } };
  var oy = function () { try { if (typeof OY !== 'undefined' && OY) return OY; } catch (e) { } return null; };

  var ilkId = function () {
    try { var s = Y().ilkSahne && Y().ilkSahne(); if (s && s.id) return s.id; } catch (e) { }
    try { if (typeof S !== 'undefined' && S.start && S.scenes && S.scenes[S.start]) return S.start; } catch (e) { }
    try { return (typeof S !== 'undefined' && S.scenes) ? Object.keys(S.scenes)[0] : null; } catch (e) { return null; }
  };
  var ilkSahne = function () { try { var id = ilkId(); return (id && typeof S !== 'undefined' && S.scenes) ? S.scenes[id] : null; } catch (e) { return null; } };
  var sahneComp = function (tip) {
    try {
      var s = ilkSahne();
      if (s && Array.isArray(s.comps)) {
        for (var i = 0; i < s.comps.length; i++) if (s.comps[i] && s.comps[i].t === tip) return s.comps[i];
      }
    } catch (e) { }
    return null;
  };
  var ilkSatir = function () {
    try {
      var s = ilkSahne();
      if (s && Array.isArray(s.blocks)) {
        for (var i = 0; i < s.blocks.length; i++) {
          var b = s.blocks[i];
          if (b && (b.t === 'narr' || b.t === 'line')) return b;
        }
      }
    } catch (e) { }
    return null;
  };
  var satirdaFxVar = function (tip) {
    try {
      var b = ilkSatir();
      return !!(b && Array.isArray(b.effects) && b.effects.some(function (f) { return f && f.t === tip; }));
    } catch (e) { return false; }
  };
  var tumParcacikSayi = function () {
    var n = 0;
    try {
      if (typeof S !== 'undefined' && S.scenes) {
        Object.keys(S.scenes).forEach(function (id) {
          var s = S.scenes[id];
          ((s && s.blocks) || []).forEach(function (b) {
            ((b && b.effects) || []).forEach(function (f) { if (f && f.t === 'parcacik') n++; });
          });
        });
      }
    } catch (e) { }
    return n;
  };
  var yazaSahne = function () {
    git('yaz');
    try {
      var id = ilkId();
      if (typeof U !== 'undefined' && id) { U.scene = id; U.obj = null; U.sel = { k: 'scene', id: id }; }
    } catch (e) { }
    renderle();
    panelAc('denetci');
    renderle();
  };
  var yazaSatir = function () {
    git('yaz');
    try {
      var id = ilkId(); var b = ilkSatir();
      if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = b ? { k: 'block', id: b.id } : { k: 'scene', id: id }; }
    } catch (e) { }
    renderle();
    panelAc('denetci');
    renderle();
  };
  var sahneyeGit = function () {
    git('sahne');
    try {
      var id = ilkId();
      if (typeof U !== 'undefined' && id) { U.scene = id; U.obj = null; U.sahneInspTab = 'scene'; }
    } catch (e) { }
    renderle();
    panelAc('denetci');
    renderle();
  };
  var satirFxTemizle = function (tip) {
    try {
      var b = ilkSatir();
      if (b && Array.isArray(b.effects)) b.effects = b.effects.filter(function (f) { return !(f && f.t === tip); });
    } catch (e) { }
  };
  var compAddHazirla = function (alan) {
    return function () {
      alan();
      try {
        var s = ilkSahne();
        if (s && !Array.isArray(s.comps)) s.comps = [];
      } catch (e) { }
      renderle();
    };
  };

  return {
    id: 'd16-kamera-efekt',
    seviye: 3,
    sira: 12,
    baslik: 'Kamera, geçiş ve ekran efektleri',
    ozet: 'Kamera yakınlaştır, geçiş ve ekran efektleri ekle; satır efektleriyle oyunu güzelleştir.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['OY-48', 'OY-49', 'OY-50', 'OY-51', 'OY-52', 'OY-53', 'OY-68'],
    yardim: { denetci: 'kamera-ekle', yaz: 'kamera-giris', 'onizleme-oyun': 'oyuna-bas' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!ilkSahne()) eksik.push('sahne');
        else if (!ilkSatir()) eksik.push('anlatım ya da konuşma satırı');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        var s = ilkSahne();
        if (s) {
          if (!Array.isArray(s.comps)) s.comps = [];
          if (!Array.isArray(s.blocks)) s.blocks = [];
          if (!ilkSatir()) {
            var narr = { id: 'ders-kamera-satri', t: 'narr', text: 'Uzakta bir ışık titriyor.' };
            var ci = -1;
            for (var i = 0; i < s.blocks.length; i++) if (s.blocks[i] && s.blocks[i].t === 'choice') { ci = i; break; }
            if (ci >= 0) s.blocks.splice(ci, 0, narr); else s.blocks.push(narr);
            notlar.push('Efekt denemek için sahnene kısa bir anlatım satırı ekledim.');
          }
        }
        bas.parcacikSayi = tumParcacikSayi();
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Kamera, geçiş ve ekran efektleri',
      metin: 'Hikâyene kamera yakınlaştırması, sahne geçişleri ve ekran efektleri ekleyeceksin. Sonunda hepsini Oyna panelinde oynayarak göreceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Kamerayı yakınlaştırdın, geçiş ve efekt bileşenlerini ekledin, satır efektleriyle oyunu oynattın.',
      ipucu: 'Bir sonraki adım: zengin metinle satırlarını biçimlendir.'
    },
    ogrenilenler: ['Kamera bileşeni, yakınlaştırma, önizleme ve kapalı Dönüş alanı', 'Sarsıntı ön ayarları', 'Sahne geçiş türleri ve süresi', 'Ekran efektleri ve vinyet', 'Satırda kamera, ekran ve parçacık efektleri', 'Ara sahne videosu ve Atla'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Efektleri yardımsız büyüt: sarsıntıyı güçlendir, geçişi değiştir, yeni parçacık ekle.',
      gorevler: [
        {
          metin: 'Kameranın sarsıntı ön ayarını Güçlü yap',
          bitti: function () { var c = sahneComp('kamera'); return !!(c && c.shakePreset === 'guclu'); }
        },
        {
          metin: 'Geçiş türünü İtme, soldan yap',
          bitti: function () { var c = sahneComp('gecis'); return !!(c && c.kind === 'itme-sol'); }
        },
        {
          metin: 'Bir satıra daha Parçacık efekti ekle',
          bitti: function () { return tumParcacikSayi() > alcParcacikBaslangic(); }
        }
      ],
      ipuclari: [
        'Yaz kipinde sahneyi seç; Denetçi kamera kartında ön ayarı Güçlü yap.',
        'Geçiş kartındaki Geçiş türü listesinden İtme, soldan seç.',
        'Bir satırı seçip Satır içi efekt menüsünden Parçacık ekle.'
      ]
    },
    adimlar: [
      {
        id: 'kamera-giris', bolum: 'Kamera', kim: 'ayaz', poz: 'anlat', hedef: 'denetci', tur: 'bilgi',
        metin: "Kamera, geçiş, efekt ve video sahnenin bileşenleridir; Denetçi'de eklenir, Oyna'da uygulanır. Odak nesnesi, süre ve yumuşatma eğrisi de aynı karttadır; en alttaki Dönüş alanına da birazdan bakacağız.",
        hazirla: yazaSahne
      },
      {
        id: 'kamera-ekle', bolum: 'Kamera', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="compAdd"][data-sc="scene"]', tur: 'eylem',
        metin: "Sahne bileşenlerinden başlayalım. Bileşen ekle düğmesinden Kamera'yı seç.",
        gorev: 'Kamera bileşenini ekle',
        ipucu: { kim: 'duman', metin: 'Açılan listede Kamera, Yakınlaştır ve kaydırma ayarlarıyla gelir.' },
        hazirla: compAddHazirla(yazaSahne),
        bitti: function () { return !!sahneComp('kamera'); }
      },
      {
        id: 'kamera-donus', bolum: 'Kamera', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            var el = document.querySelector('[data-tur="kamera-donus"]');
            if (el && el.getBoundingClientRect().width > 0) return 'kamera-donus';
            var secs = document.querySelectorAll('.comp-list>section.comp');
            for (var i = 0; i < secs.length; i++) {
              var t = secs[i].querySelector('.comp-title');
              if (t && t.textContent.indexOf('Kamera') >= 0) return 'css:.comp-list>section.comp:nth-child(' + (i + 1) + ') .comp-title';
            }
          } catch (e) { }
          return 'denetci';
        },
        metin: 'Kamera kartını genişlet ve en alttaki Dönüş alanına bak. Alan kapalı ve değeri 0 görünür; bu sürümde kamera dönüşü çalışmaz, öbür kamera ayarları çalışır.',
        gorev: 'Dönüş alanının kapalı olduğunu gör',
        hazirla: function () {
          yazaSahne();
          try {
            var s = ilkSahne();
            if (s && Array.isArray(s.comps) && typeof U !== 'undefined') {
              if (!U.compFold) U.compFold = {};
              for (var i = 0; i < s.comps.length; i++) {
                if (s.comps[i] && s.comps[i].t === 'kamera') { U.compFold['scene:' + s.id + ':' + i + ':kamera'] = true; break; }
              }
            }
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          try {
            var el = document.querySelector('[data-tur="kamera-donus"]');
            if (!el || !(el.getBoundingClientRect().width > 0)) { bas.donusOnceYok = true; return false; }
            var inp = el.querySelector('input');
            return !!(bas.donusOnceYok && sahneComp('kamera') && inp && inp.disabled);
          } catch (e) { return false; }
        }
      },
      {
        id: 'kamera-yakinlas', bolum: 'Kamera', kim: 'ayaz', poz: 'goster', hedef: 'css:input[data-dlabel="Yakınlaştır"]', tur: 'eylem',
        metin: 'Kamera kartında Yakınlaştır alanına 120 yaz. Sahne, oyunun başında bu kadar yakın görünür.',
        gorev: 'Yakınlaştırmayı 120 yap',
        gosterim: { eylem: 'yaz', metin: '120' },
        hazirla: function () {
          yazaSahne();
          try { var c = sahneComp('kamera'); if (c && Number(c.zoom) >= 115) c.zoom = 100; } catch (e) { }
          renderle();
        },
        bitti: function () { var c = sahneComp('kamera'); return !!(c && Number(c.zoom) >= 115); }
      },
      {
        id: 'kamera-onizle', bolum: 'Kamera', kim: 'ayaz', poz: 'goster', hedef: 'sahne-onizle', tur: 'eylem',
        metin: "Önizle düğmesi kamerayı Sahne kipinde gösterir; oyunu başlatmadan sonucu görürsün. Önizle'ye bas ve yakınlaşmayı izle.",
        telefonMetin: "Önizle'ye bas; kamera sahnede yakınlaşıp geri döner. Sonuç örtülürse sahne paneline dönüp bak.",
        gorev: 'Önizle düğmesine bas',
        hazirla: sahneyeGit,
        bitti: function () {
          try {
            var st = document.querySelector('#stage');
            return !!(st && (st.classList.contains('sx-previewing') || /scale\(1\.2\)/.test(st.style.transform || '')));
          } catch (e) { return false; }
        }
      },
      {
        id: 'kamera-sarsinti', bolum: 'Kamera', kim: 'duman', poz: 'goster', hedef: 'kamera-sarsinti-onayar', tur: 'eylem',
        metin: "Sarsıntı ön ayarı şiddeti hazır verir: Hafif, Orta ve Güçlü. Orta'yı seç; sahne girişi kısa bir sarsıntıyla gelir.",
        gorev: 'Sarsıntı ön ayarını Orta yap',
        gosterim: { eylem: 'sec', metin: 'Orta' },
        hazirla: function () {
          yazaSahne();
          try {
            var c = sahneComp('kamera');
            if (c && c.shakePreset === 'orta') { c.shakePreset = 'yok'; c.shake = 0; c.shakeDur = 0.6; }
          } catch (e) { }
          renderle();
        },
        bitti: function () { var c = sahneComp('kamera'); return !!(c && c.shakePreset === 'orta' && Number(c.shake) > 0); }
      },
      {
        id: 'gecis-ekle', bolum: 'Geçiş ve efekt', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="compAdd"][data-sc="scene"]', tur: 'eylem',
        metin: "Şimdi sahne geçişini ekleyelim. Bileşen ekle düğmesinden Geçiş'i seç.",
        gorev: 'Geçiş bileşenini ekle',
        hazirla: compAddHazirla(yazaSahne),
        bitti: function () { return !!sahneComp('gecis'); }
      },
      {
        id: 'gecis-turu', bolum: 'Geçiş ve efekt', kim: 'ayaz', poz: 'goster', hedef: 'gecis-turu', tur: 'eylem',
        metin: 'Geçiş türünü İris içeri yap. Öbür türler yok, solmalar, silmeler, benekli geçiş, itmeler ve flaştır; giriş, çıkış ya da ikisi için seçilir.',
        gorev: 'Geçiş türünü İris içeri yap',
        ipucu: { kim: 'duman', metin: 'Süre ve renk de aynı karttadır; iris perdeyi daireyle açar.' },
        gosterim: { eylem: 'sec', metin: 'İris içeri' },
        hazirla: function () {
          yazaSahne();
          try { var c = sahneComp('gecis'); if (c && c.kind === 'iris-iceri') c.kind = 'siyaha-solma'; } catch (e) { }
          renderle();
        },
        bitti: function () { var c = sahneComp('gecis'); return !!(c && c.kind === 'iris-iceri'); }
      },
      {
        id: 'efekt-ekle', bolum: 'Geçiş ve efekt', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="compAdd"][data-sc="scene"]', tur: 'eylem',
        metin: "Sırada Efekt bileşeni var. Bileşen ekle düğmesinden Efekt'i seç; bu, sahnenin havasını belirler.",
        gorev: 'Efekt bileşenini ekle',
        hazirla: compAddHazirla(yazaSahne),
        bitti: function () { return !!sahneComp('efekt'); }
      },
      {
        id: 'vinyet-yap', bolum: 'Geçiş ve efekt', kim: 'ayaz', poz: 'goster', hedef: 'css:input[data-dlabel="Vinyet"]', tur: 'eylem',
        metin: 'Vinyet alanına 40 yaz; kenarlar kararır, göz ortaya gider. Aynı kartta hava, parçacık, flaş, ton ve renk filtresi de vardır.',
        gorev: 'Vinyeti 40 yap',
        gosterim: { eylem: 'yaz', metin: '40' },
        hazirla: function () {
          yazaSahne();
          try { var c = sahneComp('efekt'); if (c && Number(c.vinyet) >= 35) c.vinyet = 0; } catch (e) { }
          renderle();
        },
        bitti: function () { var c = sahneComp('efekt'); return !!(c && Number(c.vinyet) >= 35); }
      },
      {
        id: 'satir-kamera-ekle', bolum: 'Satırda', kim: 'ayaz', poz: 'goster', hedef: 'a:fxAdd', tur: 'eylem',
        metin: "Şimdi satıra özel efektler. İlk satırı seçtim; Satır içi efekt menüsünden Kamera'yı ekle, yakınlaştırma o satırda uygulanır.",
        gorev: "Satıra Kamera efekti ekle",
        ipucu: { kim: 'duman', metin: 'Menünün alt bölümünde kayıtlı efektler durur: Kamera, Ekran efekti ve Parçacık.' },
        hazirla: function () { yazaSatir(); satirFxTemizle('kamera'); renderle(); },
        bitti: function () { return satirdaFxVar('kamera'); }
      },
      {
        id: 'satir-sarsinti-ekle', bolum: 'Satırda', kim: 'duman', poz: 'goster', hedef: 'a:fxAdd', tur: 'eylem',
        metin: 'Bir de Sarsıntı ekle. Bu satır oynarken ekran kısa süre sallanır; kartında ön ayarı da seçebilirsin.',
        gorev: "Satıra Sarsıntı efekti ekle",
        hazirla: function () { yazaSatir(); satirFxTemizle('sarsinti'); renderle(); },
        bitti: function () { return satirdaFxVar('sarsinti'); }
      },
      {
        id: 'satir-ekran-ekle', bolum: 'Satırda', kim: 'ayaz', poz: 'goster', hedef: 'a:fxAdd', tur: 'eylem',
        metin: 'Ekran efekti; flaş, vinyet, ton ve renk filtresini satırda uygular. Ekran efekti ni ekle; hazır flaş ayarıyla gelir.',
        gorev: "Satıra Ekran efekti ekle",
        hazirla: function () { yazaSatir(); satirFxTemizle('ekran'); renderle(); },
        bitti: function () { return satirdaFxVar('ekran'); }
      },
      {
        id: 'satir-parcacik-ekle', bolum: 'Satırda', kim: 'duman', poz: 'goster', hedef: 'a:fxAdd', tur: 'eylem',
        metin: 'Son satır efekti Parçacık. Yağmur hazır gelir; kartından kar, toz, yaprak, kıvılcım ya da sis de seçebilirsin.',
        gorev: "Satıra Parçacık efekti ekle",
        hazirla: function () { yazaSatir(); satirFxTemizle('parcacik'); renderle(); },
        bitti: function () { return satirdaFxVar('parcacik'); }
      },
      {
        id: 'video-ekle', bolum: 'Satırda', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="compAdd"][data-sc="scene"]', tur: 'eylem',
        metin: "Son bileşen video. Bileşen ekle'den Video'yu seç; sahneye girişte ara sahne oynar, dosya yoksa yer tutucu ve Atla görünür.",
        gorev: 'Video bileşenini ekle',
        ipucu: { kim: 'duman', metin: 'Atlanabilir anahtarı açık gelirse oyuncu ara sahneyi geçebilir.' },
        hazirla: compAddHazirla(yazaSahne),
        bitti: function () { return !!sahneComp('video'); }
      },
      {
        id: 'oyuna-bas', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Her şeyi kurduk. Oyna düğmesine bas; geçiş, kamera ve efektler oyunda çalışacak.',
        gorev: "Oyna düğmesine bas",
        hazirla: yazaSahne,
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'videoyu-atla', bolum: 'Oyna', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try { if (document.querySelector('[data-a="sxVideoAtla"]')) return 'css:[data-a="sxVideoAtla"]'; } catch (e) { }
          return null;
        },
        metin: 'Oyunun başında ara sahne yer tutucusu açılır. Atla düğmesine basıp oyuna dön.',
        gorev: "Ara sahnede Atla'ya bas",
        bekleme: 2000,
        hazirla: function () { videoIzle = false; },
        bitti: function () {
          try {
            if (!sahneComp('video')) return pg('oyna');
            var o = oy();
            var bekliyor = !!(o && o.st && o.st.wait === 'sx-video');
            var ovrtu = !!document.querySelector('.sx-video');
            if (bekliyor || ovrtu) videoIzle = true;
            return pg('oyna') && videoIzle && !bekliyor && !ovrtu;
          } catch (e) { return false; }
        }
      },
      {
        id: 'oyunu-izle', bolum: 'Oyna', kim: 'ayaz', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Oyunu ilerlet. Yakınlaşmayı, sarsıntıyı, vinyeti ve parçacığı ilk satırlarda göreceksin; sonra seçim gelir.',
        gorev: 'Oyunu ilerlet, efektleri izle',
        ipucu: { kim: 'duman', metin: 'Oyun alanına tıklamak ya da boşluk ilerletir.' },
        bekleme: 2500,
        bitti: function () {
          try {
            var o = oy();
            if (!o || !o.st) return false;
            var ilk = ilkSatir();
            return Number(o.st.bi) >= 1 || (ilk && o.st.last !== ilk.id);
          } catch (e) { return false; }
        }
      }
    ]
  };
})());
