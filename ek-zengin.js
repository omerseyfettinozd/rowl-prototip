/* Zengin metin (A2): etiket ayrıştırıcısı + Yaz biçim çubuğu + Sözlük paneli.
   Sözleşme: _referans/GENISLEME-SOZLESME.md. Etiket kuralları motor
   docs/RICH_TEXT_MARKUP_CONTRACT.md + docs/design/zengin-metin.md (K35). */
(function () {
  var R = window.ROWL;
  if (!R || typeof R.metin !== 'function') return;

  function escZ(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function sozluk() {
    try { if (typeof S !== 'undefined' && S && Array.isArray(S.sozluk)) return S.sozluk; } catch (e) { }
    return [];
  }
  function yeniKimlik(prefix) {
    try { if (typeof nid === 'function') return nid(prefix); } catch (e) { }
    return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e4);
  }

  /* ---- sayı + değer okuma (motor sözleşmesi: ASCII ondalık, nan/inf yok) ---- */
  function sayiOku(v) {
    if (v == null) return null;
    var t = String(v).trim();
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return null;
    var n = Number(t);
    return isFinite(n) ? n : null;
  }
  function tirnakAc(v) {
    var t = String(v == null ? '' : v).trim();
    if (t.length >= 2 && ((t[0] === '"' && t[t.length - 1] === '"') || (t[0] === "'" && t[t.length - 1] === "'"))) return t.slice(1, -1);
    return t;
  }
  /* <etiket=değer> içinden değer; kalan "=" ile başlamıyorsa null */
  function esitDeger(kalan) {
    var t = String(kalan || '');
    var m = t.match(/^\s*=\s*([\s\S]*)$/);
    if (!m) return null;
    var v = m[1].trim();
    if (v.endsWith('/')) v = v.slice(0, -1).trim();
    return tirnakAc(v);
  }
  /* anahtar=değer çiftleri (shake/wave). Dönüş: {map} ya da null (bozuk) */
  function ciftler(kalan) {
    var t = String(kalan || '').trim();
    if (!t) return {};
    var map = {}, kaldi = t, m, re = /([A-Za-z]+)\s*=\s*("[^"]*"|'[^']*'|[^\s]+)/g;
    while ((m = re.exec(t))) {
      var k = m[1].toLowerCase();
      if (Object.prototype.hasOwnProperty.call(map, k)) return null;
      map[k] = tirnakAc(m[2]);
      kaldi = kaldi.split(m[0]).join(' ');
    }
    if (kaldi.trim()) return null;
    return map;
  }

  var RENKLER = {
    black: '#000000', white: '#FFFFFF', red: '#FF0000', green: '#00FF00', lime: '#00FF00',
    blue: '#0000FF', navy: '#000080', yellow: '#FFFF00', cyan: '#00FFFF', aqua: '#00FFFF',
    magenta: '#FF00FF', fuchsia: '#FF00FF', gray: '#808080', grey: '#808080', orange: '#FFA500',
    purple: '#800080', pink: '#FFC0CB', brown: '#A52A2A', teal: '#008080', olive: '#808000'
  };
  function renkCoz(v) {
    if (v == null) return null;
    var t = String(v).trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(RENKLER, t)) return RENKLER[t];
    var m3 = t.match(/^#([0-9a-f]{3})$/);
    if (m3) return ('#' + m3[1].split('').map(function (c) { return c + c; }).join('')).toUpperCase();
    var m6 = t.match(/^#([0-9a-f]{6})$/);
    if (m6) return ('#' + m6[1]).toUpperCase();
    return null;
  }

  function yaziTipleri() {
    try { return (typeof S !== 'undefined' && S.assets || []).filter(function (a) { return a && a.kind === 'font'; }); } catch (e) { return []; }
  }
  function fontCoz(v) {
    var t = String(v || '').trim();
    if (!t || t.length > 60 || /[<>"'{};]/.test(t)) return null;
    var liste = yaziTipleri();
    for (var i = 0; i < liste.length; i++) {
      if (String(liste[i].id) === t || String(liste[i].name || '').toLowerCase() === t.toLowerCase()) return { ad: String(liste[i].name || t), bulundu: true };
    }
    return { ad: t, bulundu: false };
  }

  function degiskenDegeri(ad, ctx) {
    var key = String(ad || '').trim();
    var vars = [];
    try { vars = (typeof S !== 'undefined' && S.vars) || []; } catch (e) { }
    var def = null, i;
    for (i = 0; i < vars.length; i++) if (String(vars[i].id) === key) { def = vars[i]; break; }
    if (!def) for (i = 0; i < vars.length; i++) if (String(vars[i].name || '') === key) { def = vars[i]; break; }
    if (!def) return null;
    var val = def.v, harita = ctx && ctx.OY && ctx.OY.st && ctx.OY.st.vars;
    if (harita && Object.prototype.hasOwnProperty.call(harita, def.id)) val = harita[def.id];
    var metin = (typeof R.degerMetni === 'function') ? R.degerMetni(val) : String(val == null ? '' : val);
    return { id: def.id, metin: metin };
  }

  /* ---- ayrıştırıcı ----
     Çıktı: { html, uyarilar: [metin...] }.
     Bozuk etiket düz metin olur + uyarı. Kapanmayan etiket sona kadar işler + uyarı.
     İç içe kapanış tür bazında çözülür; HTML için aradakiler kapatılıp yeniden açılır. */
  function ayristir(text, ctx) {
    var s = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
    var uyarilar = [], out = '', buf = '', i = 0;
    var yigin = []; // {tur, ac, kapat}

    function uyari(m) { if (uyarilar.length < 128) uyarilar.push(m); }
    function bosalt() { if (buf) { out += escZ(buf); buf = ''; } }
    /* Yaz görünümü (ctx.yazEtiket): etiketin ham hâli soluk küçük etiket olarak kalır, içerik biçimlenir */
    var suankiHam = '';
    function tg(ham) { return (ctx && ctx.yazEtiket) ? '<span class="zg-etiket">' + escZ(ham) + '</span>' : ''; }
    function tgWrap(ham) { return (ctx && ctx.yazEtiket) ? '<span class="zg-etiket">' + escZ(ham) + '</span>' : escZ(ham); }
    function ac(f) { bosalt(); if (suankiHam) out += tg(suankiHam); yigin.push(f); out += f.ac; }
    function kapat(tur, ham) {
      var idx = -1, k;
      for (k = yigin.length - 1; k >= 0; k--) if (yigin[k].tur === tur) { idx = k; break; }
      if (idx < 0) return false;
      bosalt(); if (ham) out += tg(ham);
      var parca = yigin.splice(idx);
      for (k = parca.length - 1; k >= 0; k--) out += parca[k].kapat;
      for (k = 1; k < parca.length; k++) { out += parca[k].ac; yigin.push(parca[k]); }
      return true;
    }
    function bozuk(ham, mesaj) { bosalt(); uyari(mesaj); out += tgWrap(ham); }

    function etiketIsle(ham, ic) {
      suankiHam = ham;
      var kapanis = ic.charAt(0) === '/';
      var govde = kapanis ? ic.slice(1) : ic;
      var m = govde.match(/^([A-Za-z][A-Za-z0-9]*)([\s\S]*)$/);
      if (!m) { bozuk(ham, 'Bozuk etiket: ' + ham); return; }
      var ad = m[1].toLowerCase(), kalan = m[2] || '';
      var kalanTemiz = kalan.trim();

      /* -- kapanışlar -- */
      if (kapanis) {
        var turler = ['b', 'i', 'u', 'color', 'size', 'speed', 'shake', 'wave', 'ruby', 'font', 'link'];
        if (ad === 'br' || ad === 'pause') { bozuk(ham, 'Yanlış kapanış: ' + ham); return; }
        if (turler.indexOf(ad) < 0) { bozuk(ham, 'Bilinmeyen etiket: ' + ham); return; }
        if (kalanTemiz && kalanTemiz !== '/') { bozuk(ham, 'Bozuk kapanış: ' + ham); return; }
        bosalt();
        if (!kapat(ad, ham)) { uyari('Açılmamış etiket kapanışı: ' + ham); out += tgWrap(ham); }
        return;
      }

      /* -- açılışlar -- */
      if (ad === 'b' || ad === 'i' || ad === 'u') {
        if (kalanTemiz && kalanTemiz !== '/') { bozuk(ham, 'Bozuk etiket (ek almaz): ' + ham); return; }
        bosalt();
        if (ad === 'b') ac({ tur: 'b', ac: '<strong>', kapat: '</strong>' });
        else if (ad === 'i') ac({ tur: 'i', ac: '<em>', kapat: '</em>' });
        else ac({ tur: 'u', ac: '<u>', kapat: '</u>' });
        return;
      }
      if (ad === 'br') {
        if (kalanTemiz && kalanTemiz !== '/') { bozuk(ham, 'Bozuk etiket: ' + ham); return; }
        bosalt(); out += tg(ham) + '<br>'; return;
      }
      if (ad === 'color') {
        var cv = esitDeger(kalan), renk = renkCoz(cv);
        if (cv === null || !renk) { bozuk(ham, 'Bozuk renk etiketi: ' + ham); return; }
        bosalt(); ac({ tur: 'color', ac: '<span style="color:' + renk + '">', kapat: '</span>' }); return;
      }
      if (ad === 'size') {
        var sv = esitDeger(kalan), sn = sayiOku(sv);
        if (sv === null || sn === null || !(sn > 0) || sn > 512) { bozuk(ham, 'Bozuk boyut etiketi: ' + ham); return; }
        var boyut = sn <= 4 ? (sn + 'em') : (Math.round(sn) + 'px');
        bosalt(); ac({ tur: 'size', ac: '<span style="font-size:' + boyut + '">', kapat: '</span>' }); return;
      }
      if (ad === 'speed') {
        var hv = esitDeger(kalan), hn = sayiOku(hv);
        if (hv === null || hn === null || !(hn > 0) || hn > 100) { bozuk(ham, 'Bozuk hız etiketi: ' + ham); return; }
        bosalt(); ac({ tur: 'speed', ac: '<span data-hiz="' + hn + '">', kapat: '</span>' }); return;
      }
      if (ad === 'pause') {
        var pv = esitDeger(kalan), pn = sayiOku(pv);
        if (pv === null || pn === null || pn < 0 || pn > 60) { bozuk(ham, 'Bozuk bekle etiketi: ' + ham); return; }
        bosalt(); out += tg(ham) + '<span data-bekle="' + Math.round(pn * 1000) + '" aria-hidden="true"></span>'; return;
      }
      if (ad === 'shake') {
        var sidDeger = 6; /* çıplak <shake> de geçerli (prototip sadelik) */
        var st = kalanTemiz;
        if (st === '' || st === '/') { /* varsayılan */ }
        else if (st.charAt(0) === '=') { var ssn = sayiOku(esitDeger(kalan)); if (ssn === null || ssn < 0 || ssn > 100) { bozuk(ham, 'Bozuk titreme etiketi: ' + ham); return; } sidDeger = ssn; }
        else { var sm = ciftler(kalan); if (!sm || Object.keys(sm).some(function (k) { return k !== 'intensity'; })) { bozuk(ham, 'Bozuk titreme etiketi: ' + ham); return; } if ('intensity' in sm) { var sin = sayiOku(sm.intensity); if (sin === null || sin < 0 || sin > 100) { bozuk(ham, 'Bozuk titreme etiketi: ' + ham); return; } sidDeger = sin; } }
        bosalt(); ac({ tur: 'shake', ac: '<span class="zg-shake" style="--zg-sars:' + (sidDeger / 20).toFixed(1) + 'px">', kapat: '</span>' }); return;
      }
      if (ad === 'wave') {
        var wHiz = 3, wGen = 5; /* çıplak <wave> de geçerli */
        var wt = kalanTemiz;
        if (wt === '' || wt === '/') { }
        else if (wt.charAt(0) === '=') { var wsn = sayiOku(esitDeger(kalan)); if (wsn === null || wsn < 0 || wsn > 100) { bozuk(ham, 'Bozuk dalga etiketi: ' + ham); return; } wHiz = wsn; }
        else { var wm = ciftler(kalan); if (!wm || Object.keys(wm).some(function (k) { return k !== 'speed' && k !== 'amplitude'; })) { bozuk(ham, 'Bozuk dalga etiketi: ' + ham); return; } if ('speed' in wm) { var wsp = sayiOku(wm.speed); if (wsp === null || wsp < 0 || wsp > 100) { bozuk(ham, 'Bozuk dalga etiketi: ' + ham); return; } wHiz = wsp; } if ('amplitude' in wm) { var wam = sayiOku(wm.amplitude); if (wam === null || wam < 0 || wam > 100) { bozuk(ham, 'Bozuk dalga etiketi: ' + ham); return; } wGen = wam; } }
        var sure = wHiz <= 0 ? '0s' : Math.max(0.6, Math.min(4, 20 / (wHiz + 5))).toFixed(2) + 's';
        bosalt(); ac({ tur: 'wave', ac: '<span class="zg-wave" style="--zg-dalga:' + (wGen * 0.7).toFixed(1) + 'px;animation-duration:' + sure + '">', kapat: '</span>' }); return;
      }
      if (ad === 'ruby') {
        var rv = esitDeger(kalan);
        if (rv === null || !rv.trim()) { bozuk(ham, 'Bozuk okunuş etiketi: ' + ham); return; }
        bosalt(); ac({ tur: 'ruby', ac: '<ruby class="zg-ruby">', kapat: '<rt>' + escZ(rv.trim()) + '</rt></ruby>' }); return;
      }
      if (ad === 'font') {
        var fv = esitDeger(kalan);
        if (fv === null || !fv.trim()) { bozuk(ham, 'Bozuk yazı tipi etiketi: ' + ham); return; }
        var fc = fontCoz(fv.trim());
        if (!fc) { bozuk(ham, 'Bozuk yazı tipi etiketi: ' + ham); return; }
        bosalt();
        if (!fc.bulundu) uyari('Bilinmeyen yazı tipi: ' + fv.trim());
        ac({ tur: 'font', ac: '<span style="font-family:\'' + fc.ad.replace(/'/g, '') + '\'">', kapat: '</span>' }); return;
      }
      if (ad === 'link') {
        var lv = esitDeger(kalan);
        if (lv === null || !lv.trim() || /[\s<>{}]/.test(lv.trim()) || lv.trim().length > 80) { bozuk(ham, 'Bozuk bağlantı etiketi: ' + ham); return; }
        var lid = lv.trim();
        bosalt();
        var girisVar = sozluk().some(function (g) { return String(g.id) === lid; });
        if (!girisVar) uyari('Sözlükte girdi yok: ' + lid);
        ac({ tur: 'link', ac: '<' + ((ctx && (ctx.yazEtiket || ctx.baglantiSpan)) ? 'span' : 'button type="button"') + ' class="zg-link" data-zg-sozluk="' + escZ(lid) + '">', kapat: (ctx && (ctx.yazEtiket || ctx.baglantiSpan)) ? '</span>' : '</button>' }); return;
      }
      bozuk(ham, 'Bilinmeyen etiket: ' + ham);
    }

    while (i < s.length) {
      var ch = s.charAt(i);
      if (ch === '\\' && (s.charAt(i + 1) === '<' || s.charAt(i + 1) === '{')) { buf += s.charAt(i + 1); i += 2; continue; }
      if (ch === '{' && s.charAt(i + 1) === '{') { buf += '{'; i += 2; continue; }
      if (ch === '{') {
        var son = s.indexOf('}', i + 1);
        var adRaw = son > i ? s.slice(i + 1, son) : '';
        if (son < 0 || !adRaw.trim() || adRaw.indexOf('{') >= 0 || adRaw.indexOf('\n') >= 0 || adRaw.length > 80) {
          bosalt(); uyari('Bozuk değişken işareti: {' + adRaw + (son < 0 ? '' : '}')); out += escZ('{'); i += 1; continue;
        }
        var dg = degiskenDegeri(adRaw, ctx);
        bosalt();
        if (!dg) { uyari('Bilinmeyen değişken: {' + adRaw.trim() + '}'); out += tgWrap('{' + adRaw.trim() + '}'); }
        else out += tg('{' + adRaw.trim() + '}') + escZ(dg.metin); /* değer etiket olarak yorumlanmaz: kaçışlı */
        i = son + 1; continue;
      }
      if (ch === '<') {
        var nxt = s.charAt(i + 1);
        if (!nxt) { buf += '<'; i += 1; continue; }
        if (!/[A-Za-z/>]/.test(nxt)) { buf += '<'; i += 1; continue; } /* a < b: sessiz düz metin */
        if (nxt === '>') { bosalt(); uyari('Boş etiket: <>'); out += tgWrap('<>'); i += 2; continue; }
        var gt = s.indexOf('>', i);
        if (gt < 0) { bosalt(); uyari('Kapanmamış etiket denemesi: ' + s.slice(i, i + 24)); out += escZ(s.slice(i)); break; }
        var ham = s.slice(i, gt + 1), ic = s.slice(i + 1, gt);
        etiketIsle(ham, ic);
        i = gt + 1; continue;
      }
      buf += ch; i += 1;
    }
    bosalt();
    var kalanYigin = yigin.slice();
    for (var k = 0; k < kalanYigin.length; k++) uyari('Kapanmamış <' + kalanYigin[k].tur + '> etiketi (sona kadar geçerli)');
    for (var j = yigin.length - 1; j >= 0; j--) out += yigin[j].kapat;
    return { html: out, uyarilar: uyarilar };
  }

  /* Çekirdeğin metin kapısı: istek üzerine zengin metin */
  R.zenginAyristir = ayristir;
  R.metin = function (text, ctx) { return ayristir(text, ctx).html; };
  /* Yaz blok görünümü: metin biçimli, etiketler soluk küçük (odaklanınca ham metin düzenlenir) */
  R.yazMetni = function (text, ctx) { var c = Object.assign({}, ctx || {}, { yazEtiket: true }); return ayristir(text, c).html; };

  /* ---- normalize + örnek ---- */
  function normalizeEt(Sx) {
    if (!Sx || typeof Sx !== 'object') return;
    if (!Array.isArray(Sx.sozluk)) Sx.sozluk = [];
    Sx.sozluk = Sx.sozluk.filter(function (g) { return g && typeof g === 'object'; }).map(function (g) {
      return { id: String(g.id || yeniKimlik('sg')), baslik: String(g.baslik == null ? '' : g.baslik), metin: String(g.metin == null ? '' : g.metin) };
    });
  }
  R.kanca('normalize', normalizeEt);

  function ornekEt(Sx) {
    normalizeEt(Sx);
    if (!Sx.sozluk.some(function (g) { return g.id === 'sg-fener'; })) {
      Sx.sozluk.push({ id: 'sg-fener', baslik: 'Fener', metin: 'Gemilere yol gösteren, ışığı dönen kule. Fener Kulesi’ndeki lamba fırtınada titrer.' });
    }
    if (!Sx.sozluk.some(function (g) { return g.id === 'sg-iskele'; })) {
      Sx.sozluk.push({ id: 'sg-iskele', baslik: 'İskele', metin: 'Teknelerin bağlandığı, denize doğru uzanan tahta ya da taş platform.' });
    }
    function blok(id) { try { return typeof blockById === 'function' ? blockById(id)[0] : null; } catch (e) { return null; } }
    function isle(id, fn) { var b = blok(id); if (b && typeof b.text === 'string' && b.text.indexOf('<') < 0 && b.text.indexOf('{') < 0) fn(b); }
    isle('b1', function (b) { b.text = b.text.replace('zorluyor. ', 'zorluyor.<pause=0.8> '); });
    isle('b2', function (b) { b.text = b.text.replace('Fırtına yaklaşıyor evlat.', '<b>Fırtına yaklaşıyor evlat.</b>').replace('lamba titriyor.', '<color=#F3D98A>lamba titriyor</color>.'); });
    isle('b5', function (b) { b.text = '<speed=0.6>' + b.text + '</speed>'; });
    isle('b12', function (b) { b.text = b.text + ' Sana güvenim {guven} düzeyinde.'; });
    isle('b8', function (b) { b.text = b.text.replace('gıcırdıyor.', 'gıcırdıyor. Hepsi <link=sg-fener>fenerin</link> gölgesinde.'); });
  }
  R.kanca('ornek', ornekEt);

  /* Açılışta bir kez tamamla (kanca geç kaydolursa satır içi örnek düzelmesi için de) */
  try {
    if (typeof S !== 'undefined' && S) {
      normalizeEt(S);
      var ornekMi = false;
      try { ornekMi = !!(typeof SEED !== 'undefined' && SEED.project && S.project && S.project.name === SEED.project.name && S.scenes && S.scenes.s1); } catch (e) { }
      if (ornekMi) ornekEt(S);
    }
  } catch (e) { }

  /* ---- linter: bozuk etiket / bilinmeyen değişken uyarıları ---- */
  R.kanca('linter', function (Sx) {
    var out = [];
    try {
      var sahneler = (Sx && Sx.scenes) || {};
      Object.keys(sahneler).forEach(function (sid) {
        var sc = sahneler[sid];
        ((sc && sc.blocks) || []).forEach(function (b) {
          if (!b || (b.t !== 'line' && b.t !== 'narr') || typeof b.text !== 'string') return;
          ayristir(b.text, { b: b, yer: 'linter' }).uyarilar.forEach(function (u) {
            out.push({ seviye: 'uyari', metin: 'Biçim uyarısı (' + (sc.title || sid) + '): ' + u, sahne: sid, blok: b.id });
          });
        });
      });
    } catch (e) { }
    return out;
  });

  /* ---- sözlük kartı (bağlantı tıklaması) ---- */
  function kartKapat() {
    var ov = document.querySelector('.zg-kart-ovl');
    if (ov) ov.remove();
  }
  function kartAc(id) {
    kartKapat();
    var giris = null, liste = sozluk();
    for (var i = 0; i < liste.length; i++) if (String(liste[i].id) === String(id)) { giris = liste[i]; break; }
    var ov = document.createElement('div');
    ov.className = 'zg-kart-ovl';
    ov.innerHTML = '<div class="zg-kart" role="dialog" aria-modal="true" aria-label="Sözlük kartı" data-tur="sozluk-karti">'
      + '<div class="zg-kart-bas"><b>' + escZ(giris ? (giris.baslik || giris.id) : id) + '</b>'
      + '<button type="button" class="b sec" data-a="zgSozlukKapat" data-tur="sozluk-kapat">Kapat</button></div>'
      + (giris ? '<p>' + escZ(giris.metin || 'Açıklama yazılmamış.') + '</p>' : '<p>Bu bağlantının sözlük girdisi bulunamadı. Sözlük panelinden girdiyi ekle.</p>')
      + '<p class="cap">Kimlik: ' + escZ(id) + '</p></div>';
    ov.addEventListener('click', function (e) { if (e.target === ov) kartKapat(); });
    document.body.appendChild(ov);
    var btn = ov.querySelector('[data-a="zgSozlukKapat"]');
    if (btn) btn.focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('.zg-link[data-zg-sozluk]');
    if (!t) return;
    if (t.closest('.tx[data-keep]')) return; /* Yaz'da bağlantı sözlüğü açmaz; düzenlemeye geçilir */
    e.preventDefault(); e.stopPropagation();
    kartAc(t.getAttribute('data-zg-sozluk'));
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.querySelector('.zg-kart-ovl')) { e.preventDefault(); e.stopPropagation(); kartKapat(); }
  }, true);

  /* ---- Yaz denetçisi: Biçim araç çubuğu ---- */
  var RENK_SECENEKLER = [
    ['#F3D98A', 'Sarı ışık'], ['#FF8A7A', 'Kırmızı'], ['#9AD29A', 'Yeşil'],
    ['#8FB8F5', 'Mavi'], ['#F5A623', 'Turuncu'], ['#F2A7C3', 'Pembe'], ['#E6E7EA', 'Beyaz']
  ];
  var securedSel = null; /* {b, s, e} yazı alanındaki son seçim (mutlak konum) */

  function secimKaydet() {
    try {
      var sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      var node = sel.anchorNode;
      if (!node) return;
      var el = (node.nodeType === 3 ? node.parentElement : node).closest && (node.nodeType === 3 ? node.parentElement : node).closest('.tx[data-keep]');
      if (!el) return;
      var keep = el.getAttribute('data-keep') || '';
      if (keep.charAt(0) !== 't') return;
      var bid = keep.slice(1);
      function uc(range) { var pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(range.startContainer, range.startOffset); return pre.toString().length; }
      var r = sel.getRangeAt(0);
      if (!el.contains(r.startContainer) || !el.contains(r.endContainer)) return;
      var a = uc(r), b2 = a, post = document.createRange(); post.selectNodeContents(el); post.setEnd(r.endContainer, r.endOffset); b2 = post.toString().length;
      securedSel = { b: bid, s: Math.min(a, b2), e: Math.max(a, b2) };
    } catch (e) { }
  }
  document.addEventListener('selectionchange', secimKaydet);
  /* B-1: Ctrl+B / Ctrl+I yazı alanında kalın / italik */
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
    var k = String(e.key || '').toLowerCase(); if (k !== 'b' && k !== 'i') return;
    var el = e.target && e.target.closest && e.target.closest('.doc .tx[data-keep]'); if (!el) return;
    var keep = el.getAttribute('data-keep') || ''; if (keep.charAt(0) !== 't') return;
    e.preventDefault(); e.stopPropagation();
    secimKaydet();
    bicimUygula(keep.slice(1), k === 'b' ? 'kalin' : 'italik');
  }, true);

  function caretKoy(el, bas, son) {
    try {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var n, acc = 0, sN = null, eN = null, sO = 0, eO = 0;
      while ((n = walker.nextNode())) {
        var len = (n.nodeValue || '').length;
        if (!sN && bas <= acc + len) { sN = n; sO = bas - acc; }
        if (!eN && son <= acc + len) { eN = n; eO = son - acc; }
        acc += len;
      }
      var r = document.createRange();
      if (!sN) { r.selectNodeContents(el); r.collapse(true); }
      else { r.setStart(sN, sO); r.setEnd(eN || sN, eO); }
      var sel = window.getSelection();
      sel.removeAllRanges(); sel.addRange(r); el.focus();
    } catch (e) { }
  }

  function ayarDeger(ad, varsayilan) {
    var el = document.querySelector('[data-zg-ayar="' + ad + '"]');
    if (el && el.value !== '') return el.value;
    return varsayilan;
  }

  function bicimUygula(bid, tur) {
    var b = null, sid = null;
    try { var parca = blockById(bid); b = parca[0]; sid = parca[1]; } catch (e) { }
    if (!b || typeof b.text !== 'undefined' && typeof b.text !== 'string') { if (typeof toast === 'function') toast('Önce bir satır seç'); return; }
    var metin = String(b.text || '');
    var sel = (securedSel && securedSel.b === bid && securedSel.s <= securedSel.e && securedSel.e <= metin.length) ? securedSel : null;
    var bas = sel ? sel.s : metin.length, son = sel ? sel.e : metin.length;
    var secili = metin.slice(bas, son);
    var yerlestirilecek = '', icBas = 0, icSon = 0, degistir = true, repSon = son;

    function sar(acEtiket, kapatEtiket, yedek) {
      var ic = secili || yedek;
      yerlestirilecek = acEtiket + ic + kapatEtiket;
      icBas = bas + acEtiket.length; icSon = icBas + ic.length;
    }
    if (tur === 'kalin' || tur === 'italik') {
      /* B-2: aç/kapat. Seçim zaten sarılıysa etiketi kaldır; sarılı bölgenin ortasıysa o kısmı dışarıda bırak; bitişik etiketleri birleştir */
      var tg = tur === 'kalin' ? 'b' : 'i', ac = '<' + tg + '>', kp = '</' + tg + '>';
      var once = metin.slice(0, bas), orta = secili, sonra = metin.slice(son);
      var kes = function (t) { return t.split(ac).join('').split(kp).join(''); };
      var uyg = function (yeniMetin, sb, se) {
        if (typeof mut === 'function') mut('Biçim', function () { b.text = yeniMetin; }); else b.text = yeniMetin;
        securedSel = { b: bid, s: sb, e: se };
        var txU = document.querySelector('.tx[data-keep="t' + bid + '"]'); if (txU) caretKoy(txU, sb, se);
      };
      var derin = once.split(ac).length - once.split(kp).length;
      if (derin > 0) {
        if (!orta) { if (typeof toast === 'function') toast(tur === 'kalin' ? 'Burası zaten kalın. Kaldırmak için metni seç.' : 'Burası zaten italik. Kaldırmak için metni seç.'); return; }
        var orta2 = kes(orta);
        var on2 = once.slice(-ac.length) === ac ? once.slice(0, -ac.length) : once + kp;
        var so2 = sonra.slice(0, kp.length) === kp ? sonra.slice(kp.length) : ac + sonra;
        uyg(on2 + orta2 + so2, on2.length, on2.length + orta2.length);
        return;
      }
      var ic3 = kes(orta || 'metin'), a3 = ac, k3 = kp, on3 = once, so3 = sonra;
      if (orta && orta.slice(0, ac.length) === ac && orta.slice(-kp.length) === kp && orta.indexOf(ac, 1) < 0) { a3 = ''; k3 = ''; } /* seçim tam sarılıydı: etiketi kaldır */
      else {
        if (on3.slice(-kp.length) === kp) { on3 = on3.slice(0, -kp.length); a3 = ''; }
        if (so3.slice(0, ac.length) === ac) { so3 = so3.slice(ac.length); k3 = ''; }
      }
      uyg(on3 + a3 + ic3 + k3 + so3, on3.length + a3.length, on3.length + a3.length + ic3.length);
      return;
    }
    else if (tur === 'renk') { var rk = renkCoz(ayarDeger('renk', '#F3D98A')) || '#F3D98A'; sar('<color=' + rk + '>', '</color>', 'metin'); }
    else if (tur === 'boyut') { var by = ayarDeger('boyut', '1.25'); sar('<size=' + by + '>', '</size>', 'metin'); }
    else if (tur === 'titreme') sar('<shake intensity=6>', '</shake>', 'metin');
    else if (tur === 'dalga') sar('<wave speed=3 amplitude=5>', '</wave>', 'metin');
    else if (tur === 'hiz') { var hz = sayiOku(ayarDeger('hiz', '1.5')); if (hz === null || hz <= 0) hz = 1.5; sar('<speed=' + hz + '>', '</speed>', 'metin'); }
    else if (tur === 'bekle') { var bk = sayiOku(ayarDeger('bekle', '0.5')); if (bk === null || bk < 0) bk = 0.5; yerlestirilecek = '<pause=' + bk + '>'; repSon = bas; icBas = bas + yerlestirilecek.length; icSon = son + yerlestirilecek.length; }
    else if (tur === 'degisken') {
      var dgId = ayarDeger('degisken', '');
      if (!dgId) { if (typeof toast === 'function') toast('Önce projede bir değişken gerekli'); return; }
      yerlestirilecek = '{' + dgId + '}'; icBas = bas + yerlestirilecek.length; icSon = icBas;
    }
    else if (tur === 'okunus') { var ok = (ayarDeger('okunus', '') || '').trim() || 'okunuş'; sar('<ruby=' + ok.replace(/[<>\n]/g, '') + '>', '</ruby>', 'metin'); }
    else if (tur === 'baglanti') {
      var lid = ayarDeger('baglanti', '');
      if (!lid) { if (typeof toast === 'function') toast('Önce Sözlük panelinden bir girdi ekle'); return; }
      sar('<link=' + lid + '>', '</link>', 'metin');
    }
    else return;
    if (!degistir) return;
    var yeni = metin.slice(0, bas) + yerlestirilecek + metin.slice(repSon);
    if (typeof mut === 'function') mut('Biçim', function () { b.text = yeni; });
    else { b.text = yeni; }
    securedSel = { b: bid, s: icBas, e: icSon };
    var tx = document.querySelector('.tx[data-keep="t' + bid + '"]');
    if (tx) caretKoy(tx, icBas, icSon);
  }

  function bicimBtn(bid, k, etiket, turAdi) {
    return '<button type="button" class="b sec" data-a="zgBicim" data-b="' + escZ(bid) + '" data-k="' + k + '" data-tur="' + turAdi + '">' + etiket + '</button>';
  }

  function denetciHtml(b) {
    var renkSec = RENK_SECENEKLER.map(function (r) { return '<option value="' + r[0] + '">' + escZ(r[1]) + '</option>'; }).join('');
    var boyutSec = [['0.75', 'Küçük'], ['1', 'Normal'], ['1.25', 'Büyük'], ['1.5', 'Daha büyük'], ['2', 'Çok büyük']]
      .map(function (r) { return '<option value="' + r[0] + '"' + (r[0] === '1.25' ? ' selected' : '') + '>' + escZ(r[1]) + '</option>'; }).join('');
    var vars = [];
    try { vars = (typeof S !== 'undefined' && S.vars) || []; } catch (e) { }
    var degSec = vars.length
      ? vars.map(function (v) { return '<option value="' + escZ(v.id) + '">' + escZ(v.name) + '</option>'; }).join('')
      : '<option value="">Değişken yok</option>';
    var girisler = sozluk();
    var bagSec = girisler.length
      ? girisler.map(function (g) { return '<option value="' + escZ(g.id) + '">' + escZ(g.baslik || g.id) + '</option>'; }).join('')
      : '<option value="">Girdi yok</option>';
    var ay = ayristir(b.text || '', { b: b, yer: 'yaz', OY: (typeof OY !== 'undefined' ? OY : null) });
    var uyariHtml = ay.uyarilar.length
      ? '<p class="cap zg-uyari" data-zg-uyari="' + escZ(b.id) + '" data-tur="zg-uyari" style="color:var(--warn)">' + escZ(ay.uyarilar.join(' • ')) + '</p>'
      : '<p class="cap" data-zg-uyari="' + escZ(b.id) + '" data-tur="zg-uyari"></p>';
    return '<div class="zg-bicim" data-tur="zg-bicim" style="margin-top:14px">'
      + '<span class="lab">Biçim</span>'
      + '<div class="zg-araclar">'
      + bicimBtn(b.id, 'kalin', 'Kalın', 'zg-kalin')
      + bicimBtn(b.id, 'italik', 'İtalik', 'zg-italik')
      + bicimBtn(b.id, 'renk', 'Renk', 'zg-renk-dugme')
      + bicimBtn(b.id, 'boyut', 'Boyut', 'zg-boyut-dugme')
      + bicimBtn(b.id, 'titreme', 'Titreme', 'zg-titreme')
      + bicimBtn(b.id, 'dalga', 'Dalga', 'zg-dalga')
      + bicimBtn(b.id, 'hiz', 'Hız', 'zg-hiz-dugme')
      + bicimBtn(b.id, 'bekle', 'Bekle', 'zg-bekle-dugme')
      + bicimBtn(b.id, 'degisken', 'Değişken', 'zg-degisken-dugme')
      + bicimBtn(b.id, 'okunus', 'Okunuş', 'zg-okunus-dugme')
      + bicimBtn(b.id, 'baglanti', 'Bağlantı', 'zg-baglanti-dugme')
      + '</div>'
      + '<div class="zg-ayarlar">'
      + '<label><span class="lab">Renk</span><select class="field" data-zg-ayar="renk" data-tur="zg-renk" aria-label="Renk">' + renkSec + '</select></label>'
      + '<label><span class="lab">Boyut</span><select class="field" data-zg-ayar="boyut" data-tur="zg-boyut" aria-label="Boyut">' + boyutSec + '</select></label>'
      + '<label><span class="lab">Hız</span><input class="field" type="number" min="0.1" step="0.5" value="1.5" data-zg-ayar="hiz" data-tur="zg-hiz" aria-label="Hız"></label>'
      + '<label><span class="lab">Bekle (saniye)</span><input class="field" type="number" min="0" step="0.5" value="0.5" data-zg-ayar="bekle" data-tur="zg-bekle" aria-label="Bekle saniye"></label>'
      + '<label><span class="lab">Değişken</span><select class="field" data-zg-ayar="degisken" data-tur="zg-degisken" aria-label="Değişken">' + degSec + '</select></label>'
      + '<label><span class="lab">Okunuş</span><input class="field" value="" placeholder="tabanın okunuşu" data-zg-ayar="okunus" data-tur="zg-okunus" aria-label="Okunuş"></label>'
      + '<label><span class="lab">Bağlantı</span><select class="field" data-zg-ayar="baglanti" data-tur="zg-baglanti" aria-label="Bağlantı">' + bagSec + '</select></label>'
      + '<label><span class="lab">Sözlük</span><button type="button" class="b sec" style="width:100%" data-a="zgSozlukAc">Sözlük paneli</button></label>'
      + '</div>'
      + '<span class="lab" style="margin-top:10px">Önizleme</span>'
      + '<div class="zg-onizleme" data-zg-onizleme="' + escZ(b.id) + '" data-tur="zg-onizleme">' + ay.html + '</div>'
      + uyariHtml
      + '<p class="cap">Yazarken etiketler satırda görünür; oyunda biçimli çıkar. Bozuk etiket düz yazılır ve Sorunlar’da uyarı verir.</p>'
      + '</div>';
  }
  R.kanca('satirDenetci', function (b) {
    if (!b || (b.t !== 'line' && b.t !== 'narr')) return '';
    try { return denetciHtml(b); } catch (e) { return ''; }
  });

  /* Yazarken canlı önizlemeyi tazele (yeniden çizmeden) */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var keep = el.getAttribute('data-keep') || '';
    if (keep.charAt(0) !== 't') return;
    var bid = keep.slice(1);
    var pv = document.querySelector('[data-zg-onizleme="' + bid + '"]');
    if (!pv) return;
    var b = null;
    try { b = blockById(bid)[0]; } catch (err) { }
    if (!b) return;
    var ay = ayristir(b.text || '', { b: b, yer: 'yaz', OY: (typeof OY !== 'undefined' ? OY : null) });
    pv.innerHTML = ay.html;
    var uw = document.querySelector('[data-zg-uyari="' + bid + '"]');
    if (uw) {
      uw.textContent = ay.uyarilar.join(' • ');
      uw.style.color = ay.uyarilar.length ? 'var(--warn)' : '';
    }
  });

  /* ---- Sözlük paneli ---- */
  R.panel({
    id: 'sozluk',
    ad: 'Sözlük',
    ikon: 'book',
    ciz: function () {
      var liste = sozluk();
      var girisHtml = liste.length ? liste.map(function (g) {
        return '<div class="zg-girdi" data-tur="sozluk-girdi">'
          + '<div class="zg-girdi-bas"><code>' + escZ(g.id) + '</code><span class="cap">bağlantı kimliği</span>'
          + '<button type="button" class="b ghost" style="color:var(--err)" data-a="zgSozlukSil" data-id="' + escZ(g.id) + '" aria-label="Girdiyi sil">Sil</button></div>'
          + '<label><span class="lab">Başlık</span><input class="field" value="' + escZ(g.baslik) + '" onchange="zgSozlukSet(\'' + escZ(g.id) + '\',\'baslik\',this.value)" aria-label="Sözlük başlığı"></label>'
          + '<label><span class="lab">Metin</span><textarea class="field zg-metin" rows="3" onchange="zgSozlukSet(\'' + escZ(g.id) + '\',\'metin\',this.value)" aria-label="Sözlük metni">' + escZ(g.metin) + '</textarea></label>'
          + '</div>';
      }).join('') : '<p class="cap" style="margin:0 12px 12px">Henüz sözlük girdisi yok. Aşağıdan ilk girdi ekle; sonra satırlara bağlantı kur.</p>';
      return '<div class="zg-panel" data-tur="sozluk-paneli">'
        + girisHtml
        + '<div class="zg-yeni">'
        + '<span class="lab">Yeni girdi</span>'
        + '<label><span class="lab">Başlık</span><input id="zg-yeni-baslik" class="field" placeholder="Ör. Fener" data-tur="sozluk-yeni-baslik" aria-label="Yeni girdi başlığı"></label>'
        + '<label><span class="lab">Metin</span><textarea id="zg-yeni-metin" class="field zg-metin" rows="3" placeholder="Girdinin açıklaması" data-tur="sozluk-yeni-metin" aria-label="Yeni girdi metni"></textarea></label>'
        + '<button type="button" class="b pri" style="width:100%" data-a="zgSozlukEkle" data-tur="sozluk-ekle">Girdi ekle</button>'
        + '<p class="cap">Satırda bağlantı için: &lt;link=kimlik&gt;sözcük&lt;/link&gt;. Kimlik yukarıda görünür.</p>'
        + '</div></div>';
    }
  });

  /* ---- eylemler ---- */
  if (typeof A !== 'undefined') {
    A.zgBicim = function (el) {
      var bid = el.getAttribute('data-b') || (typeof U !== 'undefined' && U.sel && U.sel.k === 'block' ? U.sel.id : null);
      if (!bid) return;
      bicimUygula(bid, el.getAttribute('data-k') || '');
    };
    A.zgSozlukAc = function () {
      try { if (window.DOCK && DOCK.openPanel) DOCK.openPanel('sozluk'); else if (typeof toast === 'function') toast('Sözlük paneli açık değil'); } catch (e) { }
    };
    A.zgSozlukEkle = function () {
      var basEl = document.getElementById('zg-yeni-baslik'), metEl = document.getElementById('zg-yeni-metin');
      var baslik = basEl ? basEl.value.trim() : '';
      var metin = metEl ? metEl.value.trim() : '';
      var girdi = { id: yeniKimlik('sg'), baslik: baslik || 'Başlıksız girdi', metin: metin };
      if (typeof mut === 'function') mut('Sözlük girdisi', function () { normalizeEt(S); S.sozluk.push(girdi); });
      if (typeof toast === 'function') toast('Sözlük girdisi eklendi');
    };
    A.zgSozlukSil = function (el) {
      var id = el.getAttribute('data-id');
      if (typeof mut === 'function') mut('Sözlük girdisi sil', function () { S.sozluk = (S.sozluk || []).filter(function (g) { return String(g.id) !== String(id); }); });
      if (typeof toast === 'function') toast('Sözlük girdisi silindi');
    };
    A.zgSozlukKapat = function () { kartKapat(); };
  }

  window.zgSozlukSet = function (id, alan, deger) {
    if (alan !== 'baslik' && alan !== 'metin') return;
    if (typeof mut !== 'function') return;
    mut('Sözlük girdisi', function () {
      var liste = sozluk();
      for (var i = 0; i < liste.length; i++) if (String(liste[i].id) === String(id)) liste[i][alan] = String(deger == null ? '' : deger);
    });
  };
})();
