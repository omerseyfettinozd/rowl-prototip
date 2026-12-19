/* Ek içerik ekranları (B3): galeri, müzik odası, başarımlar, açılan sonlar,
   bölüm seçme ve seçim stili. Kalıcı kilitler: rowl-acilan:<proje adı>.
   Sözleşme: _referans/GENISLEME-SOZLESME.md */
(function () {
  'use strict';
  var R = window.ROWL = window.ROWL || {};
  var B3 = window.B3 = {
    acilanAd: '', acilan: null, galView: null, galVar: {}, calan: null,
    bildirim: null, bildirimKuyruk: [], bildirimT: null, tonCtx: null, tonNodes: [],
  };

  /* ---------- küçük yardımcılar ---------- */
  function projeAdi() { try { return (S.project && S.project.name) || 'proje'; } catch (e) { return 'proje'; } }
  function varsayilanVars() {
    var v = {};
    try { (S.vars || []).forEach(function (x) { v[x.id] = x.v; }); } catch (e) { }
    return v;
  }
  function oyunVars() {
    try { if (typeof OY !== 'undefined' && OY && OY.st && OY.st.vars) return OY.st.vars; } catch (e) { }
    return varsayilanVars();
  }
  function tarih(ts) {
    if (!ts) return '';
    try { return new Date(ts).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function artHtml(art, buyuk) {
    var a = null;
    try { a = (S.assets || []).find(function (x) { return x.id === art; }); } catch (e) { }
    if (a) {
      if (a.url) return '<img src="' + esc(a.url) + '" alt="" style="width:100%;height:100%;object-fit:cover">';
      if (a.art && typeof ART !== 'undefined') return ART.scene(a.art);
      return '';
    }
    if (art && typeof ART !== 'undefined') { try { return ART.scene(art === 'cliff_dry' ? 'cliff' : art); } catch (e) { } }
    if (typeof ART !== 'undefined') return ART.scene('cliff');
    return '';
  }

  /* ---------- kalıcı kilit deposu ---------- */
  function acilanVarsayilan() {
    return { v: 1, galeri: {}, muzik: {}, basarim: {}, son: {}, bolum: {}, sahne: {} };
  }
  function acilanYukle() {
    var ad = projeAdi();
    if (B3.acilanAd === ad && B3.acilan) return B3.acilan;
    B3.acilanAd = ad;
    var veri = null;
    try { veri = JSON.parse(localStorage.getItem('rowl-acilan:' + ad) || 'null'); } catch (e) { }
    B3.acilan = (veri && typeof veri === 'object') ? veri : acilanVarsayilan();
    ['galeri', 'muzik', 'basarim', 'son', 'bolum', 'sahne'].forEach(function (k) {
      if (!B3.acilan[k] || typeof B3.acilan[k] !== 'object') B3.acilan[k] = {};
    });
    return B3.acilan;
  }
  function acilanKaydet() {
    try { localStorage.setItem('rowl-acilan:' + B3.acilanAd, JSON.stringify(B3.acilan)); } catch (e) { }
  }
  function ac(kova, id) { var t = acilanYukle()[kova]; return (t && id && t[id]) || 0; }
  function acOnce(kova, id) {
    if (!id || ac(kova, id)) return false;
    acilanYukle()[kova][id] = Date.now();
    acilanKaydet();
    return true;
  }

  /* ---------- koşul: yeni `when` ya da eski varId + cond metni ---------- */
  function kosulParse(item) {
    if (!item) return null;
    if (item.when && item.when.var) return item.when;
    if (item.unlock_when && item.unlock_when.var) return item.unlock_when;
    if (!item.varId) return null;
    var s = String(item.cond || '').trim();
    var m = s.match(/^(>=|<=|!=|>|<|=)\s*(.*)$/);
    var op = '=', rest = s;
    if (m) { op = m[1]; rest = (m[2] || '').trim(); }
    var val;
    if (rest === 'Evet' || rest === 'evet') val = true;
    else if (rest === 'Hayır' || rest === 'hayir') val = false;
    else if (rest !== '' && !isNaN(Number(rest))) val = Number(rest);
    else val = rest;
    return { var: item.varId, op: op, value: val };
  }
  function kosulTutuyor(item, vars) {
    var k = kosulParse(item);
    if (!k) return false;
    if (!window.ROWL || typeof ROWL.kosul !== 'function') return false;
    try { return ROWL.kosul(vars || oyunVars(), k); } catch (e) { return false; }
  }
  function kosulIzi(item) {
    var k = kosulParse(item);
    if (!k) return '';
    var vadi = '';
    try { var v = (S.vars || []).find(function (x) { return x.id === k.var; }); if (v) vadi = v.name; } catch (e) { }
    var val = k.value === true ? 'Evet' : k.value === false ? 'Hayır' : String(k.value);
    return (vadi || k.var) + ' ' + k.op + ' ' + val;
  }

  /* ---------- bildirim kuyruğu ---------- */
  function bildirimGoster(b) {
    if (!b) return;
    if (B3.bildirim) { B3.bildirimKuyruk.push(b); return; }
    B3.bildirim = b;
    clearTimeout(B3.bildirimT);
    B3.bildirimT = setTimeout(function () {
      B3.bildirim = null;
      if (B3.bildirimKuyruk.length) bildirimGoster(B3.bildirimKuyruk.shift());
      else { try { if (typeof OY !== 'undefined' && OY) OY.draw(false); } catch (e) { } }
      if (B3.bildirim) { try { if (typeof OY !== 'undefined' && OY) OY.draw(false); } catch (e) { } }
    }, 4200);
    try { if (typeof OY !== 'undefined' && OY) OY.draw(false); } catch (e) { }
  }

  /* ---------- ekran teması / metinleri ---------- */
  var EKRAN_VARSAYILAN = {
    secimler: { texts: { title: 'Seçimler', btnBack: 'Geri', locked: 'Kilitli' },
      choiceStyle: { layout: 'liste', align: 'ortala', hoverBg: '', hoverText: '', hoverBorder: '', pressedScale: 0.98, lockedOp: 50, lockedBorder: 'kesikli' } },
    muzikodasi: { texts: { title: 'Müzik odası', btnBack: 'Geri', locked: 'Kilitli', hintText: 'Oyunda duyunca açılır', btnPlay: 'Çal' } },
    basarimlar: { texts: { title: 'Başarımlar', btnBack: 'Geri', locked: 'Kilitli', hidden: 'Gizli başarım' } },
    sonlar: { texts: { title: 'Açılan sonlar', btnBack: 'Geri', locked: 'Kilitli', btnRepeat: 'Son sahneyi tekrar izle' } },
    bolumler: { texts: { title: 'Bölümler', btnBack: 'Geri', locked: 'Kilitli', btnStart: 'Bu bölümden başla' } },
  };
  function ekranDuzenle(Sx) {
    if (!Sx.playerUi || typeof Sx.playerUi !== 'object') return;
    if (!Sx.playerUi.screens || typeof Sx.playerUi.screens !== 'object') Sx.playerUi.screens = {};
    Object.keys(EKRAN_VARSAYILAN).forEach(function (id) {
      var def = EKRAN_VARSAYILAN[id];
      var scr = Sx.playerUi.screens[id];
      if (!scr || typeof scr !== 'object') {
        scr = Sx.playerUi.screens[id] = {
          useCustom: false, theme: {},
          layout: { x: 50, y: 50, w: 78, align: 'left', pad: 16, gap: 10 },
          texts: {}, customEls: [],
        };
      }
      if (!scr.layout) scr.layout = { x: 50, y: 50, w: 78, align: 'left', pad: 16, gap: 10 };
      if (!scr.texts) scr.texts = {};
      Object.keys(def.texts).forEach(function (k) { if (scr.texts[k] === undefined) scr.texts[k] = def.texts[k]; });
      if (!Array.isArray(scr.customEls)) scr.customEls = [];
      if (def.choiceStyle) {
        if (!scr.choiceStyle || typeof scr.choiceStyle !== 'object') scr.choiceStyle = {};
        Object.keys(def.choiceStyle).forEach(function (k) { if (scr.choiceStyle[k] === undefined) scr.choiceStyle[k] = def.choiceStyle[k]; });
      }
    });
  }
  function scrOf(id) {
    try {
      if (typeof S !== 'undefined') ekranDuzenle(S);
      if (!S.playerUi || !S.playerUi.screens) return null;
      return S.playerUi.screens[id] || null;
    } catch (e) { return null; }
  }
  function ekranTheme(id) {
    var pui = null;
    try { pui = S.playerUi; } catch (e) { }
    if (!pui || !pui.projectTheme) return { bg: '#080C16', surface: '#101726', text: '#E9E3CF', accent: '#F3D98A', font: 'Literata', fontSize: 16, radius: 10 };
    var base = pui.projectTheme;
    var scr = pui.screens && pui.screens[id];
    if (scr && scr.useCustom) {
      return Object.assign({}, base, scr.theme || {}, { slice: Object.assign({}, base.slice || {}, (scr.theme && scr.theme.slice) || {}) });
    }
    return base;
  }
  function ffOf(th) {
    /* Z2/OY-57: birincil → yedek → sistem zinciri (oyun çekirdeğiyle aynı kural) */
    try { if (typeof OY !== 'undefined' && OY && typeof OY._fontZinciri === 'function') { const z = OY._fontZinciri(th); if (z) return z; } } catch (e) { }
    var bir = th.font === 'Inter' ? "'Inter',system-ui,sans-serif" : th.font === 'Serif' ? "Georgia,'Times New Roman',serif" : "'Literata',Georgia,serif";
    var yed = th.fontYedek === 'Inter' ? "'Inter',system-ui,sans-serif" : th.fontYedek === 'Serif' ? "Georgia,'Times New Roman',serif" : th.fontYedek === 'Sistem' ? "system-ui,-apple-system,'Segoe UI',sans-serif" : th.fontYedek === 'Literata' ? "'Literata',Georgia,serif" : '';
    var son = /serif/i.test(bir) ? 'Georgia,serif' : 'system-ui,sans-serif';
    var parcalar = [bir, yed, son].filter(function (s, i, a) { return s && a.indexOf(s) === i; });
    return parcalar.join(',');
  }
  function txOf(id, k, fallback) {
    var scr = scrOf(id);
    return (scr && scr.texts && scr.texts[k]) || fallback || '';
  }
  function baslikHtml(id, baslik, alt) {
    return '<div class="b3-hd"><div style="min-width:0">'
      + '<div class="b3-t">' + esc(baslik) + '</div>'
      + (alt ? '<div class="b3-alt">' + esc(alt) + '</div>' : '')
      + '</div><button class="oy-back-btn" data-a="oyCloseSub">' + (typeof ic === 'function' ? ic('back', 12) : '') + esc(txOf(id, 'btnBack', 'Geri')) + '</button></div>';
  }
  function sarmalHtml(id, baslik, alt, govde) {
    var th = ekranTheme(id);
    var style = 'background:' + th.surface + 'F2;color:' + th.text + ';font-family:' + ffOf(th)
      + ';border:1px solid ' + th.accent + '44;border-radius:' + (th.radius || 10) + 'px';
    return '<div class="oy-ovl b3-ovl" role="dialog" aria-label="' + esc(baslik) + '">'
      + '<div class="b3-card" style="' + style + '">'
      + '<div style="color:' + th.accent + '">' + govde + '</div>'
      + '</div></div>';
  }

  /* ---------- galeri verisi ---------- */
  function galeriEsleri(g) {
    var list = (g.variants && g.variants.length) ? g.variants : [{ id: g.id + '-v1', ad: g.name, art: g.art || 'cliff' }];
    return list;
  }
  function galeriAcikMi(g) {
    if (!g) return false;
    if (ac('galeri', g.id)) return true;
    if (g.unlocked) return true;
    if (kosulTutuyor(g)) return true;
    var sahneler = g.unlock_on_scenes || [];
    for (var i = 0; i < sahneler.length; i++) if (ac('sahne', sahneler[i])) return true;
    return false;
  }
  function galeriIpucu(g) {
    if (g.locked_hint) return g.locked_hint;
    var parcalar = [];
    var iz = kosulIzi(g);
    if (iz) parcalar.push(iz);
    var sahneler = (g.unlock_on_scenes || []).map(function (sid) {
      try { return (S.scenes[sid] && S.scenes[sid].title) || sid; } catch (e) { return sid; }
    });
    if (sahneler.length) parcalar.push(sahneler.join(', ') + ' sahnesini görünce açılır');
    return parcalar.join(' · ') || 'Oyunda ilerleyince açılır';
  }
  function galeriGovdeHtml() {
    var items = [];
    try { items = S.gallery || []; } catch (e) { }
    var acikSayi = items.filter(galeriAcikMi).length;
    var viewerHtml = '';
    if (B3.galView) {
      var g = items.find(function (x) { return x.id === B3.galView; });
      if (g && galeriAcikMi(g)) {
        var vs = galeriEsleri(g);
        var vi = Math.min(Math.max(0, B3.galVar[g.id] || 0), vs.length - 1);
        var v = vs[vi];
        viewerHtml = '<div class="b3-galview" data-tur="galeri-buyuk" role="dialog" aria-label="' + esc(g.name) + '">'
          + '<div class="b3-galview-resim">' + artHtml(v.art || g.art) + '</div>'
          + '<div class="b3-galview-bar">'
          + '<button class="b3-galnav" data-a="b3GalOnce" data-tur="galeri-onceki" aria-label="Önceki görsel" ' + (vs.length < 2 ? 'disabled' : '') + '>' + (typeof ic === 'function' ? ic('back', 16) : '‹') + '</button>'
          + '<div class="b3-galview-ad"><b>' + esc(g.name) + '</b><span>' + esc(v.ad || g.name) + (vs.length > 1 ? ' · ' + (vi + 1) + ' / ' + vs.length : '') + '</span></div>'
          + '<button class="b3-galnav" data-a="b3GalSonra" data-tur="galeri-sonraki" aria-label="Sonraki görsel" ' + (vs.length < 2 ? 'disabled' : '') + '>' + (typeof ic === 'function' ? ic('chev', 16) : '›') + '</button>'
          + '<button class="b3-galnav" data-a="b3GalKapat" aria-label="İncelmeyi kapat">' + (typeof ic === 'function' ? ic('close', 15) : '×') + '</button>'
          + '</div><div class="b3-galview-ipucu">Ok tuşları ya da kaydırma ile gez</div></div>';
      } else { B3.galView = null; }
    }
    var grid = items.map(function (g) {
      var acik = galeriAcikMi(g);
      var vs = galeriEsleri(g);
      var v0 = vs[0] || {};
      if (!acik && g.if_locked === 'hidden') {
        return '<div class="b3-gal-card b3-gal-gizli"><div class="b3-gal-th">' + (typeof ic === 'function' ? ic('lock', 16) : '') + '</div><span>???</span></div>';
      }
      if (!acik) {
        return '<div class="b3-gal-card locked"><div class="b3-gal-th">' + (typeof ic === 'function' ? ic('lock', 16) : '') + '</div>'
          + '<span>' + esc(txOf('galeri', 'locked', 'Kilitli')) + '</span>'
          + '<small class="b3-ipucu">' + esc(galeriIpucu(g)) + '</small></div>';
      }
      return '<button class="b3-gal-card" data-a="b3GalAc" data-id="' + esc(g.id) + '" aria-label="' + esc(g.name) + ' aç">'
        + '<div class="b3-gal-th">' + artHtml(v0.art || g.art) + '</div>'
        + '<span>' + esc(g.name) + '</span>'
        + (vs.length > 1 ? '<small class="b3-ipucu">' + vs.length + ' varyant</small>' : '')
        + '</button>';
    }).join('');
    return baslikHtml('galeri', txOf('galeri', 'title', 'Galeri'), acikSayi + ' / ' + items.length + ' görsel açıldı')
      + (items.length ? '<div class="b3-gal-grid">' + grid + '</div>' : '<div class="b3-bos">Henüz galeri görseli yok.</div>')
      + viewerHtml;
  }

  /* ---------- müzik odası ---------- */
  function muzikListesi() {
    try {
      if (Array.isArray(S.muzikOdasi) && S.muzikOdasi.length) return S.muzikOdasi;
    } catch (e) { }
    return [];
  }
  function muzikAcikMi(t) {
    if (!t) return false;
    if (t.baslangictanAc) return true;
    if (ac('muzik', t.id)) return true;
    if (t.when && kosulTutuyor(t)) return true;
    return false;
  }
  function tonDurdur() {
    B3.tonNodes.forEach(function (n) { try { n.stop && n.stop(); } catch (e) { } try { n.disconnect && n.disconnect(); } catch (e) { } });
    B3.tonNodes = [];
    if (B3.tonCtx) { try { B3.tonCtx.close(); } catch (e) { } B3.tonCtx = null; }
  }
  function tonCal(t) {
    /* Benzetim: A8 ses motoru yokken kısa üretilmiş akor tonu */
    tonDurdur();
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = B3.tonCtx = new Ctx();
      var gain = ctx.createGain(); gain.gain.value = 0.06; gain.connect(ctx.destination);
      var tohum = 0;
      var ad = String(t.ad || '');
      for (var i = 0; i < ad.length; i++) tohum += ad.charCodeAt(i);
      var kok = [261.63, 293.66, 329.63, 349.23, 392.0][tohum % 5];
      [1, 1.5, 2].forEach(function (carpan) {
        var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = kok * carpan;
        o.connect(gain); o.start(); B3.tonNodes.push(o);
      });
      B3.tonNodes.push(gain);
    } catch (e) { }
  }
  function muzikCal(t) {
    B3.calan = t.id;
    acOnce('muzik', t.id);
    if (window.ROWL && ROWL.ses && typeof ROWL.ses.cal === 'function') {
      try { ROWL.ses.cal(t.asset || t.id, 'muzik'); } catch (e) { }
    } else { tonCal(t); }
  }
  function muzikDurdur() {
    B3.calan = null;
    if (window.ROWL && ROWL.ses && typeof ROWL.ses.dur === 'function') { try { ROWL.ses.dur('muzik'); } catch (e) { } }
    tonDurdur();
  }
  function muzikGovdeHtml() {
    var liste = muzikListesi();
    var acikSayi = liste.filter(muzikAcikMi).length;
    var rows = liste.map(function (t) {
      var acik = muzikAcikMi(t);
      var caliyor = B3.calan === t.id;
      var ikon = typeof ic === 'function' ? ic(acik ? 'music' : 'lock', 15) : '';
      var bilgi = acik ? tarih(ac('muzik', t.id)) : '';
      return '<div class="b3-srow' + (acik ? '' : ' locked') + '">'
        + '<span class="b3-srow-ikon">' + ikon + '</span>'
        + '<div class="b3-srow-govde"><b>' + esc(acik ? t.ad : txOf('muzikodasi', 'locked', 'Kilitli')) + '</b>'
        + '<span>' + esc(acik ? ([t.sanatci, t.not].filter(Boolean).join(' · ') || t.assetName || '') : (t.when ? kosulIzi(t) : txOf('muzikodasi', 'hintText', 'Oyunda duyunca açılır'))) + '</span>'
        + (bilgi ? '<small class="b3-ipucu">Açıldı: ' + esc(bilgi) + '</small>' : '')
        + '</div>'
        + (acik ? '<button class="b sec b3-srow-btn" data-a="b3MuzCal" data-id="' + esc(t.id) + '" data-tur="muzodasi-cal">' + (caliyor ? 'Durdur' : txOf('muzikodasi', 'btnPlay', 'Çal')) + '</button>' : '')
        + '</div>';
    }).join('');
    var not = (window.ROWL && ROWL.ses && typeof ROWL.ses.cal === 'function')
      ? 'Parça odadan çıkınca durur, menü müziğine dönülür.' 
      : 'Prototipte benzetim: ses motoru (A8) yokken kısa üretilmiş ton çalınır.';
    return baslikHtml('muzikodasi', txOf('muzikodasi', 'title', 'Müzik odası'), acikSayi + ' / ' + liste.length + ' parça açık')
      + (liste.length ? '<div class="b3-list">' + rows + '</div>' : '<div class="b3-bos">Müzik odasına parça eklenmemiş. Sahne müziği duyulunca parça buraya gelir.</div>')
      + '<div class="b3-dipnot">' + esc(not) + '</div>';
  }

  /* ---------- başarımlar ---------- */
  function basarimGovdeHtml() {
    var items = [];
    try { items = S.achievements || []; } catch (e) { }
    var acikSayi = 0;
    var rows = items.map(function (a) {
      var ts = ac('basarim', a.id);
      var acik = !!ts || kosulTutuyor(a);
      if (acik) acikSayi++;
      var gizli = (a.secret || a.hidden) && !acik;
      var ikon = typeof ic === 'function' ? ic(acik ? 'flag' : 'lock', 15) : '';
      return '<div class="b3-srow' + (acik ? '' : ' locked') + '">'
        + '<span class="b3-srow-ikon b3-basarim-ikon">' + ikon + '</span>'
        + '<div class="b3-srow-govde"><b>' + esc(gizli ? txOf('basarimlar', 'hidden', 'Gizli başarım') : (acik || !(a.secret || a.hidden) ? a.name : a.name)) + '</b>'
        + '<span>' + esc(gizli ? 'Açılınca adı gösterilir.' : (a.desc || '')) + '</span>'
        + (acik && ts ? '<small class="b3-ipucu">Açıldı: ' + esc(tarih(ts)) + '</small>' : (!acik ? '<small class="b3-ipucu">' + esc(kosulIzi(a)) + '</small>' : ''))
        + '</div></div>';
    }).join('');
    return baslikHtml('basarimlar', txOf('basarimlar', 'title', 'Başarımlar'), acikSayi + ' / ' + items.length + ' açıldı')
      + (items.length ? '<div class="b3-list">' + rows + '</div>' : '<div class="b3-bos">Henüz başarım tanımlı değil.</div>');
  }

  /* ---------- açılan sonlar ---------- */
  function sonListesi() {
    var out = [];
    try {
      Object.keys(S.scenes || {}).forEach(function (sid) {
        var sc = S.scenes[sid];
        if (sc && sc.son) out.push({ sid: sid, ad: sc.sonAd || sc.title || sid, sahne: sc.title || sid });
      });
    } catch (e) { }
    return out;
  }
  function sonlarGovdeHtml() {
    var liste = sonListesi();
    var acikSayi = liste.filter(function (s) { return ac('son', s.sid); }).length;
    var rows = liste.map(function (s) {
      var ts = ac('son', s.sid);
      return '<div class="b3-srow' + (ts ? '' : ' locked') + '">'
        + '<span class="b3-srow-ikon">' + (typeof ic === 'function' ? ic(ts ? 'check' : 'lock', 15) : '') + '</span>'
        + '<div class="b3-srow-govde"><b>' + esc(ts ? s.ad : txOf('sonlar', 'locked', 'Kilitli')) + '</b>'
        + '<span>' + esc(s.sahne) + (ts && tarih(ts) ? ' · Açıldı: ' + tarih(ts) : '') + '</span></div>'
        + (ts ? '<button class="b sec b3-srow-btn" data-a="b3SonTekrar" data-sid="' + esc(s.sid) + '">' + esc(txOf('sonlar', 'btnRepeat', 'Son sahneyi tekrar izle')) + '</button>' : '')
        + '</div>';
    }).join('');
    return baslikHtml('sonlar', txOf('sonlar', 'title', 'Açılan sonlar'), acikSayi + ' / ' + liste.length + ' son açık')
      + (liste.length ? '<div class="b3-list">' + rows + '</div>' : '<div class="b3-bos">Henüz son işaretli sahne yok. Sahne denetçisinde "Bu bir son"u işaretle.</div>');
  }

  /* ---------- bölümler ---------- */
  function bolumAcikMi(ch, idx) {
    if (!ch || ch.selectable === false) return false;
    if (idx === 0) return true;
    if (ac('bolum', ch.id)) return true;
    if (ch.unlock_when && ch.unlock_when.var && kosulTutuyor({ when: ch.unlock_when })) return true;
    var sahneler = (ch.scenes || []).filter(function (sid) { try { return !!S.scenes[sid]; } catch (e) { return false; } });
    if (sahneler.some(function (sid) { return ac('sahne', sid); })) return true;
    if (idx > 0) {
      var prev = null;
      try { prev = (S.chapters || [])[idx - 1]; } catch (e) { }
      if (prev) {
        var oncekiler = (prev.scenes || []).filter(function (sid) { try { return !!S.scenes[sid]; } catch (e) { return false; } });
        if (oncekiler.length && oncekiler.every(function (sid) { return ac('sahne', sid); })) return true;
      }
    }
    return false;
  }
  function bolumlerGovdeHtml() {
    var chs = [];
    try { chs = S.chapters || []; } catch (e) { }
    var rows = chs.map(function (ch, i) {
      var acik = bolumAcikMi(ch, i);
      var ilkSid = (ch.scenes || []).find(function (sid) { try { return !!S.scenes[sid]; } catch (e) { return false; } }) || ch.scenes[0];
      var ilkAd = '';
      try { ilkAd = (ilkSid && S.scenes[ilkSid] && S.scenes[ilkSid].title) || ''; } catch (e) { }
      var ipucu = ch.selectable === false ? 'Seçim kapalı'
        : (!acik ? (ch.unlock_when && ch.unlock_when.var ? kosulIzi({ when: ch.unlock_when }) : 'Önce önceki bölüme ulaş') : '');
      return '<div class="b3-srow' + (acik ? '' : ' locked') + '">'
        + '<span class="b3-srow-ikon">' + (typeof ic === 'function' ? ic(acik ? 'layers' : 'lock', 15) : '') + '</span>'
        + '<div class="b3-srow-govde"><b>' + esc(acik ? ch.name : txOf('bolumler', 'locked', 'Kilitli')) + '</b>'
        + '<span>' + esc([ch.name, ilkAd].filter(Boolean).join(' · ') + ' · ' + (ch.scenes || []).length + ' sahne') + '</span>'
        + (ipucu ? '<small class="b3-ipucu">' + esc(ipucu) + '</small>' : '')
        + '</div>'
        + (acik ? '<button class="b pri b3-srow-btn" data-a="b3BolumBasla" data-id="' + esc(ch.id) + '">' + esc(txOf('bolumler', 'btnStart', 'Bu bölümden başla')) + '</button>' : '')
        + '</div>';
    }).join('');
    return baslikHtml('bolumler', txOf('bolumler', 'title', 'Bölümler'), 'Açılan bölümden başla')
      + (chs.length ? '<div class="b3-list">' + rows + '</div>' : '<div class="b3-bos">Henüz bölüm yok.</div>')
      + '<div class="b3-dipnot">Bölümden başlamak yalıtılmış bir tekrar açar; kayıt yuvalarına yazmaz.</div>';
  }

  /* ---------- kilit değerlendirme ---------- */
  function degerlendir() {
    acilanYukle();
    try {
      (S.gallery || []).forEach(function (g) {
        if (ac('galeri', g.id)) return;
        var sahneKos = (g.unlock_on_scenes || []).some(function (sid) { return ac('sahne', sid); });
        if (!g.unlocked && (kosulTutuyor(g) || sahneKos)) acOnce('galeri', g.id);
      });
    } catch (e) { }
    try {
      /* Kurcalanmış kayıtla açılan oyunda başarımlar kapalı (EK-12, karar 17) */
      var kurcalandi = false;
      try { kurcalandi = !!(typeof OY !== 'undefined' && OY && OY.st && OY.st.kurcalandi); } catch (e) { }
      if (!kurcalandi) (S.achievements || []).forEach(function (a) {
        if (ac('basarim', a.id)) return;
        if (kosulTutuyor(a)) {
          acOnce('basarim', a.id);
          bildirimGoster({ baslik: txOf('bildirim', 'title', 'Başarım açıldı'), ad: a.name, govde: a.desc || '' });
        }
      });
    } catch (e) { }
    try {
      sonListesi().forEach(function (s) {
        if (ac('son', s.sid)) return;
        if (ac('sahne', s.sid)) {
          acOnce('son', s.sid);
          bildirimGoster({ baslik: 'Son açıldı', ad: s.ad, govde: 'Açılan sonlar ekranına eklendi.' });
        }
      });
    } catch (e) { }
    try {
      muzikListesi().forEach(function (t) {
        if (t.baslangictanAc && !ac('muzik', t.id)) acOnce('muzik', t.id);
        else if (t.when && !ac('muzik', t.id) && kosulTutuyor(t)) acOnce('muzik', t.id);
      });
    } catch (e) { }
  }
  function sahneIsaretle(sid) {
    acOnce('sahne', sid);
    try {
      var sc = S.scenes && S.scenes[sid];
      if (sc && sc.music) {
        muzikListesi().forEach(function (t) {
          if ((t.assetName && t.assetName === sc.music) || t.asset === sc.music || t.id === sc.music) {
            if (t.unlock_on_play !== false) acOnce('muzik', t.id);
          }
        });
      }
    } catch (e) { }
    degerlendir();
  }

  /* ---------- seçim stili (oyunda) ---------- */
  function secimStiliUygula(g, OY_) {
    if (!g || !g.classList) return;
    g.classList.remove('b3-sec', 'b3-sec-grid', 'b3-sec-sol', 'b3-sec-genis');
    var opts = g.querySelector && g.querySelector('.opts');
    if (!opts) return;
    var scr = scrOf('secimler');
    var cs = (scr && scr.choiceStyle) || EKRAN_VARSAYILAN.secimler.choiceStyle;
    if (!((OY_ && OY_.st && OY_.st.choice) || opts)) return;
    opts.style.removeProperty('--b3-hover-bg');
    opts.style.removeProperty('--b3-hover-text');
    opts.style.removeProperty('--b3-hover-line');
    opts.style.removeProperty('--b3-locked-op');
    opts.style.removeProperty('--b3-pressed');
    if (cs.hoverBg) opts.style.setProperty('--b3-hover-bg', cs.hoverBg);
    if (cs.hoverText) opts.style.setProperty('--b3-hover-text', cs.hoverText);
    if (cs.hoverBorder) opts.style.setProperty('--b3-hover-line', cs.hoverBorder);
    var lop = Number(cs.lockedOp);
    if (!isNaN(lop)) opts.style.setProperty('--b3-locked-op', String(Math.max(0, Math.min(100, lop)) / 100));
    var pr = Number(cs.pressedScale);
    if (!isNaN(pr) && pr > 0) opts.style.setProperty('--b3-pressed', String(pr));
    g.classList.add('b3-sec');
    if (cs.layout === 'izgara') g.classList.add('b3-sec-grid');
    if (cs.align === 'sol') g.classList.add('b3-sec-sol');
    if (cs.align === 'genis') g.classList.add('b3-sec-genis');
    if (cs.lockedBorder === 'duz') g.classList.add('b3-sec-lock-duz');
    if (cs.lockedBorder === 'yok') g.classList.add('b3-sec-lock-yok');
  }

  /* ---------- eylemler ---------- */
  function galViewDegistir(yon) {
    var items = [];
    try { items = S.gallery || []; } catch (e) { }
    var g = items.find(function (x) { return x.id === B3.galView; });
    if (!g) return;
    var vs = galeriEsleri(g);
    if (vs.length < 2) return;
    var vi = B3.galVar[g.id] || 0;
    vi = ((vi + yon) % vs.length + vs.length) % vs.length;
    B3.galVar[g.id] = vi;
    try { if (typeof OY !== 'undefined' && OY) OY.draw(false); } catch (e) { }
  }
  function ekranYenile() { try { if (typeof OY !== 'undefined' && OY) OY.draw(false); } catch (e) { } }

  if (typeof A !== 'undefined') {
    A.b3GalAc = function (el, e) { if (e) e.stopPropagation(); B3.galView = el.dataset.id; if (!B3.galVar[el.dataset.id]) B3.galVar[el.dataset.id] = 0; ekranYenile(); };
    A.b3GalKapat = function () { B3.galView = null; ekranYenile(); };
    A.b3GalOnce = function (el, e) { if (e) e.stopPropagation(); galViewDegistir(-1); };
    A.b3GalSonra = function (el, e) { if (e) e.stopPropagation(); galViewDegistir(1); };
    A.b3MuzCal = function (el, e) {
      if (e) e.stopPropagation();
      var t = muzikListesi().find(function (x) { return x.id === el.dataset.id; });
      if (!t) return;
      if (B3.calan === t.id) muzikDurdur();
      else muzikCal(t);
      ekranYenile();
    };
    A.b3SonTekrar = function (el, e) {
      if (e) e.stopPropagation();
      var sid = el.dataset.sid;
      try { if (typeof OY !== 'undefined' && OY && S.scenes[sid]) OY.reset(sid); } catch (err) { }
    };
    A.b3BolumBasla = function (el, e) {
      if (e) e.stopPropagation();
      var chs = [];
      try { chs = S.chapters || []; } catch (err) { }
      var ch = chs.find(function (x) { return x.id === el.dataset.id; });
      if (!ch) return;
      var idx = chs.indexOf(ch);
      if (!bolumAcikMi(ch, idx)) { if (typeof toast === 'function') toast('Bu bölüm henüz açık değil'); return; }
      var ilkSid = (ch.scenes || []).find(function (sid) { try { return !!S.scenes[sid]; } catch (err) { return false; } });
      if (!ilkSid) { if (typeof toast === 'function') toast('Bölümde açılacak sahne yok'); return; }
      try {
        if (typeof OY !== 'undefined' && OY) {
          OY.reset(ilkSid);
          var dv = ch.default_vars || {};
          if (OY.st && OY.st.vars) Object.keys(dv).forEach(function (k) { OY.st.vars[k] = dv[k]; });
          OY.draw(false);
        }
      } catch (err) { }
    };
    A.b3VarEkle = function (el) {
      var g = null;
      try { g = (S.gallery || []).find(function (x) { return x.id === el.dataset.id; }); } catch (e) { }
      if (!g) return;
      var yeni = { id: (typeof nid === 'function' ? nid('v') : 'v' + Date.now()), ad: 'Yeni varyant', art: g.art || 'cliff' };
      if (typeof mut === 'function') mut('Galeri varyantı ekle', function () {
        if (!Array.isArray(g.variants)) g.variants = galeriEsleri(g);
        g.variants.push(yeni);
      });
    };
    A.b3SahneEkle = function (el) {
      var g = null, sid = null;
      try {
        g = (S.gallery || []).find(function (x) { return x.id === el.dataset.id; });
        var sel = document.getElementById('b3sc-' + el.dataset.id);
        sid = sel && sel.value;
      } catch (e) { }
      if (!g || !sid) return;
      if (typeof mut === 'function') mut('Galeri sahne kilidi', function () {
        if (!Array.isArray(g.unlock_on_scenes)) g.unlock_on_scenes = [];
        if (g.unlock_on_scenes.indexOf(sid) < 0) g.unlock_on_scenes.push(sid);
      });
    };
    A.b3SahneCikar = function (el) {
      var g = null;
      try { g = (S.gallery || []).find(function (x) { return x.id === el.dataset.id; }); } catch (e) { }
      if (!g) return;
      if (typeof mut === 'function') mut('Galeri sahne kilidi kaldır', function () {
        g.unlock_on_scenes = (g.unlock_on_scenes || []).filter(function (x) { return x !== el.dataset.sid; });
      });
    };
    A.b3KilitSifirla = function () {
      acilanYukle();
      try { localStorage.removeItem('rowl-acilan:' + B3.acilanAd); } catch (e) { }
      B3.acilan = acilanVarsayilan();
      B3.galView = null; muzikDurdur();
      ekranYenile();
      if (typeof toast === 'function') toast('Kilitler sıfırlandı');
      if (typeof DOCK !== 'undefined' && DOCK.refresh) DOCK.refresh(['ekicerik']);
    };
  }

  /* denetçi/panel için küresel bağlar (onchange="B3.…") */
  B3.sahneSon = function (v, sid) {
    var sc = null;
    try { sc = S.scenes[sid]; } catch (e) { }
    if (!sc || typeof mut !== 'function') return;
    mut('Son işareti', function () { sc.son = !!v; });
  };
  B3.sahneSonAd = function (v, sid) {
    var sc = null;
    try { sc = S.scenes[sid]; } catch (e) { }
    if (!sc || typeof mut !== 'function') return;
    mut('Son adı', function () { sc.sonAd = v; });
  };
  B3.sahneBolum = function (hedefId, sid) {
    if (typeof mut !== 'function') return;
    mut('Sahne bölümü', function () {
      (S.chapters || []).forEach(function (ch) {
        if (Array.isArray(ch.scenes)) ch.scenes = ch.scenes.filter(function (x) { return x !== sid; });
      });
      var hedef = (S.chapters || []).find(function (x) { return x.id === hedefId; });
      if (hedef) {
        if (!Array.isArray(hedef.scenes)) hedef.scenes = [];
        hedef.scenes.push(sid);
        if (U && U.open) U.open[hedef.id] = true;
      }
    });
    try { var h = (S.chapters || []).find(function (x) { return x.id === hedefId; }); if (h && typeof toast === 'function') toast('Sahne “' + S.scenes[sid].title + '” → ' + h.name); } catch (e) { }
  };
  B3.secimStil = function (k, v) {
    if (typeof mut !== 'function') return;
    mut('Seçim stili', function () {
      var scr = scrOf('secimler');
      if (!scr) return;
      if (!scr.choiceStyle) scr.choiceStyle = {};
      scr.choiceStyle[k] = v;
    });
  };
  B3.galHint = function (id, v) {
    var g = null;
    try { g = (S.gallery || []).find(function (x) { return x.id === id; }); } catch (e) { }
    if (!g || typeof mut !== 'function') return;
    mut('Galeri kilit ipucu', function () { g.locked_hint = v; });
  };
  B3.galAd = function (id, v) {
    var g = null;
    try { g = (S.gallery || []).find(function (x) { return x.id === id; }); } catch (e) { }
    if (!g || typeof mut !== 'function') return;
    mut('Galeri adı', function () { g.name = v; });
  };
  B3.muzAcik = function (id, alan, v) {
    var t = null;
    try { t = muzikListesi().find(function (x) { return x.id === id; }); } catch (e) { }
    if (!t || typeof mut !== 'function') return;
    mut('Müzik odası ayarı', function () { t[alan] = !!v; });
  };
  B3.bolumSecilebilir = function (id, v) {
    var ch = null;
    try { ch = (S.chapters || []).find(function (x) { return x.id === id; }); } catch (e) { }
    if (!ch || typeof mut !== 'function') return;
    mut('Bölüm seçimi', function () { ch.selectable = !!v; });
  };

  /* tam ekran gezinme: klavye + kaydırma (çekirdek yalnız oyun ekranında tuş alır) */
  document.addEventListener('keydown', function (e) {
    if (!B3.galView) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); galViewDegistir(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); galViewDegistir(-1); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); B3.galView = null; ekranYenile(); }
  }, true);
  var kayX = null, kayY = null;
  document.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-tur="galeri-buyuk"]')) { kayX = e.clientX; kayY = e.clientY; }
  }, true);
  document.addEventListener('pointerup', function (e) {
    if (kayX === null || !B3.galView) { kayX = kayY = null; return; }
    var dx = e.clientX - kayX, dy = e.clientY - kayY;
    kayX = kayY = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) galViewDegistir(dx < 0 ? 1 : -1);
  }, true);

  /* ---------- ekranlar ---------- */
  R.ekranlar['galeri'] = {
    ad: 'Galeri', ikon: 'image', baslikta: false, duraklatta: true,
    html: function (OY_) {
      degerlendir();
      var th = ekranTheme('galeri');
      var style = 'background:' + th.surface + 'F2;color:' + th.text + ';font-family:' + ffOf(th) + ';border:1px solid ' + th.accent + '44;border-radius:' + (th.radius || 10) + 'px';
      return '<div class="oy-ovl b3-ovl" role="dialog" aria-label="Galeri"><div class="b3-card" style="' + style + '"><div style="color:' + th.accent + '">' + galeriGovdeHtml() + '</div></div></div>';
    },
  };
  R.ekranlar['muzikodasi'] = {
    ad: 'Müzik odası', ikon: 'music', baslikta: true, duraklatta: true,
    html: function () { degerlendir(); return sarmalHtml('muzikodasi', txOf('muzikodasi', 'title', 'Müzik odası'), '', muzikGovdeHtml()); },
  };
  R.ekranlar['basarimlar'] = {
    ad: 'Başarımlar', ikon: 'flag', baslikta: true, duraklatta: true,
    html: function () { degerlendir(); return sarmalHtml('basarimlar', txOf('basarimlar', 'title', 'Başarımlar'), '', basarimGovdeHtml()); },
  };
  R.ekranlar['sonlar'] = {
    ad: 'Açılan sonlar', ikon: 'check', baslikta: true, duraklatta: true,
    html: function () { return sarmalHtml('sonlar', txOf('sonlar', 'title', 'Açılan sonlar'), '', sonlarGovdeHtml()); },
  };
  R.ekranlar['bolumler'] = {
    ad: 'Bölümler', ikon: 'layers', baslikta: true, duraklatta: false,
    html: function () { degerlendir(); return sarmalHtml('bolumler', txOf('bolumler', 'title', 'Bölümler'), '', bolumlerGovdeHtml()); },
  };

  /* ---------- kancalar ---------- */
  R.kanca('normalize', function (Sx) {
    if (!Sx) return;
    /* galeri varyantları ve sahne kilidi */
    if (!Array.isArray(Sx.gallery)) Sx.gallery = [];
    Sx.gallery.forEach(function (g) {
      if (!Array.isArray(g.variants) || !g.variants.length) g.variants = [{ id: g.id + '-v1', ad: g.name, art: g.art || 'cliff' }];
      if (!Array.isArray(g.unlock_on_scenes)) g.unlock_on_scenes = [];
      if (!g.if_locked) g.if_locked = 'locked';
      if (g.locked_hint === undefined) g.locked_hint = '';
    });
    if (!Array.isArray(Sx.achievements)) Sx.achievements = [];
    Sx.achievements.forEach(function (a) {
      a.secret = !!(a.secret || a.hidden);
      a.hidden = a.secret;
    });
    /* müzik odası: sahne müzik parçalarından kurulur */
    if (!Array.isArray(Sx.muzikOdasi)) {
      Sx.muzikOdasi = [];
      var ilk = true;
      (Sx.assets || []).filter(function (a) { return a.kind === 'music' && !a.yerlesik; }).forEach(function (a) {
        Sx.muzikOdasi.push({
          id: 'mz-' + a.id, ad: String(a.name || a.id).replace(/\.[^.]+$/, ''), asset: a.id, assetName: a.name || '',
          sanatci: '', not: a.meta || '', unlock_on_play: true, baslangictanAc: ilk, when: null,
        });
        ilk = false;
      });
    } else {
      (Sx.assets || []).filter(function (a) { return a.kind === 'music' && !a.yerlesik; }).forEach(function (a, i) {
        var varMi = Sx.muzikOdasi.some(function (t) { return t.asset === a.id || t.assetName === a.name; });
        if (!varMi) Sx.muzikOdasi.push({
          id: 'mz-' + a.id, ad: String(a.name || a.id).replace(/\.[^.]+$/, ''), asset: a.id, assetName: a.name || '',
          sanatci: '', not: a.meta || '', unlock_on_play: true, baslangictanAc: i === 0, when: null,
        });
      });
    }
    /* sahne son işaretleri */
    Object.keys(Sx.scenes || {}).forEach(function (sid) {
      var sc = Sx.scenes[sid];
      if (sc.son === undefined) sc.son = false;
      if (sc.sonAd === undefined) sc.sonAd = '';
    });
    /* bölümler */
    if (!Array.isArray(Sx.chapters)) Sx.chapters = [];
    Sx.chapters.forEach(function (ch) {
      if (ch.selectable === undefined) ch.selectable = true;
      if (ch.unlock_when === undefined) ch.unlock_when = null;
      if (!ch.default_vars || typeof ch.default_vars !== 'object') ch.default_vars = {};
    });
    /* oyuncu arayüzü ekranları */
    if (Sx.playerUi) ekranDuzenle(Sx);
    /* Z2/OY-57: tema yazı tipi yedeği + lisansı eksikse tamamla */
    try {
      var thN = Sx.playerUi && Sx.playerUi.projectTheme;
      if (thN && typeof thN === 'object') {
        if (!thN.fontYedek) thN.fontYedek = thN.font === 'Inter' ? 'Sistem' : thN.font === 'Serif' ? 'Literata' : 'Inter';
        if (!['ofl', 'ticari', 'bilinmiyor'].includes(String(thN.fontLisans || '').toLocaleLowerCase('tr'))) thN.fontLisans = ['Literata', 'Inter', 'Serif', 'Sistem'].includes(thN.font) ? 'ofl' : 'bilinmiyor';
      }
      (Sx.assets || []).forEach(function (a) { if (a.kind === 'font' && !['ofl', 'ticari', 'bilinmiyor'].includes(String(a.lisans || '').toLocaleLowerCase('tr'))) a.lisans = ['Inter', 'Literata'].includes(a.name) ? 'ofl' : 'bilinmiyor'; });
    } catch (e) { }
    acilanYukle();
  });

  /* Z2/OY-57: lisansı bilinmeyen yazı tipi Sorunlar'da uyarı verir */
  R.kanca('linter', function (Sx) {
    var out = [];
    try {
      var th = Sx && Sx.playerUi && Sx.playerUi.projectTheme;
      if (th && th.fontLisans === 'bilinmiyor') out.push({ seviye: 'uyari', metin: 'Yazı tipi lisansı bilinmiyor (' + (th.font || 'tema yazı tipi') + '). Oyuncu arayüzü temasında lisansı seç kaynağını belirt.' });
      (Sx && Sx.assets || []).forEach(function (a) {
        if (a.kind === 'font' && a.lisans === 'bilinmiyor') out.push({ seviye: 'uyari', metin: 'Yazı tipi lisansı bilinmiyor: ' + a.name + '. Varlık denetçisinde lisansı belirle.' });
      });
    } catch (e) { }
    return out;
  });

  R.kanca('ornek', function (Sx) {
    if (!Sx) return;
    ekranDuzenle(Sx);
    try {
      if (Sx.scenes && Sx.scenes.s4) { Sx.scenes.s4.son = true; Sx.scenes.s4.sonAd = 'Vadiye Dönüş'; }
      if (Sx.scenes && Sx.scenes.s6) { Sx.scenes.s6.son = true; Sx.scenes.s6.sonAd = 'Balıkçının Kapısı'; }
    } catch (e) { }
    try {
      (Sx.gallery || []).forEach(function (g) {
        if (g.id === 'cg1') {
          if (!Array.isArray(g.variants)) g.variants = [{ id: 'cg1-v1', ad: g.name, art: g.art || 'cliff' }];
          if (!g.variants.some(function (v) { return v.id === 'cg1-v2'; })) g.variants.push({ id: 'cg1-v2', ad: 'Şafak hâli', art: 'town' });
        }
        if (g.id === 'cg2' && !(g.unlock_on_scenes || []).length) g.unlock_on_scenes = ['s3'];
        if (g.id === 'cg3' && !(g.unlock_on_scenes || []).length) g.unlock_on_scenes = ['s4'];
        if (g.id === 'cg4' && !(g.unlock_on_scenes || []).length) g.unlock_on_scenes = ['s7'];
      });
    } catch (e) { }
    try {
      (Sx.chapters || []).forEach(function (ch) {
        if (ch.id === 'c2') { ch.selectable = true; ch.unlock_when = null; ch.default_vars = {}; }
      });
    } catch (e) { }
  });

  R.kanca('sahneGiris', function (sid, OY_) { if (sid) sahneIsaretle(sid); });
  R.kanca('satir', function (b, OY_) { degerlendir(); });
  R.kanca('secim', function (b, o, OY_) { degerlendir(); });

  R.kanca('katman', function (OY_) {
    if (B3.bildirim && B3.bildirim.ustSuresi !== 0) {
      var b = B3.bildirim;
      var scr = scrOf('bildirim');
      var th = ekranTheme('bildirim');
      return {
        ust: '<div class="b3-bildirim" role="status" style="background:' + th.surface + 'F2;color:' + th.text + ';border:1px solid ' + th.accent + '55;font-family:' + ffOf(th) + '">'
          + '<span class="b3-bildirim-ikon" style="color:' + th.accent + '">' + (typeof ic === 'function' ? ic('flag', 16) : '') + '</span>'
          + '<div class="b3-bildirim-govde"><b>' + esc(b.baslik || ((scr && scr.texts && scr.texts.title) || 'Başarım açıldı')) + '</b>'
          + '<span>' + esc(b.ad) + (b.govde ? ' — ' + esc(b.govde) : '') + '</span></div></div>',
      };
    }
    return null;
  });

  R.kanca('cizim', function (g, OY_) {
    if (B3.calan && OY_ && OY_.screen !== 'muzikodasi') muzikDurdur();
    degerlendir();
    secimStiliUygula(g, OY_);
    try {
      if (OY_ && OY_.screen === 'gallery' && g && g.querySelector) {
        var kart = g.querySelector('.oy-ovl-card');
        if (kart) {
          var th = ekranTheme('galeri');
          kart.setAttribute('style', 'background:' + th.surface + 'F2;color:' + th.text + ';font-family:' + ffOf(th) + ';border:1px solid ' + th.accent + '44;border-radius:' + (th.radius || 10) + 'px');
          kart.innerHTML = '<div style="color:' + th.accent + '">' + galeriGovdeHtml() + '</div>';
        }
      }
    } catch (e) { }
  });

  R.kanca('sahneDenetci', function (sid) {
    var sc = null, bolumId = '';
    try {
      sc = S.scenes[sid];
      (S.chapters || []).forEach(function (ch) { if ((ch.scenes || []).indexOf(sid) >= 0) bolumId = ch.id; });
    } catch (e) { }
    if (!sc) return '';
    var bolumSec = (function () {
      try { return (S.chapters || []).map(function (ch) { return '<option value="' + esc(ch.id) + '"' + (ch.id === bolumId ? ' selected' : '') + '>' + esc(ch.name) + '</option>'; }).join(''); }
      catch (e) { return ''; }
    })();
    return '<div class="b3-ek-blok" style="display:flex;flex-direction:column;flex:none;gap:8px;min-height:fit-content;overflow:visible">'
      + '<h3>Ek içerik</h3>'
      + '<label style="display:flex;align-items:center;gap:8px;min-height:44px"><input type="checkbox" data-tur="bu-bir-son" ' + (sc.son ? 'checked' : '') + ' onchange="B3.sahneSon(this.checked,\'' + esc(sid) + '\')"><span>Bu bir son</span></label>'
      + '<label><span class="lab">Sonun adı</span><input class="field" data-tur="sonun-adi" value="' + esc(sc.sonAd || '') + '" placeholder="Örn. Vadiye Dönüş" onchange="B3.sahneSonAd(this.value,\'' + esc(sid) + '\')"></label>'
      + '<label><span class="lab">Bölüm</span><select class="field" data-tur="sahne-bolumu" onchange="B3.sahneBolum(this.value,\'' + esc(sid) + '\')">'
      + (bolumId ? '' : '<option value="">Bölümsüz</option>') + bolumSec + '</select></label>'
      + '<p class="cap" style="margin:0">Bu sahneye ulaşılınca son, açılan sonlara eklenir. Bölüm, bölüm seçme ekranında görünür.</p>'
      + '</div>';
  });

  /* ---------- Ek içerik paneli (düzenleyici) ---------- */
  function panelHtml() {
    var gal = [], sahneAdlar = {};
    try {
      gal = S.gallery || [];
      Object.keys(S.scenes || {}).forEach(function (sid) { sahneAdlar[sid] = S.scenes[sid].title || sid; });
    } catch (e) { }
    var galHtml = gal.map(function (g) {
      var vs = galeriEsleri(g);
      var sahneSec = Object.keys(sahneAdlar).map(function (sid) { return '<option value="' + esc(sid) + '">' + esc(sahneAdlar[sid]) + '</option>'; }).join('');
      var chipler = (g.unlock_on_scenes || []).map(function (sid) {
        return '<span class="b3-cip">' + esc(sahneAdlar[sid] || sid) + '<button class="b3-cip-x" data-a="b3SahneCikar" data-id="' + esc(g.id) + '" data-sid="' + esc(sid) + '" aria-label="Sahne kilidini kaldır">×</button></span>';
      }).join('');
      return '<div class="b3-panel-satir"><div class="b3-panel-bas"><input class="field b3-panel-ad" value="' + esc(g.name) + '" onchange="B3.galAd(\'' + esc(g.id) + '\',this.value)" aria-label="Galeri görseli adı"><span class="cap num">' + vs.length + ' varyant</span></div>'
        + '<div class="b3-panel-alt"><span class="cap">Koşul: ' + esc(kosulIzi(g) || 'yok') + '</span>'
        + '<button class="b sec" style="height:24px" data-a="b3VarEkle" data-id="' + esc(g.id) + '">Varyant ekle</button></div>'
        + '<div class="b3-panel-alt" style="flex-wrap:wrap;gap:6px"><span class="cap">Sahne görünce aç:</span>' + chipler
        + '<select class="field" id="b3sc-' + esc(g.id) + '" style="height:24px;width:130px" aria-label="Sahne seç">' + sahneSec + '</select>'
        + '<button class="b sec" style="height:24px" data-a="b3SahneEkle" data-id="' + esc(g.id) + '">Ekle</button></div>'
        + '<label class="b3-panel-alt"><span class="cap">Kilit ipucu</span><input class="field" value="' + esc(g.locked_hint || '') + '" placeholder="Örn. Limana inince açılır" onchange="B3.galHint(\'' + esc(g.id) + '\',this.value)"></label>'
        + '</div>';
    }).join('');
    var muzHtml = muzikListesi().map(function (t) {
      return '<div class="b3-panel-satir"><div class="b3-panel-bas"><b style="font-weight:500">' + esc(t.ad) + '</b><span class="cap num">' + esc(t.assetName || '') + '</span></div>'
        + '<label class="b3-panel-alt"><input type="checkbox" ' + (t.baslangictanAc ? 'checked' : '') + ' onchange="B3.muzAcik(\'' + esc(t.id) + '\',\'baslangictanAc\',this.checked)"><span class="cap">Baştan açık</span></label>'
        + '<label class="b3-panel-alt"><input type="checkbox" ' + (t.unlock_on_play === false ? '' : 'checked') + ' onchange="B3.muzAcik(\'' + esc(t.id) + '\',\'unlock_on_play\',this.checked)"><span class="cap">Oyunda duyunca aç</span></label></div>';
    }).join('');
    var sonlar = sonListesi();
    var sonHtml = sonlar.length ? sonlar.map(function (s) {
      return '<div class="b3-panel-alt"><span>' + esc(s.ad) + '</span><span class="cap">' + esc(s.sahne) + (ac('son', s.sid) ? ' · açıldı' : ' · kilitli') + '</span></div>';
    }).join('') : '<div class="cap">İşaretli son yok. Sahne denetçisinde "Bu bir son"u işaretle.</div>';
    var bolumHtml = '';
    try {
      bolumHtml = (S.chapters || []).map(function (ch, i) {
        return '<label class="b3-panel-alt"><input type="checkbox" ' + (ch.selectable === false ? '' : 'checked') + ' onchange="B3.bolumSecilebilir(\'' + esc(ch.id) + '\',this.checked)"><span>' + esc(ch.name) + '</span><span class="cap num">' + (ch.scenes || []).length + ' sahne</span><span class="cap">' + (bolumAcikMi(ch, i) ? 'açık' : 'kilitli') + '</span></label>';
      }).join('');
    } catch (e) { }
    return '<div class="p2-wrap"><div class="p2-scroll">'
      + '<div class="b3-panel-bolum"><h3>Galeri</h3>' + (gal.length ? galHtml : '<div class="cap">Galeri görseli yok.</div>') + '</div>'
      + '<div class="b3-panel-bolum"><h3>Müzik odası</h3>' + (muzHtml || '<div class="cap">Müzik parçası yok.</div>') + '</div>'
      + '<div class="b3-panel-bolum"><h3>Açılan sonlar (' + sonlar.filter(function (s) { return ac('son', s.sid); }).length + ' / ' + sonlar.length + ')</h3>' + sonHtml + '</div>'
      + '<div class="b3-panel-bolum"><h3>Bölümler</h3>' + bolumHtml + '</div>'
      + '<div class="b3-panel-bolum"><h3>Kilitler</h3><p class="cap" style="margin:0 0 8px">Açılan galeri, parça, başarım ve sonlar bu tarayıcıda kalıcı saklanır: rowl-acilan:' + esc(projeAdi()) + '</p>'
      + '<button class="b sec" data-a="b3KilitSifirla">Kilitleri sıfırla</button></div>'
      + '</div></div>';
  }
  if (typeof R.panel === 'function') {
    R.panel({
      id: 'ekicerik', ad: 'Ek içerik', ikon: 'flag', kipler: ['yaz', 'akis', 'sahne'],
      ciz: function () { return panelHtml(); },
    });
  }
})();
