/* Rowl pencere / panel (dock) sistemi:
   - İkili bölme ağacı + sekme grupları, ayırıcı boyutlama (fare + klavye)
   - Pointer events ile sekme sürükle/bırak, 5 yönlü pusula + yazılı etiket, sekme şeridine sıralama
   - Sekme şeridinde "+" panel ekle, boş yere sağ tık, kapatınca geri al + ilk ipucu
   - Yüzen pencereler, bağımsız tarayıcı pencereleri, grup büyütme, sabitleme
   - Kenar aç-kapa düğmeleri, 180-200ms flex geçiş hareketi, yerleşim şablonları, görünüm ayarları
   - Tablet (761-1180px): sol 44px ikon rayı + yüzen çekmece, sade dock (masaüstü ağacı bozulmaz)
   - Telefon dikey / yatay: tek panel + üstte sekme şeridi (+ düğmesi). */
(function () {
  const LAYOUT_KEY = 'rowl-dock-v3';
  const LAYOUT_KEY_V2 = 'rowl-dock-v2';
  const MOBILE_STRIP_KEY = 'rowl-dock-mobile-v1';
  const DK_MIN_W = 280;
  const DK_MIN_H = 200;
  const DK_MAIN_MIN_W = 440;
  const DK_BUYUK_PANELLER = ['karakterler', 'karakter', 'varliklar', 'oyuncu-arayuzu', 'ceviri', 'betik', 'animasyon', 'nesneler', 'magaza'];
  const PREFS_KEY = 'rowl-prefs-v1';
  const CLOSE_HINT_KEY = 'rowl-close-hint-v1';
  const MIN_PANEL = 280;
  const MODES = ['yaz', 'akis', 'sahne'];
  const MAIN_PANELS = ['yaz', 'akis', 'sahne'];
  const SAYFA_PANELS = ['karakter', 'varliklar', 'animasyon', 'oyuncu-arayuzu', 'oyna'];
  const MAIN_OR_SAYFA = [...MAIN_PANELS, ...SAYFA_PANELS];
  const DEFAULT_WORKSPACES = [
    { id: 'yaz', ad: 'Yaz' },
    { id: 'akis', ad: 'Akış' },
    { id: 'sahne', ad: 'Sahne' },
  ];
  const ZONE_LABELS = {
    left: 'Sola yerleştir',
    right: 'Sağa yerleştir',
    top: 'Üste yerleştir',
    bottom: 'Alta yerleştir',
    center: 'Sekme olarak ekle',
    swap: 'Yer değiştir',
  };

  let dkSeq = 1;
  const dkId = p => p + '-' + (dkSeq++);
  const clone = o => JSON.parse(JSON.stringify(o));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const isReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');

  const mqPhonePortrait = matchMedia('(max-width: 760px)');
  const mqPhoneLandscape = matchMedia('(max-height: 500px) and (orientation: landscape)');
  const mqTablet = matchMedia('(min-width: 761px) and (max-width: 1180px) and (min-height: 501px)');
  const mqTabletPortrait = matchMedia('(min-width: 761px) and (max-width: 1180px) and (orientation: portrait) and (min-height: 501px)');
  const isPhoneLandscape = () => mqPhoneLandscape.matches;
  const isMobile = () => mqPhonePortrait.matches || mqPhoneLandscape.matches;
  const isTablet = () => mqTablet.matches && !mqPhoneLandscape.matches;
  const isTabletPortrait = () => mqTabletPortrait.matches && !mqPhoneLandscape.matches;

  let closeHintShown = false;
  function hasSeenCloseHint() {
    if (closeHintShown) return true;
    try { return localStorage.getItem(CLOSE_HINT_KEY) === '1'; } catch (e) { return false; }
  }
  function markCloseHintSeen() {
    closeHintShown = true;
    try { localStorage.setItem(CLOSE_HINT_KEY, '1'); } catch (e) { }
  }

  /* ---- 1) PANEL KAYDI ---- */
  const PANELS = [];
  const PANEL_MAP = {};
  function registerPanel(def) {
    const p = { closable: true, ...def };
    delete p.kipler;
    PANELS.push(p);
    PANEL_MAP[p.id] = p;
    return p;
  }
  const getPanel = id => PANEL_MAP[id];
  const panelName = (p, mode) => typeof p.ad === 'function' ? p.ad(mode) : p.ad;
  /* D-1: aynı simgeyi paylaşan paneller sekme şeridinde ayırt edilsin diye ikinci simge */
  const PANEL_IKON_AYRIK = { sahne: 'stage', karakter: 'userEdit', 'oyuncu-arayuzu': 'uiPanel', dugum: 'nodes', git: 'commit', 'varlik-mini': 'thumbs', esyalar: 'bag', etkinlik: 'bolt', analitik: 'chart', 'geri-alma': 'undo', surumler: 'tag', ekicerik: 'puzzle', 'konusma-sesi': 'mic', yardimci: 'sparkle', sozluk: 'translate' };
  const panelIcon = (p, mode) => (PANEL_IKON_AYRIK[p.id] && window.ICONS && window.ICONS[PANEL_IKON_AYRIK[p.id]]) ? PANEL_IKON_AYRIK[p.id] : (typeof p.ikon === 'function' ? p.ikon(mode) : p.ikon);
  const panelsForMode = () => PANELS.slice();
  const sayfaDef = id => (typeof window !== 'undefined' && window.SAYFA && window.SAYFA[id]) || null;
  function registerSayfaPanel(id, fallbackAd, fallbackIcon) {
    return registerPanel({
      id,
      ad: () => sayfaDef(id)?.ad || fallbackAd,
      ikon: () => sayfaDef(id)?.ikon || fallbackIcon,
      ciz() {
        const sf = sayfaDef(id);
        if (sf && typeof sf.ciz === 'function') {
          try { return sf.ciz(); } catch (e) { try { console.error('Panel çizilemedi: ' + id, e); } catch (e2) { } return panelEmpty(fallbackIcon, 'Bu panel açılamadı'); }
        }
        return panelEmpty(fallbackIcon, 'Yükleniyor');
      },
    });
  }

  function panelEmpty(icon, text, actionHtml = '') {
    return `<div class="dk-empty">${ic(icon, 24, 'var(--t3)')}<p>${esc(text)}</p>${actionHtml}</div>`;
  }

  /* Yerinde yardım: düğme yalnız TUR.yardimVar(id) doğruysa çizilir. */
  function panelYardimBtn(id) {
    let show = false;
    try { show = !!window.TUR?.yardimVar?.(id); } catch (e) { show = false; }
    if (!show) return '';
    return `<button type="button" class="b ghost panel-yardim" data-a="panelYardim" data-p="${esc(id)}" data-tip="Bu panel nasıl kullanılır" aria-label="Bu panel nasıl kullanılır">?</button>`;
  }
  window.panelYardimBtn = panelYardimBtn;

  /* Bu turdaki paneller — sonraki turda yeni paneller tek registerPanel({...}) satırıyla eklenir */
  /* Sahneler ağacı: q doluysa kapalı bölümlerdeki eşleşmeler de gösterilir */
  function treeHtml(q) {
    q = String(q || '').trim().toLocaleLowerCase('tr');
    const r = reach(); let hic = 0;
    const body = S.chapters.map(c => {
      const hepsi = (c.scenes || []).filter(s => S.scenes[s]);
      const adEsles = q && c.name.toLocaleLowerCase('tr').includes(q);
      const liste = q ? (adEsles ? hepsi : hepsi.filter(s => S.scenes[s].title.toLocaleLowerCase('tr').includes(q))) : hepsi;
      if (q && !liste.length) return '';
      hic += liste.length;
      const acik = q ? true : !!U.open[c.id];
      const sayi = q && liste.length !== hepsi.length ? `${liste.length}/${hepsi.length}` : hepsi.length;
      return `<button class="grp" data-a="toggleCh" data-c="${c.id}" aria-expanded="${acik}">${ic(acik ? 'down' : 'chev', 12, 'var(--t3)')}<span class="tree-ad">${esc(c.name)}</span><span class="n num">${sayi}</span><span class="tree-more" role="button" tabindex="0" data-a="chMenu" data-c="${c.id}" aria-label="Bölüm seçenekleri" data-tip="Bölüm seçenekleri">${ic('more', 13)}</span></button>` +
        (acik ? liste.map(sid => {
          const s = S.scenes[sid]; const lost = !r.has(sid);
          return `<button class="row ${U.scene === sid ? 'on' : ''}" draggable="true" data-a="pickScene" data-s="${sid}" data-tip="${lost ? 'Hiçbir yol buraya gelmiyor' : ''}">${ic('image', 13, 'var(--t3)')}<span class="tree-ad" style="flex:1">${esc(s.title)}</span>${sid === S.start ? `<span data-tip="Başlangıç" style="color:var(--acc);flex:none">${ic('flag', 12)}</span>` : ''}${lost ? `<span class="warn" style="flex:none">${ic('warn', 12)}</span>` : ''}<span class="tree-more" role="button" tabindex="0" data-a="sceneMenu" data-s="${sid}" aria-label="Sahne seçenekleri" data-tip="Sahne seçenekleri">${ic('more', 13)}</span></button>`;
        }).join('') : '');
    }).join('');
    return body + (q && !hic ? `<div class="cap" style="padding:18px 8px;text-align:center">“${esc(q)}” ile eşleşen sahne yok</div>` : '');
  }
  window.treeHtml = treeHtml;

  registerPanel({
    id: 'sahneler',
    ad: 'Sahneler',
    ikon: 'image',
    ciz() {
      const total = Object.keys(S.scenes).length;
      if (!total) return panelEmpty('image', 'Projede henüz sahne yok.', `<button class="b pri" data-a="newScene" data-tur="yeni-sahne">${ic('plus', 13)}Yeni sahne</button>`);
      return `<div class="search" style="margin-top:8px">${ic('search', 13)}<input placeholder="Sahne ara" data-a="noop" value="${esc(U.treeQ || '')}" oninput="filterTree(this.value)" aria-label="Sahne ara"><span class="kbd">Ctrl K</span></div><div class="tree" id="tree" data-tur="sahneler">${treeHtml(U.treeQ)}</div><div class="leftfoot" style="display:flex;gap:6px"><button class="b sec" style="flex:1" data-a="newScene" data-tur="yeni-sahne">${ic('plus', 13)}Yeni sahne</button><button class="b sec" style="flex:1" data-a="newChapter" data-tur="yeni-bolum">${ic('plus', 13)}Yeni bölüm</button></div>`;
    },
  });

  registerPanel({
    id: 'karakterler',
    ad: 'Karakterler',
    ikon: 'person',
    ciz() {
      const entries = Object.entries(S.characters);
      const topBtn = `<div class="dk-char-top"><button class="b pri" style="width:100%" data-a="dockNewChar">${ic('plus', 13)}Yeni karakter</button></div>`;
      if (!entries.length) return topBtn + panelEmpty('person', 'Projede henüz karakter yok.');
      const body = entries.map(([id, c]) => `<div class="row p2-char-row" style="padding-left:8px;min-height:44px;cursor:pointer" data-a="openChar" data-c="${id}" data-char-ctx="${id}"><span style="width:28px;height:28px;border-radius:14px;overflow:hidden;background:var(--rai);display:flex;align-items:center;justify-content:center;color:var(--t3);flex:none">${!c.exprs.length ? ic('person', 14) : exprArt(id, c.exprs[0]?.id, '', { bg: true })}</span><span class="char-dot" style="background:${typeof charColorCss === 'function' && charColorCss(c.color) || 'var(--acc-t)'}" aria-hidden="true"></span><span style="display:flex;flex-direction:column;flex:1;min-width:0"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.name)}</span><span class="sub ${!c.exprs.length ? 'warn' : ''}">${!c.exprs.length ? 'İfade yok' : esc(c.role || `${c.exprs.length} ifade`)}</span></span><span class="char-edit-hint">Düzenle</span><button class="ib p2-row-more" data-a="p2CharMenu" data-c="${id}" aria-label="Karakter seçenekleri">${ic('more', 13)}</button></div>`).join('');
      return `${topBtn}<div class="search" style="margin-top:8px">${ic('search', 13)}<input placeholder="Karakter ara" data-a="noop" oninput="filterChars(this.value)" aria-label="Karakter ara"></div><div class="tree" id="tree-chars">${body}</div>`;
    },
  });

  registerPanel({
    id: 'nesneler',
    ad: 'Nesneler',
    ikon: 'layers',
    ciz() {
      const objs = ensureObjs(U.scene);
      if (!objs.length) return panelEmpty('layers', 'Bu sahnede nesne yok.', `<button class="b pri" data-a="objAdd">${ic('plus', 13)}Nesne ekle</button>`);
      return `<div class="cap" style="padding:8px 12px 4px">${esc(scene().title)} sahnesinde</div>${typeof objTree === 'function' ? objTree() : ''}<div class="leftfoot"><button class="b sec" style="width:100%" data-a="objAdd">${ic('plus', 13)}Nesne ekle</button></div>`;
    },
  });

  registerSayfaPanel('yaz', 'Yaz', 'edit');
  registerSayfaPanel('akis', 'Akış', 'branch');
  registerSayfaPanel('sahne', 'Sahne', 'image');
  registerSayfaPanel('karakter', 'Karakter düzenleyici', 'person');
  registerSayfaPanel('varliklar', 'Varlıklar', 'grid');
  registerSayfaPanel('animasyon', 'Animasyon', 'speed');
  registerSayfaPanel('oyuncu-arayuzu', 'Oyuncu arayüzü', 'layers');
  registerSayfaPanel('oyna', 'Oyna', 'play');

  registerPanel({
    id: 'onizleme',
    ad: 'Önizleme',
    ikon: 'eye',
    ciz() {
      const s = scene();
      if (!s) return panelEmpty('eye', 'Önizlenecek sahne bulunamadı.');
      const blocks = s.blocks || [];
      const lines = sceneLines(U.scene);
      let blk = null;
      let isChoice = false;
      if (U.pvStep != null && blocks[U.pvStep]) {
        blk = blocks[U.pvStep];
        isChoice = blk.t === 'choice';
      } else {
        blk = selBlockInScene(U.scene);
      }
      const lineNum = blk && (blk.t === 'line' || blk.t === 'narr')
        ? lines.indexOf(blk) + 1
        : (U.pvStep != null ? lines.filter(x => blocks.indexOf(x) <= U.pvStep).length : lines.length);
      const speakBlk = blk && blk.t === 'line' ? blk : (lineNum > 0 ? [...lines.slice(0, lineNum)].reverse().find(b => b.t === 'line') : null);
      const objs = ensureObjs(U.scene);
      const charObj = speakBlk ? objs.find(o => o.comps.some(c => c.t === 'karakter' && c.char === speakBlk.who)) : null;
      const showChr = speakBlk && exprHasImg(speakBlk.who, speakBlk.face) && (!charObj || objVisibleAt(charObj, lineNum, U.scene));
      const sc = projectScreen();
      const isPort = sc.h > sc.w;
      const chrW = isPort ? 56 : 26;
      const chrX = isPort ? 50 : (POSX[speakBlk?.pos] || charObj?.x || 50);
      const boxHtml = !blocks.length
        ? `<div class="pvbox">Bu sahnede henüz satır yok. Yaz kipinde ilk satırını ekle.</div>`
        : isChoice
        ? `<div class="pvopts">${blk.options.map((o, i) => `<button class="pvopt" data-a="pvPick" data-i="${i}">${window.ROWL ? ROWL.metin(o.text || 'Seçenek', { b: blk, yer: 'onizleme-secimi', baglantiSpan: true }) : esc(o.text || 'Seçenek')}</button>`).join('')}</div>`
        : `<div class="pvbox">${blk?.t === 'line' ? (S.characters[blk.who] ? `<b${typeof charNameColorStyle === 'function' ? charNameColorStyle(S.characters[blk.who].color) : ''}>${esc(S.characters[blk.who].name)}</b><br>${window.ROWL ? ROWL.metin(blk.text, { b: blk, yer: 'onizleme' }) : esc(blk.text)}` : (window.ROWL ? ROWL.metin(blk.text, { b: blk, yer: 'onizleme' }) : esc(blk.text))) : blk?.t === 'narr' ? `<i>${window.ROWL ? ROWL.metin(blk.text, { b: blk, yer: 'onizleme' }) : esc(blk.text)}</i>` : (window.ROWL ? ROWL.metin(blocks[0]?.text || '', { b: blocks[0], yer: 'onizleme' }) : esc(blocks[0]?.text || ''))}</div>`;
      return `<div class="dk-pv-wrap" data-tur="onizleme">
        <div class="dk-pv-stage">
          <div class="pv" data-a="pvStep" style="cursor:pointer" data-tip="İlerletmek için tıkla">${sceneArt(s)}${showChr ? `<div style="position:absolute;bottom:0;left:${chrX}%;width:${chrW}%;transform:translateX(-50%);${blk && blk.t !== 'line' ? 'filter:brightness(.55)' : ''}">${animHtml(speakBlk.who, speakBlk.face)}</div>` : ''}${boxHtml}${sc.safe ? '<div class="safe-guide safe-mini"></div>' : ''}</div>
        </div>
        <div class="dk-pv-foot"><span class="cap" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.title)}${lineNum ? ` · Satır ${lineNum}/${lines.length}` : ''}</span><div style="display:flex;align-items:center;gap:4px;flex:none">${U.pvStep != null ? `<button class="ib" style="width:24px;height:24px" data-a="pvReset" data-tip="Baştan" aria-label="Baştan">${ic('rewind', 12)}</button>` : ''}<button class="b ghost" style="height:26px;padding:0 8px;gap:5px" data-a="play" data-tip="Tam ekranda oyna|P">${ic('play', 11)}<span>Oyna</span></button></div></div>
      </div>`;
    },
  });

  registerPanel({
    id: 'denetci',
    ad: 'Denetçi',
    ikon: 'sliders',
    ciz(ctx) {
      const html = denetciHtmlForFocus(ctx);
      return html || panelEmpty('sliders', 'Seçili öğenin özellikleri burada görünür.');
    },
  });

  /* ---- 2) DÜZEN AĞACI VE VARSAYILAN YERLEŞİMLER ---- */
  function mkGroup(tabs, active, extra) {
    const clean = [...new Set(tabs.filter(id => PANEL_MAP[id]))];
    const g = { type: 'group', id: dkId('gr'), tabs: clean, active: clean.includes(active) ? active : (clean[0] || null) };
    if (extra) Object.assign(g, extra);
    return g;
  }
  function mkSplit(a, b, axis = 'x', ratio = 0.5) {
    return { type: 'split', id: dkId('sp'), axis, ratio: clamp(ratio, 0.12, 0.88), a, b };
  }

  function defaultRatios() {
    const w = Math.max(900, innerWidth - 16);
    const rLeft = clamp(288 / w, 0.15, 0.28);
    const rest = w * (1 - rLeft);
    const rMid = clamp(1 - 340 / rest, 0.58, 0.78);
    const h = Math.max(560, innerHeight - 80);
    const rMidY = clamp(1 - 212 / h, 0.6, 0.78);
    return { rLeft, rMid, rMidY };
  }

  function wsList() { return (state && Array.isArray(state.workspaces) && state.workspaces.length) ? state.workspaces : DEFAULT_WORKSPACES; }
  function isWorkspace(id) { return !!id && wsList().some(w => w.id === id); }
  function isDefaultWorkspace(id) { return DEFAULT_WORKSPACES.some(w => w.id === id); }
  function mainPanelForWorkspace(wsId) { return MAIN_PANELS.includes(wsId) ? wsId : 'yaz'; }
  function resolveWorkspace(id) { return isWorkspace(id) ? id : (wsList().find(w => w.id === 'yaz')?.id || wsList()[0]?.id || 'yaz'); }
  function buildEmptyLayout() {
    return { tree: mkGroup([], null, { keepEmpty: true }), floats: [], pinned: [], collapsed: { left: null, right: null, bottom: null }, maximized: null, preset: null };
  }

  function buildPresetLayout(presetId, mode) {
    const { rLeft, rMid, rMidY } = defaultRatios();
    const mainId = mainPanelForWorkspace(mode);
    let tree;
    if (presetId === 'oyun-testi') {
      tree = mkSplit(
        mkSplit(
          mkGroup(['onizleme', mainId], 'onizleme'),
          mkGroup(['degiskenler', 'denetci'], 'degiskenler'),
          'x',
          0.72
        ),
        mkGroup(['konsol', 'gecmis', 'kayit'], 'konsol', { collapsible: true }),
        'y',
        0.7
      );
    } else if (presetId === 'sahne-odagi') {
      tree = mkSplit(mkGroup([mainId]), mkGroup(['denetci']), 'x', 0.75);
    } else {
      if (mode === 'akis') {
        const midCol = mkSplit(
          mkGroup([mainId]),
          mkGroup(['konsol', 'sorunlar'], 'konsol', { collapsed: true, collapsible: true }),
          'y',
          rMidY
        );
        tree = mkSplit(
          mkGroup(['sahneler', 'dugum'], 'sahneler'),
          mkSplit(midCol, mkGroup(['denetci', 'onizleme'], 'denetci'), 'x', rMid),
          'x',
          rLeft
        );
      } else if (mode === 'sahne') {
        const midCol = mkSplit(
          mkGroup([mainId]),
          mkGroup(['konsol', 'sorunlar'], 'konsol', { collapsed: true, collapsible: true }),
          'y',
          rMidY
        );
        const rightSide = prefs.playView === 'panel'
          ? mkSplit(mkGroup(['denetci']), mkGroup(['onizleme']), 'y', 0.58)
          : mkGroup(['denetci']);
        tree = mkSplit(
          mkGroup(['nesneler', 'sahneler', 'varliklar'], 'nesneler'),
          mkSplit(midCol, rightSide, 'x', rMid),
          'x',
          rLeft
        );
      } else {
        const midCol = mkSplit(
          mkGroup([mainId]),
          mkGroup(['konsol', 'sorunlar', 'gecmis'], 'konsol', { collapsed: true, collapsible: true }),
          'y',
          rMidY
        );
        tree = mkSplit(
          mkGroup(['sahneler', 'karakterler', 'degiskenler'], 'sahneler'),
          mkSplit(
            midCol,
            mkSplit(mkGroup(['onizleme']), mkGroup(['denetci']), 'y', 0.34),
            'x',
            rMid
          ),
          'x',
          rLeft
        );
      }
    }
    return { tree, floats: [], pinned: [], collapsed: { left: null, right: null, bottom: null }, maximized: null, preset: presetId };
  }

  /* Tablet yerleşimi: masaüstü ağacını bozmadan ayrı tutulur */
  function defaultTabletRail(mode) {
    if (mode === 'sahne') return ['nesneler', 'sahneler', 'varliklar'].filter(id => PANEL_MAP[id]);
    if (mode === 'akis') return ['sahneler', 'dugum'].filter(id => PANEL_MAP[id]);
    return ['sahneler', 'karakterler', 'degiskenler'].filter(id => PANEL_MAP[id]);
  }
  function buildTabletLayout(mode) {
    const rMain = innerWidth < 960 ? 0.58 : 0.65;
    return {
      tree: mkSplit(mkGroup([mainPanelForWorkspace(mode)]), mkGroup(['denetci', 'onizleme'], 'denetci'), 'x', rMain),
      rail: defaultTabletRail(mode),
      floats: [],
      pinned: [],
      collapsed: { left: null, right: null, bottom: null },
      maximized: null,
      preset: 'varsayilan',
    };
  }

  const FACTORY_PRESETS = [
    { id: 'varsayilan', ad: 'Varsayılan', factory: true },
    { id: 'oyun-testi', ad: 'Oyun Testi', factory: true },
    { id: 'sahne-odagi', ad: 'Sahne Odağı', factory: true },
  ];

  /* ---- 3) DURUM VE KALICILIK ---- */
  const prefs = { paper: false, modeHint: false, sameLayout: false, playView: 'inline', newPanel: 'bol', panelGap: 0, panelRadius: 10 };
  let layoutsReady = false;
  const state = {
    workspaces: DEFAULT_WORKSPACES.map(w => ({ ...w })),
    modes: { yaz: null, akis: null, sahne: null },
    shared: null,
    userPresets: [],
  };
  let odakPid = null;
  let lastMainOdak = null;
  const focusByWs = {};
  function ensureLayoutsReady() {
    if (layoutsReady) return;
    layoutsReady = true;
    for (const m of MODES) state.modes[m] = buildPresetLayout('varsayilan', m);
    loadLayouts();
    for (const w of state.workspaces) {
      if (!state.modes[w.id] || !state.modes[w.id].tree) {
        state.modes[w.id] = isDefaultWorkspace(w.id) ? buildPresetLayout('varsayilan', w.id) : buildEmptyLayout();
      }
    }
  }
  const tabletState = {
    modes: { yaz: null, akis: null, sahne: null },
    drawer: { yaz: null, akis: null, sahne: null },
  };
  let floatZ = 20;
  const popouts = new Map(); // panelId -> Window
  const mobileSheet = { yaz: null, akis: null, sahne: null };
  let mobileSheetSnap = 'half';
  let mobileSeciciAcik = false;
  let mobileSeciciEscBagli = false;
  let scrollCache = new Map();
  let motionSnap = null;
  let activeDrag = null;

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (typeof p.paper === 'boolean') prefs.paper = p.paper;
        if (typeof p.modeHint === 'boolean') prefs.modeHint = p.modeHint;
        if (typeof p.sameLayout === 'boolean') prefs.sameLayout = p.sameLayout;
        if (p.playView === 'inline' || p.playView === 'panel') prefs.playView = p.playView;
        if (p.newPanel === 'bol' || p.newPanel === 'sekme') prefs.newPanel = p.newPanel;
        if ([0, 4, 8, 12].includes(Number(p.panelGap))) prefs.panelGap = Number(p.panelGap);
        if ([0, 6, 10].includes(Number(p.panelRadius))) prefs.panelRadius = Number(p.panelRadius);
      }
    } catch (e) { }
    applyPrefs();
  }
  function savePrefs() {
    applyPrefs();
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { }
  }
  function applyPrefs() {
    const r = document.documentElement;
    if (prefs.paper) r.dataset.paper = '1'; else delete r.dataset.paper;
    if (prefs.modeHint) r.dataset.modeHint = '1'; else delete r.dataset.modeHint;
    r.style.setProperty('--dk-gap', prefs.panelGap + 'px');
    r.style.setProperty('--dk-kose', prefs.panelRadius + 'px');
    syncPopoutsTheme();
  }

  function sanitizeWorkspaces(list) {
    if (!Array.isArray(list)) return null;
    const seen = new Set();
    const out = [];
    for (const w of list) {
      if (!w || typeof w.id !== 'string' || !w.id || typeof w.ad !== 'string' || !w.ad.trim()) continue;
      if (seen.has(w.id)) continue;
      seen.add(w.id);
      out.push({ id: w.id, ad: w.ad.trim() });
    }
    return out.length ? out : null;
  }

  function loadLayouts() {
    try {
      let raw = localStorage.getItem(LAYOUT_KEY);
      let migrated = false;
      if (!raw) {
        raw = localStorage.getItem(LAYOUT_KEY_V2);
        if (raw) migrated = true;
      }
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') throw new Error('bad');
      const savedWs = sanitizeWorkspaces(saved.workspaces);
      if (savedWs) state.workspaces = savedWs;
      if (saved.modes && typeof saved.modes === 'object') {
        for (const key of Object.keys(saved.modes)) {
          if (!saved.modes[key] || !saved.modes[key].tree) continue;
          if (/^ca-\d+$/.test(key) && !state.workspaces.some(w => w.id === key)) {
            state.workspaces.push({ id: key, ad: 'Alan ' + key.slice(3) });
          }
          const clean = sanitizeLayout(saved.modes[key], key);
          state.modes[key] = clean.tree ? clean : (isDefaultWorkspace(key) ? buildPresetLayout('varsayilan', key) : buildEmptyLayout());
        }
      }
      if (saved.shared && saved.shared.tree) state.shared = sanitizeLayout(saved.shared, 'yaz');
      if (Array.isArray(saved.userPresets)) {
        state.userPresets = saved.userPresets.filter(x => x && x.id && x.ad && x.layout && x.layout.tree);
      }
      if (migrated) {
        try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(state)); } catch (e) { }
      }
    } catch (e) {
      for (const m of MODES) state.modes[m] = buildPresetLayout('varsayilan', m);
      state.shared = null;
      state.userPresets = [];
    }
  }
  function saveLayouts() {
    if (isTablet() || !layoutsReady) return; // masaüstü yerleşim ağacını koru
    try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(state)); } catch (e) { }
  }

  /* Telefon şeridi masaüstü yerleşiminden ayrı kaydedilir */
  const mobileStripState = { lists: {} };
  let mobileStripLoaded = false;
  function loadMobileStrip() {
    if (mobileStripLoaded) return;
    mobileStripLoaded = true;
    try {
      const raw = localStorage.getItem(MOBILE_STRIP_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object' && saved.lists && typeof saved.lists === 'object') {
        for (const k of Object.keys(saved.lists)) {
          if (Array.isArray(saved.lists[k])) mobileStripState.lists[k] = [...saved.lists[k]];
        }
      }
    } catch (e) { }
  }
  function saveMobileStrip() {
    try { localStorage.setItem(MOBILE_STRIP_KEY, JSON.stringify(mobileStripState)); } catch (e) { }
  }
  function mobileDefaultStrip(ws) {
    return [mainPanelForWorkspace(ws), 'sahneler', 'denetci', 'onizleme']
      .filter((pid, i, a) => pid && PANEL_MAP[pid] && a.indexOf(pid) === i);
  }
  function mobileStripList(ws) {
    loadMobileStrip();
    const mode = resolveWorkspace(ws);
    if (!Array.isArray(mobileStripState.lists[mode])) {
      mobileStripState.lists[mode] = mobileDefaultStrip(mode);
      saveMobileStrip();
    }
    const clean = [...new Set(mobileStripState.lists[mode].filter(pid => PANEL_MAP[pid]))];
    mobileStripState.lists[mode] = clean;
    return clean;
  }
  function mobileStripAdd(ws, pid) {
    const mode = resolveWorkspace(ws);
    const list = mobileStripList(mode);
    if (pid && PANEL_MAP[pid] && !list.includes(pid)) {
      list.push(pid);
      saveMobileStrip();
    }
  }
  function mobileStripRemove(ws, pid) {
    const mode = resolveWorkspace(ws);
    loadMobileStrip();
    if (!Array.isArray(mobileStripState.lists[mode])) return;
    const next = mobileStripState.lists[mode].filter(x => x !== pid);
    if (next.length !== mobileStripState.lists[mode].length) {
      mobileStripState.lists[mode] = next;
      saveMobileStrip();
    }
  }

  function migratePanelId(id, wsId) {
    if (id === 'ana') return mainPanelForWorkspace(wsId || 'yaz');
    return id;
  }

  function sanitizeNode(node, wsId) {
    if (!node || typeof node !== 'object') return null;
    if (node.type === 'group') {
      const mapped = Array.isArray(node.tabs) ? node.tabs.map(id => migratePanelId(id, wsId)) : [];
      const tabs = [...new Set(mapped.filter(id => PANEL_MAP[id]))];
      if (!tabs.length && !node.keepEmpty) return null;
      return {
        type: 'group',
        id: node.id || dkId('gr'),
        tabs,
        active: tabs.includes(node.active) ? node.active : (tabs[0] || null),
        ...(node.keepEmpty ? { keepEmpty: true } : {}),
        ...(node.collapsed ? { collapsed: true } : {}),
        ...(node.collapsible ? { collapsible: true } : {}),
      };
    }
    if (node.type === 'split') {
      const a = sanitizeNode(node.a, wsId), b = sanitizeNode(node.b, wsId);
      if (!a) return b;
      if (!b) return a;
      return { type: 'split', id: node.id || dkId('sp'), axis: node.axis === 'y' ? 'y' : 'x', ratio: clamp(Number(node.ratio) || 0.5, 0.12, 0.88), a, b };
    }
    return null;
  }

  function sanitizeLayout(lay, mode) {
    const wsId = mode || 'yaz';
    const out = {
      tree: sanitizeNode(lay.tree, wsId),
      floats: Array.isArray(lay.floats) ? lay.floats.filter(f => f && PANEL_MAP[migratePanelId(f.panel, wsId)]).map(f => {
        const panelId = migratePanelId(f.panel, wsId);
        return {
          id: f.id || dkId('fl'), panel: panelId,
          x: Number(f.x) || 120, y: Number(f.y) || 90,
          w: Math.max(220, Number(f.w) || 340), h: Math.max(180, Number(f.h) || 280),
          z: Number(f.z) || ++floatZ,
        };
      }) : [],
      pinned: Array.isArray(lay.pinned) ? [...new Set(lay.pinned.map(id => migratePanelId(id, wsId)).filter(id => PANEL_MAP[id]))] : [],
      collapsed: lay.collapsed && typeof lay.collapsed === 'object' ? {
        left: lay.collapsed.left || null, right: lay.collapsed.right || null, bottom: lay.collapsed.bottom || null,
      } : { left: null, right: null, bottom: null },
      maximized: lay.maximized || null,
      preset: lay.preset || null,
    };
    if (Array.isArray(lay.rail)) out.rail = [...new Set(lay.rail.map(id => migratePanelId(id, wsId)).filter(id => PANEL_MAP[id]))];
    ensureTreePresent(out);
    if (out.maximized && !findGroup(out.tree, out.maximized)) out.maximized = null;
    return out;
  }

  function ensureTreePresent(lay) {
    if (!lay) return;
    if (!lay.tree) lay.tree = mkGroup([], null, { keepEmpty: true });
  }

  function curMode() { return resolveWorkspace(typeof U !== 'undefined' ? U.view : 'yaz'); }
  function curLayout(mode = curMode()) {
    ensureLayoutsReady();
    const ws = resolveWorkspace(mode);
    if (isTablet()) {
      if (!tabletState.modes[ws]) tabletState.modes[ws] = buildTabletLayout(ws);
      ensureTreePresent(tabletState.modes[ws]);
      return tabletState.modes[ws];
    }
    if (prefs.sameLayout) {
      if (!state.shared) state.shared = clone(state.modes[ws] || buildPresetLayout('varsayilan', ws));
      ensureTreePresent(state.shared);
      return state.shared;
    }
    if (!state.modes[ws]) state.modes[ws] = isDefaultWorkspace(ws) ? buildPresetLayout('varsayilan', ws) : buildEmptyLayout();
    ensureTreePresent(state.modes[ws]);
    return state.modes[ws];
  }
  function setCurLayout(next, mode = curMode()) {
    ensureLayoutsReady();
    const ws = resolveWorkspace(mode);
    if (isTablet()) {
      tabletState.modes[ws] = next;
      return;
    }
    if (prefs.sameLayout) state.shared = next;
    else state.modes[ws] = next;
    saveLayouts();
  }
  function isNodeCollapsed(node) {
    if (!node) return false;
    if (node.type === 'group') return !!node.collapsed;
    return isNodeCollapsed(node.a) && isNodeCollapsed(node.b);
  }

  /* ---- 4) AĞAÇ İŞLEMLERİ ---- */
  function walkTree(node, fn) {
    if (!node) return;
    fn(node);
    if (node.type === 'split') { walkTree(node.a, fn); walkTree(node.b, fn); }
  }
  function allGroups(node, out = []) {
    if (!node) return out;
    if (node.type === 'group') out.push(node);
    else { allGroups(node.a, out); allGroups(node.b, out); }
    return out;
  }
  function allDockedPanels(node) {
    const out = [];
    allGroups(node).forEach(g => g.tabs.forEach(t => out.push(t)));
    return out;
  }
  function treeContains(node, pid) {
    if (!node) return false;
    if (node.type === 'group') return node.tabs.includes(pid);
    return treeContains(node.a, pid) || treeContains(node.b, pid);
  }
  function treeContainsMain(node) { return MAIN_PANELS.some(pid => treeContains(node, pid)); }
  function ancestorChain(node, gid, chain = []) {
    if (!node || node.type === 'group') return node && node.id === gid ? chain : null;
    const left = ancestorChain(node.a, gid, [...chain, { split: node, side: 'a' }]);
    if (left) return left;
    return ancestorChain(node.b, gid, [...chain, { split: node, side: 'b' }]);
  }
  function replaceGroupNode(node, gid, repl) {
    if (!node) return node;
    if (node.type === 'group') return node.id === gid ? repl : node;
    return { ...node, a: replaceGroupNode(node.a, gid, repl), b: replaceGroupNode(node.b, gid, repl) };
  }
  function swapGroupsInTree(tree, gidA, gidB) {
    const a = findGroup(tree, gidA), b = findGroup(tree, gidB);
    if (!a || !b || gidA === gidB) return tree;
    const ca = clone(a), cb = clone(b);
    const rec = n => {
      if (n.type === 'group') {
        if (n.id === gidA) return cb;
        if (n.id === gidB) return ca;
        return n;
      }
      return { ...n, a: rec(n.a), b: rec(n.b) };
    };
    return rec(tree);
  }
  function removeGroupNodeFromTree(tree, gid) {
    const rec = n => {
      if (!n) return null;
      if (n.type === 'group') return n.id === gid ? null : n;
      const a = rec(n.a), b = rec(n.b);
      if (!a) return b;
      if (!b) return a;
      return { ...n, a, b };
    };
    return rec(tree);
  }
  function findGroup(node, gid) {
    if (!node) return null;
    if (node.type === 'group') return node.id === gid ? node : null;
    return findGroup(node.a, gid) || findGroup(node.b, gid);
  }
  function findPanelGroup(node, pid) {
    if (!node) return null;
    if (node.type === 'group') return node.tabs.includes(pid) ? node : null;
    return findPanelGroup(node.a, pid) || findPanelGroup(node.b, pid);
  }
  function isPanelOpen(lay, pid) {
    return treeContains(lay.tree, pid)
      || (Array.isArray(lay.rail) && lay.rail.includes(pid))
      || lay.floats.some(f => f.panel === pid)
      || popouts.has(pid);
  }
  function isPinned(lay, pid) { return lay.pinned.includes(pid); }

  function focusPid() {
    try { if (typeof U !== 'undefined' && U.odak) return U.odak; } catch (e) { }
    return odakPid;
  }
  function denetciCandidateFor(ctx) {
    const ws = (ctx && ctx.mode) || curMode();
    let lay = null;
    try { lay = curLayout(ws); } catch (e) { lay = null; }
    const openHere = pid => !pid || !lay || isPanelOpen(lay, pid);
    const hasDenetci = pid => {
      if (!pid || pid === 'denetci') return false;
      const sf = sayfaDef(pid);
      if (sf && typeof sf.denetci === 'function') return true;
      return MAIN_PANELS.includes(pid);
    };
    const focused = focusPid();
    if (hasDenetci(focused) && openHere(focused)) return focused;
    if (hasDenetci(lastMainOdak) && openHere(lastMainOdak)) return lastMainOdak;
    const mainId = mainPanelForWorkspace(ws);
    if (lay && isPanelOpen(lay, mainId)) return mainId;
    const firstMain = MAIN_PANELS.find(pid => lay && isPanelOpen(lay, pid));
    if (firstMain) return firstMain;
    if (hasDenetci(focused)) return focused;
    if (hasDenetci(lastMainOdak)) return lastMainOdak;
    return mainId;
  }
  function denetciHtmlForPanel(pid, ctx) {
    if (!pid) return '';
    const sf = sayfaDef(pid);
    if (sf && typeof sf.denetci === 'function') {
      try { const h = sf.denetci(); if (h) return h; } catch (e) { }
    }
    if (pid === 'yaz' && typeof inspector === 'function') { try { return inspector(); } catch (e) { } }
    if (pid === 'akis' && typeof akisInsp === 'function') { try { return akisInsp(); } catch (e) { } }
    if (pid === 'sahne' && typeof sahneInsp === 'function') { try { return sahneInsp(); } catch (e) { } }
    if (ctx && typeof ctx.inspHtml === 'string' && ctx.inspHtml && ctx.mode === pid) return ctx.inspHtml;
    return '';
  }
  function denetciHtmlForFocus(ctx) {
    const cand = denetciCandidateFor(ctx);
    const html = denetciHtmlForPanel(cand, ctx);
    if (html) return html;
    if (ctx && ctx.refreshing && ctx.inspHtml) return ctx.inspHtml;
    return '';
  }
  function focusedMainPanel(wsId) {
    const ws = wsId || curMode();
    let lay = null;
    try { lay = curLayout(ws); } catch (e) { }
    const inLay = pid => MAIN_PANELS.includes(pid) && (!lay || isPanelOpen(lay, pid));
    const f = focusPid();
    if (inLay(f)) return f;
    if (inLay(lastMainOdak)) return lastMainOdak;
    const mainId = mainPanelForWorkspace(ws);
    if (inLay(mainId)) return mainId;
    const first = MAIN_PANELS.find(pid => inLay(pid));
    return first || mainId;
  }
  function currentMidPanelId() {
    const f = focusPid();
    if (MAIN_PANELS.includes(f)) return f;
    if (MAIN_PANELS.includes(lastMainOdak)) return lastMainOdak;
    return null;
  }
  function syncFocusDom() {
    const f = focusPid();
    $$('.dk-group').forEach(el => {
      const lay = curLayout();
      const g = findGroup(lay.tree, el.dataset.gid);
      const active = g ? (g.tabs.includes(g.active) ? g.active : g.tabs[0]) : null;
      el.classList.toggle('dk-odakli', !!f && active === f);
    });
    $$('.dk-float').forEach(el => el.classList.toggle('dk-odakli', el.dataset.fpanel === f));
  }
  function setFocus(pid, opts = {}) {
    if (!pid || !getPanel(pid)) return;
    const prevCand = denetciCandidateFor(DOCK.ctx || { mode: curMode() });
    odakPid = pid;
    try { if (typeof U !== 'undefined') U.odak = pid; } catch (e) { }
    if (MAIN_OR_SAYFA.includes(pid)) lastMainOdak = pid;
    try { focusByWs[curMode()] = pid; } catch (e) { }
    syncFocusDom();
    if (opts.noRefresh) return;
    refreshActionBar();
    const nextCand = denetciCandidateFor(DOCK.ctx || { mode: curMode() });
    if (pid !== 'denetci' && nextCand !== prevCand && panelGorunurSafe('denetci')) refreshPanels(['denetci']);
  }
  function panelGorunurSafe(pid) {
    try { return panelGorunur(pid); } catch (e) { return false; }
  }
  function panelGorunur(pid) {
    if (!pid || !isWorkspace(typeof U !== 'undefined' ? U.view : '')) return false;
    const ws = curMode();
    const lay = curLayout(ws);
    if (isMobile()) return mobileSelectedPanel(ws, lay) === pid;
    if (lay.floats.some(fl => fl.panel === pid)) return true;
    if (isTablet() && tabletState.drawer[ws] === pid) return true;
    const grp = findPanelGroup(lay.tree, pid);
    if (!grp) return false;
    if (grp.collapsed) return false;
    if (lay.maximized && lay.maximized !== grp.id) return false;
    const active = grp.tabs.includes(grp.active) ? grp.active : grp.tabs[0];
    return active === pid;
  }
  function mobileSelectedPanel(ws, lay) {
    const mode = resolveWorkspace(ws);
    const l = lay || curLayout(mode);
    const list = mobilePanelList(l, mode);
    const sel = mobileSheet[mode];
    if (sel && list.includes(sel)) return sel;
    const mainId = mainPanelForWorkspace(mode);
    if (list.includes(mainId)) return mainId;
    return list[0] || null;
  }
  function mobilePanelList(lay, ws) {
    return mobileStripList(resolveWorkspace(ws || curMode())).slice();
  }
  function callSayfaSonra(el) {
    if (!el || !el.dataset) return;
    const pid = el.dataset.dkPanel;
    if (!MAIN_OR_SAYFA.includes(pid)) return;
    const sf = sayfaDef(pid);
    if (sf && typeof sf.sonra === 'function') {
      try { sf.sonra(el); } catch (e) { }
    }
  }
  function callSayfaSonraAll(rootEl) {
    const scope = rootEl || document;
    $$('[data-dk-panel]', scope).forEach(el => callSayfaSonra(el));
  }
  function defaultFocusForLayout(ws, lay) {
    const byWs = focusByWs[ws];
    if (byWs && isPanelOpen(lay, byWs)) return byWs;
    const mainId = mainPanelForWorkspace(ws);
    if (isPanelOpen(lay, mainId)) return mainId;
    const firstMain = MAIN_PANELS.find(pid => isPanelOpen(lay, pid));
    if (firstMain) return firstMain;
    const groups = allGroups(lay.tree).filter(g => g.tabs.length);
    if (groups.length) {
      const g = groups.find(gg => gg.tabs.includes(odakPid)) || groups[0];
      return g.tabs.includes(g.active) ? g.active : g.tabs[0];
    }
    if (lay.floats && lay.floats.length) return lay.floats[lay.floats.length - 1].panel;
    return null;
  }
  function syncInitialFocus(ws, lay) {
    if (isMobile()) {
      const sel = mobileSelectedPanel(ws, lay);
      if (sel) {
        odakPid = sel;
        try { if (typeof U !== 'undefined') U.odak = sel; } catch (e) { }
        if (MAIN_OR_SAYFA.includes(sel)) lastMainOdak = sel;
        focusByWs[ws] = sel;
      }
      return sel;
    }
    const f = focusPid();
    if (f && isPanelOpen(lay, f)) {
      if (MAIN_OR_SAYFA.includes(f)) lastMainOdak = f;
      return f;
    }
    const cand = defaultFocusForLayout(ws, lay);
    if (cand) {
      odakPid = cand;
      try { if (typeof U !== 'undefined') U.odak = cand; } catch (e) { }
      if (MAIN_OR_SAYFA.includes(cand)) lastMainOdak = cand;
      focusByWs[ws] = cand;
    }
    return cand;
  }

  function mapTree(node, fn) {
    if (!node) return null;
    if (node.type === 'group') return fn(node);
    const a = mapTree(node.a, fn), b = mapTree(node.b, fn);
    if (!a) return b;
    if (!b) return a;
    return { ...node, a, b };
  }
  function removePanelFromTree(tree, pid) {
    return mapTree(tree, g => {
      if (!g.tabs.includes(pid)) return g;
      const tabs = g.tabs.filter(x => x !== pid);
      if (!tabs.length) return null;
      const active = g.active === pid ? tabs[Math.min(g.tabs.indexOf(pid), tabs.length - 1)] : g.active;
      return { ...g, tabs, active };
    });
  }
  function removeGroupFromTree(tree, gid) {
    return mapTree(tree, g => g.id === gid ? null : g);
  }
  function removePanelEverywhere(lay, pid) {
    lay.tree = removePanelFromTree(lay.tree, pid);
    if (Array.isArray(lay.rail)) lay.rail = lay.rail.filter(x => x !== pid);
    if (tabletState.drawer[curMode()] === pid) tabletState.drawer[curMode()] = null;
    lay.floats = lay.floats.filter(f => f.panel !== pid);
    if (popouts.has(pid)) closePopoutOnly(pid);
    if (lay.maximized && !findGroup(lay.tree, lay.maximized)) lay.maximized = null;
  }
  function insertPanelIntoGroup(tree, pid, targetGid, zone, tabIndex) {
    return mapTree(tree, g => {
      if (g.id !== targetGid) return g;
      if (zone === 'center' || zone === 'tabbar') {
        const tabs = g.tabs.filter(x => x !== pid);
        const idx = typeof tabIndex === 'number' ? clamp(tabIndex, 0, tabs.length) : tabs.length;
        tabs.splice(idx, 0, pid);
        return { type: 'group', id: g.id, tabs, active: pid };
      }
      const ng = mkGroup([pid]);
      const axis = (zone === 'left' || zone === 'right') ? 'x' : 'y';
      const before = (zone === 'left' || zone === 'top');
      return mkSplit(before ? ng : g, before ? g : ng, axis, 0.5);
    });
  }
  function addPanelToGroup(gid, pid) {
    const mode = curMode();
    const lay = curLayout(mode);
    const p = getPanel(pid);
    if (isPinned(lay, pid)) { toast('Sabit panel taşınamaz'); return; }
    captureMotion();
    removePanelEverywhere(lay, pid);
    const g = findGroup(lay.tree, gid);
    if (g) {
      if (!g.tabs.includes(pid)) g.tabs.push(pid);
      g.active = pid;
      g.collapsed = false;
      delete g.keepEmpty;
    } else {
      lay.tree = lay.tree ? mkSplit(lay.tree, mkGroup([pid]), 'x', 0.72) : mkGroup([pid]);
    }
    lay.preset = null;
    if (p && typeof log === 'function') log('Panel açıldı: ' + panelName(p, mode), 'info');
    saveLayouts();
    render();
  }
  function closedPanelMenuItems(gid, mode) {
    const lay = curLayout(mode);
    const closed = panelsForMode(mode).filter(p => !isPanelOpen(lay, p.id));
    if (!closed.length) return [{ label: 'Tüm paneller açık', disabled: true }];
    return closed.map(p => ({
      label: panelName(p, mode),
      icon: panelIcon(p, mode),
      run: () => openPanel(p.id),
    }));
  }
  function dockAtEdge(lay, pid, edge) {
    if (isPinned(lay, pid)) return;
    captureMotion();
    removePanelEverywhere(lay, pid);
    const ng = mkGroup([pid]);
    if (!lay.tree || (lay.tree.type === 'group' && !lay.tree.tabs.length)) {
      lay.tree = ng;
    } else if (edge === 'left') {
      lay.tree = mkSplit(ng, lay.tree, 'x', 0.22);
    } else if (edge === 'right') {
      lay.tree = mkSplit(lay.tree, ng, 'x', 0.74);
    } else if (edge === 'bottom') {
      lay.tree = mkSplit(lay.tree, ng, 'y', 0.72);
    } else if (edge === 'top') {
      lay.tree = mkSplit(ng, lay.tree, 'y', 0.28);
    }
    lay.preset = null;
    saveLayouts();
    render();
  }
  function dockToTarget(lay, pid, targetGid, zone, tabIndex) {
    if (isPinned(lay, pid)) return;
    const srcGrp = findPanelGroup(lay.tree, pid);
    if (srcGrp && srcGrp.id === targetGid && srcGrp.tabs.length === 1 && zone !== 'tabbar') return;
    if (srcGrp && srcGrp.id === targetGid && zone === 'tabbar') {
      const oldIdx = srcGrp.tabs.indexOf(pid);
      let nextIdx = clamp(tabIndex, 0, srcGrp.tabs.length);
      if (oldIdx < nextIdx) nextIdx--;
      if (oldIdx === nextIdx) { srcGrp.active = pid; srcGrp.collapsed = false; saveLayouts(); render(); return; }
      srcGrp.tabs.splice(oldIdx, 1);
      srcGrp.tabs.splice(nextIdx, 0, pid);
      srcGrp.active = pid;
      srcGrp.collapsed = false;
      lay.preset = null;
      saveLayouts();
      render();
      return;
    }
    captureMotion();
    removePanelEverywhere(lay, pid);
    if (!findGroup(lay.tree, targetGid)) {
      lay.tree = lay.tree ? mkSplit(lay.tree, mkGroup([pid]), 'x', 0.7) : mkGroup([pid]);
    } else {
      lay.tree = insertPanelIntoGroup(lay.tree, pid, targetGid, zone, tabIndex);
      const tg = findGroup(lay.tree, targetGid);
      if (tg && (zone === 'center' || zone === 'tabbar')) tg.collapsed = false;
    }
    lay.preset = null;
    saveLayouts();
    render();
  }
  function updateSplitRatio(tree, splitId, ratio) {
    if (!tree || tree.type === 'group') return;
    if (tree.id === splitId) { tree.ratio = clamp(ratio, 0.1, 0.9); return; }
    updateSplitRatio(tree.a, splitId, ratio);
    updateSplitRatio(tree.b, splitId, ratio);
  }

  function swapPanelWithGroupActive(lay, pid, targetGid) {
    const srcGrp = findPanelGroup(lay.tree, pid);
    const tgtGrp = findGroup(lay.tree, targetGid);
    if (!srcGrp || !tgtGrp) return false;
    if (srcGrp.id === tgtGrp.id) {
      srcGrp.active = pid;
      srcGrp.collapsed = false;
      return true;
    }
    const tgtActive = tgtGrp.tabs.includes(tgtGrp.active) ? tgtGrp.active : tgtGrp.tabs[0];
    if (!tgtActive || tgtActive === pid) return true;
    if (isPinned(lay, pid) || isPinned(lay, tgtActive)) { toast('Sabit panel yer değiştirilemez'); return false; }
    const idx = srcGrp.tabs.indexOf(pid);
    srcGrp.tabs.splice(idx, 1, tgtActive);
    if (srcGrp.active === pid) srcGrp.active = tgtActive;
    const tidx = tgtGrp.tabs.indexOf(tgtActive);
    tgtGrp.tabs.splice(tidx, 1, pid);
    tgtGrp.active = pid;
    tgtGrp.collapsed = false;
    return true;
  }

  function moveGroupToTarget(lay, srcGid, targetGid, zone) {
    const srcGrp = findGroup(lay.tree, srcGid);
    const tgtGrp = findGroup(lay.tree, targetGid);
    if (!srcGrp || !tgtGrp || srcGid === targetGid) return false;
    if (zone === 'center' || zone === 'tabbar') {
      srcGrp.tabs.forEach(tid => { if (!tgtGrp.tabs.includes(tid)) tgtGrp.tabs.push(tid); });
      lay.tree = removeGroupNodeFromTree(lay.tree, srcGid) || tgtGrp;
      if (lay.maximized === srcGid) lay.maximized = targetGid;
      return true;
    }
    const srcClone = clone(srcGrp);
    lay.tree = removeGroupNodeFromTree(lay.tree, srcGid);
    if (!lay.tree || !findGroup(lay.tree, targetGid)) { lay.tree = srcClone; return false; }
    const axis = (zone === 'left' || zone === 'right') ? 'x' : 'y';
    const before = (zone === 'left' || zone === 'top');
    lay.tree = replaceGroupNode(lay.tree, targetGid, mkSplit(before ? srcClone : findGroup(lay.tree, targetGid), before ? findGroup(lay.tree, targetGid) : srcClone, axis, 0.5));
    return true;
  }

  function finishSwapDrag(drag) {
    const lay = curLayout();
    captureMotion();
    if (drag.kind === 'group') {
      lay.tree = swapGroupsInTree(lay.tree, drag.gid, drag.target.gid);
      const g = findGroup(lay.tree, drag.gid);
      if (g && g.tabs.length) {
        const ap = g.tabs.includes(g.active) ? g.active : g.tabs[0];
        odakPid = ap;
        try { if (typeof U !== 'undefined') U.odak = ap; } catch (e) { }
      }
    } else if (drag.kind === 'tab') {
      if (!swapPanelWithGroupActive(lay, drag.pid, drag.target.gid)) return;
      odakPid = drag.pid;
      try { if (typeof U !== 'undefined') U.odak = drag.pid; } catch (e) { }
      if (MAIN_OR_SAYFA.includes(drag.pid)) lastMainOdak = drag.pid;
    } else if (drag.kind === 'float') {
      const fl = lay.floats.find(f => f.id === drag.fid);
      const tgtGrp = findGroup(lay.tree, drag.target.gid);
      if (!fl || !tgtGrp) return;
      const tgtActive = tgtGrp.tabs.includes(tgtGrp.active) ? tgtGrp.active : tgtGrp.tabs[0];
      if (!tgtActive) return;
      const tidx = tgtGrp.tabs.indexOf(tgtActive);
      tgtGrp.tabs.splice(tidx, 1, drag.pid);
      tgtGrp.active = drag.pid;
      fl.panel = tgtActive;
      fl.z = ++floatZ;
    }
    lay.preset = null;
    if (lay.maximized && !findGroup(lay.tree, lay.maximized)) lay.maximized = null;
    saveLayouts();
    render();
  }

  /* ---- 5) KENAR GRUPLARI AÇ/KAPA (DURUM ÇUBUĞU) ---- */
  function findEdgeBranch(tree, side) {
    if (!tree || tree.type !== 'split') return null;
    if (side === 'left') {
      if (tree.axis === 'x' && !treeContainsMain(tree.a)) return { splitId: tree.id, branch: 'a', node: tree.a, ratio: tree.ratio };
      return null;
    }
    if (side === 'right') {
      let cur = tree;
      while (cur && cur.type === 'split') {
        if (cur.axis === 'x') {
          if (!treeContainsMain(cur.b)) return { splitId: cur.id, branch: 'b', node: cur.b, ratio: cur.ratio };
          cur = cur.b;
        } else {
          cur = treeContainsMain(cur.a) ? cur.a : cur.b;
        }
      }
      return null;
    }
    if (side === 'bottom') {
      let found = null;
      const walk = n => {
        if (!n || n.type !== 'split' || found) return;
        if (n.axis === 'y' && treeContainsMain(n.a) && !treeContainsMain(n.b)) {
          found = { splitId: n.id, branch: 'b', node: n.b, ratio: n.ratio };
          return;
        }
        walk(n.a); walk(n.b);
      };
      walk(tree);
      return found;
    }
    return null;
  }

  function removeSplitBranch(tree, splitId, branch) {
    if (!tree || tree.type === 'group') return tree;
    if (tree.id === splitId) return branch === 'a' ? tree.b : tree.a;
    return { ...tree, a: removeSplitBranch(tree.a, splitId, branch), b: removeSplitBranch(tree.b, splitId, branch) };
  }

  function isEdgeOpen(lay, side) {
    if (isTablet() && side === 'left' && Array.isArray(lay.rail) && lay.rail.length) {
      return !!tabletState.drawer[curMode()];
    }
    const edge = findEdgeBranch(lay.tree, side);
    return !!edge && !isNodeCollapsed(edge.node);
  }

  function toggleEdge(side) {
    const mode = curMode();
    const lay = curLayout(mode);
    if (isTablet() && side === 'left' && Array.isArray(lay.rail) && lay.rail.length) {
      tabletState.drawer[mode] = tabletState.drawer[mode] ? null : lay.rail[0];
      render();
      return;
    }
    if (lay.maximized) { lay.maximized = null; }
    const edge = findEdgeBranch(lay.tree, side);
    if (edge) {
      if (edge.node.type === 'group' && (edge.node.collapsed || (side === 'bottom' && edge.node.collapsible))) {
        captureMotion();
        edge.node.collapsed = !edge.node.collapsed;
        edge.node.collapsible = true;
        saveLayouts();
        render();
        return;
      }
      const removedPanels = allDockedPanels(edge.node);
      animateExit(removedPanels, () => {
        lay.collapsed[side] = { node: clone(edge.node), ratio: edge.ratio };
        lay.tree = removeSplitBranch(lay.tree, edge.splitId, edge.branch);
        ensureTreePresent(lay);
        lay.preset = null;
        saveLayouts();
        render();
      });
      return;
    }
    captureMotion();
    const saved = lay.collapsed[side];
    if (saved && saved.node) {
      const openNow = new Set([...allDockedPanels(lay.tree), ...(lay.rail || []), ...lay.floats.map(f => f.panel), ...popouts.keys()]);
      const restored = mapTree(clone(saved.node), g => {
        const tabs = g.tabs.filter(id => PANEL_MAP[id] && !openNow.has(id));
        if (!tabs.length) return null;
        return { ...g, tabs, active: tabs.includes(g.active) ? g.active : tabs[0], collapsed: false };
      });
      lay.collapsed[side] = null;
      if (restored) {
        if (side === 'left') lay.tree = mkSplit(restored, lay.tree, 'x', saved.ratio || 0.2);
        else if (side === 'right') lay.tree = mkSplit(lay.tree, restored, 'x', saved.ratio || 0.74);
        else lay.tree = mkSplit(lay.tree, restored, 'y', saved.ratio || 0.74);
        lay.preset = null;
        saveLayouts();
        render();
        return;
      }
    }
    const prefOrder = side === 'left'
      ? (mode === 'sahne' ? ['nesneler', 'sahneler', 'varliklar', 'karakterler'] : ['sahneler', 'karakterler', 'degiskenler', 'dugum'])
      : side === 'right'
        ? ['denetci', 'onizleme', 'degiskenler']
        : ['konsol', 'sorunlar', 'gecmis', 'kayit', 'onizleme'];
    const closed = prefOrder.find(id => PANEL_MAP[id] && !isPanelOpen(lay, id));
    const ng = closed ? mkGroup([closed], closed, side === 'bottom' ? { collapsible: true } : null) : mkGroup([], null, { keepEmpty: true });
    if (side === 'left') lay.tree = mkSplit(ng, lay.tree, 'x', 0.2);
    else if (side === 'right') lay.tree = mkSplit(lay.tree, ng, 'x', 0.74);
    else lay.tree = mkSplit(lay.tree, ng, 'y', 0.74);
    lay.preset = null;
    saveLayouts();
    render();
  }

  /* ---- 6) PANEL AÇ / KAPAT / YÜZDÜR / BAĞIMSIZ PENCERE / BÜYÜT / SABİTLE / DARALT ---- */
  function toggleGroupCollapse(gid) {
    const lay = curLayout();
    const grp = findGroup(lay.tree, gid);
    if (!grp) return;
    if (!grp.collapsed && allGroups(lay.tree).length <= 1) return;
    captureMotion();
    if (lay.maximized === gid) lay.maximized = null;
    grp.collapsed = !grp.collapsed;
    grp.collapsible = true;
    saveLayouts();
    render();
  }

  function targetGroupForInsert(lay, wsId) {
    const groups = allGroups(lay.tree).filter(g => g.tabs.length);
    if (!groups.length) return allGroups(lay.tree)[0] || null;
    const byFocus = focusByWs[wsId] && findPanelGroup(lay.tree, focusByWs[wsId]);
    if (byFocus && byFocus.tabs.length) return byFocus;
    const focused = focusPid() && findPanelGroup(lay.tree, focusPid());
    if (focused && focused.tabs.length) return focused;
    const mainGrp = findPanelGroup(lay.tree, mainPanelForWorkspace(wsId));
    if (mainGrp && mainGrp.tabs.length) return mainGrp;
    let best = groups[0], bestArea = -1;
    for (const g of groups) {
      const el = document.querySelector(`.dk-group[data-gid="${g.id}"]`);
      if (el) {
        const r = el.getBoundingClientRect();
        const area = r.width * r.height;
        if (area > bestArea) { bestArea = area; best = g; }
      }
    }
    return best;
  }

  function groupRectsForLayout(lay) {
    const rects = {};
    allGroups(lay.tree).forEach(g => {
      const el = document.querySelector(`.dk-group[data-gid="${g.id}"]`);
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) rects[g.id] = { width: r.width, height: r.height };
      }
    });
    const rootEl = document.querySelector('#dk-root');
    const walk = (node, rect) => {
      if (!node || !rect) return;
      if (node.type === 'group') {
        if (!rects[node.id]) rects[node.id] = { width: rect.width, height: rect.height };
        return;
      }
      const ratio = clamp(Number(node.ratio) || 0.5, 0.1, 0.9);
      if (node.axis === 'x') {
        walk(node.a, { width: rect.width * ratio, height: rect.height });
        walk(node.b, { width: rect.width * (1 - ratio), height: rect.height });
      } else {
        walk(node.a, { width: rect.width, height: rect.height * ratio });
        walk(node.b, { width: rect.width, height: rect.height * (1 - ratio) });
      }
    };
    walk(lay.tree, {
      width: rootEl ? rootEl.clientWidth : innerWidth,
      height: rootEl ? rootEl.clientHeight : innerHeight,
    });
    return rects;
  }

  function insertPanelSplitting(lay, pid, wsId) {
    const emptyGrp = allGroups(lay.tree).find(g => !g.tabs.length);
    if (emptyGrp) {
      emptyGrp.tabs = [pid];
      emptyGrp.active = pid;
      emptyGrp.collapsed = false;
      delete emptyGrp.keepEmpty;
      return emptyGrp;
    }
    const groups = allGroups(lay.tree).filter(g => g.tabs.length);
    if (!groups.length) {
      lay.tree = mkGroup([pid]);
      return lay.tree;
    }
    const rects = groupRectsForLayout(lay);
    const anaGrupMu = g => g.tabs.some(t => MAIN_PANELS.includes(t));
    const gorunurSayi = groups.filter(g => !g.collapsed).length;
    const rootEl0 = document.querySelector('#dk-root');
    const kokY = rootEl0 ? rootEl0.clientHeight : innerHeight;
    const buyuk = DK_BUYUK_PANELLER.includes(pid);
    /* Büyük içerikli panel: yeterince geniş/yüksek, ana olmayan bir grup varsa onda sekme olarak aç */
    if (buyuk) {
      let sekmeHedef = null, sekmeAlan = -1;
      for (const g of groups) {
        if (g.collapsed || anaGrupMu(g)) continue;
        const sz = rects[g.id];
        if (!sz || sz.width < 480 || sz.height < 240) continue;
        const alan = sz.width * sz.height;
        if (alan > sekmeAlan) { sekmeAlan = alan; sekmeHedef = g; }
      }
      if (sekmeHedef) {
        if (!sekmeHedef.tabs.includes(pid)) sekmeHedef.tabs.push(pid);
        sekmeHedef.active = pid;
        sekmeHedef.collapsed = false;
        delete sekmeHedef.keepEmpty;
        return sekmeHedef;
      }
    }
    let best = null;
    if (gorunurSayi < 5) {
      for (const g of groups) {
        if (g.collapsed) continue;
        const sz = rects[g.id];
        if (!sz) continue;
        const minW = (anaGrupMu(g) || MAIN_PANELS.includes(pid)) ? DK_MAIN_MIN_W : DK_MIN_W;
        const eksenler = sz.width >= sz.height ? ['x', 'y'] : ['y', 'x'];
        let axis = null;
        for (const ax of eksenler) {
          const fits = ax === 'x'
            ? ((sz.width - 6) / 2 >= minW && sz.height >= DK_MIN_H)
            : ((sz.height - 6) / 2 >= DK_MIN_H && sz.width >= minW);
          if (fits) { axis = ax; break; }
        }
        if (!axis) continue;
        /* Yaz (ana) grup dikeyde bölünürken ~%40 altına düşmesin */
        if (axis === 'y' && anaGrupMu(g) && (sz.height - 6) * 0.5 < kokY * 0.4) continue;
        const area = sz.width * sz.height;
        if (!best || area > best.area) best = { g, axis, area };
      }
    }
    if (best) {
      const ng = mkGroup([pid]);
      const oran = (buyuk && best.axis === 'y' && anaGrupMu(best.g)) ? 0.46 : 0.5;
      lay.tree = mapTree(lay.tree, g => g.id === best.g.id ? mkSplit(g, ng, best.axis, oran) : g);
      return ng;
    }
    let target = null;
    let enGenis = -1;
    for (const g of groups) {
      if (anaGrupMu(g) || g.collapsed) continue;
      const w = rects[g.id] ? rects[g.id].width : 0;
      if (w > enGenis) { enGenis = w; target = g; }
    }
    if (!target) target = targetGroupForInsert(lay, wsId);
    if (target && anaGrupMu(target)) target = groups.find(g => !anaGrupMu(g)) || target;
    if (!target) target = groups[0];
    if (target) {
      if (!target.tabs.includes(pid)) target.tabs.push(pid);
      target.active = pid;
      target.collapsed = false;
      delete target.keepEmpty;
      return target;
    }
    lay.tree = mkGroup([pid]);
    return lay.tree;
  }

  function placeClosedPanel(lay, pid) {
    const leftPanels = ['sahneler', 'karakterler', 'nesneler', 'varliklar', 'dugum', 'degiskenler', 'karakter', 'animasyon', 'oyuncu-arayuzu'];
    const bottomPanels = ['konsol', 'sorunlar', 'gecmis', 'kayit'];
    const widePanels = ['betik', 'ceviri', 'magaza', ...MAIN_PANELS, 'oyna'];
    if (isTablet() && leftPanels.includes(pid)) {
      if (!Array.isArray(lay.rail)) lay.rail = [];
      if (!lay.rail.includes(pid)) lay.rail.push(pid);
      tabletState.drawer[curMode()] = pid;
      return;
    }
    const emptyGrp = allGroups(lay.tree).find(g => !g.tabs.length);
    if (emptyGrp) {
      emptyGrp.tabs = [pid];
      emptyGrp.active = pid;
      emptyGrp.collapsed = false;
      delete emptyGrp.keepEmpty;
    } else if (bottomPanels.includes(pid)) {
      const bot = findEdgeBranch(lay.tree, 'bottom');
      if (bot && bot.node.type === 'group') {
        bot.node.tabs.push(pid);
        bot.node.active = pid;
        bot.node.collapsed = false;
      } else {
        lay.tree = mkSplit(lay.tree, mkGroup([pid], pid, { collapsible: true }), 'y', 0.74);
      }
    } else if (widePanels.includes(pid)) {
      const mainGrp = findPanelGroup(lay.tree, mainPanelForWorkspace(curMode())) || targetGroupForInsert(lay, curMode());
      if (mainGrp) {
        mainGrp.tabs.push(pid);
        mainGrp.active = pid;
        mainGrp.collapsed = false;
      } else {
        lay.tree = mkSplit(lay.tree, mkGroup([pid]), 'x', 0.65);
      }
    } else if (leftPanels.includes(pid)) {
      const left = findEdgeBranch(lay.tree, 'left');
      if (left && left.node.type === 'group') { left.node.tabs.push(pid); left.node.active = pid; left.node.collapsed = false; }
      else lay.tree = mkSplit(mkGroup([pid]), lay.tree, 'x', 0.2);
    } else {
      const right = findEdgeBranch(lay.tree, 'right');
      if (right && right.node.type === 'group') { right.node.tabs.push(pid); right.node.active = pid; right.node.collapsed = false; }
      else lay.tree = mkSplit(lay.tree, mkGroup([pid]), 'x', 0.74);
    }
  }

  function openPanel(pid, opts = {}) {
    const tamEkran = !!(opts && opts.tamEkran);
    const mode = curMode();
    const lay = curLayout(mode);
    const p = getPanel(pid); if (!p) return;

    if (isMobile()) {
      mobileStripAdd(mode, pid);
      mobileSheet[mode] = pid;
      mobileSheetSnap = 'half';
      odakPid = pid;
      try { if (typeof U !== 'undefined') U.odak = pid; } catch (e) { }
      if (MAIN_OR_SAYFA.includes(pid)) lastMainOdak = pid;
      focusByWs[mode] = pid;
      render();
      return;
    }

    // Tablet sol rayındaysa çekmeceyi aç (tam ekran değilse)
    if (!tamEkran && isTablet() && Array.isArray(lay.rail) && lay.rail.includes(pid)) {
      tabletState.drawer[mode] = pid;
      odakPid = pid;
      try { if (typeof U !== 'undefined') U.odak = pid; } catch (e) { }
      if (MAIN_OR_SAYFA.includes(pid)) lastMainOdak = pid;
      focusByWs[mode] = pid;
      render();
      return;
    }
    // Bağımsız penceredeyse öne getir
    if (popouts.has(pid)) {
      const w = popouts.get(pid);
      if (w && !w.closed) { w.focus(); return; }
      popouts.delete(pid);
    }
    // Yüzen penceredeyse öne getir
    const fl = lay.floats.find(f => f.panel === pid);
    if (fl) {
      if (tamEkran) {
        captureMotion();
        lay.floats = lay.floats.filter(f => f.panel !== pid);
        const ng = insertPanelSplitting(lay, pid, mode);
        const g2 = findPanelGroup(lay.tree, pid);
        if (g2) lay.maximized = g2.id;
      } else {
        fl.z = ++floatZ;
      }
      lay.preset = null;
      odakPid = pid;
      try { if (typeof U !== 'undefined') U.odak = pid; } catch (e) { }
      if (MAIN_OR_SAYFA.includes(pid)) lastMainOdak = pid;
      focusByWs[mode] = pid;
      saveLayouts();
      render();
      return;
    }
    // Yerleşik gruptaysa etkinleştir (daraltılmışsa aç)
    const grp = findPanelGroup(lay.tree, pid);
    if (grp) {
      const wasMax = lay.maximized === grp.id;
      if (lay.maximized && !wasMax) lay.maximized = null;
      if (grp.collapsed) {
        captureMotion();
        grp.collapsed = false;
        if (typeof log === 'function') log('Panel açıldı: ' + panelName(p, mode), 'info');
      }
      grp.active = pid;
      if (tamEkran) lay.maximized = wasMax ? null : grp.id;
      odakPid = pid;
      try { if (typeof U !== 'undefined') U.odak = pid; } catch (e) { }
      if (MAIN_OR_SAYFA.includes(pid)) lastMainOdak = pid;
      focusByWs[mode] = pid;
      saveLayouts();
      render();
      return;
    }
    // Kapalıysa odağı bölerek (ya da ayara göre sekme olarak) yerleştir
    captureMotion();
    removePanelEverywhere(lay, pid);
    if (isTablet() && !tamEkran && ['sahneler', 'karakterler', 'nesneler', 'varliklar', 'dugum', 'degiskenler', 'karakter', 'animasyon', 'oyuncu-arayuzu'].includes(pid)) {
      placeClosedPanel(lay, pid);
    } else if (prefs.newPanel === 'sekme' && !tamEkran) {
      const target = targetGroupForInsert(lay, mode);
      if (target && target.tabs.length) {
        if (!target.tabs.includes(pid)) target.tabs.push(pid);
        target.active = pid;
        target.collapsed = false;
        delete target.keepEmpty;
      } else if (target) {
        target.tabs = [pid];
        target.active = pid;
        delete target.keepEmpty;
      } else {
        lay.tree = mkGroup([pid]);
      }
    } else {
      insertPanelSplitting(lay, pid, mode);
      if (tamEkran) {
        const g2 = findPanelGroup(lay.tree, pid);
        if (g2) lay.maximized = g2.id;
      }
    }
    lay.preset = null;
    if (typeof log === 'function') log('Panel açıldı: ' + panelName(p, mode), 'info');
    odakPid = pid;
    try { if (typeof U !== 'undefined') U.odak = pid; } catch (e) { }
    if (MAIN_OR_SAYFA.includes(pid)) lastMainOdak = pid;
    focusByWs[mode] = pid;
    saveLayouts();
    render();
  }

  function openOrFocusPanel(pid) { return openPanel(pid); }

  function togglePanelFromMenu(pid) {
    const mode = curMode();
    const lay = curLayout(mode);
    const p = getPanel(pid); if (!p) return;

    if (isMobile()) {
      if (!mobilePanelList(lay, mode).includes(pid)) { openPanel(pid); return; }
      if (mobileSheet[mode] !== pid) {
        mobileSheet[mode] = pid; mobileSheetSnap = 'half';
        odakPid = pid;
        try { if (typeof U !== 'undefined') U.odak = pid; } catch (e) { }
        if (MAIN_OR_SAYFA.includes(pid)) lastMainOdak = pid;
        focusByWs[mode] = pid;
        render(); return;
      }
      mobileSheet[mode] = null;
      render();
      return;
    }

    if (!isPanelOpen(lay, pid)) { openOrFocusPanel(pid); return; }
    if (isTablet() && Array.isArray(lay.rail) && lay.rail.includes(pid)) {
      if (tabletState.drawer[mode] !== pid) { tabletState.drawer[mode] = pid; render(); return; }
      closePanel(pid);
      return;
    }
    // Açıksa: daraltılmışsa aç; aktif sekme değilse öne getir; zaten aktifse (ve kapatılabiliyorsa) kapat
    const grp = findPanelGroup(lay.tree, pid);
    if (grp && grp.collapsed) { openOrFocusPanel(pid); return; }
    if (grp && grp.active !== pid) { grp.active = pid; saveLayouts(); render(); return; }
    if (isPinned(lay, pid)) { openPanel(pid); return; }
    closePanel(pid);
  }

  function closePanel(pid) {
    const mode = curMode();
    const lay = curLayout(mode);
    const p = getPanel(pid); if (!p) return;
    if (isPinned(lay, pid)) { toast(`${panelName(p, mode)} sabit; önce sabitlemeyi kaldır`); return; }
    const before = clone(lay);
    const beforeMob = mobileSheet[mode];
    const beforeStrip = isMobile() ? mobileStripList(mode).slice() : null;
    const grp = findPanelGroup(lay.tree, pid);
    const finishClose = () => {
      if (grp && lay.maximized === grp.id && pid === (grp.tabs.includes(grp.active) ? grp.active : grp.tabs[0])) lay.maximized = null;
      if (isMobile()) mobileStripRemove(mode, pid);
      removePanelEverywhere(lay, pid);
      ensureTreePresent(lay);
      if (odakPid === pid) odakPid = null;
      try { if (typeof U !== 'undefined' && U.odak === pid) U.odak = null; } catch (e) { }
      if (mobileSheet[mode] === pid) mobileSheet[mode] = null;
      lay.preset = null;
      if (typeof log === 'function') log('Panel kapatıldı: ' + panelName(p, mode), 'info');
      saveLayouts();
      render();
      toast(`${panelName(p, mode)} kapatıldı`, () => {
        captureMotion();
        setCurLayout(before, mode);
        if (isMobile()) {
          mobileSheet[mode] = beforeMob;
          if (beforeStrip) { mobileStripState.lists[mode] = beforeStrip.slice(); saveMobileStrip(); }
        }
        render();
      });
      if (!hasSeenCloseHint()) {
        markCloseHintSeen();
        toast('Geri açmak için Pencereler menüsü ya da sekme şeridindeki +');
      }
    };
    if (grp && grp.tabs.length === 1 && !lay.maximized && !isMobile()) {
      animateExit([pid], finishClose);
    } else {
      finishClose();
    }
  }

  function floatPanel(pid, pos) {
    const mode = curMode();
    const lay = curLayout(mode);
    if (isPinned(lay, pid)) { toast('Sabit panel yüzen pencere yapılamaz'); return; }
    captureMotion();
    removePanelEverywhere(lay, pid);
    const w = pid === 'onizleme' ? 420 : MAIN_PANELS.includes(pid) ? 620 : 340;
    const h = pid === 'onizleme' ? 300 : MAIN_PANELS.includes(pid) ? 460 : 420;
    const x = clamp((pos?.x ?? (innerWidth / 2 - w / 2)), 16, Math.max(16, innerWidth - w - 16));
    const y = clamp((pos?.y ?? (innerHeight / 2 - h / 2)), 56, Math.max(56, innerHeight - h - 36));
    lay.floats.push({ id: dkId('fl'), panel: pid, x, y, w, h, z: ++floatZ });
    lay.preset = null;
    saveLayouts();
    render();
  }

  function dockBackFloating(pid) {
    const lay = curLayout();
    const fl = lay.floats.find(f => f.panel === pid);
    if (!fl) return;
    captureMotion();
    lay.floats = lay.floats.filter(f => f.panel !== pid);
    const emptyGrp = allGroups(lay.tree).find(g => !g.tabs.length);
    if (emptyGrp) { emptyGrp.tabs = [pid]; emptyGrp.active = pid; delete emptyGrp.keepEmpty; }
    else if (MAIN_PANELS.includes(pid)) lay.tree = mkSplit(mkGroup([pid]), lay.tree, 'x', 0.65);
    else if (pid === 'sahneler' || pid === 'karakterler' || pid === 'nesneler') lay.tree = mkSplit(mkGroup([pid]), lay.tree, 'x', 0.22);
    else lay.tree = mkSplit(lay.tree, mkGroup([pid]), 'x', 0.72);
    lay.preset = null;
    saveLayouts();
    render();
  }

  function splitGroupFromTab(gid, pid, axis) {
    const mode = curMode();
    const lay = curLayout(mode);
    const grp = findGroup(lay.tree, gid); if (!grp) return;
    captureMotion();
    if (grp.tabs.length > 1) {
      if (isPinned(lay, pid)) { toast('Sabit panel bölünerek taşınamaz'); return; }
      grp.tabs = grp.tabs.filter(x => x !== pid);
      if (grp.active === pid) grp.active = grp.tabs[0];
      lay.tree = mapTree(lay.tree, g => g.id === gid ? mkSplit(g, mkGroup([pid]), axis, 0.5) : g);
    } else {
      const closed = panelsForMode(mode).find(p => !isPanelOpen(lay, p.id));
      const ng = closed ? mkGroup([closed.id]) : mkGroup([], null, { keepEmpty: true });
      lay.tree = mapTree(lay.tree, g => g.id === gid ? mkSplit(g, ng, axis, 0.5) : g);
    }
    lay.preset = null;
    saveLayouts();
    render();
  }

  function togglePin(pid) {
    const lay = curLayout();
    const i = lay.pinned.indexOf(pid);
    if (i >= 0) lay.pinned.splice(i, 1); else lay.pinned.push(pid);
    saveLayouts();
    render();
  }

  function toggleMaximize(gid) {
    const lay = curLayout();
    lay.maximized = lay.maximized === gid ? null : gid;
    saveLayouts();
    render();
  }

  /* ---- 7) BAĞIMSIZ TARAYICI PENCERESİ (window.open) ---- */
  function openPopout(pid) {
    const mode = curMode();
    const lay = curLayout(mode);
    const p = getPanel(pid); if (!p) return;
    if (isPinned(lay, pid)) { toast('Sabit panel bağımsız pencerede açılamaz'); return; }
    if (popouts.has(pid)) {
      const ex = popouts.get(pid);
      if (ex && !ex.closed) { ex.focus(); return; }
      popouts.delete(pid);
    }
    let win = null;
    try {
      win = window.open('', 'rowl-panel-' + pid, 'width=440,height=620,resizable=yes,scrollbars=yes');
    } catch (e) { win = null; }
    if (!win || win.closed) {
      floatPanel(pid);
      toast('Bağımsız pencere açılamadı; yüzen pencere olarak açıldı');
      return;
    }
    captureMotion();
    removePanelEverywhere(lay, pid);
    lay.preset = null;
    popouts.set(pid, win);
    initPopoutDoc(win, pid);
    saveLayouts();
    render();
  }

  function initPopoutDoc(win, pid) {
    const mode = curMode();
    const p = getPanel(pid);
    const links = $$('link[rel="stylesheet"]').map(l => `<link rel="stylesheet" href="${esc(l.href)}">`).join('');
    const theme = document.documentElement.dataset.theme || '';
    const paper = prefs.paper ? '1' : '';
    win.document.open();
    win.document.write(`<!DOCTYPE html><html lang="tr" ${theme ? `data-theme="${esc(theme)}"` : ''} ${paper ? 'data-paper="1"' : ''}><head><meta charset="utf-8"><title>Rowl: ${esc(panelName(p, mode))}</title>${links}</head><body class="dk-pop-body"><div class="dk-pop-hd"><span class="dk-pop-t">${ic(panelIcon(p, mode), 14, 'var(--t2)')}<span>${esc(panelName(p, mode))}</span></span>${panelYardimBtn(pid)}<button class="b sec" id="dk-pop-back" style="height:26px;padding:0 10px">${ic('restore', 12)}Ana pencereye yerleştir</button></div><div class="dk-pop-main" id="dk-pop-main"></div></body></html>`);
    win.document.close();
    bridgePopoutGlobals(win);
    win.document.addEventListener('click', e => {
      if (e.target.closest('#dk-pop-back')) { dockBackPopout(pid); return; }
      const t = e.target.closest('[data-a]'); if (!t) return;
      const f = A[t.dataset.a]; if (f) f(t, e);
    });
    win.addEventListener('beforeunload', () => {
      if (win._closing) return;
      popouts.delete(pid);
      const lay = curLayout();
      if (!isPanelOpen(lay, pid)) {
        const emptyGrp = allGroups(lay.tree).find(g => !g.tabs.length);
        if (emptyGrp) { emptyGrp.tabs = [pid]; emptyGrp.active = pid; delete emptyGrp.keepEmpty; }
        else lay.tree = mkSplit(lay.tree, mkGroup([pid]), 'x', 0.72);
        saveLayouts();
      }
      setTimeout(() => render(), 20);
    });
    refreshPopoutContent(pid);
  }

  function bridgePopoutGlobals(win) {
    const names = ['S', 'U', 'A', 'DOCK', 'P2', 'LOGS', 'log', 'setLine', 'objNum', 'objName', 'objVisMode', 'objVisNum', 'compSet', 'compSetS', 'compText', 'compTextS', 'fxSet', 'editFlowNote', 'filterTree', 'filterChars', 'editText', 'editOpt', 'nlKey', 'titleEdit', 'panelYardimBtn', 'charColorCss', 'charNameColorStyle', 'TUR'];
    names.forEach(k => { try { if (window[k] !== undefined) win[k] = window[k]; } catch (e) { } });
  }

  function refreshPopoutContent(pid) {
    const win = popouts.get(pid);
    if (!win || win.closed) { popouts.delete(pid); return; }
    const box = win.document.getElementById('dk-pop-main'); if (!box) return;
    const p = getPanel(pid); if (!p) return;
    const mode = curMode();
    const prevScroll = new Map();
    [...box.querySelectorAll('.doc,.tree,.otree,.insp,.dk-body')].forEach((el, i) => prevScroll.set(i, [el.scrollTop, el.scrollLeft]));
    const ctx = { ...DOCK.ctx, mode, refreshing: true };
    const isMainP = MAIN_PANELS.includes(pid);
    const bodyCls = isMainP ? 'dk-body mid' : 'dk-body';
    box.innerHTML = `<div class="${bodyCls}" ${pid === currentMidPanelId() ? 'id="mid"' : ''} data-dk-panel="${pid}">${p.ciz(ctx)}</div>`;
    const titleEl = win.document.querySelector('.dk-pop-t span');
    if (titleEl) titleEl.textContent = panelName(p, mode);
    [...box.querySelectorAll('.doc,.tree,.otree,.insp,.dk-body')].forEach((el, i) => {
      const sc = prevScroll.get(i); if (sc) { el.scrollTop = sc[0]; el.scrollLeft = sc[1]; }
    });
    const bodyEl = box.querySelector(`[data-dk-panel="${pid}"]`);
    if (bodyEl) callSayfaSonra(bodyEl);
  }

  function syncPopoutsTheme() {
    const theme = document.documentElement.dataset.theme || '';
    for (const [, win] of popouts) {
      if (!win || win.closed) continue;
      if (theme) win.document.documentElement.dataset.theme = theme;
      else delete win.document.documentElement.dataset.theme;
      if (prefs.paper) win.document.documentElement.dataset.paper = '1';
      else delete win.document.documentElement.dataset.paper;
      win.document.documentElement.style.setProperty('--dk-gap', prefs.panelGap + 'px');
      win.document.documentElement.style.setProperty('--dk-kose', prefs.panelRadius + 'px');
    }
  }

  function closePopoutOnly(pid) {
    const win = popouts.get(pid);
    popouts.delete(pid);
    if (win && !win.closed) { win._closing = true; try { win.close(); } catch (e) { } }
  }

  function dockBackPopout(pid) {
    closePopoutOnly(pid);
    const lay = curLayout();
    captureMotion();
    const emptyGrp = allGroups(lay.tree).find(g => !g.tabs.length);
    if (emptyGrp) { emptyGrp.tabs = [pid]; emptyGrp.active = pid; delete emptyGrp.keepEmpty; }
    else lay.tree = mkSplit(lay.tree, mkGroup([pid]), 'x', 0.72);
    saveLayouts();
    render();
  }

  /* ---- 8) HAREKET (workspaceMotion — 180-200ms flex geçişi) ---- */
  function captureMotion() {
    if (isReducedMotion() || isMobile()) { motionSnap = null; return; }
    const root = $('.dk-root'); if (!root) { motionSnap = null; return; }
    const rects = new Map();
    $$('[data-dk-panel]', root).forEach(el => rects.set(el.dataset.dkPanel, el.getBoundingClientRect()));
    motionSnap = { rects, height: root.clientHeight };
  }

  function extentOf(el, before, axis) {
    const boxes = $$('[data-dk-panel]', el).map(p => before.get(p.dataset.dkPanel)).filter(Boolean);
    if (!boxes.length) return 0;
    return axis === 'x'
      ? Math.max(...boxes.map(r => r.right)) - Math.min(...boxes.map(r => r.left))
      : Math.max(...boxes.map(r => r.bottom)) - Math.min(...boxes.map(r => r.top));
  }

  function playEnterMotion() {
    const snap = motionSnap; motionSnap = null;
    if (!snap || isReducedMotion() || isMobile()) return;
    const root = $('.dk-root'); if (!root) return;
    const before = snap.rects;
    $$('.dk-split', root).forEach(sp => {
      const a = sp.children[0], b = sp.children[2], axis = sp.dataset.axis;
      if (!a || !b) return;
      const first = extentOf(a, before, axis), second = extentOf(b, before, axis), total = first + second;
      if (!total) return;
      const target = parseFloat(sp.dataset.ratio);
      const start = clamp(first / total, 0.001, 0.999);
      if (Math.abs(start - target) < 0.002) return;
      a.animate([{ flexGrow: start }, { flexGrow: target }], { duration: 190, easing: 'cubic-bezier(.22,1,.36,1)' });
      b.animate([{ flexGrow: 1 - start }, { flexGrow: 1 - target }], { duration: 190, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
    $$('[data-dk-panel]', root).forEach(el => {
      if (!before.has(el.dataset.dkPanel)) {
        el.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
    });
  }

  function animateExit(removedPanels, done) {
    if (isReducedMotion() || isMobile() || !removedPanels.length) { done(); return; }
    const root = $('.dk-root'); if (!root) { done(); return; }
    const gone = new Set(removedPanels);
    const anims = [];
    $$('[data-dk-panel]', root).forEach(el => {
      if (gone.has(el.dataset.dkPanel)) {
        anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, easing: 'ease-out', fill: 'forwards' }));
      }
    });
    $$('.dk-split', root).forEach(sp => {
      const a = sp.children[0], b = sp.children[2];
      if (!a || !b) return;
      const keeps = el => $$('[data-dk-panel]', el).some(p => !gone.has(p.dataset.dkPanel));
      const hasA = keeps(a), hasB = keeps(b);
      if (hasA === hasB) return;
      const r = parseFloat(sp.dataset.ratio) || 0.5;
      anims.push(a.animate([{ flexGrow: r }, { flexGrow: hasA ? 1 : 0 }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }));
      anims.push(b.animate([{ flexGrow: 1 - r }, { flexGrow: hasB ? 1 : 0 }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }));
    });
    if (!anims.length) { done(); return; }
    setTimeout(() => { anims.forEach(a => a.cancel()); done(); }, 180);
  }

  /* ---- 9) HTML ÇİZİMİ ---- */
  function renderEmptyGroupHtml(gid, mode) {
    const lay = curLayout(mode);
    const cards = panelsForMode(mode).map(p => `<button class="dk-epick" data-a="dkFillEmpty" data-g="${gid}" data-p="${p.id}">${ic(panelIcon(p, mode), 16, 'var(--t2)')}<span>${esc(panelName(p, mode))}</span></button>`).join('');
    const canClose = allGroups(lay.tree).length > 1;
    return `<section class="isl dk-group dk-group-empty" data-gid="${gid}">
      <div class="dk-tabbar" data-gid="${gid}"><span class="cap" style="padding:0 8px">Boş grup</span><button class="ib dk-addtab" data-a="dkAddTab" data-g="${gid}" data-tip="Panel ekle" aria-label="Panel ekle">${ic('plus', 13)}</button><div class="dk-tabbar-sp"></div>${canClose ? `<button class="ib dk-more" data-a="dkCloseEmpty" data-g="${gid}" aria-label="Boş grubu kapat">${ic('close', 13)}</button>` : ''}</div>
      <div class="dk-empty">
        <div style="font-weight:500;color:var(--t1)">Buraya panel aç</div>
        <div class="dk-egrid">${cards}</div>
      </div>
    </section>`;
  }

  function panelBadge(p, mode) {
    if (!p || p.rozet == null) return '';
    const v = typeof p.rozet === 'function' ? p.rozet(mode) : p.rozet;
    return v ? String(v) : '';
  }

  function renderGroupHtml(g, lay, ctx) {
    const mode = ctx.mode;
    if (!g.tabs.length) return renderEmptyGroupHtml(g.id, mode);
    const activeId = g.tabs.includes(g.active) ? g.active : g.tabs[0];
    g.active = activeId;
    const activePanel = getPanel(activeId);
    const isCol = !!g.collapsed && lay.maximized !== g.id;
    const tabsHtml = g.tabs.map(pid => {
      const p = getPanel(pid); if (!p) return '';
      const on = pid === activeId && !isCol;
      const pinned = isPinned(lay, pid);
      const bdg = panelBadge(p, mode);
      return `<button class="dk-tab ${on ? 'on' : ''} ${pinned ? 'pinned' : ''}" role="tab" aria-selected="${on}" data-dk-tab="${pid}" data-gid="${g.id}" data-tip="${esc(panelName(p, mode))}">${ic(panelIcon(p, mode), 13, on ? 'var(--t1)' : 'var(--t3)')}<span class="dk-tlabel">${esc(panelName(p, mode))}</span>${bdg ? `<span class="dk-tbadge num">${esc(bdg)}</span>` : ''}${pinned ? `<span class="dk-pin" data-tip="Sabit">${ic('pin', 11, 'var(--t3)')}</span>` : ''}</button>`;
    }).join('');

    const isMax = lay.maximized === g.id;
    const isMainPanel = MAIN_PANELS.includes(activeId);
    const bodyTag = isMainPanel ? 'main' : 'div';
    const bodyCls = isMainPanel ? 'dk-body mid' : 'dk-body';
    const bodyIdAttr = activeId === currentMidPanelId() ? 'id="mid"' : '';
    const isFocused = activeId === focusPid();
    const content = isCol ? '' : (activePanel ? activePanel.ciz(ctx) : panelEmpty('grid', 'Panel bulunamadı.'));

    return `<section class="isl dk-group ${isMax ? 'dk-max' : ''} ${isCol ? 'dk-collapsed' : ''} ${isFocused ? 'dk-odakli' : ''}" data-gid="${g.id}">
      <div class="dk-tabbar" role="tablist" data-gid="${g.id}">
        <div class="dk-tabs">${tabsHtml}</div>
        <button class="ib dk-ovf" data-a="dkTabOvf" data-g="${g.id}" data-tip="Tüm sekmeler" aria-label="Tüm sekmeler" hidden>${ic('chev', 13)}</button>
        <button class="ib dk-addtab" data-a="dkAddTab" data-g="${g.id}" data-tip="Panel ekle" aria-label="Panel ekle">${ic('plus', 13)}</button>
        <div class="dk-tabbar-sp"></div>
        <div class="dk-tact">
          ${panelYardimBtn(activeId)}
          ${(isCol || g.collapsible) && !isMax ? `<button class="ib dk-more dk-colbtn" data-a="dkToggleCollapse" data-g="${g.id}" data-tip="${isCol ? 'Genişlet' : 'Daralt'}" aria-label="${isCol ? 'Genişlet' : 'Daralt'}"><span style="display:inline-flex;transform:${isCol ? 'rotate(180deg)' : 'none'}">${ic('down', 13)}</span></button>` : ''}
          ${isMax ? `<button class="ib dk-more" data-a="dkUnmax" data-tip="Eski boyuta dön|Esc" aria-label="Eski boyuta dön">${ic('restore', 14)}</button>` : ''}
          <button class="ib dk-more" data-a="dkPanelMenu" data-g="${g.id}" data-p="${activeId}" aria-label="Panel seçenekleri" data-tip="Panel menüsü">${ic('more', 14)}</button>
        </div>
      </div>
      <${bodyTag} class="${bodyCls}" ${bodyIdAttr} data-dk-panel="${activeId}">${content}</${bodyTag}>
    </section>`;
  }

  function renderNodeHtml(node, lay, ctx) {
    if (!node) return '';
    if (node.type === 'group') return renderGroupHtml(node, lay, ctx);
    const r = clamp(node.ratio, 0.1, 0.9);
    const orient = node.axis === 'x' ? 'vertical' : 'horizontal';
    const colA = isNodeCollapsed(node.a);
    const colB = isNodeCollapsed(node.b);
    const oneCol = colA !== colB;
    const styleA = oneCol ? (colA ? 'flex:0 0 auto' : 'flex:1 1 0%') : `flex:${r} 1 0%`;
    const styleB = oneCol ? (colB ? 'flex:0 0 auto' : 'flex:1 1 0%') : `flex:${1 - r} 1 0%`;
    return `<div class="dk-split dk-split-${node.axis}" data-split="${node.id}" data-axis="${node.axis}" data-ratio="${r}">
      <div class="dk-pane ${colA ? 'dk-pane-col' : ''}" style="${styleA}">${renderNodeHtml(node.a, lay, ctx)}</div>
      <div class="dk-resizer dk-resizer-${node.axis} ${oneCol ? 'dk-resizer-off' : ''}" role="separator" tabindex="${oneCol ? '-1' : '0'}" aria-orientation="${orient}" aria-valuenow="${Math.round(r * 100)}" aria-valuemin="10" aria-valuemax="90" aria-label="Panel boyutunu ayarla" data-split="${node.id}" data-axis="${node.axis}"></div>
      <div class="dk-pane ${colB ? 'dk-pane-col' : ''}" style="${styleB}">${renderNodeHtml(node.b, lay, ctx)}</div>
    </div>`;
  }

  function renderFloatsHtml(lay, ctx) {
    if (!lay.floats.length) return '';
    const mode = ctx.mode;
    return `<div class="dk-floats">${lay.floats.map(fl => {
      const p = getPanel(fl.panel); if (!p) return '';
      const bodyTag = MAIN_PANELS.includes(fl.panel) ? 'main' : 'div';
      const bodyCls = MAIN_PANELS.includes(fl.panel) ? 'dk-body mid' : 'dk-body';
      const bodyIdAttr = fl.panel === currentMidPanelId() ? 'id="mid"' : '';
      return `<section class="fl dk-float ${fl.panel === focusPid() ? 'dk-odakli' : ''}" data-fid="${fl.id}" data-fpanel="${fl.panel}" style="left:${fl.x}px;top:${fl.y}px;width:${fl.w}px;height:${fl.h}px;z-index:${fl.z}">
        <div class="dk-fl-hd" data-fdrag="${fl.id}">
          ${ic(panelIcon(p, mode), 13, 'var(--t2)')}
          <span class="dk-fl-title">${esc(panelName(p, mode))}</span>
          ${panelYardimBtn(fl.panel)}
          <button class="ib dk-more" data-a="dkDockBack" data-p="${fl.panel}" data-tip="Yerleştir" aria-label="Yerleştir">${ic('restore', 13)}</button>
          <button class="ib dk-more" data-a="dkCloseFloat" data-p="${fl.panel}" data-tip="Kapat" aria-label="Kapat">${ic('close', 13)}</button>
        </div>
        <${bodyTag} class="${bodyCls}" ${bodyIdAttr} data-dk-panel="${fl.panel}">${p.ciz(ctx)}</${bodyTag}>
        <div class="dk-fl-resize" data-fres="${fl.id}" aria-hidden="true"></div>
      </section>`;
    }).join('')}</div>`;
  }

  function renderTabletRailHtml(lay, ctx) {
    const mode = ctx.mode;
    const rail = Array.isArray(lay.rail) ? lay.rail.filter(id => PANEL_MAP[id]) : [];
    if (!rail.length) return '';
    const openId = tabletState.drawer[mode] && rail.includes(tabletState.drawer[mode]) ? tabletState.drawer[mode] : null;
    const btns = rail.map(pid => {
      const p = getPanel(pid);
      const on = pid === openId;
      return `<button class="dk-rail-btn ${on ? 'on' : ''}" data-a="dkRail" data-p="${pid}" data-tip="${esc(panelName(p, mode))}" aria-label="${esc(panelName(p, mode))}" aria-pressed="${on}">${ic(panelIcon(p, mode), 17, on ? 'var(--acc-t)' : 'var(--t2)')}</button>`;
    }).join('');
    let drawerHtml = '';
    if (openId) {
      const dp = getPanel(openId);
      drawerHtml = `<div class="dk-drawer-bg" data-a="dkCloseDrawer" aria-hidden="true"></div>
        <aside class="fl dk-drawer" role="region" aria-label="${esc(panelName(dp, mode))}">
          <div class="dk-drawer-hd">
            ${ic(panelIcon(dp, mode), 14, 'var(--t2)')}
            <span class="dk-fl-title">${esc(panelName(dp, mode))}</span>
            ${panelYardimBtn(openId)}
            <button class="ib dk-more" data-a="dkDrawerDock" data-p="${openId}" data-tip="Sol kenara yerleştir" aria-label="Sol kenara yerleştir">${ic('panelLeft', 14)}</button>
            <button class="ib dk-more" data-a="dkCloseDrawer" data-tip="Çekmeceyi kapat|Esc" aria-label="Kapat">${ic('close', 14)}</button>
          </div>
          <div class="dk-body" data-dk-panel="${openId}">${dp.ciz(ctx)}</div>
        </aside>`;
    }
    return `<nav class="isl dk-rail" aria-label="Kenar panelleri">${btns}</nav>${drawerHtml}`;
  }

  function getActionBarItems(mode) {
    if (mode === 'yaz' && U.sel?.k === 'block') {
      const [b] = typeof blockById === 'function' ? blockById(U.sel.id) : [null];
      if (b) {
        if (b.t === 'choice') {
          return [
            { id: 'choice-add-opt', icon: 'plus', label: 'Seçenek ekle' },
            { id: 'line-del', icon: 'trash', label: 'Sil', danger: true },
            { id: 'line-more', icon: 'more', label: 'Daha' },
          ];
        }
        return [
          { id: 'line-who', icon: 'person', label: 'Konuşan' },
          { id: 'line-face', icon: 'eye', label: 'İfade', disabled: b.t !== 'line' },
          { id: 'line-fx', icon: 'sliders', label: 'Efekt', disabled: b.t !== 'line' && b.t !== 'narr' },
          { id: 'line-del', icon: 'trash', label: 'Sil', danger: true },
          { id: 'line-more', icon: 'more', label: 'Daha' },
        ];
      }
    }
    if (mode === 'sahne') {
      const playing = !!U.stagePlay;
      return [
        { id: 'obj-add', icon: 'plus', label: 'Nesne ekle', a: 'objAdd' },
        { id: 'stage-toggle', icon: playing ? 'edit' : 'play', label: 'Düzenle/Oyna', a: playing ? 'stageEdit' : 'stagePlay', aria: 'Düzenle/Oyna geçişi' },
        { id: 'play', icon: 'play', label: 'Oyna', a: 'play' },
      ];
    }
    if (mode === 'akis') {
      const nd = typeof U !== 'undefined' && U.akisSecNode && S.scenes[U.akisSecNode] ? U.akisSecNode : null;
      if (nd && isMobile()) {
        return [
          { id: 'nd-open', icon: 'eye', label: 'Aç', a: 'akisNdAc' },
          { id: 'nd-rename', icon: 'edit', label: 'Adlandır', a: 'akisNdAdla', aria: 'Yeniden adlandır' },
          { id: 'nd-start', icon: 'flag', label: 'Başlangıç', a: 'akisNdBasla', disabled: nd === S.start, aria: 'Başlangıç yap' },
          { id: 'nd-del', icon: 'trash', label: 'Sil', a: 'akisNdSil', danger: true, disabled: nd === S.start },
        ];
      }
      return [
        { id: 'new-scene', icon: 'plus', label: 'Sahne ekle', a: 'newScene' },
        { id: 'fit-view', icon: 'fit', label: 'Sığdır', a: 'fitView' },
        { id: 'play', icon: 'play', label: 'Oyna', a: 'play' },
      ];
    }
    return [
      { id: 'add-line', icon: 'talk', label: 'Satır ekle', tur: 'satir-ekle' },
      { id: 'add-choice', icon: 'choice', label: 'Seçim ekle', tur: 'secim-ekle' },
      { id: 'pick-scene', icon: 'image', label: 'Sahne' },
      { id: 'play', icon: 'play', label: 'Oyna' },
    ];
  }

  function actionBarModeFor(mode) {
    const ws = isWorkspace(mode) ? mode : curMode();
    if (isMobile()) {
      const sel = mobileSelectedPanel(ws, curLayout(ws));
      if (MAIN_PANELS.includes(sel)) return sel;
    }
    return focusedMainPanel(ws);
  }

  function renderActionBarInner(mode) {
    const mainMode = actionBarModeFor(mode);
    return getActionBarItems(mainMode).map(it => `<button type="button" class="dk-actbtn ${it.on ? 'on' : ''} ${it.danger ? 'dan' : ''}" data-a="${it.a || 'dkAct'}" data-act="${it.id}" ${it.tur ? `data-tur="${it.tur}"` : ''} ${it.aria ? `aria-label="${esc(it.aria)}"` : ''} ${it.disabled ? 'disabled' : ''}>${ic(it.icon, 16)}<span>${esc(it.label)}</span></button>`).join('');
  }

  /* T1-4: Yaz kipinde satır seçili değilse eylem çubuğu boştur (sahne/akışta kip eylemleri kalır) */
  function actBarBosMu(mode) {
    return actionBarModeFor(mode) === 'yaz' && !(typeof U !== 'undefined' && U.sel && U.sel.k === 'block');
  }

  /* F2 M2-17: telefonda ana olmayan panellerde (Varlıklar, Betik, Çeviri...) Yaz'a ait eylem çubuğu gizlenir */
  function actBarGizliMu(mode) {
    if (!isMobile()) return false;
    try {
      const sel = mobileSelectedPanel(isWorkspace(mode) ? mode : curMode(), curLayout(isWorkspace(mode) ? mode : curMode()));
      return !!sel && !MAIN_PANELS.includes(sel) && !['sahneler', 'denetci', 'onizleme', 'oyna', 'sorunlar'].includes(sel);
    } catch (e) { return false; }
  }

  function renderActionBarHtml(mode, extraCls = '') {
    return `<nav class="dk-actbar ${extraCls} ${actBarBosMu(mode) ? 'dk-actbar-bos' : ''} ${actBarGizliMu(mode) ? 'dk-actbar-gizli' : ''}" id="dk-actbar" aria-label="Hızlı eylemler">${renderActionBarInner(mode)}</nav>`;
  }

  function refreshActionBar() {
    const bar = $('#dk-actbar');
    if (bar && isWorkspace(U.view)) {
      bar.innerHTML = renderActionBarInner(curMode());
      bar.classList.toggle('dk-actbar-bos', actBarBosMu(curMode()));
      bar.classList.toggle('dk-actbar-gizli', actBarGizliMu(curMode()));
    }
  }

  function renderWorkspaceEmptyHtml(mode) {
    const quick = ['yaz', 'akis', 'sahne', 'sahneler', 'denetci', 'onizleme'];
    const btns = quick.filter(id => getPanel(id)).map(id => {
      const pp = getPanel(id);
      return `<button class="b sec" data-a="dkEmptyOpen" data-p="${id}">${ic(panelIcon(pp, mode), 14)}<span>${esc(panelName(pp, mode))}</span></button>`;
    }).join('');
    return `<div class="dk-empty dk-ws-empty"><p>Henüz pencere açmadın. Pencereler menüsünden ya da aşağıdan bir pencere aç.</p><div class="dk-ws-empty-btns">${btns}</div></div>`;
  }

  function renderMobileEmptyHtml() {
    return `<div class="dk-empty dk-ws-empty"><p>Henüz pencere açmadın</p><button class="b sec" data-a="winMenu" data-tur="pencere-ac-bos">Pencere aç</button></div>`;
  }

  function renderMobileHtml(ctx) {
    const mode = ctx.mode;
    const lay = curLayout(mode);
    syncInitialFocus(mode, lay);
    const ids = mobilePanelList(lay, mode);
    if (!ids.includes('oyna') && getPanel('oyna')) ids.push('oyna');
    const panels = ids.map(id => getPanel(id)).filter(Boolean);
    const selectedId = mobileSelectedPanel(mode, lay);
    if (selectedId) mobileSheet[mode] = selectedId;
    const selectedPanel = selectedId ? getPanel(selectedId) : null;
    const tabs = panels.map(pp => {
      const bdg = panelBadge(pp, mode);
      const on = pp.id === selectedId;
      return `<button class="dk-mtab ${on ? 'on' : ''}" role="tab" aria-selected="${on}" data-a="dkMobileTab" data-p="${pp.id}" ${pp.id === 'sorunlar' ? 'data-tur="sorunlar"' : ''}>${ic(panelIcon(pp, mode), 14, on ? 'var(--t1)' : 'var(--t3)')}<span class="dk-msel-name">${esc(panelName(pp, mode))}</span>${bdg ? `<span class="dk-tbadge num">${esc(bdg)}</span>` : ''}${on ? ic('check', 16, 'var(--acc)') : ''}</button>`;
    }).join('');
    const selBadge = selectedPanel ? panelBadge(selectedPanel, mode) : '';
    const seciciAdi = selectedPanel ? panelName(selectedPanel, mode) : 'Panel seç';
    const seciciBtn = `<button type="button" class="dk-msel-btn" data-a="dkMobilePanelSecici" aria-haspopup="dialog" aria-expanded="${mobileSeciciAcik}" aria-label="${selectedPanel ? `Panel seç: ${esc(seciciAdi)}` : 'Panel seç'}">${selectedPanel ? ic(panelIcon(selectedPanel, mode), 16, 'var(--t1)') : ic('grid', 16, 'var(--t1)')}<span class="dk-msel-ad">${esc(seciciAdi)}</span>${selBadge ? `<span class="dk-tbadge num">${esc(selBadge)}</span>` : ''}${ic('down', 14, 'var(--t3)')}</button>`;
    const seciciSayfa = mobileSeciciAcik ? `<div class="dk-msel-bg" data-a="dkMobileSeciciKapat"></div><div class="dk-msel-sheet" role="dialog" aria-label="Panel seç"><div class="dk-msel-grab" aria-hidden="true"></div><div class="dk-msel-list" role="tablist" aria-label="Paneller">${tabs}</div><button type="button" class="dk-msel-add" data-a="dkMobileAddTab"><span>+ Panel ekle</span></button></div>` : '';
    const stageHtml = selectedPanel
      ? (MAIN_PANELS.includes(selectedId)
          ? `<main class="dk-body mid" ${selectedId === currentMidPanelId() ? 'id="mid"' : ''} data-dk-panel="${selectedId}">${selectedPanel.ciz(ctx)}</main>`
          : `<div class="dk-body" data-dk-panel="${selectedId}">${selectedPanel.ciz(ctx)}</div>`)
      : renderMobileEmptyHtml();
    return `<div class="work dk-work dk-mobile ${isPhoneLandscape() ? 'dk-mobile-land' : ''}">
      <div class="dk-mselbar">${seciciBtn}${selectedPanel ? panelYardimBtn(selectedId) : ''}</div>
      <div class="dk-mstage">${stageHtml}</div>
      ${renderActionBarHtml(mode)}
      ${seciciSayfa}
    </div>`;
  }

  function renderWorkspaceHtml(mode, midHtml, inspHtml) {
    const ws = resolveWorkspace(mode);
    DOCK.ctx = { mode: ws, midHtml, inspHtml, refreshing: false };
    if (isMobile()) return renderMobileHtml(DOCK.ctx);
    const lay = curLayout(ws);
    syncInitialFocus(ws, lay);
    const hasDocked = allDockedPanels(lay.tree).length > 0;
    const rootContent = !hasDocked
      ? renderWorkspaceEmptyHtml(ws)
      : (lay.maximized && findGroup(lay.tree, lay.maximized)
        ? renderGroupHtml(findGroup(lay.tree, lay.maximized), lay, DOCK.ctx)
        : renderNodeHtml(lay.tree, lay, DOCK.ctx));
    if (isTablet()) {
      const railHtml = renderTabletRailHtml(lay, DOCK.ctx);
      return `<div class="work dk-work dk-tablet"><div class="dk-tablet-main">${railHtml}<div class="dk-root" id="dk-root">${rootContent}</div></div>${renderActionBarHtml(mode, 'dk-tablet-actbar')}${renderFloatsHtml(lay, DOCK.ctx)}</div>`;
    }
    return `<div class="work dk-work"><div class="dk-root" id="dk-root">${rootContent}</div>${renderFloatsHtml(lay, DOCK.ctx)}</div>`;
  }

  /* ---- 10) KAYDIRMA KORUMA VE KISMİ YENİLEME ---- */
  function saveScroll() {
    scrollCache = new Map();
    $$('[data-dk-panel]').forEach(el => {
      const pid = el.dataset.dkPanel;
      const list = [];
      [el, ...$$('.doc,.tree,.otree,.insp', el)].forEach((sc, i) => {
        if (sc.scrollTop || sc.scrollLeft) list.push([i, sc.scrollTop, sc.scrollLeft]);
      });
      if (list.length) scrollCache.set(pid, list);
    });
  }

  function restoreScroll() {
    $$('[data-dk-panel]').forEach(el => {
      const saved = scrollCache.get(el.dataset.dkPanel);
      if (!saved) return;
      const targets = [el, ...$$('.doc,.tree,.otree,.insp', el)];
      saved.forEach(([i, top, left]) => {
        if (targets[i]) { targets[i].scrollTop = top; targets[i].scrollLeft = left; }
      });
    });
  }

  function refreshPanels(ids) {
    if (!DOCK.ctx) return;
    const mode = curMode();
    const ctx = { ...DOCK.ctx, mode, refreshing: true };
    ids.forEach(pid => {
      const p = getPanel(pid); if (!p) return;
      $$(`[data-dk-panel="${pid}"]`).forEach(el => {
        const sc = [el, ...$$('.doc,.tree,.otree,.insp', el)].map(x => [x.scrollTop, x.scrollLeft]);
        el.innerHTML = p.ciz(ctx);
        [el, ...$$('.doc,.tree,.otree,.insp', el)].forEach((x, i) => { if (sc[i]) { x.scrollTop = sc[i][0]; x.scrollLeft = sc[i][1]; } });
        callSayfaSonra(el);
      });
      if (popouts.has(pid)) refreshPopoutContent(pid);
    });
    if (ids.includes('nesneler') && typeof bindTree === 'function' && $('#otree') && !$('#otree')._dkBound) {
      $('#otree')._dkBound = 1;
      bindTree();
    }
    refreshActionBar();
  }

  /* ---- 10b) TELEFON ALT SAYFA SÜRÜKLEME, BAŞPARMAK KADRANI, KLAVYE HIZLI ŞERİDİ ---- */
  function bindMobileSheet() {
    const hd = $('#dk-msheet-hd'), sh = $('#dk-msheet'), st = $('.dk-mstage');
    if (!hd || !sh || !st) return;
    hd.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button')) return;
      e.preventDefault();
      const ptrId = e.pointerId;
      const startY = e.clientY;
      const startH = sh.getBoundingClientRect().height;
      const maxH = Math.max(200, st.getBoundingClientRect().height - 8);
      let lastY = startY, lastT = performance.now(), vel = 0, curH = startH;
      sh.classList.add('dragging');
      sh.style.height = startH + 'px';
      hd.setPointerCapture(ptrId);
      const onMove = ev => {
        if (ev.pointerId !== ptrId) return;
        const now = performance.now();
        const dt = Math.max(1, now - lastT);
        vel = (ev.clientY - lastY) / dt;
        lastY = ev.clientY; lastT = now;
        curH = clamp(startH + (startY - ev.clientY), 64, maxH);
        sh.style.height = curH + 'px';
      };
      const cleanup = () => {
        sh.classList.remove('dragging');
        sh.style.height = '';
        hd.removeEventListener('pointermove', onMove);
        hd.removeEventListener('pointerup', onUp);
        hd.removeEventListener('pointercancel', onUp);
        try { hd.releasePointerCapture(ptrId); } catch (er) { }
      };
      const onUp = ev => {
        if (ev.pointerId !== ptrId) return;
        cleanup();
        const ratio = curH / maxH;
        if (vel > 0.55 || ratio < 0.26) {
          mobileSheet[curMode()] = null;
          render();
        } else if (vel < -0.55 || ratio > 0.72) {
          mobileSheetSnap = 'full';
          render();
        } else {
          mobileSheetSnap = 'half';
          render();
        }
      };
      hd.addEventListener('pointermove', onMove);
      hd.addEventListener('pointerup', onUp);
      hd.addEventListener('pointercancel', onUp);
    });
  }

  let activeDialClose = null;
  function openThumbDial(opts) {
    if (activeDialClose) activeDialClose(false);
    const min = Number.isFinite(opts.min) ? opts.min : 0;
    const max = Number.isFinite(opts.max) ? opts.max : 100;
    const fine = Number(opts.fine) > 0 ? Number(opts.fine) : 0.1;
    const coarse = Number(opts.coarse) > 0 ? Number(opts.coarse) : Math.max(1, fine * 5);
    const unit = opts.unit || '';
    const label = opts.label || 'Değer';
    let stepMode = 'coarse';
    const acilis = Date.now(); /* F1-5: pointerdown ile açılınca ardından gelen click yeni arka plana düşüp kapatmasın */
    let val = clamp(Number(opts.value) || 0, min, max);
    const curStep = () => stepMode === 'fine' ? fine : coarse;
    const roundStep = v => {
      const s = curStep();
      const dec = String(s).includes('.') ? String(s).split('.')[1].length : 0;
      return Number(clamp(Math.round(v / s) * s, min, max).toFixed(dec));
    };
    const fmt = v => {
      const dec = String(fine).includes('.') ? Math.min(2, String(fine).split('.')[1].length) : 0;
      return Number(v).toFixed(dec).replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
    };

    const bg = document.createElement('div');
    bg.className = 'dk-dial-bg';
    bg.innerHTML = `<div class="fl dk-dial-wrap" role="dialog" aria-label="${esc(label)}">
      <div class="dk-dial-hd">
        <span style="font-weight:600">${esc(label)}</span>
        <div style="display:flex;gap:6px;align-items:center">
          ${opts.onKeyboard ? '<button type="button" class="b ghost" data-dact="kbd" style="height:36px;padding:0 10px">Klavye</button>' : ''}
          <button type="button" class="b pri" data-dact="ok" style="height:36px;padding:0 14px">Tamam</button>
        </div>
      </div>
      <div class="dk-dial-arc" id="dk-dial-arc">
        <svg viewBox="0 0 280 156" width="280" height="156" aria-hidden="true">
          <path class="dk-dial-track" d="M 28 136 A 112 112 0 0 1 252 136" fill="none" stroke="var(--line2)" stroke-width="10" stroke-linecap="round"/>
          <path class="dk-dial-prog" id="dk-dial-prog" d="M 28 136 A 112 112 0 0 1 252 136" fill="none" stroke="var(--acc)" stroke-width="10" stroke-linecap="round"/>
          <g id="dk-dial-ticks"></g>
          <circle id="dk-dial-knob" cx="140" cy="24" r="12" fill="var(--acc)" stroke="var(--ovl)" stroke-width="3"/>
        </svg>
        <div class="dk-dial-val"><span class="num" id="dk-dial-num"></span>${unit ? `<i>${esc(unit)}</i>` : ''}</div>
        <div class="dk-dial-bounds num"><span>${fmt(min)}${esc(unit)}</span><span>${fmt(max)}${esc(unit)}</span></div>
      </div>
      <div class="dk-dial-ctrls">
        <button type="button" class="b sec dk-dial-step" data-dact="dec" aria-label="Azalt">−</button>
        <div class="seg dk-dial-mode" role="radiogroup" aria-label="Adım boyutu">
          <button type="button" class="" data-dstep="fine">İnce (${fine})</button>
          <button type="button" class="on" data-dstep="coarse">Kaba (${coarse})</button>
        </div>
        <button type="button" class="b sec dk-dial-step" data-dact="inc" aria-label="Artır">+</button>
      </div>
    </div>`;
    document.body.append(bg);

    const cx = 140, cy = 136, rad = 112;
    const ticksG = $('#dk-dial-ticks', bg);
    let ticksHtml = '';
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI - (i / 20) * Math.PI;
      const major = i % 5 === 0;
      const r1 = rad - (major ? 16 : 12), r2 = rad - 7;
      ticksHtml += `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy - Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy - Math.sin(a) * r2).toFixed(1)}" stroke="${major ? 'var(--t3)' : 'var(--t4)'}" stroke-width="${major ? 1.6 : 1}" stroke-linecap="round"/>`;
    }
    ticksG.innerHTML = ticksHtml;

    const prog = $('#dk-dial-prog', bg);
    const knob = $('#dk-dial-knob', bg);
    const numEl = $('#dk-dial-num', bg);
    const arcLen = Math.PI * rad;
    prog.style.strokeDasharray = `${arcLen} ${arcLen}`;

    const paint = () => {
      const t = max === min ? 0 : clamp((val - min) / (max - min), 0, 1);
      const ang = Math.PI * (1 - t);
      knob.setAttribute('cx', (cx + Math.cos(ang) * rad).toFixed(1));
      knob.setAttribute('cy', (cy - Math.sin(ang) * rad).toFixed(1));
      prog.style.strokeDashoffset = (arcLen * (1 - t)).toFixed(1);
      numEl.textContent = fmt(val);
      opts.onPreview && opts.onPreview(val);
    };
    paint();

    const arcEl = $('#dk-dial-arc', bg);
    const setFromClient = (clientX, clientY) => {
      const r = arcEl.querySelector('svg').getBoundingClientRect();
      const px = (clientX - r.left) / r.width * 280 - cx;
      const py = cy - (clientY - r.top) / r.height * 156;
      let ang = Math.atan2(Math.max(0, py), px);
      ang = clamp(ang, 0, Math.PI);
      const t = 1 - ang / Math.PI;
      val = roundStep(min + t * (max - min));
      paint();
    };
    arcEl.addEventListener('pointerdown', e => {
      e.preventDefault();
      arcEl.setPointerCapture(e.pointerId);
      setFromClient(e.clientX, e.clientY);
      const onMove = ev => setFromClient(ev.clientX, ev.clientY);
      const onUp = () => {
        arcEl.removeEventListener('pointermove', onMove);
        arcEl.removeEventListener('pointerup', onUp);
        arcEl.removeEventListener('pointercancel', onUp);
      };
      arcEl.addEventListener('pointermove', onMove);
      arcEl.addEventListener('pointerup', onUp);
      arcEl.addEventListener('pointercancel', onUp);
    });

    const close = commit => {
      if (!bg.isConnected) return;
      bg.remove();
      activeDialClose = null;
      if (commit) opts.onCommit && opts.onCommit(val);
    };
    activeDialClose = close;

    bg.onclick = e => {
      if (Date.now() - acilis < 450) return;
      if (e.target === bg) { close(true); return; }
      const stBtn = e.target.closest('[data-dstep]');
      if (stBtn) {
        stepMode = stBtn.dataset.dstep;
        $$('[data-dstep]', bg).forEach(b => b.classList.toggle('on', b.dataset.dstep === stepMode));
        return;
      }
      const act = e.target.closest('[data-dact]')?.dataset.dact;
      if (act === 'ok') close(true);
      else if (act === 'kbd') { close(false); opts.onKeyboard && opts.onKeyboard(); }
      else if (act === 'dec') { val = roundStep(val - curStep()); paint(); }
      else if (act === 'inc') { val = roundStep(val + curStep()); paint(); }
    };
  }

  document.addEventListener('pointerdown', e => {
    const inp = e.target.closest('input[type="number"]');
    if (!inp || inp.disabled || inp._rawKey) return;
    if (!(isMobile() || isTablet() || e.pointerType === 'touch')) return;
    e.preventDefault();
    const nf = inp.closest('.nf');
    const label = inp.dataset.dlabel || nf?.querySelector('span')?.textContent?.trim() || inp.getAttribute('aria-label') || 'Değer';
    const unit = inp.dataset.dunit ?? nf?.querySelector('i')?.textContent?.trim() ?? '';
    const step = parseFloat(inp.step) || 1;
    const min = inp.dataset.dmin !== undefined ? parseFloat(inp.dataset.dmin) : (inp.min !== '' ? parseFloat(inp.min) : 0);
    const max = inp.dataset.dmax !== undefined ? parseFloat(inp.dataset.dmax) : (inp.max !== '' ? parseFloat(inp.max) : Math.max(100, (parseFloat(inp.value) || 0) * 2));
    const fine = inp.dataset.dfine ? parseFloat(inp.dataset.dfine) : step;
    const coarse = inp.dataset.dcoarse ? parseFloat(inp.dataset.dcoarse) : (fine < 1 ? 0.5 : Math.max(5, fine * 5));
    openThumbDial({
      label, unit, min, max, fine, coarse,
      value: parseFloat(inp.value) || 0,
      onPreview: v => { inp.value = v; },
      onCommit: v => { inp.value = v; inp.dispatchEvent(new Event('change', { bubbles: true })); },
      onKeyboard: () => {
        inp._rawKey = true;
        inp.focus();
        inp.select?.();
        inp.addEventListener('blur', () => { inp._rawKey = false; }, { once: true });
      },
    });
  }, true);

  /* Yazarken klavye üstü hızlı ekle şeridi */
  let qbarEl = null;
  let qbarTarget = null;
  let qbarRange = null;
  let qbarHideT = null;

  function isWriteTarget(el) {
    if (!el) return false;
    /* F1-2: yalnız hikâye yazı alanları (Yaz satırları, seçenek metni, "Yazmaya başla" girişi); Lua/eşya/çeviri textarea'ları değil */
    if (el.id === 'nl') return true;
    if (el.isContentEditable && el.closest('.doc') && el.closest('.blk .tx[data-keep]')) return true;
    return false;
  }

  function syncQuickBarPos() {
    if (!qbarEl || !qbarEl.isConnected) return;
    const vv = window.visualViewport;
    const kb = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0;
    const klavyeAcik = document.documentElement.classList.contains('klavye-acik');
    /* F1-1: klavye açıkken şerit klavyenin hemen üstünde (A kipi: 0; B kipi: klavye yüksekliği);
       klavye yokken C-Phone-11: eylem+kıp çubuklarının üstünde */
    const taban = klavyeAcik ? kb : (kb > 40 ? kb : (window.matchMedia && matchMedia('(max-width:760px)').matches ? 120 : 0));
    qbarEl.style.bottom = taban + 'px';
    const qh = klavyeAcik ? qbarEl.offsetHeight : 0;
    document.documentElement.style.setProperty('--qbar-h', qh + 'px');
  }

  /* F1-1: klavye açıkken odaktaki alan şeridin (yoksa görünür alanın) ve kaydırma kabının dışında kalmasın */
  function odakGorunur() {
    if (!document.documentElement.classList.contains('klavye-acik')) return;
    const ae = document.activeElement;
    if (!ae || ae === document.body) return;
    const vv = window.visualViewport;
    const alt = vv ? vv.height + vv.offsetTop : innerHeight;
    const q = qbarEl && qbarEl.isConnected ? qbarEl.getBoundingClientRect() : null;
    const sinir = (q ? Math.min(q.top, alt) : alt) - 6;
    let ust = vv ? vv.offsetTop : 0;
    let kap = ae.parentElement;
    while (kap && kap !== document.body) {
      if (kap.scrollHeight > kap.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(kap).overflowY)) break;
      kap = kap.parentElement;
    }
    if (kap === document.body) kap = null;
    if (kap) ust = Math.max(ust, kap.getBoundingClientRect().top);
    const r = ae.getBoundingClientRect();
    if (r.bottom <= sinir && r.top >= ust) return;
    try { ae.scrollIntoView({ block: 'center' }); } catch (e) { }
    const r2 = ae.getBoundingClientRect();
    if (kap && r2.bottom > sinir) kap.scrollTop += r2.bottom - sinir;
    else if (kap && r2.top < ust) kap.scrollTop -= ust - r2.top;
  }

  /* T1: klavye algılama — html.klavye-acik sınıfı + --vvh değişkeni (style.css/tur.js kullanır) */
  let klavyeAcikOnceki = false;
  /* T4-3: aynı genişlik+yönelimde görülen en büyük vv.height (klavye kapanınca görünüme dönen en büyük değer) */
  let enBuyukYukseklik = 0;
  let enBuyukGenislik = 0;
  let enBuyukYonelim = '';
  function klavyeDurumu() {
    const vv = window.visualViewport;
    if (!vv) return;
    document.documentElement.style.setProperty('--vvh', vv.height + 'px');
    document.documentElement.style.setProperty('--vvt', vv.offsetTop + 'px');
    const kb = innerHeight - vv.height - vv.offsetTop;
    const yonelim = vv.width >= vv.height ? 'landscape' : 'portrait';
    if (vv.width !== enBuyukGenislik || yonelim !== enBuyukYonelim) {
      enBuyukGenislik = vv.width;
      enBuyukYonelim = yonelim;
      enBuyukYukseklik = vv.height;
    } else if (vv.height > enBuyukYukseklik) {
      enBuyukYukseklik = vv.height;
    }
    const ae = document.activeElement;
    const yaziAlani = !!ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || !!ae.isContentEditable);
    const acik = yaziAlani && (kb > 120 || vv.height < enBuyukYukseklik * 0.75 || vv.height < screen.height * 0.6);
    document.documentElement.classList.toggle('klavye-acik', acik);
    if (acik) {
      /* F1-4: klavye açıkken her odak değişiminde (yalnız ilk açılışta değil) alanı görünür tut */
      setTimeout(() => { syncQuickBarPos(); odakGorunur(); }, 60);
    } else document.documentElement.style.setProperty('--qbar-h', '0px');
    klavyeAcikOnceki = acik;
  }

  function insertTextAtSaved(txt) {
    const el = qbarTarget;
    if (!el || !el.isConnected) return;
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const s = el.selectionStart ?? el.value.length, en = el.selectionEnd ?? s;
      el.value = el.value.slice(0, s) + txt + el.value.slice(en);
      el.focus();
      el.selectionStart = el.selectionEnd = s + txt.length;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (el.isContentEditable) {
      el.focus();
      const sel = getSelection();
      if (qbarRange && el.contains(qbarRange.commonAncestorContainer)) {
        sel.removeAllRanges();
        sel.addRange(qbarRange);
      }
      const r = sel.rangeCount ? sel.getRangeAt(0) : null;
      if (r && el.contains(r.commonAncestorContainer)) {
        r.deleteContents();
        const tn = document.createTextNode(txt);
        r.insertNode(tn);
        r.setStartAfter(tn);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
      } else {
        el.textContent += txt;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function showQuickBar(target) {
    if (!(isMobile() || isTabletPortrait())) return;
    if (!isWorkspace(U.view)) return;
    clearTimeout(qbarHideT);
    qbarTarget = target;
    if (!qbarEl) {
      qbarEl = document.createElement('div');
      qbarEl.className = 'fl dk-qbar';
      qbarEl.setAttribute('role', 'toolbar');
      qbarEl.setAttribute('aria-label', 'Hızlı ekle');
      qbarEl.innerHTML = `<div class="dk-qbar-in">
        <button type="button" class="dk-qbtn" data-q="char">${ic('person', 14)}<span>Karakter</span></button>
        <button type="button" class="dk-qbtn" data-q="face">${ic('eye', 14)}<span>İfade</span></button>
        <button type="button" class="dk-qbtn" data-q="choice">${ic('choice', 14)}<span>Seçim</span></button>
        <button type="button" class="dk-qbtn" data-q="cmd">${ic('code', 14)}<span>Komut</span></button>
        <button type="button" class="dk-qbtn" data-q="var">${ic('var', 14)}<span>Değişken</span></button>
        <button type="button" class="dk-qbtn dk-qfmt" data-q="bold" aria-label="Kalın"><b>K</b></button>
        <button type="button" class="dk-qbtn dk-qfmt" data-q="italic" aria-label="İtalik"><i>İ</i></button>
      </div>
      <button type="button" class="ib dk-qclose" data-q="hide" aria-label="Klavyeyi kapat">${ic('down', 14)}</button>`;
      qbarEl.addEventListener('pointerdown', e => {
        const b = e.target.closest('[data-q]');
        if (!b) return;
        e.preventDefault();
        const sel = getSelection();
        if (sel && sel.rangeCount) qbarRange = sel.getRangeAt(0).cloneRange();
      });
      qbarEl.addEventListener('click', e => {
        const b = e.target.closest('[data-q]');
        if (!b) return;
        const q = b.dataset.q;
        if (q === 'hide') { qbarTarget?.blur?.(); hideQuickBar(); return; }
        if (q === 'char') {
          const chars = Object.entries(S.characters);
          menu(b, [
            { head: 'Karakter seç' },
            ...chars.map(([id, c]) => ({
              label: c.name, icon: 'person',
              run: () => {
                const [blk] = U.sel.k === 'block' ? blockById(U.sel.id) : [null];
                if (blk && blk.t === 'line' && qbarTarget?.id !== 'nl') setLine('who', id);
                else if (typeof addBlock === 'function') { addBlock('line', '', true); setLine('who', id); }
              },
            })),
          ]);
        } else if (q === 'face') {
          const [blk] = U.sel.k === 'block' ? blockById(U.sel.id) : [null];
          const who = blk?.t === 'line' ? blk.who : (curLine()?.who || Object.keys(S.characters)[0]);
          if (who && typeof exprPop === 'function') {
            exprPop(b, who, blk?.face || '', fid => {
              if (blk && blk.t === 'line') setLine('face', fid);
              else toast(`İfade seçildi: ${exprName(who, fid)}`);
            });
          }
        } else if (q === 'bold' || q === 'italic') {
          /* P2-1: telefonda yüzen K/İ çubuğu gizli; biçim şeritten */
          const [blk] = U.sel.k === 'block' ? blockById(U.sel.id) : [null];
          if (blk && (blk.t === 'line' || blk.t === 'narr') && A.zgBicim) {
            const f = document.createElement('span'); f.setAttribute('data-b', blk.id); f.setAttribute('data-k', q === 'bold' ? 'kalin' : 'italik');
            A.zgBicim(f);
          } else toast('Önce bir satır seç');
        } else if (q === 'choice') {
          if (typeof addBlock === 'function') addBlock('choice', '', true);
        } else if (q === 'cmd') {
          menu(b, [
            { head: 'Komut ekle' },
            { label: 'Anlatım satırı', icon: 'book', run: () => typeof addBlock === 'function' && addBlock('narr', '', true) },
            { label: 'Sahneye git', icon: 'jump', run: () => typeof addBlock === 'function' && addBlock('jump', '', true) },
            { label: 'Koşul', icon: 'cond', run: () => typeof addBlock === 'function' && addBlock('cond', '', true) },
            '-',
            { label: 'Satır içi efekt ekle…', icon: 'sliders', run: () => typeof openLineFxAdd === 'function' && openLineFxAdd(b) },
          ]);
        } else if (q === 'var') {
          menu(b, [
            { head: 'Değişken ekle' },
            ...(S.vars.length ? S.vars.map(v => ({
              label: `${v.name} ({${v.id}})`, icon: 'var',
              run: () => insertTextAtSaved(`{${v.id}}`),
            })) : [{ label: 'Henüz değişken yok', disabled: true }]),
          ]);
        }
      });
    }
    if (!qbarEl.isConnected) document.body.append(qbarEl);
    syncQuickBarPos();
  }

  function hideQuickBar() {
    clearTimeout(qbarHideT);
    qbarEl?.remove();
    qbarTarget = null;
    qbarRange = null;
  }

  function syncQuickBar() {
    const ae = document.activeElement;
    if (ae && isWriteTarget(ae) && (isMobile() || isTabletPortrait()) && isWorkspace(U.view)) showQuickBar(ae);
    else hideQuickBar();
  }

  document.addEventListener('focusin', e => {
    if (e.target.closest?.('.dk-qbar')) return;
    syncQuickBar();
  });
  document.addEventListener('focusout', e => {
    if (!isWriteTarget(e.target)) return;
    clearTimeout(qbarHideT);
    qbarHideT = setTimeout(syncQuickBar, 50);
  });
  document.addEventListener('rowl:render', syncQuickBar);
  window.visualViewport?.addEventListener?.('resize', klavyeDurumu);
  window.visualViewport?.addEventListener?.('scroll', klavyeDurumu);
  window.visualViewport?.addEventListener?.('resize', syncQuickBarPos);
  window.visualViewport?.addEventListener?.('scroll', syncQuickBarPos);
  document.addEventListener('focusin', klavyeDurumu);
  document.addEventListener('focusout', klavyeDurumu);

  /* ---- 11) ETKİLEŞİMLER: SÜRÜKLE-BIRAK, AYIRICI, YÜZEN PENCERE ---- */
  function bindDock() {
    const root = $('#dk-root');
    if (root) {
      bindTabs(root);
      bindResizers(root);
    }
    bindFloats();
  }

  function openTabbarEmptyMenu(anchor, gid, posOpt) {
    const mode = curMode();
    menu(anchor, [
      { label: 'Panel ekle', icon: 'plus', sub: () => closedPanelMenuItems(gid, mode) },
      '-',
      { label: 'Varsayılan yerleşime dön', icon: 'undo', run: () => resetToDefault() },
    ], posOpt || {});
  }

  function bindTabs(root) {
    root.addEventListener('contextmenu', e => {
      const tab = e.target.closest('.dk-tab');
      if (tab) {
        e.preventDefault();
        openPanelMenu(tab, tab.dataset.gid, tab.dataset.dkTab, { x: e.clientX, y: e.clientY });
        return;
      }
      const tabbar = e.target.closest('.dk-tabbar');
      if (tabbar && !e.target.closest('button')) {
        e.preventDefault();
        openTabbarEmptyMenu(tabbar, tabbar.dataset.gid, { x: e.clientX, y: e.clientY });
      }
    });

    root.addEventListener('pointerdown', e => {
      const tab = e.target.closest('.dk-tab');
      if (!tab || e.button !== 0) return;
      const pid = tab.dataset.dkTab, gid = tab.dataset.gid;
      const lay = curLayout();
      const grp = findGroup(lay.tree, gid);
      const startX = e.clientX, startY = e.clientY, ptrId = e.pointerId;
      const pinned = isPinned(lay, pid);
      let dragging = false;

      if (!pinned) tab.setPointerCapture(ptrId);

      const onMove = ev => {
        if (ev.pointerId !== ptrId) return;
        if (pinned) return;
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist >= 4) {
          dragging = true;
          startDockDrag({ kind: 'tab', pid, gid, ptrId, label: panelName(getPanel(pid), curMode()), icon: panelIcon(getPanel(pid), curMode()), cancelCb: cleanup });
        }
        if (dragging) updateDockDrag(ev.clientX, ev.clientY);
      };

      const onSecondPtr = ev => {
        if (dragging && ev.pointerId !== ptrId) cancelActiveDrag();
      };

      const cleanup = () => {
        tab.removeEventListener('pointermove', onMove);
        tab.removeEventListener('pointerup', onUp);
        tab.removeEventListener('pointercancel', onCancel);
        document.removeEventListener('pointerdown', onSecondPtr, true);
        try { tab.releasePointerCapture(ptrId); } catch (er) { }
      };

      const onUp = ev => {
        if (ev.pointerId !== ptrId) return;
        cleanup();
        if (dragging) finishDockDrag();
        else if (grp) {
          if (grp.collapsed) {
            captureMotion();
            grp.collapsed = false;
            grp.active = pid;
            saveLayouts();
            render();
          } else if (grp.active === pid && grp.collapsible && allGroups(lay.tree).length > 1) {
            captureMotion();
            grp.collapsed = true;
            saveLayouts();
            render();
          } else if (grp.active !== pid) {
            grp.active = pid;
            saveLayouts();
            render();
          }
          setFocus(pid);
        }
      };

      const onCancel = ev => {
        if (ev.pointerId !== ptrId) return;
        cleanup();
        if (dragging) cancelActiveDrag();
      };

      tab.addEventListener('pointermove', onMove);
      tab.addEventListener('pointerup', onUp);
      tab.addEventListener('pointercancel', onCancel);
      document.addEventListener('pointerdown', onSecondPtr, true);
    });

    root.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const tabbar = e.target.closest('.dk-tabbar');
      if (!tabbar || e.target.closest('.dk-tab') || e.target.closest('button')) return;
      const gid = tabbar.dataset.gid;
      const lay = curLayout();
      const grp = findGroup(lay.tree, gid);
      if (!grp || !grp.tabs.length) return;
      const pid = grp.tabs.includes(grp.active) ? grp.active : grp.tabs[0];
      const startX = e.clientX, startY = e.clientY, ptrId = e.pointerId;
      let dragging = false;
      try { tabbar.setPointerCapture(ptrId); } catch (er) { }
      const onMove = ev => {
        if (ev.pointerId !== ptrId) return;
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist >= 4) {
          dragging = true;
          startDockDrag({ kind: 'group', pid, gid, ptrId, label: panelName(getPanel(pid), curMode()), icon: panelIcon(getPanel(pid), curMode()), cancelCb: cleanupGrp });
        }
        if (dragging) updateDockDrag(ev.clientX, ev.clientY);
      };
      const onSecondPtr = ev => { if (dragging && ev.pointerId !== ptrId) cancelActiveDrag(); };
      const cleanupGrp = () => {
        tabbar.removeEventListener('pointermove', onMove);
        tabbar.removeEventListener('pointerup', onUpGrp);
        tabbar.removeEventListener('pointercancel', onCancelGrp);
        document.removeEventListener('pointerdown', onSecondPtr, true);
        try { tabbar.releasePointerCapture(ptrId); } catch (er) { }
      };
      const onUpGrp = ev => {
        if (ev.pointerId !== ptrId) return;
        cleanupGrp();
        if (dragging) finishDockDrag();
      };
      const onCancelGrp = ev => {
        if (ev.pointerId !== ptrId) return;
        cleanupGrp();
        if (dragging) cancelActiveDrag();
      };
      tabbar.addEventListener('pointermove', onMove);
      tabbar.addEventListener('pointerup', onUpGrp);
      tabbar.addEventListener('pointercancel', onCancelGrp);
      document.addEventListener('pointerdown', onSecondPtr, true);
    });
  }

  function startDockDrag(info) {
    closeMenu();
    document.body.classList.add('dk-dragging');
    const ghost = document.createElement('div');
    ghost.className = 'fl dk-ghost';
    ghost.innerHTML = `${ic(info.icon, 13, 'var(--t1)')}<span>${esc(info.label)}</span><span class="dk-ghint"></span>`;
    document.body.append(ghost);

    const ov = document.createElement('div');
    ov.className = 'dk-overlay';
    ov.innerHTML = `<div class="dk-drop-rect"><span class="dk-drop-label"></span></div><div class="dk-tab-ind"></div><div class="dk-compass">
      <div class="dk-cp dk-cp-top" data-z="top"></div>
      <div class="dk-cp dk-cp-left" data-z="left"></div>
      <div class="dk-cp dk-cp-center" data-z="center"></div>
      <div class="dk-cp dk-cp-right" data-z="right"></div>
      <div class="dk-cp dk-cp-bottom" data-z="bottom"></div>
      <div class="dk-cp dk-cp-swap" data-z="swap" data-tip="Yer değiştir"><svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6h10M9.5 3l3 3-3 3M13.5 10h-10M6.5 7l-3 3 3 3"/></svg></div>
    </div>`;
    document.body.append(ov);

    activeDrag = { ...info, ghost, ov, target: null };
  }

  function updateDockDrag(x, y) {
    if (!activeDrag) return;
    const { ghost, ov, kind, pid, gid } = activeDrag;
    ghost.style.left = (x + 12) + 'px';
    ghost.style.top = (y + 12) + 'px';

    const rectEl = $('.dk-drop-rect', ov);
    const labelEl = $('.dk-drop-label', ov);
    const indEl = $('.dk-tab-ind', ov);
    const compEl = $('.dk-compass', ov);
    const hintEl = $('.dk-ghint', ghost);

    const hideAll = () => {
      rectEl.style.display = 'none';
      indEl.style.display = 'none';
      compEl.style.display = 'none';
      hintEl.textContent = '';
    };

    const root = $('#dk-root');
    if (!root) { hideAll(); activeDrag.target = null; return; }
    const rr = root.getBoundingClientRect();
    const insideRoot = x >= rr.left && x <= rr.right && y >= rr.top && y <= rr.bottom;

    if (!insideRoot) {
      hideAll();
      if (kind === 'tab') {
        activeDrag.target = { kind: 'float', x: x - 140, y: Math.max(56, y - 16) };
        hintEl.textContent = ' · Yüzen pencere';
      } else {
        activeDrag.target = null;
      }
      return;
    }

    const groups = $$('.dk-group', root);
    const hovered = groups.find(g => {
      const r = g.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
    if (!hovered) {
      hideAll();
      if (kind === 'tab') {
        activeDrag.target = { kind: 'float', x: x - 140, y: Math.max(56, y - 16) };
        hintEl.textContent = ' · Yüzen pencere';
      } else {
        activeDrag.target = null;
      }
      return;
    }

    const targetGid = hovered.dataset.gid;
    const gr = hovered.getBoundingClientRect();
    const tabbar = $('.dk-tabbar', hovered);
    const tr = tabbar ? tabbar.getBoundingClientRect() : null;
    const lay = curLayout();
    const srcGrp = (kind === 'tab' || kind === 'group') ? findGroup(lay.tree, gid) : null;
    const isSelfOnly = srcGrp && srcGrp.id === targetGid && (kind === 'group' || srcGrp.tabs.length === 1);

    // 1) Sekme şeridine bırakma
    if (tr && y >= tr.top && y <= tr.bottom && kind !== 'group') {
      compEl.style.display = 'none';
      rectEl.style.display = 'none';
      const tabs = $$('.dk-tab', tabbar);
      let idx = tabs.length;
      let indX = tabs.length ? tabs[tabs.length - 1].getBoundingClientRect().right : tr.left + 8;
      for (let i = 0; i < tabs.length; i++) {
        const br = tabs[i].getBoundingClientRect();
        if (x < br.left + br.width / 2) { idx = i; indX = br.left; break; }
      }
      indEl.style.display = 'block';
      indEl.style.left = Math.round(indX) + 'px';
      indEl.style.top = (tr.top + 4) + 'px';
      indEl.style.height = (tr.height - 8) + 'px';
      hintEl.textContent = ' · Sekme olarak ekle';
      activeDrag.target = { kind: 'tabbar', gid: targetGid, index: idx };
      return;
    }

    indEl.style.display = 'none';
    if (isSelfOnly) {
      hideAll();
      activeDrag.target = null;
      return;
    }

    // 2) Grup gövdesi üzerinde 5 yönlü pusula
    const bodyTop = tr ? tr.bottom : gr.top;
    const bodyH = Math.max(1, gr.bottom - bodyTop);
    const cx = gr.left + gr.width / 2;
    const cy = bodyTop + bodyH / 2;
    compEl.style.display = 'grid';
    compEl.style.left = Math.round(cx) + 'px';
    compEl.style.top = Math.round(cy) + 'px';

    let zone = null;
    $$('.dk-cp', compEl).forEach(pad => {
      const pr = pad.getBoundingClientRect();
      if (x >= pr.left && x <= pr.right && y >= pr.top && y <= pr.bottom) zone = pad.dataset.z;
    });

    if (!zone && kind === 'tab') {
      const rx = (x - gr.left) / Math.max(1, gr.width);
      const ry = (y - bodyTop) / bodyH;
      if (rx < 0.25) zone = 'left';
      else if (rx > 0.75) zone = 'right';
      else if (ry < 0.25) zone = 'top';
      else if (ry > 0.75) zone = 'bottom';
      else zone = 'center';
    } else if (!zone && kind === 'float') {
      const edge = 20;
      if (x - gr.left < edge) zone = 'left';
      else if (gr.right - x < edge) zone = 'right';
      else if (y - bodyTop < edge) zone = 'top';
      else if (gr.bottom - y < edge) zone = 'bottom';
    } else if (!zone && kind === 'group') {
      zone = 'swap';
    }

    $$('.dk-cp', compEl).forEach(pad => pad.classList.toggle('on', pad.dataset.z === zone));

    if (!zone) {
      rectEl.style.display = 'none';
      hintEl.textContent = '';
      activeDrag.target = null;
      return;
    }

    let rx = gr.left, ry = gr.top, rw = gr.width, rh = gr.height;
    if (zone === 'left') rw = gr.width / 2;
    else if (zone === 'right') { rx = gr.left + gr.width / 2; rw = gr.width / 2; }
    else if (zone === 'top') rh = gr.height / 2;
    else if (zone === 'bottom') { ry = gr.top + gr.height / 2; rh = gr.height / 2; }

    rectEl.style.display = 'flex';
    rectEl.style.left = Math.round(rx) + 'px';
    rectEl.style.top = Math.round(ry) + 'px';
    rectEl.style.width = Math.round(rw) + 'px';
    rectEl.style.height = Math.round(rh) + 'px';
    labelEl.textContent = ZONE_LABELS[zone] || '';
    hintEl.textContent = '';
    activeDrag.target = { kind: 'group', gid: targetGid, zone };
  }

  function clearDragUi() {
    document.body.classList.remove('dk-dragging');
    if (activeDrag) {
      activeDrag.ghost?.remove();
      activeDrag.ov?.remove();
      activeDrag = null;
    }
  }

  function finishDockDrag() {
    const drag = activeDrag;
    clearDragUi();
    if (!drag || !drag.target) return;
    const lay = curLayout();
    if (drag.target.zone === 'swap') {
      finishSwapDrag(drag);
      return;
    }
    if (drag.kind === 'group' && drag.target.kind === 'group') {
      captureMotion();
      if (moveGroupToTarget(lay, drag.gid, drag.target.gid, drag.target.zone)) {
        lay.preset = null;
        if (lay.maximized && !findGroup(lay.tree, lay.maximized)) lay.maximized = null;
        saveLayouts();
        render();
      }
      return;
    }
    if (drag.target.kind === 'float') {
      floatPanel(drag.pid, { x: drag.target.x, y: drag.target.y });
      setFocus(drag.pid);
    } else if (drag.target.kind === 'tabbar') {
      dockToTarget(lay, drag.pid, drag.target.gid, 'tabbar', drag.target.index);
      setFocus(drag.pid);
    } else if (drag.target.kind === 'group') {
      dockToTarget(lay, drag.pid, drag.target.gid, drag.target.zone);
      setFocus(drag.pid);
    }
  }

  function cancelActiveDrag() {
    if (!activeDrag) return false;
    const cb = activeDrag.cancelCb;
    const revert = activeDrag.revertCb;
    clearDragUi();
    if (cb) cb();
    if (revert) revert();
    return true;
  }

  function findSplitNode(node, sid) {
    if (!node || node.type === 'group') return null;
    if (node.id === sid) return node;
    return findSplitNode(node.a, sid) || findSplitNode(node.b, sid);
  }
  function dkNodeMinPx(node, axis) {
    if (!node) return 0;
    if (node.type === 'group') {
      if (!node.tabs || !node.tabs.length) return 0;
      if (node.collapsed) return axis === 'x' ? 38 : 34;
      if (axis === 'x') return node.tabs.some(t => MAIN_PANELS.includes(t)) ? DK_MAIN_MIN_W : DK_MIN_W;
      return DK_MIN_H;
    }
    const a = dkNodeMinPx(node.a, axis), b = dkNodeMinPx(node.b, axis);
    return node.axis === axis ? a + b : Math.max(a, b);
  }
  function dkSplitMinAraligi(split, total) {
    const t = Math.max(1, total);
    const minA = dkNodeMinPx(split.a, split.axis);
    const minB = dkNodeMinPx(split.b, split.axis);
    let lo = minA / t, hi = 1 - minB / t;
    if (hi < lo) { const mid = (minA + minB) > 0 ? minA / (minA + minB) : 0.5; lo = hi = mid; }
    return { lo, hi };
  }

  /* Ayırıcı sürükleme ve klavye */
  function startResizerDrag(res, e) {
    const splitId = res.dataset.split, axis = res.dataset.axis;
    const splitEl = res.parentElement;
    const paneA = splitEl.children[0], paneB = splitEl.children[2];
    e.preventDefault();
    try { res.setPointerCapture(e.pointerId); } catch (er) { }
    res.classList.add('on');
    document.body.classList.add('dk-dragging');
    const sr = splitEl.getBoundingClientRect();
    const total = Math.max(1, (axis === 'x' ? sr.width : sr.height) - 6);
    const origRatio = parseFloat(splitEl.dataset.ratio) || 0.5;
    let curRatio = origRatio;
    const ptrId = e.pointerId;
    const spNode = findSplitNode(curLayout().tree, splitId);
    const minAralik = spNode ? dkSplitMinAraligi(spNode, total) : { lo: Math.min(0.45, MIN_PANEL / total), hi: 1 - Math.min(0.45, MIN_PANEL / total) };

    const applyR = r => {
      curRatio = clamp(r, minAralik.lo, minAralik.hi);
      paneA.style.flex = `${curRatio} 1 0%`;
      paneB.style.flex = `${1 - curRatio} 1 0%`;
      splitEl.dataset.ratio = curRatio;
      res.setAttribute('aria-valuenow', String(Math.round(curRatio * 100)));
      if (panelGorunurSafe('sahne') && typeof selBoxPlace === 'function') selBoxPlace();
    };

    const onMove = ev => {
      if (ev.pointerId !== ptrId) return;
      const pos = axis === 'x' ? (ev.clientX - sr.left - 3) : (ev.clientY - sr.top - 3);
      applyR(pos / total);
    };
    const onKey = ev => {
      if (ev.key === 'Escape') { ev.preventDefault(); cancel(); }
    };
    const cleanup = () => {
      res.classList.remove('on');
      document.body.classList.remove('dk-dragging');
      res.removeEventListener('pointermove', onMove);
      res.removeEventListener('pointerup', onUp);
      res.removeEventListener('pointercancel', cancel);
      document.removeEventListener('keydown', onKey, true);
      try { res.releasePointerCapture(ptrId); } catch (er) { }
    };
    const onUp = ev => {
      if (ev.pointerId !== ptrId) return;
      cleanup();
      const lay = curLayout();
      updateSplitRatio(lay.tree, splitId, curRatio);
      lay.preset = null;
      saveLayouts();
      if (panelGorunurSafe('sahne') && typeof selBoxPlace === 'function') requestAnimationFrame(selBoxPlace);
    };
    const cancel = () => {
      cleanup();
      applyR(origRatio);
    };

    res.addEventListener('pointermove', onMove);
    res.addEventListener('pointerup', onUp);
    res.addEventListener('pointercancel', cancel);
    document.addEventListener('keydown', onKey, true);
  }

  function nearestResizerTo(panelEl, x, y) {
    const root = $('#dk-root');
    if (!root || !panelEl) return null;
    const pr = panelEl.getBoundingClientRect();
    let best = null, bestScore = Infinity;
    $$('.dk-resizer:not(.dk-resizer-off)', root).forEach(res => {
      const rr = res.getBoundingClientRect();
      if (!rr.width && !rr.height) return;
      const axis = res.dataset.axis;
      let distToEdge, along;
      if (axis === 'x') {
        const edgeX = Math.abs(x - rr.left - rr.width / 2) < Math.abs(x - pr.left) && Math.abs(x - rr.right) < Math.abs(x - pr.right) ? (rr.left + rr.width / 2) : (x < pr.left + pr.width / 2 ? pr.left : pr.right);
        distToEdge = Math.min(Math.abs((rr.left + rr.width / 2) - pr.left), Math.abs((rr.left + rr.width / 2) - pr.right));
        along = rr.top <= pr.bottom && rr.bottom >= pr.top;
        if (!along) return;
        const cursorEdge = Math.min(Math.abs(x - pr.left), Math.abs(x - pr.right));
        const score = distToEdge + cursorEdge * 0.01;
        if (score < bestScore) { bestScore = score; best = res; }
      } else {
        const distToEdgeY = Math.min(Math.abs((rr.top + rr.height / 2) - pr.top), Math.abs((rr.top + rr.height / 2) - pr.bottom));
        const alongY = rr.left <= pr.right && rr.right >= pr.left;
        if (!alongY) return;
        const cursorEdgeY = Math.min(Math.abs(y - pr.top), Math.abs(y - pr.bottom));
        const score = distToEdgeY + cursorEdgeY * 0.01;
        if (score < bestScore) { bestScore = score; best = res; }
      }
    });
    return best;
  }

  function bindResizers(root) {
    $$('.dk-resizer', root).forEach(res => {
      const splitId = res.dataset.split, axis = res.dataset.axis;
      const splitEl = res.parentElement;
      const paneA = splitEl.children[0], paneB = splitEl.children[2];

      res.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        startResizerDrag(res, e);
      });

      res.addEventListener('keydown', e => {
        const dec = (axis === 'x' && e.key === 'ArrowLeft') || (axis === 'y' && e.key === 'ArrowUp');
        const inc = (axis === 'x' && e.key === 'ArrowRight') || (axis === 'y' && e.key === 'ArrowDown');
        const rst = e.key === 'Enter' || e.key === 'Home';
        if (!dec && !inc && !rst) return;
        e.preventDefault();
        const sr = splitEl.getBoundingClientRect();
        const total = Math.max(1, (axis === 'x' ? sr.width : sr.height) - 6);
        const spNode = findSplitNode(curLayout().tree, splitId);
        const minAralik = spNode ? dkSplitMinAraligi(spNode, total) : { lo: Math.min(0.45, MIN_PANEL / total), hi: 1 - Math.min(0.45, MIN_PANEL / total) };
        const step = e.shiftKey ? 0.08 : 0.03;
        const cur = parseFloat(splitEl.dataset.ratio) || 0.5;
        const next = rst ? 0.5 : clamp(cur + (inc ? step : -step), minAralik.lo, minAralik.hi);
        paneA.style.flex = `${next} 1 0%`;
        paneB.style.flex = `${1 - next} 1 0%`;
        splitEl.dataset.ratio = next;
        res.setAttribute('aria-valuenow', String(Math.round(next * 100)));
        const lay = curLayout();
        updateSplitRatio(lay.tree, splitId, next);
        lay.preset = null;
        saveLayouts();
        if (panelGorunurSafe('sahne') && typeof selBoxPlace === 'function') requestAnimationFrame(selBoxPlace);
      });
    });
  }

  /* Yüzen pencere odaklama, sürükleme ve köşeden boyutlama */
  function bindFloats() {
    $$('.dk-float').forEach(el => {
      const fid = el.dataset.fid;
      const pid = el.dataset.fpanel;
      const lay = curLayout();
      const fl = lay.floats.find(f => f.id === fid);
      if (!fl) return;

      el.addEventListener('pointerdown', () => {
        if (fl.z < floatZ) { fl.z = ++floatZ; el.style.zIndex = fl.z; saveLayouts(); }
      });

      const hd = $('.dk-fl-hd', el);
      if (hd) {
        hd.addEventListener('pointerdown', e => {
          if (e.button !== 0 || e.target.closest('button')) return;
          e.preventDefault();
          const ptrId = e.pointerId;
          const sx = e.clientX, sy = e.clientY, ox = fl.x, oy = fl.y;
          hd.setPointerCapture(ptrId);
          let dragging = false;

          const onMove = ev => {
            if (ev.pointerId !== ptrId) return;
            const dx = ev.clientX - sx, dy = ev.clientY - sy;
            if (!dragging && Math.hypot(dx, dy) >= 4) {
              dragging = true;
              startDockDrag({
                kind: 'float', pid, fid, ptrId,
                label: panelName(getPanel(pid), curMode()),
                icon: panelIcon(getPanel(pid), curMode()),
                cancelCb: cleanup,
                revertCb: () => { fl.x = ox; fl.y = oy; el.style.left = ox + 'px'; el.style.top = oy + 'px'; },
              });
              if (activeDrag?.ghost) activeDrag.ghost.style.display = 'none';
            }
            if (dragging) {
              fl.x = clamp(ox + dx, 8, Math.max(8, innerWidth - 80));
              fl.y = clamp(oy + dy, 48, Math.max(48, innerHeight - 48));
              el.style.left = fl.x + 'px';
              el.style.top = fl.y + 'px';
              updateDockDrag(ev.clientX, ev.clientY);
            }
          };
          const onSecondPtr = ev => { if (dragging && ev.pointerId !== ptrId) cancelActiveDrag(); };
          const cleanup = () => {
            hd.removeEventListener('pointermove', onMove);
            hd.removeEventListener('pointerup', onUp);
            hd.removeEventListener('pointercancel', onCancel);
            document.removeEventListener('pointerdown', onSecondPtr, true);
            try { hd.releasePointerCapture(ptrId); } catch (er) { }
          };
          const onUp = ev => {
            if (ev.pointerId !== ptrId) return;
            cleanup();
            if (dragging) {
              if (activeDrag && activeDrag.target) finishDockDrag();
              else { clearDragUi(); saveLayouts(); }
            }
          };
          const onCancel = ev => {
            if (ev.pointerId !== ptrId) return;
            cleanup();
            if (dragging) cancelActiveDrag();
          };
          hd.addEventListener('pointermove', onMove);
          hd.addEventListener('pointerup', onUp);
          hd.addEventListener('pointercancel', onCancel);
          document.addEventListener('pointerdown', onSecondPtr, true);
        });
      }

      const rh = $('.dk-fl-resize', el);
      if (rh) {
        rh.addEventListener('pointerdown', e => {
          if (e.button !== 0) return;
          e.preventDefault(); e.stopPropagation();
          const ptrId = e.pointerId;
          const sx = e.clientX, sy = e.clientY, ow = fl.w, oh = fl.h;
          rh.setPointerCapture(ptrId);
          document.body.classList.add('dk-dragging');
          const onMove = ev => {
            if (ev.pointerId !== ptrId) return;
            fl.w = clamp(ow + ev.clientX - sx, 220, innerWidth - fl.x - 8);
            fl.h = clamp(oh + ev.clientY - sy, 180, innerHeight - fl.y - 8);
            el.style.width = fl.w + 'px';
            el.style.height = fl.h + 'px';
            if (panelGorunurSafe('sahne') && typeof selBoxPlace === 'function') selBoxPlace();
          };
          const onKey = ev => { if (ev.key === 'Escape') { ev.preventDefault(); cancel(); } };
          const cleanup = () => {
            document.body.classList.remove('dk-dragging');
            rh.removeEventListener('pointermove', onMove);
            rh.removeEventListener('pointerup', onUp);
            rh.removeEventListener('pointercancel', cancel);
            document.removeEventListener('keydown', onKey, true);
            try { rh.releasePointerCapture(ptrId); } catch (er) { }
          };
          const onUp = ev => { if (ev.pointerId !== ptrId) return; cleanup(); saveLayouts(); };
          const cancel = () => { cleanup(); fl.w = ow; fl.h = oh; el.style.width = ow + 'px'; el.style.height = oh + 'px'; };
          rh.addEventListener('pointermove', onMove);
          rh.addEventListener('pointerup', onUp);
          rh.addEventListener('pointercancel', cancel);
          document.addEventListener('keydown', onKey, true);
        });
      }
    });
  }

  /* ---- 11b) ÇALIŞMA ALANLARI, ODAK, ALT SÜRÜKLE/KLAVYE ---- */
  function calismaAlaniHtml(activeId) {
    const active = resolveWorkspace(activeId || (typeof U !== 'undefined' ? U.view : 'yaz'));
    const btns = wsList().map((w, i) => {
      const on = w.id === active;
      return `<button class="${on ? 'on' : ''}" data-a="mode" data-m="${w.id}" data-tur="kip-${w.id}" data-tip="${esc(w.ad)}|${i + 1}" aria-label="${esc(w.ad)}" aria-selected="${on}">${esc(w.ad)}</button>`;
    }).join('');
    return `<div class="seg dk-ca-seg" role="tablist" aria-label="Çalışma alanları" data-tur="kipler">${btns}<button data-a="dkNewWorkspace" data-tip="Yeni çalışma alanı" aria-label="Yeni çalışma alanı">${ic('plus', 13)}</button></div>`;
  }

  function nextWorkspaceNumber() {
    let max = 3;
    wsList().forEach(w => {
      const m = /^ca-(\d+)$/.exec(w.id);
      if (m) max = Math.max(max, Number(m[1]));
    });
    return max + 1;
  }

  let switchSeq = 0;
  function switchWorkspace(id) {
    if (!isWorkspace(id)) return;
    const mySeq = ++switchSeq;
    try { if (typeof go === 'function') go(id); } catch (e) { }
    setTimeout(() => {
      if (mySeq !== switchSeq) return;
      if (isWorkspace(id) && (typeof U === 'undefined' || U.view !== id)) {
        try { U.view = id; } catch (e) { }
        try { history.replaceState(null, '', '#' + id); } catch (e) { }
        render();
      }
    }, 40);
  }

  function addWorkspace() {
    const n = nextWorkspaceNumber();
    const id = 'ca-' + n;
    state.workspaces.push({ id, ad: 'Alan ' + n });
    state.modes[id] = buildEmptyLayout();
    tabletState.modes[id] = { tree: mkGroup([], null, { keepEmpty: true }), rail: [], floats: [], pinned: [], collapsed: { left: null, right: null, bottom: null }, maximized: null, preset: null };
    tabletState.drawer[id] = null;
    delete mobileSheet[id];
    saveLayouts();
    switchWorkspace(id);
  }

  function renameWorkspace(id) {
    const w = wsList().find(x => x.id === id);
    if (!w || $('.scrim')) return;
    const box = document.createElement('div');
    box.className = 'scrim';
    box.innerHTML = `<div class="fl dlgw" role="dialog" aria-labelledby="dk-ws-t">
      <div id="dk-ws-t" style="font-size:15px;line-height:22px;font-weight:600">Çalışma alanını yeniden adlandır</div>
      <p style="margin:6px 0 12px;color:var(--t2);line-height:19px">Yeni ad üst çubuktaki alan seçicisinde görünür.</p>
      <input class="field" id="dk-ws-in" maxlength="24" aria-label="Çalışma alanı adı">
      <div style="margin-top:18px;display:flex;justify-content:flex-end;gap:8px">
        <button class="b sec" data-x="0">Vazgeç</button>
        <button class="b pri" data-x="1">Yeniden adlandır</button>
      </div>
    </div>`;
    const input = box.querySelector('#dk-ws-in');
    input.value = w.ad;
    const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
    const save = () => {
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      w.ad = name;
      saveLayouts();
      close();
      render();
    };
    const onKey = e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'Enter') { e.preventDefault(); save(); }
    };
    box.onclick = e => {
      if (e.target === box) close();
      const x = e.target.closest('[data-x]');
      if (x) x.dataset.x === '1' ? save() : close();
    };
    document.addEventListener('keydown', onKey);
    document.body.append(box);
    input.focus();
    input.select();
  }

  function deleteWorkspace(id) {
    if (!isWorkspace(id)) return;
    if (wsList().length <= 1) { toast('En az bir çalışma alanı kalmalı'); return; }
    const wasActive = curMode() === id || (typeof U !== 'undefined' && U.view === id);
    const idx = state.workspaces.findIndex(w => w.id === id);
    if (idx < 0) return;
    state.workspaces.splice(idx, 1);
    delete state.modes[id];
    delete tabletState.modes[id];
    delete tabletState.drawer[id];
    delete mobileSheet[id];
    loadMobileStrip();
    if (mobileStripState.lists[id]) { delete mobileStripState.lists[id]; saveMobileStrip(); }
    focusByWs[id] = undefined;
    saveLayouts();
    if (wasActive) {
      const target = state.workspaces.some(w => w.id === 'yaz') ? 'yaz' : state.workspaces[0].id;
      switchWorkspace(target);
    } else {
      render();
    }
  }

  function movePanelToWorkspace(pid, targetId) {
    const src = curMode();
    if (!pid || !isWorkspace(targetId) || targetId === src) return;
    if (prefs.sameLayout) { toast('Hep aynı yerleşimde alanlar arası taşıma yapılamaz'); return; }
    const srcLay = curLayout(src);
    if (isPinned(srcLay, pid)) { toast('Sabit panel taşınamaz'); return; }
    if (!isPanelOpen(srcLay, pid) && !popouts.has(pid)) return;
    captureMotion();
    if (popouts.has(pid)) closePopoutOnly(pid);
    removePanelEverywhere(srcLay, pid);
    srcLay.preset = null;
    const tgtLay = curLayout(targetId);
    insertPanelSplitting(tgtLay, pid, targetId);
    tgtLay.preset = null;
    focusByWs[targetId] = pid;
    odakPid = null;
    try { if (typeof U !== 'undefined') U.odak = null; } catch (e) { }
    saveLayouts();
    render();
  }

  function enhanceShellNav() {
    const seg = $('.top-nav .seg');
    if (seg && !seg.querySelector('[data-a="dkNewWorkspace"]') && seg.parentElement) {
      const tmp = document.createElement('div');
      tmp.innerHTML = calismaAlaniHtml();
      const fresh = tmp.firstElementChild;
      if (fresh) seg.parentElement.replaceChild(fresh, seg);
    }
    const knav = $('.knav');
    if (knav && isMobile() && !knav.querySelector('[data-a="dkKnaveMore"]')) {
      knav.classList.add('dk-knav-extra');
      knav.insertAdjacentHTML('beforeend', `<button data-a="dkKnaveMore" data-tip="Diğer alanlar" aria-label="Diğer çalışma alanları"><span>${ic('more', 20)}</span>Diğer</button>`);
    }
  }

  function focusedGroupInfo() {
    const lay = curLayout();
    const f = focusPid();
    if (f) {
      const flEl = document.querySelector(`.dk-float[data-fpanel="${f}"]`);
      if (flEl) return { rect: flEl.getBoundingClientRect(), gid: null, pid: f, floatEl: flEl };
      const g = findPanelGroup(lay.tree, f);
      if (g) {
        const el = document.querySelector(`.dk-group[data-gid="${g.id}"]`);
        if (el) return { rect: el.getBoundingClientRect(), gid: g.id, pid: f, el };
      }
    }
    const el = $('.dk-group');
    if (el) {
      const g = findGroup(lay.tree, el.dataset.gid);
      const pid = g ? (g.tabs.includes(g.active) ? g.active : g.tabs[0]) : null;
      return { rect: el.getBoundingClientRect(), gid: el.dataset.gid, pid, el };
    }
    return null;
  }

  function neighborGroup(dir, fromRect, excludeGid) {
    const root = $('#dk-root');
    if (!root) return null;
    const curCx = fromRect.left + fromRect.width / 2, curCy = fromRect.top + fromRect.height / 2;
    let best = null, bestScore = Infinity;
    $$('.dk-group', root).forEach(el => {
      if (el.dataset.gid === excludeGid) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let ok = false, dist = 0, off = 0;
      if (dir === 'right') { ok = cx > curCx && r.top < fromRect.bottom && r.bottom > fromRect.top; dist = Math.max(0, r.left - fromRect.right); off = Math.abs(cy - curCy); }
      else if (dir === 'left') { ok = cx < curCx && r.top < fromRect.bottom && r.bottom > fromRect.top; dist = Math.max(0, fromRect.left - r.right); off = Math.abs(cy - curCy); }
      else if (dir === 'down') { ok = cy > curCy && r.left < fromRect.right && r.right > fromRect.left; dist = Math.max(0, r.top - fromRect.bottom); off = Math.abs(cx - curCx); }
      else { ok = cy < curCy && r.left < fromRect.right && r.right > fromRect.left; dist = Math.max(0, fromRect.top - r.bottom); off = Math.abs(cx - curCx); }
      if (!ok) return;
      const score = dist * 1000 + off;
      if (score < bestScore) { bestScore = score; best = { el, gid: el.dataset.gid, rect: r }; }
    });
    return best;
  }

  function dirFromArrow(key) {
    return { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[key] || null;
  }

  function focusNeighbor(dir) {
    const cur = focusedGroupInfo();
    if (!cur) return false;
    const n = neighborGroup(dir, cur.rect, cur.gid);
    if (!n) return false;
    const lay = curLayout();
    const g = findGroup(lay.tree, n.gid);
    if (!g || !g.tabs.length) return false;
    const pid = g.tabs.includes(g.active) ? g.active : g.tabs[0];
    setFocus(pid);
    return true;
  }

  function swapFocusedWithNeighbor(dir) {
    const cur = focusedGroupInfo();
    if (!cur || !cur.gid) return false;
    const n = neighborGroup(dir, cur.rect, cur.gid);
    if (!n) return false;
    const lay = curLayout();
    captureMotion();
    lay.tree = swapGroupsInTree(lay.tree, cur.gid, n.gid);
    lay.preset = null;
    saveLayouts();
    render();
    if (cur.pid) setFocus(cur.pid);
    return true;
  }

  function resizeFocusedSplit(dir) {
    const cur = focusedGroupInfo();
    if (!cur || !cur.gid) return false;
    const lay = curLayout();
    const chain = ancestorChain(lay.tree, cur.gid);
    if (!chain || !chain.length) return false;
    const wantAxis = (dir === 'left' || dir === 'right') ? 'x' : 'y';
    for (let i = chain.length - 1; i >= 0; i--) {
      const { split, side } = chain[i];
      if (split.axis !== wantAxis) continue;
      if ((dir === 'right' || dir === 'down') && side !== 'a') continue;
      if ((dir === 'left' || dir === 'up') && side !== 'b') continue;
      const splitEl = document.querySelector(`.dk-split[data-split="${split.id}"]`);
      let total = 600;
      if (splitEl) {
        const sr = splitEl.getBoundingClientRect();
        total = Math.max(1, (split.axis === 'x' ? sr.width : sr.height) - 6);
      }
      const minAralik = dkSplitMinAraligi(split, total);
      const delta = ((dir === 'right' || dir === 'down') ? 32 : -32) / total;
      const next = clamp(split.ratio + delta, minAralik.lo, minAralik.hi);
      if (next === split.ratio) return true;
      updateSplitRatio(lay.tree, split.id, next);
      lay.preset = null;
      saveLayouts();
      if (splitEl) {
        const paneA = splitEl.children[0], paneB = splitEl.children[2];
        const res = splitEl.querySelector('.dk-resizer');
        if (paneA) paneA.style.flex = `${next} 1 0%`;
        if (paneB) paneB.style.flex = `${1 - next} 1 0%`;
        splitEl.dataset.ratio = next;
        if (res) res.setAttribute('aria-valuenow', String(Math.round(next * 100)));
      }
      if (panelGorunurSafe('sahne') && typeof selBoxPlace === 'function') requestAnimationFrame(selBoxPlace);
      return true;
    }
    return false;
  }

  function flipFocusedParent() {
    const cur = focusedGroupInfo();
    if (!cur || !cur.gid) return false;
    const lay = curLayout();
    const chain = ancestorChain(lay.tree, cur.gid);
    if (!chain || !chain.length) return false;
    captureMotion();
    const parent = chain[chain.length - 1].split;
    parent.axis = parent.axis === 'x' ? 'y' : 'x';
    lay.preset = null;
    saveLayouts();
    render();
    if (cur.pid) setFocus(cur.pid);
    return true;
  }

  function toggleFocusedFloat() {
    const f = focusPid();
    if (!f) return;
    const lay = curLayout();
    if (popouts.has(f)) { dockBackPopout(f); setFocus(f); return; }
    if (lay.floats.some(fl => fl.panel === f)) dockBackFloating(f);
    else floatPanel(f);
    setFocus(f);
  }

  function digitFromKeyEvent(e) {
    if (e.code && /^Digit[1-9]$/.test(e.code)) return Number(e.code.slice(5));
    if (/^[1-9]$/.test(e.key || '')) return Number(e.key);
    const shifted = { '!': 1, '@': 2, '#': 3, '$': 4, '%': 5, '^': 6, '&': 7, '*': 8, '(': 9 };
    return shifted[e.key] || 0;
  }

  document.addEventListener('pointerdown', e => {
    const tabEl = e.target.closest && e.target.closest('.dk-tab');
    if (tabEl && tabEl.dataset.dkTab) { setFocus(tabEl.dataset.dkTab); return; }
    const bodyEl = e.target.closest && e.target.closest('[data-dk-panel]');
    if (bodyEl && bodyEl.dataset.dkPanel) setFocus(bodyEl.dataset.dkPanel);
  });

  document.addEventListener('contextmenu', e => {
    if (e.altKey && e.target.closest && e.target.closest('[data-dk-panel]')) e.preventDefault();
  }, true);

  document.addEventListener('dblclick', e => {
    const btn = e.target.closest && e.target.closest('.dk-ca-seg [data-m], .top-nav .seg [data-m]');
    if (!btn || !isWorkspace(btn.dataset.m)) return;
    renameWorkspace(btn.dataset.m);
  });

  document.addEventListener('contextmenu', e => {
    const btn = e.target.closest && e.target.closest('.dk-ca-seg [data-m], .top-nav .seg [data-m]');
    if (!btn || !isWorkspace(btn.dataset.m)) return;
    e.preventDefault();
    const id = btn.dataset.m;
    menu(btn, [
      { label: 'Yeniden adlandır', icon: 'edit', run: () => renameWorkspace(id) },
      { label: 'Sil', icon: 'trash', danger: true, disabled: wsList().length <= 1, run: () => deleteWorkspace(id) },
    ], { x: e.clientX, y: e.clientY });
  }, true);

  document.addEventListener('pointerdown', e => {
    if (!isWorkspace(typeof U !== 'undefined' ? U.view : '')) return;
    if (e.altKey && e.button === 2) {
      const panelEl = e.target.closest && e.target.closest('[data-dk-panel]');
      const grpEl = e.target.closest && e.target.closest('.dk-group');
      const anchorEl = grpEl || panelEl;
      if (!anchorEl) return;
      const res = nearestResizerTo(anchorEl, e.clientX, e.clientY);
      if (!res) return;
      e.preventDefault();
      startResizerDrag(res, e);
      return;
    }
    if (!e.altKey || e.button !== 0) return;
    if (activeDrag) return;
    const t = e.target;
    if (!t.closest) return;
    if (t.closest('.dk-tab') || t.closest('.dk-tabbar') || t.closest('button') || t.closest('a') || t.closest('select') || t.closest('.dk-resizer') || t.closest('.dk-fl-hd')) return;
    const floatEl = t.closest('.dk-float');
    const grpEl = t.closest('.dk-group');
    const bodyEl = t.closest('[data-dk-panel]');
    if (!floatEl && !grpEl && !bodyEl) return;
    const lay = curLayout();
    let dragInfo = null;
    let fl = null, ox = 0, oy = 0;
    if (floatEl) {
      fl = lay.floats.find(f => f.id === floatEl.dataset.fid);
      if (!fl) return;
      ox = fl.x; oy = fl.y;
      dragInfo = { kind: 'float', pid: fl.panel, fid: fl.id, alt: true, label: panelName(getPanel(fl.panel), curMode()), icon: panelIcon(getPanel(fl.panel), curMode()) };
    } else if (grpEl) {
      const gid = grpEl.dataset.gid;
      const g = findGroup(lay.tree, gid);
      if (!g || !g.tabs.length) return;
      const pid = g.tabs.includes(g.active) ? g.active : g.tabs[0];
      dragInfo = { kind: 'group', pid, gid, alt: true, label: panelName(getPanel(pid), curMode()), icon: panelIcon(getPanel(pid), curMode()) };
    } else {
      return;
    }
    e.preventDefault();
    const ptrId = e.pointerId, sx = e.clientX, sy = e.clientY;
    let dragging = false;
    const onMove = ev => {
      if (ev.pointerId !== ptrId) return;
      const dist = Math.hypot(ev.clientX - sx, ev.clientY - sy);
      if (!dragging && dist >= 4) {
        dragging = true;
        startDockDrag({ ...dragInfo, ptrId, cancelCb: cleanupAlt, revertCb: fl ? () => { fl.x = ox; fl.y = oy; floatEl.style.left = ox + 'px'; floatEl.style.top = oy + 'px'; } : undefined });
        if (fl && activeDrag && activeDrag.ghost) activeDrag.ghost.style.display = 'none';
      }
      if (dragging) {
        if (fl) {
          fl.x = clamp(ox + ev.clientX - sx, 8, Math.max(8, innerWidth - 80));
          fl.y = clamp(oy + ev.clientY - sy, 48, Math.max(48, innerHeight - 48));
          floatEl.style.left = fl.x + 'px';
          floatEl.style.top = fl.y + 'px';
        }
        updateDockDrag(ev.clientX, ev.clientY);
      }
    };
    const onUp = ev => {
      if (ev.pointerId !== ptrId) return;
      cleanupAlt();
      if (dragging) {
        if (activeDrag && activeDrag.target) finishDockDrag();
        else { clearDragUi(); if (fl) saveLayouts(); }
      }
    };
    const onCancel = ev => {
      if (ev.pointerId !== ptrId) return;
      cleanupAlt();
      if (dragging) cancelActiveDrag();
    };
    function cleanupAlt() {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
    }
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
  }, true);

  document.addEventListener('keydown', e => {
    if (!e.altKey || e.metaKey) return;
    if (!isWorkspace(typeof U !== 'undefined' ? U.view : '')) return;
    if (document.querySelector('.scrim')) return;
    const dir = dirFromArrow(e.key);
    if (e.ctrlKey && dir) {
      e.preventDefault(); e.stopPropagation();
      resizeFocusedSplit(dir);
      return;
    }
    if (dir) {
      e.preventDefault(); e.stopPropagation();
      if (e.shiftKey) swapFocusedWithNeighbor(dir);
      else focusNeighbor(dir);
      return;
    }
    const digit = digitFromKeyEvent(e);
    if (digit) {
      e.preventDefault(); e.stopPropagation();
      const ws = wsList()[digit - 1];
      if (!ws) return;
      if (e.shiftKey) {
        const f = focusPid();
        if (f) movePanelToWorkspace(f, ws.id);
      } else {
        switchWorkspace(ws.id);
      }
      return;
    }
    const key = (e.key || '').toLowerCase();
    if (key === 'f' && !e.ctrlKey) {
      const cur = focusedGroupInfo();
      if (cur && cur.gid) {
        e.preventDefault(); e.stopPropagation();
        toggleMaximize(cur.gid);
        if (cur.pid) setFocus(cur.pid);
      }
      return;
    }
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault(); e.stopPropagation();
      toggleFocusedFloat();
      return;
    }
    if (key === 'q' && !e.ctrlKey) {
      const f = focusPid();
      if (f) { e.preventDefault(); e.stopPropagation(); closePanel(f); }
      return;
    }
    if (key === 'j' && !e.ctrlKey) {
      e.preventDefault(); e.stopPropagation();
      flipFocusedParent();
    }
  }, true);

  document.addEventListener('keyup', e => {
    if (e.altKey && e.code === 'Space') e.preventDefault();
  }, true);

  /* ---- 12) PANEL MENÜSÜ (⋯ VE SEKME SAĞ TIK) ---- */
  function openPanelMenu(anchor, gid, pid, posOpt) {
    const mode = curMode();
    const lay = curLayout(mode);
    const p = getPanel(pid); if (!p) return;
    const pinned = isPinned(lay, pid);
    const isMax = lay.maximized === gid;
    const otherGroups = allGroups(lay.tree).filter(g => g.id !== gid && g.tabs.length > 0);
    const targetItems = zone => otherGroups.length
      ? otherGroups.map(g => {
          const ap = getPanel(g.active || g.tabs[0]);
          return { label: ap ? panelName(ap, mode) : 'Grup', icon: ap ? panelIcon(ap, mode) : 'layout', run: () => dockToTarget(lay, pid, g.id, zone) };
        })
      : [{ label: 'Başka grup yok', disabled: true }];

    const wsTargets = wsList().filter(w => w.id !== mode);
    const moveWsSub = wsTargets.length
      ? wsTargets.map(w => ({ label: w.ad, icon: 'layout', run: () => movePanelToWorkspace(pid, w.id) }))
      : [{ label: 'Başka alan yok', disabled: true }];

    const moveSub = [
      { label: 'Sol kenara', icon: 'panelLeft', run: () => dockAtEdge(lay, pid, 'left') },
      { label: 'Sağ kenara', icon: 'panelRight', run: () => dockAtEdge(lay, pid, 'right') },
      { label: 'Alta', icon: 'panelBottom', run: () => dockAtEdge(lay, pid, 'bottom') },
      '-',
      { label: 'Sola', icon: 'back', sub: () => targetItems('left') },
      { label: 'Sağa', icon: 'chev', sub: () => targetItems('right') },
      { label: 'Üste', icon: 'down', sub: () => targetItems('top') },
      { label: 'Alta yerleştir', icon: 'down', sub: () => targetItems('bottom') },
      { label: 'Sekme olarak', icon: 'layout', sub: () => targetItems('center') },
    ];

    const curGrp = findGroup(lay.tree, gid);
    const isCol = !!curGrp?.collapsed;
    menu(anchor, [
      ...(pid === 'sahneler' ? [{ label: 'Yeni bölüm', icon: 'plus', run: () => A.newChapter() }, '-'] : []),
      { label: 'Taşı', icon: 'move', disabled: pinned, sub: moveSub },
      { label: 'Başka alana taşı', icon: 'layout', disabled: pinned, sub: () => moveWsSub },
      { label: 'Sağa böl', icon: 'splitRight', disabled: pinned && (curGrp?.tabs.length || 0) > 1, run: () => splitGroupFromTab(gid, pid, 'x') },
      { label: 'Aşağı böl', icon: 'splitDown', disabled: pinned && (curGrp?.tabs.length || 0) > 1, run: () => splitGroupFromTab(gid, pid, 'y') },
      '-',
      { label: 'Yüzen pencere yap', icon: 'float', disabled: pinned, run: () => floatPanel(pid) },
      { label: 'Bağımsız pencerede aç', icon: 'popout', disabled: pinned, run: () => openPopout(pid) },
      { label: isCol ? 'Genişlet' : 'Daralt', icon: isCol ? 'maximize' : 'panelBottom', disabled: !isCol && allGroups(lay.tree).length <= 1, run: () => toggleGroupCollapse(gid) },
      { label: isMax ? 'Eski boyuta dön' : 'Büyüt', icon: isMax ? 'restore' : 'maximize', run: () => toggleMaximize(gid) },
      '-',
      { label: pinned ? 'Sabitlemeyi kaldır' : 'Sabitle', icon: 'pin', checked: pinned, run: () => togglePin(pid) },
      { label: 'Kapat', icon: 'close', danger: true, disabled: pinned, run: () => closePanel(pid) },
    ], posOpt || {});
  }

  /* ---- 13) ÜST ÇUBUK "PENCERELER" MENÜSÜ + YERLEŞİM KARTLARI ---- */
  function layoutThumbSvg(tree) {
    const rects = [];
    const walk = (n, x, y, w, h) => {
      if (!n) return;
      if (n.type === 'group') {
        const isMain = n.tabs.some(t => MAIN_PANELS.includes(t));
        rects.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(2, w).toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="2" fill="${isMain ? 'var(--acc-soft)' : 'var(--sec)'}" stroke="${isMain ? 'var(--acc)' : 'var(--line)'}" stroke-width="0.9"/>`);
        return;
      }
      const gap = 2.5;
      const colA = isNodeCollapsed(n.a), colB = isNodeCollapsed(n.b);
      const r = colA && !colB ? 0.14 : (!colA && colB ? 0.86 : clamp(n.ratio, 0.15, 0.85));
      if (n.axis === 'x') {
        const w1 = (w - gap) * r;
        walk(n.a, x, y, w1, h);
        walk(n.b, x + w1 + gap, y, w - gap - w1, h);
      } else {
        const h1 = (h - gap) * r;
        walk(n.a, x, y, w, h1);
        walk(n.b, x, y + h1 + gap, w, h - gap - h1);
      }
    };
    walk(tree, 1, 1, 62, 38);
    return `<svg viewBox="0 0 64 40" width="64" height="40" aria-hidden="true">${rects.join('')}</svg>`;
  }

  function applyPreset(presetId) {
    const mode = curMode();
    captureMotion();
    for (const [pid] of [...popouts]) closePopoutOnly(pid);
    if (isTablet() && presetId === 'varsayilan') {
      tabletState.drawer[mode] = null;
      setCurLayout(buildTabletLayout(mode), mode);
      render();
      toast('Varsayılan yerleşim uygulandı');
      return;
    }
    const factory = FACTORY_PRESETS.find(x => x.id === presetId);
    if (factory) {
      setCurLayout(buildPresetLayout(presetId, mode), mode);
      render();
      toast(`${factory.ad} yerleşimi uygulandı`);
      return;
    }
    const user = state.userPresets.find(x => x.id === presetId);
    if (user) {
      const next = sanitizeLayout(clone(user.layout), mode);
      next.preset = user.id;
      setCurLayout(next, mode);
      render();
      toast(`${user.ad} yerleşimi uygulandı`);
    }
  }

  function resetToDefault() {
    const mode = curMode();
    const before = clone(curLayout(mode));
    captureMotion();
    for (const [pid] of [...popouts]) closePopoutOnly(pid);
    if (isTablet()) {
      tabletState.drawer[mode] = null;
      setCurLayout(buildTabletLayout(mode), mode);
    } else {
      setCurLayout(buildPresetLayout('varsayilan', mode), mode);
    }
    render();
    toast('Varsayılan yerleşime dönüldü', () => {
      captureMotion();
      setCurLayout(before, mode);
      render();
    });
  }

  /* Boş arayüzle başla: yaz tamamen boş; akış/sahne yalnız kendi ana paneliyle açılır (öğretici ilk dersi için). */
  function bosBasla() {
    ensureLayoutsReady();
    loadMobileStrip();
    const tekPanelYerlesim = pid => ({ tree: mkGroup([pid]), floats: [], pinned: [], collapsed: { left: null, right: null, bottom: null }, maximized: null, preset: null });
    state.modes.yaz = buildEmptyLayout();
    state.modes.akis = tekPanelYerlesim('akis');
    state.modes.sahne = tekPanelYerlesim('sahne');
    if (prefs.sameLayout) state.shared = buildEmptyLayout();
    tabletState.modes.yaz = { ...buildEmptyLayout(), rail: [] };
    tabletState.modes.akis = { ...tekPanelYerlesim('akis'), rail: [] };
    tabletState.modes.sahne = { ...tekPanelYerlesim('sahne'), rail: [] };
    tabletState.drawer.yaz = null;
    tabletState.drawer.akis = null;
    tabletState.drawer.sahne = null;
    mobileStripState.lists.yaz = [];
    mobileStripState.lists.akis = ['akis'];
    mobileStripState.lists.sahne = ['sahne'];
    mobileSheet.yaz = null;
    mobileSheet.akis = null;
    mobileSheet.sahne = null;
    odakPid = null;
    lastMainOdak = null;
    focusByWs.yaz = null;
    focusByWs.akis = null;
    focusByWs.sahne = null;
    saveLayouts();
    saveMobileStrip();
    try { if (typeof U !== 'undefined') U.odak = null; } catch (e) { }
    try { if (typeof render === 'function') render(); } catch (e) { }
  }

  /* Öğretici için düzen anlık görüntüsü: çalışma alanları durumunun JSON'a çevrilebilir derin kopyası. */
  function duzenAnlik() {
    ensureLayoutsReady();
    return clone(state);
  }
  function duzenGeriYukle(anlik) {
    if (!anlik || typeof anlik !== 'object') return false;
    ensureLayoutsReady();
    const kaynak = clone(anlik);
    const ws = sanitizeWorkspaces(kaynak.workspaces);
    if (ws) state.workspaces = ws;
    state.modes = { yaz: null, akis: null, sahne: null };
    if (kaynak.modes && typeof kaynak.modes === 'object') {
      for (const key of Object.keys(kaynak.modes)) {
        if (!kaynak.modes[key] || !kaynak.modes[key].tree) continue;
        if (/^ca-\d+$/.test(key) && !state.workspaces.some(w => w.id === key)) {
          state.workspaces.push({ id: key, ad: 'Alan ' + key.slice(3) });
        }
        const clean = sanitizeLayout(kaynak.modes[key], key);
        state.modes[key] = clean.tree ? clean : (isDefaultWorkspace(key) ? buildPresetLayout('varsayilan', key) : buildEmptyLayout());
      }
    }
    for (const w of state.workspaces) {
      if (!state.modes[w.id] || !state.modes[w.id].tree) {
        state.modes[w.id] = isDefaultWorkspace(w.id) ? buildPresetLayout('varsayilan', w.id) : buildEmptyLayout();
      }
    }
    state.shared = (kaynak.shared && kaynak.shared.tree) ? sanitizeLayout(kaynak.shared, 'yaz') : null;
    state.userPresets = Array.isArray(kaynak.userPresets)
      ? kaynak.userPresets.filter(x => x && x.id && x.ad && x.layout && x.layout.tree)
      : [];
    saveLayouts();
    try { if (typeof render === 'function') render(); } catch (e) { }
    return true;
  }
  function varsayilanDuzen() {
    ensureLayoutsReady();
    for (const [pid] of [...popouts]) closePopoutOnly(pid);
    for (const kip of MODES) setCurLayout(buildPresetLayout('varsayilan', kip), kip);
    if (prefs.sameLayout) setCurLayout(buildPresetLayout('varsayilan', curMode()), curMode());
    saveLayouts();
    try { if (typeof render === 'function') render(); } catch (e) { }
  }

  function panelKisayol(p) {
    const defs = [p, sayfaDef(p.id)].filter(Boolean);
    for (const d of defs) {
      const v = d.kisayol || d.kisa || d.shortcut || d.key || d.tus;
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    try {
      const a = JSON.parse(localStorage.getItem('rowl-editor-prefs-v1') || 'null');
      if (a && a.shortcuts && typeof a.shortcuts[p.id] === 'string' && a.shortcuts[p.id].trim()) return a.shortcuts[p.id].trim();
    } catch (e) { }
    try {
      const b = JSON.parse(localStorage.getItem('rowl-b1-kisayol-v1') || 'null');
      if (b && typeof b[p.id] === 'string' && b[p.id].trim()) return b[p.id].trim();
    } catch (e) { }
    const varsayilan = { yaz: '1', akis: '2', sahne: '3', oyna: 'P' };
    return varsayilan[p.id] || '';
  }

  function openWinMenu(anchor, tumunuGoster) {
    const mode = curMode();
    const lay = curLayout(mode);
    /* T4-4: Basit kipte kısa liste (gerçek kip: window.B1BasitMi, ek-editor.js; shell.js aynı yoldan okur) */
    const basitMi = !tumunuGoster && typeof window.B1BasitMi === 'function' && window.B1BasitMi();
    const BASIT_SIRA = ['yaz', 'sahneler', 'denetci', PANEL_MAP.karakter ? 'karakter' : 'karakterler', 'onizleme', 'sorunlar', 'akis', 'sahne', 'varliklar', 'oyna'];
    const kaynakPaneller = basitMi
      ? BASIT_SIRA.filter((id, i, a) => PANEL_MAP[id] && a.indexOf(id) === i).map(id => PANEL_MAP[id])
      : panelsForMode(mode).filter(p => !(window.B1BasitMi && window.B1BasitMi() && ['betik', 'konsol', 'etkinlik', 'mikser', 'derleme', 'surumler'].includes(p.id)));
    const telefonMu = isMobile();
    const pList = kaynakPaneller.map(p => {
      const open = isPanelOpen(lay, p.id);
      const bdg = panelBadge(p, mode);
      const kisa = (!isMobile() && !isTablet()) ? panelKisayol(p) : '';
      const sabit = isPinned(lay, p.id);
      return `<button class="mi" data-dk-toggle="${p.id}">
        ${telefonMu ? '' : `<span class="dk-chk">${open ? ic('check', 13, 'var(--acc)') : ''}</span>`}
        ${ic(panelIcon(p, mode), 14, 'var(--t2)')}
        <span>${esc(panelName(p, mode))}</span>
        ${bdg ? `<span class="dk-tbadge num" style="margin-left:auto">${esc(bdg)}</span>` : ''}
        ${sabit ? `<span class="k"${bdg ? ' style="margin-left:0"' : ''}>${ic('pin', 11, 'var(--t3)')}</span>` : ''}
        ${kisa ? `<span class="k"${(bdg || sabit) ? ' style="margin-left:0"' : ''}>${esc(kisa)}</span>` : ''}
      </button>`;
    }).join('');
    const tumuSatiri = basitMi ? `<button class="mi" data-dk-tumu>${ic('chev', 14, 'var(--t2)')}<span>Tüm pencereler…</span></button>` : '';

    const presetCards = [
      ...FACTORY_PRESETS.map(pr => {
        const thumb = layoutThumbSvg(buildPresetLayout(pr.id, mode).tree);
        const on = lay.preset === pr.id;
        return `<div class="dk-pcard ${on ? 'on' : ''}" data-dk-preset="${pr.id}" role="button" tabindex="0">
          <div class="dk-pthumb">${thumb}</div>
          <span class="dk-pname">${esc(pr.ad)}</span>
        </div>`;
      }),
      ...state.userPresets.map(pr => {
        const thumb = layoutThumbSvg(pr.layout.tree);
        const on = lay.preset === pr.id;
        return `<div class="dk-pcard ${on ? 'on' : ''}" data-dk-preset="${pr.id}" role="button" tabindex="0">
          <button class="dk-pdel" data-dk-delpreset="${pr.id}" aria-label="Yerleşimi sil" data-tip="Sil">${ic('close', 10)}</button>
          <div class="dk-pthumb">${thumb}</div>
          <span class="dk-pname">${esc(pr.ad)}</span>
        </div>`;
      }),
    ].join('');

    popover(anchor, `
      <div class="mhead">Paneller</div>
      <div class="dk-wm-list">${pList}${tumuSatiri}</div>
      <div class="msep"></div>
      ${telefonMu ? '' : `<div class="mhead">Yerleşimler</div>
      <div class="dk-pgrid">${presetCards}</div>
      <button class="mi" data-dk-act="savePreset">${ic('save', 14)}<span>Bu yerleşimi kaydet…</span></button>
      <button class="mi" data-dk-act="resetPreset">${ic('undo', 14)}<span>${(!isMobile() && !isTablet()) ? 'Düzeni sıfırla' : 'Varsayılana dön'}</span></button>
      <div class="msep"></div>`}
      <button class="mi" data-dk-act="appearance">${ic('settings', 14)}<span>Görünüm ayarları…</span></button>
    `, m => {
      m.onclick = e => {
        const del = e.target.closest('[data-dk-delpreset]');
        if (del) {
          e.stopPropagation();
          const id = del.dataset.dkDelpreset;
          state.userPresets = state.userPresets.filter(x => x.id !== id);
          if (lay.preset === id) lay.preset = null;
          saveLayouts();
          closeMenu();
          toast('Kayıtlı yerleşim silindi');
          return;
        }
        const tumu = e.target.closest('[data-dk-tumu]');
        if (tumu) { closeMenu(); openWinMenu(anchor, true); return; }
        const tg = e.target.closest('[data-dk-toggle]');
        if (tg) { closeMenu(); togglePanelFromMenu(tg.dataset.dkToggle); return; }
        const pr = e.target.closest('[data-dk-preset]');
        if (pr) { closeMenu(); applyPreset(pr.dataset.dkPreset); return; }
        const ac = e.target.closest('[data-dk-act]');
        if (ac) {
          closeMenu();
          if (ac.dataset.dkAct === 'savePreset') openSavePresetDlg();
          else if (ac.dataset.dkAct === 'resetPreset') resetToDefault();
          else if (ac.dataset.dkAct === 'appearance') openAppearanceDlg();
        }
      };
    }, { w: 288 });
  }

  function openSavePresetDlg() {
    if ($('.scrim')) return;
    const w = document.createElement('div'); w.className = 'scrim';
    w.innerHTML = `<div class="fl dlgw" role="dialog" aria-labelledby="dt">
      <div id="dt" style="font-size:15px;line-height:22px;font-weight:600">Bu yerleşimi kaydet</div>
      <p style="margin:6px 0 12px;color:var(--t2);line-height:19px">Geçerli panel düzeni adıyla kaydedilir; Pencereler menüsünden istediğin zaman dönebilirsin.</p>
      <input class="field" id="dk-pname-in" placeholder="Örneğin: Yazım masası" maxlength="28" aria-label="Yerleşim adı">
      <div style="margin-top:18px;display:flex;justify-content:flex-end;gap:8px">
        <button class="b sec" data-x="0">Vazgeç</button>
        <button class="b pri" data-x="1">Kaydet</button>
      </div>
    </div>`;
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
    const save = () => {
      const name = ($('#dk-pname-in', w)?.value || '').trim();
      if (!name) { $('#dk-pname-in', w)?.focus(); return; }
      const id = 'usr-' + Date.now();
      const lay = curLayout();
      state.userPresets.push({ id, ad: name, layout: clone(lay) });
      lay.preset = id;
      try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(state)); } catch (e) { }
      close();
      toast(`"${name}" yerleşimi kaydedildi`);
    };
    const onKey = e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'Enter') { e.preventDefault(); save(); }
    };
    w.onclick = e => {
      if (e.target === w) close();
      const x = e.target.closest('[data-x]');
      if (x) x.dataset.x === '1' ? save() : close();
    };
    document.addEventListener('keydown', onKey);
    document.body.append(w);
    $('#dk-pname-in', w)?.focus();
  }

  /* ---- 14) AYARLAR › GÖRÜNÜM DİYALOĞU ---- */
  function openAppearanceDlg() {
    if ($('.scrim')) return;
    const w = document.createElement('div'); w.className = 'scrim';
    const draw = () => {
      w.innerHTML = `<div class="fl dlgw dk-apdlg" role="dialog" aria-labelledby="ap-t">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
          <div id="ap-t" style="font-size:15px;line-height:22px;font-weight:600">Görünüm ayarları</div>
          <button class="ib" data-x="0" aria-label="Kapat">${ic('close', 14)}</button>
        </div>
        <div class="dk-aprow">
          <div class="dk-aphead"><span>Okuma yüzeyi</span>
            <div class="seg"><button class="${!prefs.paper ? 'on' : ''}" data-ap="paper" data-v="0">Koyu</button><button class="${prefs.paper ? 'on' : ''}" data-ap="paper" data-v="1">Kâğıt</button></div>
          </div>
          <div class="cap">Yaz kipindeki hikâye metni alanı açık kâğıt tonunda ve Literata ile görünür.</div>
        </div>
        <div class="dk-aprow">
          <div class="dk-aphead"><span>Kip renk ipucu</span>
            <div class="seg"><button class="${!prefs.modeHint ? 'on' : ''}" data-ap="modeHint" data-v="0">Kapalı</button><button class="${prefs.modeHint ? 'on' : ''}" data-ap="modeHint" data-v="1">Açık</button></div>
          </div>
          <div class="cap">Üst çubuğun altında etkin kipi belirten ince, soluk bir çizgi gösterir.</div>
        </div>
        <div class="dk-aprow">
          <div class="dk-aphead"><span>Kipe göre yerleşim</span>
            <div class="seg"><button class="${!prefs.sameLayout ? 'on' : ''}" data-ap="sameLayout" data-v="0">Otomatik</button><button class="${prefs.sameLayout ? 'on' : ''}" data-ap="sameLayout" data-v="1">Hep aynı</button></div>
          </div>
          <div class="cap">Otomatik her çalışma alanının düzenini ayrı hatırlar; hep aynı tüm alanlarda tek düzen kullanır.</div>
        </div>
        <div class="dk-aprow">
          <div class="dk-aphead"><span>Oyun görünümü</span>
            <div class="seg"><button class="${prefs.playView !== 'panel' ? 'on' : ''}" data-ap="playView" data-v="inline">Tuvalde geçiş</button><button class="${prefs.playView === 'panel' ? 'on' : ''}" data-ap="playView" data-v="panel">Ayrı panel</button></div>
          </div>
          <div class="cap">Tuvalde geçiş Sahne kipinde Düzenle | Oyna ile oynatır; Ayrı panel Önizleme panelini Denetçi'nin altında açar.</div>
        </div>
        <div class="dk-aprow">
          <div class="dk-aphead"><span>Yeni panel</span>
            <div class="seg"><button class="${prefs.newPanel !== 'sekme' ? 'on' : ''}" data-ap="newPanel" data-v="bol">Odaktakini böl</button><button class="${prefs.newPanel === 'sekme' ? 'on' : ''}" data-ap="newPanel" data-v="sekme">Sekme olarak ekle</button></div>
          </div>
          <div class="cap">Böl, yeni paneli odaktaki grubun yanına ya da altına döşer; Sekme, onu odaktaki grubun sekmesi yapar.</div>
        </div>
        <div class="dk-aprow">
          <div class="dk-aphead"><span>Panel aralığı</span>
            <div class="seg">${[0, 4, 8, 12].map(v => `<button class="${prefs.panelGap === v ? 'on' : ''}" data-ap="panelGap" data-v="${v}">${v} px</button>`).join('')}</div>
          </div>
        </div>
        <div class="dk-aprow">
          <div class="dk-aphead"><span>Panel köşesi</span>
            <div class="seg">${[0, 6, 10].map(v => `<button class="${prefs.panelRadius === v ? 'on' : ''}" data-ap="panelRadius" data-v="${v}">${v} px</button>`).join('')}</div>
          </div>
        </div>
        <div class="dk-aprow">
          <div class="dk-aphead"><span>Döşeme kısayolları</span></div>
          <div class="cap dk-keys">
            <div class="dk-keyrow"><span>Alt+1…9</span><span>Çalışma alanına geç</span></div>
            <div class="dk-keyrow"><span>Alt+Shift+1…9</span><span>Odaktaki paneli alana taşı</span></div>
            <div class="dk-keyrow"><span>Alt+Ok</span><span>Yöndeki panele odaklan</span></div>
            <div class="dk-keyrow"><span>Alt+Shift+Ok</span><span>Grubu komşuyla takas et</span></div>
            <div class="dk-keyrow"><span>Alt+Ctrl+Ok</span><span>Ayırıcıyı 32 px kaydır</span></div>
            <div class="dk-keyrow"><span>Alt+F</span><span>Tam ekran aç/kapa</span></div>
            <div class="dk-keyrow"><span>Alt+Boşluk</span><span>Yüzen/döşenmiş geçişi</span></div>
            <div class="dk-keyrow"><span>Alt+Q</span><span>Odaktaki paneli kapat</span></div>
            <div class="dk-keyrow"><span>Alt+J</span><span>Bölme yönünü çevir</span></div>
            <div class="dk-keyrow"><span>Alt+sürükle</span><span>Paneli başlığından sürükle</span></div>
            <div class="dk-keyrow"><span>Alt+sağ sürükle</span><span>En yakın ayırıcıyı boyutlandır</span></div>
          </div>
        </div>
        <div style="margin-top:18px;display:flex;justify-content:flex-end">
          <button class="b pri" data-x="0">Tamam</button>
        </div>
      </div>`;
    };
    const ensurePreviewBelowInsp = lay => {
      if (!lay || isPanelOpen(lay, 'onizleme')) return;
      const dGrp = findPanelGroup(lay.tree, 'denetci');
      if (dGrp) lay.tree = mapTree(lay.tree, g => g.id === dGrp.id ? mkSplit(g, mkGroup(['onizleme']), 'y', 0.58) : g);
      else lay.tree = lay.tree ? mkSplit(lay.tree, mkGroup(['onizleme']), 'x', 0.74) : mkGroup(['onizleme']);
    };
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    w.onclick = e => {
      if (e.target === w || e.target.closest('[data-x]')) { close(); return; }
      const b = e.target.closest('[data-ap]');
      if (!b) return;
      const k = b.dataset.ap;
      if (k === 'playView') {
        const nextVal = b.dataset.v === 'panel' ? 'panel' : 'inline';
        prefs.playView = nextVal;
        if (nextVal === 'panel') {
          if (U.stagePlay) { U.stagePlay = false; if (window.OY) { OY.inline = false; OY.stop(); OY.st = null; } }
          ensurePreviewBelowInsp(state.modes.sahne);
          if (prefs.sameLayout && state.shared) ensurePreviewBelowInsp(state.shared);
          if (tabletState.modes.sahne) ensurePreviewBelowInsp(tabletState.modes.sahne);
        } else if (state.modes.sahne && state.modes.sahne.preset === 'varsayilan') {
          state.modes.sahne = buildPresetLayout('varsayilan', 'sahne');
        }
        savePrefs();
        saveLayouts();
        draw();
        render();
        return;
      }
      if (k === 'newPanel') {
        prefs.newPanel = b.dataset.v === 'sekme' ? 'sekme' : 'bol';
        savePrefs();
        draw();
        return;
      }
      if (k === 'panelGap' || k === 'panelRadius') {
        prefs[k] = Number(b.dataset.v) || 0;
        savePrefs();
        draw();
        return;
      }
      const v = b.dataset.v === '1';
      if (k === 'sameLayout' && v && !prefs.sameLayout) {
        state.shared = clone(state.modes[curMode()]);
        saveLayouts();
      }
      prefs[k] = v;
      savePrefs();
      draw();
      if (k === 'sameLayout') render();
    };
    draw();
    document.addEventListener('keydown', onKey);
    document.body.append(w);
  }

  /* ---- 15) EYLEMLER VE DIŞA AKTARIM ---- */
  window.filterChars = q => {
    q = q.toLocaleLowerCase('tr');
    $$('#tree-chars .row').forEach(r => r.style.display = r.textContent.toLocaleLowerCase('tr').includes(q) ? '' : 'none');
  };

  A.winMenu = el => openWinMenu(el);
  A.panelYardim = (el, e) => { e?.stopPropagation(); try { window.TUR?.yardimAc?.(el.dataset.p, el); } catch (err) { } };
  A.dkPanelMenu = (el, e) => { e.stopPropagation(); openPanelMenu(el, el.dataset.g, el.dataset.p); };
  A.dkTabOvf = (el, e) => {
    e.stopPropagation();
    const mode = curMode();
    const lay = curLayout(mode);
    const g = findGroup(lay.tree, el.dataset.g);
    if (!g) return;
    menu(el, g.tabs.map(pid => {
      const p = getPanel(pid);
      if (!p) return null;
      return { label: panelName(p, mode) + (pid === g.active ? '  •' : ''), icon: panelIcon(p, mode), run: () => openPanel(pid) };
    }).filter(Boolean));
  };
  /* D-1 / D-12: etkin olmayan sekmelerde ad (az sekme + yer varsa); taşınca » menüsü, etkin sekme görünür kalır */
  function fitTabs() {
    document.querySelectorAll('.dk-tabbar').forEach(tb => {
      const tabs = tb.querySelector('.dk-tabs'); if (!tabs) return;
      const ovf = tb.querySelector('.dk-ovf');
      tabs.classList.remove('dk-lab');
      if (ovf) ovf.hidden = true;
      const n = tabs.querySelectorAll('.dk-tab').length;
      if (n >= 2 && n <= 4) {
        tabs.classList.add('dk-lab');
        if (tabs.scrollWidth > tabs.clientWidth + 1) tabs.classList.remove('dk-lab');
      }
      if (tabs.scrollWidth > tabs.clientWidth + 1) {
        if (ovf) ovf.hidden = false;
        const on = tabs.querySelector('.dk-tab.on');
        if (on) {
          const l = on.offsetLeft - tabs.offsetLeft, r = l + on.offsetWidth;
          if (l < tabs.scrollLeft) tabs.scrollLeft = l - 4;
          else if (r > tabs.scrollLeft + tabs.clientWidth) tabs.scrollLeft = r - tabs.clientWidth + 4;
        }
      }
    });
  }
  /* D-14: üst çubuktaki kip düğmesi, o kipin ana paneli kapatılmışsa geri getirir */
  document.addEventListener('click', e => {
    const bt = e.target && e.target.closest && e.target.closest('[data-a="mode"][data-m]');
    if (!bt || isMobile()) return;
    const m = bt.dataset.m;
    setTimeout(() => {
      try {
        if (!isWorkspace(m) || curMode() !== m) return;
        const lay = curLayout(m);
        const ana = mainPanelForWorkspace(m);
        if (getPanel(ana) && !isPanelOpen(lay, ana)) openPanel(ana);
      } catch (err) { }
    }, 40);
  }, true);
  let fitTabsT = 0;
  window.addEventListener('resize', () => { clearTimeout(fitTabsT); fitTabsT = setTimeout(fitTabs, 120); });
  A.dkAddTab = (el, e) => { e.stopPropagation(); menu(el, closedPanelMenuItems(el.dataset.g, curMode())); };
  A.dkDockBack = el => dockBackFloating(el.dataset.p);
  A.dkCloseFloat = el => closePanel(el.dataset.p);
  A.dkUnmax = () => { const lay = curLayout(); lay.maximized = null; saveLayouts(); render(); };
  A.dkToggleCollapse = (el, e) => { e.stopPropagation(); toggleGroupCollapse(el.dataset.g); };
  A.dkEdge = el => toggleEdge(el.dataset.side);
  A.dkMobileTab = el => {
    const mode = curMode(), pid = el.dataset.p;
    mobileSeciciAcik = false;
    mobileStripAdd(mode, pid);
    mobileSheet[mode] = pid;
    mobileSheetSnap = 'half';
    odakPid = pid;
    try { if (typeof U !== 'undefined') U.odak = pid; } catch (e) { }
    if (MAIN_OR_SAYFA.includes(pid)) lastMainOdak = pid;
    focusByWs[mode] = pid;
    render();
  };
  A.dkMobilePanelSecici = () => { mobileSeciciAcik = !mobileSeciciAcik; render(); };
  A.dkMobileSeciciKapat = () => { mobileSeciciAcik = false; render(); };
  A.dkNewWorkspace = () => addWorkspace();
  A.dkEmptyOpen = el => openPanel(el.dataset.p);
  A.dkKnaveMore = el => {
    const extra = wsList().filter(w => !isDefaultWorkspace(w.id));
    menu(el, [
      { label: 'Pencereler', icon: 'layout', run: () => A.winMenu?.(el) },
      { label: 'Editör ayarları…', icon: 'settings', run: () => window.P3?.openSettingsDlg?.('genel') },
      { label: 'Karakterler', icon: 'person', run: () => A.openChars?.() },
      { label: 'Varlık kitaplığı', icon: 'grid', run: () => A.openAssets?.() },
      '-',
      { head: 'Çalışma alanları' },
      ...(extra.length ? extra.map(w => ({ label: w.ad, icon: 'layout', checked: w.id === curMode(), run: () => switchWorkspace(w.id) })) : [{ label: 'Ek alan yok', disabled: true }]),
      '-',
      { label: 'Yeni çalışma alanı', icon: 'plus', run: () => addWorkspace() },
    ]);
  };
  A.dkCloseSheet = () => { mobileSheet[curMode()] = null; render(); };
  A.dkToggleSheetSnap = () => { mobileSheetSnap = mobileSheetSnap === 'full' ? 'half' : 'full'; render(); };
  A.dkAct = (el, e) => {
    e.stopPropagation();
    const act = el.dataset.act;
    const mode = curMode();
    if (act === 'play') { A.play(); return; }
    if (act === 'add-line') {
      if (focusedMainPanel(mode) !== 'yaz') openPanel('yaz');
      if (typeof addBlock === 'function') addBlock('line', '', true);
      return;
    }
    if (act === 'add-choice') {
      if (focusedMainPanel(mode) !== 'yaz') openPanel('yaz');
      if (typeof addBlock === 'function') addBlock('choice', '', true);
      return;
    }
    if (act === 'pick-scene') {
      if (isMobile()) { openOrFocusPanel('sahneler'); return; }
      menu(el, [
        { head: 'Sahneler' },
        ...Object.entries(S.scenes).map(([id, s]) => ({
          label: s.title, icon: 'image', checked: U.scene === id,
          run: () => { U.scene = id; U.sel = { k: 'scene', id }; render(); },
        })),
        '-',
        { label: 'Yeni sahne', icon: 'plus', run: () => A.newScene() },
      ]);
      return;
    }
    if (act === 'choice-add-opt') {
      const [b] = blockById(U.sel.id); if (!b || b.t !== 'choice') return;
      mut('Seçenek', () => b.options.push({ text: '', to: null }));
      return;
    }
    if (act === 'line-who') {
      const [b] = blockById(U.sel.id); if (!b) return;
      menu(el, [
        { head: 'Konuşan' },
        ...Object.entries(S.characters).map(([id, c]) => ({
          label: c.name, icon: 'person', checked: b.who === id,
          run: () => {
            if (b.t !== 'line') mut('Konuşma yap', () => { b.t = 'line'; b.who = id; b.face = c.exprs[0]?.id || ''; b.pos = 'orta'; });
            else setLine('who', id);
          },
        })),
      ]);
      return;
    }
    if (act === 'line-face') {
      const [b] = blockById(U.sel.id);
      if (b && b.t === 'line' && typeof exprPop === 'function') exprPop(el, b.who, b.face, fid => setLine('face', fid));
      return;
    }
    if (act === 'line-fx') {
      if (typeof openLineFxAdd === 'function') openLineFxAdd(el);
      return;
    }
    if (act === 'line-del') { A.delBlock(); return; }
    if (act === 'line-more') {
      const [bm] = U.sel?.k === 'block' ? blockById(U.sel.id) : [null];
      const bicimli = bm && (bm.t === 'line' || bm.t === 'narr') && A.zgBicim;
      const bicimIt = f => ({ label: f === 'kalin' ? 'Kalın' : 'İtalik', icon: 'edit', run: () => { const x = document.createElement('span'); x.setAttribute('data-b', bm.id); x.setAttribute('data-k', f); A.zgBicim(x); } });
      menu(el, [
        ...(bicimli ? [bicimIt('kalin'), bicimIt('italik'), '-'] : []),
        { label: 'Denetçi’yi aç', icon: 'sliders', run: () => openOrFocusPanel('denetci') },
        { label: 'Altına satır ekle', icon: 'talk', run: () => typeof addBlock === 'function' && addBlock('line', '', true) },
        { label: 'Altına seçim ekle', icon: 'choice', run: () => typeof addBlock === 'function' && addBlock('choice', '', true) },
        { label: 'Sahneye git ekle', icon: 'jump', run: () => typeof addBlock === 'function' && addBlock('jump', '', true) },
        '-',
        { label: 'Seçimi temizle', icon: 'close', run: () => { U.sel = { k: 'scene', id: U.scene }; render(); } },
      ]);
      return;
    }
    if (act === 'obj-move') {
      const o = objById(U.obj); if (!o || o.lock) return;
      menu(el, [
        { head: 'Konum: ' + o.name },
        { label: 'Sol (%26)', icon: 'back', run: () => mut('Yer', () => { o.x = 26; }) },
        { label: 'Orta (%50)', icon: 'move', run: () => mut('Yer', () => { o.x = 50; }) },
        { label: 'Sağ (%74)', icon: 'chev', run: () => mut('Yer', () => { o.x = 74; }) },
        '-',
        { label: 'X konumu kadranı…', icon: 'sliders', run: () => openThumbDial({ label: 'Konum X', unit: '%', value: o.x, min: 0, max: 100, fine: 0.5, coarse: 5, onPreview: v => { o.x = v; typeof redrawStage === 'function' && redrawStage(); }, onCommit: v => mut('Konum X', () => { o.x = v; }) }) },
        { label: 'Y konumu kadranı…', icon: 'sliders', run: () => openThumbDial({ label: 'Konum Y', unit: '%', value: o.y, min: 0, max: 120, fine: 0.5, coarse: 5, onPreview: v => { o.y = v; typeof redrawStage === 'function' && redrawStage(); }, onCommit: v => mut('Konum Y', () => { o.y = v; }) }) },
      ]);
      return;
    }
    if (act === 'obj-scale') {
      const o = objById(U.obj); if (!o || o.lock) return;
      openThumbDial({
        label: o.name + ' · Ölçek', unit: '%', value: o.w, min: 4, max: 160, fine: 0.5, coarse: 5,
        onPreview: v => { o.w = v; typeof redrawStage === 'function' && redrawStage(); },
        onCommit: v => mut('Ölçek', () => { o.w = v; }),
      });
      return;
    }
    if (act === 'obj-vis') {
      const o = objById(U.obj); if (!o) return;
      mut('Görünürlük', () => { o.hidden = !o.hidden; });
      return;
    }
    if (act === 'obj-comp') {
      if (typeof openCompAddForObj === 'function') openCompAddForObj(el);
      return;
    }
    if (act === 'obj-more') {
      const o = objById(U.obj); if (!o) return;
      const [bm] = U.sel?.k === 'block' ? blockById(U.sel.id) : [null];
      const bicimli = bm && (bm.t === 'line' || bm.t === 'narr') && A.zgBicim;
      const bicimIt = f => ({ label: f === 'kalin' ? 'Kalın' : 'İtalik', icon: 'edit', run: () => { const x = document.createElement('span'); x.setAttribute('data-b', bm.id); x.setAttribute('data-k', f); A.zgBicim(x); } });
      menu(el, [
        ...(bicimli ? [bicimIt('kalin'), bicimIt('italik'), '-'] : []),
        { label: 'Denetçi’yi aç', icon: 'sliders', run: () => openOrFocusPanel('denetci') },
        { label: 'Çoğalt', icon: 'plus', run: () => typeof dupObj === 'function' && dupObj(o.id) },
        { label: o.lock ? 'Kilidi aç' : 'Kilitle', icon: 'lock', run: () => mut('Kilit', () => { o.lock = !o.lock; }) },
        { label: 'Seçimi kaldır', icon: 'close', run: () => { U.obj = null; render(); } },
        '-',
        { label: 'Sil', icon: 'trash', danger: true, disabled: o.comps.some(c => c.bg), run: () => typeof delObj === 'function' && delObj(o.id) },
      ]);
    }
  };
  A.dkMobileAddTab = (el, e) => {
    e.stopPropagation();
    const mode = curMode();
    const lay = curLayout(mode);
    const inStrip = mobilePanelList(lay, mode);
    const closed = panelsForMode(mode).filter(p => !inStrip.includes(p.id));
    const items = closed.length
      ? closed.map(p => ({
          label: panelName(p, mode),
          icon: panelIcon(p, mode),
          run: () => { mobileSeciciAcik = false; openPanel(p.id); },
        }))
      : [{ label: 'Tüm paneller açık', disabled: true }];
    menu(el, items);
  };
  A.dkRail = el => {
    const m = curMode(), pid = el.dataset.p;
    tabletState.drawer[m] = tabletState.drawer[m] === pid ? null : pid;
    render();
  };
  A.dkCloseDrawer = () => {
    tabletState.drawer[curMode()] = null;
    render();
  };
  A.dkDrawerDock = el => {
    const pid = el.dataset.p;
    const lay = curLayout();
    tabletState.drawer[curMode()] = null;
    dockAtEdge(lay, pid, 'left');
  };
  A.dkFillEmpty = el => {
    const lay = curLayout();
    const pid = el.dataset.p, gid = el.dataset.g;
    if (isPinned(lay, pid)) { toast('Sabit panel taşınamaz'); return; }
    captureMotion();
    removePanelEverywhere(lay, pid);
    const g = findGroup(lay.tree, gid);
    if (g) { g.tabs = [pid]; g.active = pid; delete g.keepEmpty; }
    else lay.tree = mkSplit(lay.tree, mkGroup([pid]), 'x', 0.72);
    lay.preset = null;
    saveLayouts();
    render();
  };
  A.dkCloseEmpty = el => {
    const lay = curLayout();
    captureMotion();
    lay.tree = removeGroupFromTree(lay.tree, el.dataset.g);
    ensureTreePresent(lay);
    saveLayouts();
    render();
  };
  A.dockNewChar = () => {
    const id = nid('c');
    mut('Karakter', () => {
      S.characters[id] = { name: 'Yeni karakter', role: '', exprs: [], anims: [] };
      U.char = id;
    });
    U.back = U.view;
    U.ctab = 'ifadeler';
    go('karakter');
    setTimeout(() => { if (typeof askCharName === 'function') askCharName(id); }, 30);
    toast('Yeni karakter eklendi');
  };
  A.pvStep = (el, e) => {
    if (e.target.closest('button')) return;
    const blocks = scene()?.blocks || [];
    if (!blocks.length) return;
    let next = U.pvStep == null ? 0 : U.pvStep + 1;
    if (blocks[next]?.t === 'jump') {
      const to = blocks[next].to;
      if (to && S.scenes[to]) { U.scene = to; U.pvStep = 0; render(); return; }
      next = 0;
    }
    if (next >= blocks.length) next = 0;
    U.pvStep = next;
    refreshPanels(['onizleme']);
  };
  A.pvPick = (el, e) => {
    e.stopPropagation();
    const blk = (scene()?.blocks || [])[U.pvStep];
    const opt = blk?.options?.[+el.dataset.i];
    if (opt?.to && S.scenes[opt.to]) { U.scene = opt.to; U.pvStep = 0; render(); }
    else toast('Bu seçenek bir sahneye bağlı değil');
  };
  A.pvReset = () => { U.pvStep = 0; refreshPanels(['onizleme']); };

  /* Ekran kırılım geçişlerinde düzeni yenile (masaüstü ağacı korunur) */
  const onBpChange = () => { hideQuickBar(); if (isWorkspace(U.view)) render(); };
  mqPhonePortrait.addEventListener?.('change', onBpChange);
  mqPhoneLandscape.addEventListener?.('change', onBpChange);
  mqTablet.addEventListener?.('change', onBpChange);
  mqTabletPortrait.addEventListener?.('change', onBpChange);

  window.DOCK = {
    panels: PANELS,
    ikon: panelIcon,
    registerPanel,
    panelEmpty,
    panelYardimBtn,
    prefs,
    ctx: null,
    renderWorkspaceHtml,
    saveScroll,
    openThumbDial,
    refreshActionBar,
    telefonMu: () => isMobile(),
    odakPanel: () => { try { return isMobile() ? mobileSelectedPanel(curMode(), curLayout(curMode())) : focusedMainPanel(); } catch (e) { return focusedMainPanel(); } },
    afterRender() {
      if (!isWorkspace(U.view)) return;
      enhanceShellNav();
      restoreScroll();
      fitTabs();
      bindDock();
      if (isMobile()) {
        bindMobileSheet();
        if (!mobileSeciciEscBagli) {
          mobileSeciciEscBagli = true;
          document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && mobileSeciciAcik && !$('#menu')) { e.stopPropagation(); e.preventDefault(); mobileSeciciAcik = false; render(); }
          }, true);
        }
      }
      playEnterMotion();
      if (!panelGorunurSafe('sahne') && $('#otree') && !$('#otree')._dkBound && typeof bindTree === 'function') {
        $('#otree')._dkBound = 1;
        bindTree();
      }
      callSayfaSonraAll();
      if (window.P2 && typeof P2.afterRender === 'function') P2.afterRender();
      for (const [pid] of [...popouts]) refreshPopoutContent(pid);
    },
    refresh: refreshPanels,
    bosBasla,
    duzenAnlik,
    duzenGeriYukle,
    varsayilanDuzen,
    openPanel,
    closePanel,
    calismaAlaniHtml,
    odak: () => focusPid(),
    panelGorunur,
    switchWorkspace,
    movePanelToWorkspace,
    get workspaces() { return wsList().map(w => ({ ...w })); },
    syncPopoutsTheme,
    isEdgeOpen(side) { return isEdgeOpen(curLayout(), side); },
    openAppearanceDlg,
    applyPreset,
    handleEsc() {
      if (activeDialClose) { activeDialClose(false); return true; }
      if (activeDrag) return cancelActiveDrag();
      if (panelGorunurSafe('oyna') && typeof OY !== 'undefined' && OY && typeof OY.handleEsc === 'function' && OY.handleEsc()) {
        return true;
      }
      if (isWorkspace(U.view)) {
        if (isMobile()) {
          const layM = curLayout();
          const defSel = mobileSelectedPanel(curMode(), layM);
          const mainDef = mobilePanelList(layM, curMode()).includes(mainPanelForWorkspace(curMode())) ? mainPanelForWorkspace(curMode()) : defSel;
          if (mobileSheet[curMode()] && mobileSheet[curMode()] !== mainDef) {
            mobileSheet[curMode()] = mainDef;
            render();
            return true;
          }
        }
        if (isTablet() && tabletState.drawer[curMode()]) {
          tabletState.drawer[curMode()] = null;
          render();
          return true;
        }
        const lay = curLayout();
        if (lay.maximized) { lay.maximized = null; saveLayouts(); render(); return true; }
      }
      return false;
    },
  };

  loadPrefs();
})();
