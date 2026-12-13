/* Editör kabuğu: üst çubuk, dock yerleşimi, başlangıç ekranı, proje ayarları, komut paleti. */
function topNavHtml(active) {
  const seg = ['yaz', 'akis', 'sahne'].map((m, i) => `<button class="${active === m ? 'on' : ''}" data-a="mode" data-m="${m}" data-tur="kip-${m}" data-tip="${['Yaz', 'Akış', 'Sahne'][i]}|${i + 1}">${['Yaz', 'Akış', 'Sahne'][i]}</button>`).join('');
  return `<div class="c top-nav">
    <div class="seg" role="tablist" aria-label="Kip" data-tur="kipler">${seg}</div>
    <span class="vr"></span>
    <div class="top-links">
      <button class="b ghost top-link ${active === 'karakter' ? 'on' : ''}" data-a="openChars" data-tur="karakterler" data-tip="Karakterler" aria-label="Karakterler" ${active === 'karakter' ? 'aria-current="page"' : ''}>${ic('person', 14)}<span class="top-link-t">Karakterler</span></button>
      <button class="b ghost top-link ${active === 'varliklar' ? 'on' : ''}" data-a="openAssets" data-tip="Varlıklar" aria-label="Varlıklar" ${active === 'varliklar' ? 'aria-current="page"' : ''}>${ic('grid', 14)}<span class="top-link-t">Varlıklar</span></button>
    </div>
  </div>`;
}
function topbar(mode) {
  return `<header class="top" data-mode="${mode}">
    <div class="l"><button class="proj" data-a="projMenu">${esc(S.project.name)}${ic('down', 12, 'var(--t3)')}</button><span class="vr hide-sm"></span>
      <button class="ib hide-sm" data-a="undo" data-tip="Geri al|Ctrl Z" ${H.past.length ? '' : 'disabled'}>${ic('undo', 15)}</button>
      <button class="ib hide-sm" data-a="redo" data-tip="Yinele|Ctrl Shift Z" ${H.fut.length ? '' : 'disabled'} style="transform:scaleX(-1)">${ic('undo', 15)}</button></div>
    ${topNavHtml(mode)}
    <div class="r"><span class="saved" id="saved">${U.dirty ? 'Kaydediliyor' : 'Kaydedildi'}</span>
      <button class="ib hide-sm" data-a="palette" data-tip="Her şeyi bul|Ctrl K">${ic('search', 15)}</button>
      <button class="b ghost dk-winbtn" data-a="winMenu" data-tur="pencereler" data-tip="Pencere ve yerleşimler" aria-label="Pencereler">${ic('layout', 15)}<span class="hide-sm">Pencereler</span></button>
      <button class="b sec" data-a="openExport" data-tur="disa-aktar" data-tip="Dışa aktar / Derle" aria-label="Dışa aktar">${ic('popout', 13)}<span class="hide-sm">Dışa aktar</span></button>
      <button class="b pri" data-a="play" data-tur="oyna" data-tip="Bu sahneden oyna|P">${ic('play', 12)}<span class="hide-sm">Oyna</span></button>
      <button class="ib hide-sm" data-a="moreMenu" aria-label="Diğer">${ic('more', 16)}</button>
      <button class="ib show-sm" data-a="openChars" data-tur="karakterler" data-tip="Karakterler" aria-label="Karakterler">${ic('person', 16)}</button></div>
  </header>`;
}
A.mode = el => go(el.dataset.m);
A.openChars = () => { if (['yaz', 'akis', 'sahne'].includes(U.view)) U.back = U.view; go('karakter'); };
A.openPlayerUi = () => { if (['yaz', 'akis', 'sahne'].includes(U.view)) U.back = U.view; go('oyuncu-arayuzu'); };
A.openExport = () => window.P3?.openExportDlg?.();
A.openSettings = el => window.P3?.openSettingsDlg?.(el?.dataset?.tab || 'genel');
A.openNewProj = el => window.P3?.openNewProjectDlg?.(el?.dataset?.tpl || 'gorsel');
A.play = () => { U.stagePlay = false; OY.inline = false; U.back = U.view; OY.reset(U.scene); log('Oyun başlatıldı: ' + (S.scenes[U.scene]?.title || U.scene), 'info'); go('onizleme'); };
A.palette = () => openPalette();
A.turBaslat = () => { window.TUR?.baslat?.(); };
A.turKartKapat = () => { try { localStorage.setItem('rowl-tur-kart-kapali', '1'); } catch (e) { } render(); };
A.projMenu = el => menu(el, [
  { head: S.project.name },
  { label: 'Projeler', icon: 'folder', run: () => (window.P3 ? P3.leaveProject(() => go('projeler')) : go('projeler')) },
  { label: 'Öğreticiyi başlat', icon: 'book', run: () => window.TUR?.baslat?.() },
  { label: 'Kaydet', icon: 'save', k: 'Ctrl S', run: () => A.saveProj?.() },
  { label: 'Dışa aktar / Derle…', icon: 'popout', run: () => window.P3?.openExportDlg?.() },
  '-',
  { label: 'Varlıklar', icon: 'grid', run: A.openAssets },
  { label: 'Karakterler', icon: 'person', run: () => { U.back = U.view; go('karakter'); } },
  { label: 'Oyuncu arayüzü', icon: 'layout', run: A.openPlayerUi },
  '-',
  { label: 'Proje ayarları…', icon: 'settings', run: () => openProjectSettingsDlg() },
]);
A.moreMenu = el => menu(el, [
  { label: 'Her şeyi bul', icon: 'search', k: 'Ctrl K', run: openPalette },
  { label: 'Varlık kitaplığı', icon: 'grid', run: () => A.openAssets() },
  { label: 'Karakterler', icon: 'person', run: () => { U.back = U.view; go('karakter'); } },
  { label: 'Oyuncu arayüzü', icon: 'layout', run: A.openPlayerUi },
  { label: 'Dışa aktar / Derle…', icon: 'popout', run: () => window.P3?.openExportDlg?.() },
  '-',
  { label: 'Proje ayarları…', icon: 'sliders', run: () => openProjectSettingsDlg() },
  { label: 'Editör ayarları…', icon: 'settings', k: 'Ctrl ,', run: () => window.P3?.openSettingsDlg?.('genel') },
  { label: 'Görünüm ayarları…', icon: 'eye', run: () => (window.P3 ? P3.openSettingsDlg('gorunum') : DOCK.openAppearanceDlg()) },
  { label: document.documentElement.dataset.theme === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç', icon: 'eye', run: A.theme },
  '-',
  { label: 'Özellik haritası', icon: 'grid', run: () => { location.href = 'harita.html'; } },
  { label: 'Cihaz görünümleri', icon: 'phone', run: () => { location.href = 'cihazlar.html'; } },
  { label: 'Yardım', icon: 'book', run: () => DOCK?.openPanel?.('yardim') },
  { label: 'Kısayollar', icon: 'grid', run: () => window.P3?.openSettingsDlg?.('kisayollar') || showKeys() },
]);
function showKeys() { confirmDlg({ title: 'Kısayollar', body: '1, 2, 3: kipler. P: oyna. Ctrl K: her şeyi bul. Ctrl Z / Ctrl Shift Z: geri al, yinele. Yaz kipinde boş satıra / yaz: blok ekle. Akış kipinde sürükle: kaydır, tekerlek: yakınlaştır. Önizlemede boşluk ya da tıklama: ilerle. Esc: geri dön ya da sürüklemeyi iptal et.', ok: 'Anladım' }); }

function filterTree(q) { q = q.toLocaleLowerCase('tr'); $$('#tree .row').forEach(r => r.style.display = r.textContent.toLocaleLowerCase('tr').includes(q) ? '' : 'none'); }
A.leftTab = el => { U.left = el.dataset.t; render(); };
A.toggleCh = el => { U.open[el.dataset.c] = !U.open[el.dataset.c]; render(); };
A.pickScene = el => { U.scene = el.dataset.s; U.pvStep = null; const l = lastLine(U.scene); U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: U.scene }; if (U.view === 'sahne' && U.stagePlay) OY.st = null; log('Sahne seçildi: ' + (S.scenes[U.scene]?.title || U.scene), 'info'); render(); };
A.openChar = el => { U.char = el.dataset.c; U.back = U.view; go('karakter'); };
A.openSorunlar = () => { if (window.DOCK && DOCK.openPanel) DOCK.openPanel('sorunlar'); };
function yeniSahneAdi() {
  const taken = new Set(Object.values(S.scenes || {}).map(s => s.title));
  if (!taken.has('Yeni sahne')) return 'Yeni sahne';
  let i = 2; while (taken.has('Yeni sahne ' + i)) i++;
  return 'Yeni sahne ' + i;
}
A.newScene = () => { const id = nid('s'); const ad = yeniSahneAdi(); mut('Yeni sahne', () => { S.scenes[id] = { title: ad, bg: null, x: 200 + Math.random() * 300, y: 500, blocks: [] }; if (!S.chapters?.length) S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [] }]; S.chapters[0].scenes.push(id); U.scene = id; U.sel = { k: 'scene', id }; }); toast('Yeni sahne eklendi. Bir seçimden buraya bağla.'); };

function previewCard() {
  const s = scene(); const l = curLine(); const ch = l && S.characters[l.who];
  const blocks = s?.blocks || [];
  const firstText = blocks.find(b => b.t === 'line' || b.t === 'narr')?.text || '';
  const box = !blocks.length
    ? 'Bu sahnede henüz satır yok. Yaz kipinde ilk satırını ekle.'
    : l ? (ch ? `<b>${esc(ch.name)}</b><br>${esc(l.text)}` : esc(l.text)) : esc(firstText);
  return `<section class="isl" style="padding:0 8px 8px" data-tur="onizleme"><div style="height:40px;display:flex;align-items:center;justify-content:space-between;padding-left:6px"><span style="font-weight:500">Önizleme</span><button class="ib" data-a="play" data-tip="Buradan oyna">${ic('play', 12)}</button></div>
    <div class="pv">${sceneArt(s)}${l && ch && exprHasImg(l.who, l.face) ? `<div style="position:absolute;bottom:0;left:${POSX[l.pos] || 50}%;width:26%;transform:translateX(-50%)">${animHtml(l.who, l.face)}</div>` : ''}<div class="pvbox">${box}</div></div></section>`;
}

function shell(mode, midHtml, inspHtml) {
  return topbar(mode) + `<div class="shell-body">${knav(mode)}${DOCK.renderWorkspaceHtml(mode, midHtml, inspHtml)}</div>` + statusbar();
}

function statusbar() {
  const lost = Object.keys(S.scenes).filter(s => !reach().has(s) && S.chapters.some(c => c.scenes.includes(s)));
  const issues = typeof collectIssues === 'function' ? collectIssues() : [];
  const lOn = DOCK.isEdgeOpen('left'), bOn = DOCK.isEdgeOpen('bottom'), rOn = DOCK.isEdgeOpen('right');
  const statusHtml = lost.length
    ? `<button class="sb-link sb-warn" data-a="openSorunlar" data-tur="sorunlar" data-tip="Sorunlar panelini aç">${ic('warn', 12)}<span>${lost.length} sahneye ulaşılamıyor</span></button><a href="#akis" style="margin-left:6px">Akışta göster</a><button class="sb-link" data-a="openSorunlar" style="margin-left:8px">Sorunlar${issues.length ? ` <span class="num">(${issues.length})</span>` : ''}</button>`
    : issues.length
      ? `<button class="sb-link sb-warn" data-a="openSorunlar" data-tur="sorunlar" data-tip="Sorunlar panelini aç">${ic('warn', 12)}<span>${issues.length} sorun</span></button><button class="sb-link" data-a="openSorunlar" style="margin-left:6px">Sorunlar</button>`
      : `<button class="sb-link" data-a="openSorunlar" data-tur="sorunlar" style="color:var(--t3)">${ic('check', 12, 'var(--ok)')}<span>Sorun yok</span></button>`;
  return `<div class="statusbar">
    <div class="sb-l">
      <button class="sb-btn ${lOn ? 'on' : ''}" data-a="dkEdge" data-side="left" data-tip="${lOn ? 'Sol grubu gizle' : 'Sol grubu göster'}" aria-label="Sol kenar paneli" aria-pressed="${lOn}">${ic('panelLeft', 13)}</button>
      <button class="sb-btn ${bOn ? 'on' : ''}" data-a="dkEdge" data-side="bottom" data-tip="${bOn ? 'Alt grubu gizle' : 'Alt grubu göster'}" aria-label="Alt kenar paneli" aria-pressed="${bOn}">${ic('panelBottom', 13)}</button>
      <span class="sb-sep"></span>
      <span style="display:inline-flex;align-items:center">${statusHtml}</span>
    </div>
    <div class="sb-r">
      <span class="num">${S.chapters.find(c => c.scenes.includes(U.scene))?.name || ''} bölümü, ${Object.keys(S.scenes).length} sahne</span>
      <span class="sb-sep"></span>
      <button class="sb-btn ${rOn ? 'on' : ''}" data-a="dkEdge" data-side="right" data-tip="${rOn ? 'Sağ grubu gizle' : 'Sağ grubu göster'}" aria-label="Sağ kenar paneli" aria-pressed="${rOn}">${ic('panelRight', 13)}</button>
    </div>
  </div>`;
}

function knav(mode) { const it = [['yaz', 'Yaz', '<path d="M3 4h10M3 8h10M3 12h6"/>'], ['akis', 'Akış', ICONS.branch], ['sahne', 'Sahne', ICONS.image]]; return `<nav class="knav" aria-label="Kip" data-tur="kipler">${it.map(([m, n, p]) => `<button class="${mode === m ? 'on' : ''}" data-a="mode" data-m="${m}" data-tur="kip-${m}"><span><svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>${n}</button>`).join('')}</nav>`; }

/* Proje ayarları diyaloğu — Ekran bölümü */
function screenPresetsFor(yon) {
  const land = [[1920, 1080, '1920×1080'], [1280, 720, '1280×720'], [2560, 1440, '2560×1440']];
  const port = [[1080, 1920, '1080×1920'], [720, 1280, '720×1280']];
  if (yon === 'dikey') return port;
  if (yon === 'ikisi') return [...land.map(([w, h, l]) => [w, h, l + ' (yatay)']), ...port.map(([w, h, l]) => [w, h, l + ' (dikey)'])];
  return land;
}
function screenFitSvg(kind) {
  if (kind === 'ayni') {
    return `<svg viewBox="0 0 84 48" width="84" height="48" aria-hidden="true">
      <rect x="2" y="4" width="80" height="40" rx="4" fill="#0B0C0E" stroke="var(--line2)" stroke-width="1"/>
      <rect x="15" y="5" width="54" height="38" fill="var(--sec)" stroke="var(--acc)" stroke-width="1"/>
      <rect x="20" y="32" width="44" height="7" rx="1.5" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="0.8"/>
    </svg>`;
  }
  if (kind === 'doldur') {
    return `<svg viewBox="0 0 84 48" width="84" height="48" aria-hidden="true">
      <rect x="2" y="0.8" width="80" height="46.4" rx="2" fill="none" stroke="var(--t4)" stroke-width="0.9" stroke-dasharray="2.5 2"/>
      <rect x="2" y="4" width="80" height="40" rx="4" fill="var(--sec)" stroke="var(--acc)" stroke-width="1"/>
      <rect x="8" y="32" width="68" height="7" rx="1.5" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="0.8"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 84 48" width="84" height="48" aria-hidden="true">
    <rect x="2" y="4" width="80" height="40" rx="4" fill="var(--sec)" stroke="var(--acc)" stroke-width="1"/>
    <rect x="6" y="32" width="72" height="7" rx="1.5" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="0.8"/>
    <path d="M12 18h-5m0 0l2-2m-2 2l2 2M72 18h5m0 0l-2-2m2 2l-2 2" stroke="var(--acc)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
function openProjectSettingsDlg() {
  if ($('.scrim')) return;
  closeMenu();
  const w = document.createElement('div');
  w.className = 'scrim';
  let customOpen = false;
  let colorSnap = null;

  const YON_DESC = {
    yatay: 'Oyun yatay oynanır; telefon dikeyken döndürme istenir ya da kenarlarda bant gösterilir.',
    dikey: 'Oyun dikey oynanır; tek elle telefon tutuşuna uygundur.',
    ikisi: 'Oyun hem yatay hem dikey ekranlara uyum sağlar.',
  };

  const applyMut = (label, fn) => {
    if (window.OY && U.view === 'onizleme') OY._noAnim = true;
    mut(label, fn);
  };

  const draw = () => {
    const sc = projectScreen();
    const presets = screenPresetsFor(sc.yon);
    const curKey = `${sc.w}x${sc.h}`;
    const inList = presets.some(([pw, ph]) => `${pw}x${ph}` === curKey);
    const showCustom = customOpen || !inList;
    const selVal = showCustom ? 'ozel' : curKey;

    const fitCards = [
      ['ayni', 'Aynı kalsın', 'Kenarlarda boşluk; her ekranda birebir aynı görünür'],
      ['doldur', 'Ekranı doldursun', 'Kenarlar kırpılır; ekranda boşluk kalmaz'],
      ['genisle', 'Genişlesin', 'Arka plan uzar, arayüz kenarlara yapışır'],
    ];

    w.innerHTML = `<div class="fl dlgw ps-dlg" role="dialog" aria-labelledby="ps-t">
      <div class="ps-top">
        <div>
          <div id="ps-t" style="font-size:15px;line-height:22px;font-weight:600">Proje ayarları</div>
          <div class="cap">${esc(S.project.name)}</div>
        </div>
        <button class="ib" data-x="0" aria-label="Kapat">${ic('close', 14)}</button>
      </div>

      <div class="ps-sect-t">Ekran</div>

      <div class="dk-aprow">
        <div class="dk-aphead">
          <span>Yön</span>
          <div class="seg" role="radiogroup" aria-label="Ekran yönü">
            <button class="${sc.yon === 'yatay' ? 'on' : ''}" data-ps-yon="yatay">Yatay</button>
            <button class="${sc.yon === 'dikey' ? 'on' : ''}" data-ps-yon="dikey">Dikey</button>
            <button class="${sc.yon === 'ikisi' ? 'on' : ''}" data-ps-yon="ikisi">İkisi de</button>
          </div>
        </div>
        <div class="cap">${esc(YON_DESC[sc.yon])}</div>
      </div>

      <div class="dk-aprow">
        <div class="dk-aphead">
          <span>Tasarım çözünürlüğü</span>
          <select class="field ps-ressel" aria-label="Tasarım çözünürlüğü">
            ${presets.map(([pw, ph, lab]) => `<option value="${pw}x${ph}" ${selVal === `${pw}x${ph}` ? 'selected' : ''}>${esc(lab)}</option>`).join('')}
            <option value="ozel" ${selVal === 'ozel' ? 'selected' : ''}>Özel…</option>
          </select>
        </div>
        ${showCustom ? `<div class="nfs ps-custom">
          <label class="nf"><span>Genişlik</span><input type="number" min="320" max="7680" step="10" value="${sc.w}" data-ps-dim="w" aria-label="Genişlik"><i>px</i></label>
          <label class="nf"><span>Yükseklik</span><input type="number" min="320" max="7680" step="10" value="${sc.h}" data-ps-dim="h" aria-label="Yükseklik"><i>px</i></label>
        </div>` : ''}
      </div>

      <div class="dk-aprow">
        <div class="dk-aphead"><span>Farklı oranlı ekranlarda</span></div>
        <div class="ps-cards">
          ${fitCards.map(([id, title, desc]) => `<button class="ps-card ${sc.uyum === id ? 'on' : ''}" data-ps-uyum="${id}" aria-pressed="${sc.uyum === id}">
            <div class="ps-thumb">${screenFitSvg(id)}</div>
            <div class="ps-ctitle">${esc(title)}</div>
            <div class="cap ps-cdesc">${esc(desc)}</div>
          </button>`).join('')}
        </div>
      </div>

      ${sc.uyum === 'ayni' ? `<div class="dk-aprow">
        <div class="dk-aphead">
          <span>Bant rengi</span>
          <div class="ps-color-wrap">
            <label class="ps-swatch" style="background:${esc(sc.bant)}" aria-label="Bant rengi seç">
              <input type="color" class="ps-color-in" value="${esc(sc.bant)}">
            </label>
            <span class="cap num" id="ps-bant-hex">${esc(sc.bant.toUpperCase())}</span>
            ${sc.bant.toLowerCase() !== '#000000' ? `<button class="b ghost" style="height:24px;padding:0 6px;font-size:12px" data-ps-bant-reset>Siyah</button>` : ''}
          </div>
        </div>
      </div>` : ''}

      <div class="dk-aprow">
        <div class="dk-aphead">
          <span>Güvenli alan kılavuzu</span>
          <button class="sw ${sc.safe ? 'on' : ''}" role="switch" aria-checked="${!!sc.safe}" aria-label="Güvenli alan kılavuzu" data-ps-safe></button>
        </div>
        <div class="cap">Önizlemede çentik ve köşe güvenli alanını kesikli çizgiyle gösterir.</div>
      </div>

      <div style="margin-top:16px;display:flex;justify-content:flex-end">
        <button class="b pri" data-x="0">Tamam</button>
      </div>
    </div>`;

    const sel = $('.ps-ressel', w);
    if (sel) {
      sel.onchange = () => {
        const v = sel.value;
        if (v === 'ozel') {
          customOpen = true;
          draw();
          $('[data-ps-dim="w"]', w)?.focus();
          return;
        }
        const [nw, nh] = v.split('x').map(Number);
        customOpen = false;
        applyMut('Tasarım çözünürlüğü', () => { const s = projectScreen(); s.w = nw; s.h = nh; });
        draw();
      };
    }

    $$('[data-ps-dim]', w).forEach(inp => {
      inp.onchange = () => {
        const k = inp.dataset.psDim;
        const val = Math.max(320, Math.min(7680, Math.round(Number(inp.value) || 1080)));
        inp.value = val;
        applyMut('Özel çözünürlük', () => { projectScreen()[k] = val; });
      };
    });

    const clr = $('.ps-color-in', w);
    if (clr) {
      clr.oninput = () => {
        if (!colorSnap) colorSnap = snap();
        const s = projectScreen();
        s.bant = clr.value;
        const sw = $('.ps-swatch', w); if (sw) sw.style.background = clr.value;
        const hx = $('#ps-bant-hex', w); if (hx) hx.textContent = clr.value.toUpperCase();
        saveProjectScreen();
        if (window.OY && U.view === 'onizleme') OY._noAnim = true;
        render();
      };
      clr.onchange = () => {
        if (colorSnap) { H.past.push(colorSnap); H.fut = []; colorSnap = null; savedSoon(); }
        draw();
      };
    }
  };

  const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  w.onclick = e => {
    if (e.target === w || e.target.closest('[data-x]')) { close(); return; }
    const yBtn = e.target.closest('[data-ps-yon]');
    if (yBtn) {
      const nextYon = yBtn.dataset.psYon;
      applyMut('Ekran yönü', () => {
        const s = projectScreen();
        s.yon = nextYon;
        if (nextYon === 'dikey' && s.w > s.h) {
          if (s.w === 1920 && s.h === 1080) { s.w = 1080; s.h = 1920; }
          else if (s.w === 1280 && s.h === 720) { s.w = 720; s.h = 1280; }
          else if (s.w === 2560 && s.h === 1440) { s.w = 1080; s.h = 1920; }
          else { const t = s.w; s.w = s.h; s.h = t; }
        } else if (nextYon === 'yatay' && s.h > s.w) {
          if (s.w === 1080 && s.h === 1920) { s.w = 1920; s.h = 1080; }
          else if (s.w === 720 && s.h === 1280) { s.w = 1280; s.h = 720; }
          else { const t = s.w; s.w = s.h; s.h = t; }
        }
      });
      const sc = projectScreen();
      customOpen = !screenPresetsFor(sc.yon).some(([pw, ph]) => pw === sc.w && ph === sc.h);
      draw();
      return;
    }
    const uBtn = e.target.closest('[data-ps-uyum]');
    if (uBtn) {
      applyMut('Ekran uyumu', () => { projectScreen().uyum = uBtn.dataset.psUyum; });
      draw();
      return;
    }
    if (e.target.closest('[data-ps-bant-reset]')) {
      applyMut('Bant rengi', () => { projectScreen().bant = '#000000'; });
      draw();
      return;
    }
    if (e.target.closest('[data-ps-safe]')) {
      applyMut('Güvenli alan', () => { const s = projectScreen(); s.safe = !s.safe; });
      draw();
    }
  };
  draw();
  document.addEventListener('keydown', onKey);
  document.body.append(w);
}

/* başlangıç */
V.projeler = app => {
  const projs = Array.isArray(S.projects) ? S.projects : [];
  const sayMeta = src => `${Object.keys(src?.scenes || {}).length} sahne, ${Object.keys(src?.characters || {}).length} karakter`;
  const card = p => {
    const kayitlar = window._rowlProjeler || {};
    const aktifMi = S.project?.name === p.name || (p.id === 'fener' && S.project?.name === SEED.project?.name && p.name === SEED.project?.name && !kayitlar[SEED.project.name]);
    const kayit = kayitlar[p.name] || (p.id === 'fener' ? kayitlar[SEED.project?.name] : null);
    const meta = aktifMi ? sayMeta(S) : kayit ? sayMeta(kayit) : p.meta;
    const title = p.id === 'fener' ? (aktifMi ? S.project.name : (kayit?.project?.name || p.name)) : p.name;
    const gorsel = p.tpl === 'bos'
      ? `<div style="position:absolute;inset:0;background:var(--rai);display:flex;align-items:center;justify-content:center">${ic('image', 26, 'var(--t3)')}</div>`
      : ART.scene(p.art || 'cliff');
    return `<div class="pcard p3-pcard">
      <button class="p3-pcard-hit" data-a="openProj" data-p="${esc(p.id)}">
        <div class="cv">${gorsel}</div>
        <div class="p3-pcard-meta">
          <div style="min-width:0;flex:1">
            <div class="p3-pcard-name" style="font-weight:600;font-size:15px;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(title)}</div>
            <div style="margin-top:3px;color:var(--t2)">${esc(meta)}</div>
          </div>
          <span class="cap">${esc(p.when || '')}</span>
        </div>
      </button>
      <button class="ib p3-pcard-more" data-a="projCardMenu" data-p="${esc(p.id)}" aria-label="Proje seçenekleri" data-tip="Seçenekler">${ic('more', 15)}</button>
    </div>`;
  };
  const tpl = (id, t, d, pic) => `<button class="tpl" data-a="openNewProj" data-tpl="${id}"><span class="pic">${pic}</span><span><span style="display:block;font-weight:600;font-size:14px">${esc(t)}</span><span style="display:block;margin-top:3px;color:var(--t2);font-size:12.5px;line-height:17px">${esc(d)}</span></span></button>`;
  const mark = `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="7" fill="var(--t1)"/><circle cx="9" cy="12" r="3.6" fill="var(--win)"/><circle cx="17" cy="12" r="3.6" fill="var(--win)"/><circle cx="9.8" cy="11.4" r="1.1" fill="var(--t1)"/><circle cx="17.8" cy="11.4" r="1.1" fill="var(--t1)"/><path d="M11.6 17.2l1.4 1.6 1.4-1.6z" fill="var(--win)"/></svg>`;
  const turKartKapali = (() => { try { return localStorage.getItem('rowl-tur-kart-kapali') === '1'; } catch (e) { return false; } })();
  const turHtml = !turKartKapali ? `<section class="p3-tur-card" data-tur="ogretici-kart">
    <div class="p3-tur-maskot">${window.MASKOT ? MASKOT.svg('ayaz', 'selam', 44) + MASKOT.svg('duman', 'selam', 44) : ''}</div>
    <div style="flex:1;min-width:180px">
      <div style="font-size:14px;font-weight:600;line-height:19px">İlk hikâyeli oyununu yap</div>
      <div style="margin-top:2px;font-size:12px;line-height:17px;color:var(--t2)">Ayaz ve Duman editörü adım adım gösterir. Yaklaşık 10 dakika.</div>
    </div>
    <button class="b pri" data-a="turBaslat">Başla</button>
    <button class="ib" data-a="turKartKapat" aria-label="Öğretici kartını kapat">${ic('close', 14)}</button>
  </section>` : '';
  const kurtarma = window._rowlKurtarma ? window._rowlKurtarma() : null;
  const recoveryHtml = kurtarma && !U.recoveryDismissed ? `<section class="p3-rec" role="status">
    <div class="p3-rec-ic">${ic('warn', 16, 'var(--warn)')}</div>
    <div style="flex:1;min-width:200px">
      <div style="font-weight:600;font-size:13.5px;color:var(--t1)">Son oturum beklenmedik kapandı</div>
      <div class="cap" style="margin-top:2px;color:var(--t2)">${esc(kurtarma.name || S.project.name)} için 3 dk önceki otomatik yedek kopyası hazır.</div>
    </div>
    <div class="p3-rec-act">
      <button class="b sec" data-a="p3RecOpen">3 dk önceki kopyayı aç</button>
      <button class="b sec" data-a="p3RecIgnore">Yok say</button>
    </div>
  </section>` : '';
  app.innerHTML = `<div class="home-mtop"><div style="display:flex;align-items:center;gap:8px;min-width:0">${mark}<span style="font-weight:600;font-size:15px">Rowl</span></div><button class="ib home-mmenu" data-a="homeMenu" aria-label="Menü" aria-haspopup="dialog"><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 4h10M3 8h10M3 12h10"/></svg></button></div>
  <div class="home"><aside><div style="display:flex;align-items:center;gap:10px;padding:2px 8px 22px">${mark}<span style="font-weight:600;font-size:16px">Rowl</span></div>
    <button class="nav on">${ic('folder', 16)}Projeler</button><button class="nav" data-a="turBaslat">${ic('book', 16)}Öğretici</button><button class="nav" data-a="soon" data-w="Örnekler">${ic('book', 16)}Örnekler</button><button class="nav" data-a="openAssets">${ic('grid', 16)}Varlık kitaplığı</button>
    <a class="nav" href="harita.html" style="text-decoration:none">${ic('layers', 16)}Özellik haritası</a>
    <a class="nav" href="cihazlar.html" style="text-decoration:none">${ic('phone', 16)}Cihaz görünümleri</a>
    <div style="margin-top:auto"><button class="nav" data-a="openSettings">${ic('settings', 16)}Editör ayarları</button><button class="nav" data-a="theme">${ic('eye', 16)}Tema</button></div></aside>
    <main class="isl"><div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap"><div><h1>Projeler</h1><p style="margin:4px 0 0;color:var(--t2);font-size:14px">Kaldığın yerden devam et ya da yeni bir hikâyeye başla.</p></div>
      <div style="display:flex;gap:8px;align-items:center"><button class="search hide-sm" style="margin:0;width:220px" data-a="palette">${ic('search', 13)}<span style="flex:1;text-align:left">Projelerde ara</span><span class="kbd">Ctrl K</span></button><button class="b sec" style="height:32px" data-a="openNewProj">${ic('plus', 14, 'currentColor', 1.8)}Yeni proje</button></div></div>
      ${turHtml}
      ${recoveryHtml}
      <h2 style="margin:28px 0 14px;font-size:15px;font-weight:600">Son açılanlar</h2>
      <div class="cards">${projs.length ? projs.map(card).join('') : '<div class="cap">Henüz proje yok. Yeni proje oluştur.</div>'}</div>
      <h2 style="margin:32px 0 14px;font-size:15px;font-weight:600">Yeni bir şeyle başla</h2>
      <div class="tpls">${tpl('bos', 'Boş', 'Yalnız bir başlangıç sahnesi.', ic('plus', 20, 'var(--t2)'))}${tpl('gorsel', 'Görsel roman', 'Arka plan, karakter ve konuşma kutusu hazır.', ic('image', 22, 'var(--acc)'))}${tpl('sesli', 'Sesli kitap', 'Anlatım, seslendirme ve bölüm akışı odaklı.', ic('sound', 22, 'var(--t2)'))}${tpl('secimli', 'Seçimli hikâye', 'Dallanan seçimler ve değişken akışı hazır.', ic('choice', 22, 'var(--t2)'))}</div>
      <p class="cap" style="margin-top:36px">Bu bir tasarım prototipi. Örnek içerik uydurmadır; yaptığın değişiklikler yalnız bu sekmede kalır.</p>
    </main></div>`;
};
A.openProj = el => {
  const p = (S.projects || []).find(x => x.id === el.dataset.p);
  if (!p) return;
  if (typeof rowlProjeyiKaydet === 'function') rowlProjeyiKaydet();
  if (p.id === 'fener') {
    if (typeof rowlSVer === 'function') rowlSVer(JSON.parse(JSON.stringify(SEED)));
    else { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, JSON.parse(JSON.stringify(SEED))); if (typeof rowlDurumuSifirla === 'function') rowlDurumuSifirla(); }
    go('yaz');
    return;
  }
  const kayit = window._rowlProjeler?.[p.name];
  if (kayit && typeof rowlSVer === 'function') {
    rowlSVer(kayit);
    go('yaz');
  } else if (window.ROWL_BOS_PROJE) {
    window.ROWL_BOS_PROJE(p.name, p.tpl || 'bos');
  } else {
    go('yaz');
  }
};
A.homeMenu = () => {
  if ($('.home-msheet')) return;
  const links = [
    ['Projeler', 'folder', () => { }],
    ['Öğretici', 'book', () => A.turBaslat?.()],
    ['Örnekler', 'book', () => A.soon?.({ dataset: { w: 'Örnekler' } })],
    ['Varlık kitaplığı', 'grid', () => A.openAssets?.()],
    ['Özellik haritası', 'layers', () => { location.href = 'harita.html'; }],
    ['Cihaz görünümleri', 'phone', () => { location.href = 'cihazlar.html'; }],
    ['Editör ayarları', 'settings', () => A.openSettings?.({ dataset: {} })],
    ['Tema', 'eye', () => A.theme?.()],
  ];
  const wrap = document.createElement('div');
  wrap.className = 'home-msheet-wrap';
  wrap.innerHTML = `<div class="home-msheet-bg" data-hm-bg></div>
    <section class="fl home-msheet" role="dialog" aria-label="Menü">
      <div class="home-msheet-hd"><div class="home-msheet-grab" aria-hidden="true"></div><div class="home-msheet-bar"><span style="font-weight:600">Menü</span><button type="button" class="ib home-msheet-btn" data-hm-close aria-label="Kapat">${ic('close', 14)}</button></div></div>
      <div class="home-msheet-list">${links.map(([label, icon], i) => `<button class="nav home-msheet-link ${i === 0 ? 'on' : ''}" data-hm-link="${i}">${ic(icon, 16)}<span>${esc(label)}</span></button>`).join('')}</div>
    </section>`;
  const close = () => wrap.remove();
  wrap.querySelector('[data-hm-bg]').onclick = close;
  wrap.querySelector('[data-hm-close]').onclick = close;
  wrap.querySelectorAll('[data-hm-link]').forEach(btn => {
    btn.onclick = () => { const run = links[+btn.dataset.hmLink]?.[2]; close(); run?.(); };
  });
  wrap.onkeydown = e => { if (e.key === 'Escape') close(); };
  document.body.append(wrap);
  wrap.querySelector('[data-hm-close]')?.focus();
};
A.tpl = el => window.P3?.openNewProjectDlg?.(el.dataset.tpl || 'bos');
A.soon = el => {
  if (el.dataset.w === 'Oyuncu teması düzenleyicisi') { A.openPlayerUi(); return; }
  toast(`${el.dataset.w} bu prototipte henüz yok`);
};
A.openAssets = () => { if (!['varliklar', 'karakter'].includes(U.view)) U.back = U.view; U.ascope = U.view === 'projeler' ? 'genel' : 'proje'; U.afolder = null; go('varliklar'); };

/* komut paleti */
function openPalette() {
  if ($('.scrim')) return; closeMenu();
  const items = [];
  Object.entries(S.scenes).forEach(([id, s]) => items.push({ g: 'Sahneler', icon: 'image', label: s.title, sub: S.chapters.find(c => c.scenes.includes(id))?.name || '', run: () => { U.scene = id; U.sel = { k: 'scene', id }; go(['yaz', 'akis', 'sahne'].includes(U.view) ? U.view : 'yaz'); render(); } }));
  Object.entries(S.characters).forEach(([id, c]) => items.push({ g: 'Karakterler', icon: 'person', label: c.name, sub: c.role, run: () => { U.char = id; U.back = U.view; go('karakter'); } }));
  S.assets.forEach(a => items.push({ g: 'Varlıklar', icon: { bg: 'image', char: 'person', anim: 'speed', music: 'music', sound: 'sound', font: 'book' }[a.kind], label: a.name, sub: a.meta, run: () => { U.asset = a.id; U.ascope = a.scope; U.afolder = null; U.back = U.view; go('varliklar'); } }));
  [
    ['Bu sahneden oyna', 'play', A.play],
    ['Dışa aktar / Derle', 'popout', () => window.P3?.openExportDlg?.()],
    ['Oyuncu arayüzü', 'layout', A.openPlayerUi],
    ['Yeni sahne', 'plus', A.newScene],
    ['Kaydet', 'save', () => A.saveProj?.()],
    ['Yaz kipi', 'choice', () => go('yaz')],
    ['Akış kipi', 'branch', () => go('akis')],
    ['Sahne kipi', 'image', () => go('sahne')],
    ['Proje ayarları', 'sliders', () => openProjectSettingsDlg()],
    ['Editör ayarları', 'settings', () => window.P3?.openSettingsDlg?.('genel')],
    ['Görünüm ayarları', 'eye', () => (window.P3 ? P3.openSettingsDlg('gorunum') : DOCK.openAppearanceDlg())],
    ['Yerleşim: Varsayılan', 'layout', () => DOCK.applyPreset('varsayilan')],
    ['Yerleşim: Oyun Testi', 'layout', () => DOCK.applyPreset('oyun-testi')],
    ['Yerleşim: Sahne Odağı', 'layout', () => DOCK.applyPreset('sahne-odagi')],
    ['Özellik haritası', 'grid', () => { location.href = 'harita.html'; }],
    ['Cihaz görünümleri', 'phone', () => { location.href = 'cihazlar.html'; }],
    ['Panel: Derleme', 'popout', () => { if (!['yaz', 'akis', 'sahne'].includes(U.view)) go('yaz'); DOCK.openPanel('derleme'); }],
    ['Panel: Geri alma geçmişi', 'history', () => { if (!['yaz', 'akis', 'sahne'].includes(U.view)) go('yaz'); DOCK.openPanel('geri-alma'); }],
    ['Panel: Sürümler', 'save', () => { if (!['yaz', 'akis', 'sahne'].includes(U.view)) go('yaz'); DOCK.openPanel('surumler'); }],
    ['Panel: Galeri ve başarımlar', 'flag', () => { if (!['yaz', 'akis', 'sahne'].includes(U.view)) go('yaz'); DOCK.openPanel('galeri'); }],
    ['Panel: Ses mikseri', 'sound', () => { if (!['yaz', 'akis', 'sahne'].includes(U.view)) go('yaz'); DOCK.openPanel('mikser'); }],
    ['Panel: Seslendirme', 'talk', () => { if (!['yaz', 'akis', 'sahne'].includes(U.view)) go('yaz'); DOCK.openPanel('seslendirme'); }],
    ['Panel: Etkinlik verisi', 'speed', () => { if (!['yaz', 'akis', 'sahne'].includes(U.view)) go('yaz'); DOCK.openPanel('etkinlik'); }],
    ['Panel: Yardım', 'book', () => { if (!['yaz', 'akis', 'sahne'].includes(U.view)) go('yaz'); DOCK.openPanel('yardim'); }],
    ['Öğreticiyi başlat', 'book', () => window.TUR?.baslat?.()],
    ['Temayı değiştir', 'eye', A.theme],
    ['Kısayolları göster', 'grid', () => window.P3?.openSettingsDlg?.('kisayollar') || showKeys()],
    ['Projelere dön', 'folder', () => (window.P3 ? P3.leaveProject(() => go('projeler')) : go('projeler'))],
  ].forEach(([l, i, r]) => items.push({ g: 'Eylemler', icon: i, label: l, sub: '', run: r }));
  const w = document.createElement('div'); w.className = 'scrim';
  w.innerHTML = `<div class="fl pal" role="dialog" aria-label="Her şeyi bul"><div class="in">${ic('search', 16, 'var(--t2)')}<input placeholder="Sahne, karakter, varlık ya da eylem" aria-label="Ara"><span class="kbd">Esc</span></div><div class="list"></div><div class="ft"><span><span class="kbd">↑</span> <span class="kbd">↓</span> gez</span><span><span class="kbd">Enter</span> aç</span></div></div>`;
  document.body.append(w);
  const inp = $('input', w), list = $('.list', w); let hot = 0, shown = [];
  const hl = (t, q) => { if (!q) return esc(t); const i = t.toLocaleLowerCase('tr').indexOf(q); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<b>' + esc(t.slice(i, i + q.length)) + '</b>' + esc(t.slice(i + q.length)); };
  const draw = () => { const q = inp.value.trim().toLocaleLowerCase('tr'); shown = items.filter(i => !q || i.label.toLocaleLowerCase('tr').includes(q)); hot = Math.min(hot, Math.max(0, shown.length - 1)); let g = ''; list.innerHTML = shown.length ? shown.map((it, i) => (it.g !== g ? `<div class="mhead">${(g = it.g)}</div>` : '') + `<button class="mi ${i === hot ? 'hot' : ''}" data-i="${i}">${ic(it.icon, 14, 'var(--t2)')}<span>${hl(it.label, q)}</span><span class="k">${esc(it.sub)}</span></button>`).join('') : `<div style="padding:28px 12px;text-align:center"><div style="font-weight:500">“${esc(inp.value)}” ile eşleşen bir şey yok</div><div class="cap" style="margin-top:4px">Yazımı kontrol et ya da daha kısa bir sözcük dene.</div></div>`; $('.mi.hot', list)?.scrollIntoView({ block: 'nearest' }); };
  const close = () => { w.remove(); document.removeEventListener('keydown', key, true); };
  const run = i => { const it = shown[i]; close(); it && it.run(); };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowDown') { e.preventDefault(); hot = (hot + 1) % shown.length; draw(); } else if (e.key === 'ArrowUp') { e.preventDefault(); hot = (hot - 1 + shown.length) % shown.length; draw(); } else if (e.key === 'Enter') { e.preventDefault(); run(hot); } };
  document.addEventListener('keydown', key, true); inp.oninput = () => { hot = 0; draw(); };
  w.onclick = e => { if (e.target === w) close(); const b = e.target.closest('[data-i]'); if (b) run(+b.dataset.i); };
  draw(); inp.focus();
}
