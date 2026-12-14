(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc, panelHazirla = Y.panelHazirla;
  var ISARET_METIN = 'Deneme satırı: istasyon sessizdi.';
  var DAL_EKI = ' Dal denemesi.';
  var CANLI_EKI = ' Canlı deneme.';
  var durum = { baslangicId: null, isaretId: null, isaretSahneId: null, kesmeId: null, varId: null };
  var anlik = {};
  var alBas = {};
  var alDalBasladi = false;

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; } };
  var yeniId = function (onEk) { try { if (typeof nid === 'function') return nid(onEk); } catch (e) { } return onEk + Date.now().toString(36) + Math.floor(Math.random() * 999); };
  var sahneler = function () { try { return Y.sahneler ? Y.sahneler() : []; } catch (e) { return []; } };

  var blokBul = function (blokId) {
    try {
      var liste = sahneler();
      for (var i = 0; i < liste.length; i++) {
        var s = liste[i];
        if (!s || !Array.isArray(s.blocks)) continue;
        for (var j = 0; j < s.blocks.length; j++) if (s.blocks[j] && s.blocks[j].id === blokId) return { sahneId: s.id, blok: s.blocks[j], sira: j };
      }
    } catch (e) { }
    return null;
  };
  var blokMetni = function (blokId) { var r = blokBul(blokId); return r ? String(r.blok.text || '') : ''; };
  var verideBlokMetni = function (veri, blokId) {
    try {
      var sahneler2 = veri.scenes || {};
      for (var sid in sahneler2) {
        var s = sahneler2[sid];
        if (!s || !Array.isArray(s.blocks)) continue;
        for (var j = 0; j < s.blocks.length; j++) if (s.blocks[j] && s.blocks[j].id === blokId) return String(s.blocks[j].text || '');
      }
    } catch (e) { }
    return null;
  };
  var denemeAcikMi = function () {
    try {
      if (window.B4 && typeof window.B4.denemeOku === 'function') return !!window.B4.denemeOku();
      var v = JSON.parse(localStorage.getItem('rowl-deneme:' + S.project.name) || 'null');
      return !!(v && v.base && v.base.scenes);
    } catch (e) { return false; }
  };
  var otoZamani = function () {
    try { var v = JSON.parse(localStorage.getItem('rowl-otosave:' + S.project.name) || 'null'); return v && v.time ? v.time : 0; } catch (e) { return 0; }
  };
  var cssYol = function (el) {
    try {
      var parcalar = [], node = el;
      while (node && node.nodeType === 1 && node.tagName !== 'BODY') {
        var seg = node.tagName.toLowerCase(), cocuk = node.parentNode ? node.parentNode.childNodes : [], sayi = 0, konum = 0;
        for (var i = 0; i < cocuk.length; i++) {
          if (cocuk[i].nodeType === 1 && cocuk[i].tagName === node.tagName) { sayi++; if (cocuk[i] === node) konum = sayi; }
        }
        seg += ':nth-of-type(' + (konum || 1) + ')';
        parcalar.unshift(seg);
        node = node.parentNode;
      }
      return 'body>' + parcalar.join('>');
    } catch (e) { return ''; }
  };
  var oynaAcVeBaslat = function () {
    try { goGuvenli('yaz'); } catch (e) { }
    try { panelAc('oyna'); } catch (e) { }
    try {
      if (typeof OY !== 'undefined' && OY && !OY.st && S.start && typeof OY.reset === 'function') OY.reset(S.start);
    } catch (e) { }
    renderle();
  };
  var ekranlariKapat = function () {
    try { document.querySelectorAll('.scrim').forEach(function (w) { w.remove(); }); } catch (e) { }
  };
  var alBaslangic = function (ad, deger) { if (!(ad in alBas)) alBas[ad] = deger; return alBas[ad]; };
  var gitAc = function () {
    ekranlariKapat();
    try { goGuvenli('yaz'); } catch (e) { }
    try { panelAc('git'); } catch (e) { }
    setTimeout(function () { try { panelAc('git'); } catch (e) { } }, 120);
    setTimeout(function () { try { panelAc('git'); } catch (e) { } }, 500);
  };

  return {
    id: 'd24-ayiklama-surum',
    seviye: 4,
    sira: 24,
    baslik: 'Hata ayıklama, sürümler ve deneme dalı',
    ozet: 'Kesme noktasıyla oyunda dur, değişkeni canlı düzelt, sürümlerle dünü geri getir ve deneme dalı aç.',
    sure: 14,
    proje: 'hikaye',
    kapsam: ['EK-15', 'EK-20', 'ED-24', 'EK-19', 'EK-16', 'EK-17', 'ED-17', 'ED-35', 'ED-01', 'ED-07'],
    kapsamBilgi: [],
    yardim: { denetci: 'kesme-adim', 'onizleme-oyun': 'kesme-oyun', surumler: 'snap1', git: 'deneme-baslat' },
    gerekli: function () {
      var eksik = [];
      try {
        if (!sahneler().length) eksik.push('sahne');
        if (!durum.isaretId && !blokBul(durum.isaretId)) eksik.push('deneme satırı');
        if (!(S.vars || []).length) eksik.push('değişken');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (!S.project || typeof S.project !== 'object') S.project = { name: 'İlk oyunum' };
        if (!S.scenes || typeof S.scenes !== 'object') S.scenes = {};
        if (!Array.isArray(S.chapters) || !S.chapters.length) S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [] }];
        if (!Array.isArray(S.vars)) S.vars = [];
        if (!Array.isArray(S.versions)) S.versions = [];
        alBas = {}; alDalBasladi = false; anlik = {};

        var baslangic = null;
        try { baslangic = Y.ilkSahne ? Y.ilkSahne() : null; } catch (e) { }
        durum.baslangicId = (baslangic && baslangic.id) || S.start || (sahneler()[0] && sahneler()[0].id);
        var basSahne = durum.baslangicId ? S.scenes[durum.baslangicId] : null;
        if (!basSahne) {
          durum.baslangicId = yeniId('s');
          basSahne = { title: 'Başlangıç', bg: null, x: 60, y: 120, blocks: [] };
          S.scenes[durum.baslangicId] = basSahne;
          S.start = durum.baslangicId;
          S.chapters[0].scenes.push(durum.baslangicId);
        }
        if (!Array.isArray(basSahne.blocks)) basSahne.blocks = [];

        var ilkSatir = null;
        for (var i = 0; i < basSahne.blocks.length; i++) {
          var b0 = basSahne.blocks[i];
          if (b0 && (b0.t === 'narr' || b0.t === 'line') && String(b0.text || '').indexOf('Deneme satırı:') !== 0) { ilkSatir = b0; break; }
        }
        var isaret = null;
        var liste = sahneler();
        for (var a = 0; a < liste.length && !isaret; a++) {
          var sc = liste[a];
          if (!sc || !Array.isArray(sc.blocks)) continue;
          for (var j = 0; j < sc.blocks.length; j++) {
            if (sc.blocks[j] && String(sc.blocks[j].text || '').indexOf('Deneme satırı:') === 0) { isaret = sc.blocks[j]; durum.isaretSahneId = sc.id; break; }
          }
        }
        if (isaret) {
          isaret.text = ISARET_METIN;
        } else {
          isaret = { id: yeniId('b'), t: 'narr', text: ISARET_METIN };
          var ekleKonum = basSahne.blocks.length ? 1 : 0;
          basSahne.blocks.splice(ekleKonum, 0, isaret);
          durum.isaretSahneId = durum.baslangicId;
          notlar.push('Denemelerde kullanmak için bir deneme satırı ekledim.');
        }
        durum.isaretId = isaret.id;
        durum.kesmeId = ilkSatir ? ilkSatir.id : isaret.id;

        if (!S.vars.length) {
          S.vars.push({ id: 'denemePuani', name: 'Deneme puanı', v: 3 });
          notlar.push('Değişken denemesi için bir puan değişkeni ekledim.');
        }
        durum.varId = S.vars[0] && S.vars[0].id;

        try { localStorage.removeItem('rowl-deneme:' + S.project.name); } catch (e) { }
        try {
          if (typeof A !== 'undefined' && A && A.hikayeAc && !A.hikayeAc._k6Hub) {
            var eskiKart = A.hikayeAc;
            var sariliKart = function (el, e) { anlik.hubKart = true; return eskiKart(el, e); };
            sariliKart._k6Hub = true;
            A.hikayeAc = sariliKart;
          }
        } catch (e) { }
        try {
          if (typeof A !== 'undefined' && A && A.oyDebugDuraklat && !A.oyDebugDuraklat._dy3Sarili) {
            var eskiDuraklat = A.oyDebugDuraklat;
            var sarili = function (el, e) {
              var sonuc = eskiDuraklat(el, e);
              try { if (typeof OY !== 'undefined' && OY.debugDuraklat) anlik.durGoruldu = true; } catch (err) { }
              return sonuc;
            };
            sarili._dy3Sarili = true;
            A.oyDebugDuraklat = sarili;
          }
        } catch (e) { }

        try {
          if (typeof U !== 'undefined') {
            U.scene = durum.baslangicId;
            U.sel = { k: 'block', id: durum.isaretId };
          }
        } catch (e) { }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Oyunun içinde durup geçmişe bakalım',
      metin: 'Ben Ayaz, bu da Duman. Birlikte kesme noktası koyar, oyunu adım adım sürer, sürümlerle eski hâle döner ve deneme dalı açarız. Yaklaşık 14 dakika sürer.'
    },
    bitis: {
      metin: 'Oyunu kesme noktasında durdurup değişkeni düzelttin, sürümleri karşılaştırdın ve deneme dalını kabul ettin.',
      ipucu: 'Bir sonraki adım: Git ile çalışmayı öğren.'
    },
    ogrenilenler: ['Kesme noktası, Adım ve Duraklat', 'Değişken düzeltme ve test profili', 'Satırdan başlama', 'Sürümler ve otomatik kayıt', 'Deneme dalı'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Yardımsız dene: başka satıra kesme koy, yeni anlık görüntü al ve deneme dalını kabul et.',
      gorevler: [
        {
          metin: 'Başka bir satıra kesme noktası koy',
          bitti: function () {
            try {
              var ids = [], liste = sahneler();
              for (var i = 0; i < liste.length; i++) {
                var s = liste[i];
                if (!s || !Array.isArray(s.blocks)) continue;
                for (var j = 0; j < s.blocks.length; j++) {
                  var b = s.blocks[j];
                  if (b && b.kesme) ids.push(b.id);
                }
              }
              var onceListe = alBaslangic('kesmeIds', ids.slice());
              for (var k = 0; k < ids.length; k++) if (onceListe.indexOf(ids[k]) < 0) return true;
            } catch (e) { }
            return false;
          }
        },
        {
          metin: 'Yeni bir anlık görüntü al',
          bitti: function () {
            try {
              var ids = (S.versions || []).map(function (v) { return v.id; }).join(',');
              var once = alBaslangic('versiyonlar', ids);
              if (!once) return false;
              var onceListe = once.split(',');
              for (var i = 0; i < (S.versions || []).length; i++) if (S.versions[i].data && onceListe.indexOf(S.versions[i].id) < 0) return true;
            } catch (e) { }
            return false;
          }
        },
        {
          metin: 'Deneme dalı başlatıp kabul et',
          bitti: function () {
            if (denemeAcikMi()) alDalBasladi = true;
            return alDalBasladi && !denemeAcikMi();
          }
        }
      ],
      ipuclari: [
        'Yazda bir satır seç, Denetçide Burada dur düğmesine bas.',
        'Sürümler panelinde Anlık görüntü al düğmesi var.',
        'Git panelinde Deneme başlat, değiştir, sonra Kabul et de.'
      ]
    },
    adimlar: [
      {
        id: 'kesme-koy', bolum: 'Hata ayıklama', kim: 'duman', poz: 'goster', hedef: 'kesme-noktasi', yer: 'sag', tur: 'eylem', bekleme: 600,
        metin: 'Tahmin etme, dur ve bak diyelim: kesme noktası oyunu tam o satırda durdurur. Bir satıra kesme noktası koyalım; adım adım ilerlersin.',
        gorev: 'Burada dur düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Kesme noktasını kaldırmak için aynı düğmeye tekrar basarsın.' },
        hazirla: function () {
          try { goGuvenli('yaz'); } catch (e) { }
          try {
            var r = blokBul(durum.kesmeId);
            if (r && typeof U !== 'undefined') { U.scene = r.sahneId; U.sel = { k: 'block', id: r.blok.id }; }
          } catch (e) { }
          try { panelAc('denetci'); } catch (e) { }
          renderle();
        },
        bitti: function () {
          try { var r = blokBul(durum.kesmeId); return !!(r && r.blok.kesme); } catch (e) { return false; }
        }
      },
      {
        id: 'kesme-oyun', bolum: 'Hata ayıklama', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem', bekleme: 1200,
        metin: 'Şimdi oyunu açalım. Satırlar ilerleyince oyun kesme noktasında duracak.',
        gorev: "Oyna'ya bas ve kesme noktasında durmasını izle",
        ipucu: { kim: 'duman', metin: 'Metin açılıyorsa oyuna tıklayarak ilerle.' },
        hazirla: function () {
          try {
            var r = blokBul(durum.kesmeId);
            if (r && typeof U !== 'undefined') { U.scene = r.sahneId; U.sel = { k: 'block', id: r.blok.id }; }
          } catch (e) { }
          renderle();
        },
        bitti: function () { try { return typeof OY !== 'undefined' && OY.kesmede === durum.kesmeId; } catch (e) { return false; } }
      },
      {
        id: 'kesme-adim', bolum: 'Hata ayıklama', kim: 'ayaz', poz: 'goster', hedef: 'debug-adim', tur: 'eylem', bekleme: 600,
        metin: 'Oyun kesme noktasında durdu. Adım ile birer birer ilerle, Duraklat ile durdurup Sürdür ile devam ettir.',
        gorev: "Adım'a bas, Duraklat'a bas, sonra Sürdür'e bas",
        ipucu: { kim: 'duman', metin: 'Metin hâlâ yazılıyorsa Adıma bir kez daha bas.' },
        hazirla: function () {
          anlik.adimGecti = false; anlik.durGoruldu = false;
          try { panelAc('oyna'); } catch (e) { }
        },
        bitti: function () {
          try {
            if (typeof OY === 'undefined' || !OY.st) return false;
            if (OY.kesmede !== durum.kesmeId) anlik.adimGecti = true;
            if (OY.debugDuraklat) anlik.durGoruldu = true;
            return !!(anlik.adimGecti && anlik.durGoruldu && !OY.debugDuraklat);
          } catch (e) { return false; }
        }
      },
      {
        id: 'degisken-profil', bolum: 'Hata ayıklama', kim: 'duman', poz: 'goster', hedef: 'debug-degisken', tur: 'eylem',
        gosterim: { eylem: 'yaz', metin: '7' },
        metin: 'Değişken yanlışsa oyunu baştan başlatmaya gerek yok. Yan bölümden değeri düzelt, sonra bu hâli test profili olarak kaydet.',
        gorev: 'Değişkeni değiştir, profil adı yazıp kaydet, Bu profille baştan oyna de',
        ipucu: { kim: 'duman', metin: 'Profil, o anki değerleri saklar; uygulayınca oyun değerlerle baştan başlar.' },
        hazirla: function () {
          oynaAcVeBaslat();
          try {
            anlik.profilOnce = ((S.project.testProfiller || []).length);
            anlik.varOnce = (typeof OY !== 'undefined' && OY.st && OY.st.vars) ? OY.st.vars[durum.varId] : undefined;
            anlik.sureBasla = (typeof OY !== 'undefined' && OY._sureBasla) ? OY._sureBasla : 0;
            anlik.varDegisti = false;
          } catch (e) { }
        },
        bitti: function () {
          try {
            if (typeof OY === 'undefined' || !OY.st || !OY.st.vars) return false;
            if (OY.st.vars[durum.varId] !== anlik.varOnce) anlik.varDegisti = true;
            var profiller = S.project.testProfiller || [];
            var son = profiller[profiller.length - 1];
            var uyg = son && son.vars && OY.st.vars[durum.varId] === son.vars[durum.varId] && OY._sureBasla !== anlik.sureBasla;
            return !!(anlik.varDegisti && anlik.profilOnce !== undefined && profiller.length > anlik.profilOnce && uyg);
          } catch (e) { return false; }
        }
      },
      {
        id: 'satirdan-oyna', bolum: 'Hata ayıklama', kim: 'ayaz', poz: 'goster', hedef: 'satirdan-oyna', yer: 'sag', tur: 'eylem',
        metin: 'Bazen başa dönmek gerekmez. Deneme satırından oyunu başlatırsan yalnız o bölümden sonrasını sınarsın.',
        gorev: 'Bu satırdan oyna düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Satırdan başlama, hata ayıklarken hızlı turlar sağlar.' },
        hazirla: function () {
          try { goGuvenli('yaz'); } catch (e) { }
          try {
            var r = blokBul(durum.isaretId);
            if (r && typeof U !== 'undefined') { U.scene = r.sahneId; U.sel = { k: 'block', id: r.blok.id }; }
          } catch (e) { }
          try { panelAc('denetci'); } catch (e) { }
          renderle();
        },
        bitti: function () { try { return typeof OY !== 'undefined' && OY.st && OY.st.last === durum.isaretId; } catch (e) { return false; } }
      },
      {
        id: 'canli-yenileme', bolum: 'Hata ayıklama', kim: 'duman', poz: 'goster', telefondaAtla: true,
        hedef: function () { return durum.kesmeId ? 'css:.blk[data-b="' + durum.kesmeId + '"] .tx' : 'yeni-blok'; },
        tur: 'eylem', gosterim: { eylem: 'yaz', metin: CANLI_EKI },
        metin: 'Oyun açıkken metni değiştirirsen oyundaki satır anında güncellenir. Kesme satırının sonuna küçük bir işaret ekle.',
        gorev: "Kesme satırının sonuna ' Canlı deneme.' yaz",
        ipucu: { kim: 'duman', metin: 'Oyuna dönüp bakmana gerek yok; yazdıkça oyun satırı değişir.' },
        hazirla: function () {
          try { goGuvenli('yaz'); } catch (e) { }
          try {
            var r = blokBul(durum.kesmeId);
            if (r && typeof U !== 'undefined') { U.scene = r.sahneId; U.sel = { k: 'block', id: r.blok.id }; }
          } catch (e) { }
          try { panelAc('oyna'); } catch (e) { }
          try {
            if (typeof OY !== 'undefined' && OY && (!OY.st || OY.st.last !== durum.kesmeId) && S.start && typeof OY.reset === 'function') OY.reset(S.start);
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          try {
            if (blokMetni(durum.kesmeId).indexOf('Canlı deneme') < 0) return false;
            if (pg('oyna') && typeof OY !== 'undefined' && OY.gameEl) {
              var g = OY.gameEl(), p = g && g.querySelector('#say p');
              if (p && p.textContent.indexOf('Canlı deneme') < 0) return false;
            }
            return true;
          } catch (e) { return false; }
        }
      },
      {
        id: 'snap1', bolum: 'Sürümler ve otomatik kayıt', kim: 'ayaz', poz: 'goster', hedef: 'surum-al', tur: 'eylem',
        metin: 'Şimdi geçmişi güvenceye alalım. Anlık görüntü, projenin o anki hâlini kalıcı geçmişe yazar.',
        gorev: 'Anlık görüntü al düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Son 50 sürüm tutulur; eski sürümler fark hesabında kullanılmaz.' },
        hazirla: function () {
          try { panelAc('surumler'); } catch (e) { }
          try { anlik.versOnce = (S.versions || []).map(function (v) { return v.id; }); } catch (e) { anlik.versOnce = []; }
          renderle();
        },
        bitti: function () {
          try {
            if (!anlik.versOnce) return false;
            var once = anlik.versOnce;
            for (var i = 0; i < (S.versions || []).length; i++) {
              var v = S.versions[i];
              if (v && v.data && once.indexOf(v.id) < 0) return true;
            }
          } catch (e) { }
          return false;
        }
      },
      {
        id: 'surum-degistir', bolum: 'Sürümler ve otomatik kayıt', kim: 'duman', poz: 'goster',
        hedef: function () { return durum.isaretId ? 'css:.blk[data-b="' + durum.isaretId + '"] .tx' : 'yeni-blok'; },
        tur: 'eylem', gosterim: { eylem: 'yaz', metin: ' değişti' },
        metin: 'Görüntüyü aldıktan sonra deneme satırını değiştirirsek iki hâl arasında fark oluşur.',
        gorev: "Deneme satırının sonuna ' değişti' yaz",
        ipucu: { kim: 'duman', metin: 'Sonuna eklemek için satırın sonuna tıklayıp yaz.' },
        hazirla: function () {
          try { goGuvenli('yaz'); } catch (e) { }
          try {
            var r = blokBul(durum.isaretId);
            if (r && typeof U !== 'undefined') { U.scene = r.sahneId; U.sel = { k: 'block', id: r.blok.id }; }
            anlik.isaretOnce = blokMetni(durum.isaretId);
          } catch (e) { }
          renderle();
        },
        bitti: function () { return anlik.isaretOnce !== undefined && blokMetni(durum.isaretId) !== anlik.isaretOnce; }
      },
      {
        id: 'snap2-isaretle', bolum: 'Sürümler ve otomatik kayıt', kim: 'ayaz', poz: 'goster', hedef: 'surum-al', tur: 'eylem',
        metin: 'Değişik hâli de görüntüleyelim. Sonra iki sürümü işaretlersen Farkı göster düğmesi etkinleşir.',
        gorev: 'Anlık görüntü al, sonra ilk iki sürümü Fark için işaretle',
        ipucu: { kim: 'duman', metin: 'En üstteki iki satır, az önce aldığın görüntülerdir.' },
        hazirla: function () { try { panelAc('surumler'); } catch (e) { } renderle(); },
        bitti: function () {
          try { var b = document.querySelector('[data-tur="surum-fark"]'); return !!(b && !b.disabled); } catch (e) { return false; }
        }
      },
      {
        id: 'fark-goster', bolum: 'Sürümler ve otomatik kayıt', kim: 'duman', poz: 'goster', hedef: 'surum-fark', tur: 'eylem',
        metin: 'İki sürümü işaretledin. Farkı göster, eklenen ve silinen satırları oku.',
        gorev: 'Farkı göster düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Artı işareti yeni satırı, eksi işareti eski satırı gösterir.' },
        hazirla: function () { try { panelAc('surumler'); } catch (e) { } renderle(); },
        bitti: function () {
          try {
            var e = document.querySelector('[data-tur="surum-fark-sonucu"]');
            return !!(e && e.getBoundingClientRect().height > 0);
          } catch (err) { return false; }
        }
      },
      {
        id: 'geri-yukle', bolum: 'Sürümler ve otomatik kayıt', kim: 'ayaz', poz: 'goster',
        hedef: function () {
          try {
            if (document.querySelector('[data-tur="surum-fark-sonucu"]')) {
              var kapat = document.querySelector('.scrim .b4-dlg-foot [data-x="0"]');
              if (kapat) return 'css:' + cssYol(kapat);
            }
            for (var i = 0; i < (S.versions || []).length; i++) {
              var v = S.versions[i];
              if (v && v.data && verideBlokMetni(v.data, durum.isaretId) === ISARET_METIN) {
                var btn = document.querySelectorAll('[data-tur="surum-yukle"]')[i];
                if (btn && !btn.disabled) return 'css:' + cssYol(btn);
              }
            }
          } catch (e) { }
          return 'surum-fark';
        },
        tur: 'eylem',
        metin: 'Farkı gördün; şimdi eski hâle dönelim. Geri yükleme, bugünkü hâli de otomatik sürüm olarak saklar.',
        gorev: "Önce Kapat'a bas, sonra eski sürümün Geri yükle düğmesine basıp onayı ver",
        ipucu: { kim: 'duman', metin: 'Geri yükledikten sonra üstteki Geri al ile bugünkü hâle dönebilirsin. Onay penceresi kartın altında kalırsa kartı küçült.' },
        hazirla: function () { try { panelAc('surumler'); } catch (e) { } renderle(); },
        bitti: function () { return blokMetni(durum.isaretId) === ISARET_METIN; }
      },
      {
        id: 'oto-kayit', bolum: 'Sürümler ve otomatik kayıt', kim: 'duman', poz: 'goster', hedef: 'a:b4OtoSimdi', tur: 'eylem',
        metin: 'Sürümler elle alınır ama otomatik kayıt arkada çalışır. Aralığı ayarladığında her seferinde yeni kopya yazılır; son iyi kopya da saklanır.',
        gorev: 'Şimdi otomatik kayıt al düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Çökme olursa Projeler sayfasında kurtarma kartı belirir.' },
        hazirla: function () {
          ekranlariKapat();
          anlik.otoOnce = otoZamani();
          try { if (window.P3 && P3.openSettingsDlg) P3.openSettingsDlg('b4-proje'); } catch (e) { }
        },
        bitti: function () { return anlik.otoOnce !== undefined && otoZamani() > anlik.otoOnce; }
      },
      {
        id: 'proje-merkezi', bolum: 'Proje dosyası', kim: 'ayaz', poz: 'goster', hedef: 'hikayem-kart', tur: 'eylem',
        metin: 'Projeler sayfası proje merkezidir: kartlardan projeni açarsın; üstte arama, içe aktar ve farklı kaydet durur.',
        gorev: 'Hikâyem kartına basıp projeni aç',
        ipucu: { kim: 'duman', metin: 'Kartının üstünde Hikâyem etiketi görünür.' },
        hazirla: function () {
          ekranlariKapat();
          anlik.hubKart = false;
          try { goGuvenli('projeler'); } catch (e) { }
        },
        bitti: function () { try { return !!(anlik.hubKart && S.project && S.project.hikayem); } catch (e) { return false; } }
      },
      {
        id: 'farkli-kaydet', bolum: 'Proje dosyası', kim: 'duman', poz: 'goster', hedef: 'proje-farkli-kaydet', tur: 'eylem',
        metin: 'Aynı merkezden şimdi farklı kaydetle özgünü bırakıp kopyayla devam et.',
        gorev: "Farklı kaydet'e bas, açılan pencerede Farklı kaydet düğmesine bas",
        ipucu: { kim: 'duman', metin: 'Penceredeki Projeyi indir düğmesi dosyayı bilgisayarına indirir.' },
        hazirla: function () {
          ekranlariKapat();
          try { goGuvenli('projeler'); } catch (e) { }
          try { anlik.projeAdOnce = S.project.name; } catch (e) { }
        },
        bitti: function () { try { return !!anlik.projeAdOnce && S.project.name !== anlik.projeAdOnce; } catch (e) { return false; } }
      },
      {
        id: 'deneme-baslat', bolum: 'Deneme dalı ve oyna', kim: 'ayaz', poz: 'goster', hedef: 'deneme-baslat', tur: 'eylem',
        metin: 'Riskli bir değişikliği ana hikâyeyi bozmadan denemek istersin. Deneme dalı başlangıcı saklar; üst çubukta rozeti görünür.',
        gorev: "Deneme başlat'a bas, sonra Yaz'da deneme satırının sonuna ' Dal denemesi.' ekle",
        ipucu: { kim: 'duman', metin: 'Git paneli Sürümler panelinin yanındadır.' },
        hazirla: function () {
          gitAc();
          try { anlik.isaretDalOnce = blokMetni(durum.isaretId); } catch (e) { }
          renderle();
        },
        bitti: function () { return denemeAcikMi() && blokMetni(durum.isaretId).indexOf('Dal denemesi') >= 0 && blokMetni(durum.isaretId) !== (anlik.isaretDalOnce || ''); }
      },
      {
        id: 'deneme-vazgec', bolum: 'Deneme dalı ve oyna', kim: 'duman', poz: 'goster', hedef: 'deneme-vazgec', tur: 'eylem',
        metin: 'Deneme tutmadıysa tek tıkla başlangıca dönersin. Vazgeçmek yerine Kabul et deseydin değişiklik projede kalırdı.',
        gorev: "Vazgeç'e bas ve onay penceresinde de Vazgeç de",
        ipucu: { kim: 'duman', metin: 'Vazgeçince deneme satırı eski hâline döner.' },
        hazirla: function () { gitAc(); renderle(); },
        bitti: function () { return !denemeAcikMi() && blokMetni(durum.isaretId) === (anlik.isaretDalOnce || blokMetni(durum.isaretId)); }
      },
      {
        id: 'deneme-kabul', bolum: 'Deneme dalı ve oyna', kim: 'ayaz', poz: 'goster', hedef: 'deneme-baslat', tur: 'eylem',
        metin: 'Şimdi tutan yolu deneyelim. Yeniden başlat, aynı değişikliği yap ve bu kez Kabul et.',
        gorev: "Deneme başlat'a bas, değişikliği tekrar yap, Kabul et'e bas",
        ipucu: { kim: 'duman', metin: 'Kabul edince değişiklik kalır ve deneme dalı kapanır.' },
        hazirla: function () {
          anlik.dalBasladi = false;
          gitAc();
          renderle();
        },
        bitti: function () {
          if (denemeAcikMi()) anlik.dalBasladi = true;
          return !!(anlik.dalBasladi && !denemeAcikMi() && blokMetni(durum.isaretId).indexOf('Dal denemesi') >= 0);
        }
      },
      {
        id: 'kapanis-oyna', bolum: 'Deneme dalı ve oyna', kim: 'duman', poz: 'selam', hedef: 'oyna', tur: 'eylem',
        metin: 'İşini güvenceye aldın. Son bir turla oyunu aç ve kabul ettiğin hâli oynayarak gör.',
        gorev: "Oyna'ya bas ve oyunu ilerlet",
        ipucu: { kim: 'duman', metin: 'Kesme noktası hâlâ duruyorsa Adım ile geç.' },
        hazirla: function () {
          ekranlariKapat();
          oynaAcVeBaslat();
        },
        bitti: function () { try { return pg('oyna') && typeof OY !== 'undefined' && !!OY.st && OY.screen === 'play'; } catch (e) { return false; } }
      }
    ]
  };
})());
