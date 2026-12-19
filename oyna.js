/* Önizleme: oyunu editörün içinde, seçili cihaz çerçevesinde oynatmak. */
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const OY_DEVICES = [
  { id: 'desktop', name: 'Masaüstü 16:9', w: 16, h: 9, kind: 'desktop', r: 10 },
  { id: 'wide', name: 'Geniş ekran 21:9', w: 21, h: 9, kind: 'desktop', r: 10 },
  { id: 'old', name: 'Eski monitör 4:3', w: 4, h: 3, kind: 'desktop', r: 8 },
  { id: 'tablet', name: 'Tablet 4:3', w: 4, h: 3, kind: 'tablet', r: 18 },
  { id: 'phone', name: 'Telefon 19.5:9', w: 19.5, h: 9, kind: 'phone', r: 28 },
];

const OY = {
  st: null, hist: [], typing: null, shown: 0, auto: false, speed: 1,
  inline: false,
  screen: 'play',
  backScreen: 'play',
  audio: { master: 85, music: 75, ambient: 70, sfx: 80, voice: 90 },
  device: innerWidth < 760 ? 'phone' : 'desktop',
  devRot: innerWidth < 760 ? 'dikey' : 'yatay',
  mismatchMode: 'dondur',
  qmenuOpen: false,
  phoneFit: true,
  tam: false,
  telTamMi() { return !!(window.matchMedia && matchMedia('(max-width:760px), (max-height:500px) and (orientation:landscape)').matches); },
  _noAnim: false,
  chg: new Set(), autoT: null,
  screenStack: [],
  _typeWaitT: null, _typeState: null, _bekleFxUntil: 0,
  _hk(ad, ...a) { return window.ROWL ? ROWL.cagir(ad, ...a) : []; },
  _hkHtml(ad, ...a) { return this._hk(ad, ...a).filter(x => typeof x === 'string' && x).join(''); },
  tercih: null,
  _kayitSayfa: 1,
  debugDuraklat: false,
  kesmede: null, _kesmeIzin: null, _adimIzin: false,
  _sure: 0, _sureBasla: 0, _testVars: null, _tusBekle: null, _secimOdakOpt: 0, _sanalPad: false, _padBekle: null,
  _histPush(s) {
    this.hist.push(s);
    const lim = Math.max(1, Math.min(500, Number(S.project?.geriAdim) || 50));
    if (this.hist.length > lim) this.hist.splice(0, this.hist.length - lim);
  },
  _metni(b) {
    if (!b || typeof b.text !== 'string') return (b && b.text) || '';
    const dil = this.tercih?.dil;
    if (dil && dil !== 'tr' && window.ROWL) {
      const r = this._hk('ceviri', b, dil).find(x => typeof x === 'string' && x);
      if (r) return r;
    }
    return b.text;
  },
  _uiMetni(ekran, anahtar, yedek) {
    try { const t = S.playerUi?.screens?.[ekran]?.texts?.[anahtar]; if (typeof t === 'string' && t.trim()) return t; } catch (e) { }
    return yedek;
  },
  _tusAd(k) {
    const varsayilan = { ilerle: ' ', geri: 'ArrowLeft', hizliKayit: 'F5', hizliYukle: 'F9', otomatik: 'o', atlaTus: '.', gecmis: 'h', yukari: 'ArrowUp', asagi: 'ArrowDown', sol: 'ArrowLeft', sag: 'ArrowRight', duraklat: 'Escape' };
    const t = this.tercih?.tuslar?.[k];
    return t || varsayilan[k] || '';
  },
  /* Z2/OY-57: tema yazı tipi zinciri birincil → yedek → sistem */
  _fontAile(ad) {
    const a = String(ad || '').trim();
    if (a === 'Inter') return "'Inter',system-ui,sans-serif";
    if (a === 'Literata') return "'Literata',Georgia,serif";
    if (a === 'Serif') return "Georgia,'Times New Roman',serif";
    if (a === 'Sistem') return "system-ui,-apple-system,'Segoe UI',sans-serif";
    if (!a) return '';
    return "'" + a.replace(/'/g, '') + "',Georgia,serif";
  },
  _fontZinciri(th) {
    let tema = th;
    if (!tema) { try { tema = S.playerUi?.projectTheme; } catch (e) { } }
    if (!tema || !tema.font) return '';
    const parcalar = [];
    const ekle = s => { if (s && !parcalar.includes(s)) parcalar.push(s); };
    ekle(this._fontAile(tema.font));
    ekle(this._fontAile(tema.fontYedek));
    const birincil = this._fontAile(tema.font);
    ekle(/serif/i.test(birincil) ? 'Georgia,serif' : 'system-ui,sans-serif');
    return parcalar.join(',');
  },
  /* Oyuncu arayüzü teması (zemin/kutu/yazı/vurgu/köşe): oyun alanına CSS değişkeni olarak yazılır; ekran özel temaya sahipse o geçerli */
  _temaUygula(g) {
    const el = g || (typeof this.gameEl === 'function' ? this.gameEl() : null);
    if (!el) return;
    const pui = S.playerUi; const base = pui && pui.projectTheme;
    if (!base) return;
    const sid = this.screen === 'title' ? 'baslik' : this.screen;
    const scr = pui.screens && pui.screens[sid];
    const th = scr && scr.useCustom ? { ...base, ...(scr.theme || {}) } : base;
    const yaz = (k, v) => { if (v === undefined || v === null || v === '') el.style.removeProperty(k); else el.style.setProperty(k, String(v)); };
    yaz('--oy-bg', th.bg); yaz('--oy-surface', th.surface); yaz('--oy-text', th.text); yaz('--oy-accent', th.accent);
    yaz('--oy-radius', th.radius !== undefined && th.radius !== '' ? th.radius + 'px' : '');
  },
  secenekDurumu(o) {
    if (!o || !o.when || !o.when.var || !this.st) return 'acik';
    const ok = window.ROWL ? ROWL.kosul(this.st.vars, o.when) : false;
    if (ok) return 'acik';
    return o.ifFalse === 'gizle' ? 'gizli' : 'kilitli';
  },
  devam() {
    if (!this.st) return;
    this.st.wait = null;
    this.step();
  },
  git(sid) { if (sid && S.scenes[sid]) this.enter(sid); },
  ekranAc(id) {
    if (!id || !(window.ROWL && ROWL.ekranlar[id])) return false;
    this.screenStack = this.screenStack || [];
    this.screenStack.push(this.screen);
    this.backScreen = this.screen;
    this.screen = id;
    this.draw(false);
    return true;
  },
  handleEsc() {
    if (this.inline) return false;
    if (!['save', 'load', 'settings', 'log', 'gallery', 'pause', 'play', 'title'].includes(this.screen) && window.ROWL && ROWL.ekranlar[this.screen]) {
      this.screen = (this.screenStack && this.screenStack.pop()) || this.backScreen || 'play';
      this.draw(false);
      return true;
    }
    if (['save', 'load', 'settings', 'log', 'gallery'].includes(this.screen)) {
      this.screen = this.backScreen || 'play';
      this.draw(false);
      return true;
    }
    if (this.screen === 'pause') {
      this.screen = 'play';
      this.draw(false);
      return true;
    }
    if (this.screen === 'play') {
      this.stop();
      this.screen = 'pause';
      this.draw(false);
      return true;
    }
    return false;
  },
  gameEl() { return this.inline ? $('#stage-game') : $('#game'); },
  curDevice() { return OY_DEVICES.find(d => d.id === this.device) || OY_DEVICES[0]; },
  devDims() {
    const d = this.curDevice();
    return this.devRot === 'dikey' ? { w: d.h, h: d.w, dev: d } : { w: d.w, h: d.h, dev: d };
  },
  mismatchInfo() {
    const sc = projectScreen();
    const isDevPortrait = this.devRot === 'dikey';
    if (sc.yon === 'yatay' && isDevPortrait) return { kind: 'yatay', note: 'Bu oyun yatay oynanır; telefon dikeyken oyun yan döner ya da bantlı gösterilir' };
    if (sc.yon === 'dikey' && !isDevPortrait) return { kind: 'dikey', note: 'Bu oyun dikey oynanır; ekran yatayken oyun dik döner ya da bantlı gösterilir' };
    return null;
  },
  reset(sid) {
    this.stop();
    this.screen = 'play';
    this.backScreen = 'play';
    const startSid = sid || S.start;
    this.st = { sid: startSid, startSid, bi: -1, vars: Object.fromEntries(S.vars.map(v => [v.id, v.v])), path: [startSid], last: null, choice: null, ended: false, wait: null };
    if (this._testVars) { for (const [k, v] of Object.entries(this._testVars)) if (k in this.st.vars) this.st.vars[k] = v; this._testVars = null; }
    this.hist = []; this.chg = new Set(); this._noAnim = false; this.qmenuOpen = false; this.screenStack = []; this._bekleFxUntil = 0;
    this.debugDuraklat = false; this.kesmede = null; this._kesmeIzin = null; this._adimIzin = false;
    this._sure = 0; this._sureBasla = Date.now();
    this._hk('sahneGiris', startSid, this);
    this.next(true);
  },
  stop() { clearInterval(this.typing); this.typing = null; clearTimeout(this.autoT); clearTimeout(this._typeWaitT); this._typeWaitT = null; this._typeState = null; },
  blocks() { return S.scenes[this.st.sid]?.blocks || []; },
  cur() { return this.blocks()[this.st.bi]; },
  next(first) {
    if (!this.st || this.st.ended) return;
    if (this.typing || this._typeWaitT) { this.finishType(); return; }
    const kesmeAdimi = !!this.kesmede;
    if (this.kesmede) { this._kesmeIzin = this.kesmede; this.kesmede = null; }
    if (this.debugDuraklat && !this._adimIzin && !kesmeAdimi && !first) return;
    if (this.st.wait) return;
    if (this._bekleFxUntil && Date.now() < this._bekleFxUntil) return;
    if (this.st.choice) return;
    if (!first) this._histPush(JSON.stringify(this.st));
    this.chg = first ? this.chg : new Set();
    this.step();
  },
  step() {
    const st = this.st; st.bi++;
    const b = this.cur();
    if (!b) { st.ended = true; this.draw(); return; }
    if (b.t === 'narr' || b.t === 'line') {
      st.last = b.id; st.choice = null;
      this._bekleFxUntil = 0;
      if (Array.isArray(b.effects)) for (const fx of b.effects) {
        const reg = window.ROWL && ROWL.efektler && ROWL.efektler[fx.t];
        if (reg && typeof reg.uygula === 'function') { try { reg.uygula(fx, b, this); } catch (e) { console.warn('Efekt hatası (' + fx.t + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Efekt hatası (' + fx.t + ')', 'warn'); } }
        if (fx.t === 'bekle') {
          const ms = Math.max(0, (Number(fx.dur) || 0) * 1000);
          if (ms > 0) this._bekleFxUntil = Math.max(this._bekleFxUntil || 0, Date.now() + ms);
        }
      }
      this._hk('satir', b, this);
      if (b.kesme && this._kesmeIzin !== b.id) { this.kesmede = b.id; this.debugDuraklat = true; }
      this.draw(true); return;
    }
    if (b.t === 'choice') { st.choice = b.id; this._secimOdakOpt = 0; this.draw(); return; }
    if (b.t === 'jump') { if (b.to && S.scenes[b.to]) { this.enter(b.to); } else { log('Hedefi olmayan sahne geçişi: ' + (S.scenes[st.sid]?.title || st.sid), 'warn'); st.ended = true; this.draw(); } return; }
    if (b.t === 'cond') {
      if (b.op && b.var && window.ROWL) {
        const ok = ROWL.kosul(st.vars, { var: b.var, op: b.op, value: b.value });
        const hedef = ok ? b.to : b.elseTo;
        if (hedef && S.scenes[hedef]) { this.enter(hedef); return; }
      }
      this.step(); return;
    }
    const kayitli = window.ROWL && ROWL.bloklar && ROWL.bloklar[b.t];
    if (kayitli && typeof kayitli.calis === 'function') {
      let sonuc;
      try { sonuc = kayitli.calis(b, this); } catch (e) { console.warn('Blok çalışma hatası (' + b.t + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Blok çalışma hatası (' + b.t + ')', 'warn'); sonuc = 'devam'; }
      if (sonuc === 'bekle') { st.wait = b.id; this.draw(); return; }
      this.step(); return;
    }
    this.step();
  },
  enter(sid) { const st = this.st; st.sid = sid; st.bi = -1; st.choice = null; st.wait = null; st.path.push(sid); this.kesmede = null; this._kesmeIzin = null; this._hk('sahneGiris', sid, this); this.step(); },
  pick(i) {
    const st = this.st; const [b] = blockById(st.choice); const o = b?.options[i]; if (!o) return;
    if (this.st.wait) return;
    if (this.secenekDurumu(o) !== 'acik') return;
    this._histPush(JSON.stringify(st)); this.chg = new Set();
    if (o.set) for (const [k, v] of Object.entries(o.set)) { st.vars[k] = typeof v === 'boolean' ? v : (st.vars[k] || 0) + v; this.chg.add(k); }
    if (Array.isArray(o.ops)) for (const op of o.ops) {
      if (!op || !op.var) continue;
      st.vars[op.var] = window.ROWL ? ROWL.islem(st.vars, op) : st.vars[op.var];
      this.chg.add(op.var);
    }
    this._hk('secim', b, o, this);
    st.choice = null;
    if (o.to && S.scenes[o.to]) this.enter(o.to); else { log('Hedefi olmayan seçenek: ' + (o.text || 'Seçenek'), 'warn'); st.ended = true; st.unlinked = o.text; this.draw(); }
  },
  back() { if (!this.hist.length) return; this.stop(); this.st = JSON.parse(this.hist.pop()); this.kesmede = null; this._kesmeIzin = null; this.chg = new Set(); this.draw(); },
  skip() {
    this.stop(); this._bekleFxUntil = 0; this._atlama = true;
    const sadeceOkunan = this.tercih?.atla !== 'hepsi';
    let n = 0;
    while (this.st && !this.st.choice && !this.st.wait && !this.st.ended && !this.kesmede && n++ < 200) {
      let okunmamisSatir = false;
      if (sadeceOkunan) {
        const nb = this.blocks()[this.st.bi + 1];
        if (nb && (nb.t === 'line' || nb.t === 'narr')) {
          const ok = typeof this._okunduMu === 'function' ? this._okunduMu(nb.id) : true;
          okunmamisSatir = !ok;
        }
      }
      this._histPush(JSON.stringify(this.st));
      this.step();
      if (okunmamisSatir) break;
    }
    this._atlama = false;
    this.finishType();
  },
  finishType() {
    clearInterval(this.typing); this.typing = null; clearTimeout(this._typeWaitT); this._typeWaitT = null; this._typeState = null;
    const g = this.gameEl();
    g?.querySelector('.anim')?.removeAttribute('data-talk');
    const p = g?.querySelector('#say p');
    const b = this.st.last && blockById(this.st.last)[0];
    if (p && b) p.innerHTML = window.ROWL ? ROWL.metin(this._metni(b), { b, OY: this, yer: 'oyun' }) : esc(this._metni(b));
    const h = g?.querySelector('#hint');
    if (h) h.style.visibility = '';
    this.queueAuto();
  },
  queueAuto() {
    clearTimeout(this.autoT);
    if (!this.st || this.debugDuraklat || this.kesmede) return;
    const bekleKalan = this._bekleFxUntil && Date.now() < this._bekleFxUntil ? this._bekleFxUntil - Date.now() : 0;
    const gorunur = this.inline || this.screen === 'play';
    const panelde = panelGorunur('oyna') || (panelGorunur('sahne') && U.stagePlay);
    if (!gorunur || !panelde || this.st.choice || this.st.wait || this.st.ended) return;
    const lb = this.st.last && blockById(this.st.last)[0];
    const satirAuto = lb && Number(lb.auto) > 0 ? Number(lb.auto) : 0;
    if (satirAuto > 0) { this.autoT = setTimeout(() => this.next(), satirAuto * 1000 + bekleKalan); return; }
    if (this.auto) this.autoT = setTimeout(() => this.next(), 1800 / this.speed + bekleKalan);
  },
  type(text) {
    const g = this.gameEl();
    const p = g?.querySelector('#say p'); if (!p) return;
    const b = this.st.last && blockById(this.st.last)[0];
    const html = window.ROWL ? ROWL.metin(text, { b, OY: this, yer: 'oyun' }) : esc(text);
    if (RM.matches || this.tercih?.hareket || this.speed >= 4) { p.innerHTML = html; g?.querySelector('.anim')?.removeAttribute('data-talk'); this.queueAuto(); return; }
    p.innerHTML = html;
    /* metin düğümlerini sırayla aç; data-bekle durur, data-hiz çarpanı uygulanır */
    const nodes = [], markers = [];
    let total = 0;
    const walk = (node, mul) => {
      let m = mul;
      if (node.nodeType === 1) {
        const bek = node.getAttribute && node.getAttribute('data-bekle');
        if (bek !== null && bek !== undefined && bek !== '') markers.push({ at: total, ms: Math.max(0, Number(bek) || 0), done: false });
        const hz = node.getAttribute && node.getAttribute('data-hiz');
        if (hz !== null && hz !== undefined && hz !== '') { const f = Number(hz); if (!isNaN(f) && f > 0) m = mul * f; }
      }
      if (node.nodeType === 3) {
        if (node.nodeValue.length) { nodes.push({ node, full: node.nodeValue, mul: m, start: total }); total += node.nodeValue.length; node.nodeValue = ''; }
        return;
      }
      [...node.childNodes].forEach(c => walk(c, m));
    };
    walk(p, 1);
    if (!total) { this.finishType(); return; }
    const h = g?.querySelector('#hint'); if (h) h.style.visibility = 'hidden';
    const durum = { nodes, markers, total, pos: 0, b };
    this._typeState = durum;
    const render = () => {
      for (const n of nodes) {
        const vis = Math.max(0, Math.min(n.full.length, durum.pos - n.start));
        n.node.nodeValue = n.full.slice(0, vis);
      }
    };
    const mulAt = pos => { const n = nodes.find(x => pos >= x.start && pos < x.start + x.full.length); return n ? n.mul : 1; };
    const adim = () => {
      const mk = markers.find(x => !x.done && x.at <= durum.pos);
      if (mk) {
        mk.done = true;
        clearInterval(this.typing); this.typing = null;
        this._typeWaitT = setTimeout(() => { this._typeWaitT = null; if (this._typeState !== durum) return; this.typing = setInterval(adim, 30 / this.speed); }, mk.ms);
        return;
      }
      durum.pos = Math.min(durum.total, durum.pos + Math.max(1, Math.round(2 * mulAt(durum.pos))));
      render();
      this._hk('harf', durum.pos, durum.b, this);
      if (durum.pos >= durum.total) this.finishType();
    };
    this.typing = setInterval(adim, 30 / this.speed);
  },
  draw(animate) {
    this.stop();
    const g = this.gameEl(); if (!g) return;
    if (typeof this._tercihUygula === 'function') { try { this._tercihUygula(g); } catch (e) { } }
    try { const fz = this._fontZinciri(); if (fz) g.style.fontFamily = fz; } catch (e) { }
    try { this._temaUygula(g); } catch (e) { }
    const st = this.st; const s = S.scenes[st.sid]; const lb = st.last && blockById(st.last)[0];
    const lines = sceneLines(st.sid);
    const speaking = lb && blockById(lb.id)[1] === st.sid ? lb : null;
    const lineNum = speaking ? lines.indexOf(speaking) + 1 : 0;
    const objs = ensureObjs(st.sid);
    const showChr = lb && lb.t === 'line' && blockById(lb.id)[1] === st.sid ? lb : [...this.blocks().slice(0, st.bi + 1)].reverse().find(b => b.t === 'line');
    const charObj = showChr ? objs.find(o => o.comps.some(c => c.t === 'karakter' && c.char === showChr.who)) : null;
    const ch = showChr && S.characters[showChr.who];
    const chrHasImg = showChr && ch ? exprHasImg(showChr.who, showChr.face) : false;
    const chrVisible = chrHasImg && showChr && (!charObj || objVisibleAt(charObj, lineNum, st.sid));
    const chb = st.choice && blockById(st.choice)[0];
    const sc = projectScreen();
    const isProjPort = sc.h > sc.w;
    const isPhoneDev = !this.inline && this.curDevice().kind === 'phone';
    const chrLeft = isProjPort ? ({ sol: 34, orta: 50, sag: 66 }[showChr?.pos] || 50) : (POSX[showChr?.pos] || charObj?.x || 50);
    const baseW = charObj?.w || showChr?.size || 30;
    const chrFrac = isProjPort ? Math.min(0.8, (baseW / 100) * 2.15) : (baseW / 100);
    const extraObjsHtml = objs.filter(o => objVisibleAt(o, lineNum, st.sid)).map(o => {
      const res = o.comps.find(c => c.t === 'resim' && !c.bg);
      const met = o.comps.find(c => c.t === 'metin');
      if (!res && !met) return '';
      const op = (o.op ?? 100) / 100;
      const tf = `rotate(${o.rot || 0}deg)`;
      let inner = '';
      if (res) {
        const a = S.assets.find(x => x.id === res.asset);
        if (!a) return '';
        inner = `<div style="position:relative;aspect-ratio:16/9;border-radius:4px;overflow:hidden">${a.url ? `<img src="${a.url}" alt="" style="width:100%;height:100%;object-fit:cover">` : ART.scene(a.art)}</div>`;
      } else if (met) {
        inner = `<div style="font-family:Literata,Georgia,serif;font-size:${met.size}cqh;line-height:1.2;color:#E9E4D0;text-align:center;text-shadow:0 2px 12px rgba(0,0,0,.6)">${esc(met.text)}</div>`;
      }
      return `<div style="position:absolute;left:${o.x}%;top:${o.y}%;width:${o.w}%;transform:translate(-50%,-50%) ${tf};opacity:${op};pointer-events:none">${inner}</div>`;
    }).join('');

    if (!this.inline && this.screen === 'title') {
      const startScene = S.scenes[S.start] || s;
      const chName = S.chapters[0]?.name || '';
      const baslikBtns = window.ROWL ? Object.entries(ROWL.ekranlar).filter(([, d]) => d && d.baslikta).map(([id, d]) => `<button class="oy-mbtn" data-a="oyEkranAc" data-ekran="${esc(id)}">${d.ikon ? ic(d.ikon, 13) : ''}${esc(d.ad || id)}</button>`).join('') : '';
      g.innerHTML = `${sceneArt(startScene)}
        <div class="game-in oy-title">
          <div class="oy-title-scrim"></div>
          <div class="oy-title-box">
            <div class="oy-title-kicker">${esc(chName ? `Bölüm I · ${chName}` : 'Görsel Roman')}</div>
            <h2 class="oy-title-name">${esc(this._uiMetni('baslik', 'title', S.project.name))}</h2>
            <div class="cap" style="margin:-4px 0 2px">${esc(this._uiMetni('baslik', 'sub', ''))}</div>
            <nav class="oy-menu-list" aria-label="Başlık menüsü">
              <button class="oy-mbtn pri" data-a="oyNewGame">${esc(this._uiMetni('baslik', 'btnNew', 'Yeni oyun'))}</button>
              <button class="oy-mbtn" data-a="oyContinue">${esc(this._uiMetni('baslik', 'btnCont', 'Devam et'))}</button>
              <button class="oy-mbtn" data-a="oyOpenSub" data-sub="load">${esc(this._uiMetni('baslik', 'btnLoad', 'Yükle'))}</button>
              <button class="oy-mbtn" data-a="oyOpenSub" data-sub="gallery">${esc(this._uiMetni('baslik', 'btnGal', 'Galeri'))}</button>
              <button class="oy-mbtn" data-a="oyOpenSub" data-sub="settings">${esc(this._uiMetni('baslik', 'btnOpt', 'Ayarlar'))}</button>
              ${baslikBtns}
              <button class="oy-mbtn" data-a="oyTitleQuit">${esc(this._uiMetni('baslik', 'btnQuit', 'Çıkış'))}</button>
            </nav>
            <div class="oy-theme-foot">Başlık ekranı · yazar teması varsayılanı</div>
          </div>
        </div>`;
      this.side();
      this._hk('cizim', g, this);
      return;
    }

    const hizliOgeler = this._hk('hizliMenu', this).reduce((acc, x) => { if (Array.isArray(x)) acc.push(...x); else if (x && typeof x === 'object') acc.push(x); return acc; }, []);
    const hizliHtml = hizliOgeler.map(it => it.a
      ? `<button class="oy-qbtn" data-a="${esc(it.a)}" data-tip="${esc(it.ad || '')}">${it.ikon ? ic(it.ikon, 12) : ''}<span>${esc(it.ad || '')}</span></button>`
      : it.sub ? `<button class="oy-qbtn" data-a="oyOpenSub" data-sub="${esc(it.sub)}" data-tip="${esc(it.ad || '')}">${it.ikon ? ic(it.ikon, 12) : ''}<span>${esc(it.ad || '')}</span></button>` : '').join('');
    const qmenuHtml = `<div class="oy-qmenu ${this.qmenuOpen ? 'open' : ''}" role="toolbar" aria-label="Hızlı oyun menüsü">
      <button class="oy-qbtn oy-qmore" data-a="oyQmenu" aria-label="Hızlı menü" aria-expanded="${!!this.qmenuOpen}">${ic('more', 13)}<span>…</span></button>
      <button class="oy-qbtn" data-a="oyBack" data-tip="Bir adım geri|←" aria-label="Geri" ${this.hist.length ? '' : 'disabled style="opacity:.35"'}>${ic('rewind', 12)}</button>
      <button class="oy-qbtn" data-a="oyOpenSub" data-sub="log" data-tip="Geçmiş">${ic('book', 12)}<span>Geçmiş</span></button>
      <button class="oy-qbtn" data-a="oyOpenSub" data-sub="save" data-tip="Kaydet">${ic('save', 12)}<span>Kaydet</span></button>
      <button class="oy-qbtn" data-a="oyOpenSub" data-sub="load" data-tip="Yükle">${ic('folder', 12)}<span>Yükle</span></button>
      <button class="oy-qbtn ${this.auto ? 'on' : ''}" data-a="oyAuto" data-tip="Otomatik ilerle">${ic(this.auto ? 'pause' : 'play', 11)}<span>Otomatik</span></button>
      <button class="oy-qbtn" data-a="oySkip" data-tip="${this.tercih?.atla === 'hepsi' ? 'Sonraki seçime kadar geç' : 'Okuduğun satırları geç; okumadığın satırda durur'}">${ic('speed', 12)}<span>Atla</span></button>
      <button class="oy-qbtn" data-a="oyOpenSub" data-sub="settings" data-tip="Oyun ayarları">${ic('settings', 12)}<span>Ayarlar</span></button>
      ${hizliHtml}
      ${this.inline ? '' : `<button class="oy-qbtn" data-a="oyPause" data-tip="Duraklatma menüsü|Esc" aria-label="Menü">${ic('more', 13)}</button>`}
    </div>`;

    const katmanlar = this._hk('katman', this);
    let altHtml = '', ustHtml = '';
    for (const k of katmanlar) { if (k && typeof k === 'object') { if (typeof k.alt === 'string') altHtml += k.alt; if (typeof k.ust === 'string') ustHtml += k.ust; } }
    const waitBlk = st.wait ? blockById(st.wait)[0] : null;
    let waitHtml = '';
    const waitDef = waitBlk && window.ROWL && ROWL.bloklar ? ROWL.bloklar[waitBlk.t] : null;
    if (waitDef && typeof waitDef.oyunHtml === 'function') { try { waitHtml = waitDef.oyunHtml(waitBlk, this) || ''; } catch (e) { console.warn('Blok oyun katmanı hatası (' + waitBlk.t + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Blok oyun katmanı hatası (' + waitBlk.t + ')', 'warn'); } }

    const overlayHtml = !this.inline && this.screen !== 'play' ? this.overlayHtml() : '';

    g.innerHTML = `${sceneArt(s)}
      <div class="game-in">
        ${extraObjsHtml}${altHtml}
        ${chrVisible ? `<div class="oy-chr" style="left:${chrLeft}%;width:calc(var(--uw) * ${chrFrac});${showChr !== speaking ? 'filter:brightness(.5)' : showChr.dim ? 'filter:brightness(.45) saturate(.6)' : ''}">${animHtml(showChr.who, showChr.face, { talk: showChr === speaking && animate && this.screen === 'play', elle: showChr === speaking ? showChr.anim : '' })}</div>` : ''}
        <div class="gscrim"></div>
      </div>
      <div class="game-ui">
        ${waitHtml}${ustHtml}
        ${qmenuHtml}
        ${speaking && !chb ? `<div class="say ${speaking.t === 'narr' ? 'narr' : ''}" id="say">${speaking.t === 'line' ? `<b${typeof charNameColorStyle === 'function' ? charNameColorStyle(ch?.color) : ''}>${esc(ch?.name || '')}</b>` : ''}<p>${window.ROWL ? ROWL.metin(this._metni(speaking), { b: speaking, OY: this, yer: 'oyun' }) : esc(this._metni(speaking))}</p></div>${isPhoneDev && this.devRot === 'dikey' && !matchMedia('(max-width:760px)').matches ? '' : `<div class="hint" id="hint">${matchMedia('(max-width:760px)').matches ? 'Dokun: ilerle' : 'Tıkla ya da boşluk · Esc: menü'}</div>`}` : ''}
        ${chb ? `<div class="opts" role="group" aria-label="Seçimler">${chb.options.map((o, i) => {
          const durum = this.secenekDurumu(o);
          if (durum === 'gizli') return '';
          if (durum === 'kilitli') return `<button class="opt locked${this._secimOdakOpt === i ? ' odak' : ''}" data-a="oyPick" data-i="${i}" disabled aria-disabled="true" style="opacity:.5;cursor:not-allowed"><span class="hide-sm" style="opacity:.5;margin-right:12px;font-family:Inter;font-size:12px">${i + 1}</span>${ic('lock', 12)}${window.ROWL ? ROWL.metin(o.text || 'Seçenek', { b: chb, OY: this, yer: 'secim', baglantiSpan: true }) : esc(o.text || 'Seçenek')}</button>${o.ipucu ? `<div class="opt-ipucu" style="font-size:12px;color:var(--t2);padding:2px 10px 6px">${esc(o.ipucu)}</div>` : ''}`;
          return `<button class="opt${this._secimOdakOpt === i ? ' odak' : ''}" data-a="oyPick" data-i="${i}"><span class="hide-sm" style="opacity:.5;margin-right:12px;font-family:Inter;font-size:12px">${i + 1}</span>${window.ROWL ? ROWL.metin(o.text || 'Seçenek', { b: chb, OY: this, yer: 'secim', baglantiSpan: true }) : esc(o.text || 'Seçenek')}</button>`;
        }).join('')}</div>` : ''}
        ${st.ended && this.screen === 'play' ? (() => {
          const bosSahne = !(S.scenes[st.sid]?.blocks?.length); const sc0 = S.scenes[st.sid];
          const sonAd = sc0?.son ? (sc0.sonAd || sc0.title || '') : '';
          const baslik = bosSahne ? 'Bu sahnede henüz satır yok. Yaz kipinde ilk satırını ekle.' : st.unlinked ? 'Bu seçim bir yere bağlanmamış' : 'Son';
          const alt = bosSahne ? '' : st.unlinked ? `“${esc(st.unlinked)}” seçeneğinin hedefi yok. Yaz kipinde seçeneğin yanındaki düğmeden bir sahne seç.` : (sonAd ? esc(sonAd) : '');
          const yazarNotu = (!bosSahne && !st.unlinked) ? '<div class="oy-yazar-notu" data-tur="yazar-notu">Yazar notu (oyuncu görmez): bu sahneden giden yol yok, oyun burada biter.</div>' : '';
          return `<div class="end"><div>${baslik}</div>${alt ? `<div style="font-family:Inter;font-size:15px;color:#E9E4D0;max-width:420px;text-align:center;line-height:21px">${alt}</div>` : ''}${yazarNotu}<div style="display:flex;gap:8px;margin-top:6px"><button class="b sec" data-a="oyRestart">${ic('rewind', 13)}Başa dön</button>${this.inline ? `<button class="b pri" data-a="stageEdit">${ic('edit', 13)}Düzenlemeye dön</button>` : `<button class="b sec" data-a="oyTitle">${ic('flag', 13)}Başlık ekranı</button><button class="b pri" data-a="oyEdit">${ic('edit', 13)}Burayı düzenle</button>`}</div></div>`;
        })() : ''}
        ${overlayHtml}
      </div>`;
    /* Tıklanabilir alanlar sahne nesneleriyle hizalı kalmalı: kamera katmanına geri taşı */
    const giEl = g.querySelector(':scope > .game-in');
    if (giEl) $$('.game-ui .env-area', g).forEach(el => giEl.appendChild(el));
    if (animate && speaking && (this.inline || this.screen === 'play')) this.type(this._metni(speaking));
    else if (this.inline || this.screen === 'play') this.queueAuto();
    this.side();
    const pb = $('#oyAuto'); if (pb) pb.innerHTML = ic(this.auto ? 'pause' : 'play', 14);
    this._hk('cizim', g, this);
  },
  overlayHtml() {
    const s = S.scenes[this.st?.sid];
    if (!['pause', 'save', 'load', 'settings', 'log', 'gallery'].includes(this.screen) && window.ROWL && ROWL.ekranlar[this.screen] && typeof ROWL.ekranlar[this.screen].html === 'function') {
      try { return ROWL.ekranlar[this.screen].html(this) || ''; }
      catch (e) { console.warn('Ekran çizim hatası (' + this.screen + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Ekran çizim hatası (' + this.screen + ')', 'warn'); return ''; }
    }
    if (this.screen === 'pause') {
      const durakBtns = window.ROWL ? Object.entries(ROWL.ekranlar).filter(([, d]) => d && d.duraklatta).map(([id, d]) => `<button class="oy-mbtn" data-a="oyEkranAc" data-ekran="${esc(id)}">${d.ikon ? ic(d.ikon, 13) : ''}${esc(d.ad || id)}</button>`).join('') : '';
      return `<div class="oy-ovl" role="dialog" aria-label="Duraklatma menüsü">
        <div class="oy-ovl-card oy-pause-card">
          <div class="oy-ovl-hd"><div><div class="oy-ovl-t">${esc(this._uiMetni('duraklat', 'title', 'Duraklatıldı'))}</div><div class="oy-ovl-sub">${esc(s?.title || S.project.name)}</div></div></div>
          <div class="oy-menu-list">
            <button class="oy-mbtn pri" data-a="oyResume">${esc(this._uiMetni('duraklat', 'btnResume', 'Devam et'))}</button>
            <button class="oy-mbtn" data-a="oyOpenSub" data-sub="save">${esc(this._uiMetni('duraklat', 'btnSave', 'Kaydet'))}</button>
            <button class="oy-mbtn" data-a="oyOpenSub" data-sub="load">${esc(this._uiMetni('duraklat', 'btnLoad', 'Yükle'))}</button>
            <button class="oy-mbtn" data-a="oyOpenSub" data-sub="settings">${esc(this._uiMetni('duraklat', 'btnOpt', 'Ayarlar'))}</button>
            ${durakBtns}
            <button class="oy-mbtn" data-a="oyTitle">${esc(this._uiMetni('duraklat', 'btnMenu', 'Ana menü'))}</button>
            <button class="oy-mbtn" data-a="oyPanelKapat">Düzenleyiciye dön</button>
          </div>
          <div class="oy-theme-foot">Esc: devam et · Yazar teması varsayılanı</div>
        </div>
      </div>`;
    }
    if (this.screen === 'save' || this.screen === 'load') {
      const isSave = this.screen === 'save';
      const yuvaSayi = Math.max(1, Math.min(100, Math.round(Number(S.project?.kayitYuvaSayisi) || 6)));
      const sayfaSayisi = Math.max(1, Math.ceil(yuvaSayi / 6));
      this._kayitSayfa = Math.max(1, Math.min(sayfaSayisi, this._kayitSayfa || 1));
      const sayfa = this._kayitSayfa;
      const baslangic = (sayfa - 1) * 6 + 1;
      const bitis = Math.min(yuvaSayi, baslangic + 5);
      const kayitlar = typeof this._kayitlar === 'function' ? this._kayitlar() : {};
      const bosMetni = this._uiMetni('kaydet', 'emptySlot', 'Boş yuva');
      const slots = [];
      for (let no = baslangic; no <= bitis; no++) {
        const sl = kayitlar[String(no)];
        const sc = sl?.sceneId && S.scenes[sl.sceneId];
        const kapak = sl?.kapak || {};
        const thumb = sc ? sceneArt(sc) : (kapak.bg ? (typeof ART !== 'undefined' && ART.scene ? ART.scene(kapak.bg) : '') : (sl ? `<span>${esc(kapak.title || sl.sceneName || 'Kayıt')}</span>` : `<span>${esc(bosMetni)}</span>`));
        const sureMetni = sl && typeof this._sureMetni === 'function' ? this._sureMetni(sl.sure != null ? sl.sure : sl.playtime_s) : '';
        const ozet = sl?.ozet || sl?.label?.line || '';
        slots.push(`<button class="oy-slot ${sl ? '' : 'empty'}" data-a="oySlotAct" data-mode="${this.screen}" data-slot="${no}" data-sid="${sc ? sl.sceneId : ''}" data-tur="kayit-yuvasi">
          <div class="oy-slot-th">${thumb}</div>
          <div class="oy-slot-meta"><b>Yuva ${no}${sl ? ` · ${esc(sl.sceneName || sc?.title || '')}` : ''}</b><span>${sl ? esc(sl.tarih || sl.date || '') : 'Kayıt yok'}</span>${sureMetni ? `<span class="oy-slot-sure">${esc(sureMetni)} oynandı</span>` : ''}${ozet ? `<span class="oy-slot-ozet" title="${esc(ozet)}">${esc(ozet)}</span>` : ''}</div>
        </button>`);
      }
      const nav = sayfaSayisi > 1 ? `<div class="oy-kayit-nav"><button class="b sec" data-a="oyKayitSayfa" data-yon="-1" data-tur="kayit-sayfa-onceki" ${sayfa <= 1 ? 'disabled' : ''}>Önceki</button><span class="cap num">Sayfa ${sayfa} / ${sayfaSayisi}</span><button class="b sec" data-a="oyKayitSayfa" data-yon="1" data-tur="kayit-sayfa-sonraki" ${sayfa >= sayfaSayisi ? 'disabled' : ''}>Sonraki</button></div>` : '';
      return `<div class="oy-ovl" role="dialog" aria-label="${isSave ? 'Kaydet' : 'Yükle'}">
        <div class="oy-ovl-card oy-wide-card">
          <div class="oy-ovl-hd"><div class="oy-ovl-t">${esc(isSave ? this._uiMetni('kaydet', 'tabSave', 'Kaydet') : this._uiMetni('kaydet', 'tabLoad', 'Yükle'))}</div><button class="oy-back-btn" data-a="oyCloseSub">${ic('back', 12)}${esc(this._uiMetni('kaydet', 'btnBack', 'Geri'))}</button></div>
          <div class="oy-slots">${slots.join('')}</div>
          ${nav}
          <div class="oy-theme-foot">${isSave ? 'Yuva seç; oyun o noktada bu tarayıcıda saklanır.' : 'Yuva seç; oyun kaldığı yerden sürer. Geri sarma geçmişi de kayıtla gelir.'} Sayfa başına 6 yuva.</div>
        </div>
      </div>`;
    }
    if (this.screen === 'settings') {
      const slRow = (k, lab) => `<label class="oy-set-row"><span>${esc(lab)}</span><input type="range" min="0" max="100" value="${this.audio[k]}" oninput="OY.audio['${k}']=+this.value;this.nextElementSibling.textContent=this.value+'%'"><span class="num">${this.audio[k]}%</span></label>`;
      return `<div class="oy-ovl" role="dialog" aria-label="Oyun ayarları">
        <div class="oy-ovl-card oy-wide-card">
          <div class="oy-ovl-hd"><div class="oy-ovl-t">${esc(this._uiMetni('ayarlar', 'title', 'Ayarlar'))}</div><button class="oy-back-btn" data-a="oyCloseSub">${ic('back', 12)}${esc(this._uiMetni('ayarlar', 'btnBack', 'Geri'))}</button></div>
          <div class="oy-set-body">
            <div class="oy-set-row"><span>${esc(this._uiMetni('ayarlar', 'lblSpeed', 'Metin hızı'))}</span><div class="oy-seg">${[[1, '1×'], [2, '2×'], [4, 'Anında']].map(([v, n]) => `<button class="${this.speed === v ? 'on' : ''}" data-a="oySpeed" data-v="${v}">${n}</button>`).join('')}</div></div>
            <div class="oy-set-row"><span>${esc(this._uiMetni('ayarlar', 'lblAuto', 'Otomatik ilerleme'))}</span><button class="oy-back-btn ${this.auto ? 'on' : ''}" data-a="oyAuto">${this.auto ? 'Açık' : 'Kapalı'}</button></div>
            ${slRow('master', 'Genel ses')}
            ${slRow('music', 'Müzik')}
            ${slRow('ambient', 'Ortam sesi')}
            ${slRow('sfx', 'Ses efektleri')}
            ${slRow('voice', 'Seslendirme')}
            ${this._hkHtml('oyunAyar', this)}
          </div>
          <div class="oy-theme-foot">Tercihler ve ses düzeyleri bu tarayıcıda uygulanır.</div>
        </div>
      </div>`;
    }
    if (this.screen === 'log') {
      const seen = [];
      this.hist.concat(JSON.stringify(this.st)).forEach(j => { const x = JSON.parse(j); if (x?.last && !seen.includes(x.last)) seen.push(x.last); });
      const rows = seen.slice(-14).map(id => {
        const [b] = blockById(id);
        if (!b) return '';
        return `<div class="oy-log-row">${b.t === 'line' ? `<b>${esc(S.characters[b.who]?.name || '')}</b>` : '<i>Anlatım</i>'}<p>${window.ROWL ? ROWL.metin(this._metni(b), { b, OY: this, yer: 'gecmis' }) : esc(this._metni(b))}</p>${this._hkHtml('gecmisSatir', b, this)}</div>`;
      }).join('');
      return `<div class="oy-ovl" role="dialog" aria-label="Geçmiş">
        <div class="oy-ovl-card oy-wide-card">
          <div class="oy-ovl-hd"><div class="oy-ovl-t">${esc(this._uiMetni('gecmis', 'title', 'Geçmiş'))}</div><button class="oy-back-btn" data-a="oyCloseSub">${ic('back', 12)}${esc(this._uiMetni('gecmis', 'btnBack', 'Geri'))}</button></div>
          <div class="oy-log-list" data-tur="gecmis-listesi">${rows || '<div class="oy-theme-foot" style="padding:16px 0">Henüz konuşma yok.</div>'}</div>
        </div>
      </div>`;
    }
    if (this.screen === 'gallery') {
      const bgs = S.assets.filter(a => a.kind === 'bg').slice(0, 3);
      return `<div class="oy-ovl" role="dialog" aria-label="Galeri">
        <div class="oy-ovl-card oy-wide-card">
          <div class="oy-ovl-hd"><div class="oy-ovl-t">${esc(this._uiMetni('galeri', 'title', 'Galeri'))}</div><button class="oy-back-btn" data-a="oyCloseSub">${ic('back', 12)}${esc(this._uiMetni('galeri', 'btnBack', 'Geri'))}</button></div>
          <div class="oy-gal-grid">
            ${bgs.map((a, idx) => `<div class="oy-gal-card ${idx === 2 ? 'locked' : ''}"><div class="oy-slot-th">${idx === 2 ? `${ic('lock', 16)}` : ART.scene(a.art)}</div><span>${idx === 2 ? 'Kilitli sahne' : esc(a.name)}</span></div>`).join('')}
          </div>
          <div class="oy-theme-foot">Galeri kilitleri bu tarayıcıda saklanır.</div>
        </div>
      </div>`;
    }
    return '';
  },
  side() {
    const r = $('#oyside'); if (!r) return; const st = this.st; const s = S.scenes[st.sid];
    const n = this.blocks().filter(b => b.t === 'line' || b.t === 'narr'); const cb = this.cur(); const idx = n.indexOf(cb) + 1;
    const sc = projectScreen();
    const scrName = { title: 'Başlık ekranı', play: 'Oyun içi', pause: 'Duraklatma menüsü', save: 'Kaydet ekranı', load: 'Yükle ekranı', settings: 'Oyuncu ayarları', log: 'Geçmiş', gallery: 'Galeri' }[this.screen] || (window.ROWL && ROWL.ekranlar[this.screen] ? (ROWL.ekranlar[this.screen].ad || this.screen) : 'Oyun içi');
    r.innerHTML = `<div class="insp">
      <div><span class="lab">Şu an</span><div style="font-weight:600;font-size:15px">${esc(s.title)}</div><div class="cap num" style="margin-top:2px">${this.inline ? (st.ended ? 'Son' : st.choice ? 'Oyuncu seçiyor' : `Satır ${idx} / ${n.length}`) : `${scrName} · ${st.ended ? 'Son' : st.choice ? 'Oyuncu seçiyor' : `Satır ${idx} / ${n.length}`}`}</div>
        ${this.inline
          ? `<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="b sec" data-a="stageEdit">${ic('edit', 13)}Düzenlemeye dön</button><button class="b sec" data-a="oyRestart">${ic('rewind', 13)}Baştan</button></div>`
          : `<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="b sec" data-a="oyEdit" ${st.ended && !st.last ? 'disabled' : ''}>${ic('edit', 13)}Bu satırı düzenle</button><button class="b sec" data-a="oyTitle">${ic('flag', 13)}Başlık</button><button class="b sec" data-a="oyPause">${ic('pause', 12)}Duraklat</button></div>`}</div>
      ${this.inline ? '' : `<div><span class="lab">Ekran ayarı</span><div class="cap num">${sc.w}×${sc.h} · ${{ yatay: 'Yatay', dikey: 'Dikey', ikisi: 'İkisi de' }[sc.yon]} · ${{ ayni: 'Aynı kalsın', doldur: 'Doldursun', genisle: 'Genişlesin' }[sc.uyum]}</div>
        <button class="b ghost" style="padding:0 6px;margin:4px 0 0 -6px;height:26px" data-a="oyProjSettings">${ic('sliders', 12)}Proje ayarları</button></div>
      <div><span class="lab">Oyuncu arayüzü</span><div class="cap" style="line-height:17px">Başlık, duraklatma, hızlı menü ve konuşma kutusu yazar teması varsayılanındadır; renk, 9-dilim çerçeve, yazı tipi, yerleşim, metinler ve sesler değiştirilebilir.</div>
        <button class="b ghost" style="padding:0 6px;margin:4px 0 0 -6px;height:26px" data-a="oyUiEdit">${ic('sliders', 12)}Oyuncu arayüzünü düzenle</button></div>`}
      <div><span class="lab">Değişkenler</span>${S.vars?.length ? S.vars.map(v => { const val = st.vars[v.id]; const c = this.chg.has(v.id); return `<div class="var ${c ? 'chg' : ''}">${ic('var', 13, 'var(--t3)')}<span style="flex:1">${esc(v.name)}</span>${c ? '<span class="cap" style="color:var(--acc-t)">az önce değişti</span>' : ''}<span class="num" style="min-width:34px;text-align:right;font-weight:500">${esc(window.ROWL ? ROWL.degerMetni(val) : (typeof val === 'boolean' ? (val ? 'Evet' : 'Hayır') : val))}</span></div>`; }).join('') : '<div class="cap">Henüz değişken yok.</div>'}</div>
      <div><span class="lab">Geçilen yol</span><div style="display:flex;flex-direction:column;gap:10px">${st.path.map((id, i) => `<div class="step ${i === st.path.length - 1 ? 'on' : ''}"><span class="n num">${i + 1}</span><span style="line-height:20px">${esc(S.scenes[id]?.title)}</span></div>`).join('')}</div></div>
      ${this._hkHtml('yanBolum', this)}
    </div>`;
  },
};

function oynaGovde(panel) {
  OY.inline = false;
  if (!OY.st) OY.reset(U.scene);
  const sc = projectScreen();
  const telefonMu = matchMedia('(max-width:760px)').matches;
  const phoneFit = telefonMu && OY.phoneFit !== false;
  const dims = OY.devDims();
  const dev = dims.dev;
  const mm = phoneFit ? null : OY.mismatchInfo();
  const askRotate = mm && OY.mismatchMode === 'dondur';
  const effUyum = mm && OY.mismatchMode === 'bant' ? 'ayni' : sc.uyum;
  const frameBg = effUyum === 'ayni' ? sc.bant : 'var(--stage)';
  const effRot = phoneFit ? (sc.h > sc.w ? 'dikey' : 'yatay') : OY.devRot;
  const devW = phoneFit ? sc.w : dims.w;
  const devH = phoneFit ? sc.h : dims.h;
  const devCls = `dev-${dev.kind} dev-${effRot}`;
  const notchHtml = dev.kind === 'phone' ? `<div class="dev-notch dev-notch-${effRot}" aria-hidden="true"></div>` : '';
  const safeHtml = sc.safe ? `<div class="safe-guide safe-${dev.kind}-${effRot}"><span>Güvenli alan</span></div>` : '';
  const rotAskHtml = askRotate ? `<div class="oy-rot-ask">
    ${ic('rotate', 28, 'var(--acc)')}
    <div style="font-weight:600;font-size:15px">${mm.kind === 'yatay' ? 'Cihazı yan çevir' : 'Cihazı dik çevir'}</div>
    <div class="cap" style="max-width:220px">${mm.kind === 'yatay' ? 'Bu oyun yatay oynanır.' : 'Bu oyun dikey oynanır.'}</div>
    <button class="b sec" data-a="oyRotate" style="margin-top:4px">${ic('rotate', 13)}Cihazı döndür</button>
  </div>` : '';

  const devBtn = `<button class="field oy-devsel oy-devbtn" data-a="oyDevMenu" aria-haspopup="menu" aria-label="Cihaz seç">
        ${ic(dev.kind === 'phone' ? 'phone' : 'desktop', 14, 'var(--t2)')}
        <span class="oy-devname">${esc(dev.name)}</span>
        ${ic('down', 12, 'var(--t3)')}
      </button>`;
  const playHtml = `<div class="play">
      ${mm ? `<div class="oy-warn" role="status">
        <span class="oy-warn-txt">${ic('warn', 14, 'var(--warn)')}<span>${esc(mm.note)}</span></span>
        <div class="seg oy-warn-seg">
          <button class="${OY.mismatchMode === 'dondur' ? 'on' : ''}" data-a="oyMismatch" data-m="dondur">Döndürmesini iste</button>
          <button class="${OY.mismatchMode === 'bant' ? 'on' : ''}" data-a="oyMismatch" data-m="bant">Bantlı göster</button>
        </div>
      </div>` : ''}
      <div class="play-stage">
        <div class="dev-frame ${devCls}" style="--dev-w:${devW};--dev-h:${devH};border-radius:${dev.r}px;background:${esc(frameBg)}">
          <div class="game uyum-${effUyum} ${devCls}" id="game" data-a="oyNext" tabindex="0" aria-label="Oyun ekranı"></div>
          ${rotAskHtml}
          ${notchHtml}
          ${safeHtml}
        </div>
      </div>
      <div class="transport">
        <button class="playbtn" id="oyAuto" data-a="oyAuto" data-tip="Kendiliğinden ilerle" aria-label="Kendiliğinden ilerle">${ic(OY.auto ? 'pause' : 'play', 14)}</button>
        <div class="seg">${[[1, '1×'], [2, '2×'], [4, 'Anında']].map(([v, n]) => `<button class="${OY.speed === v ? 'on' : ''}" data-a="oySpeed" data-v="${v}">${n}</button>`).join('')}</div>
        <button class="b sec" data-a="oySkip" data-tip="${OY.tercih?.atla === 'hepsi' ? 'Sonraki seçime kadar geç' : 'Okuduğun satırları geç; okumadığın satırda durur'}">${ic('speed', 13)}Seçime atla</button>
        <button class="b sec oy-tel-rot show-sm" data-a="oyRotate" aria-label="Cihazı döndür">${ic('rotate', 13)}<span>Cihazı döndür</span></button>
        <button class="oy-safe-btn ${sc.safe ? 'on' : ''}" data-a="oySafe" role="switch" aria-checked="${!!sc.safe}">
          <span>Güvenli alan</span>
          <span class="sw ${sc.safe ? 'on' : ''}" aria-hidden="true"></span>
        </button>
        <span style="flex:1"></span>
        <span class="cap hide-sm">Boşluk: ilerle. 1, 2: seç. Sol ok: geri</span>
      </div>
    </div>`;
  return {
    dev, devBtn, playHtml,
    sag: `<div class="right${panel ? ' pg-sag' : ''}"><section class="isl" id="oyside" style="flex:1;min-height:0;display:flex;flex-direction:column"></section></div>`,
    bar: `<div class="pg-oyna-bar"><button class="b sec oy-tel-tam" data-a="oyTam" data-tur="oyna-tam-ekran">${ic('fit', 13)}<span>Tam ekran</span></button>${devBtn}<button class="ib" data-a="oyRotate" data-tip="Döndür (${OY.devRot === 'yatay' ? 'Dikey' : 'Yatay'})" aria-label="Döndür">${ic('rotate', 15)}</button><span class="pg-sec" style="display:inline-flex;gap:6px"><button class="b sec" data-a="oyTitle" data-tur="oyna-baslik-ekrani">${ic('flag', 13)}<span class="hide-sm">Başlık ekranı</span></button><button class="b sec" data-a="oyRestart">${ic('rewind', 13)}<span class="hide-sm">Baştan oyna</span></button></span><span style="flex:1"></span><button class="b sec" data-a="oyPanelKapat">${ic('close', 13)}<span>Kapat</span></button></div>`,
  };
}
SAYFA.oyna = {
  ad: 'Oyna',
  ikon: 'play',
  ciz() {
    const g = oynaGovde(true);
    const tam = OY.tam && OY.telTamMi();
    const tamCtl = tam ? `<div class="oy-tam-ctl"><button class="b sec" data-a="oyTam" aria-label="Tam ekrandan çık">${ic('close', 13)}<span>Küçült</span></button></div>` : '';
    return `<div class="pg pg-oyna${tam ? ' oy-tam' : ''}">${tamCtl}<div class="pg-oyna-ana">${g.bar}${g.playHtml}</div>${g.sag}</div>`;
  },
  sonra(kok) {
    const root = kok && kok.querySelector ? kok : document;
    const g = root.querySelector('#game') || $('#game');
    if (g && !g.innerHTML.trim()) {
      const anim = !OY._noAnim;
      OY._noAnim = false;
      OY.draw(anim);
    }
    if (kok) kok._bagli = true;
  },
};
V.onizleme = app => {
  const g = oynaGovde(false);
  app.innerHTML = `<header class="top">
    <div class="l"><button class="b ghost" data-a="oyExit" style="gap:6px">${ic('back', 14)}<span>Düzenlemeye dön</span></button><span class="cap hide-sm" style="margin-left:6px">Esc: duraklat</span></div>
    <div class="c oy-devbar">${g.devBtn}<button class="ib oy-rot" data-a="oyRotate" data-tip="Döndür (${OY.devRot === 'yatay' ? 'Dikey' : 'Yatay'})" aria-label="Döndür">${ic('rotate', 15)}</button></div>
    <div class="r">${typeof panelYardimBtn === 'function' ? panelYardimBtn('onizleme-oyun') : ''}<span class="cap hide-sm">Kayıtlar bu tarayıcıda saklanır</span><button class="b sec" data-a="oyTitle">${ic('flag', 13)}<span class="hide-sm">Başlık ekranı</span></button><button class="b sec" data-a="oyRestart">${ic('rewind', 13)}<span class="hide-sm">Baştan oyna</span></button></div>
  </header>
  <div class="work">${g.playHtml}${g.sag}</div>`;
  const anim = !OY._noAnim;
  OY._noAnim = false;
  OY.draw(anim);
};

A.oyNext = (el, e) => {
  if (!OY.inline && OY.screen !== 'play') return;
  if (e.target.closest('button,input,label,select,.oy-qmenu,.oy-ovl,.oy-title')) return;
  OY.next();
};
A.oyPick = (el, e) => { e.stopPropagation(); OY.pick(+el.dataset.i); };
A.oyBack = (el, e) => { e.stopPropagation(); OY.back(); };
A.oyRestart = (el, e) => { e?.stopPropagation(); OY.reset(OY.inline ? (OY.st?.startSid || U.scene) : S.start); };
A.oySkip = (el, e) => { e?.stopPropagation(); OY.skip(); };
A.oyAuto = (el, e) => {
  e?.stopPropagation();
  OY.auto = !OY.auto;
  const pb = $('#oyAuto'); if (pb) pb.innerHTML = ic(OY.auto ? 'pause' : 'play', 14);
  if (!OY.inline && OY.screen === 'settings') OY.draw(false);
  else {
    $$('.oy-qmenu [data-a="oyAuto"]').forEach(b => { b.classList.toggle('on', OY.auto); b.innerHTML = `${ic(OY.auto ? 'pause' : 'play', 11)}<span>Otomatik</span>`; });
  }
  OY.auto ? (!OY.typing && OY.queueAuto()) : clearTimeout(OY.autoT);
};
A.oySpeed = (el, e) => {
  e?.stopPropagation();
  OY.speed = +el.dataset.v;
  $$('[data-a=oySpeed]').forEach(b => b.classList.toggle('on', +b.dataset.v === OY.speed));
  if (OY.typing) OY.finishType();
};
A.oyTitle = (el, e) => { e?.stopPropagation(); if (OY.inline) return; OY.stop(); OY.screen = 'title'; OY.backScreen = 'title'; OY.draw(false); };
A.oyNewGame = (el, e) => { e?.stopPropagation(); OY.reset(S.start); };
A.oyContinue = (el, e) => {
  e?.stopPropagation();
  if (typeof OY._devamEt === 'function' && OY._devamEt()) return;
  OY.screen = 'play'; OY.draw(false);
};
A.oyTitleQuit = (el, e) => { e?.stopPropagation(); toast('Gerçek oyunda uygulamayı kapatır. Önizleme paneli kapandı.'); A.oyPanelKapat?.(); };
A.oyPause = (el, e) => { e?.stopPropagation(); if (OY.inline) return; OY.stop(); OY.screen = OY.screen === 'pause' ? 'play' : 'pause'; OY.draw(false); };
A.oyResume = (el, e) => { e?.stopPropagation(); OY.screen = 'play'; OY.draw(false); };
A.oyOpenSub = (el, e) => {
  e?.stopPropagation();
  OY.qmenuOpen = false;
  if (OY.inline) {
    const sub = el.dataset.sub;
    if (sub === 'log') { A.oyLog(el, e); return; }
    toast('Bu ekran tam önizlemede (Oyna) açılır');
    return;
  }
  OY.stop();
  OY.screenStack = OY.screenStack || [];
  if (['play', 'pause', 'title'].includes(OY.screen)) { OY.backScreen = OY.screen; OY.screenStack.push(OY.screen); }
  OY.screen = el.dataset.sub;
  OY.draw(false);
};
A.oyEkranAc = (el, e) => { e?.stopPropagation(); OY.ekranAc(el.dataset.ekran); };
A.oyCloseSub = (el, e) => { e?.stopPropagation(); OY.screen = (OY.screenStack && OY.screenStack.length ? OY.screenStack.pop() : null) || OY.backScreen || 'play'; OY.draw(false); };
A.oySlotAct = (el, e) => {
  e?.stopPropagation();
  const slot = el.dataset.slot;
  if (el.dataset.mode === 'save') {
    if (typeof OY._kaydet === 'function' && OY._kaydet(slot)) OY.draw(false);
    return;
  }
  if (typeof OY._yukle === 'function') OY._yukle(slot);
  else if (!el.dataset.sid) toast('Bu kayıt yuvası boş');
};
A.oyUiEdit = () => { OY.stop(); sayfaAc('oyuncu-arayuzu'); };
A.oyDevMenu = el => menu(el, OY_DEVICES.map(d => ({
  label: d.name,
  icon: d.kind === 'phone' ? 'phone' : 'desktop',
  checked: OY.device === d.id,
  run: () => A.oyDevice(d.id),
})), { w: 210 });
A.oyDevice = val => { OY.device = val; OY.devRot = val === 'phone' ? 'dikey' : 'yatay'; OY.stop(); OY._noAnim = true; render(); };
A.oyTam = () => { OY.tam = !OY.tam; OY._noAnim = true; render(); };
A.oyRotate = () => {
  if (matchMedia('(max-width:760px)').matches && OY.phoneFit !== false) {
    OY.phoneFit = false;
    const sc = projectScreen();
    OY.devRot = sc.h > sc.w ? 'yatay' : 'dikey';
  } else if (matchMedia('(max-width:760px)').matches) {
    OY.phoneFit = true;
  } else {
    OY.devRot = OY.devRot === 'yatay' ? 'dikey' : 'yatay';
  }
  OY.stop(); OY._noAnim = true; render();
};
A.oyQmenu = (el, e) => {
  e?.stopPropagation();
  OY.qmenuOpen = !OY.qmenuOpen;
  const m = el.closest('.oy-qmenu');
  if (m) { m.classList.toggle('open', OY.qmenuOpen); el.setAttribute('aria-expanded', String(OY.qmenuOpen)); }
};
A.oyMismatch = el => { OY.mismatchMode = el.dataset.m; OY.stop(); OY._noAnim = true; render(); };
A.oySafe = () => { OY._noAnim = true; mut('Güvenli alan', () => { const s = projectScreen(); s.safe = !s.safe; }); };
A.oyProjSettings = () => openProjectSettingsDlg();
A.oyExit = () => { OY.stop(); OY.screen = 'play'; go(U.back && U.back !== 'onizleme' ? U.back : 'yaz'); };
A.oyPanelKapat = () => {
  OY.stop();
  if (calismaAlaninda(U.view) && panelGorunur('oyna') && sayfaPanelKapat('oyna')) { OY.screen = 'play'; return; }
  OY.screen = 'play';
  go(U.back && !['onizleme', 'oyna'].includes(U.back) ? U.back : 'yaz');
};
A.oyEdit = (el, e) => { e?.stopPropagation(); const st = OY.st; OY.stop(); OY.screen = 'play'; U.scene = st.sid; const id = st.choice || st.last; if (id && blockById(id)[1] === st.sid) U.sel = { k: 'block', id }; else U.sel = { k: 'scene', id: st.sid }; sayfaAc('yaz'); };
A.oyLog = (el, e) => {
  e.stopPropagation(); const seen = [];
  OY.hist.concat(JSON.stringify(OY.st)).forEach(j => { const s = JSON.parse(j); if (s.last && !seen.includes(s.last)) seen.push(s.last); });
  const body = seen.slice(-6).map(id => { const [b] = blockById(id); return b ? (b.t === 'line' ? S.characters[b.who]?.name + ': ' : '') + OY._metni(b) : ''; }).join('\n\n');
  confirmDlg({ title: 'Ne konuşuldu', body: body || 'Henüz bir şey yok.', ok: 'Kapat' });
};
document.addEventListener('keydown', e => {
  if ((!panelGorunur('oyna') && !(panelGorunur('sahne') && U.stagePlay)) || $('.scrim') || $('#menu') || e.target.closest('input,textarea,select,[contenteditable=true]')) return;
  if (!OY.inline && OY.screen !== 'play') return;
  if (window.ROWL && ROWL.cagir('tus', e, OY).some(x => x === true)) return;
  if (e.key === OY._tusAd('hizliKayit')) { e.preventDefault(); if (typeof OY._hizliKaydet === 'function') OY._hizliKaydet(); return; }
  if (e.key === OY._tusAd('hizliYukle')) { e.preventDefault(); if (typeof OY._hizliYukle === 'function') OY._hizliYukle(); return; }
  if (e.key === OY._tusAd('ilerle') || e.key === 'Enter' || e.key === 'ArrowRight') { if (e.target.closest('button') && e.key === 'Enter') return; e.preventDefault(); OY.next(); }
  else if (/^[1-9]$/.test(e.key) && OY.st?.choice) { const opt = document.querySelector('.game .opt[data-a="oyPick"][data-i="' + (+e.key - 1) + '"]'); if (opt && !opt.disabled) A.oyPick(opt, e); else if (!opt) A.oyPick({ dataset: { i: String(+e.key - 1) } }, e); }
  else if (e.key === OY._tusAd('geri') || e.key === 'Backspace') { e.preventDefault(); OY.back(); }
  else if (e.key === OY._tusAd('otomatik')) { e.preventDefault(); A.oyAuto && A.oyAuto(null, e); }
  else if (e.key === OY._tusAd('atlaTus')) { e.preventDefault(); OY.skip(); }
  else if (e.key === OY._tusAd('gecmis')) {
    e.preventDefault();
    if (OY.inline) { const sahte = { stopPropagation() { } }; A.oyLog && A.oyLog(sahte, sahte); }
    else { OY.stop(); OY.screenStack = OY.screenStack || []; OY.screenStack.push(OY.screen); OY.backScreen = 'play'; OY.screen = 'log'; OY.draw(false); }
  }
});

/* dokunma: yukarı kaydırma Geçmiş, sağa kaydırma bir adım geri */
let _oyDokBas = null;
document.addEventListener('touchstart', e => {
  const g = e.target.closest && e.target.closest('.game');
  if (!g || !e.changedTouches || !e.changedTouches[0]) { _oyDokBas = null; return; }
  const t = e.changedTouches[0];
  _oyDokBas = { x: t.clientX, y: t.clientY };
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!_oyDokBas || !e.changedTouches || !e.changedTouches[0]) { _oyDokBas = null; return; }
  const bas = _oyDokBas; _oyDokBas = null;
  if (e.target.closest && e.target.closest('button,input,select,textarea')) return;
  let aktif = false;
  try { aktif = panelGorunur('oyna') || (panelGorunur('sahne') && U.stagePlay); } catch (err) { }
  if (!aktif) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - bas.x, dy = t.clientY - bas.y;
  if (dy < -40 && Math.abs(dy) > Math.abs(dx)) {
    if (OY.inline) { const sahte = { stopPropagation() { } }; A.oyLog && A.oyLog(sahte, sahte); }
    else if (OY.screen === 'play') { OY.stop(); OY.screenStack = OY.screenStack || []; OY.screenStack.push('play'); OY.backScreen = 'play'; OY.screen = 'log'; OY.draw(false); }
  } else if (dx > 40 && Math.abs(dx) > Math.abs(dy)) {
    OY.back();
  }
}, { passive: true });

/* C-13: reklam/ara ekranı klavyeyle de kapanır: Boşluk/Enter birincil düğme, Esc reddet ya da devam */
window.addEventListener('keydown', e => {
  const kap = document.querySelector('.bh-odeme-kap'); if (!kap) return;
  if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable=true]')) return;
  if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Escape') return;
  let btn = null;
  if (e.key === 'Escape') btn = kap.querySelector('[data-tur="odeme-riza-red"],[data-tur="odeme-vazgec"],[data-tur="odeme-devam"]');
  else if (e.target.closest && e.target.closest('button') && kap.contains(e.target)) return; /* odaklı düğmenin kendi davranışı */
  else btn = kap.querySelector('.oy-mbtn.pri');
  if (!btn) { e.preventDefault(); e.stopPropagation(); return; } /* izleniyor/işleniyor adımında tuşları yut */
  e.preventDefault(); e.stopPropagation(); btn.click();
}, true);
