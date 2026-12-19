/* Ses (A8): Web Audio motoru. Kanallar, müzik/ortam yatakları, satır efektleri,
   konuşma sesi (blip), seslendirme, bastırma, filtreler ve mikser VU göstergesi.
   Dosyası olmayan sesler sade biçimde üretilir (akor döngüsü, gürültü yatağı, kısa ton).
   Sözleşme: _referans/GENISLEME-SOZLESME.md */
(function () {
  'use strict';
  var R = window.ROWL = window.ROWL || {};
  var KANALLAR = ['music', 'ambient', 'sfx', 'voice', 'ui'];
  var KANAL_ESLE = { muzik: 'music', music: 'music', ortam: 'ambient', ambient: 'ambient', efekt: 'sfx', sfx: 'sfx', seslendirme: 'voice', voice: 'voice', arayuz: 'ui', ui: 'ui' };
  var FILTRELER = [['yok', 'Filtre yok'], ['telefon', 'Telefon'], ['radyo', 'Radyo'], ['magara', 'Mağara yankısı'], ['sualti', 'Su altı']];
  var EGRILER = [['dogrusal', 'Doğrusal eğri'], ['esit', 'Eşit güç eğrisi']];
  var GECISLER = [['', 'Proje varsayılanı'], ['aninda', 'Anında'], ['solma', 'Solma'], ['capraz', 'Çapraz geçiş']];

  function guvenli(fn, dflt) { try { return fn(); } catch (e) { return dflt; } }
  function SAl() { return guvenli(function () { return S; }, null); }
  function escH(s) { return guvenli(function () { return esc(s); }, String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; })); }
  function toastGoster(m) { guvenli(function () { if (typeof toast === 'function') toast(m); }); }
  function mutYap(label, fn) {
    guvenli(function () {
      if (typeof mut === 'function') { mut(label, fn); return; }
      fn();
    });
  }
  function clamp(v, a, b) { v = Number(v); if (isNaN(v)) v = a; return Math.max(a, Math.min(b, v)); }
  function hashStr(s) { s = String(s || ''); var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function artiListe() { var s = SAl(); return s && Array.isArray(s.assets) ? s.assets : []; }
  function varlikBul(idVeyaAd) {
    var list = artiListe();
    if (!idVeyaAd) return null;
    if (typeof idVeyaAd === 'object') return idVeyaAd;
    for (var i = 0; i < list.length; i++) if (list[i].id === idVeyaAd) return list[i];
    for (var j = 0; j < list.length; j++) if (list[j].name === idVeyaAd) return list[j];
    return null;
  }
  function blokBul(bid) {
    var s = SAl(); if (!s || !s.scenes || !bid) return null;
    var out = null;
    Object.keys(s.scenes).forEach(function (sid) {
      (s.scenes[sid].blocks || []).forEach(function (b) { if (b.id === bid) out = b; });
    });
    return out;
  }

  /* ---------- proje verisi: normalize / ornek ---------- */
  function mixerDuzelt(s) {
    if (!s) return;
    if (!s.mixer || !Array.isArray(s.mixer.channels)) {
      var base = guvenli(function () { return JSON.parse(JSON.stringify(SEED.mixer)); }, null);
      s.mixer = base || { master: 90, channels: [] };
    }
    if (typeof s.mixer.master !== 'number') s.mixer.master = 90;
    var varMi = {};
    s.mixer.channels.forEach(function (ch) {
      varMi[ch.id] = true;
      if (!ch.filtre) ch.filtre = 'yok';
      if (!ch.egri) ch.egri = 'dogrusal';
      if (typeof ch.vol !== 'number') ch.vol = 80;
    });
    if (!varMi.ui) s.mixer.channels.push({ id: 'ui', name: 'Arayüz', icon: 'sound', vol: 80, mute: false, solo: false, filtre: 'yok', egri: 'dogrusal' });
  }
  function sesAyarDuzelt(s) {
    if (!s) return;
    if (!s.sesAyar || typeof s.sesAyar !== 'object') s.sesAyar = {};
    var a = s.sesAyar;
    if (a.bastirma === undefined) a.bastirma = true;
    if (typeof a.bastirmaMiktar !== 'number') a.bastirmaMiktar = 40;
    if (!a.varsayilanGecis) a.varsayilanGecis = 'capraz';
    if (!a.cihaz) a.cihaz = 'varsayilan';
  }
  function normalize(s) { mixerDuzelt(s); sesAyarDuzelt(s); }
  function ornekVeri(s) {
    normalize(s);
    guvenli(function () {
      var ornekMi = s.project && SEED.project && s.project.name === SEED.project.name;
      if (!ornekMi) return;
      if (s.characters) {
        if (s.characters.nuri && !s.characters.nuri.ses) s.characters.nuri.ses = { ton: 175, hiz: 1, acik: true };
        if (s.characters.deniz && !s.characters.deniz.ses) s.characters.deniz.ses = { ton: 265, hiz: 1.1, acik: true };
      }
      if (s.scenes && s.scenes.s1 && !s.scenes.s1.musicGecis) s.scenes.s1.musicGecis = 'capraz';
    });
  }
  if (typeof R.kanca === 'function') {
    R.kanca('normalize', normalize);
    R.kanca('ornek', ornekVeri);
  }
  normalize(SAl());

  /* ---------- ses bağlamı ve kanallar ---------- */
  var ctx = null, masterGain = null;
  var chNodes = {}; /* kanal -> {girdi, kazanc, analiz, filtreler:[]} */
  var bufferCache = {};
  var aktif = {}; /* kanal -> {kayıt: tutaç} */
  var yataklar = { music: null, ambient: [] };
  var sesHandle = null; /* konuşma/seslendirme tek ses */
  var onizleme = {};
  var duckAktif = 0;
  var sonFiltre = {};
  var sevImza = '';
  var projeAdi = '';
  var tepeTut = {};

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);
    KANALLAR.forEach(function (id) {
      var girdi = ctx.createGain();
      var kazanc = ctx.createGain();
      var analiz = ctx.createAnalyser();
      analiz.fftSize = 256;
      analiz.smoothingTimeConstant = 0.65;
      girdi.connect(kazanc);
      kazanc.connect(analiz);
      analiz.connect(masterGain);
      chNodes[id] = { girdi: girdi, kazanc: kazanc, analiz: analiz, filtreler: [] };
    });
    KANALLAR.forEach(function (id) { filtreKur(id, true); });
    sevImza = '';
    return ctx;
  }
  function egri(v, tur) {
    v = clamp(v, 0, 100) / 100;
    if (tur === 'esit') return Math.sin(v * Math.PI / 2);
    return v;
  }
  function kanalVerisi(id) {
    var s = SAl();
    if (s && s.mixer && Array.isArray(s.mixer.channels)) {
      for (var i = 0; i < s.mixer.channels.length; i++) if (s.mixer.channels[i].id === id) return s.mixer.channels[i];
    }
    return null;
  }
  function oyunSeviyesi(id) {
    return guvenli(function () {
      if (typeof OY === 'undefined' || !OY.audio) return 1;
      var a = OY.audio;
      var k = id === 'ui' ? 'sfx' : id;
      var v = typeof a[k] === 'number' ? a[k] : 100;
      var m = typeof a.master === 'number' ? a.master : 100;
      return (clamp(v, 0, 100) / 100) * (clamp(m, 0, 100) / 100);
    }, 1);
  }
  function etkinKazanc(id) {
    var s = SAl();
    var mx = s && s.mixer ? s.mixer : { master: 100, channels: [] };
    var ch = kanalVerisi(id);
    var anySolo = (mx.channels || []).some(function (c) { return c.solo; });
    if (ch && (ch.mute || (anySolo && !ch.solo))) return 0;
    var vol = ch && typeof ch.vol === 'number' ? ch.vol : 100;
    var g = egri(vol, ch ? ch.egri : 'dogrusal') * egri(typeof mx.master === 'number' ? mx.master : 100, 'dogrusal');
    g *= oyunSeviyesi(id);
    var ayar = (s && s.sesAyar) || {};
    if (ayar.bastirma && duckAktif > 0) {
      var miktar = clamp(typeof ayar.bastirmaMiktar === 'number' ? ayar.bastirmaMiktar : 40, 0, 90) / 100;
      if (id === 'music') g *= (1 - miktar);
      else if (id === 'ambient') g *= (1 - miktar * 0.5);
    }
    return clamp(g, 0, 1.5);
  }
  function kazanclariUygula(zorla) {
    if (!ctx) return;
    var s = SAl(); if (!s) return;
    mixerDuzelt(s); sesAyarDuzelt(s);
    var imza = '';
    guvenli(function () { imza = JSON.stringify([s.mixer, typeof OY !== 'undefined' ? OY.audio : null, s.sesAyar]); });
    if (!zorla && imza === sevImza) return;
    sevImza = imza;
    var t = ctx.currentTime;
    KANALLAR.forEach(function (id) {
      var n = chNodes[id]; if (!n) return;
      n.kazanc.gain.setTargetAtTime(etkinKazanc(id), t, 0.04);
      var ch = kanalVerisi(id);
      var f = ch ? (ch.filtre || 'yok') : 'yok';
      if (sonFiltre[id] !== f) { sonFiltre[id] = f; filtreKur(id); }
    });
  }
  function filtreKur(id, ilk) {
    if (!ctx) return;
    var n = chNodes[id]; if (!n) return;
    var ch = kanalVerisi(id);
    var ad = ch ? (ch.filtre || 'yok') : 'yok';
    try { n.girdi.disconnect(); } catch (e) { }
    n.filtreler = [];
    function fil(type, freq, q, gain) {
      var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
      if (q !== undefined) f.Q.value = q;
      if (gain !== undefined) f.gain.value = gain;
      n.filtreler.push(f); return f;
    }
    if (ad === 'telefon' || ad === 'radyo') {
      var hp = fil('highpass', ad === 'telefon' ? 350 : 650);
      var lp = fil('lowpass', ad === 'telefon' ? 3000 : 3400);
      var pk = fil('peaking', ad === 'telefon' ? 1800 : 1100, ad === 'telefon' ? 0.9 : 1.2, ad === 'telefon' ? 4 : 5);
      n.girdi.connect(hp); hp.connect(lp); lp.connect(pk); pk.connect(n.kazanc);
    } else if (ad === 'sualti') {
      var lp2 = fil('lowpass', 520);
      var hp2 = fil('highpass', 90);
      n.girdi.connect(hp2); hp2.connect(lp2); lp2.connect(n.kazanc);
    } else if (ad === 'magara') {
      var lp3 = fil('lowpass', 3200);
      var gec = ctx.createDelay(0.6); gec.delayTime.value = 0.17;
      var geri = ctx.createGain(); geri.gain.value = 0.38;
      var donguLp = ctx.createBiquadFilter(); donguLp.type = 'lowpass'; donguLp.frequency.value = 1800;
      var islak = ctx.createGain(); islak.gain.value = 0.32;
      var kuru = ctx.createGain(); kuru.gain.value = 0.85;
      n.girdi.connect(lp3);
      lp3.connect(kuru); kuru.connect(n.kazanc);
      lp3.connect(gec); gec.connect(donguLp); donguLp.connect(geri); geri.connect(gec);
      gec.connect(islak); islak.connect(n.kazanc);
      n.filtreler.push(gec, donguLp, geri, islak, kuru);
    } else {
      n.girdi.connect(n.kazanc);
    }
    if (ilk) sonFiltre[id] = ad;
  }

  /* ---------- üretilmiş sesler ---------- */
  function gurultuTamponu() {
    var len = Math.floor(ctx.sampleRate * 2);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
  function env(cik, tepe, suru, bas) {
    var g = ctx.createGain();
    var t = bas === undefined ? ctx.currentTime : bas;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(tepe, 0.0002), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + suru);
    g.connect(cik);
    return g;
  }
  /* Müzik: akor döngüsü (Am–F–C–G), yarım-dalga pedi */
  function uretMuzik(tohum, cik) {
    var koker = [110, 87.31, 130.81, 98]; /* A2 F2 C3 G2 kökleri */
    var araliklar = [[1, 1.1892, 1.4983, 2], [1, 1.2599, 1.4983, 1.7818], [1, 1.2599, 1.4983, 2], [1, 1.2599, 1.4983, 1.7818]];
    var kaydir = Math.pow(2, ((tohum % 5) - 2) / 12);
    var pad = ctx.createGain(); pad.gain.value = 0.9;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 950;
    pad.connect(lp); lp.connect(cik);
    var durdu = false, akorTimer = null;
    var calan = [];
    function akorKur(i) {
      var g = ctx.createGain(); g.gain.value = 0.0001;
      g.connect(pad);
      var kay = [];
      araliklar[i].forEach(function (o) {
        var f = koker[i] * 2 * o * kaydir;
        [0, 5].forEach(function (det) {
          var os = ctx.createOscillator(); os.type = 'triangle'; os.frequency.value = f; os.detune.value = det;
          os.connect(g); os.start(); kay.push(os);
        });
      });
      g.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 1.1);
      return { g: g, oscs: kay };
    }
    var idx = Math.abs(tohum) % 4;
    var ilkAkor = akorKur(idx); calan.push(ilkAkor);
    var onceki = ilkAkor;
    akorTimer = setInterval(function () {
      if (durdu) return;
      idx = (idx + 1) % 4;
      var yeni = akorKur(idx); calan.push(yeni);
      var eski = onceki; onceki = yeni;
      var t = ctx.currentTime;
      eski.g.gain.cancelScheduledValues(t);
      eski.g.gain.setValueAtTime(Math.max(eski.g.gain.value, 0.0001), t);
      eski.g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      setTimeout(function () { eski.oscs.forEach(function (o) { try { o.stop(); } catch (e) { } }); try { eski.g.disconnect(); } catch (e) { } }, 1550);
    }, 2800);
    return {
      dur: function (fade) {
        durdu = true;
        clearInterval(akorTimer);
        var t = ctx.currentTime;
        pad.gain.setTargetAtTime(0.0001, t, Math.max(0.05, (fade || 0.3) / 3));
        setTimeout(function () {
          calan.forEach(function (a) { a.oscs.forEach(function (o) { try { o.stop(); } catch (e) { } }); });
          try { pad.disconnect(); } catch (e) { }
        }, ((fade || 0.3) + 0.25) * 1000);
      }
    };
  }
  /* Ortam yatağı: yağmur / dalga / yumuşak gürültü */
  function uretOrtam(varlik, cik) {
    var ad = String((varlik && varlik.name) || '').toLocaleLowerCase('tr');
    var tohum = varlik && typeof varlik.seed === 'number' ? varlik.seed : hashStr(ad);
    var src = ctx.createBufferSource(); src.buffer = gurultuTamponu(); src.loop = true;
    var fil = ctx.createBiquadFilter();
    var kaz = ctx.createGain(); kaz.gain.value = 0.4;
    var lfo = null, lfoG = null, yurume = null;
    if (ad.indexOf('dalga') >= 0 || ad.indexOf('deniz') >= 0) {
      fil.type = 'lowpass'; fil.frequency.value = 380 + (tohum % 7) * 30;
      lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.09;
      lfoG = ctx.createGain(); lfoG.gain.value = 0.22;
      kaz.gain.value = 0.38;
      lfo.connect(lfoG); lfoG.connect(kaz.gain); lfo.start();
    } else if (ad.indexOf('yagmur') >= 0 || ad.indexOf('yağmur') >= 0) {
      fil.type = 'lowpass'; fil.frequency.value = 1300;
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320;
      src.connect(hp); hp.connect(fil);
      yurume = setInterval(function () { kaz.gain.setTargetAtTime(0.32 + Math.random() * 0.2, ctx.currentTime, 0.5); }, 600);
    } else {
      fil.type = 'lowpass'; fil.frequency.value = 700 + (tohum % 5) * 90;
      lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.06;
      lfoG = ctx.createGain(); lfoG.gain.value = 0.14;
      kaz.gain.value = 0.34;
      lfo.connect(lfoG); lfoG.connect(kaz.gain); lfo.start();
    }
    src.connect(fil); fil.connect(kaz); kaz.connect(cik); src.start();
    return {
      dur: function (fade) {
        if (yurume) clearInterval(yurume);
        kaz.gain.setTargetAtTime(0.0001, ctx.currentTime, Math.max(0.05, (fade || 0.3) / 3));
        setTimeout(function () {
          try { src.stop(); } catch (e) { }
          if (lfo) { try { lfo.stop(); } catch (e) { } }
          try { kaz.disconnect(); } catch (e) { }
        }, ((fade || 0.3) + 0.25) * 1000);
      }
    };
  }
  /* Kısa efekt / arayüz tıkı */
  function uretEfekt(varlik, cik, kanal) {
    var tohum = varlik && typeof varlik.seed === 'number' ? varlik.seed : hashStr((varlik && varlik.name) || kanal);
    var tip = kanal === 'ui' ? 2 : (Math.abs(tohum) % 3);
    var t = ctx.currentTime;
    if (tip === 2) {
      var os = ctx.createOscillator(); os.type = 'square'; os.frequency.value = 1350 + (tohum % 5) * 60;
      var g = env(cik, 0.16, 0.05, t); os.connect(g); os.start(t); os.stop(t + 0.07);
      os.onended = function () { try { g.disconnect(); } catch (e) { } };
    } else if (tip === 1) {
      var src = ctx.createBufferSource(); src.buffer = gurultuTamponu();
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600 + (Math.abs(tohum) * 97) % 1800; bp.Q.value = 1.1;
      var g2 = env(cik, 0.4, 0.16, t); src.connect(bp); bp.connect(g2); src.start(t); src.stop(t + 0.2);
      src.onended = function () { try { g2.disconnect(); } catch (e) { } };
    } else {
      var os2 = ctx.createOscillator(); os2.type = 'sine'; os2.frequency.value = 240 + (Math.abs(tohum) * 53) % 520;
      var g3 = env(cik, 0.38, 0.32, t); os2.connect(g3); os2.start(t); os2.stop(t + 0.4);
      os2.onended = function () { try { g3.disconnect(); } catch (e) { } };
    }
    return { dur: function () { } };
  }
  /* Seslendirme benzetimi: dosyası olmayan kayıt için kısa biçimli tonlar */
  function uretSes(varlik, cik, opts) {
    opts = opts || {};
    var tohum = varlik && typeof varlik.seed === 'number' ? varlik.seed : hashStr((varlik && varlik.name) || 'ses');
    var temel = typeof opts.ton === 'number' ? opts.ton : 105 + (Math.abs(tohum) % 5) * 16;
    var metin = String(opts.metin || '');
    var adet = Math.round(clamp(metin.length / 3, 5, 34)) || 10;
    if (!metin) adet = 10;
    var oscs = [];
    var t0 = ctx.currentTime + 0.02;
    for (var i = 0; i < adet; i++) {
      var bas = t0 + i * 0.09;
      var os = ctx.createOscillator(); os.type = 'triangle';
      os.frequency.value = temel * (0.9 + Math.random() * 0.28);
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 450 + Math.random() * 300; bp.Q.value = 1.1;
      var g = env(cik, 0.2, 0.075, bas);
      os.connect(bp); bp.connect(g);
      os.connect(g); /* temel ton doğrudan da duyulsun */
      os.start(bas); os.stop(bas + 0.1);
      (function (o, gn) { o.onended = function () { try { gn.disconnect(); } catch (e) { } }; })(os, g);
      oscs.push(os);
    }
    return {
      dur: function () { oscs.forEach(function (o) { try { o.stop(); } catch (e) { } }); }
    };
  }

  /* ---------- oynatma çekirdeği ---------- */
  function kaynakIp(deger, kanal, opts) {
    /* deger: varlık nesnesi ya da null; opts: {loop, vol, fadeIn, metin, ton} */
    if (!ensure()) return null;
    kazanclariUygula(true);
    var n = chNodes[kanal]; if (!n) return null;
    var g = ctx.createGain();
    g.gain.value = 0.0001;
    g.connect(n.girdi);
    var hedef = clamp(typeof opts.vol === 'number' ? opts.vol : 1, 0, 1.5);
    var t = ctx.currentTime;
    if (opts.fadeIn && opts.fadeIn > 0) g.gain.setTargetAtTime(hedef, t, Math.max(0.03, opts.fadeIn / 3));
    else g.gain.setValueAtTime(hedef, t);
    var iptalEdildi = false;
    var uret = null;
    var dosyaKaynak = null;
    if (deger && deger.url) {
      var anahtar = deger.id || deger.url;
      var soz = bufferCache[anahtar];
      if (!soz) {
        soz = fetch(deger.url).then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return ctx.decodeAudioData(ab); });
        bufferCache[anahtar] = soz;
      }
      soz.then(function (buf) {
        if (iptalEdildi || !ctx) return;
        var src = ctx.createBufferSource(); src.buffer = buf; src.loop = !!opts.loop;
        src.connect(g); src.start();
        dosyaKaynak = src;
      }).catch(function () {
        if (iptalEdildi) return;
        uret = kanal === 'music' ? uretMuzik(deger.seed || 3, g) : kanal === 'ambient' ? uretOrtam(deger, g) : kanal === 'voice' ? uretSes(deger, g, opts) : uretEfekt(deger, g, kanal);
      });
    } else if (kanal === 'music') uret = uretMuzik(deger && typeof deger.seed === 'number' ? deger.seed : 3, g);
    else if (kanal === 'ambient') uret = uretOrtam(deger, g);
    else if (kanal === 'voice') uret = uretSes(deger, g, opts);
    else uret = uretEfekt(deger, g, kanal);
    if (kanal !== 'music' && kanal !== 'ambient' && !opts.loop) {
      /* tek seferlik sesler bitince tutaç düşer */
      var sureMs = kanal === 'voice' ? 3400 : 700;
      setTimeout(function () { kayitSil(kanal, tutac); }, sureMs);
    }
    var tutac = {
      kanal: kanal, g: g,
      dur: function (fade) {
        if (iptalEdildi) return;
        iptalEdildi = true;
        var f = typeof fade === 'number' ? fade : 0.25;
        try {
          var tt = ctx.currentTime;
          g.gain.cancelScheduledValues(tt);
          g.gain.setTargetAtTime(0.0001, tt, Math.max(0.02, f / 3));
        } catch (e) { }
        if (uret) { try { uret.dur(f); } catch (e) { } }
        if (dosyaKaynak) { var ds = dosyaKaynak; setTimeout(function () { try { ds.stop(); } catch (e) { } }, f * 1000 + 120); }
        setTimeout(function () { try { g.disconnect(); } catch (e) { } }, f * 1000 + 350);
        kayitSil(kanal, tutac);
      }
    };
    kayitEkle(kanal, tutac);
    return tutac;
  }
  function kayitEkle(kanal, t) {
    if (!aktif[kanal]) aktif[kanal] = {};
    aktif[kanal][Math.random().toString(36).slice(2)] = t;
    t._k = Object.keys(aktif[kanal]).pop();
  }
  function kayitSil(kanal, t) {
    if (!aktif[kanal] || !t || !t._k) return;
    delete aktif[kanal][t._k];
  }
  function kanalDurdur(kanal, fade) {
    if (!aktif[kanal]) return;
    Object.keys(aktif[kanal]).slice().forEach(function (k) { var t = aktif[kanal][k]; if (t) t.dur(fade); });
  }
  function bastirmaGuncelle(acildi) {
    duckAktif = Math.max(0, duckAktif + (acildi ? 1 : -1));
    if (duckAktif > 2) duckAktif = 2;
    sevImza = ''; /* bir sonraki turda kazançlar yenilenir */
    kazanclariUygula(true);
  }

  function cal(spec, kanal, opts) {
    opts = opts || {};
    var v = null;
    if (spec && typeof spec === 'object') {
      v = spec.asset ? varlikBul(spec.asset) : (spec.name || spec.id ? varlikBul(spec.id || spec.name) : spec);
      if (!kanal) kanal = KANAL_ESLE[spec.channel] || KANAL_ESLE[spec.kind] || null;
      if (typeof spec.vol === 'number' && opts.vol === undefined) opts.vol = spec.vol / 100;
      if (spec.loop && opts.loop === undefined) opts.loop = spec.loop;
      if (spec.fadeIn && opts.fadeIn === undefined) opts.fadeIn = Number(spec.fadeIn) || 0;
    } else if (spec) v = varlikBul(spec);
    if (!kanal) kanal = v && v.kind === 'music' ? 'music' : 'sfx';
    kanal = KANAL_ESLE[kanal] || kanal;
    if (KANALLAR.indexOf(kanal) < 0) kanal = 'sfx';
    /* B3 müzik odası ile aynı parçayı ikinci kez başlatma */
    if (kanal === 'music' && yataklar.music && v && yataklar.music.anahtar === (v.id || v.name)) return yataklar.music.tutac;
    var tutac = kaynakIp(v, kanal, opts);
    if (tutac && opts.bastir) {
      bastirmaGuncelle(true);
      var eskiDur = tutac.dur;
      tutac.dur = function (fade) { bastirmaGuncelle(false); return eskiDur(fade); };
    }
    return tutac;
  }
  function dur(kanal, fade) {
    fade = typeof fade === 'number' ? fade : 0.4;
    if (kanal === 'music') { yatakDurdur('music', fade); }
    else if (kanal === 'ambient') { yatakDurdur('ambient', fade); }
    kanalDurdur(kanal, fade);
    if (onizleme[kanal]) onizlemeDurdur(kanal);
  }
  function durdur(fade) {
    fade = typeof fade === 'number' ? fade : 0.3;
    yatakDurdur('music', fade); yatakDurdur('ambient', fade);
    KANALLAR.forEach(function (k) { kanalDurdur(k, fade); if (onizleme[k]) onizlemeDurdur(k); });
    if (sesHandle) { try { sesHandle.dur(fade); } catch (e) { } sesHandle = null; }
    duckAktif = 0;
  }
  function seviye(kanal) {
    if (!ctx) return { tepe: 0, rms: 0 };
    var n = chNodes[kanal]; if (!n) return { tepe: 0, rms: 0 };
    var buf = new Float32Array(n.analiz.fftSize);
    try { n.analiz.getFloatTimeDomainData(buf); } catch (e) { return { tepe: 0, rms: 0 }; }
    var tepe = 0, kare = 0;
    for (var i = 0; i < buf.length; i++) { var a = Math.abs(buf[i]); if (a > tepe) tepe = a; kare += buf[i] * buf[i]; }
    var onceki = tepeTut[kanal] || 0;
    var gorunen = Math.max(tepe, onceki * 0.94);
    tepeTut[kanal] = gorunen;
    return { tepe: gorunen, rms: Math.sqrt(kare / buf.length) };
  }

  /* ---------- sahne yatakları (müzik + iki ortam yatağı) ---------- */
  function compKanal(c, obj) {
    var ham = c.channel || c.kind;
    var m = ham ? KANAL_ESLE[String(ham).toLocaleLowerCase('tr')] : null;
    var v = c.asset ? varlikBul(c.asset) : null;
    if (m === 'music') return 'music';
    if (v && v.kind === 'music' && m !== 'ambient') return 'music';
    if (m === 'ambient') return 'ambient';
    /* Döngülü ve bir üst nesnenin altında duran ses, kanal yazılmasa da ortam yatağıdır
       (örnek: Atmosfer altındaki yağmur/dalga). A3 varsayılanı 'efekt' damgalasa da böyledir. */
    if (c.loop && obj && (obj.parent || /atmosfer|ortam/i.test(obj.name || ''))) return 'ambient';
    if (m) return m;
    return 'sfx';
  }
  function gizliMi(o, harita) {
    var p = o;
    while (p) { if (p.hidden) return true; p = p.parent ? harita[p.parent] : null; }
    return false;
  }
  function sahneSessleri(sid) {
    var muzik = null, ortamlar = [];
    var s0 = SAl();
    var sc = sid && typeof sid === 'object' ? sid : (s0 && s0.scenes ? s0.scenes[sid] : null);
    if (!sc) return { muzik: null, ortamlar: ortamlar };
    var harita = {};
    (sc.objs || []).forEach(function (o) { harita[o.id] = o; });
    function tara(comps, obj) {
      (comps || []).forEach(function (c) {
        if (c.t !== 'ses') return;
        if (obj && gizliMi(obj, harita)) return;
        var kanal2 = compKanal(c, obj);
        var v = c.asset ? varlikBul(c.asset) : null;
        var def = {
          varlik: v, vol: (typeof c.vol === 'number' ? c.vol : 80) / 100,
          loop: c.loop === true, fadeIn: Number(c.fadeIn) || 0, fadeOut: Number(c.fadeOut) || 0,
          anahtar: 'ses:' + (v ? (v.id || v.name) : (c.kind || c.channel || 'bos'))
        };
        if (kanal2 === 'music' && !muzik && v) muzik = def;
        else if (kanal2 === 'ambient' && v && ortamlar.length < 2) ortamlar.push(def);
      });
    }
    tara(sc.comps, null);
    var objs = sc.objs || [];
    guvenli(function () {
      if (typeof ensureObjs === 'function' && typeof sid === 'string') {
        var eo = ensureObjs(sid);
        if (Array.isArray(eo) && eo.length) objs = eo;
      }
    });
    objs.forEach(function (o) { tara(o.comps, o); });
    if (!muzik && sc.music) {
      var mv = varlikBul(sc.music);
      if (mv) muzik = { varlik: mv, vol: 0.8, loop: true, fadeIn: 0, fadeOut: 0, anahtar: 'ses:' + (mv.id || mv.name) };
    }
    return { muzik: muzik, ortamlar: ortamlar };
  }
  function yatakBaslat(def, kanal, fadeIn) {
    if (!def) return null;
    var fi = def.fadeIn > 0 ? def.fadeIn : fadeIn;
    var t = kaynakIp(def.varlik, kanal, { loop: def.loop !== false, vol: def.vol, fadeIn: fi });
    if (!t) return null;
    return { anahtar: def.anahtar, tutac: t, def: def };
  }
  function yatakDurdur(kanal, fade) {
    if (kanal === 'music' && yataklar.music) {
      var e = yataklar.music; yataklar.music = null;
      var f = e.def && e.def.fadeOut > 0 ? e.def.fadeOut : fade;
      try { e.tutac.dur(f); } catch (err) { }
    } else if (kanal === 'ambient') {
      var liste = yataklar.ambient; yataklar.ambient = [];
      liste.forEach(function (e) {
        var f2 = e.def && e.def.fadeOut > 0 ? e.def.fadeOut : fade;
        try { e.tutac.dur(f2); } catch (err) { }
      });
    }
  }
  function yataklariKur(sid) {
    var s = SAl(); if (!s || !s.scenes || !s.scenes[sid]) return;
    var sc = s.scenes[sid];
    var hedef = sahneSessleri(sid);
    var anahtarSimdi = (yataklar.music ? yataklar.music.anahtar : '-') + '|' + yataklar.ambient.map(function (e) { return e.anahtar; }).join('+');
    var anahtarHedef = (hedef.muzik ? hedef.muzik.anahtar : '-') + '|' + hedef.ortamlar.map(function (d) { return d.anahtar; }).join('+');
    if (anahtarSimdi === anahtarHedef && (yataklar.music || yataklar.ambient.length)) return;
    var tur = sc.musicGecis || ((s.sesAyar || {}).varsayilanGecis || 'capraz');
    if (!ensure() && !ctx) return;
    if (tur === 'aninda') {
      yatakDurdur('music', 0.05); yatakDurdur('ambient', 0.05);
      if (hedef.muzik) yataklar.music = yatakBaslat(hedef.muzik, 'music', 0);
      yataklar.ambient = hedef.ortamlar.map(function (d) { return yatakBaslat(d, 'ambient', 0); }).filter(Boolean);
    } else if (tur === 'solma') {
      yatakDurdur('music', 0.9); yatakDurdur('ambient', 0.9);
      if (hedef.muzik) yataklar.music = yatakBaslat(hedef.muzik, 'music', 0.9);
      yataklar.ambient = hedef.ortamlar.map(function (d) { return yatakBaslat(d, 'ambient', 0.9); }).filter(Boolean);
    } else { /* çapraz */
      var eskiM = yataklar.music, eskiA = yataklar.ambient;
      yataklar.music = null; yataklar.ambient = [];
      if (hedef.muzik) yataklar.music = yatakBaslat(hedef.muzik, 'music', 1.4);
      yataklar.ambient = hedef.ortamlar.map(function (d) { return yatakBaslat(d, 'ambient', 1.4); }).filter(Boolean);
      if (eskiM) { try { eskiM.tutac.dur(eskiM.def && eskiM.def.fadeOut > 0 ? eskiM.def.fadeOut : 1.4); } catch (e) { } }
      eskiA.forEach(function (e) { try { e.tutac.dur(e.def && e.def.fadeOut > 0 ? e.def.fadeOut : 1.4); } catch (err) { } });
    }
  }

  /* ---------- konuşma: blip + seslendirme ---------- */
  function karakterSesi(cid) {
    var s = SAl();
    var ch = s && s.characters ? s.characters[cid] : null;
    var v = ch && ch.ses && typeof ch.ses === 'object' ? ch.ses : {};
    var ton = typeof v.ton === 'number' ? v.ton : 150 + (hashStr(cid + (ch ? ch.name : '')) % 13) * 12;
    return {
      acik: v.acik !== false,
      ton: clamp(ton, 60, 900),
      hiz: clamp(typeof v.hiz === 'number' ? v.hiz : 1, 0.4, 2.5)
    };
  }
  function blip(cid, tonOvr) {
    if (!ensure()) return;
    var ses = karakterSesi(cid);
    var ton = typeof tonOvr === 'number' ? tonOvr : ses.ton * (0.94 + Math.random() * 0.12);
    var n = chNodes.ui; if (!n) return;
    var t = ctx.currentTime;
    var os = ctx.createOscillator(); os.type = 'triangle'; os.frequency.value = ton;
    var g = env(n.girdi, 0.14, 0.045, t);
    os.connect(g); os.start(t); os.stop(t + 0.06);
    os.onended = function () { try { g.disconnect(); } catch (e) { } };
  }
  function blipDene(cid) {
    var ses = karakterSesi(cid);
    var adet = 5, i = 0;
    if (!ensure()) return;
    var iv = setInterval(function () {
      blip(cid, ses.ton * (0.94 + Math.random() * 0.12));
      if (++i >= adet) clearInterval(iv);
    }, Math.max(90, 320 / ses.hiz));
    blip(cid);
  }
  var sonBlipAdim = {};
  function harfteBlip(n, b) {
    if (!b || b.t !== 'line' || !b.who) return;
    var ses = karakterSesi(b.who);
    if (!ses.acik) { delete sonBlipAdim[b.id]; return; }
    var adimBuyuk = Math.max(1, Math.round(3 / ses.hiz));
    var adim = Math.floor(Number(n) / adimBuyuk);
    if (sonBlipAdim[b.id] === adim) return;
    sonBlipAdim[b.id] = adim;
    var harf = String(b.text || '')[Number(n) - 1] || '';
    if (/[\s.,!?;:'"«»()\-—…]/.test(harf)) return;
    blip(b.who);
  }
  function seslendir(b, opts) {
    opts = opts || {};
    if (sesHandle) { try { sesHandle.dur(0.12); } catch (e) { } sesHandle = null; }
    if (!b || b.t !== 'line') return null;
    var s = SAl();
    var v = null;
    var dur2 = s && s.voices ? s.voices[b.id] : null;
    if (b.ses) v = varlikBul(b.ses);
    if (!v && dur2 && dur2.status === 'hazir' && dur2.file) v = { name: dur2.file, seed: hashStr(dur2.file) };
    if (!v && !opts.zorla) return null;
    var chSes = karakterSesi(b.who);
    sesHandle = kaynakIp(v, 'voice', { vol: 1, metin: b.text, ton: Math.max(90, Math.round(chSes.ton * 0.62)) });
    if (sesHandle) {
      bastirmaGuncelle(true);
      var eski = sesHandle;
      var birakildi = false;
      var birak = function () { if (!birakildi) { birakildi = true; bastirmaGuncelle(false); if (sesHandle === eski) sesHandle = null; } };
      var eskiDur = eski.dur;
      eski.dur = function (fade) { birak(); return eskiDur(fade); };
      setTimeout(birak, 3600);
    }
    return sesHandle;
  }

  /* ---------- mikser önizleme ---------- */
  function onizlemeBaslat(kanal) {
    ensure();
    if (kanal === 'music') onizleme[kanal] = { tutac: kaynakIp(null, 'music', { loop: true, vol: 1, fadeIn: 0.6 }) };
    else if (kanal === 'ambient') onizleme[kanal] = { tutac: kaynakIp(null, 'ambient', { loop: true, vol: 1, fadeIn: 0.6 }) };
    else if (kanal === 'sfx') { kaynakIp({ name: 'onizleme-sfx', seed: 9 }, 'sfx', {}); onizleme[kanal] = { zamanlayici: setInterval(function () { kaynakIp({ name: 'onizleme-sfx', seed: 9 }, 'sfx', {}); }, 750) }; }
    else if (kanal === 'ui') { kaynakIp(null, 'ui', {}); onizleme[kanal] = { zamanlayici: setInterval(function () { kaynakIp(null, 'ui', {}); }, 520) }; }
    else if (kanal === 'voice') {
      kaynakIp({ name: 'onizleme.ogg', seed: 11 }, 'voice', { metin: 'Merhaba, bu bir önizlemedir.' });
      onizleme[kanal] = { zamanlayici: setInterval(function () { kaynakIp({ name: 'onizleme.ogg', seed: 11 }, 'voice', { metin: 'Merhaba, bu bir önizlemedir.' }); }, 2600) };
    }
    var oniz = onizleme[kanal];
    if (oniz && oniz.tutac && !oniz.tutac._onizlemeSarildi) {
      var eskiDur = oniz.tutac.dur;
      oniz.tutac._onizlemeSarildi = true;
      oniz.tutac.dur = function () {
        var sonuc = eskiDur.apply(this, arguments);
        if (onizleme[kanal] === oniz) { delete onizleme[kanal]; onizlemeDugmeleri(); }
        return sonuc;
      };
    }
    onizlemeDugmeleri();
  }
  function onizlemeDurdur(kanal) {
    var o = onizleme[kanal]; if (!o) return;
    if (o.zamanlayici) clearInterval(o.zamanlayici);
    if (o.tutac) { try { o.tutac.dur(0.25); } catch (e) { } }
    delete onizleme[kanal];
    onizlemeDugmeleri();
  }
  function onizlemeCaliyor(kanal) { return !!onizleme[kanal]; }
  function onizlemeDugmeleri() {
    guvenli(function () {
      document.querySelectorAll('[data-a="sesOnizle"]').forEach(function (el) {
        el.textContent = onizlemeCaliyor(el.dataset.id) ? 'Durdur' : 'Önizle';
      });
    });
  }
  function onizle(kanal) {
    if (onizleme[kanal]) onizlemeDurdur(kanal);
    else onizlemeBaslat(kanal);
  }

  /* ---------- denetçi yardımları ---------- */
  function secenekHtml(liste, secili, degisken) {
    return liste.map(function (o) {
      return '<option value="' + escH(o[0]) + '"' + (String(secili || '') === String(o[0]) ? ' selected' : '') + '>' + escH(o[1]) + '</option>';
    }).join('');
  }
  function karakterAyarla(cid, k, v) {
    var s = SAl(); if (!s || !s.characters || !s.characters[cid]) return;
    mutYap('Konuşma sesi', function () {
      var ch = s.characters[cid];
      if (!ch.ses || typeof ch.ses !== 'object') ch.ses = {};
      if (k === 'ton') v = clampV(v, 60, 900);
      if (k === 'hiz') v = clampV(v, 0.4, 2.5);
      ch.ses[k] = v;
    });
  }
  function satirAyarla(bid, assetId) {
    var b = blokBul(bid); if (!b) return;
    mutYap('Satır sesi', function () { if (assetId) b.ses = assetId; else delete b.ses; });
  }
  function sahneGecisAyarla(sid, v) {
    var s = SAl(); if (!s || !s.scenes || !s.scenes[sid]) return;
    mutYap('Müzik geçişi', function () { if (v) s.scenes[sid].musicGecis = v; else delete s.scenes[sid].musicGecis; });
  }
  function filtreAyarla(id, v) {
    var s = SAl(); if (!s) return;
    var ch = kanalVerisi(id);
    mutYap('Kanal filtresi', function () { if (ch) ch.filtre = v; });
    sevImza = '';
  }
  function egriAyarla(id, v) {
    var s = SAl(); if (!s) return;
    var ch = kanalVerisi(id);
    mutYap('Kanal eğrisi', function () { if (ch) ch.egri = v; });
    sevImza = '';
  }
  function bastirmaAyarla(acik) {
    var s = SAl(); if (!s) return;
    sesAyarDuzelt(s);
    mutYap('Ses bastırma', function () { s.sesAyar.bastirma = !!acik; });
    sevImza = '';
    kazanclariUygula(true);
  }
  function blipBolumHtml(cid, ch) {
    var ses = karakterSesi(cid);
    return '<div class="ses-bol"><span class="lab">Konuşma sesi</span>'
      + '<div class="comp-sw"><span>Blip sesi</span><span class="fld-hd-r">'
      + '<button type="button" class="sw' + (ses.acik ? ' on' : '') + '" role="switch" aria-checked="' + ses.acik + '" aria-label="Konuşma sesi" data-tur="karakter-blip-acik" onclick="ROWL.ses.karakterAyarla(\'' + escH(cid) + '\',\'acik\',' + (!ses.acik) + ')"></button></span></div>'
      + '<label><span class="lab">Perde (Hz)</span><input class="field" type="number" min="60" max="900" step="5" value="' + ses.ton + '" data-tur="karakter-blip-ton" onchange="ROWL.ses.karakterAyarla(\'' + escH(cid) + '\',\'ton\',+this.value)"></label>'
      + '<label><span class="lab">Hız</span><input class="field" type="number" min="0.4" max="2.5" step="0.1" value="' + ses.hiz + '" data-tur="karakter-blip-hiz" onchange="ROWL.ses.karakterAyarla(\'' + escH(cid) + '\',\'hiz\',+this.value)"></label>'
      + '<button type="button" class="b sec" data-a="sesBlipDeneme" data-c="' + escH(cid) + '" data-tur="karakter-blip-deneme">' + (typeof ic === 'function' ? ic('play', 12) : '') + 'Dene</button>'
      + '<div class="cap">Yazılırken her harf grubunda kısa bir ses çıkar. ' + escH(ch && ch.name ? ch.name : '') + ' konuşurken duyulur.</div></div>';
  }
  function clampV(v, a, b) { v = Number(v); if (isNaN(v)) return a; return Math.max(a, Math.min(b, v)); }

  /* ---------- kancalar ---------- */
  if (typeof R.kanca === 'function') {
    R.kanca('sahneGiris', function (sid) { guvenli(function () { yataklariKur(sid); }); });
    R.kanca('satir', function (b) {
      guvenli(function () {
        if (b && b.t === 'line') seslendir(b);
        else if (sesHandle) { try { sesHandle.dur(0.15); } catch (e) { } }
      });
    });
    R.kanca('harf', function (n, b) { guvenli(function () { harfteBlip(n, b); }); });
    R.kanca('gecmisSatir', function (b) {
      var s = SAl();
      var hazir = b && b.t === 'line' && (b.ses || (s && s.voices && s.voices[b.id] && s.voices[b.id].status === 'hazir'));
      return hazir ? '<button type="button" class="b sec ses-gecmis-btn" data-a="sesGecmisDinle" data-b="' + escH(b.id) + '" aria-label="Satır sesini dinle">Dinle</button>' : '';
    });
    R.kanca('cizim', function (g, OY) {
      guvenli(function () {
        if (!g || !OY || OY.screen !== 'log') return;
        var satirlar = g.querySelectorAll('.oy-log-row');
        if (!satirlar.length) return;
        var gorulen = [];
        try {
          (OY.hist || []).concat([JSON.stringify(OY.st || {})]).forEach(function (j) {
            var x = JSON.parse(j);
            if (x && x.last && gorulen.indexOf(x.last) < 0) gorulen.push(x.last);
          });
        } catch (e) { }
        var ids = gorulen.slice(-14);
        satirlar.forEach(function (row, i) {
          if (row.querySelector('[data-a="sesGecmisDinle"]')) return; /* A1 kendi düğmesini koyduysa dokunma */
          var bid = ids[i];
          var b = bid ? blokBul(bid) : null;
          if (!b || b.t !== 'line') return;
          var s2 = SAl();
          if (!b.ses && !(s2 && s2.voices && s2.voices[b.id] && s2.voices[b.id].status === 'hazir')) return;
          var btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'b sec ses-gecmis-btn';
          btn.setAttribute('data-a', 'sesGecmisDinle'); btn.setAttribute('data-b', b.id);
          btn.setAttribute('aria-label', 'Satır sesini dinle');
          btn.textContent = 'Dinle';
          row.appendChild(btn);
        });
      });
    });
    R.kanca('satirDenetci', function (b) {
      if (!b || b.t !== 'line') return '';
      var s = SAl();
      var sesler = artiListe().filter(function (a) { return a.kind === 'sound' || a.kind === 'music' || a.url; });
      var durum = s && s.voices ? s.voices[b.id] : null;
      var durumMetin = durum && durum.status === 'hazir' ? 'Kayıt hazır' + (durum.file ? ': ' + durum.file : '') : durum && durum.status === 'taslak' ? 'Taslak kayıt var' : 'Kayıt yok';
      var dinlenebilir = !!(b.ses || (durum && durum.status === 'hazir'));
      var micVar = guvenli(function () { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }, false);
      return '<div class="ses-bol"><span class="lab">Seslendirme</span>'
        + '<label><span class="lab">Ses dosyası</span><select class="field" data-tur="satir-ses-dosyasi" onchange="ROWL.ses.satirAyarla(\'' + escH(b.id) + '\',this.value)">'
        + '<option value="">Otomatik (kayıt durumu)</option>'
        + sesler.map(function (a) { return '<option value="' + escH(a.id) + '"' + (b.ses === a.id ? ' selected' : '') + '>' + escH(a.name) + '</option>'; }).join('')
        + '</select></label>'
        + '<div class="cap">' + escH(durumMetin) + '</div>'
        + '<div class="ses-satir-duzen">'
        + (dinlenebilir ? '<button type="button" class="b sec" data-a="sesSatirDinle" data-b="' + escH(b.id) + '" data-tur="satir-ses-dinle">' + (typeof ic === 'function' ? ic('play', 12) : '') + 'Dinle</button>' : '')
        + '<button type="button" class="b sec" data-a="sesDosyaSec" data-b="' + escH(b.id) + '" data-tur="satir-ses-dosya">Dosya seç</button>'
        + (micVar ? '<button type="button" class="b sec" data-a="sesKayit" data-b="' + escH(b.id) + '" data-tur="satir-ses-kayit">Mikrofonla kaydet</button>' : '')
        + '<input type="file" class="ses-satir-dosya" data-b="' + escH(b.id) + '" accept="audio/*" hidden>'
        + '</div>'
        + '<div class="cap">Dosyası olmayan ses, oyunda kısa üretilmiş sesle çalınır. Varlıklar’dan da ses ekleyebilirsin.</div></div>';
    });
    R.kanca('sahneDenetci', function (sid) {
      var s = SAl(); if (!s || !s.scenes || !s.scenes[sid]) return '';
      var sc = s.scenes[sid];
      var hedef = sahneSessleri(sid);
      var muzAd = hedef.muzik && hedef.muzik.varlik ? hedef.muzik.varlik.name : 'yok';
      var ortAd = hedef.ortamlar.length ? hedef.ortamlar.map(function (d) { return d.varlik ? d.varlik.name : '?'; }).join(' + ') : 'yok';
      return '<div class="ses-bol"><span class="lab">Müzik geçişi</span>'
        + '<label><span class="lab">Sahneye girişte</span><select class="field" data-tur="sahne-muzik-gecisi" onchange="ROWL.ses.sahneGecisAyarla(\'' + escH(sid) + '\',this.value)">'
        + secenekHtml(GECISLER, sc.musicGecis || '', null)
        + '</select></label>'
        + '<div class="cap">Müzik: ' + escH(muzAd) + ' · Ortam yatakları: ' + escH(ortAd) + '</div></div>';
    });
    R.kanca('karakterDenetci', function (cid) {
      var s = SAl();
      var ch = s && s.characters ? s.characters[cid] : null;
      if (!ch) return '';
      return blipBolumHtml(cid, ch);
    });
  }

  /* Konuşma sesi paneli (karakterDenetci kancası A4 ekleyene dek kendi alanında çalışsın) */
  if (typeof R.panel === 'function') {
    R.panel({
      id: 'konusma-sesi',
      ad: 'Konuşma sesi',
      ikon: 'talk',
      kipler: ['yaz', 'akis', 'sahne'],
      ciz: function () {
        var s = SAl();
        var chars = s && s.characters ? Object.keys(s.characters) : [];
        return '<div class="p2-wrap" data-tur="konusma-sesi-paneli"><div class="p2-scroll ses-panel">'
          + (chars.length ? chars.map(function (cid) {
              var ch = s.characters[cid];
              return '<div class="ses-chrow"><div class="ses-chrow-hd"><span style="font-weight:500;font-size:12.5px">' + escH(ch.name || cid) + '</span></div>' + blipBolumHtml(cid, ch) + '</div>';
            }).join('') : '<div class="cap" style="padding:12px">Henüz karakter yok.</div>')
          + '</div><div class="p2-foot"><span class="cap">Prototipte benzetim: konuşma sesi üretilir; gerçek kayıt dosyası satırdan bağlanır.</span></div></div>';
      }
    });
  }

  /* ---------- satır efekti: ses ---------- */
  var mevcutEfekt = R.efektler && R.efektler.ses ? R.efektler.ses : {};
  R.efektler = R.efektler || {};
  R.efektler.ses = mevcutEfekt;
  R.efektler.ses.uygula = function (fx, b) {
    guvenli(function () {
      var v = fx.asset ? varlikBul(fx.asset) : { name: 'efekt-' + (b && b.id ? b.id : ''), seed: hashStr(b && b.id) };
      cal(v, 'sfx', { vol: (typeof fx.vol === 'number' ? fx.vol : 80) / 100 });
    });
  };

  /* ---------- genel API ---------- */
  R.ses = {
    cal: function (spec, kanal, opts) { return guvenli(function () { return cal(spec, kanal, opts); }, null); },
    dur: function (kanal, fade) { guvenli(function () { dur(kanal, fade); }); },
    durdur: function (fade) { guvenli(function () { durdur(fade); }); },
    hazir: function () { return !!ctx && ctx.state === 'running'; },
    seviye: function (kanal) { return seviye(kanal); },
    yatakSahne: function (sid) { yataklariKur(sid); },
    seslendir: function (b, opts) { return guvenli(function () { return seslendir(b, opts); }, null); },
    blip: function (cid) { guvenli(function () { blip(cid); }); },
    blipDene: function (cid) { guvenli(function () { blipDene(cid); }); },
    onizle: function (kanal) { guvenli(function () { onizle(kanal); }); },
    onizlemeCaliyor: function (kanal) { return onizlemeCaliyor(kanal); },
    karakterAyarla: karakterAyarla,
    satirAyarla: satirAyarla,
    sahneGecisAyarla: sahneGecisAyarla,
    filtreAyarla: filtreAyarla,
    egriAyarla: egriAyarla,
    bastirmaAyarla: bastirmaAyarla,
    kanallar: KANALLAR.slice(),
    filtreler: FILTRELER.slice(),
    egriler: EGRILER.slice(),
    gecisler: GECISLER.slice()
  };

  /* ---------- eylemler (data-a) ---------- */
  function kayitci() { return guvenli(function () { return A; }, null); }
  var kayitDurum = { rec: null, stream: null, bid: null, btn: null };
  function kayitBitir() {
    var k = kayitDurum;
    if (k.stream) { k.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { } }); k.stream = null; }
    if (k.btn) { k.btn.textContent = 'Mikrofonla kaydet'; k.btn = null; }
    k.rec = null;
  }
  function eylemleriBagla() {
    var a = kayitci();
    if (!a) return;
    a.sesOnizle = function (el) { onizle(el.dataset.id); };
    a.sesDurdur = function () { durdur(); toastGoster('Ses durduruldu'); };
    a.sesSatirDinle = function (el) {
      var b = blokBul(el.dataset.b);
      if (b) seslendir(b, { zorla: true });
    };
    a.sesGecmisDinle = a.sesSatirDinle;
    a.sesBlipDeneme = function (el) { blipDene(el.dataset.c); };
    a.sesDosyaSec = function (el) {
      guvenli(function () {
        var inp = document.querySelector('.ses-satir-dosya[data-b="' + el.dataset.b + '"]');
        if (inp) inp.click();
      });
    };
    a.sesKayit = function (el) {
      guvenli(function () {
        if (kayitDurum.rec && kayitDurum.rec.state === 'recording') { kayitDurum.rec.stop(); return; }
        var gUM = navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
        var MR = window.MediaRecorder;
        if (!gUM || !MR) { toastGoster('Mikrofon bu tarayıcıda kullanılamıyor; dosya seçebilirsin'); return; }
        gUM.call(navigator.mediaDevices, { audio: true }).then(function (stream) {
          var rec = new MR(stream);
          var parcalar = [];
          kayitDurum.rec = rec; kayitDurum.stream = stream; kayitDurum.bid = el.dataset.b; kayitDurum.btn = el;
          el.textContent = 'Kaydı bitir';
          rec.ondataavailable = function (e) { if (e.data && e.data.size) parcalar.push(e.data); };
          rec.onstop = function () {
            var bid = kayitDurum.bid;
            var blob = new Blob(parcalar, { type: rec.mimeType || 'audio/webm' });
            kayitBitir();
            var url = URL.createObjectURL(blob);
            var b = blokBul(bid);
            var s = SAl();
            mutYap('Satır kaydı', function () {
              var a2 = { id: (typeof nid === 'function' ? nid('a') : 'a-kayit'), name: 'kayit-' + bid + '.webm', kind: 'sound', url: url, meta: 'Kayıt', seed: 12, scope: 'proje' };
              if (s && Array.isArray(s.assets)) s.assets.unshift(a2);
              if (b) b.ses = a2.id;
            });
            toastGoster('Kayıt satıra bağlandı');
          };
          rec.start();
        }).catch(function () { toastGoster('Mikrofon kullanılamıyor; dosya seçebilirsin'); });
      });
    };
  }
  eylemleriBagla();

  /* Satır ses dosyası içe aktarma (dosya seç) */
  document.addEventListener('change', function (e) {
    var inp = e.target && e.target.closest ? e.target.closest('.ses-satir-dosya') : null;
    if (!inp || !inp.files || !inp.files[0]) return;
    var f = inp.files[0];
    var b = blokBul(inp.dataset.b);
    var s = SAl();
    var url = URL.createObjectURL(f);
    mutYap('Satır sesi dosyası', function () {
      var a2 = { id: (typeof nid === 'function' ? nid('a') : 'a-ses'), name: f.name, kind: 'sound', url: url, meta: 'Ses', seed: f.size % 50, scope: 'proje' };
      if (s && Array.isArray(s.assets)) s.assets.unshift(a2);
      if (b) b.ses = a2.id;
    });
    toastGoster(f.name + ' satıra bağlandı');
    inp.value = '';
  });

  /* Seçim üstü ve tıklama sesi (oyuncu teması) */
  var sonHover = 0;
  function temaSesi(alan) {
    var s = SAl();
    var th = s && s.playerUi && s.playerUi.projectTheme ? s.playerUi.projectTheme : null;
    var ad = th ? th[alan] : null;
    if (!ad) return;
    var v = varlikBul(ad);
    cal(v || { name: ad, seed: hashStr(ad) }, 'ui', { vol: 0.55 });
  }
  document.addEventListener('mouseover', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.opt, .oy-mbtn, .oy-qbtn') : null;
    if (!t) return;
    if (e.relatedTarget && t.contains(e.relatedTarget)) return;
    var simdi = Date.now();
    if (simdi - sonHover < 140) return;
    sonHover = simdi;
    guvenli(function () { temaSesi('hoverSound'); });
  });
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.opt, .oy-mbtn, .oy-qbtn') : null;
    if (!t) return;
    guvenli(function () { temaSesi('clickSound'); });
  });

  /* Ses bağlamını ilk etkileşimde uyandır */
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ad) {
    document.addEventListener(ad, function () {
      guvenli(function () {
        var c = ensure();
        if (c && c.state === 'suspended') c.resume();
      });
    }, { passive: true });
  });

  /* Seviye/filtre değişimlerini ve proje değişimini izle */
  setInterval(function () {
    guvenli(function () {
      var s = SAl(); if (!s) return;
      var ad = s.project && s.project.name ? s.project.name : '';
      if (projeAdi && ad && ad !== projeAdi) {
        durdur(0.15);
        bufferCache = {};
        yataklar.music = null; yataklar.ambient = [];
        sevImza = '';
      }
      projeAdi = ad;
      if (ctx) kazanclariUygula(false);
    });
  }, 300);

  /* VU göstergesi: mikser panelindeki ölçerleri gerçek değerle sür */
  function vuTur() {
    guvenli(function () {
      var olcerler = document.querySelectorAll('[data-ses-vu]');
      if (!olcerler.length) return;
      olcerler.forEach(function (el) {
        var id = el.getAttribute('data-ses-vu');
        var sev = seviye(id);
        var pct = Math.round(clamp(sev.rms * 260 + sev.tepe * 40, 0, 100));
        var bar = el.querySelector('i');
        if (bar) bar.style.width = pct + '%';
        var tepeEl = document.querySelector('[data-ses-tepe="' + id + '"]');
        if (tepeEl && (tepeEl._s === undefined || Math.abs(Date.now() - tepeEl._s) > 240)) {
          tepeEl._s = Date.now();
          tepeEl.textContent = 'Tepe %' + Math.round(clamp(sev.tepe * 100, 0, 100));
        }
      });
    });
    requestAnimationFrame(vuTur);
  }
  requestAnimationFrame(vuTur);
})();
