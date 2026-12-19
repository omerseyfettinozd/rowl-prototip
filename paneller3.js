/* Rowl Görev 3a:
   1) Dışa aktar / Derle diyaloğu + durum kartı + Derleme paneli
   2) Oyuncu arayüzü düzenleyicisi (tam ekran görünüm: go('oyuncu-arayuzu'))
   3) Editör ayarları diyaloğu (6 sekme, Ctrl+,)
   4) Güvenlik (Kurtarma kartı, kaydedilmemiş değişiklik diyaloğu, Geri alma geçmişi, Sürümler)
   5) Proje merkezi (Yeni proje diyaloğu, kart ⋯ menüsü)
   6) Ek paneller (Galeri ve başarımlar, Ses mikseri, Seslendirme, Etkinlik verisi, Yardım + tur) */
(function () {
  const ED_KEY = 'rowl-editor-prefs-v1';
  const PREFS_KEY = 'rowl-prefs-v1';

  const DEFAULT_SHORTCUTS = [
    { id: 'yaz', name: 'Yaz kipine geç', cat: 'Kipler', key: '1' },
    { id: 'akis', name: 'Akış kipine geç', cat: 'Kipler', key: '2' },
    { id: 'sahne', name: 'Sahne kipine geç', cat: 'Kipler', key: '3' },
    { id: 'oyna', name: 'Bu sahneden oyna', cat: 'Oynatma', key: 'P / F5' },
    { id: 'palet', name: 'Her şeyi bul (komut paleti)', cat: 'Genel', key: 'Ctrl K' },
    { id: 'ayarlar', name: 'Editör ayarları', cat: 'Genel', key: 'Ctrl ,' },
    { id: 'kaydet', name: 'Projeyi kaydet', cat: 'Proje', key: 'Ctrl S' },
    { id: 'geri', name: 'Geri al', cat: 'Düzenleme', key: 'Ctrl Z' },
    { id: 'yinele', name: 'Yinele', cat: 'Düzenleme', key: 'Ctrl Shift Z' },
    { id: 'cogalt', name: 'Sahne nesnesini çoğalt', cat: 'Sahne', key: 'Ctrl D' },
    { id: 'sil', name: 'Seçili nesneyi sil', cat: 'Sahne', key: 'Delete' },
    { id: 'slash', name: 'Blok ekleme menüsü (Yaz)', cat: 'Yazma', key: '/' },
    { id: 'esc', name: 'Geri dön / iptal et', cat: 'Genel', key: 'Esc' },
  ];

  const edPrefs = {
    lang: 'tr',
    autoSave: '1m',
    openLast: true,
    snapFreq: '15m',
    fontSize: 13,
    telemetry: true,
    shortcuts: Object.fromEntries(DEFAULT_SHORTCUTS.map(s => [s.id, s.key])),
  };

  function loadEdPrefs() {
    try {
      const raw = localStorage.getItem(ED_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.lang === 'tr' || p.lang === 'en') edPrefs.lang = p.lang;
        if (typeof p.autoSave === 'string') edPrefs.autoSave = p.autoSave;
        if (typeof p.openLast === 'boolean') edPrefs.openLast = p.openLast;
        if (typeof p.snapFreq === 'string') edPrefs.snapFreq = p.snapFreq;
        if ([12, 13, 14].includes(Number(p.fontSize))) edPrefs.fontSize = Number(p.fontSize);
        if (typeof p.telemetry === 'boolean') edPrefs.telemetry = p.telemetry;
        if (p.shortcuts && typeof p.shortcuts === 'object') Object.assign(edPrefs.shortcuts, p.shortcuts);
      }
    } catch (e) { }
    applyEdPrefs();
  }
  function saveEdPrefs() {
    applyEdPrefs();
    try { localStorage.setItem(ED_KEY, JSON.stringify(edPrefs)); } catch (e) { }
  }
  function applyEdPrefs() {
    document.body.style.fontSize = edPrefs.fontSize + 'px';
    /* Z2/ED-32: arayüz dili köke işlenir; çeviri modülü (ek-z2dil) bunu dinler */
    document.documentElement.dataset.uiLang = edPrefs.lang === 'en' ? 'en' : 'tr';
    try { document.dispatchEvent(new CustomEvent('rowl:ui-dil', { detail: { dil: edPrefs.lang } })); } catch (e) { }
  }
  loadEdPrefs();

  const emptyBox = (icon, text, btn = '') => window.DOCK?.panelEmpty
    ? DOCK.panelEmpty(icon, text, btn)
    : `<div class="dk-empty">${ic(icon, 24, 'var(--t3)')}<p>${esc(text)}</p>${btn}</div>`;

  function nowStamp() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  /* ========================================================================
     1) DIŞA AKTAR / DERLE + DURUM KARTI + DERLEME PANELİ
     ======================================================================== */
  /* B5: hedef kartları (PL-01…06, VP-14…17) */
  const EXPORT_TARGETS = [
    { id: 'web', name: 'Web', sub: 'HTML5 paketi (tarayıcıda çalışır)', icon: 'globe', signLabel: 'Bütünlük özeti (SHA-256)' },
    { id: 'linux-x64', name: 'Linux x86_64', sub: 'Kendini açan .sh, AppImage ya da taşınabilir klasör', icon: 'desktop', signLabel: 'Paket imzası (.sig)' },
    { id: 'linux-arm64', name: 'Linux arm64', sub: 'Kendini açan .sh, AppImage ya da taşınabilir klasör', icon: 'desktop', signLabel: 'Paket imzası (.sig)' },
    { id: 'windows', name: 'Windows', sub: 'Yükleyici sihirbazı ya da taşınabilir .exe', icon: 'desktop', signLabel: 'Kod imzası (Windows)' },
    { id: 'macos', name: 'macOS', sub: '.app paketi', icon: 'desktop', signLabel: 'Kod imzası (macOS)' },
    { id: 'android', name: 'Android', sub: 'APK / AAB', icon: 'phone', signLabel: 'Keystore imzası (.jks)' },
    { id: 'ios', name: 'iOS', sub: '.ipa paketi', icon: 'phone', signLabel: 'Uygulama imzası' },
    { id: 'pkg', name: 'Yalnız paket (.rowlpkg)', sub: 'Taşınabilir Rowl oyun paketi', icon: 'folder', signLabel: 'Paket imzası (.sig)' },
  ];

  /* Z2/VP-14+VP-15: hedefe göre paket türü seçimi */
  const PAKET_TURLERI = {
    'linux-x64': [{ id: 'ac-sh', ad: 'Kendini açan .sh' }, { id: 'appimage', ad: 'AppImage' }, { id: 'tasinabilir', ad: 'Taşınabilir klasör' }],
    'linux-arm64': [{ id: 'ac-sh', ad: 'Kendini açan .sh' }, { id: 'appimage', ad: 'AppImage' }, { id: 'tasinabilir', ad: 'Taşınabilir klasör' }],
    windows: [{ id: 'yukleyici', ad: 'Yükleyici (kurulum sihirbazı)' }, { id: 'tasinabilir-exe', ad: 'Taşınabilir .exe' }],
  };
  function paketSecenekleri(targetId) { return PAKET_TURLERI[targetId] || []; }
  function paketAdiBul(targetId, opt) {
    const liste = paketSecenekleri(targetId);
    if (!liste.length || !opt || !opt.paketTuru) return '';
    const bul = liste.find(x => x.id === opt.paketTuru);
    return bul ? bul.ad : '';
  }

  const expSt = {
    target: 'web',
    opts: {
      web: { version: '0.1.0', icon: 'Varsayılan proje simgesi', sign: false, signKey: '', compress: 'kucuk', webp: true },
      'linux-x64': { version: '0.1.0', icon: 'Varsayılan proje simgesi', sign: false, signKey: '', compress: 'dengeli', webp: true, paketTuru: 'ac-sh' },
      'linux-arm64': { version: '0.1.0', icon: 'Varsayılan proje simgesi', sign: false, signKey: '', compress: 'dengeli', webp: true, paketTuru: 'ac-sh' },
      windows: { version: '0.1.0', icon: 'Varsayılan proje simgesi', sign: false, signKey: '', compress: 'dengeli', webp: true, paketTuru: 'tasinabilir-exe' },
      macos: { version: '0.1.0', icon: 'Varsayılan proje simgesi', sign: false, signKey: '', compress: 'dengeli', webp: true },
      android: { version: '0.1.0', icon: 'Varsayılan proje simgesi', sign: true, signKey: 'release.jks', compress: 'kucuk', webp: true },
      ios: { version: '0.1.0', icon: 'Varsayılan proje simgesi', sign: false, signKey: '', compress: 'dengeli', webp: true },
      pkg: { version: '0.1.0', icon: 'Varsayılan proje simgesi', sign: true, signKey: 'rowl-anahtar.pem', compress: 'dengeli', webp: true },
    },
  };

  function expBoyut(kb) { return kb >= 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.round(kb) + ' KB'; }
  /* Derleme benzetimi çıktı listesi: ad + boyut tahmini (VP-02) */
  function expDosyalari(target, opt) {
    const n = (S.assets || []).length, sahneSayi = Object.keys(S.scenes || {}).length;
    const varlikKb = 180 + n * 420, oyunKb = 620 + sahneSayi * 90;
    const F = (ad, kb) => ({ ad, boyut: expBoyut(kb) });
    switch (target.id) {
      case 'web': return [F('index.html', 48), F('oyun.wasm', 8200 + sahneSayi * 120), F('oyun.rowlpkg', oyunKb + varlikKb), ...(opt.webp ? [F('görseller (WebP)', Math.round(varlikKb * .35))] : [])];
      case 'linux-x64':
        if (opt.paketTuru === 'appimage') return [F('RowlGame.AppImage', 15800), F('game.rowlpkg', oyunKb + varlikKb)];
        if (opt.paketTuru === 'tasinabilir') return [F('klasör/RowlGame', 14500), F('game.rowlpkg', oyunKb + varlikKb)];
        return [F('RowlGame.sh (kendini açan)', 1180), F('game.rowlpkg', oyunKb + varlikKb)];
      case 'linux-arm64':
        if (opt.paketTuru === 'appimage') return [F('RowlGame-arm64.AppImage', 15400), F('game.rowlpkg', oyunKb + varlikKb)];
        if (opt.paketTuru === 'tasinabilir') return [F('klasör/RowlGame', 14200), F('game.rowlpkg', oyunKb + varlikKb)];
        return [F('RowlGame-arm64.sh (kendini açan)', 1150), F('game.rowlpkg', oyunKb + varlikKb)];
      case 'windows':
        if (opt.paketTuru === 'yukleyici') return [F('kurulum.exe (sihirbaz)', 4200), F('Oyun.exe', 16800), F('game.rowlpkg', oyunKb + varlikKb)];
        return [F('Oyun.exe (taşınabilir)', 16800), F('game.rowlpkg', oyunKb + varlikKb)];
      case 'macos': return [F('Oyun.app', 15200), F('game.rowlpkg', oyunKb + varlikKb)];
      case 'android': return [F('oyun.apk', 9800 + varlikKb), F('oyun.aab', 8600 + varlikKb)];
      case 'ios': return [F('oyun.ipa', 10200 + varlikKb)];
      default: return [F('oyun.rowlpkg', oyunKb + varlikKb), ...(opt.sign ? [F('oyun.rowlpkg.sig', 1)] : [])];
    }
  }

  function showBuildStatusCard(target, opt, build) {
    const paketAdi = (build && build.paketAdi) || (opt && opt.paketAdi) || paketAdiBul(target.id, opt);
    $('#p3-build-card')?.remove();
    const card = document.createElement('aside');
    card.id = 'p3-build-card';
    card.className = 'fl p3-build-card';
    card.setAttribute('role', 'status');
    card.dataset.tur = 'derleme-durum-karti';
    const adimlar = ['Doğrula', 'Varlıkları paketle', 'Derle', 'İmzala'];
    card.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <div style="display:flex;align-items:center;gap:8px;min-width:0">
        ${ic(target.icon, 15, 'var(--acc)')}
        <span style="font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(target.name)}${paketAdi ? ' · ' + esc(paketAdi) : ''}</span>
        <span class="cap num">v${esc(opt.version)}</span>
      </div>
      <button class="ib" data-bc-close aria-label="Kapat">${ic('close', 13)}</button>
    </div>
    <div class="p3-bbar" aria-label="Derleme ilerlemesi"><i style="width:0%"></i></div>
    <div class="p3-bsteps">
      ${adimlar.map((a, i) => `<span class="yayim-step" data-step="${i}">${esc(a)}</span>${i < adimlar.length - 1 ? '·' : ''}`).join('')}
    </div>
    <div class="p3-bstatus" data-bstatus>
      ${ic('wait', 14, 'var(--warn)')}
      <div><b style="color:var(--t1);font-weight:600;display:block">Derleme benzetimi sürüyor</b>
      <span data-bstatus-text>Doğrula çalışıyor (benzetim)…</span></div>
    </div>
    <div class="yayim-files" data-bfiles data-tur="yayim-dosya-listesi" hidden></div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <button class="b ghost" style="padding:0 6px;height:26px" data-bc-panel>${ic('history', 13)}Derleme paneli</button>
      <button class="b sec" style="height:26px" data-bc-close>Kapat</button>
    </div>`;
    const bar = card.querySelector('.p3-bbar i');
    const stepEls = [...card.querySelectorAll('.yayim-step')];
    const txt = card.querySelector('[data-bstatus-text]');
    const bEl = card.querySelector('[data-bstatus]');
    let timer = null;
    const durdur = () => { if (timer) { clearInterval(timer); timer = null; } };
    const bitir = () => {
      durdur();
      if (!card.isConnected) return;
      bar.style.width = '100%';
      stepEls.forEach((s, j) => { s.classList.add('on'); s.innerHTML = ic('check', 11, 'var(--ok)') + esc(adimlar[j]); });
      const b = build || {};
      const dosya = (b.dosyalar || []).map(f => `<div class="yayim-file"><b>${esc(f.ad)}</b><span class="num">${esc(f.boyut)}</span></div>`).join('');
      const fbox = card.querySelector('[data-bfiles]');
      if (fbox && dosya) { fbox.hidden = false; fbox.innerHTML = `<span class="lab">Çıktı dosyaları (tahmini)</span>${dosya}`; }
      if (bEl) bEl.innerHTML = `${ic('check', 14, 'var(--ok)')}<div><b style="color:var(--t1);font-weight:600;display:block">Derleme tamamlandı</b><span>${paketAdi ? esc(paketAdi) + ' · ' : ''}Doğrulama: ${esc(b.dogrulama || 'Geçti')} · İmza: ${esc(b.sign ? 'İmzalı' + (b.signKey ? ' (' + b.signKey + ')' : '') : 'İmzasız')}. Bu prototipte dosya indirilmez; gerçek motorda bu adım seçtiğin türde oyun paketini üretir.</span></div>`;
    };
    const azalt = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.dataset.reduceMotion === '1';
    if (azalt) requestAnimationFrame(bitir);
    else {
      let i = -1;
      timer = setInterval(() => {
        if (!card.isConnected) { durdur(); return; }
        i++;
        if (i >= adimlar.length) { bitir(); return; }
        bar.style.width = Math.round((i + 1) / adimlar.length * 100) + '%';
        stepEls.forEach((s, j) => s.classList.toggle('on', j <= i));
        if (txt) txt.textContent = adimlar[i] + ' çalışıyor (benzetim)…';
      }, 420);
    }
    card.onclick = e => {
      if (e.target.closest('[data-bc-close]')) { durdur(); card.remove(); return; }
      if (e.target.closest('[data-bc-panel]')) {
        durdur();
        card.remove();
        if (!calismaAlaninda(U.view)) go('yaz');
        DOCK?.openPanel?.('derleme');
      }
    };
    document.body.append(card);
  }

  function openExportDlg() {
    if ($('.scrim')) return;
    closeMenu();
    const w = document.createElement('div');
    w.className = 'scrim';
    let warnPrompt = false;

    const draw = () => {
      const target = EXPORT_TARGETS.find(x => x.id === expSt.target) || EXPORT_TARGETS[0];
      const opt = expSt.opts[target.id];
      const issues = typeof collectIssues === 'function' ? collectIssues() : [];

      w.innerHTML = `<div class="fl dlgw p3-exp-dlg" role="dialog" aria-labelledby="p3-exp-t">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
          <div>
            <div id="p3-exp-t" style="font-size:15px;line-height:22px;font-weight:600">Dışa aktar / Derle</div>
            <div class="cap">${esc(S.project.name)} · ${Object.keys(S.scenes).length} sahne, ${S.assets.length} varlık</div>
          </div>
          <button class="ib" data-x="0" aria-label="Kapat">${ic('close', 14)}</button>
        </div>

        <div class="p3-exp-cards" data-tur="yayim-hedefler">
          ${EXPORT_TARGETS.map(t => `<button class="p3-exp-card ${t.id === target.id ? 'on' : ''}" data-exp-t="${t.id}" data-tur="yayim-hedef-${t.id}" aria-pressed="${t.id === target.id}">
            <span class="p3-exp-ic">${ic(t.icon, 16)}</span>
            <span style="min-width:0;flex:1">
              <span style="display:block;font-weight:600;font-size:13px">${esc(t.name)}</span>
              <span class="cap" style="display:block;margin-top:2px">${esc(t.sub)}</span>
            </span>
          </button>`).join('')}
        </div>

        <div class="p3-exp-opts">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <span style="font-weight:600;font-size:13px">${esc(target.name)} seçenekleri</span>
            <span class="p3-badge-mut">Adımlar: Doğrula · Paketle · Derle · İmzala${paketAdiBul(target.id, opt) ? ' · Paket: ' + esc(paketAdiBul(target.id, opt)) : ''}</span>
          </div>
          <div class="p3-exp-grid">
            <label><span class="lab">Sürüm adı</span><input class="field" data-exp-f="version" value="${esc(opt.version)}" placeholder="0.1.0"></label>
            <div>
              <span class="lab">Uygulama simgesi</span>
              <div style="display:flex;gap:6px">
                <input class="field" data-exp-f="icon" value="${esc(opt.icon)}" readonly style="flex:1;color:var(--t2)">
                <button class="b sec" style="height:32px" data-exp-icon>Seç…</button>
              </div>
            </div>
            <label><span class="lab">Sıkıştırma</span>
              <select class="field" data-exp-f="compress">
                <option value="hizli" ${opt.compress === 'hizli' ? 'selected' : ''}>Hızlı (daha büyük paket)</option>
                <option value="dengeli" ${opt.compress === 'dengeli' ? 'selected' : ''}>Dengeli (önerilen)</option>
                <option value="kucuk" ${opt.compress === 'kucuk' ? 'selected' : ''}>En küçük boyut (WebP + Ogg)</option>
              </select>
            </label>
            <div>
              <span class="lab">${esc(target.signLabel)}</span>
              <div style="display:flex;align-items:center;gap:8px;height:32px">
                <button class="sw ${opt.sign ? 'on' : ''}" role="switch" aria-checked="${!!opt.sign}" data-exp-sign aria-label="İmza"></button>
                <input class="field" data-exp-f="signKey" value="${esc(opt.signKey)}" placeholder="Anahtar dosyası" ${opt.sign ? '' : 'disabled style="opacity:.45"'}>
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:4px;box-shadow:inset 0 1px 0 var(--hair)">
            <span class="cap">Görselleri hedef cihaza göre WebP olarak küçült</span>
            <button class="sw ${opt.webp ? 'on' : ''}" role="switch" aria-checked="${!!opt.webp}" data-exp-webp aria-label="WebP sıkıştırma"></button>
          </div>
          ${paketSecenekleri(target.id).length ? `<div data-tur="yayim-paket-turu">
            <span class="lab">Paket türü</span>
            <div class="seg" style="display:flex;flex-wrap:wrap;gap:6px" role="group" aria-label="Paket türü">
              ${paketSecenekleri(target.id).map(p => `<button class="${opt.paketTuru === p.id ? 'on' : ''}" data-exp-paket="${p.id}" data-tur="yayim-paket-${p.id}" aria-pressed="${opt.paketTuru === p.id}">${esc(p.ad)}</button>`).join('')}
            </div>
            <div class="cap" style="margin-top:4px">Seçilen tür derleme adımlarında ve bitti kartında gösterilir. Bu prototipte dosya indirilmez; gerçek motorda paket üretilir.</div>
          </div>` : ''}
          ${S.yayin ? `<div class="cap">Yayın: ${S.yayin.kanal === 'beta' ? 'Beta' : 'Kararlı'} kanalı${S.yayin.yas ? ' · ' + esc(S.yayin.yas) : ''}${S.yayin.karistir ? ' · varlık koruma açık' : ''}${S.yayin.kayitImzasi ? ' · kayıt imzası açık' : ''}</div>` : ''}
        </div>

        ${window.ROWL ? ROWL.cagir('disaAktar').filter(x => typeof x === 'string' && x).join('') : ''}

        ${issues.length ? `<div class="p3-warn-bar" role="status">
          ${ic('warn', 15, 'var(--warn)')}
          <span style="flex:1"><b>${issues.length} sorun var</b>${warnPrompt ? ' · Derlemeden önce sorunları kontrol etmeni öneririz.' : ' · Sorunlar panelinde düzeltilebilir.'}${issues.some(i => /yazı tipi lisansı/i.test(i.text || '')) ? '<br><span data-tur="yazi-tipi-lisans-disa-uyari">Doğrulama: Yazı tipi lisansı bilinmiyor; derlemeden önce lisansı Oyuncu arayüzü temasında düzelt.</span>' : ''}</span>
          <button class="b sec" style="height:26px" data-exp-issues>Göster</button>
        </div>` : ''}

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <button class="b ghost" data-exp-hist>${ic('history', 13)}Derleme geçmişi</button>
          <div style="display:flex;gap:8px">
            <button class="b sec" data-x="0">Vazgeç</button>
            <button class="b pri" data-exp-run>${ic('popout', 13)}${warnPrompt ? 'Yine de derle' : 'Derle'}</button>
          </div>
        </div>
      </div>`;

      $$('[data-exp-f]', w).forEach(el => {
        el.oninput = el.onchange = () => {
          opt[el.dataset.expF] = el.value;
        };
      });
    };

    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    w.onclick = e => {
      if (e.target === w || e.target.closest('[data-x]')) { close(); return; }
      const tb = e.target.closest('[data-exp-t]');
      if (tb) { expSt.target = tb.dataset.expT; warnPrompt = false; draw(); return; }
      const opt = expSt.opts[expSt.target];
      if (e.target.closest('[data-exp-sign]')) { opt.sign = !opt.sign; draw(); return; }
      if (e.target.closest('[data-exp-webp]')) { opt.webp = !opt.webp; draw(); return; }
      const pkBtn = e.target.closest('[data-exp-paket]');
      if (pkBtn) { opt.paketTuru = pkBtn.dataset.expPaket; draw(); return; }
      if (e.target.closest('[data-exp-icon]')) { toast('Prototipte simge dosyası seçilmez'); return; }
      if (e.target.closest('[data-exp-issues]')) {
        close();
        if (!calismaAlaninda(U.view)) go('yaz');
        DOCK?.openPanel?.('sorunlar');
        return;
      }
      if (e.target.closest('[data-exp-hist]')) {
        close();
        if (!calismaAlaninda(U.view)) go('yaz');
        DOCK?.openPanel?.('derleme');
        return;
      }
      if (e.target.closest('[data-exp-run]')) {
        const issues = typeof collectIssues === 'function' ? collectIssues() : [];
        if (issues.length && !warnPrompt) {
          warnPrompt = true;
          draw();
          return;
        }
        const target = EXPORT_TARGETS.find(x => x.id === expSt.target) || EXPORT_TARGETS[0];
        if (!Array.isArray(S.builds)) S.builds = [];
        const yayin = (S.yayin && typeof S.yayin === 'object') ? S.yayin : {};
        const build = {
          id: nid('bld'),
          targetId: target.id,
          targetName: target.name,
          icon: target.icon,
          version: opt.version || '0.1.0',
          compress: opt.compress,
          date: nowStamp(),
          status: 'Benzetimle tamamlandı',
          kanal: yayin.kanal || 'kararli',
          not: yayin.not || '',
          icerikEtiketi: yayin.icerikEtiketi || '',
          yas: yayin.yas || '',
          karistir: !!yayin.karistir,
          kayitImzasi: !!yayin.kayitImzasi,
          sign: !!opt.sign,
          signKey: opt.signKey || '',
          paketTuru: opt.paketTuru || '',
          paketAdi: paketAdiBul(target.id, opt),
          dogrulama: (() => { const f = issues.some(i => /yazı tipi lisansı/i.test(i.text || '')); const b = issues.length ? issues.length + ' uyarı ile' : 'Geçti'; return f ? b + ' · yazı tipi lisansı bilinmiyor' : b; })(),
          dosyalar: expDosyalari(target, opt),
        };
        S.builds.unshift(build);
        try { if (typeof ROWL_PROJE_KAYDET === 'function') ROWL_PROJE_KAYDET(); } catch (e) { }
        log(`Derleme benzetimi (${target.name}${build.paketAdi ? ' · ' + build.paketAdi : ''} v${opt.version}): doğrulama ${build.dogrulama}, imza ${build.sign ? 'var' : 'yok'} — prototipte dosya indirilmez`, 'info');
        close();
        showBuildStatusCard(target, { ...opt, version: build.version }, build);
        if (window.DOCK && $('[data-dk-panel="derleme"]')) DOCK.refresh(['derleme']);
      }
    };

    draw();
    document.addEventListener('keydown', onKey);
    document.body.append(w);
  }

  DOCK.registerPanel({
    id: 'derleme',
    ad: 'Derleme',
    ikon: 'popout',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const list = Array.isArray(S.builds) ? S.builds : [];
      if (!list.length) {
        return `<div class="p2-wrap">
          <div class="p2-bar">
            <span class="cap" style="flex:1">Geçmiş derlemeler</span>
            <button class="b pri" style="height:26px;padding:0 10px" data-a="openExport">${ic('popout', 12)}Dışa aktar…</button>
          </div>
          ${emptyBox('popout', 'Henüz derleme yok. Bilgisayar, Android, Web ya da .rowlpkg çıktısı için Dışa aktar diyaloğunu kullan.', `<button class="b sec" data-a="openExport">Dışa aktar…</button>`)}
        </div>`;
      }
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <span class="cap num" style="flex:1">${list.length} kayıt</span>
          <button class="b ghost" style="height:26px;padding:0 8px" data-a="p3BuildClear">${ic('trash', 12)}Temizle</button>
          <button class="b pri" style="height:26px;padding:0 10px" data-a="openExport">${ic('popout', 12)}Dışa aktar…</button>
        </div>
        <div class="p2-scroll">${list.map(b => `<div class="p2-row">
          ${ic(b.icon || 'popout', 15, 'var(--t3)')}
          <span style="flex:1;min-width:0;display:flex;flex-direction:column">
            <span style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(b.targetName)} <span class="cap num">v${esc(b.version)}</span></span>
            <span class="cap num">${esc(b.date)} · ${esc(b.compress)}</span>
            <span class="yayim-meta" style="margin-top:3px">
              ${b.kanal ? `<span class="p3-badge-mut">${b.kanal === 'beta' ? 'Beta' : 'Kararlı'}</span>` : ''}
              ${b.paketAdi ? `<span class="p3-badge-mut">${esc(b.paketAdi)}</span>` : ''}
              ${b.sign !== undefined ? `<span class="${b.sign ? 'p3-badge-ok' : 'p3-badge-mut'}">${b.sign ? 'İmzalı' : 'İmzasız'}</span>` : ''}
              ${b.dogrulama ? `<span class="cap">Doğrulama: ${esc(b.dogrulama)}</span>` : ''}
              ${b.karistir ? `<span class="cap">Varlık koruma açık</span>` : ''}
            </span>
            ${Array.isArray(b.dosyalar) && b.dosyalar.length ? `<span class="cap num" data-tur="yayim-dosya-listesi">${esc(b.dosyalar[0].ad)}${b.dosyalar.length > 1 ? ' · +' + (b.dosyalar.length - 1) + ' dosya' : ''}</span>` : ''}
          </span>
          <span class="${b.status && String(b.status).includes('tamamlandı') ? 'p3-badge-ok' : 'p3-badge-warn'}">${esc(b.status)}</span>
        </div>`).join('')}</div>
        <div class="p2-foot"><span class="cap">Bu prototipte dosya indirilmez; gerçek motorda paket üretilir.</span></div>
      </div>`;
    },
  });
  A.p3BuildClear = () => { S.builds = []; DOCK.refresh(['derleme']); };

  /* ========================================================================
     2) OYUNCU ARAYÜZÜ DÜZENLEYİCİSİ (go('oyuncu-arayuzu'))
     ======================================================================== */
  const UI_SCREENS = [
    { id: 'baslik', name: 'Başlık ekranı', icon: 'flag', desc: 'Oyunun açılış ekranı ve ana düğmeler.' },
    { id: 'duraklat', name: 'Duraklatma menüsü', icon: 'pause', desc: 'Oyun sırasında Esc ile açılan menü.' },
    { id: 'kaydet', name: 'Kaydet / Yükle', icon: 'save', desc: 'Kayıt yuvaları ızgarası ve tarih bilgisi.' },
    { id: 'ayarlar', name: 'Ayarlar', icon: 'settings', desc: 'Oyuncu tercihleri: metin hızı, sesler, otomatik ilerleme, dil, pencere.' },
    { id: 'gecmis', name: 'Geçmiş', icon: 'history', desc: 'Konuşulan satırların okuma geçmişi.' },
    { id: 'hud', name: 'Oyun içi göstergeler', icon: 'talk', desc: 'Konuşma kutusu, isim etiketi ve hızlı menü.' },
    { id: 'galeri', name: 'Galeri', icon: 'image', desc: 'Kilidi açılan sahne çizimleri (CG).' },
    { id: 'secimler', name: 'Seçimler', icon: 'choice', desc: 'Seçim düğmelerinin görünümü, yerleşimi ve kilit hali.' },
    { id: 'muzikodasi', name: 'Müzik odası', icon: 'music', desc: 'Duyulan parçaların kilidi ve çalma listesi.' },
    { id: 'basarimlar', name: 'Başarımlar', icon: 'flag', desc: 'Açılan başarımların listesi.' },
    { id: 'sonlar', name: 'Açılan sonlar', icon: 'check', desc: 'Ulaşılan sonların listesi ve sayımı.' },
    { id: 'bolumler', name: 'Bölümler', icon: 'layers', desc: 'Bölüm seçme ekranı.' },
    { id: 'bildirim', name: 'Bildirim', icon: 'warn', desc: 'Başarım ve kayıt bildirim bandı.' },
  ];

  const UI_TEXT_LABELS = {
    title: 'Başlık', sub: 'Alt başlık', btnNew: 'Yeni oyun', btnCont: 'Devam et', btnLoad: 'Yükle',
    btnOpt: 'Ayarlar', btnGal: 'Galeri', btnQuit: 'Çıkış', btnResume: 'Devam et', btnSave: 'Kaydet',
    btnMenu: 'Ana menü', tabSave: 'Kaydet sekmesi', tabLoad: 'Yükle sekmesi', emptySlot: 'Boş yuva metni',
    btnBack: 'Geri / Kapat', lblSpeed: 'Metin hızı', lblMusic: 'Müzik sesi', lblSfx: 'Ses efektleri',
    lblVoice: 'Seslendirme', lblAuto: 'Otomatik ilerleme', lblLang: 'Dil', lblWin: 'Pencere kipi',
    nameTag: 'İsim etiketi (örnek)', sampleLine: 'Örnek konuşma', qSave: 'Hızlı: Kaydet', qLoad: 'Hızlı: Yükle',
    qAuto: 'Hızlı: Otomatik', qSkip: 'Hızlı: Atla', qLog: 'Hızlı: Geçmiş', qOpt: 'Hızlı: Ayarlar',
    locked: 'Kilitli etiketi', body: 'Bildirim metni', hintText: 'Kilit ipucu metni',
    btnPlay: 'Çal düğmesi', hidden: 'Gizli başarım yazısı', btnStart: 'Bölüm düğmesi', btnRepeat: 'Tekrar düğmesi',
  };

  const FRAME_SVG = {
    pirinc: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect x="2" y="2" width="44" height="44" rx="4" fill="none" stroke="#D8BE7A" stroke-width="2"/><rect x="6" y="6" width="36" height="36" rx="2" fill="none" stroke="#D8BE7A" stroke-opacity=".45" stroke-width="1"/><path d="M2 12V2h10M46 12V2H36M2 36v10h10M46 36v10H36" fill="none" stroke="#F3D98A" stroke-width="2.5"/></svg>'),
    kagit: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect x="2" y="2" width="44" height="44" fill="none" stroke="#E9E3CF" stroke-opacity=".7" stroke-width="1.5" stroke-dasharray="6 3"/><rect x="6" y="6" width="36" height="36" fill="none" stroke="#E9E3CF" stroke-opacity=".35" stroke-width="1"/></svg>'),
  };

  const uiSt = { screen: 'hud', sel: 'panel', scope: 'project' };

  /* Z2/OY-57: yazı tipi zinciri birincil → yedek → sistem */
  function fontAile(ad) {
    const a = String(ad || '').trim();
    if (a === 'Inter') return "'Inter',system-ui,sans-serif";
    if (a === 'Literata') return "'Literata',Georgia,serif";
    if (a === 'Serif') return "Georgia,'Times New Roman',serif";
    if (a === 'Sistem') return "system-ui,-apple-system,'Segoe UI',sans-serif";
    if (!a) return '';
    return "'" + a.replace(/'/g, '') + "',Georgia,serif";
  }
  function fontZinciri(th) {
    if (!th || !th.font) return 'Literata,Georgia,serif';
    const parcalar = [];
    const ekle = s => { if (s && !parcalar.includes(s)) parcalar.push(s); };
    ekle(fontAile(th.font));
    ekle(fontAile(th.fontYedek));
    ekle(/serif/i.test(fontAile(th.font)) ? 'Georgia,serif' : 'system-ui,sans-serif');
    return parcalar.join(',');
  }
  function ensurePlayerUi() {
    if (!S.playerUi) S.playerUi = JSON.parse(JSON.stringify(SEED.playerUi));
    const th = S.playerUi.projectTheme;
    if (th && typeof th === 'object') {
      if (!th.fontYedek) th.fontYedek = th.font === 'Inter' ? 'Sistem' : th.font === 'Serif' ? 'Literata' : 'Inter';
      if (!['ofl', 'ticari', 'bilinmiyor'].includes(String(th.fontLisans || '').toLocaleLowerCase('tr'))) th.fontLisans = ['Literata', 'Inter', 'Serif', 'Sistem'].includes(th.font) ? 'ofl' : 'bilinmiyor';
    }
    return S.playerUi;
  }

  function effUiTheme(scrId) {
    const pui = ensurePlayerUi();
    const base = pui.projectTheme;
    const scr = pui.screens[scrId];
    if (!scr?.useCustom) return base;
    return {
      ...base,
      ...(scr.theme || {}),
      slice: { ...base.slice, ...(scr.theme?.slice || {}) },
    };
  }

  function frameStyleStr(th) {
    let url = '';
    if (th.frame === 'pirinc' || th.frame === 'kagit') url = FRAME_SVG[th.frame];
    else if (th.frame === 'custom' && th.frameUrl) url = th.frameUrl;
    if (!url) return `border:1px solid ${th.accent}38;border-radius:${th.radius}px;`;
    const sl = th.slice || { t: 16, r: 16, b: 16, l: 16 };
    const mode = th.sliceMode === 'repeat' ? 'repeat' : 'stretch';
    return `border-style:solid;border-width:${Math.max(4, Math.round(sl.t * 0.65))}px ${Math.max(4, Math.round(sl.r * 0.65))}px ${Math.max(4, Math.round(sl.b * 0.65))}px ${Math.max(4, Math.round(sl.l * 0.65))}px;border-image-source:url("${url}");border-image-slice:${sl.t} ${sl.r} ${sl.b} ${sl.l};border-image-repeat:${mode};border-radius:0;`;
  }

  function renderCustomEls(scr, th) {
    return (scr.customEls || []).map(el => {
      const id = 'custom:' + el.id;
      const on = uiSt.sel === id ? 'sel' : '';
      if (el.kind === 'label') {
        return `<div class="p3-ui-el ${on}" data-ui-el="${id}" style="font-size:${Math.max(11, th.fontSize - 2)}px;color:${th.accent};padding:2px 4px">${esc(el.label)}</div>`;
      }
      return `<div class="p3-ui-el p3-ui-btn ${on}" data-ui-el="${id}" style="background:${th.accent}22;color:${th.text};border:1px solid ${th.accent}66;border-radius:${Math.min(th.radius, 12)}px;font-size:${Math.max(11, th.fontSize - 2)}px">${esc(el.label)}</div>`;
    }).join('');
  }

  function renderPlayerScreenPreview(scrId) {
    const pui = ensurePlayerUi();
    const scr = pui.screens[scrId];
    const th = effUiTheme(scrId);
    const ly = scr.layout;
    const tx = scr.texts;
    const ff = fontZinciri(th);
    const alignItems = ly.align === 'center' ? 'center' : ly.align === 'right' ? 'flex-end' : 'stretch';
    const panelCss = `left:${ly.x}%;top:${ly.y}%;width:${ly.w}%;padding:${ly.pad}px;gap:${ly.gap}px;background:${th.surface}E6;color:${th.text};font-family:${ff};font-size:${th.fontSize}px;text-align:${ly.align};align-items:${alignItems};${frameStyleStr(th)}`;
    const btnCss = `background:${th.bg}C8;color:${th.text};border:1px solid ${th.accent}44;border-radius:${Math.min(th.radius, 12)}px;font-size:${Math.max(11, th.fontSize - 1)}px`;
    const selCls = id => uiSt.sel === id ? 'sel' : '';
    const customHtml = renderCustomEls(scr, th);

    let body = '';
    if (scrId === 'baslik') {
      const btns = [['btnNew', tx.btnNew], ['btnCont', tx.btnCont], ['btnLoad', tx.btnLoad], ['btnOpt', tx.btnOpt], ['btnGal', tx.btnGal], ['btnQuit', tx.btnQuit]];
      body = `${ART.scene('cliff')}
        <div style="position:absolute;right:12%;bottom:0;width:30%;opacity:.88;pointer-events:none">${ART.bust('sakin', { bg: false })}</div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-size:${th.fontSize + 9}px;font-weight:600;color:${th.accent};line-height:1.2">${esc(tx.title)}</div>
          <div style="font-size:${Math.max(11, th.fontSize - 3)}px;opacity:.8;margin-bottom:4px">${esc(tx.sub)}</div>
          ${btns.map(([k, lab]) => `<div class="p3-ui-el p3-ui-btn ${selCls(k)}" data-ui-el="${k}" style="${btnCss}">${esc(lab)}</div>`).join('')}
          ${customHtml}
        </div>`;
    } else if (scrId === 'duraklat') {
      const btns = [['btnResume', tx.btnResume], ['btnSave', tx.btnSave], ['btnLoad', tx.btnLoad], ['btnOpt', tx.btnOpt], ['btnMenu', tx.btnMenu]];
      body = `${ART.scene('cliff')}<div class="p3-ui-dim"></div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-size:${th.fontSize + 4}px;font-weight:600;color:${th.accent};margin-bottom:4px">${esc(tx.title)}</div>
          ${btns.map(([k, lab]) => `<div class="p3-ui-el p3-ui-btn ${selCls(k)}" data-ui-el="${k}" style="width:100%;${btnCss}">${esc(lab)}</div>`).join('')}
          ${customHtml}
        </div>`;
    } else if (scrId === 'kaydet') {
      const saves = S.saves || [];
      body = `${ART.scene('cliff')}<div class="p3-ui-dim"></div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div style="display:flex;align-items:center;justify-content:space-between;width:100%">
            <span class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-weight:600;color:${th.accent}">${esc(tx.title)}</span>
            <div style="display:flex;gap:6px">
              <span class="p3-ui-el p3-ui-btn ${selCls('tabSave')}" data-ui-el="tabSave" style="padding:3px 10px;background:${th.accent};color:#111;border-radius:6px;font-size:11px">${esc(tx.tabSave)}</span>
              <span class="p3-ui-el p3-ui-btn ${selCls('tabLoad')}" data-ui-el="tabLoad" style="padding:3px 10px;${btnCss};font-size:11px">${esc(tx.tabLoad)}</span>
            </div>
          </div>
          <div class="p3-ui-grid3 p3-ui-el ${selCls('slots')}" data-ui-el="slots">
            ${saves.slice(0, 6).map(sl => {
              const sc = sl.sceneId && S.scenes[sl.sceneId];
              return `<div class="p3-ui-slot" style="background:${th.bg}BB;border:1px solid ${th.accent}33">
                <div class="p3-ui-slot-th">${sc ? sceneArt(sc) : `<span style="opacity:.5">${esc(tx.emptySlot)}</span>`}</div>
                <div style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${sc ? esc(sc.title) : esc(tx.emptySlot)}</div>
                <div style="opacity:.6;font-size:10px">${esc(sl.date || '—')}</div>
              </div>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px;width:100%;justify-content:flex-end">${customHtml}<span class="p3-ui-el p3-ui-btn ${selCls('btnBack')}" data-ui-el="btnBack" style="padding:4px 12px;${btnCss};font-size:12px">${esc(tx.btnBack)}</span></div>
        </div>`;
    } else if (scrId === 'ayarlar') {
      const sliderRow = (k, lab, pct) => `<div class="p3-ui-optrow p3-ui-el ${selCls(k)}" data-ui-el="${k}" style="width:100%">
        <span>${esc(lab)}</span>
        <div class="p3-ui-bar"><i style="width:${pct}%;background:${th.accent}"></i></div>
      </div>`;
      body = `${ART.scene('cliff')}<div class="p3-ui-dim"></div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-weight:600;color:${th.accent};font-size:${th.fontSize + 3}px">${esc(tx.title)}</div>
          ${sliderRow('lblSpeed', tx.lblSpeed, 72)}
          ${sliderRow('lblMusic', tx.lblMusic, 78)}
          ${sliderRow('lblSfx', tx.lblSfx, 86)}
          ${sliderRow('lblVoice', tx.lblVoice, 95)}
          <div class="p3-ui-optrow p3-ui-el ${selCls('lblAuto')}" data-ui-el="lblAuto" style="width:100%"><span>${esc(tx.lblAuto)}</span><span style="padding:2px 8px;border-radius:4px;background:${th.accent}28;color:${th.accent};font-size:11px">Orta · 1,8 sn</span></div>
          <div class="p3-ui-optrow p3-ui-el ${selCls('lblLang')}" data-ui-el="lblLang" style="width:100%"><span>${esc(tx.lblLang)}</span><span style="font-size:11.5px;opacity:.85">Türkçe / English</span></div>
          <div class="p3-ui-optrow p3-ui-el ${selCls('lblWin')}" data-ui-el="lblWin" style="width:100%"><span>${esc(tx.lblWin)}</span><span style="font-size:11.5px;opacity:.85">Pencere · Tam ekran</span></div>
          <div style="display:flex;gap:8px;width:100%;justify-content:flex-end;margin-top:4px">${customHtml}<span class="p3-ui-el p3-ui-btn ${selCls('btnBack')}" data-ui-el="btnBack" style="padding:4px 12px;${btnCss};font-size:12px">${esc(tx.btnBack)}</span></div>
        </div>`;
    } else if (scrId === 'gecmis') {
      const lines = (S.scenes.s1?.blocks || []).filter(b => b.t === 'line' || b.t === 'narr');
      body = `${ART.scene('cliff')}<div class="p3-ui-dim"></div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-weight:600;color:${th.accent}">${esc(tx.title)}</div>
          <div class="p3-ui-el ${selCls('list')}" data-ui-el="list" style="width:100%;display:flex;flex-direction:column;gap:8px;overflow:hidden">
            ${lines.map(b => `<div style="padding:6px 8px;border-radius:6px;background:${th.bg}AA">
              ${b.t === 'line' ? `<div style="font-size:11px;font-weight:600;color:${th.accent}">${esc(S.characters[b.who]?.name || '')}</div>` : ''}
              <div style="font-size:${Math.max(11, th.fontSize - 2)}px;line-height:1.4;${b.t === 'narr' ? 'font-style:italic;opacity:.8' : ''}">${esc(b.text)}</div>
            </div>`).join('')}
          </div>
          <div style="display:flex;gap:8px;width:100%;justify-content:flex-end">${customHtml}<span class="p3-ui-el p3-ui-btn ${selCls('btnBack')}" data-ui-el="btnBack" style="padding:4px 12px;${btnCss};font-size:12px">${esc(tx.btnBack)}</span></div>
        </div>`;
    } else if (scrId === 'hud') {
      const qBtns = [['qSave', tx.qSave], ['qLoad', tx.qLoad], ['qAuto', tx.qAuto], ['qSkip', tx.qSkip], ['qLog', tx.qLog], ['qOpt', tx.qOpt]];
      body = `${ART.scene('cliff')}
        <div style="position:absolute;left:50%;bottom:0;width:28%;transform:translateX(-50%);pointer-events:none">${ART.bust('endiseli', { bg: false })}</div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div class="p3-ui-nametag p3-ui-el ${selCls('nameTag')}" data-ui-el="nameTag" style="background:${th.bg}E6;color:${th.accent};border:1px solid ${th.accent}44;font-size:${Math.max(11, th.fontSize - 1)}px">${esc(tx.nameTag)}</div>
          <div class="p3-ui-el ${selCls('sampleLine')}" data-ui-el="sampleLine" style="line-height:1.5;width:100%">${esc(tx.sampleLine)}</div>
          ${customHtml ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${customHtml}</div>` : ''}
        </div>
        <div class="p3-ui-qmenu p3-ui-el ${selCls('qmenu')}" data-ui-el="qmenu" style="font-family:${ff}">
          ${qBtns.map(([k, lab]) => `<span class="p3-ui-qbtn p3-ui-el ${selCls(k)}" data-ui-el="${k}" style="background:${th.bg}D4;color:${th.text};border:1px solid ${th.accent}33">${esc(lab)}</span>`).join('')}
        </div>`;
    } else if (scrId === 'galeri') {
      const items = S.gallery || [];
      body = `${ART.scene('cliff')}<div class="p3-ui-dim"></div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-weight:600;color:${th.accent}">${esc(tx.title)}</div>
          <div class="p3-ui-grid3 p3-ui-el ${selCls('grid')}" data-ui-el="grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
            ${items.map(g => `<div class="p3-ui-slot" style="background:${th.bg}BB;border:1px solid ${th.accent}33">
              <div class="p3-ui-slot-th">${g.unlocked ? ART.scene(g.art) : `<span style="display:inline-flex;align-items:center;gap:4px;opacity:.65">${ic('lock', 12)}${esc(tx.locked)}</span>`}</div>
              <div style="font-weight:500">${esc(g.unlocked ? g.name : tx.locked)}</div>
            </div>`).join('')}
          </div>
          <div style="display:flex;gap:8px;width:100%;justify-content:flex-end">${customHtml}<span class="p3-ui-el p3-ui-btn ${selCls('btnBack')}" data-ui-el="btnBack" style="padding:4px 12px;${btnCss};font-size:12px">${esc(tx.btnBack)}</span></div>
        </div>`;
    } else if (scrId === 'secimler') {
      const cs = scr.choiceStyle || { layout: 'liste', align: 'ortala', hoverBg: '', lockedOp: 50 };
      const optCss = `background:${th.bg}C8;color:${th.text};border:1px solid ${th.accent}44;border-radius:${Math.min(th.radius, 12)}px;font-size:${Math.max(11, th.fontSize - 1)}px;padding:8px 12px`;
      const optsStyle = cs.layout === 'izgara' ? 'display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%' : `display:flex;flex-direction:column;gap:8px;width:${cs.align === 'genis' ? '100%' : 'min(320px,86%)'};align-items:${cs.align === 'sol' ? 'flex-start' : 'stretch'}`;
      body = `${ART.scene('cliff')}<div class="p3-ui-dim"></div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-weight:600;color:${th.accent};width:100%">${esc(tx.title)}</div>
          <div class="p3-ui-el ${selCls('opts')}" data-ui-el="opts" style="${optsStyle}">
            <span style="${optCss}">Kuleye çık, lambaya bak</span>
            <span style="${optCss}">Limana in, haber al</span>
            <span style="${optCss};opacity:${Math.max(0, Math.min(100, Number(cs.lockedOp) || 50)) / 100};border-style:dashed">${ic('lock', 11)} ${esc(tx.locked)}</span>
          </div>
          ${customHtml}
        </div>`;
    } else if (scrId === 'muzikodasi' || scrId === 'basarimlar' || scrId === 'sonlar' || scrId === 'bolumler') {
      const satir = (ad, alt, acik) => `<div style="display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border-radius:6px;background:${th.bg}AA;border:1px solid ${th.accent}33;${acik ? '' : 'opacity:.72'}">
        <span style="color:${th.accent}">${ic(acik ? (scrId === 'muzikodasi' ? 'music' : scrId === 'basarimlar' ? 'flag' : scrId === 'sonlar' ? 'check' : 'layers') : 'lock', 13)}</span>
        <span style="flex:1;min-width:0"><span style="display:block;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(ad)}</span><span style="display:block;font-size:10.5px;opacity:.65;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(alt)}</span></span>
        ${scrId === 'muzikodasi' && acik ? `<span style="padding:2px 8px;border-radius:6px;background:${th.accent};color:#111;font-size:11px">${esc(tx.btnPlay || 'Çal')}</span>` : ''}
        ${scrId === 'bolumler' && acik ? `<span style="padding:2px 8px;border-radius:6px;background:${th.accent};color:#111;font-size:11px">${esc(tx.btnStart || 'Bu bölümden başla')}</span>` : ''}
      </div>`;
      let liste = [];
      if (scrId === 'muzikodasi') liste = (S.muzikOdasi && S.muzikOdasi.length ? S.muzikOdasi : (S.assets || []).filter(a => a.kind === 'music').map(a => ({ ad: a.name, assetName: a.name, baslangictanAc: true })));
      else if (scrId === 'basarimlar') liste = S.achievements || [];
      else if (scrId === 'sonlar') liste = Object.values(S.scenes || {}).filter(s => s.son).map(s => ({ ad: s.sonAd || s.title, sahne: s.title }));
      else liste = S.chapters || [];
      body = `${ART.scene('cliff')}<div class="p3-ui-dim"></div>
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-weight:600;color:${th.accent};width:100%">${esc(tx.title)}</div>
          <div class="p3-ui-el ${selCls('list')}" data-ui-el="list" style="width:100%;display:flex;flex-direction:column;gap:6px">
            ${scrId === 'muzikodasi' ? liste.slice(0, 3).map((t, i) => satir(t.ad, t.not || t.assetName || '', !!(t.baslangictanAc || i === 0))).join('') : ''}
            ${scrId === 'basarimlar' ? liste.slice(0, 3).map((a, i) => satir(i === 0 ? a.name : (a.hidden ? tx.hidden : a.name), a.desc || '', i === 0)).join('') : ''}
            ${scrId === 'sonlar' ? (liste.length ? liste.slice(0, 3).map(s => satir(s.ad, s.sahne, false)).join('') : satir(tx.locked, 'Henüz son yok', false)) : ''}
            ${scrId === 'bolumler' ? liste.slice(0, 3).map((ch, i) => satir(i === 0 ? ch.name : tx.locked, ch.name + ' · ' + (ch.scenes || []).length + ' sahne', i === 0)).join('') : ''}
          </div>
          <div style="display:flex;gap:8px;width:100%;justify-content:flex-end">${customHtml}<span class="p3-ui-el p3-ui-btn ${selCls('btnBack')}" data-ui-el="btnBack" style="padding:4px 12px;${btnCss};font-size:12px">${esc(tx.btnBack)}</span></div>
        </div>`;
    } else {
      body = `${ART.scene('cliff')}
        <div class="p3-ui-panel p3-ui-el ${selCls('panel')}" data-ui-el="panel" style="${panelCss}">
          <div style="display:flex;align-items:center;gap:10px;width:100%">
            <span style="color:${th.accent}">${ic('flag', 16)}</span>
            <div style="flex:1;min-width:0">
              <div class="p3-ui-el ${selCls('title')}" data-ui-el="title" style="font-weight:600;color:${th.accent};font-size:${Math.max(12, th.fontSize - 1)}px">${esc(tx.title)}</div>
              <div class="p3-ui-el ${selCls('body')}" data-ui-el="body" style="font-size:${Math.max(11, th.fontSize - 2)}px;opacity:.88">${esc(tx.body)}</div>
            </div>
          </div>
          ${customHtml}
        </div>`;
    }
    return `<div class="p3-ui-stage" id="p3-ui-stage">${body}</div>`;
  }

  function uiThemeTarget() {
    const pui = ensurePlayerUi();
    const scr = pui.screens[uiSt.screen];
    if (scr.useCustom) {
      if (!scr.theme) scr.theme = {};
      return scr.theme;
    }
    return pui.projectTheme;
  }

  function renderPlayerUiInspector() {
    const pui = ensurePlayerUi();
    const scr = pui.screens[uiSt.screen];
    const th = effUiTheme(uiSt.screen);
    const ly = scr.layout;
    const scrMeta = UI_SCREENS.find(x => x.id === uiSt.screen);
    const sounds = S.assets.filter(a => a.kind === 'sound' || a.kind === 'music');
    const selLabel = uiSt.sel.startsWith('custom:')
      ? (scr.customEls.find(x => 'custom:' + x.id === uiSt.sel)?.label || 'Özel öğe')
      : (UI_TEXT_LABELS[uiSt.sel] || (uiSt.sel === 'panel' ? 'Ana çerçeve' : uiSt.sel === 'qmenu' ? 'Hızlı menü' : uiSt.sel));

    const clr = (k, lab, val) => `<label class="p3-clr-item"><span>${lab}</span><input type="color" value="${esc(val)}" onchange="P3.setUiTheme('${k}',this.value)" style="width:24px;height:22px;border:0;background:none;cursor:pointer"></label>`;

    return `<div class="insp" style="gap:10px">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <h3>${esc(scrMeta?.name || '')}</h3>
          <span class="${scr.useCustom ? 'p3-badge-sm' : 'p3-badge-mut'}">${scr.useCustom ? 'Bu ekrana özel' : 'Proje teması'}</span>
        </div>
        <div class="cap" style="margin-top:2px">Seçili öğe: <b style="color:var(--t1);font-weight:500">${esc(selLabel)}</b></div>
      </div>

      <details class="p3-det" open>
        <summary>${ic('sliders', 13, 'var(--t3)')}<span style="flex:1">Tema</span><span class="cap">${scr.useCustom ? 'Özel' : 'Tüm ekranlar'}</span></summary>
        <div class="p3-det-body">
          <div class="p3-clr-grid">
            ${clr('bg', 'Zemin', th.bg)}
            ${clr('surface', 'Kutu', th.surface)}
            ${clr('text', 'Yazı', th.text)}
            ${clr('accent', 'Vurgu', th.accent)}
          </div>
          <label><span class="lab">Yazı tipi</span>
            <select class="field" onchange="P3.setUiTheme('font',this.value)" data-tur="tema-yazi-tipi">
              <option value="Literata" ${th.font === 'Literata' ? 'selected' : ''}>Literata (hikâye)</option>
              <option value="Inter" ${th.font === 'Inter' ? 'selected' : ''}>Inter (arayüz)</option>
              <option value="Serif" ${th.font === 'Serif' ? 'selected' : ''}>Sistem Serif</option>
            </select>
          </label>
          <label><span class="lab">Yedek yazı tipi</span>
            <select class="field" onchange="P3.setUiTheme('fontYedek',this.value)" data-tur="tema-yedek-yazi-tipi">
              ${[['Literata','Literata (hikâye)'],['Inter','Inter (arayüz)'],['Serif','Sistem Serif'],['Sistem','Sistem (tarayıcı varsayılanı)']].map(([v,l]) => `<option value="${v}" ${(th.fontYedek || '') === v ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
            <span class="cap" style="display:block;margin-top:3px">Birincil bulunamazsa yedek, o da yoksa sistem yazı tipi kullanılır.</span>
          </label>
          <label><span class="lab">Yazı tipi lisansı</span>
            <select class="field" onchange="P3.setUiTheme('fontLisans',this.value)" data-tur="tema-yazi-tip-lisans">
              <option value="ofl" ${th.fontLisans === 'ofl' ? 'selected' : ''}>OFL</option>
              <option value="ticari" ${th.fontLisans === 'ticari' ? 'selected' : ''}>Ticari lisanslı</option>
              <option value="bilinmiyor" ${th.fontLisans === 'bilinmiyor' ? 'selected' : ''}>Bilinmiyor</option>
            </select>
            ${th.fontLisans === 'bilinmiyor' ? '<span class="cap" data-tur="yazi-tipi-lisans-uyari" style="display:block;margin-top:3px;color:var(--warn)">Yazı tipi lisansı bilinmiyor; Sorunlar panelinde uyarı görünür.</span>' : ''}
          </label>
          <div class="nfs">
            <label class="nf"><span>Boyut</span><input type="number" min="11" max="28" value="${th.fontSize}" onchange="P3.setUiTheme('fontSize',+this.value)"><i>px</i></label>
            <label class="nf"><span>Köşe</span><input type="number" min="0" max="24" value="${th.radius}" onchange="P3.setUiTheme('radius',+this.value)"><i>px</i></label>
          </div>
        </div>
      </details>

      <details class="p3-det" open>
        <summary>${ic('image', 13, 'var(--t3)')}<span style="flex:1">Görsel (9-dilim çerçeve)</span></summary>
        <div class="p3-det-body">
          <div style="display:flex;gap:6px">
            <select class="field" style="flex:1" onchange="P3.setUiTheme('frame',this.value)">
              <option value="none" ${th.frame === 'none' ? 'selected' : ''}>Yok (düz kenar)</option>
              <option value="pirinc" ${th.frame === 'pirinc' ? 'selected' : ''}>İnce pirinç çerçeve</option>
              <option value="kagit" ${th.frame === 'kagit' ? 'selected' : ''}>Kâğıt kenarlık</option>
              ${th.frameUrl ? `<option value="custom" ${th.frame === 'custom' ? 'selected' : ''}>Yüklenen çerçeve resmi</option>` : ''}
            </select>
            <button class="b sec" style="height:32px" data-a="p3UiFrameFile">Yükle</button>
            <input type="file" id="p3-uiframe-in" accept="image/*" hidden onchange="P3.onUiFrameFile(this.files)">
          </div>
          <div class="p3-9grid" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="nfs">
            <label class="nf"><span>Üst</span><input type="number" min="0" max="48" value="${th.slice.t}" onchange="P3.setUiSlice('t',+this.value)"><i>px</i></label>
            <label class="nf"><span>Sağ</span><input type="number" min="0" max="48" value="${th.slice.r}" onchange="P3.setUiSlice('r',+this.value)"><i>px</i></label>
            <label class="nf"><span>Alt</span><input type="number" min="0" max="48" value="${th.slice.b}" onchange="P3.setUiSlice('b',+this.value)"><i>px</i></label>
            <label class="nf"><span>Sol</span><input type="number" min="0" max="48" value="${th.slice.l}" onchange="P3.setUiSlice('l',+this.value)"><i>px</i></label>
          </div>
          <div>
            <span class="lab">Kenar dolgu biçimi</span>
            <div class="seg" style="display:grid;grid-template-columns:1fr 1fr">
              <button class="${th.sliceMode !== 'repeat' ? 'on' : ''}" data-a="p3UiSliceMode" data-v="stretch">Gerilme</button>
              <button class="${th.sliceMode === 'repeat' ? 'on' : ''}" data-a="p3UiSliceMode" data-v="repeat">Döşeme</button>
            </div>
          </div>
        </div>
      </details>

      <details class="p3-det">
        <summary>${ic('move', 13, 'var(--t3)')}<span style="flex:1">Yerleşim</span></summary>
        <div class="p3-det-body">
          <div class="nfs">
            <label class="nf"><span>X</span><input type="number" min="5" max="95" value="${ly.x}" onchange="P3.setUiLayout('x',+this.value)"><i>%</i></label>
            <label class="nf"><span>Y</span><input type="number" min="5" max="95" value="${ly.y}" onchange="P3.setUiLayout('y',+this.value)"><i>%</i></label>
            <label class="nf"><span>Genişlik</span><input type="number" min="20" max="96" value="${ly.w}" onchange="P3.setUiLayout('w',+this.value)"><i>%</i></label>
            <label class="nf"><span>İç boşluk</span><input type="number" min="4" max="40" value="${ly.pad}" onchange="P3.setUiLayout('pad',+this.value)"><i>px</i></label>
            <label class="nf"><span>Aralık</span><input type="number" min="0" max="32" value="${ly.gap}" onchange="P3.setUiLayout('gap',+this.value)"><i>px</i></label>
          </div>
          <div>
            <span class="lab">Hizalama</span>
            <div class="seg" style="display:grid;grid-template-columns:repeat(3,1fr)">
              <button class="${ly.align === 'left' ? 'on' : ''}" data-a="p3UiAlign" data-v="left">Sol</button>
              <button class="${ly.align === 'center' ? 'on' : ''}" data-a="p3UiAlign" data-v="center">Orta</button>
              <button class="${ly.align === 'right' ? 'on' : ''}" data-a="p3UiAlign" data-v="right">Sağ</button>
            </div>
          </div>
        </div>
      </details>

      <details class="p3-det" open>
        <summary>${ic('edit', 13, 'var(--t3)')}<span style="flex:1">Metinler</span></summary>
        <div class="p3-det-body">
          ${Object.entries(scr.texts).map(([k, v]) => `<label><span class="lab">${esc(UI_TEXT_LABELS[k] || k)}</span><input class="field" value="${esc(v)}" oninput="P3.setUiText('${k}',this.value)"></label>`).join('')}
        </div>
      </details>

      ${uiSt.screen === 'secimler' ? (() => {
        const cs = scr.choiceStyle || { layout: 'liste', align: 'ortala', hoverBg: '', hoverText: '', hoverBorder: '', pressedScale: 0.98, lockedOp: 50, lockedBorder: 'kesikli' };
        const seg = (k, secenekler, simdiki) => `<div class="seg" style="display:grid;grid-template-columns:repeat(${secenekler.length},1fr)" data-tur="secim-${k === 'layout' ? 'yerlesim' : 'hiza'}-alani">${secenekler.map(([v, lab]) => `<button class="${simdiki === v ? 'on' : ''}"${(k === 'layout' && v === 'izgara') ? ' data-tur="secim-yerlesim"' : ''}${(k === 'align' && v === 'sol') ? ' data-tur="secim-hiza"' : ''} onclick="B3.secimStil('${k}','${v}')">${lab}</button>`).join('')}</div>`;
        return `<details class="p3-det" open>
        <summary>${ic('choice', 13, 'var(--t3)')}<span style="flex:1">Seçim görünümü</span></summary>
        <div class="p3-det-body">
          <div><span class="lab">Yerleşim</span>${seg('layout', [['liste', 'Liste'], ['izgara', 'Izgara']], cs.layout)}</div>
          <div><span class="lab">Hizalama</span>${seg('align', [['ortala', 'Orta'], ['sol', 'Sol'], ['genis', 'Geniş']], cs.align)}</div>
          <label><span class="lab" data-tur="secim-ustune-gelme">Üstüne gelince zemin</span><input type="color" value="${esc(cs.hoverBg || th.accent)}" onchange="B3.secimStil('hoverBg',this.value)" style="width:100%;height:32px;border:0;background:none;cursor:pointer"></label>
          <label><span class="lab">Üstüne gelince yazı</span><input type="color" value="${esc(cs.hoverText || th.text)}" onchange="B3.secimStil('hoverText',this.value)" style="width:100%;height:32px;border:0;background:none;cursor:pointer"></label>
          <label><span class="lab">Üstüne gelince kenar</span><input type="color" value="${esc(cs.hoverBorder || th.accent)}" onchange="B3.secimStil('hoverBorder',this.value)" style="width:100%;height:32px;border:0;background:none;cursor:pointer"></label>
          <label><span class="lab" data-tur="secim-basili">Basılınca küçülme</span><select class="field" onchange="B3.secimStil('pressedScale',+this.value)"><option value="1" ${Number(cs.pressedScale) === 1 ? 'selected' : ''}>Yok</option><option value="0.98" ${Number(cs.pressedScale) === 0.98 ? 'selected' : ''}>Hafif</option><option value="0.95" ${Number(cs.pressedScale) === 0.95 ? 'selected' : ''}>Belirgin</option></select></label>
          <label><span class="lab" data-tur="secim-kilitli">Kilitli görünümü</span><select class="field" onchange="B3.secimStil('lockedBorder',this.value)"><option value="kesikli" ${cs.lockedBorder === 'kesikli' ? 'selected' : ''}>Kesikli kenar</option><option value="duz" ${cs.lockedBorder === 'duz' ? 'selected' : ''}>Düz kenar</option><option value="yok" ${cs.lockedBorder === 'yok' ? 'selected' : ''}>Kenarsız</option></select></label>
          <div class="nfs"><label class="nf"><span>Kilitli solukluğu</span><input type="number" min="0" max="100" value="${esc(cs.lockedOp)}" onchange="B3.secimStil('lockedOp',+this.value)"><i>%</i></label></div>
          <p class="cap" style="margin:0">Seçim stili oyunda uygulanır; varsayılanlar proje temasından gelir.</p>
        </div>
      </details>`;
      })() : ''}

      <details class="p3-det">
        <summary>${ic('sound', 13, 'var(--t3)')}<span style="flex:1">Sesler</span></summary>
        <div class="p3-det-body">
          <label><span class="lab">Üzerine gelme sesi</span>
            <select class="field" onchange="P3.setUiTheme('hoverSound',this.value)">
              <option value="">Sessiz</option>
              ${sounds.map(a => `<option value="${esc(a.name)}" ${th.hoverSound === a.name ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
            </select>
          </label>
          <label><span class="lab">Tıklama sesi</span>
            <select class="field" onchange="P3.setUiTheme('clickSound',this.value)">
              <option value="">Sessiz</option>
              ${sounds.map(a => `<option value="${esc(a.name)}" ${th.clickSound === a.name ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
            </select>
          </label>
        </div>
      </details>

      <details class="p3-det" open>
        <summary>${ic('plus', 13, 'var(--t3)')}<span style="flex:1">Ekle / kaldır</span><span class="cap num">${scr.customEls.length}</span></summary>
        <div class="p3-det-body">
          ${scr.customEls.length ? scr.customEls.map(el => `<div style="display:flex;flex-direction:column;gap:5px;padding:7px;border-radius:7px;background:var(--win)">
            <div style="display:flex;gap:6px;align-items:center">
              <input class="p2-vin" value="${esc(el.label)}" oninput="P3.setCustomEl('${el.id}','label',this.value)" aria-label="Öğe yazısı">
              <button class="ib" style="width:24px;height:24px;color:var(--err)" data-a="p3UiDelEl" data-id="${el.id}" aria-label="Kaldır">${ic('trash', 12)}</button>
            </div>
            ${el.kind === 'btn' ? `<select class="field" style="height:26px;font-size:12px" onchange="P3.setCustomEl('${el.id}','act',this.value)">
              <option value="sahne" ${el.act === 'sahne' ? 'selected' : ''}>Tıklayınca: Sahneye git</option>
              <option value="menu" ${el.act === 'menu' ? 'selected' : ''}>Tıklayınca: Ekran aç</option>
              <option value="betik" ${el.act === 'betik' ? 'selected' : ''}>Tıklayınca: Betik çalıştır</option>
            </select>` : ''}
          </div>`).join('') : '<div class="cap">Yazarın eklediği özel düğme yok.</div>'}
          <div style="display:flex;gap:6px">
            <button class="b sec" style="flex:1" data-a="p3UiAddEl" data-k="btn">${ic('plus', 12)}Düğme ekle</button>
            <button class="b sec" style="flex:1" data-a="p3UiAddEl" data-k="label">${ic('plus', 12)}Etiket ekle</button>
          </div>
        </div>
      </details>
    </div>`;
  }

  function oyuncuGovde(panel) {
    const pui = ensurePlayerUi();
    const scr = pui.screens[uiSt.screen] || pui.screens.hud;
    const scrMeta = UI_SCREENS.find(x => x.id === uiSt.screen) || UI_SCREENS[0];
    const leftHtml = `<aside class="isl p3-ui-left pg-sol">
      <div class="canvtop" style="padding:0 12px"><span style="font-weight:600;font-size:13px">Oyuncu ekranları</span><span class="cap num">${UI_SCREENS.length}</span></div>
      <div class="pg-sol-liste" style="padding:8px;flex:1;overflow:auto" data-tur="arayuz-ekranlari">
        ${UI_SCREENS.map(s => {
          const custom = !!pui.screens[s.id]?.useCustom;
          return `<button class="row ${uiSt.screen === s.id ? 'on' : ''}" style="padding-left:10px;min-height:36px" data-a="p3UiScreen" data-s="${s.id}">
            ${ic(s.icon, 14, 'var(--t3)')}
            <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.name)}</span>
            ${custom ? '<span class="p3-badge-sm">Özel</span>' : ''}
          </button>`;
        }).join('')}
      </div>
      <div class="leftfoot"><div class="cap" style="padding:2px 4px;line-height:16px">Her ekran kendi çerçeve resmin, rengin ve metinlerinle özelleşir.</div></div>
    </aside>`;

    const midHtml = `<main class="isl p3-ui-mid${panel ? ' pg-ana' : ''}">
      <div class="canvtop" style="gap:8px;flex-wrap:wrap;height:auto;min-height:44px;padding:6px 12px">
        <div class="crumb">${ic(scrMeta.icon, 14)}<b>${esc(scrMeta.name)}</b><span class="cap hide-sm">${esc(scrMeta.desc)}</span></div>
        <div style="display:flex;align-items:center;gap:8px;margin-left:auto">
          <div class="seg pg-sec" role="tablist" aria-label="Tema kapsamı">
            <button class="${!scr.useCustom ? 'on' : ''}" data-a="p3UiScope" data-v="project">Proje teması</button>
            <button class="${scr.useCustom ? 'on' : ''}" data-a="p3UiScope" data-v="custom">Bu ekrana özel</button>
          </div>
          <button type="button" class="ib pg-more" data-a="pgOyuncuMenu" aria-label="Diğer araçlar" aria-haspopup="menu">${ic('more', 15)}</button>
          ${scr.useCustom ? `<button class="b ghost pg-anim-ikincil" style="height:26px;padding:0 8px" data-a="p3UiResetScr" data-tip="Bu ekranın özel ayarlarını temizle">Sıfırla</button>` : ''}
        </div>
      </div>
      <div class="p3-ui-stagewrap" id="p3-ui-wrap">${renderPlayerScreenPreview(uiSt.screen)}</div>
      <div class="p2-foot"><span class="cap">Önizlemede bir öğeye tıkla: sağda seçilir.</span><span class="cap">Oyunun kendi renginde gösterilir</span></div>
    </main>`;

    const rightHtml = `<section class="isl p3-ui-right${panel ? ' pg-sag' : ''}">${renderPlayerUiInspector()}</section>`;
    return { leftHtml, midHtml, rightHtml, scr };
  }

  function oyuncuSonra(kok) {
    const root = kok && kok.querySelector ? kok : document;
    const st = root.querySelector('#p3-ui-stage') || $('#p3-ui-stage');
    if (!st || st._bagli) return;
    st._bagli = true;
    st.addEventListener('click', e => {
      const el = e.target.closest('[data-ui-el]');
      if (!el) return;
      e.stopPropagation();
      uiSt.sel = el.dataset.uiEl;
      render();
    });
    if (kok) kok._bagli = true;
  }

  window.SAYFA['oyuncu-arayuzu'] = {
    ad: 'Oyuncu arayüzü',
    ikon: 'layers',
    ciz() {
      const g = oyuncuGovde(true);
      return `<div class="pg pg-oyuncu">${g.leftHtml}${g.midHtml}${g.rightHtml}</div>`;
    },
    sonra(kok) { oyuncuSonra(kok); },
  };

  V['oyuncu-arayuzu'] = app => {
    const g = oyuncuGovde(false);
    app.innerHTML = `<header class="top">
      <div class="l"><button class="b ghost" data-a="p3UiExit">${ic('back', 14)}<span>Düzenleyiciye dön</span></button></div>
      ${typeof topNavHtml === 'function' ? topNavHtml('oyuncu-arayuzu') : '<div class="c" style="font-weight:600">Oyuncu arayüzü</div>'}
      <div class="r">
        ${typeof panelYardimBtn === 'function' ? panelYardimBtn('oyuncu-arayuzu') : ''}
        <button class="b sec" data-a="openExport">${ic('popout', 13)}<span class="hide-sm">Dışa aktar</span></button>
        <button class="b pri" data-a="play">${ic('play', 12)}<span class="hide-sm">Oyna</span></button>
        <button class="ib" data-a="moreMenu" aria-label="Diğer">${ic('more', 16)}</button>
      </div>
    </header>
    <div class="p3-ui-work">${g.leftHtml}${g.midHtml}${g.rightHtml}</div>`;
    oyuncuSonra(app);
  };

  A.p3UiExit = () => go(U.back && U.back !== 'oyuncu-arayuzu' ? U.back : 'yaz');
  A.pgOyuncuMenu = el => {
    const scr = ensurePlayerUi().screens[uiSt.screen];
    menu(el, [
      { label: 'Proje teması', icon: 'grid', checked: !scr.useCustom, run: () => A.p3UiScope({ dataset: { v: 'project' } }) },
      { label: 'Bu ekrana özel', icon: 'edit', checked: !!scr.useCustom, run: () => A.p3UiScope({ dataset: { v: 'custom' } }) },
      ...(scr.useCustom ? [{ label: 'Özel ayarları sıfırla', icon: 'undo', run: () => A.p3UiResetScr() }] : []),
    ]);
  };
  A.p3UiScreen = el => { uiSt.screen = el.dataset.s; uiSt.sel = 'panel'; render(); };
  A.p3UiScope = el => {
    const custom = el.dataset.v === 'custom';
    const scr = ensurePlayerUi().screens[uiSt.screen];
    if (scr.useCustom === custom) return;
    mut('Ekran tema kapsamı', () => { scr.useCustom = custom; });
  };
  A.p3UiResetScr = () => {
    const scr = ensurePlayerUi().screens[uiSt.screen];
    mut('Ekran temasını sıfırla', () => { scr.useCustom = false; scr.theme = {}; });
    toast('Proje temasına dönüldü');
  };
  A.p3UiFrameFile = () => $('#p3-uiframe-in')?.click();
  A.p3UiSliceMode = el => {
    mut('9-dilim biçimi', () => { uiThemeTarget().sliceMode = el.dataset.v; });
  };
  A.p3UiAlign = el => {
    mut('Ekran hizalaması', () => { ensurePlayerUi().screens[uiSt.screen].layout.align = el.dataset.v; });
  };
  A.p3UiAddEl = el => {
    const scr = ensurePlayerUi().screens[uiSt.screen];
    const kind = el.dataset.k === 'label' ? 'label' : 'btn';
    const item = { id: nid('ue'), kind, label: kind === 'btn' ? 'Özel düğme' : 'Özel etiket', act: 'sahne' };
    mut('Arayüz öğesi ekle', () => { scr.customEls.push(item); });
    uiSt.sel = 'custom:' + item.id;
    render();
  };
  A.p3UiDelEl = el => {
    const scr = ensurePlayerUi().screens[uiSt.screen];
    mut('Arayüz öğesi sil', () => { scr.customEls = scr.customEls.filter(x => x.id !== el.dataset.id); });
    uiSt.sel = 'panel';
    render();
  };

  /* ========================================================================
     3) EDİTÖR AYARLARI DİYALOĞU (6 SEKME + CTRL+,)
     ======================================================================== */
  function qrPlaceholderSvg() {
    const pat = [
      '111111101010101111111',
      '100000100110001000001',
      '101110101001001011101',
      '101110100101101011101',
      '101110101110001011101',
      '100000100010101000001',
      '111111101010101111111',
      '000000001101000000000',
      '101101110010110101101',
      '010010001101001010010',
      '110110110110110110101',
      '001001001001001001010',
      '101110110101101101101',
      '000000001011010010100',
      '111111101100101011011',
      '100000100110010100100',
      '101110101011101110111',
      '101110100100100010010',
      '101110101101011011101',
      '100000100010100100001',
      '111111101011011010110',
    ];
    let rects = '';
    pat.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '1') rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    });
    return `<svg viewBox="0 0 21 21" width="108" height="108" fill="#111214" aria-hidden="true">${rects}</svg>`;
  }

  function applyDockPrefChange(k, v) {
    if (!window.DOCK) return;
    const prefs = DOCK.prefs;
    if (k === 'playView') {
      prefs.playView = v === 'panel' ? 'panel' : 'inline';
      if (prefs.playView === 'panel' && U.stagePlay) {
        U.stagePlay = false;
        if (window.OY) { OY.inline = false; OY.stop(); OY.st = null; }
      }
    } else {
      prefs[k] = !!v;
    }
    const r = document.documentElement;
    if (prefs.paper) r.dataset.paper = '1'; else delete r.dataset.paper;
    if (prefs.modeHint) r.dataset.modeHint = '1'; else delete r.dataset.modeHint;
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { }
    DOCK.syncPopoutsTheme();
    if (k === 'playView' && prefs.playView === 'panel' && panelGorunur('sahne')) DOCK.openPanel('onizleme');
    if (k === 'sameLayout' || k === 'playView') render();
  }

  function openSettingsDlg(initialTab = 'genel') {
    if ($('.scrim')) return;
    closeMenu();
    const tabs = [
      ['genel', 'Genel', 'settings'],
      ['gorunum', 'Görünüm', 'eye'],
      ['kisayollar', 'Kısayollar', 'grid'],
      ['esleme', 'Canlı eşleme', 'phone'],
      ['veri', 'Veri', 'speed'],
      ['eklentiler', 'Eklentiler', 'store'],
    ];
    const extTabs = window.ROWL ? ROWL.cagir('editorAyar').flatMap(x => Array.isArray(x) ? x : []).filter(t => t && t.id && t.ad) : [];
    extTabs.forEach(t => { if (!tabs.some(x => x[0] === t.id)) tabs.push([t.id, t.ad, t.ikon || 'sliders']); });
    let curTab = tabs.some(t => t[0] === initialTab) ? initialTab : 'genel';
    let keyQ = '';
    let recordingId = null;

    const w = document.createElement('div');
    w.className = 'scrim';

    const renderPane = () => {
      const extTab = extTabs.find(t => t.id === curTab);
      if (extTab) {
        try { const h = typeof extTab.html === 'function' ? extTab.html() : extTab.html; return typeof h === 'string' ? h : ''; }
        catch (e) { console.warn('Ayar sekmesi hatası (' + extTab.id + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Ayar sekmesi hatası (' + extTab.id + ')', 'warn'); return '<p class="cap">Bu ayar bölümü açılamadı.</p>'; }
      }
      if (curTab === 'genel') {
        return `<div style="font-weight:600;font-size:14px;margin-bottom:6px">Genel</div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Arayüz dili</span>
              <div class="seg"><button class="${edPrefs.lang === 'tr' ? 'on' : ''}" data-es="lang" data-v="tr">Türkçe</button><button class="${edPrefs.lang === 'en' ? 'on' : ''}" data-es="lang" data-v="en">English</button></div>
            </div>
            <div class="cap">${edPrefs.lang === 'en' ? 'Editor menus and panels are shown in English. Lesson balloons stay in Turkish.' : 'Editör menüleri ve panellerin dili.'}</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Otomatik kayıt süresi</span>
              <select class="field" style="width:160px" data-es-sel="autoSave">
                <option value="30s" ${edPrefs.autoSave === '30s' ? 'selected' : ''}>30 saniye</option>
                <option value="1m" ${edPrefs.autoSave === '1m' ? 'selected' : ''}>1 dakika</option>
                <option value="3m" ${edPrefs.autoSave === '3m' ? 'selected' : ''}>3 dakika</option>
                <option value="5m" ${edPrefs.autoSave === '5m' ? 'selected' : ''}>5 dakika</option>
                <option value="off" ${edPrefs.autoSave === 'off' ? 'selected' : ''}>Kapalı</option>
              </select>
            </div>
            <div class="cap">Beklenmedik kapanmalara karşı geçici kurtarma kopyasının yenilenme aralığı.</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Açılışta son projeyi aç</span>
              <button class="sw ${edPrefs.openLast ? 'on' : ''}" role="switch" aria-checked="${edPrefs.openLast}" data-es-sw="openLast" aria-label="Açılışta son proje"></button>
            </div>
            <div class="cap">Kapalıysa editör her zaman Projeler ekranıyla başlar.</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Otomatik sürüm anlık görüntüsü</span>
              <select class="field" style="width:160px" data-es-sel="snapFreq">
                <option value="15m" ${edPrefs.snapFreq === '15m' ? 'selected' : ''}>15 dakikada bir</option>
                <option value="30m" ${edPrefs.snapFreq === '30m' ? 'selected' : ''}>30 dakikada bir</option>
                <option value="save" ${edPrefs.snapFreq === 'save' ? 'selected' : ''}>Her kayıtta</option>
              </select>
            </div>
            <div class="cap">Sürümler panelinde listelenen otomatik yedeklerin sıklığı.</div>
          </div>`;
      }
      if (curTab === 'gorunum') {
        const isLight = document.documentElement.dataset.theme === 'light';
        const dp = window.DOCK?.prefs || { paper: false, modeHint: false, sameLayout: false, playView: 'inline' };
        return `<div style="font-weight:600;font-size:14px;margin-bottom:6px">Görünüm</div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Tema</span>
              <div class="seg"><button class="${!isLight ? 'on' : ''}" data-es="theme" data-v="dark">Koyu</button><button class="${isLight ? 'on' : ''}" data-es="theme" data-v="light">Açık</button></div>
            </div>
            <div class="cap">Editör arayüz rengi. Hikâye önizlemesi her zaman oyunun kendi renginde kalır.</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Yazı boyutu</span>
              <div class="seg"><button class="${edPrefs.fontSize === 12 ? 'on' : ''}" data-es="fontSize" data-v="12">Küçük</button><button class="${edPrefs.fontSize === 13 ? 'on' : ''}" data-es="fontSize" data-v="13">Normal</button><button class="${edPrefs.fontSize === 14 ? 'on' : ''}" data-es="fontSize" data-v="14">Büyük</button></div>
            </div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Okuma yüzeyi</span>
              <div class="seg"><button class="${!dp.paper ? 'on' : ''}" data-dp="paper" data-v="0">Koyu</button><button class="${dp.paper ? 'on' : ''}" data-dp="paper" data-v="1">Kâğıt</button></div>
            </div>
            <div class="cap">Yaz kipindeki hikâye metni alanı açık kâğıt tonunda ve Literata ile görünür.</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Kip renk ipucu</span>
              <div class="seg"><button class="${!dp.modeHint ? 'on' : ''}" data-dp="modeHint" data-v="0">Kapalı</button><button class="${dp.modeHint ? 'on' : ''}" data-dp="modeHint" data-v="1">Açık</button></div>
            </div>
            <div class="cap">Üst çubuğun altında etkin kipi belirten ince, soluk bir çizgi gösterir.</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Kipe göre yerleşim</span>
              <div class="seg"><button class="${!dp.sameLayout ? 'on' : ''}" data-dp="sameLayout" data-v="0">Otomatik</button><button class="${dp.sameLayout ? 'on' : ''}" data-dp="sameLayout" data-v="1">Hep aynı</button></div>
            </div>
            <div class="cap">Otomatik her kipin düzenini ayrı hatırlar; hep aynı tüm kiplerde tek düzen kullanır.</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Oyun görünümü</span>
              <div class="seg"><button class="${dp.playView !== 'panel' ? 'on' : ''}" data-dp="playView" data-v="inline">Tuvalde geçiş</button><button class="${dp.playView === 'panel' ? 'on' : ''}" data-dp="playView" data-v="panel">Ayrı panel</button></div>
            </div>
            <div class="cap">Tuvalde geçiş Sahne kipinde Düzenle | Oyna ile oynatır; Ayrı panel Önizleme panelini açar.</div>
          </div>`;
      }
      if (curTab === 'kisayollar') {
        const q = keyQ.trim().toLocaleLowerCase('tr');
        const rows = DEFAULT_SHORTCUTS.filter(s => !q || s.name.toLocaleLowerCase('tr').includes(q) || s.cat.toLocaleLowerCase('tr').includes(q) || (edPrefs.shortcuts[s.id] || s.key).toLocaleLowerCase('tr').includes(q));
        return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
            <div style="font-weight:600;font-size:14px">Kısayollar</div>
            <button class="b ghost" style="height:26px;padding:0 8px" data-es-resetkeys>Varsayılana dön</button>
          </div>
          <div class="search" style="margin:0">${ic('search', 13)}<input id="p3-key-q" placeholder="Kısayol ara" value="${esc(keyQ)}" aria-label="Kısayol ara"></div>
          <div class="cap" style="margin-top:6px">Düzenlemek için kısayol tuşuna tıkla.</div>
          <div class="p3-key-tbl">${rows.map(s => `<div class="p3-key-row">
            <span style="flex:1;min-width:0"><span style="display:block">${esc(s.name)}</span><span class="cap">${esc(s.cat)}</span></span>
            <button class="p3-key-btn ${recordingId === s.id ? 'rec' : ''}" data-es-rec="${s.id}">${recordingId === s.id ? 'Tuşa bas…' : esc(edPrefs.shortcuts[s.id] || s.key)}</button>
          </div>`).join('')}</div>`;
      }
      if (curTab === 'esleme') {
        return `<div style="font-weight:600;font-size:14px;margin-bottom:8px">Canlı eşleme (telefonda anında dene)</div>
          <div class="p3-qr-box">
            <div class="p3-qr-svg">${qrPlaceholderSvg()}</div>
            <div style="flex:1;min-width:190px;display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;gap:8px">
                <span class="p3-badge-warn">Aynı ağda cihaz yok</span>
              </div>
              <div style="font-size:12.5px;color:var(--t2);line-height:18px">Rowl Mobil uygulamasından bu kodu okuttuğunda yaptığın değişiklikler telefonda anında güncellenir.</div>
              <div class="cap num">Yerel adres: 192.168.1.24:4820 (yer tutucu)</div>
              <div style="display:flex;gap:8px">
                <button class="b sec" data-es-scan>${ic('rotate', 13)}Yeniden tara</button>
              </div>
            </div>
          </div>
          <div class="p3-bstatus" style="margin-top:10px">${ic('warn', 14, 'var(--t3)')}<span>Yerel ağ keşfi ve canlı eşleme prototipte çalışmaz; masaüstü sürümünde etkinleşir.</span></div>`;
      }
      if (curTab === 'veri') {
        return `<div style="font-weight:600;font-size:14px;margin-bottom:6px">Veri ve geliştirme telemetrisi</div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Geliştirme etkinlik verisi</span>
              <button class="sw ${edPrefs.telemetry ? 'on' : ''}" role="switch" aria-checked="${edPrefs.telemetry}" data-es-sw="telemetry" aria-label="Etkinlik verisi"></button>
            </div>
            <div class="cap">Rowl'u geliştirmek için anonim kullanım ölçümleri. İstediğin zaman kapatabilirsin.</div>
          </div>
          <div class="dk-aprow">
            <div style="font-weight:500;font-size:12.5px">Ne toplanır</div>
            <ul class="p3-list">
              <li>Açılan paneller ve kullanılan yerleşim şablonları</li>
              <li>Oturum süresi ve temel performans ölçümleri</li>
              <li>Beklenmedik çökme ve hata kodları</li>
            </ul>
          </div>
          <div class="dk-aprow">
            <div style="font-weight:500;font-size:12.5px">Asla toplanmaz</div>
            <ul class="p3-list">
              <li>Hikâye metinlerin, sahne adların, karakter ve varlık dosyaların</li>
              <li>Proje klasör yolların veya kişisel kimlik bilgilerin</li>
            </ul>
          </div>
          <div style="margin-top:8px"><button class="b sec" data-es-open-tel>${ic('speed', 13)}Etkinlik verisi panelini aç</button></div>`;
      }
      return `<div style="font-weight:600;font-size:14px;margin-bottom:6px">Eklentiler</div>
        ${emptyBox('store', 'Yüklü eklenti yok. Eklentiler yerel eklenti klasöründen yüklenir.', `<button class="b sec" data-es-plugdir>${ic('folder', 13)}Eklenti klasörünü aç</button>`)}
        <div class="cap" style="text-align:center">Eklenti yükleme prototipte çalışmaz.</div>`;
    };

    const draw = () => {
      w.innerHTML = `<div class="fl dlgw p3-set-dlg" role="dialog" aria-labelledby="p3-set-t">
        <div class="p3-set-hd">
          <div id="p3-set-t" style="font-size:15px;font-weight:600">Editör ayarları</div>
          <button class="ib" data-x="0" aria-label="Kapat">${ic('close', 14)}</button>
        </div>
        <div class="p3-set-body">
          <nav class="p3-set-nav" aria-label="Ayar kategorileri">
            ${tabs.map(([id, lab, icn]) => `<button class="nav ${curTab === id ? 'on' : ''}" data-es-tab="${id}">${ic(icn, 15)}${esc(lab)}</button>`).join('')}
          </nav>
          <div class="p3-set-pane">${renderPane()}</div>
        </div>
        <div class="p3-set-ft">
          <span class="cap">Kısayol: Ctrl ,</span>
          <button class="b pri" data-x="0">Tamam</button>
        </div>
      </div>`;

      const kq = $('#p3-key-q', w);
      if (kq) {
        kq.oninput = () => { keyQ = kq.value; draw(); const n = $('#p3-key-q', w); if (n) { n.focus(); n.setSelectionRange(keyQ.length, keyQ.length); } };
      }
      $$('[data-es-sel]', w).forEach(s => {
        s.onchange = () => { edPrefs[s.dataset.esSel] = s.value; saveEdPrefs(); toast('Ayar güncellendi'); };
      });
    };

    const close = () => { w.remove(); document.removeEventListener('keydown', onKey, true); };
    const onKey = e => {
      if (recordingId) {
        e.preventDefault();
        e.stopPropagation();
        if (e.key === 'Escape') { recordingId = null; draw(); return; }
        if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
        const parts = [];
        if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
        if (e.shiftKey) parts.push('Shift');
        if (e.altKey) parts.push('Alt');
        parts.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
        edPrefs.shortcuts[recordingId] = parts.join(' ');
        recordingId = null;
        saveEdPrefs();
        draw();
        toast('Kısayol güncellendi');
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    };

    w.onclick = e => {
      if (e.target === w || e.target.closest('[data-x]')) { close(); return; }
      const tb = e.target.closest('[data-es-tab]');
      if (tb) { curTab = tb.dataset.esTab; recordingId = null; draw(); return; }
      const es = e.target.closest('[data-es]');
      if (es) {
        const k = es.dataset.es, v = es.dataset.v;
        if (k === 'theme') {
          document.documentElement.dataset.theme = v;
          try { localStorage.setItem('rowl-theme', v); } catch (er) { }
          window.DOCK?.syncPopoutsTheme?.();
        } else if (k === 'fontSize') {
          edPrefs.fontSize = Number(v);
          saveEdPrefs();
        } else {
          edPrefs[k] = v;
          saveEdPrefs();
        }
        draw();
        return;
      }
      const sw = e.target.closest('[data-es-sw]');
      if (sw) {
        const k = sw.dataset.esSw;
        edPrefs[k] = !edPrefs[k];
        saveEdPrefs();
        draw();
        if (k === 'telemetry' && window.DOCK && $('[data-dk-panel="etkinlik"]')) DOCK.refresh(['etkinlik']);
        return;
      }
      const dp = e.target.closest('[data-dp]');
      if (dp) {
        const k = dp.dataset.dp;
        const v = k === 'playView' ? dp.dataset.v : dp.dataset.v === '1';
        applyDockPrefChange(k, v);
        draw();
        return;
      }
      const rec = e.target.closest('[data-es-rec]');
      if (rec) { recordingId = recordingId === rec.dataset.esRec ? null : rec.dataset.esRec; draw(); return; }
      if (e.target.closest('[data-es-resetkeys]')) {
        edPrefs.shortcuts = Object.fromEntries(DEFAULT_SHORTCUTS.map(s => [s.id, s.key]));
        recordingId = null;
        saveEdPrefs();
        draw();
        toast('Kısayollar varsayılana döndü');
        return;
      }
      if (e.target.closest('[data-es-scan]')) { toast('Aynı ağda cihaz bulunamadı (canlı eşleme prototipte çalışmaz)'); return; }
      if (e.target.closest('[data-es-plugdir]')) { toast('Prototipte eklenti klasörü açılmaz'); return; }
      if (e.target.closest('[data-es-open-tel]')) {
        close();
        if (!calismaAlaninda(U.view)) go('yaz');
        DOCK?.openPanel?.('etkinlik');
      }
    };

    draw();
    document.addEventListener('keydown', onKey, true);
    document.body.append(w);
  }

  /* ========================================================================
     4) GÜVENLİK: KURTARMA, KAYDEDİLMEMİŞ DEĞİŞİKLİK, GERİ ALMA, SÜRÜMLER
     ======================================================================== */
  A.p3RecOpen = () => {
    const recZaman = window._rowlKurtarma?.()?.time;
    const recYas = window._rowlGoreliZaman ? window._rowlGoreliZaman(recZaman) : 'az önce';
    const recAlinan = /\d{2}\.\d{2}\.\d{4}/.test(recYas) ? recYas + ' tarihinde alınan' : recYas + ' alınan';
    window._rowlKurtarmaTemizle?.();
    U.recoveryDismissed = true;
    log('Kurtarma kopyası açıldı: ' + S.project.name, 'info');
    go('yaz');
    toast('Kurtarma kopyası açıldı (' + recAlinan + ', prototip örneği)');
  };
  A.p3RecIgnore = () => {
    window._rowlKurtarmaKapat?.();
    U.recoveryDismissed = true;
    render();
    toast('Kurtarma kopyası yok sayıldı', () => { window._rowlKurtarmaGeriAl?.(); U.recoveryDismissed = false; render(); });
  };

  function leaveProject(onProceed) {
    if (!U.unsaved && !U.dirty) { onProceed(); return; }
    if ($('.scrim')) return;
    const w = document.createElement('div');
    w.className = 'scrim';
    w.innerHTML = `<div class="fl dlgw" role="alertdialog" aria-labelledby="p3-lv-t">
      <div id="p3-lv-t" style="font-size:15px;line-height:22px;font-weight:600">Kaydedilmemiş değişiklikler var</div>
      <p style="margin:6px 0 0;color:var(--t2);line-height:20px">${esc(S.project.name)} projesinde son kayıttan bu yana ${U.unsavedCount || 1} değişiklik yapıldı. Çıkmadan önce kaydetmek ister misin?</p>
      <div style="margin-top:20px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap">
        <button class="b ghost" data-lv="cancel">Vazgeç</button>
        <button class="b sec" data-lv="discard" style="color:var(--err)">Kaydetme</button>
        <button class="b pri" data-lv="save">Kaydet</button>
      </div>
    </div>`;
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    w.onclick = e => {
      if (e.target === w) { close(); return; }
      const b = e.target.closest('[data-lv]');
      if (!b) return;
      const act = b.dataset.lv;
      close();
      if (act === 'cancel') return;
      if (act === 'save') {
        U.unsaved = false; U.dirty = false; U.unsavedCount = 0;
        window.ROWL_PROJE_KAYDET?.();
        log('Çıkış öncesi proje kaydedildi', 'info');
        toast('Değişiklikler kaydedildi');
        onProceed();
      } else if (act === 'discard') {
        U.unsaved = false; U.dirty = false; U.unsavedCount = 0;
        if (window._rowlProjeler && S.project?.name) delete window._rowlProjeler[S.project.name];
        window._rowlAtlaKaydet = 2;
        onProceed();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.append(w);
  }

  DOCK.registerPanel({
    id: 'geri-alma',
    ad: 'Geri alma geçmişi',
    ikon: 'history',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      H.syncMeta?.();
      const curIdx = H.past.length;
      const futList = [...H.futMeta].reverse();
      const total = H.past.length + H.fut.length;
      const rows = [];
      rows.push({ idx: 0, label: 'Proje açıldı (başlangıç)', time: '', kind: curIdx === 0 ? 'cur' : 'past' });
      for (let i = 0; i < H.past.length; i++) {
        const m = H.meta[i] || { label: 'Düzenleme', time: '' };
        rows.push({ idx: i + 1, label: m.label, time: m.time, kind: i + 1 === curIdx ? 'cur' : 'past' });
      }
      for (let j = 0; j < futList.length; j++) {
        const m = futList[j] || { label: 'Düzenleme', time: '' };
        rows.push({ idx: curIdx + j + 1, label: m.label, time: m.time, kind: 'fut' });
      }
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <button class="b sec" style="height:26px;padding:0 8px" data-a="undo" ${H.past.length ? '' : 'disabled'}>${ic('undo', 12)}Geri al</button>
          <button class="b sec" style="height:26px;padding:0 8px" data-a="redo" ${H.fut.length ? '' : 'disabled'}><span style="display:inline-flex;transform:scaleX(-1)">${ic('undo', 12)}</span>Yinele</button>
          <span class="cap num" style="margin-left:auto">${total} adım</span>
        </div>
        <div class="p2-scroll">
          ${rows.slice().reverse().map(r => `<button class="p3-hist-item ${r.kind === 'cur' ? 'cur' : r.kind === 'fut' ? 'fut' : ''}" data-a="p3HistJump" data-i="${r.idx}">
            <span class="p3-dot"></span>
            <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.label)}</span>
            ${r.kind === 'cur' ? '<span class="p3-badge-sm">Şu an</span>' : r.time ? `<span class="cap num">${esc(r.time)}</span>` : ''}
          </button>`).join('')}
          ${!total ? '<div class="cap" style="padding:12px 8px;line-height:17px">Henüz geri alınacak değişiklik yok. Yaptığın her düzenleme buraya eklenir; satıra tıklayıp o noktaya dönebilirsin.</div>' : ''}
        </div>
        <div class="p2-foot"><span class="cap">Tıklayınca o noktaya döner</span></div>
      </div>`;
    },
  });
  A.p3HistJump = el => H.jumpTo(+el.dataset.i);

  DOCK.registerPanel({
    id: 'surumler',
    ad: 'Sürümler',
    ikon: 'save',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const vers = Array.isArray(S.versions) ? S.versions : [];
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <span class="cap" style="flex:1">Otomatik yedek anlık görüntüleri</span>
          <button class="b sec" style="height:26px;padding:0 9px" data-a="p3VerSnap">${ic('plus', 12)}Anlık görüntü al</button>
        </div>
        <div class="p2-scroll">
          ${vers.length ? vers.map(v => `<div class="p2-row" style="align-items:flex-start;padding:7px 8px">
            ${ic('save', 14, 'var(--t3)')}
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <span style="font-weight:500">${esc(v.label)}</span>
                <span class="${v.auto ? 'p3-badge-mut' : 'p3-badge-sm'}">${v.auto ? 'Otomatik' : 'Elle'}</span>
              </div>
              <div class="cap num" style="margin-top:2px">${esc(v.date)} · ${v.scenes} sahne · ${esc(v.size)}</div>
            </div>
            <button class="b sec" style="height:26px;padding:0 8px;font-size:12px" data-a="p3VerOpen" data-id="${v.id}">Bu sürümü aç</button>
          </div>`).join('') : emptyBox('save', 'Henüz anlık görüntü yok.')}
        </div>
        <div class="p2-foot"><span class="cap">Sürümü aç ile farkı görüp geri yükleyebilirsin</span></div>
      </div>`;
    },
  });
  A.p3VerSnap = () => {
    if (!Array.isArray(S.versions)) S.versions = [];
    S.versions.unshift({
      id: nid('ver'),
      date: nowStamp(),
      label: 'Elle anlık görüntü',
      scenes: Object.keys(S.scenes).length,
      size: '4,8 MB',
      auto: false,
    });
    log('Anlık görüntü alındı (oturum içi)', 'info');
    DOCK.refresh(['surumler']);
    toast('Anlık görüntü eklendi');
  };
  A.p3VerOpen = () => toast('Sürümü listeden aç');

  /* ========================================================================
     5) PROJE MERKEZİ: YENİ PROJE DİYALOĞU + KART ⋯ MENÜSÜ
     ======================================================================== */
  const PROJ_TPLS = [
    { id: 'bos', name: 'Boş', desc: 'Yalnız bir başlangıç sahnesi.', icon: 'plus', art: 'hills' },
    { id: 'gorsel', name: 'Görsel roman', desc: 'Arka plan, karakter ve konuşma kutusu hazır.', icon: 'image', art: 'cliff' },
    { id: 'sesli', name: 'Sesli kitap', desc: 'Anlatım, seslendirme ve bölüm akışı odaklı.', icon: 'sound', art: 'town' },
    { id: 'secimli', name: 'Seçimli hikâye', desc: 'Dallanan seçimler ve değişken akışı hazır.', icon: 'choice', art: 'town' },
  ];

  function slugify(s) {
    return (s || 'yeni-proje')
      .replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ı]/g, 'i').replace(/İ/g, 'i')
      .replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u')
      .replace(/[âÂ]/g, 'a').replace(/[îÎ]/g, 'i').replace(/[ûÛ]/g, 'u')
      .toLocaleLowerCase('tr')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'yeni-proje';
  }

  function openNewProjectDlg(initialTpl = 'gorsel') {
    if ($('.scrim')) return;
    closeMenu();
    let name = 'Yeni hikâye';
    let tpl = PROJ_TPLS.some(t => t.id === initialTpl) ? initialTpl : 'gorsel';
    let orient = 'yatay';
    let folder = '~/Rowl/' + slugify(name);
    let folderEdited = false;

    const w = document.createElement('div');
    w.className = 'scrim';

    const draw = () => {
      w.innerHTML = `<div class="fl dlgw p3-np-dlg" role="dialog" aria-labelledby="p3-np-t">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
          <div>
            <div id="p3-np-t" style="font-size:15px;line-height:22px;font-weight:600">Yeni proje</div>
            <div class="cap">Şablon, ekran yönü ve klasör seç.</div>
          </div>
          <button class="ib" data-x="0" aria-label="Kapat">${ic('close', 14)}</button>
        </div>

        <label><span class="lab">Proje adı</span><input class="field" id="p3-np-name" value="${esc(name)}" placeholder="Örneğin: Kıyıdaki Ev"></label>

        <div>
          <span class="lab">Şablon</span>
          <div class="p3-tpl-grid">
            ${PROJ_TPLS.map(t => `<button class="p3-tpl-card ${t.id === tpl ? 'on' : ''}" data-np-tpl="${t.id}" aria-pressed="${t.id === tpl}">
              <span class="p3-tpl-ic">${ic(t.icon, 16)}</span>
              <span><span style="display:block;font-weight:600;font-size:13px">${esc(t.name)}</span><span class="cap" style="display:block;margin-top:2px">${esc(t.desc)}</span></span>
            </button>`).join('')}
          </div>
        </div>

        <div class="dk-aphead">
          <span>Ekran yönü</span>
          <div class="seg" role="radiogroup" aria-label="Ekran yönü">
            <button class="${orient === 'yatay' ? 'on' : ''}" data-np-ori="yatay">${ic('desktop', 13)}Yatay (16:9)</button>
            <button class="${orient === 'dikey' ? 'on' : ''}" data-np-ori="dikey">${ic('phone', 13)}Dikey (9:16)</button>
          </div>
        </div>

        <div>
          <span class="lab">Klasör</span>
          <div style="display:flex;gap:6px">
            <input class="field" id="p3-np-dir" value="${esc(folder)}" style="flex:1">
            <button class="b sec" style="height:32px" data-np-browse>Seç…</button>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px">
          <button class="b sec" data-x="0">Vazgeç</button>
          <button class="b pri" data-np-create>${ic('plus', 13)}Proje oluştur</button>
        </div>
      </div>`;

      const ni = $('#p3-np-name', w);
      const di = $('#p3-np-dir', w);
      if (ni) ni.oninput = () => {
        name = ni.value;
        if (!folderEdited && di) { folder = '~/Rowl/' + slugify(name); di.value = folder; }
      };
      if (di) di.oninput = () => { folder = di.value; folderEdited = true; };
    };

    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    w.onclick = e => {
      if (e.target === w || e.target.closest('[data-x]')) { close(); return; }
      const tb = e.target.closest('[data-np-tpl]');
      if (tb) { tpl = tb.dataset.npTpl; draw(); return; }
      const ob = e.target.closest('[data-np-ori]');
      if (ob) { orient = ob.dataset.npOri; draw(); return; }
      if (e.target.closest('[data-np-browse]')) { toast('Prototipte klasör seçici açılmaz'); return; }
      if (e.target.closest('[data-np-create]')) {
        const clean = name.trim() || 'Yeni hikâye';
        const tObj = PROJ_TPLS.find(x => x.id === tpl) || PROJ_TPLS[0];
        if (!Array.isArray(S.projects)) S.projects = [];
        S.projects.unshift({
          id: nid('pr'),
          name: clean,
          meta: `1 sahne, ${tObj.name.toLocaleLowerCase('tr')} (${orient})`,
          when: 'Az önce',
          art: tObj.art,
          folder: folder.trim() || '~/Rowl/' + slugify(clean),
          tpl,
          orient,
          playable: false,
        });
        close();
        if (window.ROWL_BOS_PROJE) window.ROWL_BOS_PROJE(clean, tpl);
        if (window._rowlProjeler) window._rowlProjeler[clean] = JSON.parse(JSON.stringify(S));
        toast(`"${clean}" oluşturuldu`);
      }
    };
    draw();
    document.addEventListener('keydown', onKey);
    document.body.append(w);
    $('#p3-np-name', w)?.focus();
  }

  function openRenameProjDlg(p) {
    if ($('.scrim')) return;
    const w = document.createElement('div');
    w.className = 'scrim';
    const curName = p.name;
    w.innerHTML = `<div class="fl dlgw" role="dialog" aria-labelledby="p3-rn-t">
      <div id="p3-rn-t" style="font-size:15px;font-weight:600">Projeyi yeniden adlandır</div>
      <input class="field" id="p3-rn-in" value="${esc(curName)}" style="margin-top:12px" aria-label="Proje adı">
      <div style="margin-top:18px;display:flex;justify-content:flex-end;gap:8px">
        <button class="b sec" data-x="0">Vazgeç</button>
        <button class="b pri" data-x="1">Kaydet</button>
      </div>
    </div>`;
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
    const save = () => {
      const next = ($('#p3-rn-in', w)?.value || '').trim();
      if (!next) return;
      p.name = next;
      if (window._rowlProjeler && window._rowlProjeler[curName] && curName !== next) {
        window._rowlProjeler[next] = window._rowlProjeler[curName];
        delete window._rowlProjeler[curName];
        if (window._rowlProjeler[next]?.project) window._rowlProjeler[next].project.name = next;
      }
      if (S.project?.name === curName) { S.project.name = next; try { window.B4?.otoKayitYaz?.(true); } catch (e) { } }
      close();
      render();
      toast(`Proje adı "${next}" olarak güncellendi`);
    };
    const onKey = e => { if (e.key === 'Escape') close(); else if (e.key === 'Enter') { e.preventDefault(); save(); } };
    w.onclick = e => {
      if (e.target === w) { close(); return; }
      const x = e.target.closest('[data-x]');
      if (x) x.dataset.x === '1' ? save() : close();
    };
    document.addEventListener('keydown', onKey);
    document.body.append(w);
    const inp = $('#p3-rn-in', w);
    inp?.focus(); inp?.select();
  }

  A.projCardMenu = (el, e) => {
    e?.stopPropagation();
    const pid = el.dataset.p;
    const p = (S.projects || []).find(x => x.id === pid);
    if (!p) return;
    const displayName = p.name;
    menu(el, [
      { label: 'Yeniden adlandır', icon: 'edit', run: () => openRenameProjDlg(p) },
      {
        label: 'Kopyala',
        icon: 'plus',
        run: () => {
          const copy = { ...p, id: nid('pr'), name: displayName + ' (kopya)', when: 'Az önce', playable: false };
          const idx = S.projects.indexOf(p);
          S.projects.splice(idx + 1, 0, copy);
          if (window._rowlProjeler && window._rowlProjeler[displayName]) {
            window._rowlProjeler[copy.name] = JSON.parse(JSON.stringify(window._rowlProjeler[displayName]));
            if (window._rowlProjeler[copy.name]?.project) window._rowlProjeler[copy.name].project.name = copy.name;
          }
          render();
          toast(`"${displayName}" kopyalandı`);
        },
      },
      { label: 'Klasörde göster', icon: 'folder', run: () => toast(`Prototipte dosya yöneticisi açılmaz (${p.folder || '~/Rowl'})`) },
      '-',
      {
        label: 'Sil',
        icon: 'trash',
        danger: true,
        run: async () => {
          const ok = await confirmDlg({
            title: `"${displayName}" silinsin mi?`,
            body: p.playable
              ? 'Bu örnek proje prototip listesinden kaldırılır. Sayfayı yenileyince geri gelir.'
              : 'Proje kartı listeden kaldırılır.',
            ok: 'Sil',
            danger: true,
          });
          if (!ok) return;
          const prev = [...S.projects];
          if (window._rowlProjeler) delete window._rowlProjeler[p.name];
          S.projects = S.projects.filter(x => x.id !== p.id);
          render();
          toast(`"${displayName}" silindi`, () => { S.projects = prev; render(); });
        },
      },
    ]);
  };

  /* ========================================================================
     6) EK PANELLER: GALERİ & BAŞARIMLAR, SES MİKSERİ, SESLENDİRME,
        ETKİNLİK VERİSİ, YARDIM (+ İLK AÇILIŞ TURU)
     ======================================================================== */
  const p3St = { galTab: 'cg', voiceScope: 'scene', voiceChar: 'all' };

  /* 6a) Galeri ve başarımlar */
  DOCK.registerPanel({
    id: 'galeri',
    ad: 'Galeri ve başarımlar',
    ikon: 'flag',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const vars = S.vars || [];
      const varOpts = cur => vars.map(v => `<option value="${v.id}" ${v.id === cur ? 'selected' : ''}>${esc(v.name)}</option>`).join('');
      const cgs = S.gallery || [];
      const achs = S.achievements || [];
      const body = p3St.galTab === 'cg'
        ? (cgs.length ? `<div class="p2-agrid">${cgs.map(g => `<div class="p2-atile" style="cursor:default">
            <div class="p2-ath">${g.unlocked ? ART.scene(g.art || 'cliff') : `<span style="display:inline-flex;align-items:center;gap:4px;color:var(--t3);font-size:11.5px">${ic('lock', 13)}Kilitli</span>`}</div>
            <div class="p2-aname">${esc(g.name)}</div>
            <select class="field" style="height:24px;font-size:11.5px;padding:0 22px 0 6px" onchange="P3.setGalVar('${g.id}',this.value)" aria-label="CG kilit değişkeni">${varOpts(g.varId)}</select>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px">
              <span class="cap num">Koşul: ${esc(g.cond)}</span>
              <button class="b ghost" style="height:22px;padding:0 5px;font-size:11px" data-a="p3CgToggle" data-id="${g.id}">${g.unlocked ? 'Kilitle' : 'Aç'}</button>
            </div>
          </div>`).join('')}</div>` : emptyBox('image', 'Henüz galeri görseli yok.'))
        : (achs.length ? achs.map(a => `<div class="p2-row" style="align-items:flex-start;padding:7px 8px">
            ${ic('flag', 14, 'var(--acc)')}
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px">
                <span style="font-weight:500">${esc(a.name)}</span>
                ${a.hidden ? '<span class="p3-badge-mut">Gizli</span>' : ''}
              </div>
              <div class="cap" style="margin-top:2px">${esc(a.desc)}</div>
              <div style="display:flex;align-items:center;gap:6px;margin-top:6px">
                <span class="cap">Koşul:</span>
                <select class="field" style="height:24px;width:130px;font-size:11.5px;padding:0 22px 0 6px" onchange="P3.setAchVar('${a.id}',this.value)" aria-label="Başarım değişkeni">${varOpts(a.varId)}</select>
                <span class="cap num">${esc(a.cond)}</span>
              </div>
            </div>
          </div>`).join('') : emptyBox('flag', 'Henüz başarım yok.'));
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <div class="seg">
            <button class="${p3St.galTab === 'cg' ? 'on' : ''}" data-a="p3GalTab" data-t="cg">CG kilidi (${cgs.length})</button>
            <button class="${p3St.galTab === 'ach' ? 'on' : ''}" data-a="p3GalTab" data-t="ach">Başarımlar (${achs.length})</button>
          </div>
          <button class="b sec" style="height:26px;padding:0 8px;margin-left:auto" data-a="p3GalAdd">${ic('plus', 12)}Ekle</button>
        </div>
        <div class="p2-scroll">${body}</div>
        <div class="p2-foot"><span class="cap">Koşul = proje değişkeni</span><span class="cap">Önizleme</span></div>
      </div>`;
    },
  });
  A.p3GalTab = el => { p3St.galTab = el.dataset.t; DOCK.refresh(['galeri']); };
  A.p3CgToggle = el => {
    const g = (S.gallery || []).find(x => x.id === el.dataset.id);
    if (!g) return;
    mut('CG kilit önizleme', () => { g.unlocked = !g.unlocked; });
  };
  A.p3GalAdd = () => {
    const firstVar = S.vars[0]?.id || '';
    if (p3St.galTab === 'cg') {
      mut('CG ekle', () => {
        if (!Array.isArray(S.gallery)) S.gallery = [];
        S.gallery.push({ id: nid('cg'), name: 'Yeni CG ' + (S.gallery.length + 1), art: 'cliff', varId: firstVar, cond: '= Evet', unlocked: false });
      });
    } else {
      mut('Başarım ekle', () => {
        if (!Array.isArray(S.achievements)) S.achievements = [];
        S.achievements.push({ id: nid('ac'), name: 'Yeni başarım', desc: 'Koşul sağlandığında açılır.', varId: firstVar, cond: '>= 1', hidden: false });
      });
    }
  };

  /* Z2/ED-44: ses çıkış cihazı gözlemcisi */
  let mixCihazDinleniyor = false;
  function mixCihazMetni(liste) {
    const outs = (liste || []).filter(d => d && d.kind === 'audiooutput');
    if (!outs.length) return 'Varsayılan çıkış';
    const etiketli = outs.find(d => d.label && String(d.label).trim());
    if (etiketli) return String(etiketli.label).trim().slice(0, 60) + (outs.length > 1 ? ' (+' + (outs.length - 1) + ' cihaz)' : '');
    return 'Varsayılan çıkış';
  }
  function mixCihazlariGuncelle() {
    const uygulaAd = ad => {
      document.querySelectorAll('[data-mikser-cihaz-adi]').forEach(el => { el.textContent = ad; });
      document.querySelectorAll('[data-tur="mikser-cihaz"]').forEach(el => { el.textContent = 'Ses cihazı: ' + ad; });
    };
    const md = navigator.mediaDevices;
    if (!md || typeof md.enumerateDevices !== 'function') { uygulaAd('Varsayılan çıkış'); return Promise.resolve('Varsayılan çıkış'); }
    return md.enumerateDevices().then(liste => { const ad = mixCihazMetni(liste); uygulaAd(ad); return ad; }).catch(() => { uygulaAd('Varsayılan çıkış'); return 'Varsayılan çıkış'; });
  }
  function mixCihazDinle() {
    if (mixCihazDinleniyor || !navigator.mediaDevices || typeof navigator.mediaDevices.addEventListener !== 'function') return;
    mixCihazDinleniyor = true;
    navigator.mediaDevices.addEventListener('devicechange', () => {
      toast('Ses çıkışı değişti');
      try { log('Ses çıkışı değişti (cihaz değişimi algılandı)', 'warn', 'ses'); } catch (e) { }
      mixCihazlariGuncelle();
    });
  }
  mixCihazDinle();

  /* 6b) Ses mikseri */
  DOCK.registerPanel({
    id: 'mikser',
    ad: 'Ses mikseri',
    ikon: 'sound',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      setTimeout(() => mixCihazlariGuncelle(), 0);
      if (!S.mixer) S.mixer = JSON.parse(JSON.stringify(SEED.mixer));
      const anySolo = S.mixer.channels.some(c => c.solo);
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <span style="font-weight:500;font-size:12px">Ana çıkış</span>
          <input type="range" min="0" max="100" value="${S.mixer.master}" style="max-width:160px" oninput="P3.setMixMaster(+this.value)" aria-label="Ana çıkış seviyesi">
          <span class="cap num" id="p3-mix-m">${S.mixer.master}%</span>
          <button class="b ghost" style="height:24px;padding:0 7px;margin-left:auto" data-a="p3MixReset">Sıfırla</button>
        </div>
        <div class="p2-scroll">
          <div class="p3-ch-grid">
            ${S.mixer.channels.map(ch => {
              const fil = ch.filtre || 'yok';
              const egr = ch.egri || 'dogrusal';
              const sesApi = 'window.ROWL&&ROWL.ses';
              return `<div class="p3-ch-card ${ch.mute ? 'muted' : ''}">
                <div style="display:flex;align-items:center;gap:6px">
                  ${ic(ch.icon, 14, 'var(--t3)')}
                  <span style="font-weight:500;font-size:12.5px;flex:1">${esc(ch.name)}</span>
                  <span class="cap num">${ch.mute ? 'Sessiz' : ch.vol + '%'}</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px">
                  <div class="p3-meter ses-vu" style="flex:1" data-ses-vu="${ch.id}"><i style="width:0%"></i></div>
                  <span class="cap num ses-tepe" data-ses-tepe="${ch.id}"></span>
                </div>
                <input type="range" min="0" max="100" value="${ch.vol}" oninput="P3.setMixVol('${ch.id}',+this.value)" aria-label="${esc(ch.name)} seviyesi">
                <div class="ses-mix-ek">
                  <select class="field" data-tur="mikser-filtre" data-kanal="${ch.id}" aria-label="${esc(ch.name)} filtresi" onchange="${sesApi}&&ROWL.ses.filtreAyarla('${ch.id}',this.value)">
                    ${[['yok', 'Filtre yok'], ['telefon', 'Telefon'], ['radyo', 'Radyo'], ['magara', 'Mağara yankısı'], ['sualti', 'Su altı']].map(o => `<option value="${o[0]}"${fil === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}
                  </select>
                  <select class="field" data-tur="mikser-egri" data-kanal="${ch.id}" aria-label="${esc(ch.name)} eğrisi" onchange="${sesApi}&&ROWL.ses.egriAyarla('${ch.id}',this.value)">
                    ${[['dogrusal', 'Doğrusal'], ['esit', 'Eşit güç']].map(o => `<option value="${o[0]}"${egr === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}
                  </select>
                </div>
                <div style="display:flex;gap:5px">
                  <button class="b ${ch.mute ? 'pri' : 'sec'}" style="height:24px;flex:1;font-size:11.5px;padding:0 6px" data-a="p3MixMute" data-id="${ch.id}">Sessiz</button>
                  <button class="b ${ch.solo ? 'pri' : 'sec'}" style="height:24px;flex:1;font-size:11.5px;padding:0 6px" data-a="p3MixSolo" data-id="${ch.id}">Tek</button>
                  <button class="b sec" style="height:24px;flex:1;font-size:11.5px;padding:0 6px" data-a="sesOnizle" data-id="${ch.id}" data-tur="mikser-onizle">${window.ROWL && ROWL.ses && ROWL.ses.onizlemeCaliyor && ROWL.ses.onizlemeCaliyor(ch.id) ? 'Durdur' : 'Önizle'}</button>
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>
        <div class="p2-foot" style="border-top:0;padding-bottom:2px;gap:8px" data-tur="mikser-cikis">
          <span class="cap">Çıkış cihazı</span>
          <span class="cap" data-mikser-cihaz-adi data-tur="mikser-cikis-cihazi">Varsayılan çıkış</span>
        </div>
        <div class="p2-foot" style="flex-wrap:wrap;gap:8px">
          <span class="cap" data-tur="mikser-cihaz">Ses cihazı: Varsayılan çıkış</span>
          <label class="cap ses-bastirma"><input type="checkbox" data-tur="mikser-bastirma" ${S.sesAyar?.bastirma === false ? '' : 'checked'} onchange="window.ROWL&&ROWL.ses&&ROWL.ses.bastirmaAyarla(this.checked)"> Bastırma</label>
          <button class="b ghost" style="height:24px;padding:0 8px" data-a="sesDurdur">Sesi durdur</button>
          <span class="cap" style="flex-basis:100%">Prototipte benzetim: dosyası olmayan sesler üretilir.</span>
        </div>
      </div>`;
    },
  });
  A.p3MixMute = el => {
    const ch = S.mixer?.channels.find(x => x.id === el.dataset.id);
    if (ch) { ch.mute = !ch.mute; DOCK.refresh(['mikser']); }
  };
  A.p3MixSolo = el => {
    const ch = S.mixer?.channels.find(x => x.id === el.dataset.id);
    if (ch) { ch.solo = !ch.solo; DOCK.refresh(['mikser']); }
  };
  A.p3MixReset = () => {
    S.mixer = JSON.parse(JSON.stringify(SEED.mixer));
    DOCK.refresh(['mikser']);
    toast('Mikser seviyeleri sıfırlandı');
  };

  /* 6c) Seslendirme */
  DOCK.registerPanel({
    id: 'seslendirme',
    ad: 'Seslendirme',
    ikon: 'talk',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      if (!S.voices) S.voices = {};
      const targetScenes = p3St.voiceScope === 'all' ? Object.entries(S.scenes) : [[U.scene, scene()]];
      const rows = [];
      targetScenes.forEach(([sid, sc]) => {
        if (!sc) return;
        (sc.blocks || []).forEach(b => {
          if (b.t !== 'line') return;
          if (p3St.voiceChar !== 'all' && b.who !== p3St.voiceChar) return;
          const v = S.voices[b.id] || { status: 'yok', file: '', dur: '' };
          rows.push({ sid, sTitle: sc.title, b, v });
        });
      });
      const ready = rows.filter(r => r.v.status === 'hazir').length;
      const stBadge = s => s === 'hazir' ? '<span class="p3-badge-ok">Hazır</span>' : s === 'taslak' ? '<span class="p3-badge-warn">Taslak</span>' : '<span class="p3-badge-mut">Kayıt yok</span>';
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <div class="seg">
            <button class="${p3St.voiceScope === 'scene' ? 'on' : ''}" data-a="p3VScope" data-v="scene">Bu sahne</button>
            <button class="${p3St.voiceScope === 'all' ? 'on' : ''}" data-a="p3VScope" data-v="all">Tüm proje</button>
          </div>
          <select class="field" style="height:26px;width:124px;font-size:12px" onchange="P3.setVoiceChar(this.value)" aria-label="Karakter filtresi">
            <option value="all" ${p3St.voiceChar === 'all' ? 'selected' : ''}>Tüm karakterler</option>
            ${Object.entries(S.characters).map(([id, c]) => `<option value="${id}" ${p3St.voiceChar === id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="p2-scroll">
          ${rows.length ? rows.map(r => `<div class="p2-row" style="align-items:flex-start;padding:7px 8px">
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <span style="font-weight:600;font-size:12px;color:var(--acc-t)">${esc(S.characters[r.b.who]?.name || r.b.who)}</span>
                <span class="cap">${esc(r.sTitle)}</span>
                ${stBadge(r.v.status)}
                ${r.v.dur ? `<span class="cap num">${esc(r.v.dur)}</span>` : ''}
              </div>
              <div style="font-size:12.5px;color:var(--t2);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.b.text || 'Boş satır')}</div>
            </div>
            <div style="display:flex;gap:4px;flex:none">
              <button class="b sec" style="height:26px;padding:0 8px;font-size:12px" data-a="p3VRec" data-b="${r.b.id}">${ic('sound', 12)}Kaydet</button>
              <button class="ib" style="width:26px;height:26px" data-a="p3VStatus" data-b="${r.b.id}" aria-label="Durum" data-tip="Durum değiştir">${ic('more', 13)}</button>
            </div>
          </div>`).join('') : emptyBox('talk', 'Bu filtrede konuşma satırı yok.')}
        </div>
        <div class="p2-foot"><span class="num">${rows.length} satırdan ${ready} hazır</span><span class="cap">Mikrofon kaydı Kaydet düğmesiyle alınır</span></div>
      </div>`;
    },
  });
  A.p3VScope = el => { p3St.voiceScope = el.dataset.v; DOCK.refresh(['seslendirme']); };
  A.p3VRec = el => { if (typeof A !== 'undefined' && A && typeof A.sesKayit === 'function') { A.sesKayit(el); return; } toast('Mikrofon bu tarayıcıda kullanılamıyor'); };
  A.p3VStatus = (el, e) => {
    e?.stopPropagation();
    const bid = el.dataset.b;
    const cur = S.voices?.[bid]?.status || 'yok';
    const setSt = next => {
      mut('Seslendirme durumu', () => {
        if (!S.voices) S.voices = {};
        S.voices[bid] = next === 'yok' ? { status: 'yok', file: '', dur: '' } : { status: next, file: `kayit_${bid}.ogg`, dur: '0:04' };
      });
    };
    menu(el, [
      { label: 'Kayıt yok', checked: cur === 'yok', run: () => setSt('yok') },
      { label: 'Taslak', checked: cur === 'taslak', run: () => setSt('taslak') },
      { label: 'Hazır', checked: cur === 'hazir', run: () => setSt('hazir') },
    ], { w: 150 });
  };

  /* 6d) Etkinlik verisi (geliştirme telemetrisi) */
  DOCK.registerPanel({
    id: 'etkinlik',
    ad: 'Etkinlik verisi',
    ikon: 'speed',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const tel = S.telemetry || SEED.telemetry;
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <span class="${edPrefs.telemetry ? 'p3-badge-ok' : 'p3-badge-mut'}">${edPrefs.telemetry ? 'Veri toplama açık' : 'Veri toplama kapalı'}</span>
          <button class="b ghost" style="height:24px;padding:0 7px;margin-left:auto" data-a="openSettings" data-tab="veri">${ic('settings', 12)}Ayarlar</button>
        </div>
        <div class="p2-scroll">
          <div class="p3-stat-grid">
            <div class="p3-stat"><span class="cap">Oturum süresi</span><b class="num">${tel.sessionMin} dk</b></div>
            <div class="p3-stat"><span class="cap">Oturumlar</span><b class="num">${tel.sessions}</b></div>
            <div class="p3-stat"><span class="cap">Hatalar</span><b class="num" style="color:${tel.errors ? 'var(--warn)' : 'var(--t1)'}">${tel.errors}</b></div>
          </div>
          <div style="font-weight:500;font-size:12px;color:var(--t2);margin:6px 0 4px">En çok kullanılan paneller</div>
          ${tel.panels.map(p => `<div class="p3-bar-row"><span style="width:82px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.name)}</span><div class="p3-bar-tr"><i style="width:${p.pct}%"></i></div><span class="cap num" style="width:32px;text-align:right">%${p.pct}</span></div>`).join('')}
          <div style="display:flex;align-items:center;justify-content:space-between;margin:12px 0 4px">
            <span style="font-weight:500;font-size:12px;color:var(--t2)">Son kayıtlar ve hatalar</span>
            ${tel.events.length ? '<button class="b ghost" style="height:22px;padding:0 6px;font-size:11.5px" data-a="p3TelClear">Temizle</button>' : ''}
          </div>
          ${tel.events.length ? tel.events.map(ev => `<div class="p2-log-row"><span class="p2-log-t num">${esc(ev.time)}</span><span class="p2-tag p2-tag-${ev.level}">${ev.level === 'err' ? 'HATA' : ev.level === 'warn' ? 'UYARI' : 'BİLGİ'}</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(ev.msg)}</span></div>`).join('') : '<div class="cap" style="padding:8px 0">Etkinlik kaydı temizlendi.</div>'}
        </div>
        <div class="p2-foot"><span class="cap">Örnek geliştirme verisi · dışa gönderilmez</span></div>
      </div>`;
    },
  });
  A.p3TelClear = () => {
    if (!S.telemetry) S.telemetry = JSON.parse(JSON.stringify(SEED.telemetry));
    S.telemetry.events = [];
    S.telemetry.errors = 0;
    DOCK.refresh(['etkinlik']);
  };

  /* 6e) Yardım + İlk açılış turu */
  const TOUR_STEPS = [
    { title: '1 / 5 · Üç çalışma kipi', body: 'Üst ortadan Yaz, Akış ve Sahne kipleri arasında 1, 2, 3 tuşlarıyla geçebilirsin. Her kipin kendi kayıtlı panel yerleşimi vardır.' },
    { title: '2 / 5 · Esnek pencereler', body: 'Pencereler menüsünden yeni panel açabilir, herhangi bir sekmeyi sürükleyip kenara bölebilir ya da yüzen pencere yapabilirsin.' },
    { title: '3 / 5 · Anında oyna', body: 'Üst sağdaki Oyna (P) düğmesiyle hikâyeni seçili sahneden farklı cihaz çerçevelerinde test edebilirsin.' },
    { title: '4 / 5 · Oyuncu arayüzü ve dışa aktar', body: '⋯ menüsünden Oyuncu arayüzü ekranlarını özelleştir, Dışa aktar ile hedef platform seçeneklerini hazırla.' },
    { title: '5 / 5 · Her şeyi bul ve özellik haritası', body: 'Ctrl K ile sahne, karakter, varlık ve eylemlere ulaş; ⋯ menüsünden Özellik haritası sayfasını aç.' },
  ];

  function startTour() {
    $('#p3-tour')?.remove();
    let step = 0;
    const box = document.createElement('aside');
    box.id = 'p3-tour';
    box.className = 'fl p3-tour';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'İlk açılış turu');
    const draw = () => {
      const cur = TOUR_STEPS[step];
      box.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <span style="font-weight:600;font-size:13.5px">${esc(cur.title)}</span>
        <button class="ib" data-tr-close aria-label="Turu kapat">${ic('close', 13)}</button>
      </div>
      <div style="color:var(--t2);line-height:19px;font-size:13px">${esc(cur.body)}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px">
        <button class="b ghost" data-tr-prev ${step === 0 ? 'disabled' : ''}>Önceki</button>
        <div style="display:flex;gap:6px">
          ${step < TOUR_STEPS.length - 1
            ? '<button class="b pri" data-tr-next>Sonraki</button>'
            : '<button class="b pri" data-tr-close>Bitir</button>'}
        </div>
      </div>`;
    };
    box.onclick = e => {
      if (e.target.closest('[data-tr-close]')) { box.remove(); return; }
      if (e.target.closest('[data-tr-prev]') && step > 0) { step--; draw(); return; }
      if (e.target.closest('[data-tr-next]') && step < TOUR_STEPS.length - 1) { step++; draw(); }
    };
    draw();
    document.body.append(box);
  }

  DOCK.registerPanel({
    id: 'yardim',
    ad: 'Yardım',
    ikon: 'book',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <button class="b pri" style="height:28px;flex:1" data-a="p3Tour">${ic('play', 11)}İlk açılış turunu başlat</button>
        </div>
        <div class="p2-scroll" style="display:flex;flex-direction:column;gap:8px">
          <div class="p3-help-card"><b>Yaz kipi</b><span class="cap">Boş satıra / yazarak konuşma, anlatım, seçim veya sahneye git bloğu ekle.</span></div>
          <div class="p3-help-card"><b>Akış kipi</b><span class="cap">Sahne düğümlerini sürükle, dallanmaları gör, çift tıklayıp yazmaya geç.</span></div>
          <div class="p3-help-card"><b>Sahne kipi</b><span class="cap">Nesne hiyerarşisini düzenle, bileşen ekle, Düzenle | Oyna ile tuvalde test et.</span></div>
          <div class="p3-help-card"><b>Pencereler ve yerleşimler</b><span class="cap">Her sekme sürüklenebilir, bölünebilir veya yüzen pencere yapılabilir.</span></div>
          <div style="display:flex;flex-direction:column;gap:4px;margin-top:4px">
            <button class="p2-row" data-a="openSettings" data-tab="kisayollar">${ic('grid', 14, 'var(--t3)')}<span style="flex:1;text-align:left">Kısayol tablosu</span><span class="cap">Ctrl ,</span></button>
            <a class="p2-row" href="harita.html" style="text-decoration:none">${ic('layers', 14, 'var(--t3)')}<span style="flex:1">Özellik haritası</span><span class="cap">Sayfa</span></a>
            <a class="p2-row" href="cihazlar.html" style="text-decoration:none">${ic('phone', 14, 'var(--t3)')}<span style="flex:1">Cihaz görünümleri</span><span class="cap">Sayfa</span></a>
          </div>
        </div>
      </div>`;
    },
  });
  A.p3Tour = () => startTour();

  /* ---- DIŞA AKTARIM (P3 KÖPRÜSÜ) ---- */
  window.P3 = {
    openExportDlg,
    openSettingsDlg,
    openNewProjectDlg,
    renameCurrentProject() {
      const ad = S.project?.name;
      if (!ad) return;
      if (!Array.isArray(S.projects)) S.projects = [];
      let p = S.projects.find(x => x.name === ad);
      if (!p) { p = { id: nid('pr'), name: ad, meta: Object.keys(S.scenes || {}).length + ' sahne', when: 'Az önce', art: 'cliff', folder: '~/Rowl/' + slugify(ad), tpl: 'bos', orient: 'yatay', playable: false }; S.projects.unshift(p); }
      openRenameProjDlg(p);
    },
    leaveProject,
    startTour,
    setUiTheme(k, v) {
      mut('Oyuncu arayüzü teması', () => { uiThemeTarget()[k] = v; });
      try { if (window.OY && OY.st && typeof OY._temaUygula === 'function') OY._temaUygula(); } catch (e) { }
    },
    setUiSlice(side, v) {
      const n = Math.max(0, Math.min(48, Math.round(Number(v) || 0)));
      mut('9-dilim kenar', () => {
        const tg = uiThemeTarget();
        const base = ensurePlayerUi().projectTheme.slice;
        if (!tg.slice) tg.slice = { ...base };
        tg.slice[side] = n;
      });
    },
    onUiFrameFile(files) {
      const f = files?.[0];
      if (!f) return;
      const url = URL.createObjectURL(f);
      mut('Çerçeve resmi', () => {
        const tg = uiThemeTarget();
        tg.frame = 'custom';
        tg.frameUrl = url;
      });
      toast('Çerçeve resmi yüklendi');
    },
    setUiLayout(k, v) {
      mut('Arayüz yerleşimi', () => { ensurePlayerUi().screens[uiSt.screen].layout[k] = Number(v) || 0; });
    },
    setUiText(k, v) {
      ensurePlayerUi().screens[uiSt.screen].texts[k] = v;
      const wrap = $('#p3-ui-wrap');
      if (wrap) wrap.innerHTML = renderPlayerScreenPreview(uiSt.screen);
      savedSoon();
    },
    setCustomEl(id, k, v) {
      const el = ensurePlayerUi().screens[uiSt.screen].customEls.find(x => x.id === id);
      if (!el) return;
      el[k] = v;
      const wrap = $('#p3-ui-wrap');
      if (wrap) wrap.innerHTML = renderPlayerScreenPreview(uiSt.screen);
      savedSoon();
    },
    setGalVar(id, varId) {
      const g = (S.gallery || []).find(x => x.id === id);
      if (g) mut('CG koşulu', () => { g.varId = varId; });
    },
    setAchVar(id, varId) {
      const a = (S.achievements || []).find(x => x.id === id);
      if (a) mut('Başarım koşulu', () => { a.varId = varId; });
    },
    setMixMaster(v) {
      if (!S.mixer) return;
      S.mixer.master = v;
      const el = $('#p3-mix-m');
      if (el) el.textContent = v + '%';
      DOCK.refresh(['mikser']);
    },
    setMixVol(id, v) {
      const ch = S.mixer?.channels.find(x => x.id === id);
      if (!ch) return;
      ch.vol = v;
      DOCK.refresh(['mikser']);
    },
    setVoiceChar(v) {
      p3St.voiceChar = v;
      DOCK.refresh(['seslendirme']);
    },
    cihazlariGuncelle: mixCihazlariGuncelle,
  };
})();
