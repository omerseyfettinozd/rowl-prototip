/* Sahne efektleri (ek-sahne, A3): kamera, sarsıntı, sahne geçişleri (13 tür+flaş),
   ekran efektleri, parçacık, video/ara sahne, paralaks, nesne giriş/çıkış, Sahne Önizle.
   Oyun tarafı oyna.js'ye dokunmadan cizim/sahneGiris/satir kancalarıyla uygulanır.
   Sözleşme: _referans/GENISLEME-SOZLESME.md ; alanlar: veri-modeli.md rowl.camera/rowl.transition */
(function () {
  'use strict';
  var R = window.ROWL;
  if (!R) return;

  /* ---------- sabitler ---------- */
  var TRANS = [
    ['yok', 'Yok (anında)'],
    ['crossfade', 'Çapraz solma'],
    ['siyaha-solma', 'Siyah solma'],
    ['beyaza-solma', 'Beyaz solma'],
    ['renge-solma', 'Renk solma'],
    ['silme-sol', 'Silme, soldan'],
    ['silme-sag', 'Silme, sağdan'],
    ['dissolve', 'Benekli geçiş'],
    ['itme-sol', 'İtme, soldan'],
    ['itme-sag', 'İtme, sağdan'],
    ['itme-yukari', 'İtme, yukarıdan'],
    ['itme-asagi', 'İtme, aşağıdan'],
    ['iris-iceri', 'İris içeri'],
    ['iris-disari', 'İris dışarı'],
    ['flas', 'Flaş']
  ];
  var TRANS_LEGACY = {
    kararma: 'siyaha-solma', solma: 'crossfade', kayma: 'itme-sol', maske: 'iris-iceri',
    fade: 'crossfade', none: 'yok', slide_left: 'itme-sol', slide_right: 'itme-sag',
    wipe: 'silme-sol', push: 'itme-sol'
  };
  var YONLER = [['sag', 'Sağdan'], ['sol', 'Soldan'], ['asagi', 'Aşağıdan'], ['yukari', 'Yukarıdan']];
  var EASE_MAP = {
    dogrusal: 'linear', yumusak: 'cubic-bezier(.42,0,.58,1)', giris: 'cubic-bezier(.42,0,1,1)',
    cikis: 'cubic-bezier(0,0,.58,1)', yay: 'cubic-bezier(.34,1.4,.64,1)'
  };
  var FILTRELER = {
    yok: '', gece: 'hue-rotate(18deg) saturate(.75) brightness(.82)',
    sepya: 'sepia(.55) saturate(.8)', soluk: 'saturate(.45) brightness(1.06)',
    sicak: 'sepia(.25) saturate(1.15) hue-rotate(-8deg)'
  };
  /* motor OY-49 ön ayarları (hafif/orta/güçlü) */
  var SARS_ONAYAR = {
    yok: { power: 0, dur: 0.6 }, hafif: { power: 12, dur: 0.35 },
    orta: { power: 38, dur: 0.6 }, guclu: { power: 72, dur: 1 }
  };
  var DEF_CAM = { zoom: 100, panX: 0, panY: 0, rot: 0, focus: '', dur: 0.8, ease: 'yumusak' };

  function sxNum(v, def, min, max) {
    var n = Number(v);
    if (v === undefined || v === null || v === '' || isNaN(n)) n = def;
    if (min !== undefined) n = Math.max(min, n);
    if (max !== undefined) n = Math.min(max, n);
    return n;
  }
  function sxKind(k) {
    if (!k) return 'yok';
    if (TRANS_LEGACY[k]) return TRANS_LEGACY[k];
    return TRANS.some(function (t) { return t[0] === k; }) ? k : 'crossfade';
  }
  function sxKindLabel(k) {
    k = sxKind(k);
    var t = TRANS.find(function (x) { return x[0] === k; });
    return t ? t[1] : k;
  }
  function sxYonOfKind(kind, dir) {
    if (kind.indexOf('-sol') > -1) return 'sol';
    if (kind.indexOf('-sag') > -1) return 'sag';
    if (kind.indexOf('-yukari') > -1) return 'yukari';
    if (kind.indexOf('-asagi') > -1) return 'asagi';
    return ['sag', 'sol', 'asagi', 'yukari'].indexOf(dir) > -1 ? dir : 'sag';
  }
  function sxAzalt(OY) {
    /* A1 tercihi: OY.tercih.hareket = "Azaltılmış hareket" anahtarı (true = azalt);
       alan yoksa kayıtlı tercihe, o da yoksa sistem RM ayarına bakılır. */
    try {
      var t = OY && OY.tercih;
      if (t && typeof t.hareket !== 'undefined') return t.hareket === true || t.hareket === 'azalt' || t.hareket === 'acik';
      if (t && (t.azaltHareket === true || t.reducedMotion === true)) return true;
      var raw = localStorage.getItem('rowl-oyuncu-tercih');
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p.hareket !== 'undefined') return p.hareket === true || p.hareket === 'azalt' || p.hareket === 'acik';
        if (p && (p.azaltHareket === true || p.reducedMotion === true)) return true;
      }
    } catch (e) { }
    try { if (typeof RM !== 'undefined' && RM && RM.matches) return true; } catch (e) { }
    return false;
  }
  function sxSt(OY) {
    if (!OY._sx) OY._sx = { girisTok: 0, vis: {}, videoTokN: 0 };
    return OY._sx;
  }
  function sxScene(sid) { return (typeof S !== 'undefined' && S.scenes) ? S.scenes[sid] : null; }
  function sxComp(scn, t) {
    var l = scn && Array.isArray(scn.comps) ? scn.comps : [];
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].t === t) return l[i];
    return null;
  }
  function sxObjs(sid) {
    try { if (typeof ensureObjs === 'function') return ensureObjs(sid) || []; } catch (e) { }
    var s = sxScene(sid);
    return s && Array.isArray(s.objs) ? s.objs : [];
  }
  function sxLineNum(OY, sid) {
    try {
      var lines = sceneLines(sid);
      var lb = OY.st.last && blockById(OY.st.last)[0];
      var speaking = lb && blockById(lb.id)[1] === sid ? lb : null;
      return speaking ? lines.indexOf(speaking) + 1 : 0;
    } catch (e) { return 0; }
  }
  function sxVisAt(OY, o, sid) {
    try { if (typeof objVisibleAt === 'function') return objVisibleAt(o, sxLineNum(OY, sid), sid); } catch (e) { }
    return !o.hidden;
  }
  function sxHexA(hex, a) {
    if (!hex) return 'rgba(0,0,0,0)';
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return hex;
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  function sxSafeColor(hex, def) {
    var s = String(hex || '').trim();
    return /^#[0-9a-fA-F]{3,8}$/.test(s) || /^[a-zA-Z]+$/.test(s) ? s : def;
  }
  function sxCamFrom(src) {
    src = src || {};
    return {
      zoom: sxNum(src.zoom, 100, 20, 300), panX: sxNum(src.panX, 0, -100, 100),
      panY: sxNum(src.panY, 0, -100, 100), rot: sxNum(src.rot, 0, -180, 180),
      focus: src.focus || '', dur: sxNum(src.dur, 0.8, 0, 10), ease: src.ease || 'yumusak'
    };
  }
  function sxCamT(cam, focusObj, faktor) {
    faktor = faktor === undefined ? 1 : faktor;
    var cx = focusObj ? Number(focusObj.x) || 50 : 50;
    var cy = focusObj ? Number(focusObj.y) || 50 : 50;
    var tx = focusObj ? 0 : -cam.panX * faktor;
    var ty = focusObj ? 0 : -cam.panY * faktor;
    var sc = Math.max(.05, cam.zoom / 100);
    return {
      transform: 'translate(' + tx + '%,' + ty + '%) scale(' + sc + ')',
      origin: cx + '% ' + cy + '%'
    };
  }
  function sxWait(ms, tok, wp) {
    return new Promise(function (res) {
      var t = setTimeout(function () { res(true); }, Math.max(0, ms));
      if (wp) wp.push(t);
    });
  }

  /* ---------- parçacık (canvas) ---------- */
  function sxStartParticles(canvas, layers, reduced) {
    if (!canvas || reduced) return { dur: function () { } };
    var ctx = canvas.getContext('2d');
    if (!ctx) return { dur: function () { } };
    var W = canvas.clientWidth || canvas.parentElement.clientWidth || 640;
    var H = canvas.clientHeight || canvas.parentElement.clientHeight || 360;
    var dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    function mk(type, amt) {
      var n = Math.round((10 + amt * 1.1) * (W * H) / (900 * 500));
      n = Math.max(6, Math.min(150, n));
      var out = [];
      for (var i = 0; i < n; i++) {
        out.push({
          x: Math.random() * W, y: Math.random() * H,
          s: .4 + Math.random() * .9, ph: Math.random() * 6.28,
          r: 2 + Math.random() * 3, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 2
        });
      }
      return { type: type, amt: amt, p: out };
    }
    var sets = layers.map(function (L) { return mk(L.type, sxNum(L.amt, 50, 0, 100)); });
    var raf = 0, last = performance.now(), alive = true;
    function step(now) {
      if (!alive || !canvas.isConnected) return;
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, W, H);
      sets.forEach(function (set) {
        set.p.forEach(function (p) {
          if (set.type === 'yagmur') {
            p.x += 130 * p.s * dt; p.y += 620 * p.s * dt;
            ctx.strokeStyle = 'rgba(210,225,245,.38)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y - 13 * p.s); ctx.stroke();
          } else if (set.type === 'kar') {
            p.ph += dt * 1.4; p.y += 46 * p.s * dt; p.x += Math.sin(p.ph) * 22 * dt;
            ctx.fillStyle = 'rgba(245,245,240,.85)';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * .55, 0, 6.29); ctx.fill();
          } else if (set.type === 'toz') {
            p.ph += dt * .6; p.x += Math.sin(p.ph) * 9 * dt + 6 * dt; p.y += Math.cos(p.ph) * 7 * dt;
            ctx.fillStyle = 'rgba(230,220,195,.4)';
            ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(.7, p.r * .3), 0, 6.29); ctx.fill();
          } else if (set.type === 'yaprak') {
            p.ph += dt * 1.8; p.rot += p.vr * dt; p.y += 52 * p.s * dt; p.x += Math.sin(p.ph) * 34 * dt;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.fillStyle = 'rgba(176,164,120,.75)';
            ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.5, p.r * .7, 0, 0, 6.29); ctx.fill(); ctx.restore();
          } else if (set.type === 'kivilcim') {
            p.y -= (40 + 60 * p.s) * dt; p.x += Math.sin(p.ph += dt * 3) * 14 * dt;
            ctx.fillStyle = 'rgba(240,190,110,.8)';
            ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(.8, p.r * .35), 0, 6.29); ctx.fill();
          }
          if (p.y > H + 24) { p.y = -24; p.x = Math.random() * W; }
          if (p.y < -24) { p.y = H + 24; p.x = Math.random() * W; }
          if (p.x > W + 24) p.x = -24; if (p.x < -24) p.x = W + 24;
        });
      });
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return {
      dur: function () { alive = false; cancelAnimationFrame(raf); try { canvas.remove(); } catch (e) { } }
    };
  }

  /* ---------- nesne giriş/çıkış animasyonu (WAAPI) ---------- */
  function sxObjAnims(el, kind, dir, durSec, phase) {
    if (!el || !el.animate || durSec <= 0) return null;
    kind = sxKind(kind);
    if (kind === 'yok') return null;
    var yon = sxYonOfKind(kind, dir);
    var enter = phase !== 'cikis';
    var off = '14%';
    var slide = function (from) {
      var t = 'translate(' + (yon === 'sol' ? '-' + off : yon === 'sag' ? off : '0') + ',' +
        (yon === 'yukari' ? '-' + off : yon === 'asagi' ? off : '0') + ')';
      return enter ? [t, 'translate(0,0)'] : ['translate(0,0)', t];
    };
    var frames = null, easing = 'cubic-bezier(.16,1,.3,1)';
    if (kind === 'crossfade') frames = [{ opacity: enter ? 0 : 1 }, { opacity: enter ? 1 : 0 }];
    else if (kind === 'siyaha-solma' || kind === 'renge-solma') frames = [{ opacity: enter ? 0 : 1, filter: 'brightness(0)' }, { opacity: 1, filter: 'brightness(1)' }];
    else if (kind === 'beyaza-solma') frames = [{ opacity: 1, filter: 'brightness(2.2)' }, { opacity: 1, filter: 'brightness(1)' }];
    else if (kind === 'flas') frames = [{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }];
    else if (kind.indexOf('silme-') === 0) {
      var a = yon === 'sol' ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
      var b = 'inset(0 0 0 0)';
      frames = [{ clipPath: enter ? a : b }, { clipPath: enter ? b : a }];
    } else if (kind.indexOf('itme-') === 0) { var sl = slide(); frames = [{ transform: sl[0] }, { transform: sl[1] }]; }
    else if (kind === 'iris-iceri') frames = [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(78% at 50% 50%)' }];
    else if (kind === 'iris-disari') frames = [{ clipPath: 'circle(78% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)' }];
    else if (kind === 'dissolve') {
      frames = [{ opacity: enter ? 0 : 1, filter: 'blur(6px)' }, { opacity: enter ? 1 : 0, filter: 'blur(0px)' }];
      easing = 'steps(9)';
    }
    if (kind === 'iris-disari' && enter) frames.reverse();
    if (!frames) return null;
    try { return el.animate(frames, { duration: Math.round(durSec * 1000), easing: easing, fill: 'none' }); } catch (e) { return null; }
  }

  /* ---------- sarsıntı ---------- */
  function sxShakeFrames(camT, power, durSec, freq) {
    var n = Math.max(6, Math.round((freq || 10) * durSec * 2));
    var amp = Math.max(1, sxNum(power, 0, 0, 100) / 100 * 22);
    var frames = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, decay = 1 - t;
      var dx = Math.sin(i * 2.4) * amp * decay, dy = Math.cos(i * 3.1) * amp * .7 * decay;
      frames.push({ transform: camT.transform + ' translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)' });
    }
    return frames;
  }
  function sxApplyShake(OY, camTByEl) {
    var st = sxSt(OY);
    var q = st.sarsPending;
    if (!q) return;
    st.sarsPending = null;
    if (sxAzalt(OY)) return;
    (camTByEl || []).forEach(function (it) {
      if (!it.el || !it.el.animate) return;
      try { it.el.animate(sxShakeFrames(it.camT, q.power, q.dur, q.freq), { duration: Math.round(q.dur * 1000), easing: 'linear', fill: 'none' }); } catch (e) { }
    });
  }
  function sxQueueShake(OY, power, dur, freq) {
    var st = sxSt(OY);
    var pw = sxNum(power, 0, 0, 100);
    if (pw <= 0) return;
    st.sarsPending = { power: pw, dur: sxNum(dur, .6, .05, 3), freq: sxNum(freq, 10, 2, 30) };
  }
  function sxShakeNow(OY, power, dur, freq) {
    /* 'son' zamanlama: satır ekranda iken doğrudan uygula */
    var g = null;
    try { g = OY.gameEl ? OY.gameEl() : null; } catch (e) { }
    if (!g || sxAzalt(OY)) return;
    var st = sxSt(OY);
    var gameIn = g.querySelector('.game-in');
    var bg = g.querySelector(':scope > *:not(.game-in):not(.sx-veil):not(.sx-ton):not(.sx-vinyet):not(.sx-flash):not(.sx-video)');
    var list = [];
    if (gameIn) list.push({ el: gameIn, camT: st.camSuitFg || { transform: gameIn.style.transform || 'none' } });
    if (bg && bg !== gameIn) list.push({ el: bg, camT: st.camSuitBg || { transform: bg.style.transform || 'none' } });
    sxQueueShake(OY, power, dur, freq);
    sxApplyShake(OY, list);
  }

  /* ---------- geçiş perdesi ---------- */
  function sxVeilEl(g, tr, durSec, reduced) {
    var kind = sxKind(tr.kind);
    var renk = sxSafeColor(tr.renk || tr.color, '#000000');
    var el = document.createElement('div');
    el.className = 'sx-veil sx-t-' + kind;
    el.setAttribute('aria-hidden', 'true');
    el.style.animationDuration = Math.max(.05, durSec) + 's';
    el.style.setProperty('--sx-renk', renk);
    if (kind === 'renge-solma') el.style.background = renk;
    if (kind === 'flas') el.style.background = sxSafeColor(tr.renk, '#ffffff');
    g.appendChild(el);
    var sure = Math.round(durSec * 1000) + 120;
    setTimeout(function () { try { el.remove(); } catch (e) { } }, sure);
    return el;
  }
  function sxApplyTransition(g, bgNode, gameIn, tr, camFg, camBg, reduced) {
    if (!tr) return;
    var kind = sxKind(tr.kind);
    var dur = sxNum(tr.dur, .6, 0, 5);
    if (reduced) { kind = 'crossfade'; dur = .18; }
    if (kind === 'yok' || dur <= 0) return;
    var sureMs = Math.round(dur * 1000);
    function animNodes(framesFn) {
      [gameIn, bgNode].forEach(function (el, idx) {
        if (!el || !el.animate) return;
        try { el.animate(framesFn(idx === 0 ? camFg : camBg), { duration: sureMs, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'none' }); } catch (e) { }
      });
    }
    if (kind.indexOf('itme-') === 0) {
      var yon = kind.replace('itme-', '');
      var from = 'translate(' + (yon === 'sol' ? '-100%' : yon === 'sag' ? '100%' : '0') + ',' +
        (yon === 'yukari' ? '-100%' : yon === 'asagi' ? '100%' : '0') + ') ';
      animNodes(function (ct) { return [{ transform: from + ct.transform }, { transform: ct.transform }]; });
      return;
    }
    if (kind === 'iris-iceri') {
      animNodes(function (ct) { return [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(80% at 50% 50%)' }]; });
      return;
    }
    if (kind === 'iris-disari') {
      /* perde üzerinde delik büyür */
      var el = document.createElement('div');
      el.className = 'sx-veil sx-t-iris-disari';
      el.setAttribute('aria-hidden', 'true');
      el.style.animationDuration = dur + 's';
      g.appendChild(el);
      setTimeout(function () { try { el.remove(); } catch (e) { } }, sureMs + 120);
      return;
    }
    if (kind === 'crossfade' || kind === 'dissolve') {
      animNodes(function (ct) { return [{ opacity: 0 }, { opacity: 1 }]; });
      if (kind === 'dissolve') sxVeilEl(g, tr, dur, reduced);
      return;
    }
    if (kind.indexOf('silme-') === 0) {
      var el2 = document.createElement('div');
      el2.className = 'sx-veil sx-t-' + kind;
      el2.style.animationDuration = dur + 's';
      el2.setAttribute('aria-hidden', 'true');
      g.appendChild(el2);
      setTimeout(function () { try { el2.remove(); } catch (e) { } }, sureMs + 120);
      return;
    }
    sxVeilEl(g, tr, dur, reduced);
  }

  /* ---------- video ---------- */
  function sxVideoSrc(comp) {
    if (!comp || !comp.file) return '';
    var a = (typeof S !== 'undefined' && S.assets || []).find(function (x) { return x.id === comp.file; });
    if (a && a.url) return a.url;
    return '';
  }
  function sxVideoBitir(OY, tok) {
    if (!OY) return;
    var st = sxSt(OY);
    if (tok && st.video && st.video.tok !== tok) return;
    if (st.videoTimer) { clearTimeout(st.videoTimer); st.videoTimer = null; }
    st.video = null; st.videoBasladi = false;
    try {
      var g = OY.gameEl ? OY.gameEl() : null;
      if (g) g.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (e) { } });
    } catch (e) { }
    if (OY.st && OY.st.wait === 'sx-video') OY.st.wait = null;
    if (OY.inline || OY.screen === 'play') { try { OY.draw(false); } catch (e) { } }
  }
  window.__sxVideoBitir = sxVideoBitir;
  function sxRenderVideo(g, OY, st) {
    var v = st.video;
    if (!v || !v.comp) return;
    var comp = v.comp;
    var src = sxVideoSrc(comp);
    var ov = document.createElement('div');
    ov.className = 'sx-video';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'Ara sahne');
    var atla = comp.skippable !== false ? '<button type="button" class="b sec sx-video-atla" data-a="sxVideoAtla" data-tur="video-atla">Atla</button>' : '';
    if (src) {
      ov.innerHTML = '<video playsinline preload="auto"></video>' + atla;
      var vid = ov.querySelector('video');
      vid.src = src;
      vid.loop = !!comp.loop;
      vid.volume = sxNum(comp.vol, 100, 0, 100) / 100;
      if (st.videoTime) { try { vid.currentTime = st.videoTime; } catch (e) { } }
      vid.addEventListener('timeupdate', function () { st.videoTime = vid.currentTime; });
      vid.addEventListener('ended', function () { sxVideoBitir(OY, v.tok); });
      vid.addEventListener('error', function () {
        ov.innerHTML = '<div class="sx-video-ph">' + (typeof ic === 'function' ? ic('play', 30) : '') +
          '<b>Ara sahne</b><span>Video açılamadı</span></div>' + atla;
        sxVideoTimerBaslat(OY, st, v);
      });
      var pr = vid.play && vid.play();
      if (pr && pr.catch) pr.catch(function () { });
    } else {
      var ad = comp.file ? String(comp.file) : 'Video dosyası seçilmedi';
      ov.innerHTML = '<div class="sx-video-ph">' + (typeof ic === 'function' ? ic('play', 30) : '') +
        '<b>Ara sahne</b><span>' + (typeof esc === 'function' ? esc(ad) : ad) + '</span>' +
        '<div class="sx-vid-bar"><i></i></div></div>' + atla;
      sxVideoTimerBaslat(OY, st, v);
    }
    var bar = ov.querySelector('.sx-vid-bar i');
    if (bar) bar.style.animationDuration = '5s';
    g.appendChild(ov);
  }
  function sxVideoTimerBaslat(OY, st, v) {
    if (st.videoTimer || v.comp.loop) return;
    st.videoTimer = setTimeout(function () { sxVideoBitir(OY, v.tok); }, 5000);
  }

  /* ---------- nesne giriş/çıkış hayaleti ---------- */
  function sxGhostHtml(o, scn) {
    var chr = o.comps.find(function (c) { return c.t === 'karakter'; });
    var res = o.comps.find(function (c) { return c.t === 'resim' && !c.bg; });
    var met = o.comps.find(function (c) { return c.t === 'metin'; });
    var inner = '';
    try {
      if (chr) {
        var firstL = (scn.blocks || []).find(function (b) { return b.t === 'line' && b.who === chr.char; });
        var ex = chr.expr || firstL && firstL.face || (S.characters[chr.char] || {}).exprs && S.characters[chr.char].exprs[0] && S.characters[chr.char].exprs[0].id;
        inner = typeof animHtml === 'function' ? animHtml(chr.char, ex) : '';
        return { inner: inner, style: 'left:' + o.x + '%;bottom:0;width:' + o.w + '%;transform:translateX(-50%)' };
      }
      if (res) {
        var a = S.assets.find(function (x) { return x.id === res.asset; });
        if (a) inner = '<div style="position:relative;aspect-ratio:16/9;border-radius:4px;overflow:hidden">' +
          (a.url ? '<img src="' + a.url + '" alt="" style="width:100%;height:100%;object-fit:cover">' : (typeof ART !== 'undefined' ? ART.scene(a.art) : '')) + '</div>';
      } else if (met) {
        inner = '<div style="font-family:Literata,Georgia,serif;font-size:' + met.size + 'cqh;line-height:1.2;color:#E9E4D0;text-align:center">' + (typeof esc === 'function' ? esc(met.text) : met.text) + '</div>';
      }
    } catch (e) { }
    return { inner: inner, style: 'left:' + o.x + '%;top:' + o.y + '%;width:' + o.w + '%;transform:translate(-50%,-50%)' };
  }

  /* ---------- ana çizim kancası ---------- */
  function sxCizim(g, OY) {
    if (!g || !OY || !OY.st) return;
    if (!OY.inline && OY.screen !== 'play') return;
    var sid = OY.st.sid;
    var scn = sxScene(sid);
    if (!scn) return;
    var st = sxSt(OY);
    var reduced = sxAzalt(OY);
    var gameIn = g.querySelector(':scope > .game-in') || g.querySelector('.game-in');
    if (!gameIn) return;
    var bgNode = null;
    try {
      bgNode = Array.from(g.children).find(function (el) {
        return el !== gameIn && !el.classList.contains('sx-veil') && !el.classList.contains('sx-ton') &&
          !el.classList.contains('sx-vinyet') && !el.classList.contains('sx-flash') && !el.classList.contains('sx-video');
      }) || null;
    } catch (e) { }

    var kamC = sxComp(scn, 'kamera');
    var gecC = (scn.comps || []).find(function (c) { return c.t === 'gecis' && (c.when === 'giris' || c.when === 'ikisi' || !c.when); }) || null;
    if (!gecC && st.prevSid && st.prevSid !== sid) {
      var prevScn = sxScene(st.prevSid);
      gecC = prevScn ? (prevScn.comps || []).find(function (c) { return c.t === 'gecis' && (c.when === 'cikis' || c.when === 'ikisi'); }) || null : null;
    }
    var efektC = sxComp(scn, 'efekt');

    /* satır bazlı son kamera/ekran/parçacık (bu sahnede o ana kadar) */
    var rowCam = null, rowEkran = null, rowPar = null;
    try {
      var blks = OY.blocks ? OY.blocks() : (scn.blocks || []);
      var upto = blks.slice(0, (typeof OY.st.bi === 'number' ? OY.st.bi + 1 : blks.length));
      for (var i = upto.length - 1; i >= 0; i--) {
        var fxlist = upto[i].effects || [];
        if (!rowCam) { var fk = fxlist.find(function (f) { return f.t === 'kamera'; }); if (fk) rowCam = fk; }
        if (!rowEkran) { var fe = fxlist.find(function (f) { return f.t === 'ekran'; }); if (fe) rowEkran = fe; }
        if (!rowPar) { var fp = fxlist.find(function (f) { return f.t === 'parcacik'; }); if (fp) rowPar = fp; }
        if (rowCam && rowEkran && rowPar) break;
      }
    } catch (e) { }

    var cam = rowCam ? sxCamFrom(rowCam) : (kamC ? sxCamFrom(kamC) : sxCamFrom(DEF_CAM));
    var focusObj = null;
    if (cam.focus) {
      focusObj = sxObjs(sid).find(function (o) { return o.id === cam.focus; }) || null;
    }
    var bgObj = sxObjs(sid).find(function (o) { return o.comps && o.comps.some(function (c) { return c.t === 'resim' && c.bg; }); });
    var bgResC = bgObj ? bgObj.comps.find(function (c) { return c.t === 'resim' && c.bg; }) : null;
    var parBgX = bgResC ? sxNum(bgResC.parX, 100, 0, 100) / 100 : 1;
    var parBgY = bgResC ? sxNum(bgResC.parY, 100, 0, 100) / 100 : 1;

    var camFg = sxCamT(cam, focusObj, 1);
    var camBg = sxCamT(cam, focusObj, 1);
    /* arka plan paralaksı: kamera kaymasında bg kendi çarpanı kadar kayar */
    if (!focusObj && bgNode) {
      camBg = {
        transform: 'translate(' + (-cam.panX * parBgX) + '%,' + (-cam.panY * parBgY) + '%) scale(' + Math.max(.05, cam.zoom / 100) + ')',
        origin: camFg.origin
      };
    }

    var camSig = sid + '|' + cam.zoom + ',' + cam.panX + ',' + cam.panY + ',' + (cam.focus || '') + '|' + (rowCam ? 'r' : 's');
    var camChanged = st.camSig !== camSig;
    var camDur = reduced ? 0 : (rowCam ? sxNum(rowCam.dur, .8, 0, 10) : sxNum(kamC && kamC.dur, .8, 0, 10));
    var onceki = st.camSuit || null;

    [ [gameIn, camFg], [bgNode, camBg] ].forEach(function (pair) {
      var el = pair[0]; if (!el) return;
      el.style.transformOrigin = pair[1].origin;
      el.style.transform = pair[1].transform;
    });
    /* paralaksı olan ekstra resim/metin katmanları */
    var lineNum = sxLineNum(OY, sid);
    var layerEls = {};
    try {
      var layers = sxObjs(sid).filter(function (o) {
        if (typeof objVisibleAt === 'function' && !objVisibleAt(o, lineNum, sid)) return false;
        var res = o.comps.find(function (c) { return c.t === 'resim' && !c.bg; });
        var met = o.comps.find(function (c) { return c.t === 'metin'; });
        if (!res && !met) return false;
        if (res) { var a = (S.assets || []).find(function (x) { return x.id === res.asset; }); if (!a) return false; }
        return true;
      });
      var gw = g.clientWidth || 640;
      layers.forEach(function (o) {
        /* oyna.js extraObjsHtml bu nesneleri .game-in'in ilk çocukları olarak basar */
        var el = null;
        for (var ci = 0; ci < Math.min(gameIn.children.length, layers.length + 3); ci++) {
          var cand = gameIn.children[ci];
          if (cand && cand.style && cand.style.left === o.x + '%' && cand.style.top === o.y + '%') { el = cand; break; }
        }
        if (!el) return;
        layerEls[o.id] = el;
        var resC = o.comps.find(function (c) { return c.t === 'resim' && !c.bg; });
        var fx2 = resC ? sxNum(resC.parX, 100, 0, 100) / 100 : 1;
        var fy2 = resC ? sxNum(resC.parY, 100, 0, 100) / 100 : 1;
        if (!focusObj && (fx2 !== 1 || fy2 !== 1)) {
          var px = (cam.panX / 100 * gw) * (1 - fx2), py = (cam.panY / 100 * (g.clientHeight || 360)) * (1 - fy2);
          el.style.transform += ' translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)';
        }
      });
    } catch (e) { }

    var camPairs = [[gameIn, camFg], [bgNode, camBg]].filter(function (p) { return p[0]; });
    if (camChanged && camDur > 0 && onceki && gameIn.animate) {
      var easing = EASE_MAP[cam.ease] || 'linear';
      camPairs.forEach(function (pair, idx) {
        var fromT = idx === 0 ? onceki.fg : onceki.bg;
        if (!fromT || fromT === pair[1].transform || !pair[0].animate) return;
        try { pair[0].animate([{ transform: fromT }, { transform: pair[1].transform }], { duration: Math.round(camDur * 1000), easing: easing, fill: 'none' }); } catch (e) { }
      });
    }
    st.camSuit = { fg: camFg.transform, bg: camBg.transform };
    st.camSuitFg = camFg; st.camSuitBg = camBg;
    st.camSig = camSig;

    /* geçiş (yalnız sahne girişinde bir kez) */
    if (st.bekleGecis && st.bekleGecisSid === sid) {
      var tr = st.bekleGecis;
      st.bekleGecis = null;
      sxApplyTransition(g, bgNode, gameIn, tr, camFg, camBg, reduced);
    }

    /* ekran efektleri: bileşen + satır (satır bileşeni ezer) */
    var ef = {};
    if (efektC) ['colorFilter', 'flasRenk', 'flasSure', 'flasSiddet', 'vinyet', 'vinyetRenk', 'tonRenk', 'tonOran'].forEach(function (k) { if (efektC[k] !== undefined) ef[k] = efektC[k]; });
    if (rowEkran) ['colorFilter', 'flasRenk', 'flasSure', 'flasSiddet', 'vinyet', 'vinyetRenk', 'tonRenk', 'tonOran'].forEach(function (k) { if (rowEkran[k] !== undefined) ef[k] = rowEkran[k]; });
    var filt = FILTRELER[ef.colorFilter || 'yok'] || '';
    if (filt) {
      if (gameIn) gameIn.style.filter = (gameIn.style.filter ? gameIn.style.filter + ' ' : '') + filt;
      if (bgNode) bgNode.style.filter = filt;
    }
    if (ef.tonRenk && sxNum(ef.tonOran, 0, 0, 100) > 0) {
      var ton = document.createElement('div');
      ton.className = 'sx-ton sx-fx-katman';
      ton.style.background = sxHexA(ef.tonRenk, sxNum(ef.tonOran, 0, 0, 100) / 100);
      g.appendChild(ton);
    }
    if (sxNum(ef.vinyet, 0, 0, 100) > 0) {
      var v = document.createElement('div');
      v.className = 'sx-vinyet sx-fx-katman';
      var vin = sxNum(ef.vinyet, 0, 0, 100);
      var stop = Math.max(18, 100 - vin * .85);
      v.style.background = 'radial-gradient(ellipse at center, rgba(0,0,0,0) ' + stop + '%, ' + sxHexA(ef.vinyetRenk || '#000000', Math.min(1, vin / 100 + .15)) + ' 100%)';
      g.appendChild(v);
    }
    if (st.flashPending) {
      var fl = st.flashPending; st.flashPending = null;
      if (!reduced && sxNum(fl.siddet, 0, 0, 100) > 0) {
        var flEl = document.createElement('div');
        flEl.className = 'sx-flash sx-fx-katman';
        flEl.style.background = sxSafeColor(fl.renk, '#ffffff');
        g.appendChild(flEl);
        var fd = Math.max(.05, sxNum(fl.sure, .5, .05, 3));
        if (flEl.animate) {
          try { flEl.animate([{ opacity: sxNum(fl.siddet, 70, 0, 100) / 100 }, { opacity: 0 }], { duration: Math.round(fd * 1000), easing: 'ease-out', fill: 'forwards' }); } catch (e) { }
        }
        setTimeout(function () { try { flEl.remove(); } catch (e) { } }, fd * 1000 + 100);
      }
    }

    /* parçacık / hava */
    var pl = [];
    if (rowPar) pl.push({ type: rowPar.tur || rowPar.type || 'yagmur', amt: sxNum(rowPar.miktar, 50, 0, 100) });
    else {
      if (efektC && efektC.weather && efektC.weather !== 'yok') pl.push({ type: efektC.weather, amt: sxNum(efektC.weatherAmt, 50, 0, 100) });
      if (efektC && efektC.particle && efektC.particle !== 'yok') pl.push({ type: efektC.particle, amt: sxNum(efektC.particleAmt, 50, 0, 100) });
    }
    if (pl.some(function (L) { return L.type === 'sis'; })) {
      var sis = document.createElement('div');
      sis.className = 'sx-sis';
      sis.setAttribute('aria-hidden', 'true');
      gameIn.insertBefore(sis, gameIn.firstChild);
    }
    var cnvLayers = pl.filter(function (L) { return L.type !== 'sis'; });
    if (cnvLayers.length && !reduced) {
      var cv = document.createElement('canvas');
      cv.className = 'sx-weather-canvas';
      cv.setAttribute('aria-hidden', 'true');
      gameIn.insertBefore(cv, gameIn.firstChild);
      sxStartParticles(cv, cnvLayers, reduced);
    }
    if (bgNode) bgNode.classList.add('sx-bg-node');
    gameIn.classList.add('sx-game-in');

    /* sarsıntı (bekleyen) */
    sxApplyShake(OY, camPairs.map(function (p) { return { el: p[0], camT: p[1] }; }));

    /* nesne giriş/çıkış */
    try { sxObjFxCizim(OY, st, sid, scn, gameIn, layerEls, lineNum, reduced); } catch (e) { console.warn('A3 nesne efekti:', e); }

    /* nesne düzeyinde video (sahne videosu yokken küçük katman) */
    var sceneVideoC = sxComp(scn, 'video');
    var videoActive = !!(st.video && st.video.sid === sid) || !!(st.videoPending && st.videoPending.sid === sid);
    if (!videoActive && !sceneVideoC) {
      var vobj = sxObjs(sid).find(function (o) {
        return sxVisAt(OY, o, sid) && o.comps && o.comps.some(function (c) { return c.t === 'video'; });
      });
      if (vobj) {
        var vc2 = vobj.comps.find(function (c) { return c.t === 'video'; });
        var vbox = document.createElement('div');
        vbox.className = 'sx-obj-video';
        vbox.style.left = vobj.x + '%'; vbox.style.top = vobj.y + '%'; vbox.style.width = vobj.w + '%';
        vbox.setAttribute('aria-hidden', 'true');
        var vsrc = sxVideoSrc(vc2);
        vbox.innerHTML = vsrc
          ? '<video src="' + vsrc + '" autoplay muted playsinline loop style="width:100%;height:100%;object-fit:cover"></video>'
          : '<div class="sx-obj-video-ph">Ara sahne</div>';
        gameIn.appendChild(vbox);
      }
    }

    /* sahne videosu / ara sahne */
    if (st.videoPending && st.videoPending.sid === sid) {
      st.video = { comp: st.videoPending.comp, sid: sid, tok: ++st.videoTokN };
      st.videoPending = null;
      st.videoBasladi = true;
      st.videoTime = 0;
      if (OY.st) OY.st.wait = 'sx-video';
    }
    if (st.video && st.video.sid === sid) {
      sxRenderVideo(g, OY, st);
      if (OY.st && !OY.st.wait) OY.st.wait = 'sx-video';
    }
  }

  function sxObjFxCizim(OY, st, sid, scn, gameIn, layerEls, lineNum, reduced) {
    var objs = sxObjs(sid);
    /* karakter nesnesi ve öğesi */
    var charObj = null, chrEl = gameIn.querySelector('.oy-chr');
    try {
      var lb = OY.st.last && blockById(OY.st.last)[0];
      var blocks = OY.blocks ? OY.blocks() : (scn.blocks || []);
      var showChr = lb && lb.t === 'line' && blockById(lb.id)[1] === sid ? lb :
        blocks.slice(0, (typeof OY.st.bi === 'number' ? OY.st.bi + 1 : blocks.length)).reverse().find(function (b) { return b.t === 'line'; });
      if (showChr) charObj = objs.find(function (o) { return o.comps.some(function (c) { return c.t === 'karakter' && c.char === showChr.who; }); }) || null;
    } catch (e) { }
    var prev = st.vis || {};
    var cur = {};
    objs.forEach(function (o) {
      var isBg = o.comps.some(function (c) { return c.t === 'resim' && c.bg; });
      if (isBg) return;
      var isChar = o === charObj;
      var isLayer = !!(layerEls && layerEls[o.id]);
      var renderable = isChar || isLayer;
      if (!renderable) {
        var hasResMet = o.comps.some(function (c) { return c.t === 'resim' || c.t === 'metin'; });
        if (hasResMet) renderable = true; /* gizliyken de izle */
        else return;
      }
      var vis = sxVisAt(OY, o, sid);
      if (isChar && !chrEl) vis = false;
      cur[o.id] = vis;
      var was = prev[o.id];
      if (reduced) return;
      if (vis && was !== true) {
        var en = o.enter && typeof o.enter === 'object' ? o.enter : null;
        if (en && sxKind(en.effect) !== 'yok') {
          var el = isChar ? chrEl : layerEls[o.id];
          if (el) sxObjAnims(el, en.effect, en.direction, sxNum(en.duration, .6, 0, 5), 'giris');
        }
      }
      if (!vis && was === true) {
        var ex = o.exit && typeof o.exit === 'object' ? o.exit : null;
        if (ex && sxKind(ex.effect) !== 'yok') {
          var gh = sxGhostHtml(o, scn);
          if (gh.inner) {
            var ghost = document.createElement('div');
            ghost.className = 'sx-exit-ghost';
            ghost.setAttribute('aria-hidden', 'true');
            ghost.style.cssText = gh.style;
            ghost.innerHTML = gh.inner;
            gameIn.appendChild(ghost);
            var dur = sxNum(ex.duration, .6, .05, 5);
            var an = sxObjAnims(ghost, ex.effect, ex.direction, dur, 'cikis');
            setTimeout(function () { try { ghost.remove(); } catch (e) { } }, dur * 1000 + 120);
            if (!an) setTimeout(function () { try { ghost.remove(); } catch (e) { } }, 60);
          }
        }
      }
    });
    st.vis = cur;
  }

  /* ---------- kancalar ---------- */
  R.kanca('sahneGiris', function (sid, OY) {
    if (!OY) return;
    var st = sxSt(OY);
    var scn = sxScene(sid);
    st.prevSid = st.sid;
    st.sid = sid;
    st.vis = {};
    st.camSig = null;
    if (!st.camSuit) st.camSuit = { fg: 'translate(0%,0%) scale(1)', bg: 'translate(0%,0%) scale(1)' };
    st.videoPending = null;
    if (st.videoTimer) { clearTimeout(st.videoTimer); st.videoTimer = null; }
    st.video = null;
    /* geçiş: giriş bileşeni, yoksa çıkan sahnenin çıkış bileşeni perdesi */
    var gecC = scn ? (scn.comps || []).find(function (c) { return c.t === 'gecis' && (c.when === 'giris' || c.when === 'ikisi' || !c.when); }) : null;
    if (!gecC && st.prevSid && st.prevSid !== sid) {
      var pscn = sxScene(st.prevSid);
      gecC = pscn ? (pscn.comps || []).find(function (c) { return c.t === 'gecis' && (c.when === 'cikis' || c.when === 'ikisi'); }) : null;
    }
    st.bekleGecis = gecC || null;
    st.bekleGecisSid = sid;
    /* sahne kamerası sarsıntısı / flaş girişte bir kez */
    if (scn) {
      var kamC = sxComp(scn, 'kamera');
      var pw = kamC ? sxNum(kamC.shake, 0, 0, 100) : 0;
      if (pw > 0) sxQueueShake(OY, pw, sxNum(kamC.shakeDur, .6, .05, 3), sxNum(kamC.shakeFreq, 10, 2, 30));
      var efC = sxComp(scn, 'efekt');
      if (efC) {
        if (sxNum(efC.shake, 0, 0, 100) > 0 && !st.sarsPending) sxQueueShake(OY, efC.shake, .6, 10);
        if (sxNum(efC.flasSiddet, 0, 0, 100) > 0) st.flashPending = { renk: efC.flasRenk, sure: efC.flasSure, siddet: efC.flasSiddet };
      }
      var vidC = sxComp(scn, 'video');
      if (vidC) st.videoPending = { comp: vidC, sid: sid };
    }
  });

  R.kanca('cizim', function (g, OY) { sxCizim(g, OY); });

  function sxCompNormalize(c) {
    if (!c || !c.t) return;
    var def = null;
    try { def = typeof COMP_DEF !== 'undefined' ? COMP_DEF[c.t] : null; } catch (e) { }
    if (def) Object.keys(def).forEach(function (k) { if (c[k] === undefined) c[k] = def[k]; });
    if (c.t === 'gecis') c.kind = sxKind(c.kind);
  }
  function sxObjFxNorm(v) {
    if (typeof v === 'string') return { effect: sxKind(v === 'fade' ? 'crossfade' : v), duration: .6, direction: 'sag' };
    var o = v && typeof v === 'object' ? v : {};
    return {
      effect: sxKind(o.effect || 'yok'), duration: sxNum(o.duration, .6, 0, 5),
      direction: ['sag', 'sol', 'asagi', 'yukari'].indexOf(o.direction) > -1 ? o.direction : 'sag'
    };
  }
  R.kanca('normalize', function (S_) {
    try {
      Object.values((S_ && S_.scenes) || {}).forEach(function (scn) {
        (scn.comps || []).forEach(sxCompNormalize);
        (scn.objs || []).forEach(function (o) {
          (o.comps || []).forEach(sxCompNormalize);
          o.enter = sxObjFxNorm(o.enter);
          o.exit = sxObjFxNorm(o.exit);
        });
      });
    } catch (e) { console.warn('A3 normalize:', e); }
  });

  R.kanca('ornek', function (S_) {
    try {
      var nidL = typeof nid === 'function' ? nid : function (p) { return p + Math.random().toString(36).slice(2, 8); };
      function fxLine(sid, bid, fx) {
        var b = ((S_.scenes[sid] || {}).blocks || []).find(function (x) { return x.id === bid; });
        if (!b) return;
        if (!Array.isArray(b.effects)) b.effects = [];
        if (b.effects.some(function (f) { return f.t === fx.t; })) return;
        b.effects.push(Object.assign({ id: nidL('fx') }, fx));
      }
      var s2 = S_.scenes.s2;
      if (s2 && !s2._a3) {
        s2._a3 = 1;
        s2.comps = (s2.comps || []).concat([
          { t: 'kamera', zoom: 112, panX: -8, panY: 0, shake: 0, shakePreset: 'yok', shakeDur: .6, shakeFreq: 10, focus: '', dur: 1.2, ease: 'yumusak', rot: 0 },
          { t: 'gecis', when: 'giris', kind: 'iris-iceri', renk: '#000000', mask: '', dur: .8 }
        ]);
        var s2objs = null;
        try { s2objs = typeof ensureObjs === 'function' ? ensureObjs('s2') : s2.objs; } catch (e) { }
        if (s2objs) {
          var bg2 = s2objs.find(function (o) { return o.comps.some(function (c) { return c.t === 'resim' && c.bg; }); });
          if (bg2) { var brc2 = bg2.comps.find(function (c) { return c.t === 'resim' && c.bg; }); if (brc2) { brc2.parX = 35; brc2.parY = 25; } }
        }
        fxLine('s2', 'b5', { t: 'kamera', zoom: 118, panX: 10, panY: 0, rot: 0, focus: '', dur: 1.1, ease: 'yumusak' });
        fxLine('s2', 'b6', { t: 'sarsinti', power: 45, dur: .5, at: 'bas', preset: 'orta' });
      }
      var s3 = S_.scenes.s3;
      if (s3 && !s3._a3) {
        s3._a3 = 1;
        s3.comps = (s3.comps || []).concat([
          { t: 'efekt', weather: 'yagmur', weatherAmt: 35, particle: 'yok', particleAmt: 50, shake: 0, colorFilter: 'yok', flasRenk: '#ffffff', flasSure: .5, flasSiddet: 0, vinyet: 30, vinyetRenk: '#000000', tonRenk: '#3a6ea5', tonOran: 0 }
        ]);
        fxLine('s3', 'b9', { t: 'ekran', flasRenk: '#dfe8ff', flasSure: .6, flasSiddet: 45, vinyet: 0, vinyetRenk: '#000000', tonRenk: '#3a6ea5', tonOran: 0, colorFilter: 'yok' });
      }
      var s4 = S_.scenes.s4;
      if (s4 && !s4._a3) {
        s4._a3 = 1;
        s4.comps = (s4.comps || []).concat([{ t: 'video', file: '', skippable: true, loop: false, vol: 100 }]);
      }
      var s1 = S_.scenes.s1;
      if (s1 && !s1._a3) {
        s1._a3 = 1;
        (s1.objs || []).forEach(function (o) {
          if (o.id === 'o5') o.enter = { effect: 'crossfade', duration: .8, direction: 'sag' };
          if (o.id === 'o6') o.enter = { effect: 'silme-sol', duration: .5, direction: 'sol' };
          var brc = o.comps && o.comps.find(function (c) { return c.t === 'resim' && c.bg; });
          if (brc) { brc.parX = 35; brc.parY = 20; }
        });
      }
    } catch (e) { console.warn('A3 ornek:', e); }
  });

  /* ---------- nesne denetçisi: giriş/çıkış alanları ---------- */
  R.kanca('nesneDenetci', function (o, sid) {
    if (!o) return '';
    function blok(which, baslik, tur) {
      var v = o[which] && typeof o[which] === 'object' ? o[which] : { effect: 'yok', duration: .6, direction: 'sag' };
      var eff = sxKind(v.effect);
      var yon = sxYonOfKind(eff, v.direction);
      var opts = TRANS.map(function (t) {
        return '<option value="' + t[0] + '"' + (t[0] === eff ? ' selected' : '') + '>' + t[1] + '</option>';
      }).join('');
      var yons = YONLER.map(function (t) {
        return '<option value="' + t[0] + '"' + (t[0] === yon ? ' selected' : '') + '>' + t[1] + '</option>';
      }).join('');
      var set = function (alan, expr) { return "sxObjFxSet('" + sid + "','" + o.id + "','" + which + "','" + alan + "'," + expr + ")"; };
      return '<div class="sx-objfx" data-tur="' + tur + '">' +
        '<div class="fld-hd"><span class="lab" style="margin:0">' + baslik + '</span></div>' +
        '<select class="field" aria-label="' + baslik + ' efekti" onchange="' + set('effect', 'this.value') + '">' + opts + '</select>' +
        '<div class="nfs" style="margin-top:6px">' +
        '<label class="nf"><span>Yön</span><select class="field" aria-label="' + baslik + ' yönü" onchange="' + set('direction', 'this.value') + '">' + yons + '</select></label>' +
        '<label class="nf"><span>Süre</span><input type="number" min="0" max="5" step="0.1" value="' + sxNum(v.duration, .6, 0, 5) + '" onchange="' + set('duration', '+this.value') + '"><i>sn</i></label>' +
        '</div></div>';
    }
    return '<div class="comp-sect sx-objfx-sect"><div class="fld-hd"><span class="lab" style="margin:0">Giriş / çıkış efekti</span>' +
      '<button type="button" class="b ghost" style="padding:0 6px;height:26px" data-a="sxObjOnizle" data-o="' + o.id + '" data-tur="nesne-efekt-onizle">' +
      (typeof ic === 'function' ? ic('play', 12) : '') + 'Önizle</button></div>' +
      blok('enter', 'Görünürken', 'nesne-giris-efekti') +
      '<div style="margin-top:10px">' + blok('exit', 'Kaybolurken', 'nesne-cikis-efekti') + '</div></div>';
  });

  window.sxObjFxSet = function (sid, oid, which, alan, val) {
    var scn = sxScene(sid);
    if (!scn) return;
    var o = sxObjs(sid).find(function (x) { return x.id === oid; });
    if (!o) return;
    var apply = function () {
      if (!o[which] || typeof o[which] !== 'object') o[which] = { effect: 'yok', duration: .6, direction: 'sag' };
      if (alan === 'duration') o[which].duration = sxNum(val, .6, 0, 5);
      else o[which][alan] = val;
    };
    if (typeof mut === 'function') mut('Nesne efekti', apply);
    else apply();
  };

  /* ---------- satır efektleri ---------- */
  function sxFxIndex(b, fx) {
    if (b && Array.isArray(b.effects)) { var i = b.effects.indexOf(fx); if (i > -1) return i; }
    try {
      if (typeof U !== 'undefined' && U.sel && U.sel.id) {
        var blk = blockById(U.sel.id)[0];
        if (blk && blk.effects) return blk.effects.indexOf(fx);
      }
    } catch (e) { }
    return -1;
  }
  function sxFxSetAttr(i, k, expr) { return 'fxSet(' + i + ",'" + k + "'," + expr + ')'; }
  function sxNf(lab, val, unit, min, max, onchange, tur) {
    return '<label class="nf"' + (tur ? ' data-tur="' + tur + '"' : '') + '><span>' + lab + '</span>' +
      '<input type="number" min="' + min + '" max="' + max + '" step="0.1" value="' + val + '" data-dial="1" data-dlabel="' + lab + '" data-dunit="' + unit + '" data-dmin="' + min + '" data-dmax="' + max + '" data-dfine="0.1" data-dcoarse="1" onchange="' + onchange + '"><i>' + unit + '</i></label>';
  }
  function sxSel(opts, val, onchange, lab, tur) {
    var hs = opts.map(function (p) {
      return '<option value="' + p[0] + '"' + (String(val) === String(p[0]) ? ' selected' : '') + '>' + p[1] + '</option>';
    }).join('');
    return '<div' + (tur ? ' data-tur="' + tur + '"' : '') + '><div class="fld-hd"><span class="lab" style="margin:0">' + lab + '</span></div>' +
      '<select class="field" onchange="' + onchange + '">' + hs + '</select></div>';
  }
  function sxFxObjsOpts(b) {
    var sid = null;
    try { sid = b && blockById(b.id)[1]; } catch (e) { }
    var l = sid ? sxObjs(sid) : [];
    return [['', 'Yok (serbest)']].concat(l.map(function (o) { return [o.id, o.name]; }));
  }

  /* var olan sarsıntı: oyundaki etki (yaz.js düzenleyicisi korunur, ön ayar üstte) */
  R.efektler.sarsinti = {
    ad: 'Sarsıntı', ikon: 'sliders',
    yeni: function () { return { power: 40, dur: 0.4, at: 'bas', preset: 'orta' }; },
    ozet: function (fx) {
      var p = fx.preset && fx.preset !== 'ozel' ? ({ hafif: 'Hafif', orta: 'Orta', guclu: 'Güçlü' })[fx.preset] : '';
      return (p ? p + ' · ' : '') + '%' + sxNum(fx.power, 40) + ' · ' + sxNum(fx.dur, .4) + ' sn';
    },
    duzenleHtml: function (fx, b) {
      var i = sxFxIndex(b, fx);
      var preset = fx.preset || (sxNum(fx.power, 40) >= 65 ? 'guclu' : sxNum(fx.power, 40) >= 25 ? 'orta' : 'hafif');
      var ch = function (k, ex) { return i > -1 ? sxFxSetAttr(i, k, ex) : "void 0"; };
      return '<div class="comp-stack">' +
        sxSel([['hafif', 'Hafif'], ['orta', 'Orta'], ['guclu', 'Güçlü'], ['ozel', 'Özel']], preset,
          'sxFxPreset(' + i + ',this.value)', 'Ön ayar', 'satir-sarsinti-onayar') +
        '<div class="nfs">' + sxNf('Şiddet', sxNum(fx.power, 40, 5, 100), '%', 5, 100, ch('power', '+this.value')) +
        sxNf('Süre', sxNum(fx.dur, .4, .1, 3), 'sn', .1, 3, ch('dur', '+this.value')) + '</div>' +
        sxSel([['bas', 'Satır başında'], ['son', 'Satır sonunda']], fx.at || 'bas', ch('at', 'this.value'), 'Ne zaman') +
        '</div>';
    },
    uygula: function (fx, b, OY) {
      if (!OY) return;
      var power = sxNum(fx.power, 40, 0, 100);
      if (fx.preset && SARS_ONAYAR[fx.preset] && fx.preset !== 'ozel' && fx.power === undefined) power = SARS_ONAYAR[fx.preset].power;
      var dur = sxNum(fx.dur, .4, .05, 3);
      if (fx.at === 'son') {
        var bid = b && b.id;
        setTimeout(function () {
          try { if (OY.st && OY.st.last === bid) sxShakeNow(OY, power, dur, 10); } catch (e) { }
        }, 1100);
      } else sxQueueShake(OY, power, dur, 10);
    }
  };
  window.sxFxPreset = function (i, preset) {
    var blk = null;
    try { blk = blockById(U.sel.id)[0]; } catch (e) { }
    if (!blk || !blk.effects || !blk.effects[i]) return;
    var p = SARS_ONAYAR[preset] || SARS_ONAYAR.orta;
    var apply = function () {
      blk.effects[i].preset = preset;
      if (preset !== 'ozel') { blk.effects[i].power = p.power; blk.effects[i].dur = p.dur; }
    };
    if (typeof mut === 'function') mut('Sarsıntı ön ayarı', apply); else apply();
  };

  R.efektler.kamera = {
    ad: 'Kamera', ikon: 'fit',
    yeni: function () { return { zoom: 120, panX: 0, panY: 0, rot: 0, focus: '', dur: .8, ease: 'yumusak' }; },
    ozet: function (fx) { return '%' + sxNum(fx.zoom, 120) + ' · ' + sxNum(fx.dur, .8) + ' sn'; },
    duzenleHtml: function (fx, b) {
      var i = sxFxIndex(b, fx);
      var ch = function (k, ex) { return i > -1 ? sxFxSetAttr(i, k, ex) : 'void 0'; };
      return '<div class="comp-stack" data-tur="satir-kamera">' +
        '<div class="nfs">' +
        sxNf('Yakınlaştır', sxNum(fx.zoom, 120, 20, 300), '%', 20, 300, ch('zoom', '+this.value')) +
        sxNf('Kaydır X', sxNum(fx.panX, 0, -100, 100), '%', -100, 100, ch('panX', '+this.value')) +
        sxNf('Kaydır Y', sxNum(fx.panY, 0, -100, 100), '%', -100, 100, ch('panY', '+this.value')) +
        sxNf('Süre', sxNum(fx.dur, .8, 0, 10), 'sn', 0, 10, ch('dur', '+this.value')) + '</div>' +
        sxSel(sxFxObjsOpts(b), fx.focus || '', ch('focus', 'this.value'), 'Odak nesnesi') +
        sxSel([['dogrusal', 'Doğrusal'], ['yumusak', 'Yumuşak'], ['giris', 'Yavaş giriş'], ['cikis', 'Yavaş çıkış'], ['yay', 'Yaylı']], fx.ease || 'yumusak', ch('ease', 'this.value'), 'Yumuşatma eğrisi') +
        '<div data-tur="kamera-donus"><div class="fld-hd"><span class="lab" style="margin:0">Dönüş</span></div>' +
        '<input type="number" class="field" value="0" disabled aria-disabled="true"><div class="cap">Kamera dönüşü sürüm 1\'de kapalı.</div></div>' +
        '</div>';
    },
    uygula: function (fx, b, OY) {
      if (!OY) return;
      var st = sxSt(OY);
      st.rowCamFx = { zoom: fx.zoom, panX: fx.panX, panY: fx.panY, rot: 0, focus: fx.focus || '', dur: fx.dur, ease: fx.ease };
    }
  };

  R.efektler.ekran = {
    ad: 'Ekran efekti', ikon: 'sliders',
    yeni: function () { return { flasRenk: '#ffffff', flasSure: .5, flasSiddet: 70, vinyet: 0, vinyetRenk: '#000000', tonRenk: '#3a6ea5', tonOran: 0, colorFilter: 'yok' }; },
    ozet: function (fx) {
      var parts = [];
      if (sxNum(fx.flasSiddet, 0, 0, 100) > 0) parts.push('Flaş');
      if (sxNum(fx.vinyet, 0, 0, 100) > 0) parts.push('Vinyet');
      if (sxNum(fx.tonOran, 0, 0, 100) > 0) parts.push('Ton');
      if (fx.colorFilter && fx.colorFilter !== 'yok') parts.push(({ gece: 'Gece', sepya: 'Sepya', soluk: 'Soluk', sicak: 'Sıcak' })[fx.colorFilter] || fx.colorFilter);
      return parts.join(' · ') || 'Boş';
    },
    duzenleHtml: function (fx, b) {
      var i = sxFxIndex(b, fx);
      var ch = function (k, ex) { return i > -1 ? sxFxSetAttr(i, k, ex) : 'void 0'; };
      var flasA = sxNum(fx.flasSiddet, 0, 0, 100) > 0;
      var vinA = sxNum(fx.vinyet, 0, 0, 100) > 0;
      var tonA = sxNum(fx.tonOran, 0, 0, 100) > 0;
      return '<div class="comp-stack" data-tur="satir-ekran-efekti">' +
        '<div data-tur="ekran-flas"><div class="nfs">' +
        sxNf('Flaş şiddeti', sxNum(fx.flasSiddet, 0, 0, 100), '%', 0, 100, ch('flasSiddet', '+this.value')) +
        (flasA ? sxNf('Flaş süresi', sxNum(fx.flasSure, .5, .05, 3), 'sn', .05, 3, ch('flasSure', '+this.value')) : '') + '</div>' +
        (flasA ? '<div class="fld-hd"><span class="lab" style="margin:0">Flaş rengi</span><input type="color" value="' + sxSafeColor(fx.flasRenk, '#ffffff') + '" onchange="' + ch('flasRenk', 'this.value') + '" aria-label="Flaş rengi"></div>' : '') + '</div>' +
        '<div data-tur="ekran-vinyet">' + sxNf('Vinyet', sxNum(fx.vinyet, 0, 0, 100), '%', 0, 100, ch('vinyet', '+this.value')) +
        (vinA ? '<div class="fld-hd"><span class="lab" style="margin:0">Vinyet rengi</span><input type="color" value="' + sxSafeColor(fx.vinyetRenk, '#000000') + '" onchange="' + ch('vinyetRenk', 'this.value') + '" aria-label="Vinyet rengi"></div>' : '') + '</div>' +
        '<div data-tur="ekran-ton">' + sxNf('Renk tonu', sxNum(fx.tonOran, 0, 0, 100), '%', 0, 100, ch('tonOran', '+this.value')) +
        (tonA ? '<div class="fld-hd"><span class="lab" style="margin:0">Ton rengi</span><input type="color" value="' + sxSafeColor(fx.tonRenk, '#3a6ea5') + '" onchange="' + ch('tonRenk', 'this.value') + '" aria-label="Ton rengi"></div>' : '') + '</div>' +
        sxSel([['yok', 'Yok'], ['gece', 'Soğuk gece'], ['sepya', 'Sepya'], ['soluk', 'Soluk'], ['sicak', 'Sıcak']], fx.colorFilter || 'yok', ch('colorFilter', 'this.value'), 'Renk filtresi') +
        '</div>';
    },
    uygula: function (fx, b, OY) {
      if (!OY) return;
      var st = sxSt(OY);
      st.rowEkranFx = fx;
      if (sxNum(fx.flasSiddet, 0, 0, 100) > 0 && !sxAzalt(OY)) {
        st.flashPending = { renk: fx.flasRenk, sure: fx.flasSure, siddet: fx.flasSiddet };
      }
    }
  };

  R.efektler.parcacik = {
    ad: 'Parçacık', ikon: 'layers',
    yeni: function () { return { tur: 'yagmur', miktar: 50 }; },
    ozet: function (fx) {
      return (({ yagmur: 'Yağmur', kar: 'Kar', toz: 'Toz', yaprak: 'Yaprak', kivilcim: 'Kıvılcım', sis: 'Sis' })[fx.tur] || fx.tur || '') + ' · %' + sxNum(fx.miktar, 50);
    },
    duzenleHtml: function (fx, b) {
      var i = sxFxIndex(b, fx);
      var ch = function (k, ex) { return i > -1 ? sxFxSetAttr(i, k, ex) : 'void 0'; };
      return '<div class="comp-stack" data-tur="satir-parcacik">' +
        sxSel([['yagmur', 'Yağmur'], ['kar', 'Kar'], ['toz', 'Toz zerreleri'], ['yaprak', 'Yaprak'], ['kivilcim', 'Kıvılcım'], ['sis', 'Sis']], fx.tur || 'yagmur', ch('tur', 'this.value'), 'Parçacık türü', 'parcacik-turu') +
        sxNf('Miktar', sxNum(fx.miktar, 50, 0, 100), '%', 0, 100, ch('miktar', '+this.value')) + '</div>';
    },
    uygula: function (fx, b, OY) {
      if (!OY) return;
      sxSt(OY).rowParFx = fx;
    }
  };

  /* ---------- Sahne Önizle (ED-23) + nesne önizle ---------- */
  var sxPreviewTok = 0;
  function sxPreviewCleanup(stageEl) {
    if (!stageEl) return;
    stageEl.querySelectorAll('.sx-preview-fx').forEach(function (el) { try { el.remove(); } catch (e) { } });
    stageEl.classList.remove('sx-previewing');
    try { stageEl.style.transform = ''; stageEl.style.clipPath = ''; } catch (e) { }
  }
  async function sxOnizle() {
    var stageEl = null;
    try { stageEl = document.querySelector('#stage:not(.stage-playing)') || document.querySelector('#stage'); } catch (e) { }
    if (typeof U === 'undefined' || !U.scene) return;
    var scn = sxScene(U.scene);
    if (!scn) return;
    var kamC = sxComp(scn, 'kamera');
    var gecC = (scn.comps || []).find(function (c) { return c.t === 'gecis' && (c.when === 'giris' || c.when === 'ikisi' || !c.when); }) || null;
    var efC = sxComp(scn, 'efekt');
    var vidC = sxComp(scn, 'video');
    if (!kamC && !gecC && !efC && !vidC) {
      if (typeof toast === 'function') toast('Önizle için sahnede kamera, geçiş, efekt ya da video bileşeni yok');
      return;
    }
    var tok = ++sxPreviewTok;
    if (!stageEl) {
      /* telefonda Denetçi sayfası tuvali kaldırır: önce sahne paneline dön */
      try { if (window.DOCK && DOCK.openPanel) DOCK.openPanel('sahne'); } catch (e) { }
      await sxWait(500, tok, []);
      try { stageEl = document.querySelector('#stage:not(.stage-playing)') || document.querySelector('#stage'); } catch (e) { }
      if (!stageEl) return;
    }
    sxPreviewCleanup(stageEl);
    stageEl.classList.add('sx-previewing');
    var fakeOY = (typeof OY !== 'undefined' && OY) ? OY : {};
    var reduced = sxAzalt(fakeOY);
    var timers = [];
    /* ekran katmanları + parçacık önde */
    var ovs = [];
    function addOv(cls, style, html) {
      var d = document.createElement('div');
      d.className = cls + ' sx-preview-fx';
      if (style) d.style.cssText = style;
      if (html) d.innerHTML = html;
      stageEl.appendChild(d);
      ovs.push(d);
      return d;
    }
    if (efC) {
      if (sxNum(efC.tonOran, 0, 0, 100) > 0) addOv('sx-ton', 'background:' + sxHexA(efC.tonRenk, sxNum(efC.tonOran, 0, 0, 100) / 100));
      if (sxNum(efC.vinyet, 0, 0, 100) > 0) {
        var vin = sxNum(efC.vinyet, 0, 0, 100);
        addOv('sx-vinyet sx-fx-katman', 'background:radial-gradient(ellipse at center, rgba(0,0,0,0) ' + Math.max(18, 100 - vin * .85) + '%, ' + sxHexA(efC.vinyetRenk || '#000000', Math.min(1, vin / 100 + .15)) + ' 100%)');
      }
      var pl = [];
      if (efC.weather && efC.weather !== 'yok') pl.push({ type: efC.weather, amt: sxNum(efC.weatherAmt, 50, 0, 100) });
      if (efC.particle && efC.particle !== 'yok') pl.push({ type: efC.particle, amt: sxNum(efC.particleAmt, 50, 0, 100) });
      if (pl.some(function (L) { return L.type === 'sis'; })) addOv('sx-sis', '');
      var cvl = pl.filter(function (L) { return L.type !== 'sis'; });
      if (cvl.length && !reduced) {
        var cv = document.createElement('canvas');
        cv.className = 'sx-weather-canvas sx-preview-fx';
        stageEl.appendChild(cv);
        ovs.push(cv);
        timers.push(setTimeout(function () { try { cv.remove(); } catch (e) { } }, 3600));
        sxStartParticles(cv, cvl, reduced);
      }
      if (sxNum(efC.flasSiddet, 0, 0, 100) > 0 && !reduced) {
        var fl = addOv('sx-flash sx-fx-katman', 'background:' + sxSafeColor(efC.flasRenk, '#ffffff'));
        if (fl.animate) {
          try { fl.animate([{ opacity: sxNum(efC.flasSiddet, 70, 0, 100) / 100 }, { opacity: 0 }], { duration: Math.max(60, sxNum(efC.flasSure, .5, .05, 3) * 1000), easing: 'ease-out', fill: 'forwards' }); } catch (e) { }
        }
      }
    }
    if (vidC) {
      var vov = addOv('sx-video sx-stage-video', '', '');
      var vsrc = sxVideoSrc(vidC);
      var skip = vidC.skippable !== false ? '<button type="button" class="b sec sx-video-atla" data-a="sxStageVideoBitir" data-tur="video-atla">Atla</button>' : '';
      if (vsrc) {
        vov.innerHTML = '<video src="' + vsrc + '" playsinline style="width:100%;height:100%;object-fit:contain;background:#000"></video>' + skip;
        var vv = vov.querySelector('video');
        vv.volume = sxNum(vidC.vol, 100, 0, 100) / 100;
        var pr = vv.play && vv.play(); if (pr && pr.catch) pr.catch(function () { });
        vv.addEventListener('ended', function () { try { vov.remove(); } catch (e) { } });
      } else {
        vov.innerHTML = '<div class="sx-video-ph">' + (typeof ic === 'function' ? ic('play', 30) : '') + '<b>Ara sahne</b><span>' +
          (typeof esc === 'function' ? esc(vidC.file || 'Video dosyası seçilmedi') : '') + '</span><div class="sx-vid-bar"><i></i></div></div>' + skip;
        var bar = vov.querySelector('.sx-vid-bar i'); if (bar) bar.style.animationDuration = '4s';
        timers.push(setTimeout(function () { try { vov.remove(); } catch (e) { } }, 4000));
      }
    }
    /* geçiş */
    if (gecC) {
      var kind = sxKind(gecC.kind);
      var dur = reduced ? .18 : sxNum(gecC.dur, .6, 0, 5);
      if (reduced) kind = 'crossfade';
      if (kind !== 'yok' && dur > 0) {
        if (kind.indexOf('itme-') === 0 && stageEl.animate) {
          var yon = kind.replace('itme-', '');
          var from = 'translate(' + (yon === 'sol' ? '-100%' : yon === 'sag' ? '100%' : '0') + ',' + (yon === 'yukari' ? '-100%' : yon === 'asagi' ? '100%' : '0') + ')';
          try { stageEl.animate([{ transform: from }, { transform: 'translate(0,0)' }], { duration: dur * 1000, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'none' }); } catch (e) { }
          await sxWait(dur * 1000, tok, timers);
        } else if (kind === 'iris-iceri' && stageEl.animate) {
          try { stageEl.animate([{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(80% at 50% 50%)' }], { duration: dur * 1000, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'none' }); } catch (e) { }
          await sxWait(dur * 1000, tok, timers);
        } else {
          var veil = document.createElement('div');
          veil.className = 'sx-veil sx-preview-fx sx-t-' + kind;
          veil.style.animationDuration = dur + 's';
          veil.style.setProperty('--sx-renk', sxSafeColor(gecC.renk, '#000000'));
          if (kind === 'renge-solma') veil.style.background = sxSafeColor(gecC.renk, '#000000');
          if (kind === 'flas') veil.style.background = sxSafeColor(gecC.renk, '#ffffff');
          stageEl.appendChild(veil);
          ovs.push(veil);
          await sxWait(dur * 1000, tok, timers);
        }
      }
      if (tok !== sxPreviewTok) return;
      /* sahne öğesi arada yenilenmiş olabilir; güncel öğeden devam et */
      try { var ns1 = document.querySelector('#stage:not(.stage-playing)') || document.querySelector('#stage'); if (ns1) stageEl = ns1; } catch (e) { }
      /* kamera sarsıntısı ön ayarı/şiddeti önizlemede */
      var shk = 0, shkDur = .6;
      if (efC && sxNum(efC.shake, 0, 0, 100) > 0) { shk = sxNum(efC.shake, 0, 0, 100); }
      if (kamC && sxNum(kamC.shake, 0, 0, 100) > 0) { shk = sxNum(kamC.shake, 0, 0, 100); shkDur = sxNum(kamC.shakeDur, .6, .05, 3); }
      if (shk > 0 && !reduced && stageEl.animate) {
        var baseT = kamC ? sxCamT(sxCamFrom(kamC), null, 1) : { transform: 'translate(0%,0%) scale(1)' };
        try { stageEl.animate(sxShakeFrames(baseT, shk, shkDur, kamC ? sxNum(kamC.shakeFreq, 10, 2, 30) : 10), { duration: shkDur * 1000, easing: 'linear', fill: 'none' }); } catch (e) { }
        await sxWait(shkDur * 1000, tok, timers);
      }
    }
    /* kamera */
    if (kamC && tok === sxPreviewTok) {
      try { var ns2 = document.querySelector('#stage:not(.stage-playing)') || document.querySelector('#stage'); if (ns2) stageEl = ns2; } catch (e) { }
      var cam = sxCamFrom(kamC);
      var fin = sxCamT(cam, null, 1);
      var cdur = reduced ? 0 : cam.dur * 1000;
      stageEl.style.transformOrigin = fin.origin;
      if (cdur > 0 && stageEl.animate) {
        try { stageEl.animate([{ transform: 'translate(0%,0%) scale(1)' }, { transform: fin.transform }], { duration: cdur, easing: EASE_MAP[cam.ease] || 'linear', fill: 'forwards' }); }
        catch (e) { }
        await sxWait(cdur, tok, timers);
        if (tok !== sxPreviewTok) return;
        try { var ns3 = document.querySelector('#stage:not(.stage-playing)') || document.querySelector('#stage'); if (ns3) stageEl = ns3; } catch (e) { }
        stageEl.style.transform = fin.transform;
        await sxWait(1700, tok, timers);
        if (tok !== sxPreviewTok) return;
        try { var ns4 = document.querySelector('#stage:not(.stage-playing)') || document.querySelector('#stage'); if (ns4) stageEl = ns4; } catch (e) { }
        try { stageEl.animate([{ transform: fin.transform }, { transform: 'translate(0%,0%) scale(1)' }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'none' }); } catch (e) { }
        stageEl.style.transform = '';
      } else {
        stageEl.style.transform = fin.transform;
        await sxWait(1700, tok, timers);
        if (tok === sxPreviewTok) stageEl.style.transform = '';
      }
    }
    if (tok === sxPreviewTok) {
      timers.push(setTimeout(function () { if (tok === sxPreviewTok) sxPreviewCleanup(stageEl); }, 600));
    }
  }

  if (typeof A !== 'undefined') {
    A.sxOnizle = function (el, e) { if (e) e.stopPropagation(); sxOnizle(); };
    A.sxVideoAtla = function (el, e) {
      if (e) e.stopPropagation();
      try { sxVideoBitir(typeof OY !== 'undefined' ? OY : null); } catch (err) { }
    };
    A.sxStageVideoBitir = function (el, e) {
      if (e) e.stopPropagation();
      sxPreviewTok++;
      var stEl = document.querySelector('#stage');
      sxPreviewCleanup(stEl);
      try { el.closest('.sx-video') && el.closest('.sx-video').remove(); } catch (err) { }
    };
    A.sxObjOnizle = function (el, e) {
      if (e) e.stopPropagation();
      try {
        var oid = el.dataset.o, sid = (typeof U !== 'undefined' && U.scene) || null;
        var o = sid ? sxObjs(sid).find(function (x) { return x.id === oid; }) : null;
        if (!o) return;
        var en = o.enter && typeof o.enter === 'object' ? o.enter : { effect: 'crossfade', duration: .6, direction: 'sag' };
        if (sxKind(en.effect) === 'yok') {
          if (typeof toast === 'function') toast('Önce bir giriş efekti seç');
          return;
        }
        var target = document.querySelector('#stage .ob[data-o="' + oid + '"]');
        var stageEl = document.querySelector('#stage');
        var ghost = null;
        if (!target && stageEl) {
          var gh = sxGhostHtml(o, sxScene(sid));
          if (gh.inner) {
            ghost = document.createElement('div');
            ghost.className = 'ob sx-obj-ghost';
            ghost.style.cssText = gh.style + ';position:absolute';
            ghost.innerHTML = gh.inner;
            stageEl.appendChild(ghost);
            target = ghost;
          }
        }
        if (target) {
          var an = sxObjAnims(target, en.effect, en.direction, sxNum(en.duration, .6, .05, 5), 'giris');
          if (ghost) setTimeout(function () { try { ghost.remove(); } catch (err) { } }, sxNum(en.duration, .6, .05, 5) * 1000 + 150);
          if (!an && ghost) setTimeout(function () { try { ghost.remove(); } catch (err) { } }, 80);
        }
      } catch (err) { console.warn('A3 nesne önizle:', err); }
    };
  }
})();
