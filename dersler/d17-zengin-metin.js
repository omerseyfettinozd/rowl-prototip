(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = { italikSayi: 0, uSayi: 0, sozlukIds: {}, varId: '', fontAdi: 'Inter' };
  var denemeId = null, denemeSid = null;
  var alc = null;
  var alcBaslangic = function () {
    if (alc) return alc;
    alc = { italik: say(denemeMetin(), '<i>'), u: say(denemeMetin(), '<u>'), sozlukIds: {} };
    try {
      ((typeof S !== 'undefined' && Array.isArray(S.sozluk)) ? S.sozluk : []).forEach(function (g) { if (g && g.id) alc.sozlukIds[String(g.id)] = true; });
    } catch (e) { }
    return alc;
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
  var denemeBlok = function () {
    try {
      if (typeof S === 'undefined' || !S.scenes) return null;
      var ara = function (sid) {
        var s = S.scenes[sid];
        if (s && Array.isArray(s.blocks)) {
          for (var i = 0; i < s.blocks.length; i++) if (s.blocks[i] && s.blocks[i].id === denemeId) return s.blocks[i];
        }
        return null;
      };
      return ara(denemeSid) || ara(ilkId()) || null;
    } catch (e) { return null; }
  };
  var denemeMetin = function () { try { var b = denemeBlok(); return b && typeof b.text === 'string' ? b.text : ''; } catch (e) { return ''; } };
  var say = function (metin, parca) {
    var n = 0, i = 0;
    try {
      while (parca) { var j = String(metin || '').indexOf(parca, i); if (j < 0) break; n++; i = j + parca.length; }
    } catch (e) { }
    return n;
  };
  var kelimeSec = function (kelime) {
    try {
      if (!denemeId) return;
      var el = document.querySelector('.tx[data-keep="t' + denemeId + '"]');
      if (!el) return;
      el.focus();
      var txt = el.textContent || '';
      var i = kelime ? txt.indexOf(kelime) : -1;
      var sel = window.getSelection();
      if (!sel) return;
      if (i < 0 || !kelime) {
        var r0 = document.createRange();
        r0.selectNodeContents(el);
        sel.removeAllRanges(); sel.addRange(r0);
      } else {
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        var n, acc = 0, sN = null, eN = null, sO = 0, eO = 0;
        while ((n = walker.nextNode())) {
          var len = (n.nodeValue || '').length;
          if (!sN && i <= acc + len) { sN = n; sO = i - acc; }
          if (!eN && i + kelime.length <= acc + len) { eN = n; eO = i + kelime.length - acc; }
          acc += len;
        }
        if (!sN || !eN) return;
        var r = document.createRange();
        r.setStart(sN, sO); r.setEnd(eN, eO);
        sel.removeAllRanges(); sel.addRange(r);
      }
      try { document.dispatchEvent(new Event('selectionchange')); } catch (e) { }
    } catch (e) { }
  };
  var yazaDeneme = function (denetciAc) {
    git('yaz');
    try {
      var id = ilkId(); var b = denemeBlok();
      if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = b ? { k: 'block', id: b.id } : { k: 'scene', id: id }; }
    } catch (e) { }
    renderle();
    if (denetciAc !== false) { panelAc('denetci'); renderle(); }
  };
  var sozSecHazirla = function (kelime) {
    return function () {
      var id = ilkId(); var b = denemeBlok();
      git('yaz');
      try {
        if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = b ? { k: 'block', id: b.id } : { k: 'scene', id: id }; }
      } catch (e) { }
      renderle();
      kelimeSec(kelime);
      panelAc('denetci');
      renderle();
    };
  };

  return {
    id: 'd17-zengin-metin',
    seviye: 3,
    sira: 13,
    baslik: 'Zengin metin',
    ozet: 'Satırlarını etiketlerle biçimlendir, sözlük bağlantıları kur ve daktiloyu hızlandır.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['OY-54', 'OY-54b', 'EK-38', 'OY-02', 'ED-07'],
    kapsamBilgi: [],
    yardim: { denetci: 'kalin-yap', sozluk: 'sozluk-ac', yaz: 'zg-giris', 'onizleme-oyun': 'oyuna-bas' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!ilkSahne()) eksik.push('sahne');
        if (typeof S !== 'undefined' && (!Array.isArray(S.vars) || !S.vars.length)) eksik.push('değişken');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      alc = null;
      try {
        var s = ilkSahne();
        if (s) {
          denemeSid = s.id;
          if (!Array.isArray(s.blocks)) s.blocks = [];
          if (!Array.isArray(S.vars)) S.vars = [];
          if (typeof S !== 'undefined' && !Array.isArray(S.sozluk)) S.sozluk = [];
          if (!S.vars.length) {
            S.vars.push({ id: 'ders-guven', name: 'Güven', v: 3 });
            notlar.push('Değişken işaretini denemek için projene Güven adlı bir değişken ekledim.');
          }
          var mevcut = null;
          for (var i = 0; i < s.blocks.length; i++) {
            var b = s.blocks[i];
            if (b && (b.t === 'narr' || b.t === 'line') && typeof b.text === 'string' && b.text.indexOf('Fenerin ışığı titriyor') === 0) { mevcut = b; break; }
          }
          if (mevcut) {
            denemeId = mevcut.id;
          } else {
            denemeId = 'ders-deneme';
            var yeni = { id: denemeId, t: 'narr', text: 'Fenerin ışığı titriyor; sana güvenim arttı.' };
            var ci = -1;
            for (var j = 0; j < s.blocks.length; j++) if (s.blocks[j] && s.blocks[j].t === 'choice') { ci = j; break; }
            if (ci >= 0) s.blocks.splice(ci, 0, yeni); else s.blocks.push(yeni);
            notlar.push('Biçim denemek için sahnene kısa bir deneme satırı ekledim.');
          }
          try {
            var fonts = (S.assets || []).filter(function (a) { return a && a.kind === 'font' && a.name; });
            if (fonts.length) bas.fontAdi = String(fonts[0].name);
          } catch (e) { }
        }
        bas.varId = (typeof S !== 'undefined' && Array.isArray(S.vars) && S.vars[0]) ? String(S.vars[0].id) : '';
        var metin = denemeMetin();
        bas.italikSayi = say(metin, '<i>');
        bas.uSayi = say(metin, '<u>');
        bas.sozlukIds = {};
        try {
          ((typeof S !== 'undefined' && S.sozluk) || []).forEach(function (g) { if (g && g.id) bas.sozlukIds[String(g.id)] = true; });
        } catch (e) { }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Zengin metin ve daktilo',
      metin: 'Satırlarına renk, boyut ve hız etiketleri ekleyecek, sözlük bağlantısı kuracak ve sonucu Oyna panelinde göreceksin. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Satırını biçimlendirdin, sözlük bağlantısı ve değişken işareti ekledin, oyunda daktiloyla izledin.',
      ipucu: 'Bir sonraki adım: katmanlı karakter ve hareket.'
    },
    ogrenilenler: ['Kalın, renk ve boyut etiketleri', 'Hız ve bekle etiketleriyle daktilo', 'Titreme ve dalga hareketleri', 'Sözlük girdisi ve bağlantı etiketi', 'Yazı tipi ve okunuş etiketleri', 'Değişken işaretiyle canlı değer'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Biçimleri yardımsız büyüt: italik ve altı çizili ekle, yeni sözlük bağlantısı kur.',
      gorevler: [
        {
          metin: 'Deneme satırındaki bir sözcüğü İtalik yap',
          bitti: function () { return say(denemeMetin(), '<i>') > alcBaslangic().italik; }
        },
        {
          metin: 'Deneme satırının sonuna altı çizili bir sözcük yaz',
          bitti: function () { return say(denemeMetin(), '<u>') > alcBaslangic().u; }
        },
        {
          metin: 'Sözlüğe yeni bir girdi ekleyip bir sözcüğü ona bağla',
          bitti: function () {
            try {
              var metin = denemeMetin();
              var liste = (typeof S !== 'undefined' && Array.isArray(S.sozluk)) ? S.sozluk : [];
              var baslangic = alcBaslangic();
              for (var i = 0; i < liste.length; i++) {
                var g = liste[i];
                if (g && g.id && !baslangic.sozlukIds[String(g.id)] && metin.indexOf('<link=' + g.id + '>') >= 0) return true;
              }
            } catch (e) { }
            return false;
          }
        }
      ],
      ipuclari: [
        "Yaz'da deneme satırını aç, bir sözcüğü seçip Biçim bölümünden İtalik düğmesine bas.",
        'Satırın sonuna tıkla ve <u>deniz</u> yaz.',
        'Sözlük panelinden yeni girdi ekle; Bağlantı listesinden onu seçip bir sözcüğü bağla.'
      ]
    },
    adimlar: [
      {
        id: 'zg-giris', bolum: 'Biçimler', kim: 'ayaz', poz: 'anlat', hedef: 'zg-bicim', tur: 'bilgi',
        metin: "Etiketler satır metnine yazılır; oyuncu biçimli görür, sen Yaz'da soluk etiketleri görürsün. Kalın, italik, altı çizgi, renk, boyut, hız, bekle, titreme, dalga, okunuş, yazı tipi ve bağlantı Denetçi'deki Biçim bölümündedir.",
        hazirla: function () { yazaDeneme(true); }
      },
      {
        id: 'kalin-yap', bolum: 'Biçimler', kim: 'ayaz', poz: 'goster', hedef: 'zg-kalin', tur: 'eylem',
        metin: 'Seçili sözcüğü Kalın düğmesiyle kalın yap. Önizleme kutusunda sonucu hemen görürsün.',
        gorev: 'Seçili sözcüğü Kalın yap',
        hazirla: sozSecHazirla('titriyor'),
        bitti: function () { return denemeMetin().indexOf('<b>') >= 0; }
      },
      {
        id: 'renk-yap', bolum: 'Biçimler', kim: 'duman', poz: 'goster', hedef: 'zg-renk-dugme', tur: 'eylem',
        metin: 'Renk düğmesi, seçili sözcüğü listedeki renkle boyar. Sarı ışık hazır seçilidir; düğmeye bas.',
        gorev: 'Seçili sözcüğü renklendir',
        gosterim: { eylem: 'sec', metin: 'Renk' },
        hazirla: sozSecHazirla('ışığı'),
        bitti: function () { return denemeMetin().indexOf('<color=') >= 0; }
      },
      {
        id: 'boyut-yap', bolum: 'Biçimler', kim: 'ayaz', poz: 'goster', hedef: 'zg-boyut-dugme', tur: 'eylem',
        metin: 'Boyut düğmesi seçili sözcüğü Büyük yapar. Küçük ile Çok büyük arası liste de aynı bölümde durur.',
        gorev: 'Seçili sözcüğü Büyük yap',
        gosterim: { eylem: 'sec', metin: 'Boyut' },
        hazirla: sozSecHazirla('güvenim'),
        bitti: function () { return denemeMetin().indexOf('<size=') >= 0; }
      },
      {
        id: 'hiz-etiketi', bolum: 'Hız ve hareket', kim: 'ayaz', poz: 'goster', hedef: 'zg-hiz-dugme', tur: 'eylem',
        metin: "Hız etiketi seçili sözcüğü hızlı ya da yavaş açar; oyuncunun genel metin hızı Ayarlar'da 1×, 2× ve Anında seçenekleriyle ayrıca vardır. Fenerin sözcüğünü Hız düğmesiyle sar.",
        gorev: 'Seçili sözcüğü Hız etiketiyle sar',
        gosterim: { eylem: 'sec', metin: 'Hız' },
        hazirla: sozSecHazirla('Fenerin'),
        bitti: function () { return denemeMetin().indexOf('<speed=') >= 0; }
      },
      {
        id: 'bekle-etiketi', bolum: 'Hız ve hareket', kim: 'duman', poz: 'goster', hedef: 'zg-bekle-dugme', tur: 'eylem',
        metin: 'Bekle düğmesi seçili sözcüğün önüne kısa bir duraksama koyar; sözcüğü silmez. Bekle ye bas, oyunda fark edeceksin.',
        gorev: 'Bekle etiketi ekle',
        gosterim: { eylem: 'sec', metin: 'Bekle' },
        hazirla: sozSecHazirla('sana'),
        bitti: function () { return denemeMetin().indexOf('<pause=') >= 0; }
      },
      {
        id: 'titreme-yap', bolum: 'Hız ve hareket', kim: 'ayaz', poz: 'goster', hedef: 'zg-titreme', tur: 'eylem',
        metin: 'Titreme, seçili sözcüğü hafifçe titreterek korku ya da gerilim verir. Titreme düğmesine bas.',
        gorev: 'Seçili sözcüğe titreme ver',
        hazirla: sozSecHazirla('ışığı'),
        bitti: function () { return denemeMetin().indexOf('<shake') >= 0; }
      },
      {
        id: 'dalga-yap', bolum: 'Hız ve hareket', kim: 'duman', poz: 'goster', hedef: 'zg-dalga', tur: 'eylem',
        metin: 'Dalga sözcüğü yukarı aşağı dalgalandırır. Dalga düğmesine bas; oyun sonunda sonucu göreceğiz.',
        gorev: 'Seçili sözcüğe dalga ver',
        hazirla: sozSecHazirla('arttı'),
        bitti: function () { return denemeMetin().indexOf('<wave') >= 0; }
      },
      {
        id: 'sozluk-ac', bolum: 'Bağlantı ve değişken', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="zgSozlukAc"]', tur: 'eylem',
        metin: 'Bağlantılar için önce sözlük gerekir. Biçim bölümündeki Sözlük paneli düğmesine bas.',
        gorev: 'Sözlük panelini aç',
        hazirla: function () { yazaDeneme(true); },
        bitti: function () { return pg('sozluk'); }
      },
      {
        id: 'sozluk-girdi-ekle', bolum: 'Bağlantı ve değişken', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="zgSozlukEkle"]', tur: 'eylem',
        metin: 'Yeni girdi başlığına bir sözcük yaz; örneğin Fener. Sonra Girdi ekle düğmesine bas.',
        gorev: "Başlık yazıp girdi ekle",
        ipucu: { kim: 'duman', metin: 'Açıklama metnini de yazabilirsin; kimlik otomatik oluşur.' },
        hazirla: function () {
          git('yaz');
          panelAc('sozluk');
          renderle();
          try {
            var b1 = document.getElementById('zg-yeni-baslik'); if (b1) b1.value = '';
            var b2 = document.getElementById('zg-yeni-metin'); if (b2) b2.value = '';
          } catch (e) { }
        },
        bitti: function () {
          try {
            var liste = (typeof S !== 'undefined' && Array.isArray(S.sozluk)) ? S.sozluk : [];
            for (var i = 0; i < liste.length; i++) {
              var g = liste[i];
              if (g && g.id && !bas.sozlukIds[String(g.id)] && g.baslik && String(g.baslik).trim() && String(g.baslik).trim() !== 'Başlıksız girdi') return true;
            }
          } catch (e) { }
          return false;
        }
      },
      {
        id: 'baglanti-yap', bolum: 'Bağlantı ve değişken', kim: 'ayaz', poz: 'goster', hedef: 'zg-baglanti-dugme', tur: 'eylem',
        metin: 'Bağlantı düğmesi seçili sözcüğü sözlük girdisine bağlar. Oyuncu sözcüğe dokununca kart açılır.',
        gorev: 'Seçili sözcüğü sözlüğe bağla',
        gosterim: { eylem: 'sec', metin: 'Bağlantı' },
        hazirla: sozSecHazirla('Fenerin'),
        bitti: function () { return denemeMetin().indexOf('<link=') >= 0; }
      },
      {
        id: 'okunus-yap', bolum: 'Bağlantı ve değişken', kim: 'ayaz', poz: 'goster', hedef: 'zg-okunus', tur: 'eylem',
        metin: "Okunuş etiketi sözcüğün üstüne küçük okunuş yazar. Alana titriyor sözcüğünün okunuşunu yazıp Okunuş düğmesine bas.",
        gorev: 'Okunuş yazıp Okunuş düğmesine bas',
        gosterim: { eylem: 'yaz', metin: 'titriyor' },
        hazirla: function () {
          sozSecHazirla('titriyor')();
          try { var o = document.querySelector('[data-zg-ayar="okunus"]'); if (o) o.value = ''; } catch (e) { }
        },
        bitti: function () { return denemeMetin().indexOf('<ruby=') >= 0; }
      },
      {
        id: 'font-yaz', bolum: 'Bağlantı ve değişken', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          if (!denemeId) return null;
          return 'css:.tx[data-keep="t' + denemeId + '"]';
        },
        metin: function () { return 'Yazı tipi etiketi elle yazılır. Satırın sonuna <font=' + bas.fontAdi + '> etiketiyle bir sözcük yaz; açılış ve kapanış etiketini de yazmayı unutma.'; },
        gorev: function () { return 'Satırın sonuna yazı tipi etiketiyle bir sözcük yaz'; },
        gosterim: { eylem: 'yaz', metin: function () { return ' <font=' + bas.fontAdi + '>ışık</font>'; } },
        hazirla: function () {
          git('yaz');
          try {
            var id = ilkId(); var b = denemeBlok();
            if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = b ? { k: 'block', id: b.id } : { k: 'scene', id: id }; }
          } catch (e) { }
          renderle();
          try {
            if (!denemeId) return;
            var el = document.querySelector('.tx[data-keep="t' + denemeId + '"]');
            if (!el) return;
            el.focus();
            var sel = window.getSelection();
            if (sel) {
              var r = document.createRange();
              r.selectNodeContents(el); r.collapse(false);
              sel.removeAllRanges(); sel.addRange(r);
            }
          } catch (e) { }
        },
        bitti: function () { return denemeMetin().indexOf('<font=') >= 0; }
      },
      {
        id: 'degisken-ekle', bolum: 'Bağlantı ve değişken', kim: 'ayaz', poz: 'goster', hedef: 'zg-degisken-dugme', tur: 'eylem',
        metin: 'Değişken işareti {ad} biçiminde yazılır ve oyunda değeri gösterir. Değişken düğmesi seçili sözcüğün yerine işareti koyar.',
        gorev: 'Seçili sözcüğün yerine değişken işareti koy',
        gosterim: { eylem: 'sec', metin: 'Değişken' },
        hazirla: sozSecHazirla('arttı'),
        bitti: function () {
          if (!bas.varId) return false;
          return denemeMetin().indexOf('{' + bas.varId + '}') >= 0;
        }
      },
      {
        id: 'oyuna-bas', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Biçimler hazır. Oyna düğmesine bas; deneme satırı daktiloyla açılacak.',
        gorev: "Oyna düğmesine bas",
        hazirla: function () { yazaDeneme(false); },
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'oyunu-izle', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem',
        metin: 'Oyunu ilerlet ve deneme satırına gel. Kalını, rengi, dalgayı ve değişken değerini orada göreceksin.',
        gorev: 'Oyunu ilerlet, deneme satırını izle',
        ipucu: { kim: 'duman', metin: 'Oyun alanına tıklamak ya da boşluk ilerletir; bağlantı sonraki adımda.' },
        bekleme: 2500,
        bitti: function () {
          try {
            var o = oy();
            var b = denemeBlok();
            if (!o || !o.st || !b) return pg('oyna');
            return o.st.last === b.id;
          } catch (e) { return false; }
        }
      },
      {
        id: 'baglantiyi-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try { if (document.querySelector('.zg-link[data-zg-sozluk]')) return 'css:.zg-link[data-zg-sozluk]'; } catch (e) { }
          return null;
        },
        metin: 'Fenerin sözcüğüne dokun; sözlük kartı açılır ve oyun ilerlemez. Kartı kapatıp oyuna dönebilirsin.',
        gorev: 'Bağlantılı sözcüğe dokun',
        bekleme: 1500,
        bitti: function () {
          try {
            if (document.querySelector('[data-tur="sozluk-karti"]')) return true;
            return denemeMetin().indexOf('<link=') < 0;
          } catch (e) { return false; }
        }
      }
    ]
  };
})());
