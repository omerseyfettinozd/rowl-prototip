(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = {};
  var alBas = {};

  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && window.DOCK.panelGorunur && window.DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var goGuvenli = function (v) {
    try { var y = Y(); if (typeof y.goGuvenli === 'function') { y.goGuvenli(v); return; } if (typeof y.git === 'function') { y.git(v); return; } } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var panelAc = function (ad) {
    try { var y = Y(); if (typeof y.panelAc === 'function') { y.panelAc(ad); return; } } catch (e) { }
    try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { }
  };
  var nidVer = function (onEk) {
    try { if (typeof nid === 'function') return nid(onEk); } catch (e) { }
    return String(onEk || 'id') + Date.now().toString(36) + Math.floor(Math.random() * 9999);
  };
  var karId = function () {
    if (bas.charId) return bas.charId;
    try {
      var k = Y().ilkKarakter && Y().ilkKarakter();
      if (k && k.id) { bas.charId = k.id; return k.id; }
    } catch (e) { }
    try { var ids = Object.keys(S.characters || {}); if (ids.length) { bas.charId = ids[0]; return ids[0]; } } catch (e) { }
    return null;
  };
  var kar = function () {
    try { var id = karId(); return id ? S.characters[id] : null; } catch (e) { return null; }
  };
  var ornekIfadeler = function () {
    try {
      if (typeof SEED !== 'undefined' && SEED && SEED.characters && SEED.characters.nuri && Array.isArray(SEED.characters.nuri.exprs) && SEED.characters.nuri.exprs.length) {
        return JSON.parse(JSON.stringify(SEED.characters.nuri.exprs));
      }
    } catch (e) { }
    return [
      { id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' },
      { id: 'gulen', name: 'Gülen', art: 'gulen', group: 'Temel' }
    ];
  };
  var satirBul = function () {
    try {
      var id = bas.charId || karId();
      var sahneler = [];
      try { sahneler = (Y().sahneler && Y().sahneler()) || []; } catch (e) { }
      var i, j, s, b;
      for (i = 0; i < sahneler.length; i++) {
        s = sahneler[i];
        if (s && Array.isArray(s.blocks)) for (j = 0; j < s.blocks.length; j++) { b = s.blocks[j]; if (b.t === 'line' && b.who === id) return { sahneId: s.id, blok: b }; }
      }
      var ids = Object.keys(S.scenes || {});
      for (i = 0; i < ids.length; i++) {
        s = S.scenes[ids[i]];
        if (s && Array.isArray(s.blocks)) for (j = 0; j < s.blocks.length; j++) { b = s.blocks[j]; if (b.t === 'line' && b.who === id) return { sahneId: ids[i], blok: b }; }
      }
    } catch (e) { }
    return null;
  };
  var satir = function () { var r = satirBul(); return r ? r.blok : null; };
  var cogaltilan = function () {
    var c = kar();
    if (!c || !Array.isArray(c.exprs)) return null;
    for (var i = 0; i < c.exprs.length; i++) if ((bas.exprIds || []).indexOf(c.exprs[i].id) < 0) return c.exprs[i];
    return null;
  };
  var hedefRenk = function () { return bas.renk0 === 'gok' ? 'kum' : 'gok'; };
  var hedefYuz = function () {
    var c = kar();
    if (!c || !Array.isArray(c.exprs) || !c.exprs.length) return null;
    if (bas.targetFace && c.exprs.some(function (e) { return e.id === bas.targetFace; })) return bas.targetFace;
    for (var i = 0; i < c.exprs.length; i++) if (c.exprs[i].id !== bas.lineFace0) return c.exprs[i].id;
    return c.exprs[0].id;
  };
  var hedefPos = function () { return bas.linePos0 === 'sol' ? 'sag' : 'sol'; };

  var karaktereGit = function () {
    goGuvenli('yaz');
    try {
      if (typeof U !== 'undefined') { U.char = karId(); U.ctab = 'ifadeler'; U.cTalk = false; }
    } catch (e) { }
    panelAc('karakter');
    renderle();
  };
  var karakterDenetciAc = function () {
    karaktereGit();
    try {
      var tel = false;
      try { tel = !!(Y().isTelefon && Y().isTelefon()); } catch (e) { }
      if (tel && typeof U !== 'undefined' && !U.karDenAcik) {
        var b = document.querySelector('[data-tur="karakter-denetcisi"]');
        if (b) b.click();
      }
    } catch (e) { }
    renderle();
  };
  var yazaGit = function () {
    goGuvenli('yaz');
    try {
      var id = null;
      try { var s = Y().ilkSahne && Y().ilkSahne(); if (s && s.id) id = s.id; } catch (e) { }
      if (!id && typeof S !== 'undefined' && S.scenes) id = S.start && S.scenes[S.start] ? S.start : Object.keys(S.scenes)[0];
      if (typeof U !== 'undefined' && id) { U.scene = id; U.sel = { k: 'scene', id: id }; }
    } catch (e) { }
    renderle();
  };
  var satiriSec = function (denetciAc) {
    var r = satirBul();
    goGuvenli('yaz');
    try {
      if (typeof U !== 'undefined' && r) { U.scene = r.sahneId; U.sel = { k: 'block', id: r.blok.id }; }
    } catch (e) { }
    if (denetciAc) panelAc('denetci');
    renderle();
  };
  var alTaban = function (ad, deger) {
    if (!Object.prototype.hasOwnProperty.call(alBas, ad)) alBas[ad] = deger;
    return alBas[ad];
  };

  return {
    id: 'd02-karakter',
    seviye: 1,
    sira: 2.5,
    baslik: 'Karakterler ve ifadeler',
    ozet: 'Karakterin adını, rolünü ve rengini ayarla; ifade ekleyip satırda kullan.',
    sure: 9,
    proje: 'hikaye',
    kapsam: ['OY-44', 'ED-37', 'ED-07', 'ED-25', 'OY-01', 'OY-37'],
    kapsamBilgi: ['OY-45', 'OY-03'],
    yardim: { karakter: 'karakter-adi', karakterler: 'karakter-giris', 'konusma-sesi': 'konusma-sesi', denetci: 'satirda-ifade' },
    gerekli: function () {
      var eksik = [];
      try {
        var c = kar();
        if (!c) eksik.push('karakter');
        else if (!Array.isArray(c.exprs) || c.exprs.length < 2) eksik.push('ikinci ifade');
        if (c && !satirBul()) eksik.push('karakterin konuşma satırı');
      } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        if (typeof S !== 'undefined') {
          if (!S.characters || typeof S.characters !== 'object') S.characters = {};
          var c = null;
          try { var ilk = Y().ilkKarakter && Y().ilkKarakter(); if (ilk && ilk.id && S.characters[ilk.id]) { bas.charId = ilk.id; c = S.characters[ilk.id]; } } catch (e) { }
          if (!c) {
            var ids = Object.keys(S.characters);
            if (ids.length) { bas.charId = ids[0]; c = S.characters[ids[0]]; }
          }
          if (!c) {
            bas.charId = nidVer('kar-ders');
            c = { name: 'Yeni karakter', role: '', exprs: ornekIfadeler(), anims: [] };
            S.characters[bas.charId] = c;
            notlar.push('Karakterin yoktu, örnek bir karakter ekledim.');
          }
          if (!Array.isArray(c.exprs)) c.exprs = [];
          if (!Array.isArray(c.anims)) c.anims = [];
          if (!c.exprs.length) {
            c.exprs = ornekIfadeler();
            notlar.push('Karakterine örnek ifadeler ekledim.');
          } else if (c.exprs.length === 1) {
            var yeniId = nidVer('e-ders');
            c.exprs.push({ id: yeniId, name: 'Gülen', art: 'gulen', group: 'Temel' });
            notlar.push('Karakterine ikinci bir ifade ekledim.');
          }
          if (!satirBul()) {
            var sahneId = null, sahne = null;
            try { var s0 = Y().ilkSahne && Y().ilkSahne(); if (s0 && s0.id && S.scenes[s0.id]) { sahneId = s0.id; sahne = S.scenes[s0.id]; } } catch (e) { }
            if (!sahne) { sahneId = S.start && S.scenes[S.start] ? S.start : Object.keys(S.scenes || {})[0]; sahne = sahneId ? S.scenes[sahneId] : null; }
            if (sahne) {
              if (!Array.isArray(sahne.blocks)) sahne.blocks = [];
              sahne.blocks.push({ id: nidVer('b-ders'), t: 'line', who: bas.charId, face: c.exprs[0].id || '', pos: 'orta', text: '' });
              notlar.push('Karakterine boş bir konuşma satırı ekledim; birazdan orada yazacaksın.');
            }
          }
        }
        var k2 = kar();
        var l = satir();
        bas.ad0 = k2 && k2.name ? String(k2.name) : '';
        bas.rol0 = k2 && k2.role ? String(k2.role) : '';
        bas.renk0 = k2 && k2.color ? String(k2.color) : '';
        bas.exprIds = k2 && Array.isArray(k2.exprs) ? k2.exprs.map(function (e) { return e.id; }) : [];
        bas.exprAdlar = k2 && Array.isArray(k2.exprs) ? k2.exprs.map(function (e) { return e.name; }) : [];
        bas.gruplar0 = [];
        if (k2 && Array.isArray(k2.exprs)) k2.exprs.forEach(function (e) { var g = e.group ? String(e.group) : ''; if (g && bas.gruplar0.indexOf(g) < 0) bas.gruplar0.push(g); });
        bas.exprSayi0 = bas.exprIds.length;
        bas.secExprId = bas.exprIds.length > 1 ? bas.exprIds[1] : bas.exprIds[0] || null;
        bas.lineId = l ? l.id : null;
        bas.lineText0 = l && l.text ? String(l.text) : '';
        bas.lineFace0 = l && l.face ? String(l.face) : '';
        bas.linePos0 = l && l.pos ? String(l.pos) : 'orta';
        bas.targetFace = null;
        if (k2 && Array.isArray(k2.exprs)) {
          var i;
          if (bas.secExprId && bas.secExprId !== bas.lineFace0) bas.targetFace = bas.secExprId;
          else for (i = 0; i < k2.exprs.length; i++) if (k2.exprs[i].id !== bas.lineFace0) { bas.targetFace = k2.exprs[i].id; break; }
          if (!bas.targetFace && k2.exprs.length) bas.targetFace = k2.exprs[0].id;
        }
        try { if (typeof U !== 'undefined') { U.char = bas.charId; U.ctab = 'ifadeler'; if (k2 && k2.exprs && k2.exprs.length) U.expr = k2.exprs[0].id; U.cTalk = false; U.eg = ''; U.eq = ''; } } catch (e) { }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Karakterini yardımsız büyüt: yeni ifade ekle ve satırda kullan.',
      gorevler: [
        {
          metin: 'Karakterine yeni bir ifade ekle',
          bitti: function () {
            var c = kar();
            var sayi = c && Array.isArray(c.exprs) ? c.exprs.length : 0;
            return sayi > alTaban('exprSayi', sayi);
          }
        },
        {
          metin: 'Bir konuşma satırında ifadeyi değiştir',
          bitti: function () {
            var l = satir();
            if (!l) return false;
            var taban = alTaban('satirFace', l.face || '');
            return !!(l.face && l.face !== taban);
          }
        },
        {
          metin: 'Karakterinin ekrandaki yerini değiştir',
          bitti: function () {
            var l = satir();
            if (!l) return false;
            var taban = alTaban('satirPos', l.pos || '');
            return !!(l.pos && l.pos !== taban);
          }
        }
      ],
      ipuclari: [
        'Karakter düzenleyicide İfade ekle düğmesinden Seçili ifadeyi çoğaltı seç.',
        'Yaz kipinde satırı seç; Denetçi\'deki Yüz ifadesi düğmesinden başka bir ifade seç.',
        'Aynı Denetçi\'de Ekrandaki yeri bölümünden Sol, Orta ya da Sağdan birini seç.'
      ]
    },
    karsilama: {
      baslik: 'Karakterler ve ifadeler',
      metin: 'Kendi hikâyenin karakterini düzenleyecek, ifade çoğaltıp satırda kullanacaksın. Yaklaşık 9 dakika sürer.'
    },
    bitis: {
      metin: 'Karakterinin adını, rolünü ve rengini ayarladın; yeni ifadesini satırda kullandın.',
      ipucu: 'Bir sonraki adım: oyuncuya seçim sunup yolları dallandırmak.'
    },
    ogrenilenler: [
      'Karakter adı, rolü ve rengi',
      'İfade seçme, çoğaltma, adlandırma ve gruplama',
      'Konuşma sesi ayarı (perde, hız, aç/kapa)',
      'Satırda konuşan, ifade ve ekrandaki yer',
      'Oyna panelinde karakteri görme'
    ],
    adimlar: [
      {
        id: 'karakter-giris', bolum: 'Karakter', kim: 'ayaz', poz: 'anlat', hedef: 'karakterler', tur: 'bilgi',
        metin: 'Karakter, hikâyende konuşan kişidir. Adı ve rengi konuşma kutusunda görünür, ifadeleri satırdan satıra yüzünü değiştirir.',
        hazirla: yazaGit
      },
      {
        id: 'karakter-adi', bolum: 'Karakter', kim: 'ayaz', poz: 'goster', hedef: 'karakter-ad', tur: 'eylem',
        metin: 'Karakter düzenleyicideyiz. Önce karakterine bir ad ver; oyuncu bu adı konuşma kutusunda görecek.',
        gorev: 'Karakterin adını değiştir',
        gosterim: { eylem: 'yaz', metin: 'Kaplan' },
        hazirla: karaktereGit,
        bitti: function () { var c = kar(); var ad = c && c.name ? String(c.name).trim() : ''; return !!ad && ad !== bas.ad0; }
      },
      {
        id: 'karakter-rol', bolum: 'Karakter', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="caRole"]', tur: 'eylem',
        metin: 'Adın yanındaki Rol alanına karakterinin işini yaz, örneğin fener bekçisi. Bu bilgi listede ve düzenleyicide karakteri tanıtır.',
        gorev: 'Karakterin rolünü yaz',
        gosterim: { eylem: 'yaz', metin: 'Fener bekçisi' },
        ipucu: { kim: 'duman', metin: 'Rol alanını değiştirdiğin anda kaydedilir; Enter gerekmez.' },
        hazirla: karaktereGit,
        bitti: function () { var c = kar(); var rol = c && c.role ? String(c.role).trim() : ''; return !!rol && rol !== (bas.rol0 || '').trim(); }
      },
      {
        id: 'karakter-renk', bolum: 'Karakter', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Adın rengi de konuşma kutusunda görünür. Sekiz tondan birini seç; listede de aynı renkte küçük bir nokta belirir.',
        gorev: 'Karakterine bir renk seç',
        gosterim: { eylem: 'sec', metin: 'Gök' },
        hedef: function () { return 'css:[data-a="caColor"][data-c="' + hedefRenk() + '"]'; },
        ipucu: { kim: 'duman', metin: 'Tonlar: Adaçayı, Gök, Kum, Gül, Lavanta, Zeytin, Toprak ve Deniz.' },
        hazirla: karaktereGit,
        bitti: function () { var c = kar(); return !!(c && c.color && c.color === hedefRenk() && c.color !== bas.renk0); }
      },
      {
        id: 'canli-onizleme', bolum: 'Karakter', kim: 'ayaz', poz: 'anlat', hedef: 'css:.cstage', tur: 'bilgi',
        metin: 'Ortadaki büyük alan canlı önizleme. Seçtiğin ifade burada görünür; Boşta ve Konuşurken düğmeleri konuşma anındaki hâli gösterir. İfade bir ön ayardır: katmanları (gövde, yüz, kıyafet, aksesuar) Katmanlar bölümünden değiştirilir.',
        hazirla: karaktereGit
      },
      {
        id: 'ifadeyi-sec', bolum: 'İfadeler', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Kartlardaki ikinci ifadeye tıkla. Önizlemenin değiştiğini göreceksin.',
        gorev: 'İkinci ifadeyi seç',
        hedef: function () { return bas.secExprId ? 'css:.ecard[data-e="' + bas.secExprId + '"]' : 'css:.ecard'; },
        ipucu: { kim: 'duman', metin: 'İfade kartına iki kez tıklarsan adı yerinde değişir; Denetçi\'den de düzenleyebilirsin.' },
        hazirla: karaktereGit,
        bitti: function () { try { return !!(bas.secExprId && typeof U !== 'undefined' && U.expr === bas.secExprId); } catch (e) { return false; } }
      },
      {
        id: 'konusurken-onizle', bolum: 'İfadeler', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="caTalk"][data-v="1"]', tur: 'eylem',
        metin: 'Önizlemenin üstündeki Konuşurken düğmesi, karakterin konuşurken nasıl göründüğünü gösterir.',
        gorev: 'Konuşurken önizlemesine geç',
        ipucu: { kim: 'duman', metin: 'Boşta düğmesi konuşma öncesi sakin hâli gösterir.' },
        hazirla: karaktereGit,
        bitti: function () { try { return typeof U !== 'undefined' && U.cTalk === true; } catch (e) { return false; } }
      },
      {
        id: 'ifadeyi-cogalt', bolum: 'İfadeler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Yeni ifade için İfade ekle düğmesini aç ve Seçili ifadeyi çoğaltı seç. Hazır resimden başlamak çoğu zaman daha hızlıdır.',
        gorev: 'Seçili ifadeyi çoğalt',
        hedef: function () {
          try {
            var m = document.querySelector('#menu');
            if (m) {
              var its = m.querySelectorAll('.mi');
              for (var i = 0; i < its.length; i++) {
                if (its[i].textContent.indexOf('çoğalt') >= 0) return 'css:#menu .mi[data-i="' + its[i].getAttribute('data-i') + '"]';
              }
            }
          } catch (e) { }
          return 'a:exAdd';
        },
        ipucu: { kim: 'duman', metin: 'Aynı düğmeden Resimlerden ekle ile kendi dosyalarını da ifade yapabilirsin.' },
        hazirla: karaktereGit,
        bitti: function () { var c = kar(); return !!(c && Array.isArray(c.exprs) && c.exprs.length > bas.exprSayi0); }
      },
      {
        id: 'ifade-adi', bolum: 'İfadeler', kim: 'ayaz', poz: 'goster', hedef: 'ifade-ad-alani', tur: 'eylem',
        metin: 'Çoğaltılan ifade seçili geldi. Denetçi\'deki Ad alanından ona yeni bir ad ver; örneğin Kahkaha yaz.',
        gorev: 'Yeni ifadenin adını değiştir',
        gosterim: { eylem: 'yaz', metin: 'Kahkaha' },
        ipucu: { kim: 'duman', metin: 'Telefonda karakter düzenleyicinin başlığındaki Düzenle düğmesi Denetçi\'yi açar.' },
        hazirla: karakterDenetciAc,
        bitti: function () {
          var e = cogaltilan();
          if (!e || !e.name) return false;
          var ad = String(e.name).trim();
          if (!ad || bas.exprAdlar.indexOf(ad) >= 0) return false;
          var m = ad.match(/^(.*) 2$/);
          if (m && bas.exprAdlar.indexOf(m[1]) >= 0) return false;
          return true;
        }
      },
      {
        id: 'ifade-grubu', bolum: 'İfadeler', kim: 'ayaz', poz: 'goster', hedef: 'ifade-grup-alani', tur: 'eylem',
        metin: 'Aynı panelde Grup alanına yeni ifadenin grubunu yaz; örneğin Duygular. İfadeler artınca grup çipleri ve arama listeyi düzenli tutar.',
        gorev: 'Yeni ifadeye bir grup adı yaz',
        gosterim: { eylem: 'yaz', metin: 'Duygular' },
        hazirla: karakterDenetciAc,
        bitti: function () {
          var e = cogaltilan();
          if (!e || !e.group) return false;
          var g = String(e.group).trim();
          return !!g && bas.gruplar0.indexOf(g) < 0;
        }
      },
      {
        id: 'konusma-sesi', bolum: 'İfadeler', kim: 'ayaz', poz: 'anlat', hedef: 'konusma-sesi-paneli', tur: 'bilgi',
        metin: 'Karakter yazılırken kısa bir blip sesi çıkarır; bu ses Konuşma sesi panelinde açılıp kapatılır, perdesi ve hızı ayarlanır. Dene düğmesi ayarı anında dinletir.',
        hazirla: function () { goGuvenli('yaz'); panelAc('konusma-sesi'); renderle(); }
      },
      {
        id: 'konusma-satri', bolum: 'Satırda kullan', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Karakterinin satırını seç ve yeni bir cümle yaz. Satır karakterin adıyla ve ifadesiyle görünür.',
        gorev: 'Konuşma satırına yeni bir cümle yaz',
        gosterim: { eylem: 'yaz', metin: 'Fener bu gece de yanacak.' },
        hedef: function () {
          var r = satirBul();
          return r ? 'css:.blk[data-b="' + r.blok.id + '"] .tx' : 'yeni-blok';
        },
        ipucu: { kim: 'duman', metin: 'Satıra tıklayıp yazman yeterli; konuşan karakter hazır seçili gelir.' },
        hazirla: function () { satiriSec(false); },
        bitti: function () { var l = satir(); var t = l && l.text ? String(l.text).trim() : ''; return !!t && t !== (bas.lineText0 || '').trim(); }
      },
      {
        id: 'satirda-ifade', bolum: 'Satırda kullan', kim: 'duman', poz: 'goster', tur: 'eylem',
        metin: 'Satırı seç, Denetçi\'deki Yüz ifadesi düğmesinden başka bir ifadeyi seç. Oyuncu o anda bu yüzü görecek.',
        telefonMetin: 'Satırı seçtim. Alttaki eylem çubuğundaki İfade düğmesinden başka bir ifadeyi seç. Oyuncu o anda bu yüzü görecek.',
        gorev: 'Satırın ifadesini değiştir',
        gosterim: { eylem: 'sec', metin: 'Gülen' },
        hedef: function () {
          try {
            var tid = hedefYuz();
            var m = document.querySelector('#menu');
            if (m && tid && m.querySelector('[data-x="' + tid + '"]')) return 'css:#menu [data-x="' + tid + '"]';
            /* T5-7: telefonda Denetçi'deki Yüz ifadesi düğmesi yok; eylem çubuğundaki İfade düğmesini hedefle */
            var tel = false;
            try { tel = !!(Y().isTelefon && Y().isTelefon()); } catch (e) { }
            if (tel && document.querySelector('.dk-actbtn[data-act="line-face"]:not([disabled])')) return 'css:.dk-actbtn[data-act="line-face"]:not([disabled])';
          } catch (e) { }
          return 'a:exprPick';
        },
        hazirla: function () { satiriSec(true); },
        bitti: function () { var l = satir(); var tid = hedefYuz(); return !!(l && tid && l.face === tid && l.face !== bas.lineFace0); }
      },
      {
        id: 'ekrandaki-yer', bolum: 'Satırda kullan', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Denetçi\'deki Ekrandaki yeri bölümünden Sol ya da Sağ\'ı seç. Karakterin sahnede yandan konuşsun; Orta da bir seçenektir.',
        gorev: 'Karakterin ekrandaki yerini değiştir',
        hedef: function () { return 'css:[data-a="setPos"][data-p="' + hedefPos() + '"]'; },
        hazirla: function () { satiriSec(true); },
        bitti: function () { var l = satir(); return !!(l && l.pos === hedefPos() && l.pos !== bas.linePos0); }
      },
      {
        id: 'oyna-ac', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Son olarak Oyna panelini aç. Karakterini, ifadesini ve ekrandaki yerini oyunda göreceksin.',
        gorev: "Oyna'ya bas",
        hazirla: function () { satiriSec(false); },
        bitti: function () {
          try { return pg('oyna') || (typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay))); }
          catch (e) { return false; }
        }
      },
      {
        id: 'oyunda-goster', bolum: 'Oyna', kim: 'duman', poz: 'dusun', hedef: 'css:[data-a="oyNext"]', tur: 'eylem',
        metin: 'Oyun alanına dokunarak satırları ilerlet. Diyalog kutusunda karakterin yeni ifadesiyle ve seçtiğin yerde konuşacak.',
        gorev: 'Oyunda en az bir satır ilerlet',
        bekleme: 1500,
        bitti: function () {
          try {
            if (Y().secimYapildiMi && Y().secimYapildiMi()) return true;
            return !!(typeof OY !== 'undefined' && OY && Array.isArray(OY.hist) && OY.hist.length > 0);
          } catch (e) { return false; }
        }
      }
    ]
  };
})());
