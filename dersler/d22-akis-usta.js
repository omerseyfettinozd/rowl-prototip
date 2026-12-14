(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc, panelHazirla = Y.panelHazirla;
  var MARKER = 'Akışta bağlanacak yol';
  var RENK_AD = { '#7AA7F7': 'Mavi', '#6FBF8E': 'Yeşil', '#E2BC78': 'Kehribar', '#E5736A': 'Mercan', '#B39DDB': 'Lavanta' };
  var durum = { baslangicId: null, hedefSahneId: null, ulasilamayanId: null, grupId: null, renk: '#7AA7F7', renkAd: 'Mavi', baslangicIdleri: [] };
  var anlik = {};
  var alBas = {};

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return typeof panelGorunur === 'function' && panelGorunur(id); } catch (e) { return false; } };
  var sahneler = function () { try { return Y.sahneler ? Y.sahneler() : []; } catch (e) { return []; } };
  var sahneBaslik = function (id) { try { return (id && S.scenes[id]) ? S.scenes[id].title : ''; } catch (e) { return ''; } };
  var yeniId = function (onEk) { try { if (typeof nid === 'function') return nid(onEk); } catch (e) { } return onEk + Date.now().toString(36) + Math.floor(Math.random() * 999); };
  var akisAc = function () { try { goGuvenli('akis'); } catch (e) { } };

  var secimBul = function () {
    try {
      var liste = sahneler(), ilk = null;
      for (var i = 0; i < liste.length; i++) {
        var s = liste[i];
        if (!s || !Array.isArray(s.blocks)) continue;
        for (var j = 0; j < s.blocks.length; j++) {
          var b = s.blocks[j];
          if (!b || b.t !== 'choice' || !Array.isArray(b.options)) continue;
          if (!ilk) ilk = { sahneId: s.id, blok: b, secenekIdx: -1, secenek: null };
          for (var k = 0; k < b.options.length; k++) {
            if (b.options[k] && b.options[k].text === MARKER) return { sahneId: s.id, blok: b, secenekIdx: k, secenek: b.options[k] };
          }
        }
      }
      return ilk;
    } catch (e) { return null; }
  };
  var gelenVarMi = function (hedefId) {
    try {
      var liste = sahneler();
      for (var i = 0; i < liste.length; i++) {
        var s = liste[i];
        if (!s || !Array.isArray(s.blocks)) continue;
        for (var j = 0; j < s.blocks.length; j++) {
          var b = s.blocks[j], k;
          if (!b) continue;
          if (b.t === 'choice' && Array.isArray(b.options)) for (k = 0; k < b.options.length; k++) if (b.options[k] && b.options[k].to === hedefId) return true;
          else if ((b.t === 'jump' || b.t === 'cond') && b.to === hedefId) return true;
          else if (b.t === 'cond' && b.elseTo === hedefId) return true;
        }
      }
    } catch (e) { }
    return false;
  };
  var grupUyeleri = function (g) {
    if (!g) return [];
    try {
      if (Array.isArray(g.members) && g.members.length) return g.members.filter(function (id) { return S.scenes[id]; });
      return Object.keys(S.scenes || {}).filter(function (id) {
        var s = S.scenes[id];
        return (s.x || 0) < g.x + g.w && (s.x || 0) + 250 > g.x && (s.y || 0) < g.y + g.h && (s.y || 0) + 220 > g.y;
      });
    } catch (e) { return []; }
  };
  var grupBul = function () {
    try {
      var gs = (S.project && S.project.flowGroups) || [];
      var i, g;
      for (i = 0; i < gs.length; i++) if (gs[i] && gs[i].id === durum.grupId) return gs[i];
      for (i = 0; i < gs.length; i++) { g = gs[i]; if (g && grupUyeleri(g).length >= 2) return g; }
      return gs[0] || null;
    } catch (e) { return null; }
  };
  var sahneSayisi = function () { try { return Object.keys(S.scenes || {}).length; } catch (e) { return 0; } };
  var alBaslangic = function (ad, deger) { if (!(ad in alBas)) alBas[ad] = deger; return alBas[ad]; };
  var kopyaSayisi = function () {
    try {
      var sayac = {}, idler = Object.keys(S.scenes || {}), toplam = 0, i;
      idler.forEach(function (id) { var t = S.scenes[id].title; sayac[t] = (sayac[t] || 0) + 1; });
      for (i = 0; i < idler.length; i++) if (sayac[S.scenes[idler[i]].title] > 1) toplam++;
      return toplam;
    } catch (e) { return 0; }
  };

  return {
    id: 'd22-akis-usta',
    seviye: 4,
    sira: 22,
    baslik: 'Akışta ustalaş',
    ozet: 'Kablo bağla, sahneleri topluca düzenle, grupları alt grafa çevir ve şablonlarla hızlan.',
    sure: 12,
    proje: 'hikaye',
    kapsam: ['ED-03', 'ED-05', 'ED-19', 'ED-20', 'ED-15', 'ED-14', 'HK-17', 'ED-16'],
    kapsamBilgi: [],
    yardim: { sorunlar: 'sorunlar-git', dugum: 'sablon-kaydet', 'onizleme-oyun': 'oyna-ac' },
    gerekli: function () {
      var eksik = [];
      try {
        if (sahneler().length < 3) eksik.push('üçüncü sahne');
        var b = secimBul();
        if (!b || b.secenekIdx < 0) eksik.push('bağlanmamış seçenek');
        var ulasilamayanVar = false, liste = sahneler(), i;
        for (i = 0; i < liste.length; i++) if (liste[i].id !== S.start && !gelenVarMi(liste[i].id)) ulasilamayanVar = true;
        if (!ulasilamayanVar) eksik.push('yol gelmeyen sahne');
        if (!grupBul()) eksik.push('grup çerçevesi');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (!S.project || typeof S.project !== 'object') S.project = { name: 'İlk oyunum' };
        if (!Array.isArray(S.project.flowGroups)) S.project.flowGroups = [];
        if (!Array.isArray(S.project.nodeTemplates)) S.project.nodeTemplates = [];
        if (!S.scenes || typeof S.scenes !== 'object') S.scenes = {};
        if (!Array.isArray(S.chapters) || !S.chapters.length) S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [] }];
        if (!Array.isArray(S.chapters[0].scenes)) S.chapters[0].scenes = [];
        alBas = {}; anlik = {};

        var ekleSahne = function (baslik, x, y, metin) {
          var id = yeniId('s');
          S.scenes[id] = { title: baslik, bg: null, x: x, y: y, blocks: [{ id: yeniId('b'), t: 'narr', text: metin }] };
          S.chapters[0].scenes.push(id);
          return id;
        };
        while (sahneler().length < 3) {
          var n = sahneler().length;
          ekleSahne(n === 1 ? 'Akış denemesi sahnesi' : 'Akış denemesi sahnesi ' + n, 900, n === 1 ? 120 : 420, 'Bu sahne Akış denemesi için eklendi.');
          notlar.push('Denemek için eksik sahneleri ekledim.');
        }

        var liste = sahneler();
        var baslangic = null;
        try { baslangic = Y.ilkSahne ? Y.ilkSahne() : liste[0]; } catch (e) { baslangic = liste[0]; }
        if (baslangic && baslangic.id) durum.baslangicId = baslangic.id;
        if (!durum.baslangicId) durum.baslangicId = S.start || (liste[0] && liste[0].id);

        var bul = secimBul();
        if (!bul || bul.secenekIdx < 0) {
          var secimSid = (bul && bul.sahneId) || durum.baslangicId;
          var secimSahne = secimSid ? S.scenes[secimSid] : null;
          if (secimSahne) {
            if (!Array.isArray(secimSahne.blocks)) secimSahne.blocks = [];
            if (!bul) {
              bul = { sahneId: secimSid, blok: { id: yeniId('b'), t: 'choice', options: [] }, secenekIdx: -1, secenek: null };
              secimSahne.blocks.push(bul.blok);
              notlar.push('Bağlayacağın seçeneği sahnene ekledim.');
            }
            bul.blok.options.push({ text: MARKER, to: null });
            bul.secenekIdx = bul.blok.options.length - 1;
          }
        }
        bul = secimBul();
        if (bul && bul.secenek) durum.hedefSahneId = (bul.secenek.to && S.scenes[bul.secenek.to]) ? bul.secenek.to : null;
        liste = sahneler();
        if (!durum.hedefSahneId) {
          for (var i = 0; i < liste.length; i++) if (liste[i].id !== durum.baslangicId) { durum.hedefSahneId = liste[i].id; break; }
        }

        liste = sahneler();
        if (liste.length >= 3 && (liste[1].x || 0) === (liste[2].x || 0)) liste[2].x = (liste[2].x || 0) + 170;

        if (!grupBul()) {
          var u1 = null, u2 = null;
          liste = sahneler();
          for (var a = 0; a < liste.length; a++) {
            if (liste[a].id === durum.baslangicId) continue;
            if (!u1) u1 = liste[a];
            else if (liste[a].id !== durum.hedefSahneId && gelenVarMi(liste[a].id)) { u2 = liste[a]; break; }
          }
          if (!u2) { for (var c = 0; c < liste.length; c++) if (liste[c].id !== durum.baslangicId && (!u1 || liste[c].id !== u1.id)) { u2 = liste[c]; break; } }
          if (u1 && u2) {
            var gx = Math.min(u1.x || 0, u2.x || 0) - 24, gy = Math.min(u1.y || 0, u2.y || 0) - 34;
            var gw = Math.abs((u1.x || 0) - (u2.x || 0)) + 300, gh = Math.abs((u1.y || 0) - (u2.y || 0)) + 286;
            var gid = yeniId('gr');
            S.project.flowGroups.push({ id: gid, x: gx, y: gy, w: Math.max(320, gw), h: Math.max(240, gh), title: 'Yol ayrımları', tag: '#7AA7F7', members: [u1.id, u2.id] });
            durum.grupId = gid;
            notlar.push('Sahnelerini gruplamak için bir çerçeve ekledim.');
          }
        } else {
          durum.grupId = grupBul().id;
        }

        var ulasilamayan = null;
        liste = sahneler();
        for (var u = 0; u < liste.length; u++) if (liste[u].id !== durum.baslangicId && !gelenVarMi(liste[u].id)) { ulasilamayan = liste[u].id; break; }
        if (!ulasilamayan) {
          ulasilamayan = ekleSahne('Ulaşılmaz köşe', 1180, 90, 'Buraya henüz yol gelmiyor.');
          notlar.push('Sorunlar panelinde görmek için yol gelmeyen bir sahne ekledim.');
        }
        durum.ulasilamayanId = ulasilamayan;

        var etiketli = null;
        liste = sahneler();
        for (var t = 0; t < liste.length; t++) if (liste[t].tag) { etiketli = liste[t]; break; }
        if (etiketli) {
          durum.renk = etiketli.tag;
        } else if (durum.hedefSahneId && S.scenes[durum.hedefSahneId]) {
          S.scenes[durum.hedefSahneId].tag = '#7AA7F7';
          durum.renk = '#7AA7F7';
        }
        durum.renkAd = RENK_AD[durum.renk] || 'Mavi';

        durum.baslangicIdleri = Object.keys(S.scenes || {});
        try { if (typeof U !== 'undefined' && durum.baslangicId) { U.scene = durum.baslangicId; U.sel = { k: 'scene', id: durum.baslangicId }; } } catch (e) { }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Akış tuvalini birlikte gezelim',
      metin: 'Ben Ayaz, bu da Duman. Hikâyenin haritasını kurcalarız: kablo bağlar, sahneleri topluca dizer, grupları alt graf yaparız. Yaklaşık 12 dakika sürer.'
    },
    bitis: {
      metin: 'Kablo bağladın, sahneleri düzenledin, bir grubu alt graf yaptın ve haritayı oyunda denedin.',
      ipucu: 'Bir sonraki adım: hata ayıklama ve sürümlerle işini güvenceye al.'
    },
    ogrenilenler: ['Kablo ile bağlama', 'Çoklu seçim ve hizalama', 'Grup ve alt graf', 'Renk süzgeci ve önekli arama', 'Şablon ve Sorunlar'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Akışta yardımsız dene: yeni sahneyi bağla, bir sahneyi çoğalt, işini şablon kaydet.',
      gorevler: [
        {
          metin: 'Yeni bir sahne ekleyip bir seçeneğe bağla',
          bitti: function () {
            try {
              var onceki = alBaslangic('yeniIds', Object.keys(S.scenes || {}));
              var ids = Object.keys(S.scenes || {}), i, hedefler = {};
              sahneler().forEach(function (s) {
                if (!Array.isArray(s.blocks)) return;
                s.blocks.forEach(function (b) {
                  if (b && b.t === 'choice' && Array.isArray(b.options)) b.options.forEach(function (o) { if (o && o.to) hedefler[o.to] = true; });
                  else if (b && (b.t === 'jump' || b.t === 'cond') && b.to) hedefler[b.to] = true;
                });
              });
              for (i = 0; i < ids.length; i++) {
                if (onceki.indexOf(ids[i]) < 0 && hedefler[ids[i]]) return true;
              }
            } catch (e) { }
            return false;
          }
        },
        {
          metin: 'Bir sahneyi çoğalt',
          bitti: function () { try { return kopyaSayisi() > alBaslangic('kopya', kopyaSayisi()); } catch (e) { return false; } }
        },
        {
          metin: 'Bir sahneyi şablon olarak kaydet',
          bitti: function () {
            try {
              var n = (S.project.nodeTemplates || []).length;
              return n > alBaslangic('sablon', n);
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Akış üstündeki Sahne düğmesi yeni sahne ekler; portu sürükleyerek ona bağla.',
        'Bir sahneye sağ tıklayıp Kopyala diyebilir ya da Çoğalt düğmesini kullanabilirsin.',
        'Düğüm kitaplığında ad yazıp Bu sahneyi kaydet düğmesine bas. Boş sahne kaydedilemez; dolu bir sahne seç.'
      ]
    },
    adimlar: [
      { id: 'akis-giris', bolum: 'Kablo', kim: 'ayaz', poz: 'anlat', hedef: 'akis-tuval', tur: 'bilgi', metin: 'Her kutu bir sahne, her ok bir yol. Seçeneklerin yanındaki küçük noktalar birer çıkış; buradan sürükleyince kablo bağlanır.', hazirla: akisAc },
      {
        id: 'kablo-surukle', bolum: 'Kablo', kim: 'duman', poz: 'goster',
        hedef: function () {
          var bul = secimBul(), sid = bul ? bul.sahneId : durum.baslangicId;
          return sid ? 'css:.node[data-n="' + sid + '"] .opt .b1-port:not(.on)' : 'akis-port';
        },
        yer: 'sag', tur: 'eylem', gosterim: { eylem: 'surukle', hedef2: function () { return durum.hedefSahneId ? 'css:.node[data-n="' + durum.hedefSahneId + '"]' : null; } },
        metin: 'Şimdi kabloyu sen bağla. Bağlanmamış seçeneğin noktasını tutup hedef sahnenin üstüne bırak.',
        gorev: function () { return 'Portu sürükleyip ' + (sahneBaslik(durum.hedefSahneId) || 'hedef sahne') + ' üstüne bırak'; },
        ipucu: { kim: 'duman', metin: 'Nokta bağlanınca renklenir ve ok çizgisi belirir.' },
        hazirla: function () { akisAc(); try { if (typeof U !== 'undefined' && durum.baslangicId) { U.scene = durum.baslangicId; } } catch (e) { } renderle(); },
        bitti: function () { var b = secimBul(); return !!(b && b.secenek && b.secenek.to && S.scenes[b.secenek.to]); }
      },
      {
        id: 'coklu-secim', bolum: 'Seçim ve düzen', kim: 'ayaz', poz: 'goster', telefondaAtla: true, yer: 'sol',
        hedef: function () { var l = sahneler(); var s = l[1] || l[0]; return s ? 'css:.node[data-n="' + s.id + '"]' : 'akis-tuval'; },
        tur: 'eylem',
        metin: 'Topluca çalışmak için birden çok sahne seçebilirsin. Shift tuşunu basılı tutup sahnelere tıkla.',
        gorev: function () {
          var l = sahneler(), adlar = [];
          if (l[1]) adlar.push(l[1].title); if (l[2]) adlar.push(l[2].title);
          return adlar.length >= 2 ? ('Shift ile ' + adlar[0] + ' ve ' + adlar[1] + ' sahnelerini seç') : 'Shift ile iki sahne seç';
        },
        ipucu: { kim: 'duman', metin: 'Boş alana Shift ile kutu çizersen içindeki sahneler birlikte seçilir.' },
        hazirla: akisAc,
        bitti: function () { try { return typeof U !== 'undefined' && Array.isArray(U.flowSel) && U.flowSel.length >= 2; } catch (e) { return false; } }
      },
      {
        id: 'akis-hizala', bolum: 'Seçim ve düzen', kim: 'duman', poz: 'goster', hedef: 'akis-hizala', tur: 'eylem',
        gosterim: { eylem: 'sec', metin: 'Sol kenarı hizala' },
        metin: 'Düzensiz dizilen sahneler göz yorar. Hizala düğmesini açıp Sol kenarı hizala de.',
        gorev: 'Hizaladan Sol kenarı hizala seçeneğini seç',
        ipucu: { kim: 'duman', metin: 'Menüde üstü hizala, yatay ve dikey dağıt da var.' },
        hazirla: akisAc,
        bitti: function () {
          try {
            var l = sahneler();
            return !!(l[1] && l[2] && (l[1].x || 0) === (l[2].x || 0));
          } catch (e) { return false; }
        }
      },
      {
        id: 'kopyala-yapistir', bolum: 'Seçim ve düzen', kim: 'ayaz', poz: 'goster', hedef: 'akis-kopyala', yer: 'sol', tur: 'eylem',
        metin: 'Benzer sahneleri sıfırdan kurmak yok. Sahneyi kopyala, sonra yapıştırıp yerini düzenle.',
        gorev: 'Önce Kopyala, sonra Yapıştır düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Kısayollar da var: Ctrl C, Ctrl V ve Ctrl D.' },
        hazirla: function () { akisAc(); anlik.sahneOnce = sahneSayisi(); },
        bitti: function () { return anlik.sahneOnce != null && sahneSayisi() > anlik.sahneOnce; }
      },
      {
        id: 'akis-cogalt', bolum: 'Seçim ve düzen', kim: 'duman', poz: 'goster', hedef: 'akis-cogalt', tur: 'eylem',
        metin: 'Aynı işi iki sahnede de yapacaksan kopyala yapıştırdan hızlısı çoğaltmaktır.',
        gorev: 'Çoğalt düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Çoğaltılan sahnenin içindeki yollar kopyalara yeniden bağlanır.' },
        hazirla: function () { akisAc(); anlik.cogaltOnce = sahneSayisi(); },
        bitti: function () { return anlik.cogaltOnce != null && sahneSayisi() > anlik.cogaltOnce; }
      },
      {
        id: 'mini-harita', bolum: 'Seçim ve düzen', kim: 'ayaz', poz: 'goster', hedef: 'mini-harita', tur: 'eylem',
        metin: 'Harita büyüyünce kaybolmak kolay. Köşedeki mini harita bütün sahneleri gösterir; tıkladığın yer görünümü taşır.',
        gorev: 'Mini haritada başka bir noktaya tıklayıp görünümü taşı',
        ipucu: { kim: 'duman', metin: 'Çerçeve, tuvalde gördüğün alanı mini haritada gösterir.' },
        hazirla: function () {
          akisAc();
          try { anlik.pan = (typeof U !== 'undefined' && U.pan) ? { x: U.pan.x, y: U.pan.y } : { x: 0, y: 0 }; } catch (e) { anlik.pan = { x: 0, y: 0 }; }
        },
        bitti: function () {
          try {
            if (typeof U === 'undefined' || !U.pan || !anlik.pan) return false;
            return Math.abs(U.pan.x - anlik.pan.x) > 12 || Math.abs(U.pan.y - anlik.pan.y) > 12;
          } catch (e) { return false; }
        }
      },
      {
        id: 'grup-surukle', bolum: 'Grup ve alt graf', kim: 'duman', poz: 'goster',
        hedef: function () { var g = grupBul(); return g ? 'css:.agroup[data-gr="' + g.id + '"] .agroup-hd' : 'grup-baslik'; },
        tur: 'eylem', gosterim: { eylem: 'surukle', hedef2: function () { var g = grupBul(); return g ? 'css:.agroup[data-gr="' + g.id + '"]' : null; } },
        metin: 'İlgili sahneleri çerçeveye almak dağınık haritayı toplar. Çerçeveyi başlığından sürükleyince içindeki sahneler de birlikte taşınır.',
        gorev: 'Grup çerçevesini başlığından tutup biraz taşı',
        ipucu: { kim: 'duman', metin: 'Boş alana sağ tıklayıp (telefonda uzun basıp) Grup çerçevesi de ekleyebilirsin. Başlık görünmüyorsa tuvali kaydır.' },
        hazirla: function () {
          akisAc();
          try {
            var g = grupBul(), uyeler = g ? grupUyeleri(g) : [];
            anlik.uyeOnce = {};
            uyeler.forEach(function (id) { var s = S.scenes[id]; if (s) anlik.uyeOnce[id] = { x: s.x || 0, y: s.y || 0 }; });
          } catch (e) { }
        },
        bitti: function () {
          try {
            var once = anlik.uyeOnce || {};
            for (var id in once) { var s = S.scenes[id]; if (s && (Math.abs((s.x || 0) - once[id].x) >= 20 || Math.abs((s.y || 0) - once[id].y) >= 20)) return true; }
          } catch (e) { }
          return false;
        }
      },
      {
        id: 'grup-daralt', bolum: 'Grup ve alt graf', kim: 'ayaz', poz: 'goster',
        hedef: function () { var g = grupBul(); return g ? 'css:.agroup[data-gr="' + g.id + '"] .agroup-hd' : 'grup-baslik'; },
        tur: 'eylem',
        metin: 'Grup büyürse harita karışır. Daralt düğmesi çerçeveyi tek düğüme çevirir; içindekiler saklı kalır.',
        gorev: 'Grup başlığındaki daralt düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Daraltılmış grup çift tıklanıp içine girilebilen bir alt graf olur.' },
        hazirla: akisAc,
        bitti: function () { var g = grupBul(); return !!(g && g.collapsed); }
      },
      {
        id: 'altgraf-gir', bolum: 'Grup ve alt graf', kim: 'duman', poz: 'selam', hedef: 'altgraf-dugum', tur: 'eylem',
        metin: 'Alt graf düğümü küçük görünür ama içi doludur. İçine gir düğmesiyle yalnız grubun sahnelerini görürsün.',
        gorev: 'Alt graf düğmesinde İçine gir düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Çift tıklamak da içine girer.' },
        hazirla: akisAc,
        bitti: function () { var g = grupBul(); try { return !!(g && typeof U !== 'undefined' && U.b1Alt === g.id); } catch (e) { return false; } }
      },
      {
        id: 'altgraf-don', bolum: 'Grup ve alt graf', kim: 'ayaz', poz: 'goster', hedef: 'altgraf-ana-yol', tur: 'eylem',
        metin: 'Alt graf bir nevi klasördür; ana harita kaybolmaz. Ekmek kırıntısındaki Projeye dönersen her şey yerli yerindedir.',
        gorev: 'Ekmek kırıntısında Proje düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Esc tuşu da ana grafa döndürür.' },
        hazirla: akisAc,
        bitti: function () { try { return typeof U !== 'undefined' && !U.b1Alt; } catch (e) { return false; } }
      },
      {
        id: 'renk-suzgeci', bolum: 'Renk, arama, şablon, sorunlar', kim: 'duman', poz: 'goster', hedef: 'renk-suzgeci', tur: 'eylem',
        gosterim: { eylem: 'sec', metin: function () { return durum.renkAd; } },
        metin: 'Renk etiketi verdiğin sahneler süzgeçle ayrılır. Süzgeç dışında kalanlar soluklaşır, harita sadeleşir.',
        gorev: function () { return 'Renk süzgecinden ' + durum.renkAd + ' rengini seç'; },
        ipucu: { kim: 'duman', metin: 'Sahne menüsünden Renk etiketi ile sahneni boyayabilirsin.' },
        hazirla: function () { akisAc(); try { if (window.B1RenkSec) window.B1RenkSec(''); } catch (e) { } renderle(); },
        bitti: function () {
          try {
            var dogru = typeof U !== 'undefined' && U.b1Renk === durum.renk;
            return dogru && !!document.querySelector('.node.b1-dim, .agroup.b1-dim');
          } catch (e) { return false; }
        }
      },
      {
        id: 'palet-sahne', bolum: 'Renk, arama, şablon, sorunlar', kim: 'ayaz', poz: 'goster', hedef: 'a:palette', tur: 'eylem', telefondaAtla: true,
        metin: 'Küçük haritada sahne bulmak zaman alır. Komut paleti önekle arar: sahne, karakter, metin ve degisken önekleri var.',
        gorev: function () { return "Paleti aç, sahne: yazıp " + (sahneBaslik(durum.hedefSahneId) || 'hedef sahneyi') + " seç ve Enter'a bas"; },
        ipucu: { kim: 'duman', metin: 'Önekler aramayı daraltır: sahne:, karakter:, metin:, degisken:' },
        hazirla: function () {
          akisAc();
          anlik.paletHazir = true;
          try { if (typeof U !== 'undefined' && durum.baslangicId) { U.scene = durum.baslangicId; U.sel = { k: 'scene', id: durum.baslangicId }; } } catch (e) { }
          renderle();
        },
        bitti: function () {
          try {
            return !!(anlik.paletHazir && typeof U !== 'undefined' && U.scene === durum.hedefSahneId && !document.querySelector('.fl.pal'));
          } catch (e) { return false; }
        }
      },
      {
        id: 'sablon-kaydet', bolum: 'Renk, arama, şablon, sorunlar', kim: 'duman', poz: 'goster', hedef: 'sablon-adi', yer: 'sag', tur: 'eylem',
        gosterim: { eylem: 'yaz', metin: 'Karşılama kopyası' },
        metin: 'Tekrar kurduğun sahne düzenini şablon yapmak işi kısaltır. Düğüm kitaplığında adını yazıp bu sahneyi kaydet de.',
        gorev: 'Şablon adı yaz ve Bu sahneyi kaydet düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Seçili bloğu da tek başına şablon yapabilirsin.' },
        hazirla: function () {
          anlik.sablonOnce = (S.project.nodeTemplates || []).length;
          try { panelAc('dugum'); } catch (e) { }
          renderle();
        },
        bitti: function () {
          try { return anlik.sablonOnce != null && (S.project.nodeTemplates || []).length > anlik.sablonOnce; } catch (e) { return false; }
        }
      },
      {
        id: 'sablon-ekle', bolum: 'Renk, arama, şablon, sorunlar', kim: 'ayaz', poz: 'goster', hedef: 'css:.p2-tpl-row .p2-node-row', yer: 'sag', tur: 'eylem',
        metin: "Kaydettiğin şablon artık tek tıkla gelir. Akışta tıklayınca yeni sahne olarak eklenir, Yaz'da sahnenin altına işlenir.",
        gorev: 'Kaydettiğin şablona tıklayıp ekle',
        ipucu: { kim: 'duman', metin: 'Şablonu tuvale sürükleyerek de yeni sahne yapabilirsin.' },
        hazirla: function () {
          akisAc();
          try { panelAc('dugum'); } catch (e) { }
          try {
            anlik.sahneOnce2 = Object.keys(S.scenes || {});
            anlik.blokOnce = (typeof U !== 'undefined' && U.scene && S.scenes[U.scene]) ? (S.scenes[U.scene].blocks || []).length : 0;
          } catch (e) { }
          renderle();
        },
        bitti: function () {
          try {
            if (!anlik.sahneOnce2) return false;
            var once = anlik.sahneOnce2, ids = Object.keys(S.scenes || {}), i;
            for (i = 0; i < ids.length; i++) if (once.indexOf(ids[i]) < 0) return true;
            var suAn = (typeof U !== 'undefined' && U.scene && S.scenes[U.scene]) ? (S.scenes[U.scene].blocks || []).length : 0;
            return suAn > (anlik.blokOnce || 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'sorunlar-git', bolum: 'Renk, arama, şablon, sorunlar', kim: 'duman', poz: 'dusun',
        hedef: function () {
          try {
            var baslik = sahneBaslik(durum.ulasilamayanId);
            var satirlar = document.querySelectorAll('.p2-iss-row');
            for (var i = 0; i < satirlar.length; i++) {
              if (baslik && satirlar[i].textContent.indexOf(baslik) >= 0) return 'css:.p2-iss-row:nth-of-type(' + (i + 1) + ') [data-a="p2IssueGo"]';
            }
          } catch (e) { }
          return 'sorunlar';
        },
        tur: 'eylem',
        metin: 'Harita temiz değilse Sorunlar söyler: yol gelmeyen sahne, hedefsiz seçenek, çıkışsız döngü, kayıp ya da kullanılmayan varlık gibi.',
        gorev: function () { return "Sorunlar panelinde " + (sahneBaslik(durum.ulasilamayanId) || 'yol gelmeyen sahneden') + " satırındaki Git'e bas"; },
        ipucu: { kim: 'duman', metin: 'Git düğmesi seni doğrudan ilgili sahneye götürür.' },
        hazirla: function () {
          anlik.sorunHazir = true;
          try { if (typeof U !== 'undefined' && durum.baslangicId) { U.scene = durum.baslangicId; U.sel = { k: 'scene', id: durum.baslangicId }; } } catch (e) { }
          try { panelAc('sorunlar'); } catch (e) { }
          renderle();
        },
        bitti: function () { try { return !!(anlik.sorunHazir && typeof U !== 'undefined' && U.scene === durum.ulasilamayanId); } catch (e) { return false; } }
      },
      {
        id: 'oyna-ac', bolum: 'Oyunda gör', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Haritası kurulan hikâye oyunda sınanır. Oyna panelini açıp bağladığın kabloyla yolculuk yapalım.',
        gorev: "Oyna'ya bas",
        ipucu: { kim: 'duman', metin: 'Bağladığın seçim, seni hedef sahneye götürmeli.' },
        hazirla: function () {
          try { if (typeof U !== 'undefined' && durum.baslangicId) { U.scene = durum.baslangicId; U.sel = { k: 'scene', id: durum.baslangicId }; } } catch (e) { }
          try { panelAc('oyna'); } catch (e) { }
          try { if (typeof OY !== 'undefined' && OY && typeof OY.reset === 'function' && S.start) OY.reset(S.start); } catch (e) { }
          renderle();
        },
        bitti: function () { return pg('oyna'); }
      },
      {
        id: 'oyunda-sec', bolum: 'Oyunda gör', kim: 'duman', poz: 'dusun', hedef: null, tur: 'eylem', bekleme: 1800,
        metin: 'Akışta bağladığın seçenek şimdi oyunda karşında. Onu seç ve yolculuğun tuttuğunu gör.',
        gorev: 'Bağladığın seçeneği seç',
        ipucu: { kim: 'duman', metin: 'Metin açılıyorsa önce tıklayıp bitir, sonra seçeneğe bas.' },
        bitti: function () { return !!(Y.secimYapildiMi && Y.secimYapildiMi()); }
      }
    ]
  };
})());
