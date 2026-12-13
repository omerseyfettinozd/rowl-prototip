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
  _noAnim: false,
  chg: new Set(), autoT: null,
  handleEsc() {
    if (this.inline) return false;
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
    this.st = { sid: startSid, startSid, bi: -1, vars: Object.fromEntries(S.vars.map(v => [v.id, v.v])), path: [startSid], last: null, choice: null, ended: false };
    this.hist = []; this.chg = new Set(); this._noAnim = false; this.qmenuOpen = false; this.next(true);
  },
  stop() { clearInterval(this.typing); this.typing = null; clearTimeout(this.autoT); },
  blocks() { return S.scenes[this.st.sid]?.blocks || []; },
  cur() { return this.blocks()[this.st.bi]; },
  next(first) {
    if (!this.st || this.st.ended) return;
    if (this.typing) { this.finishType(); return; }
    if (this.st.choice) return;
    if (!first) this.hist.push(JSON.stringify(this.st));
    this.chg = first ? this.chg : new Set();
    this.step();
  },
  step() {
    const st = this.st; st.bi++;
    const b = this.cur();
    if (!b) { st.ended = true; this.draw(); return; }
    if (b.t === 'narr' || b.t === 'line') { st.last = b.id; st.choice = null; this.draw(true); return; }
    if (b.t === 'choice') { st.choice = b.id; this.draw(); return; }
    if (b.t === 'jump') { if (b.to && S.scenes[b.to]) { this.enter(b.to); } else { log('Hedefi olmayan sahne geçişi: ' + (S.scenes[st.sid]?.title || st.sid), 'warn'); st.ended = true; this.draw(); } return; }
    this.step();
  },
  enter(sid) { const st = this.st; st.sid = sid; st.bi = -1; st.choice = null; st.path.push(sid); this.step(); },
  pick(i) {
    const st = this.st; const [b] = blockById(st.choice); const o = b?.options[i]; if (!o) return;
    this.hist.push(JSON.stringify(st)); this.chg = new Set();
    if (o.set) for (const [k, v] of Object.entries(o.set)) { st.vars[k] = typeof v === 'boolean' ? v : (st.vars[k] || 0) + v; this.chg.add(k); }
    st.choice = null;
    if (o.to && S.scenes[o.to]) this.enter(o.to); else { log('Hedefi olmayan seçenek: ' + (o.text || 'Seçenek'), 'warn'); st.ended = true; st.unlinked = o.text; this.draw(); }
  },
  back() { if (!this.hist.length) return; this.stop(); this.st = JSON.parse(this.hist.pop()); this.chg = new Set(); this.draw(); },
  skip() { this.stop(); let n = 0; while (!this.st.choice && !this.st.ended && n++ < 200) { this.hist.push(JSON.stringify(this.st)); this.step(); } this.finishType(); },
  finishType() {
    clearInterval(this.typing); this.typing = null;
    const g = this.gameEl();
    g?.querySelector('.anim')?.removeAttribute('data-talk');
    const p = g?.querySelector('#say p');
    const b = this.st.last && blockById(this.st.last)[0];
    if (p && b) p.textContent = b.text;
    const h = g?.querySelector('#hint');
    if (h) h.style.visibility = '';
    this.queueAuto();
  },
  queueAuto() { clearTimeout(this.autoT); if (this.auto && (this.inline || this.screen === 'play') && !this.st.choice && !this.st.ended && (U.view === 'onizleme' || (U.view === 'sahne' && U.stagePlay))) this.autoT = setTimeout(() => this.next(), 1800 / this.speed); },
  type(text) {
    const g = this.gameEl();
    const p = g?.querySelector('#say p'); if (!p) return;
    if (RM.matches || this.speed >= 4) { p.textContent = text; g?.querySelector('.anim')?.removeAttribute('data-talk'); this.queueAuto(); return; }
    let i = 0; p.textContent = ''; const h = g?.querySelector('#hint'); if (h) h.style.visibility = 'hidden';
    this.typing = setInterval(() => { i += 2; p.textContent = text.slice(0, i); if (i >= text.length) this.finishType(); }, 30 / this.speed);
  },
  draw(animate) {
    this.stop();
    const g = this.gameEl(); if (!g) return;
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
      g.innerHTML = `${sceneArt(startScene)}
        <div class="game-in oy-title">
          <div class="oy-title-scrim"></div>
          <div class="oy-title-box">
            <div class="oy-title-kicker">${esc(chName ? `Bölüm I · ${chName}` : 'Görsel Roman')}</div>
            <h2 class="oy-title-name">${esc(S.project.name)}</h2>
            <nav class="oy-menu-list" aria-label="Başlık menüsü">
              <button class="oy-mbtn pri" data-a="oyNewGame">Yeni oyun</button>
              <button class="oy-mbtn" data-a="oyContinue">Devam et</button>
              <button class="oy-mbtn" data-a="oyOpenSub" data-sub="load">Yükle</button>
              <button class="oy-mbtn" data-a="oyOpenSub" data-sub="gallery">Galeri</button>
              <button class="oy-mbtn" data-a="oyOpenSub" data-sub="settings">Ayarlar</button>
              <button class="oy-mbtn" data-a="oyTitleQuit">Çıkış</button>
            </nav>
            <div class="oy-theme-foot">Başlık ekranı · yazar teması varsayılanı</div>
          </div>
        </div>`;
      this.side();
      return;
    }

    const qmenuHtml = `<div class="oy-qmenu ${this.qmenuOpen ? 'open' : ''}" role="toolbar" aria-label="Hızlı oyun menüsü">
      <button class="oy-qbtn oy-qmore" data-a="oyQmenu" aria-label="Hızlı menü" aria-expanded="${!!this.qmenuOpen}">${ic('more', 13)}<span>…</span></button>
      <button class="oy-qbtn" data-a="oyBack" data-tip="Bir adım geri|←" aria-label="Geri" ${this.hist.length ? '' : 'disabled style="opacity:.35"'}>${ic('rewind', 12)}</button>
      <button class="oy-qbtn" data-a="oyOpenSub" data-sub="log" data-tip="Geçmiş">${ic('book', 12)}<span>Geçmiş</span></button>
      <button class="oy-qbtn" data-a="oyOpenSub" data-sub="save" data-tip="Kaydet">${ic('save', 12)}<span>Kaydet</span></button>
      <button class="oy-qbtn" data-a="oyOpenSub" data-sub="load" data-tip="Yükle">${ic('folder', 12)}<span>Yükle</span></button>
      <button class="oy-qbtn ${this.auto ? 'on' : ''}" data-a="oyAuto" data-tip="Otomatik ilerle">${ic(this.auto ? 'pause' : 'play', 11)}<span>Otomatik</span></button>
      <button class="oy-qbtn" data-a="oySkip" data-tip="Sonraki seçime atla">${ic('speed', 12)}<span>Atla</span></button>
      <button class="oy-qbtn" data-a="oyOpenSub" data-sub="settings" data-tip="Oyun ayarları">${ic('settings', 12)}<span>Ayarlar</span></button>
      ${this.inline ? '' : `<button class="oy-qbtn" data-a="oyPause" data-tip="Duraklatma menüsü|Esc" aria-label="Menü">${ic('more', 13)}</button>`}
    </div>`;

    const overlayHtml = !this.inline && this.screen !== 'play' ? this.overlayHtml() : '';

    g.innerHTML = `${sceneArt(s)}
      <div class="game-in">
        ${extraObjsHtml}
        ${chrVisible ? `<div class="oy-chr" style="left:${chrLeft}%;width:calc(var(--uw) * ${chrFrac});${showChr !== speaking ? 'filter:brightness(.5)' : showChr.dim ? 'filter:brightness(.45) saturate(.6)' : ''}">${animHtml(showChr.who, showChr.face, { talk: showChr === speaking && animate && this.screen === 'play', elle: showChr === speaking ? showChr.anim : '' })}</div>` : ''}
        <div class="gscrim"></div>
        ${speaking && !chb ? `<div class="say ${speaking.t === 'narr' ? 'narr' : ''}" id="say">${speaking.t === 'line' ? `<b>${esc(ch?.name || '')}</b>` : ''}<p>${esc(speaking.text)}</p></div>${isPhoneDev && this.devRot === 'dikey' && !matchMedia('(max-width:760px)').matches ? '' : `<div class="hint" id="hint">${matchMedia('(max-width:760px)').matches ? 'Dokun: ilerle' : 'Tıkla ya da boşluk · Esc: menü'}</div>`}` : ''}
        ${chb ? `<div class="opts" role="group" aria-label="Seçimler">${chb.options.map((o, i) => `<button class="opt" data-a="oyPick" data-i="${i}"><span class="hide-sm" style="opacity:.5;margin-right:12px;font-family:Inter;font-size:12px">${i + 1}</span>${esc(o.text || 'Seçenek')}</button>`).join('')}</div>` : ''}
        ${qmenuHtml}
        ${st.ended && this.screen === 'play' ? `<div class="end"><div>${!(S.scenes[st.sid]?.blocks?.length) ? 'Bu sahnede henüz satır yok. Yaz kipinde ilk satırını ekle.' : st.unlinked ? 'Bu seçim bir yere bağlanmamış' : 'Hikâye burada bitiyor'}</div>${!(S.scenes[st.sid]?.blocks?.length) ? '' : `<div style="font-family:Inter;font-size:13px;color:#A8A290;max-width:420px;text-align:center;line-height:19px">${st.unlinked ? `“${esc(st.unlinked)}” seçeneğinin hedefi yok. Yaz kipinde seçeneğin yanındaki düğmeden bir sahne seç.` : 'Bu sahneden giden yol yok. Oyuncu burada son ekranı görür.'}</div>`}<div style="display:flex;gap:8px;margin-top:6px"><button class="b sec" data-a="oyRestart">${ic('rewind', 13)}Baştan oyna</button>${this.inline ? `<button class="b pri" data-a="stageEdit">${ic('edit', 13)}Düzenlemeye dön</button>` : `<button class="b pri" data-a="oyEdit">${ic('edit', 13)}Burayı düzenle</button>`}</div></div>` : ''}
        ${overlayHtml}
      </div>`;
    if (animate && speaking && (this.inline || this.screen === 'play')) this.type(speaking.text);
    else if (this.inline || this.screen === 'play') this.queueAuto();
    this.side();
    const pb = $('#oyAuto'); if (pb) pb.innerHTML = ic(this.auto ? 'pause' : 'play', 14);
  },
  overlayHtml() {
    const s = S.scenes[this.st?.sid];
    if (this.screen === 'pause') {
      return `<div class="oy-ovl" role="dialog" aria-label="Duraklatma menüsü">
        <div class="oy-ovl-card oy-pause-card">
          <div class="oy-ovl-hd"><div><div class="oy-ovl-t">Duraklatıldı</div><div class="oy-ovl-sub">${esc(s?.title || S.project.name)}</div></div></div>
          <div class="oy-menu-list">
            <button class="oy-mbtn pri" data-a="oyResume">Devam</button>
            <button class="oy-mbtn" data-a="oyOpenSub" data-sub="save">Kaydet</button>
            <button class="oy-mbtn" data-a="oyOpenSub" data-sub="load">Yükle</button>
            <button class="oy-mbtn" data-a="oyOpenSub" data-sub="settings">Ayarlar</button>
            <button class="oy-mbtn" data-a="oyTitle">Başlık ekranı</button>
          </div>
          <div class="oy-theme-foot">Esc: devam et · Yazar teması varsayılanı</div>
        </div>
      </div>`;
    }
    if (this.screen === 'save' || this.screen === 'load') {
      const isSave = this.screen === 'save';
      const slots = (S.saves || []).map(sl => {
        const sc = sl.sceneId && S.scenes[sl.sceneId];
        return `<button class="oy-slot ${sc ? '' : 'empty'}" data-a="oySlotAct" data-mode="${this.screen}" data-slot="${sl.slot}" data-sid="${sc ? sl.sceneId : ''}">
          <div class="oy-slot-th">${sc ? sceneArt(sc) : '<span>Boş yuva</span>'}</div>
          <div class="oy-slot-meta"><b>Yuva ${sl.slot}${sc ? ` · ${esc(sc.title)}` : ''}</b><span>${sc ? esc(sl.date) : 'Kayıt yok'}</span></div>
        </button>`;
      }).join('');
      return `<div class="oy-ovl" role="dialog" aria-label="${isSave ? 'Kaydet' : 'Yükle'}">
        <div class="oy-ovl-card oy-wide-card">
          <div class="oy-ovl-hd"><div class="oy-ovl-t">${isSave ? 'Kaydet' : 'Yükle'}</div><button class="oy-back-btn" data-a="oyCloseSub">${ic('back', 12)}Geri</button></div>
          <div class="oy-slots">${slots}</div>
          <div class="oy-theme-foot">Prototipte kayıt gerçek değil; diske yazılmaz, yalnızca görünüm.</div>
        </div>
      </div>`;
    }
    if (this.screen === 'settings') {
      const slRow = (k, lab) => `<label class="oy-set-row"><span>${esc(lab)}</span><input type="range" min="0" max="100" value="${this.audio[k]}" oninput="OY.audio['${k}']=+this.value;this.nextElementSibling.textContent=this.value+'%'"><span class="num">${this.audio[k]}%</span></label>`;
      return `<div class="oy-ovl" role="dialog" aria-label="Oyun ayarları">
        <div class="oy-ovl-card oy-wide-card">
          <div class="oy-ovl-hd"><div class="oy-ovl-t">Ayarlar</div><button class="oy-back-btn" data-a="oyCloseSub">${ic('back', 12)}Geri</button></div>
          <div class="oy-set-body">
            <div class="oy-set-row"><span>Metin hızı</span><div class="oy-seg">${[[1, '1×'], [2, '2×'], [4, 'Anında']].map(([v, n]) => `<button class="${this.speed === v ? 'on' : ''}" data-a="oySpeed" data-v="${v}">${n}</button>`).join('')}</div></div>
            <div class="oy-set-row"><span>Otomatik ilerleme</span><button class="oy-back-btn ${this.auto ? 'on' : ''}" data-a="oyAuto">${this.auto ? 'Açık' : 'Kapalı'}</button></div>
            ${slRow('master', 'Genel ses')}
            ${slRow('music', 'Müzik')}
            ${slRow('ambient', 'Ortam sesi')}
            ${slRow('sfx', 'Ses efektleri')}
            ${slRow('voice', 'Seslendirme')}
          </div>
          <div class="oy-theme-foot">Ses düzeyleri prototipte çalınmaz; metin hızı ve otomatik ilerleme etkindir.</div>
        </div>
      </div>`;
    }
    if (this.screen === 'log') {
      const seen = [];
      this.hist.concat(JSON.stringify(this.st)).forEach(j => { const x = JSON.parse(j); if (x?.last && !seen.includes(x.last)) seen.push(x.last); });
      const rows = seen.slice(-14).map(id => {
        const [b] = blockById(id);
        if (!b) return '';
        return `<div class="oy-log-row">${b.t === 'line' ? `<b>${esc(S.characters[b.who]?.name || '')}</b>` : '<i>Anlatım</i>'}<p>${esc(b.text)}</p></div>`;
      }).join('');
      return `<div class="oy-ovl" role="dialog" aria-label="Geçmiş">
        <div class="oy-ovl-card oy-wide-card">
          <div class="oy-ovl-hd"><div class="oy-ovl-t">Geçmiş</div><button class="oy-back-btn" data-a="oyCloseSub">${ic('back', 12)}Geri</button></div>
          <div class="oy-log-list">${rows || '<div class="oy-theme-foot" style="padding:16px 0">Henüz konuşma yok.</div>'}</div>
        </div>
      </div>`;
    }
    if (this.screen === 'gallery') {
      const bgs = S.assets.filter(a => a.kind === 'bg').slice(0, 3);
      return `<div class="oy-ovl" role="dialog" aria-label="Galeri">
        <div class="oy-ovl-card oy-wide-card">
          <div class="oy-ovl-hd"><div class="oy-ovl-t">Galeri</div><button class="oy-back-btn" data-a="oyCloseSub">${ic('back', 12)}Geri</button></div>
          <div class="oy-gal-grid">
            ${bgs.map((a, idx) => `<div class="oy-gal-card ${idx === 2 ? 'locked' : ''}"><div class="oy-slot-th">${idx === 2 ? `${ic('lock', 16)}` : ART.scene(a.art)}</div><span>${idx === 2 ? 'Kilitli sahne' : esc(a.name)}</span></div>`).join('')}
          </div>
          <div class="oy-theme-foot">Önizleme galerisi; kilit durumu prototipte saklanmaz.</div>
        </div>
      </div>`;
    }
    return '';
  },
  side() {
    const r = $('#oyside'); if (!r) return; const st = this.st; const s = S.scenes[st.sid];
    const n = this.blocks().filter(b => b.t === 'line' || b.t === 'narr'); const cb = this.cur(); const idx = n.indexOf(cb) + 1;
    const sc = projectScreen();
    const scrName = { title: 'Başlık ekranı', play: 'Oyun içi', pause: 'Duraklatma menüsü', save: 'Kaydet ekranı', load: 'Yükle ekranı', settings: 'Oyuncu ayarları', log: 'Geçmiş', gallery: 'Galeri' }[this.screen] || 'Oyun içi';
    r.innerHTML = `<div class="insp">
      <div><span class="lab">Şu an</span><div style="font-weight:600;font-size:15px">${esc(s.title)}</div><div class="cap num" style="margin-top:2px">${this.inline ? (st.ended ? 'Son' : st.choice ? 'Oyuncu seçiyor' : `Satır ${idx} / ${n.length}`) : `${scrName} · ${st.ended ? 'Son' : st.choice ? 'Oyuncu seçiyor' : `Satır ${idx} / ${n.length}`}`}</div>
        ${this.inline
          ? `<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="b sec" data-a="stageEdit">${ic('edit', 13)}Düzenlemeye dön</button><button class="b sec" data-a="oyRestart">${ic('rewind', 13)}Baştan</button></div>`
          : `<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="b sec" data-a="oyEdit" ${st.ended && !st.last ? 'disabled' : ''}>${ic('edit', 13)}Bu satırı düzenle</button><button class="b sec" data-a="oyTitle">${ic('flag', 13)}Başlık</button><button class="b sec" data-a="oyPause">${ic('pause', 12)}Duraklat</button></div>`}</div>
      ${this.inline ? '' : `<div><span class="lab">Ekran ayarı</span><div class="cap num">${sc.w}×${sc.h} · ${{ yatay: 'Yatay', dikey: 'Dikey', ikisi: 'İkisi de' }[sc.yon]} · ${{ ayni: 'Aynı kalsın', doldur: 'Doldursun', genisle: 'Genişlesin' }[sc.uyum]}</div>
        <button class="b ghost" style="padding:0 6px;margin:4px 0 0 -6px;height:26px" data-a="oyProjSettings">${ic('sliders', 12)}Proje ayarları</button></div>
      <div><span class="lab">Oyuncu arayüzü</span><div class="cap" style="line-height:17px">Başlık, duraklatma, hızlı menü ve konuşma kutusu yazar teması varsayılanındadır; renk, 9-dilim çerçeve, yazı tipi, yerleşim, metinler ve sesler değiştirilebilir.</div>
        <button class="b ghost" style="padding:0 6px;margin:4px 0 0 -6px;height:26px" data-a="oyUiEdit">${ic('sliders', 12)}Oyuncu arayüzünü düzenle</button></div>`}
      <div><span class="lab">Değişkenler</span>${S.vars?.length ? S.vars.map(v => { const val = st.vars[v.id]; const c = this.chg.has(v.id); return `<div class="var ${c ? 'chg' : ''}">${ic('var', 13, 'var(--t3)')}<span style="flex:1">${esc(v.name)}</span>${c ? '<span class="cap" style="color:var(--acc-t)">az önce değişti</span>' : ''}<span class="num" style="min-width:34px;text-align:right;font-weight:500">${typeof val === 'boolean' ? (val ? 'Evet' : 'Hayır') : val}</span></div>`; }).join('') : '<div class="cap">Henüz değişken yok.</div>'}</div>
      <div><span class="lab">Geçilen yol</span><div style="display:flex;flex-direction:column;gap:10px">${st.path.map((id, i) => `<div class="step ${i === st.path.length - 1 ? 'on' : ''}"><span class="n num">${i + 1}</span><span style="line-height:20px">${esc(S.scenes[id]?.title)}</span></div>`).join('')}</div></div>
    </div>`;
  },
};

V.onizleme = app => {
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

  app.innerHTML = `<header class="top">
    <div class="l"><button class="b ghost" data-a="oyExit" style="gap:6px">${ic('back', 14)}<span>Düzenlemeye dön</span></button><span class="cap hide-sm" style="margin-left:6px">Esc: duraklat</span></div>
    <div class="c oy-devbar">
      <button class="field oy-devsel oy-devbtn" data-a="oyDevMenu" aria-haspopup="menu" aria-label="Cihaz seç">
        ${ic(dev.kind === 'phone' ? 'phone' : 'desktop', 14, 'var(--t2)')}
        <span class="oy-devname">${esc(dev.name)}</span>
        ${ic('down', 12, 'var(--t3)')}
      </button>
      <button class="ib oy-rot" data-a="oyRotate" data-tip="Döndür (${OY.devRot === 'yatay' ? 'Dikey' : 'Yatay'})" aria-label="Döndür">${ic('rotate', 15)}</button>
    </div>
    <div class="r"><span class="cap hide-sm">Önizleme kaydedilmez</span><button class="b sec" data-a="oyTitle">${ic('flag', 13)}<span class="hide-sm">Başlık ekranı</span></button><button class="b sec" data-a="oyRestart">${ic('rewind', 13)}<span class="hide-sm">Baştan oyna</span></button></div>
  </header>
  <div class="work">
    <div class="play">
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
        <button class="oy-safe-btn ${sc.safe ? 'on' : ''}" data-a="oySafe" role="switch" aria-checked="${!!sc.safe}">
          <span>Güvenli alan</span>
          <span class="sw ${sc.safe ? 'on' : ''}" aria-hidden="true"></span>
        </button>
        <button class="b sec oy-tel-rot show-sm" data-a="oyRotate" aria-label="Cihazı döndür">${ic('rotate', 13)}Cihazı döndür</button>
      </div>
      <div class="transport">
        <button class="playbtn" id="oyAuto" data-a="oyAuto" data-tip="Kendiliğinden ilerle" aria-label="Kendiliğinden ilerle">${ic(OY.auto ? 'pause' : 'play', 14)}</button>
        <div class="seg">${[[1, '1×'], [2, '2×'], [4, 'Anında']].map(([v, n]) => `<button class="${OY.speed === v ? 'on' : ''}" data-a="oySpeed" data-v="${v}">${n}</button>`).join('')}</div>
        <button class="b sec" data-a="oySkip" data-tip="Sonraki seçime kadar geç">${ic('speed', 13)}Seçime atla</button>
        <span style="flex:1"></span>
        <span class="cap hide-sm">Boşluk: ilerle. 1, 2: seç. Sol ok: geri</span>
      </div>
    </div>
    <div class="right"><section class="isl" id="oyside" style="flex:1;min-height:0;display:flex;flex-direction:column"></section></div>
  </div>`;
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
A.oyContinue = (el, e) => { e?.stopPropagation(); OY.screen = 'play'; OY.draw(false); };
A.oyTitleQuit = (el, e) => { e?.stopPropagation(); toast('Oyunda uygulamayı kapatır; önizlemede "Düzenlemeye dön" ile çıkabilirsin'); };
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
  if (['play', 'pause', 'title'].includes(OY.screen)) OY.backScreen = OY.screen;
  OY.screen = el.dataset.sub;
  OY.draw(false);
};
A.oyCloseSub = (el, e) => { e?.stopPropagation(); OY.screen = OY.backScreen || 'play'; OY.draw(false); };
A.oySlotAct = (el, e) => {
  e?.stopPropagation();
  if (el.dataset.mode === 'save') {
    toast(`Yuva ${el.dataset.slot}: prototipte kayıt diske yazılmaz (yalnız önizleme görünümü)`);
    return;
  }
  const sid = el.dataset.sid;
  if (!sid || !S.scenes[sid]) { toast('Bu kayıt yuvası boş'); return; }
  OY.reset(sid);
  toast(`Yuva ${el.dataset.slot} örnek sahnesi açıldı (prototipte gerçek kayıt yok)`);
};
A.oyUiEdit = () => { if (V['oyuncu-arayuzu']) { OY.stop(); U.back = 'onizleme'; go('oyuncu-arayuzu'); } else toast('Oyuncu arayüzü düzenleyicisi bu pencerede yüklü değil'); };
A.oyDevMenu = el => menu(el, OY_DEVICES.map(d => ({
  label: d.name,
  icon: d.kind === 'phone' ? 'phone' : 'desktop',
  checked: OY.device === d.id,
  run: () => A.oyDevice(d.id),
})), { w: 210 });
A.oyDevice = val => { OY.device = val; OY.devRot = val === 'phone' ? 'dikey' : 'yatay'; OY.stop(); OY._noAnim = true; render(); };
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
A.oyEdit = (el, e) => { e?.stopPropagation(); const st = OY.st; OY.stop(); OY.screen = 'play'; U.scene = st.sid; const id = st.choice || st.last; if (id && blockById(id)[1] === st.sid) U.sel = { k: 'block', id }; else U.sel = { k: 'scene', id: st.sid }; go('yaz'); };
A.oyLog = (el, e) => {
  e.stopPropagation(); const seen = [];
  OY.hist.concat(JSON.stringify(OY.st)).forEach(j => { const s = JSON.parse(j); if (s.last && !seen.includes(s.last)) seen.push(s.last); });
  const body = seen.slice(-6).map(id => { const [b] = blockById(id); return b ? (b.t === 'line' ? S.characters[b.who]?.name + ': ' : '') + b.text : ''; }).join('\n\n');
  confirmDlg({ title: 'Ne konuşuldu', body: body || 'Henüz bir şey yok.', ok: 'Kapat' });
};
document.addEventListener('keydown', e => {
  if ((U.view !== 'onizleme' && !(U.view === 'sahne' && U.stagePlay)) || $('.scrim') || $('#menu') || e.target.closest('input,textarea,select,[contenteditable=true]')) return;
  if (!OY.inline && OY.screen !== 'play') return;
  if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button') && e.key === 'Enter') return; e.preventDefault(); OY.next(); }
  else if (/^[1-9]$/.test(e.key) && OY.st?.choice) OY.pick(+e.key - 1);
  else if (e.key === 'ArrowLeft' || e.key === 'Backspace') { e.preventDefault(); OY.back(); }
  else if (e.key === 'ArrowRight') OY.next();
});
