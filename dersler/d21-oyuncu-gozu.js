(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var bas = { slot2ts: 0, slot0ts: 0, histLen: 0, bi: 0 };

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var panelAcGuvenli = function (ad) {
    try { panelAc(ad); } catch (e) { }
    try { setTimeout(function () { try { panelAc(ad); } catch (e) { } }, 70); } catch (e) { }
  };
  var ilkSahneId = function () {
    try {
      var s = Y.ilkSahne && Y.ilkSahne();
      if (s && s.id) return s.id;
      if (S.start && S.scenes && S.scenes[S.start]) return S.start;
      var ler = (Y.sahneler && Y.sahneler()) || [];
      return ler.length ? ler[0].id : null;
    } catch (e) { return null; }
  };
  var projeAdi = function () {
    try { return (S.project && S.project.name) || 'Proje'; } catch (e) { return 'Proje'; }
  };
  var kayitOku = function (slot) {
    try {
      var depo = JSON.parse(localStorage.getItem('rowl-kayit:' + projeAdi()) || 'null');
      var k = depo && depo.slots ? depo.slots[String(slot)] : null;
      return k || null;
    } catch (e) { return null; }
  };
  var enYeniKayit = function () {
    try {
      var depo = JSON.parse(localStorage.getItem('rowl-kayit:' + projeAdi()) || 'null');
      if (!depo || !depo.slots) return null;
      var en = null, enTs = -1;
      for (var k in depo.slots) {
        var v = depo.slots[k];
        if (v && v.st && v.sceneId && (Number(v.ts) || 0) > enTs) { enTs = Number(v.ts) || 0; en = v; }
      }
      return en;
    } catch (e) { return null; }
  };
  var tercihYaz = function () {
    try {
      if (typeof OY !== 'undefined' && OY.tercih) localStorage.setItem('rowl-oyuncu-tercih', JSON.stringify(OY.tercih));
    } catch (e) { }
  };
  var tercihAlan = function (k, v) {
    try {
      if (typeof OY !== 'undefined' && OY.tercih) { OY.tercih[k] = v; tercihYaz(); if (OY.draw) OY.draw(false); }
    } catch (e) { }
  };
  var oyunaGit = function (resetBaslangic) {
    panelAcGuvenli('oyna');
    try {
      if (typeof OY !== 'undefined' && OY) {
        if (resetBaslangic || !OY.st) OY.reset(S.start);
        OY.screen = 'play'; OY.qmenuOpen = false;
        if (OY.draw) OY.draw(false);
      }
    } catch (e) { }
    renderle();
  };
  var baslikHazirla = function () {
    panelAcGuvenli('oyna');
    try {
      if (typeof OY !== 'undefined' && OY) { OY.screen = 'title'; OY.qmenuOpen = false; if (OY.draw) OY.draw(false); }
    } catch (e) { }
    renderle();
  };
  var ayarlariAcHazirla = function () {
    panelAcGuvenli('oyna');
    try {
      if (typeof OY !== 'undefined' && OY) {
        if (!OY.st) OY.reset(S.start);
        OY.screen = 'settings'; OY.qmenuOpen = false;
        if (OY.draw) OY.draw(false);
      }
    } catch (e) { }
    renderle();
  };
  var qmenuHedefi = function (secici) {
    return function () {
      try {
        if (typeof OY !== 'undefined' && OY.screen === 'save') return 'css:[data-tur="kayit-yuvasi"][data-slot="2"]';
        var more = document.querySelector('.oy-qmenu .oy-qmore');
        var moreVar = !!(more && more.getBoundingClientRect().width > 0);
        if (moreVar && !document.querySelector('.oy-qmenu.open')) return 'a:oyQmenu';
        return 'css:' + secici;
      } catch (e) { return 'css:' + secici; }
    };
  };
  var ayarHazirla = function (alan, deger) {
    return function () {
      ayarlariAcHazirla();
      tercihAlan(alan, deger);
    };
  };
  var padBas = { bi: 0, hist: 0 };
  var exBas = null;
  var exBaslangic = function () {
    if (exBas) return exBas;
    var t = (typeof OY !== 'undefined' && OY.tercih) || {};
    exBas = {
      kutuSaydam: Number(t.kutuSaydam),
      atla: String(t.atla || ''),
      dil: String(t.dil || ''),
      degisti: {}
    };
    return exBas;
  };
  var exHedef = function (alan, hedef) {
    try {
      if (typeof OY === 'undefined' || !OY.tercih) return false;
      var cur = alan === 'kutuSaydam' ? Number(OY.tercih[alan]) : String(OY.tercih[alan] || '');
      var b = exBaslangic();
      if (cur !== b[alan]) b.degisti[alan] = true;
      if (alan === 'kutuSaydam') return cur < 100 && cur !== b[alan];
      return cur === hedef && b.degisti[alan] === true;
    } catch (e) { return false; }
  };
  var sanalAcHazirla = function () {
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); } catch (e) { }
    ayarlariAcHazirla();
    try {
      if (typeof OY !== 'undefined' && OY) { OY._sanalPad = false; OY._padBekle = null; if (OY.draw) OY.draw(false); }
    } catch (e) { }
    renderle();
  };
  var sanalIlerHazirla = function () {
    oyunaGit(true);
    try {
      if (typeof OY !== 'undefined' && OY) {
        OY._sanalPad = true;
        if (OY.draw) OY.draw(false);
        padBas = { bi: (OY.st && typeof OY.st.bi === 'number') ? OY.st.bi : 0, hist: Array.isArray(OY.hist) ? OY.hist.length : 0 };
      }
    } catch (e) { }
    renderle();
  };
  var kontrolEsleHazirla = function () {
    ayarlariAcHazirla();
    try {
      if (typeof OY !== 'undefined' && OY && OY.tercih) {
        OY._padBekle = null;
        if (!OY.tercih.kumanda || typeof OY.tercih.kumanda !== 'object') OY.tercih.kumanda = {};
        OY.tercih.kumanda.ilerle = 0;
        tercihYaz();
        if (OY.draw) OY.draw(false);
      }
    } catch (e) { }
    renderle();
  };
  var kontrolEsleHedefi = function () {
    try {
      if (typeof OY !== 'undefined' && OY && OY._padBekle === 'ilerle') return 'css:[data-tur="sanal-kumanda-tus"][data-pad-eylem="geri"]';
    } catch (e) { }
    return 'css:[data-a="oyKontrolPad"][data-k="ilerle"]';
  };

  return {
    id: 'd21-oyuncu-gozu',
    seviye: 3,
    sira: 17,
    baslik: 'Oyuncunun gözünden',
    ozet: 'Gerçek kayıtları, geri sarmayı ve oyuncu tercihlerini oyunun içinden dene.',
    sure: 10,
    proje: 'hikaye',
    kapsam: ['OY-16', 'OY-17', 'OY-19', 'OY-21', 'OY-15', 'OY-10', 'OY-13', 'OY-23', 'OY-33', 'OY-34', 'OY-35', 'OY-36', 'OY-38', 'OY-40', 'OY-71', 'OY-39', 'OY-37'],
    kapsamBilgi: [],
    yardim: { 'onizleme-oyun': 'oyunda-ilerle' },
    gerekli: function () {
      var eksik = [];
      try {
        var id = ilkSahneId(), sc = id && S.scenes[id];
        if (!sc || !Array.isArray(sc.blocks) || !sc.blocks.length) eksik.push('başlangıç sahnesinde satır');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      try {
        var k2 = kayitOku(2), k0 = kayitOku(0);
        bas.slot2ts = k2 ? (Number(k2.ts) || 0) : 0;
        bas.slot0ts = k0 ? (Number(k0.ts) || 0) : 0;
      } catch (e) { }
      return '';
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Tercihleri yardımsız ayarla: saydamlık, atla kipi ve oyun dili.',
      gorevler: [
        {
          metin: 'Metin kutusu saydamlığını %100 altına indir',
          bitti: function () { return exHedef('kutuSaydam', null); }
        },
        {
          metin: 'Atla kipini Hepsi yap',
          bitti: function () { return exHedef('atla', 'hepsi'); }
        },
        {
          metin: 'Oyun dilini English yap',
          bitti: function () { return exHedef('dil', 'en'); }
        }
      ],
      ipuclari: [
        'Ayarlar ekranındaki Metin kutusu saydamlığı kaydırıcısını oynat.',
        'Ayarlar ekranında Atla satırından Hepsi düğmesine bas.',
        'Ayarlar ekranının en üstündeki Dil listesinden English seç.'
      ]
    },
    karsilama: {
      baslik: 'Oyuncunun gözünden',
      metin: 'Bu derste oyunu editörden değil, oyuncunun yerinden yaşayacaksın: kayıt, geri sarma ve tercihler. Yaklaşık 10 dakika sürer.'
    },
    bitis: {
      metin: 'Kayıt yaptın, geri sardın ve tercihleri oyuncunun gözünden ayarladın. Kontrollerde kumanda düğmelerini eşledin ve sanal kumandayı denedin.',
      ipucu: 'Artık oyunun her şeyi oyuncunun elinde; sıradaki ders betikle hikâyeye can verecek.'
    },
    ogrenilenler: [
      'Gerçek kayıt yuvaları ve yuva üst verisi',
      'Hızlı kayıt (F5), hızlı yükleme (F9) ve Devam et',
      'Geri sarma, okundu takibi, Atla ve Geçmiş',
      'Tercihler: dil, ölçek, karşıtlık, hareket, kutu ve tuşlar',
      'Kontroller: kumanda düğme eşleme ve sanal kumanda',
      'Telefonla kaydırma ve tam ekran'
    ],
    adimlar: [
      {
        id: 'oyuncu-giris', bolum: 'Kayıt', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Oyuncu tarafında kayıtlar bu tarayıcıda saklanır. Şimdi oyunu gerçekten kaydedip yükleyecek, kaldığın yerden sürdüreceksin.',
        hazirla: function () { oyunaGit(true); }
      },
      {
        id: 'oyunda-ilerle', bolum: 'Kayıt', kim: 'duman', poz: 'goster', hedef: 'a:oyNext', tur: 'eylem',
        metin: 'Oyuna dokunarak en az bir satır ilerle. Kaydın konumu bu ilerlemeden sonra alınacak.',
        gorev: 'Oyunda bir satır ilerlet',
        bekleme: 800,
        hazirla: function () { oyunaGit(true); },
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY.st && ((Array.isArray(OY.hist) && OY.hist.length > 0) || OY.st.bi >= 1)); } catch (e) { return false; }
        }
      },
      {
        id: 'kayit-ekrani-ac', bolum: 'Kayıt', kim: 'ayaz', poz: 'goster', hedef: qmenuHedefi('[data-a="oyOpenSub"][data-sub="save"]'), tur: 'eylem',
        metin: 'Hızlı menüyü açıp Kaydet\'e bas. Kayıt ekranında yuva kartları sayfa başına altı tane dizilir.',
        gorev: 'Kayıt ekranını aç',
        hazirla: function () { oyunaGit(false); },
        bitti: function () { try { return typeof OY !== 'undefined' && OY.screen === 'save'; } catch (e) { return false; } }
      },
      {
        id: 'yuva-kaydet', bolum: 'Kayıt', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-tur="kayit-yuvasi"][data-slot="2"]', tur: 'eylem',
        metin: 'İkinci yuvaya bas. Yuva kartında tarih, sahne adı, satır özeti ve oynama süresi görünecek.',
        gorev: 'Yuva 2\'ye kaydet',
        hazirla: function () {
          try {
            if (typeof OY !== 'undefined' && OY) {
              if (OY.screen !== 'save') { OY.screen = 'save'; if (OY.draw) OY.draw(false); }
            }
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          var k = kayitOku(2);
          return !!(k && (Number(k.ts) || 0) > bas.slot2ts);
        }
      },
      {
        id: 'hizli-kayit', bolum: 'Kayıt', kim: 'duman', poz: 'goster', hedef: null, tur: 'eylem',
        metin: 'Menüye girmeden de kaydedebilirsin. F5 tuşuna bas; hızlı kayıt özel yuvaya yazılır. F9 da hızlı yüklemedir.',
        gorev: 'F5 ile hızlı kaydet',
        ipucu: { kim: 'duman', metin: 'Hızlı menüdeki Hızlı kaydet düğmesi de aynı işi yapar.' },
        hazirla: function () {
          try {
            if (typeof OY !== 'undefined' && OY) {
              if (OY.screen === 'save') { OY.screen = 'play'; if (OY.draw) OY.draw(false); }
            }
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          var k = kayitOku(0);
          return !!(k && (Number(k.ts) || 0) > bas.slot0ts);
        }
      },
      {
        id: 'devam-et', bolum: 'Devam ve geri sarma', kim: 'ayaz', poz: 'goster', hedef: 'a:oyContinue', tur: 'eylem',
        metin: 'Başlık ekranındaki Devam et, en yeni kaydı açar. Düğmeye bas ve kaldığın yerden sürdüğünü gör.',
        gorev: 'Devam et ile en yeni kayda dön',
        hazirla: baslikHazirla,
        bitti: function () {
          try {
            if (typeof OY === 'undefined' || !OY.st || OY.screen !== 'play') return false;
            var en = enYeniKayit();
            return !!(en && en.sceneId === OY.st.sid);
          } catch (e) { return false; }
        }
      },
      {
        id: 'geri-sar', bolum: 'Devam ve geri sarma', kim: 'duman', poz: 'goster', hedef: qmenuHedefi('[data-a="oyBack"]'), tur: 'eylem',
        metin: 'Geri sarma düğmesine bas ya da sol ok tuşunu kullan. Oyun, kaydın geri alma geçmişindeki önceki adıma döner.',
        gorev: 'Bir adım geri sar',
        hazirla: function () {
          try {
            if (typeof OY !== 'undefined' && OY) {
              if (!OY.st || !Array.isArray(OY.hist) || OY.hist.length < 1) {
                OY.reset(S.start);
                if (OY.finishType) OY.finishType();
                OY.next();
                if (OY.finishType) OY.finishType();
                OY.next();
              }
              OY.screen = 'play'; OY.qmenuOpen = false;
              if (OY.draw) OY.draw(false);
              bas.histLen = Array.isArray(OY.hist) ? OY.hist.length : 0;
            }
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && Array.isArray(OY.hist) && OY.hist.length < bas.histLen); } catch (e) { return false; }
        }
      },
      {
        id: 'atla-okundu', bolum: 'Okundu ve geçmiş', kim: 'ayaz', poz: 'goster', hedef: qmenuHedefi('[data-a="oySkip"]'), tur: 'eylem',
        metin: 'Atla düğmesine bas. Okunan satırlar geçilir; seçim gelene kadar gerekirse bir kez daha bas.',
        gorev: 'Atla ile seçime kadar ilerle',
        hazirla: function () { oyunaGit(true); },
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY.st && (OY.st.choice || OY.st.ended)); } catch (e) { return false; }
        }
      },
      {
        id: 'dokunma-kaydir', bolum: 'Okundu ve geçmiş', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () {
          try {
            if (Y.isTelefon && Y.isTelefon()) return null;
            return qmenuHedefi('[data-a="oyOpenSub"][data-sub="log"]')();
          } catch (e) { return null; }
        },
        metin: 'Geçmiş düğmesine bas ya da Geçmiş tuşunu kullan. Gördüğün satırlar burada yazar; sesli satırlarda dinleme düğmesi de olur. Tuşların yerini Tercihler\'de değiştireceksin.',
        telefonMetin: 'Oyun alanında yukarı kaydır: Geçmiş açılır. Sağa kaydırırsan bir adım geri sararsın.',
        gorev: function () {
          try { if (Y.isTelefon && Y.isTelefon()) return 'Yukarı kaydırarak Geçmiş\'i aç'; } catch (e) { }
          return 'Geçmiş tuşuna ya da düğmesine bas';
        },
        hazirla: function () { oyunaGit(true); },
        bitti: function () { try { return typeof OY !== 'undefined' && OY.screen === 'log'; } catch (e) { return false; } }
      },
      {
        id: 'tercih-olcek', bolum: 'Tercihler', kim: 'duman', poz: 'goster', hedef: 'css:[data-tur="tercih-olcek"][data-v="1.5"]', tur: 'eylem',
        metin: 'Ayarlar ekranı açıldı. Burada dil, metin hızı, ses düzeyleri ve görünüm tercihleri durur; yazı ölçeğinden 1,5× seç. Metinler büyür; tercih bu tarayıcıda saklanır.',
        gorev: 'Yazı ölçeğini 1,5× yap',
        hazirla: ayarHazirla('olcek', 1),
        bitti: function () { try { return !!(typeof OY !== 'undefined' && OY.tercih && Number(OY.tercih.olcek) === 1.5); } catch (e) { return false; }
        }
      },
      {
        id: 'tercih-karsitlik', bolum: 'Tercihler', kim: 'ayaz', poz: 'goster', hedef: 'tercih-karsitlik', tur: 'eylem',
        metin: 'Yüksek karşıtlığı aç. Metin kutusu ve yazılar daha belirgin görünür.',
        gorev: 'Yüksek karşıtlığı aç',
        hazirla: ayarHazirla('karsit', false),
        bitti: function () { try { return !!(typeof OY !== 'undefined' && OY.tercih && OY.tercih.karsit === true); } catch (e) { return false; } }
      },
      {
        id: 'tercih-hareket', bolum: 'Tercihler', kim: 'duman', poz: 'goster', hedef: 'tercih-hareket', tur: 'eylem',
        metin: 'Azaltılmış hareketi aç. Daktilo açılışı ve hareketler sadeleşir.',
        gorev: 'Azaltılmış hareketi aç',
        hazirla: ayarHazirla('hareket', false),
        bitti: function () { try { return !!(typeof OY !== 'undefined' && OY.tercih && OY.tercih.hareket === true); } catch (e) { return false; } }
      },
      {
        id: 'tercih-kutu-konumu', bolum: 'Tercihler', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-tur="tercih-kutu-konumu"][data-v="ust"]', tur: 'eylem',
        metin: 'Metin kutusu konumunu Üst yap. Saydamlığını ve Atla kipini de aynı ekrandan ayarlarsın.',
        gorev: 'Metin kutusu konumunu Üst yap',
        hazirla: ayarHazirla('kutuKonumu', 'alt'),
        bitti: function () { try { return !!(typeof OY !== 'undefined' && OY.tercih && OY.tercih.kutuKonumu === 'ust'); } catch (e) { return false; } }
      },
      {
        id: 'tus-ata', bolum: 'Tercihler', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="oyTusAta"][data-k="gecmis"]', tur: 'eylem',
        metin: 'Tuşlar bölümünde Geçmiş satırındaki Değiştir\'e bas, sonra yeni bir tuşa bas. Örneğin g harfini seç.',
        gorev: 'Geçmiş tuşunu yeniden ata',
        ipucu: { kim: 'duman', metin: 'Esc atamayı iptal eder; atanan tuş bu tarayıcıda saklanır.' },
        hazirla: function () {
          ayarlariAcHazirla();
          try {
            if (typeof OY !== 'undefined' && OY.tercih && OY.tercih.tuslar) {
              OY.tercih.tuslar.gecmis = 'h';
              OY._tusBekle = null;
              tercihYaz();
              if (OY.draw) OY.draw(false);
            }
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          try { return !!(typeof OY !== 'undefined' && OY.tercih && OY.tercih.tuslar && OY.tercih.tuslar.gecmis && OY.tercih.tuslar.gecmis !== 'h'); } catch (e) { return false; }
        }
      },
      {
        id: 'tam-ekran', bolum: 'Tercihler', kim: 'ayaz', poz: 'goster', hedef: 'tam-ekran', tur: 'eylem',
        metin: 'Pencere satırındaki Tam ekran düğmesine bas. Oyun alanın tamamını kaplar; çıkmak için Esc\'e basarsın.',
        gorev: 'Tam ekranı aç',
        ipucu: { kim: 'duman', metin: 'Kayıtlar, tuşlar ve tercihler bu tarayıcıda saklanır; oyun dilini, kutu saydamlığını ve Atla kipini de aynı ekrandan seçersin.' },
        bekleme: 1000,
        hazirla: ayarlariAcHazirla,
        bitti: function () { try { return !!document.fullscreenElement; } catch (e) { return false; } }
      },
      {
        id: 'sanal-kumanda-ac', bolum: 'Tercihler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-tur="sanal-kumanda"]',
        metin: 'Kontroller bölümündeki Sanal kumanda düğmesine bas. Bağlı kumanda durumu da bu bölümde yazar; sanal kumanda, fiziksel kumanda yerine aynı eylemleri ekran üzerinden çalıştırır.',
        gorev: 'Sanal kumandayı aç',
        hazirla: sanalAcHazirla,
        bitti: function () { try { return !!(typeof OY !== 'undefined' && OY._sanalPad === true); } catch (e) { return false; } }
      },
      {
        id: 'sanal-kumanda-ilerle', bolum: 'Tercihler', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:[data-tur="sanal-kumanda-tus"][data-pad-eylem="ilerle"]',
        metin: 'Sanal kumandada A düğmesine bas. A, oyunda ilerletir ya da seçimi onaylar; B geri gider, oklar seçeneklerde gezer, Start duraklatır.',
        gorev: 'Sanal kumanda A düğmesiyle ilerlet',
        hazirla: sanalIlerHazirla,
        bitti: function () {
          try { return !!((typeof OY !== 'undefined' && OY.st && typeof OY.st.bi === 'number' && OY.st.bi > padBas.bi) || (typeof OY !== 'undefined' && Array.isArray(OY.hist) && OY.hist.length > padBas.hist)); } catch (e) { return false; }
        }
      },
      {
        id: 'kontrol-esle', bolum: 'Tercihler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: kontrolEsleHedefi,
        metin: 'Kontroller tablosunda İlerlet / Seç satırının kumanda Değiştir\'ine bas, oyuna dönüp sanal kumandada B\'ye bas. B ilerlete atanır; klavye düğmesini de aynı tablodan değiştirebilir, Varsayılana dön ile sıfırlayabilirsin.',
        gorev: 'İlerlet eylemine B düğmesini eşle',
        hazirla: kontrolEsleHazirla,
        ipucu: { kim: 'duman', metin: 'Değiştir\'e basınca oyuna dön; kumanda ekranı oyunun üstünde görünür.' },
        bitti: function () { try { return !!(typeof OY !== 'undefined' && OY.tercih && OY.tercih.kumanda && Number(OY.tercih.kumanda.ilerle) !== 0); } catch (e) { return false; } }
      }
    ]
  };
})());
