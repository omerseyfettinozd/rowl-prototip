/* Rowl ek panelleri (Görev 2):
   Varlıklar, Konsol, Sorunlar, Değişkenler, Düğüm kitaplığı,
   Diyalog geçmişi, Betik, Kayıt yuvaları, Çeviri masası, Varlık mağazası
   + Kullanıldığı yerler penceresi. */
(function () {
  const AK_LIST = [
    ['all', 'grid', 'Tümü'],
    ['bg', 'image', 'Arka plan'],
    ['char', 'person', 'Karakter'],
    ['music', 'music', 'Müzik'],
    ['sound', 'sound', 'Ses'],
    ['font', 'book', 'Yazı tipi'],
  ];

  const NODE_CATS = [
    { id: 'hikaye', name: 'Hikâye', kinds: ['line', 'narr'] },
    { id: 'sahne', name: 'Sahne', kinds: ['bg', 'music'] },
    { id: 'mantik', name: 'Mantık', kinds: ['choice', 'jump', 'cond'] },
  ];

  const TR_STATUS = {
    incelenecek: 'İncelenecek',
    incelendi: 'İncelendi',
    cevirme: 'Çevirme',
  };

  const STORE_PACKS = [
    { id: 'pk1', name: 'Kıyı Kasabası Arka Planları', author: 'Rowl örnek', kind: 'bg', kindLabel: 'Arka plan', size: '18,4 MB', art: 'town' },
    { id: 'pk2', name: 'Gece ve Fırtına Sesleri', author: 'Rowl örnek', kind: 'sound', kindLabel: 'Ses', size: '9,2 MB', seed: 17 },
    { id: 'pk3', name: 'Sisli Vadi Mekânları', author: 'Rowl örnek', kind: 'bg', kindLabel: 'Arka plan', size: '14,1 MB', art: 'hills' },
    { id: 'pk4', name: 'Denizci Karakter Taslakları', author: 'Rowl örnek', kind: 'char', kindLabel: 'Karakter', size: '12,6 MB', bust: 'sakin' },
    { id: 'pk5', name: 'Okuma Yazı Tipleri', author: 'Rowl örnek', kind: 'font', kindLabel: 'Yazı tipi', size: '2,1 MB' },
  ];

  const st = {
    assetKind: 'all',
    assetQ: '',
    assetView: 'grid',
    logFilter: 'all',
    logQ: '',
    varQ: '',
    nodeQ: '',
    nodeOpen: { hikaye: true, sahne: true, mantik: true },
    scriptId: null,
    trQ: '',
    trOnlyMiss: false,
    trSel: new Set(),
    storeKind: 'all',
    storeQ: '',
  };

  const emptyBox = (icon, text, btn = '') => window.DOCK?.panelEmpty
    ? DOCK.panelEmpty(icon, text, btn)
    : `<div class="dk-empty">${ic(icon, 24, 'var(--t3)')}<p>${esc(text)}</p>${btn}</div>`;

  /* ---- ORTAK: SORUN TARAMA ---- */
  function collectIssues() {
    const out = [];
    const r = reach();
    for (const [sid, s] of Object.entries(S.scenes)) {
      if (!r.has(sid)) {
        out.push({
          id: 'unreach:' + sid,
          level: 'warn',
          icon: 'warn',
          text: `"${s.title}" sahnesine hiçbir yol gelmiyor`,
          goKind: 'scene-akis',
          sid,
        });
      }
      const blocks = s.blocks || [];
      const isEmpty = !blocks.length || blocks.every(b => (b.t === 'narr' || b.t === 'line') && !(b.text || '').trim());
      if (isEmpty) {
        out.push({
          id: 'empty:' + sid,
          level: 'warn',
          icon: 'book',
          text: `"${s.title}" sahnesi boş`,
          goKind: 'scene-yaz',
          sid,
        });
      }
      blocks.forEach(b => {
        if (b.t === 'choice') {
          (b.options || []).forEach((o, i) => {
            if (!o.to || !S.scenes[o.to]) {
              out.push({
                id: `opt:${b.id}:${i}`,
                level: 'err',
                icon: 'choice',
                text: `"${s.title}": "${(o.text || 'Seçenek').slice(0, 28)}" seçeneğinin hedefi yok`,
                goKind: 'block',
                sid,
                bid: b.id,
              });
            }
          });
        } else if (b.t === 'jump' && (!b.to || !S.scenes[b.to])) {
          out.push({
            id: `jmp:${b.id}`,
            level: 'warn',
            icon: 'jump',
            text: `"${s.title}": Sahneye git bloğunun hedefi yok`,
            goKind: 'block',
            sid,
            bid: b.id,
          });
        }
      });
    }
    for (const [cid, c] of Object.entries(S.characters)) {
      if (c.missing || !c.exprs?.length) {
        out.push({
          id: 'char:' + cid,
          level: 'err',
          icon: 'person',
          text: `"${c.name}" karakterinin görseli eksik`,
          goKind: 'char',
          cid,
        });
      }
    }
    return out;
  }
  window.collectIssues = collectIssues;

  // Açılışta projedeki gerçek sorunları konsola bir kez özetle
  const initIssues = collectIssues();
  if (initIssues.length && typeof log === 'function') {
    log(`Projede ${initIssues.length} sorun algılandı (Sorunlar paneline bak)`, 'warn');
  }

  /* ---- ORTAK: KULLANILDIĞI YERLER PENCERESİ ---- */
  function findUsages(kind, id) {
    const out = [];
    if (kind === 'var') {
      for (const [sid, s] of Object.entries(S.scenes)) {
        (s.blocks || []).forEach(b => {
          if (b.t === 'choice') {
            (b.options || []).forEach(o => {
              if (o.set && Object.prototype.hasOwnProperty.call(o.set, id)) {
                const val = typeof o.set[id] === 'boolean' ? (o.set[id] ? 'Evet' : 'Hayır') : `+${o.set[id]}`;
                out.push({ icon: 'choice', title: s.title, sub: `Seçenek: ${o.text || 'Seçenek'} (${val})`, goKind: 'block', sid, bid: b.id });
              }
            });
          } else if (b.t === 'cond' && b.var === id) {
            out.push({ icon: 'cond', title: s.title, sub: `Koşul: ${b.text || 'Koşul bloğu'}`, goKind: 'block', sid, bid: b.id });
          }
        });
        (s.objs || []).forEach(o => {
          if (o.comps?.some(c => c.t === 'tikla' && c.act === 'degisken' && c.var === id)) {
            out.push({ icon: 'layers', title: s.title, sub: `Nesne: ${o.name}`, goKind: 'obj', sid, oid: o.id });
          }
        });
      }
      (S.scripts || []).forEach(sc => {
        if ((sc.code || '').includes(id)) {
          out.push({ icon: 'code', title: sc.name, sub: 'Lua betiğinde geçiyor', goKind: 'script', scid: sc.id });
        }
      });
    } else if (kind === 'char') {
      for (const [sid, s] of Object.entries(S.scenes)) {
        (s.blocks || []).forEach(b => {
          if (b.t === 'line' && b.who === id) {
            out.push({ icon: 'talk', title: s.title, sub: (b.text || 'Boş satır').slice(0, 64), goKind: 'block', sid, bid: b.id });
          }
        });
        (s.objs || []).forEach(o => {
          if (o.comps?.some(c => c.t === 'karakter' && c.char === id)) {
            out.push({ icon: 'layers', title: s.title, sub: `Sahne nesnesi: ${o.name}`, goKind: 'obj', sid, oid: o.id });
          }
        });
      }
    } else if (kind === 'asset') {
      const a = S.assets.find(x => x.id === id);
      if (!a) return out;
      if (a.kind === 'char' && a.char) return findUsages('char', a.char);
      for (const [sid, s] of Object.entries(S.scenes)) {
        if (a.kind === 'bg' && (a.url ? s.bgUrl === a.url : s.bg === a.art && !s.bgUrl)) {
          out.push({ icon: 'image', title: s.title, sub: 'Sahne arka planı', goKind: 'scene-sahne', sid });
        }
        if ((a.kind === 'music' || a.kind === 'sound') && s.music === a.name) {
          out.push({ icon: 'music', title: s.title, sub: 'Sahne müziği', goKind: 'scene-yaz', sid });
        }
        (s.objs || []).forEach(o => {
          if (o.comps?.some(c => c.asset === a.id)) {
            out.push({ icon: 'layers', title: s.title, sub: `Nesne: ${o.name}`, goKind: 'obj', sid, oid: o.id });
          }
        });
      }
      if (a.kind === 'sound' || a.kind === 'music') {
        for (const [cid, c] of Object.entries(S.characters)) {
          (c.anims || []).forEach(an => {
            if ((an.tracks || []).some(tr => tr.t === 'ses' && (tr.keys || []).some(k => k.v === a.name))) {
              out.push({ icon: 'sound', title: `${c.name} · ${an.name}`, sub: 'Animasyon ses olayı', goKind: 'char', cid });
            }
          });
        }
      }
      if (a.kind === 'font') {
        out.push({ icon: 'book', title: S.project.name, sub: a.name === 'Literata' ? 'Hikâye metni yazı tipi' : 'Arayüz yazı tipi', goKind: 'none' });
      }
    }
    return out;
  }

  function jumpToRef(ref) {
    if (!ref || ref.goKind === 'none') return;
    if (ref.goKind === 'char') {
      U.char = ref.cid;
      U.back = U.view;
      go('karakter');
      return;
    }
    if (ref.goKind === 'script') {
      st.scriptId = ref.scid;
      DOCK.openPanel('betik');
      return;
    }
    if (ref.goKind === 'obj') {
      U.scene = ref.sid;
      U.obj = ref.oid;
      U.pvStep = null;
      go('sahne');
      return;
    }
    if (ref.goKind === 'scene-akis') {
      U.scene = ref.sid;
      U.sel = { k: 'scene', id: ref.sid };
      U.pvStep = null;
      go('akis');
      return;
    }
    if (ref.goKind === 'scene-sahne') {
      U.scene = ref.sid;
      U.pvStep = null;
      go('sahne');
      return;
    }
    if (ref.goKind === 'block') {
      U.scene = ref.sid;
      U.sel = { k: 'block', id: ref.bid };
      U.pvStep = null;
      go('yaz');
      setTimeout(() => $(`.blk[data-b="${ref.bid}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30);
      return;
    }
    if (ref.goKind === 'scene-yaz') {
      U.scene = ref.sid;
      U.sel = { k: 'scene', id: ref.sid };
      U.pvStep = null;
      go('yaz');
    }
  }

  function openUsedBy(kind, id) {
    if ($('.scrim')) return;
    closeMenu();
    let title = '';
    if (kind === 'var') title = S.vars.find(v => v.id === id)?.name || id;
    else if (kind === 'char') title = S.characters[id]?.name || id;
    else if (kind === 'asset') title = S.assets.find(a => a.id === id)?.name || id;
    const refs = findUsages(kind, id);
    const w = document.createElement('div');
    w.className = 'scrim';
    w.innerHTML = `<div class="fl dlgw p2-used-dlg" role="dialog" aria-labelledby="p2-ub-t">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
        <div>
          <div id="p2-ub-t" style="font-size:15px;line-height:20px;font-weight:600">Kullanıldığı yerler</div>
          <div class="cap" style="margin-top:2px">${esc(title)} · ${refs.length} eşleşme</div>
        </div>
        <button class="ib" data-x="0" aria-label="Kapat">${ic('close', 14)}</button>
      </div>
      <div class="p2-used-list">
        ${refs.length
          ? refs.map((r, i) => `<button class="p2-row" data-ub-i="${i}" style="width:100%;text-align:left">${ic(r.icon, 14, 'var(--t3)')}<span style="flex:1;min-width:0;display:flex;flex-direction:column"><span style="font-weight:500">${esc(r.title)}</span><span class="cap" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.sub)}</span></span>${r.goKind !== 'none' ? `<span class="cap" style="color:var(--acc-t)">Git</span>` : ''}</button>`).join('')
          : emptyBox('search', 'Hiçbir yerde kullanılmıyor.')}
      </div>
      <div style="display:flex;justify-content:flex-end"><button class="b sec" data-x="0">Kapat</button></div>
    </div>`;
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    w.onclick = e => {
      if (e.target === w || e.target.closest('[data-x]')) { close(); return; }
      const b = e.target.closest('[data-ub-i]');
      if (b) { close(); jumpToRef(refs[+b.dataset.ubI]); }
    };
    document.addEventListener('keydown', onKey);
    document.body.append(w);
  }

  /* ---- 1a) VARLIKLAR PANELİ ---- */
  function assetThumbSmall(a) {
    if (typeof athumb === 'function') return athumb(a);
    if (a.kind === 'bg') return ART.scene(a.art);
    return ic('grid', 18, 'var(--t3)');
  }

  function renderAssetsBody() {
    const q = st.assetQ.trim().toLocaleLowerCase('tr');
    const list = S.assets.filter(a =>
      (st.assetKind === 'all' || a.kind === st.assetKind)
      && (!q || a.name.toLocaleLowerCase('tr').includes(q) || (a.tags || []).some(t => t.toLocaleLowerCase('tr').includes(q)))
    );
    if (!S.assets.length) {
      return emptyBox('grid', 'Projede henüz varlık yok.', `<button class="b pri" data-a="openAssets">${ic('plus', 13)}İçe aktar</button>`);
    }
    if (!list.length) {
      return emptyBox('search', 'Eşleşen varlık bulunamadı.', `<button class="b sec" data-a="p2AssetReset">Filtreyi temizle</button>`);
    }
    if (st.assetView === 'list') {
      return list.map(a => `<div class="p2-row ${U.asset === a.id ? 'on' : ''}" data-a="p2AssetPick" data-id="${a.id}" data-p2-asset-dbl="${a.id}" data-p2-asset-ctx="${a.id}" style="cursor:pointer">
        <div class="p2-alist-th">${assetThumbSmall(a)}</div>
        <span style="flex:1;min-width:0;display:flex;flex-direction:column"><span class="p2-aname">${esc(a.name)}</span><span class="cap" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.meta)}</span></span>
        <button class="ib p2-row-more" data-a="p2AssetMenu" data-id="${a.id}" aria-label="Varlık seçenekleri">${ic('more', 13)}</button>
      </div>`).join('');
    }
    return `<div class="p2-agrid">${list.map(a => `<div class="p2-atile ${U.asset === a.id ? 'on' : ''}" data-a="p2AssetPick" data-id="${a.id}" data-p2-asset-dbl="${a.id}" data-p2-asset-ctx="${a.id}">
      <div class="p2-ath">${assetThumbSmall(a)}</div>
      <div class="p2-aname">${esc(a.name)}</div>
      <div class="cap" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.meta)}</div>
      <button class="ib p2-row-more" data-a="p2AssetMenu" data-id="${a.id}" aria-label="Varlık seçenekleri">${ic('more', 13)}</button>
    </div>`).join('')}</div>`;
  }

  DOCK.registerPanel({
    id: 'varliklar',
    ad: 'Varlıklar',
    ikon: 'grid',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const q = st.assetQ.trim().toLocaleLowerCase('tr');
      const count = S.assets.filter(a => (st.assetKind === 'all' || a.kind === st.assetKind) && (!q || a.name.toLocaleLowerCase('tr').includes(q) || (a.tags || []).some(t => t.toLocaleLowerCase('tr').includes(q)))).length;
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <div class="search">${ic('search', 13)}<input placeholder="Varlık ara" value="${esc(st.assetQ)}" oninput="P2.onAssetSearch(this.value)" aria-label="Varlık ara"></div>
          <button class="ib" data-a="p2AssetView" data-tip="${st.assetView === 'grid' ? 'Liste görünümü' : 'Izgara görünümü'}" aria-label="Görünüm">${ic(st.assetView === 'grid' ? 'choice' : 'grid', 14)}</button>
          <button class="ib" data-a="openAssets" data-tip="Tam kitaplıkta aç" aria-label="Tam kitaplık">${ic('popout', 14)}</button>
        </div>
        <div class="p2-bar" style="padding-top:6px">
          <div class="p2-pills">${AK_LIST.map(([k, icn, lab]) => `<button class="p2-pill ${st.assetKind === k ? 'on' : ''}" data-a="p2AssetKind" data-k="${k}">${ic(icn, 11)}${lab}</button>`).join('')}</div>
        </div>
        <div class="p2-scroll" id="p2-asset-list">${renderAssetsBody()}</div>
        <div class="p2-foot"><span class="num" id="p2-asset-cnt">${count} varlık</span><span class="cap">Çift tıkla: kitaplık</span></div>
      </div>`;
    },
  });

  /* ---- 1b) KONSOL PANELİ ---- */
  function renderConsoleBody() {
    const q = st.logQ.trim().toLocaleLowerCase('tr');
    const list = LOGS.filter(x => (st.logFilter === 'all' || x.level === st.logFilter) && (!q || x.msg.toLocaleLowerCase('tr').includes(q)));
    if (!LOGS.length) return emptyBox('terminal', 'Günlük kaydı yok.');
    if (!list.length) return emptyBox('search', 'Bu filtrede günlük kaydı yok.', `<button class="b sec" data-a="p2LogReset">Filtreyi temizle</button>`);
    const tagMap = { info: ['BİLGİ', 'p2-tag-info'], warn: ['UYARI', 'p2-tag-warn'], err: ['HATA', 'p2-tag-err'] };
    return list.map(x => {
      const [lab, cls] = tagMap[x.level] || tagMap.info;
      return `<div class="p2-log-row"><span class="p2-log-t num">${esc(x.time)}</span><span class="p2-tag ${cls}">${lab}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(x.msg)}">${esc(x.msg)}</span></div>`;
    }).join('');
  }

  DOCK.registerPanel({
    id: 'konsol',
    ad: 'Konsol',
    ikon: 'terminal',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const cInfo = LOGS.filter(x => x.level === 'info').length;
      const cWarn = LOGS.filter(x => x.level === 'warn').length;
      const cErr = LOGS.filter(x => x.level === 'err').length;
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <div class="p2-pills">
            <button class="p2-pill ${st.logFilter === 'all' ? 'on' : ''}" data-a="p2LogFilter" data-f="all">Tümü <span class="num">${LOGS.length}</span></button>
            <button class="p2-pill ${st.logFilter === 'info' ? 'on' : ''}" data-a="p2LogFilter" data-f="info">Bilgi <span class="num">${cInfo}</span></button>
            <button class="p2-pill ${st.logFilter === 'warn' ? 'on' : ''}" data-a="p2LogFilter" data-f="warn" style="${cWarn ? 'color:#E2BC78' : ''}">Uyarı <span class="num">${cWarn}</span></button>
            <button class="p2-pill ${st.logFilter === 'err' ? 'on' : ''}" data-a="p2LogFilter" data-f="err" style="${cErr ? 'color:#E5736A' : ''}">Hata <span class="num">${cErr}</span></button>
          </div>
          <div class="search" style="max-width:190px;margin-left:auto">${ic('search', 13)}<input placeholder="Günlükte ara" value="${esc(st.logQ)}" oninput="P2.onLogSearch(this.value)" aria-label="Günlükte ara"></div>
          <button class="b ghost" style="height:26px;padding:0 8px" data-a="p2LogClear" ${LOGS.length ? '' : 'disabled'}>${ic('trash', 12)}Temizle</button>
        </div>
        <div class="p2-scroll" id="p2-log-list">${renderConsoleBody()}</div>
      </div>`;
    },
  });

  /* ---- 1c) SORUNLAR PANELİ ---- */
  DOCK.registerPanel({
    id: 'sorunlar',
    ad: 'Sorunlar',
    ikon: 'warn',
    kipler: ['yaz', 'akis', 'sahne'],
    rozet() {
      const n = collectIssues().length;
      return n ? String(n) : '';
    },
    ciz() {
      const issues = collectIssues();
      if (!issues.length) {
        return `<div class="p2-wrap"><div class="p2-iss-sum">Sorun yok</div>${emptyBox('check', 'Projede sorun bulunamadı.')}</div>`;
      }
      return `<div class="p2-wrap">
        <div class="p2-iss-sum num">${issues.length} sorun</div>
        <div class="p2-scroll">${issues.map((it, i) => `<div class="p2-iss-row">
          <span style="display:inline-flex;color:${it.level === 'err' ? '#E5736A' : '#E2BC78'}">${ic(it.icon, 14)}</span>
          <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(it.text)}">${esc(it.text)}</span>
          <button class="b sec" style="height:24px;padding:0 9px;font-size:12px" data-a="p2IssueGo" data-i="${i}">Git</button>
        </div>`).join('')}</div>
      </div>`;
    },
  });

  /* ---- 1d) DEĞİŞKENLER PANELİ ---- */
  function varTypeOf(v) {
    if (typeof v.v === 'boolean') return 'bool';
    if (typeof v.v === 'number') return 'num';
    return 'str';
  }
  const VAR_TYPE_LABEL = { num: 'Sayı', bool: 'Evet/Hayır', str: 'Metin' };

  function renderVarsBody() {
    const q = st.varQ.trim().toLocaleLowerCase('tr');
    const list = (S.vars || []).filter(v => !q || (v.name || '').toLocaleLowerCase('tr').includes(q) || (v.id || '').toLocaleLowerCase('tr').includes(q));
    if (!S.vars?.length) {
      return emptyBox('var', 'Projede henüz değişken yok.', `<button class="b pri" data-a="p2VarAdd">${ic('plus', 13)}Değişken ekle</button>`);
    }
    if (!list.length) {
      return emptyBox('search', 'Eşleşen değişken yok.', `<button class="b sec" data-a="p2VarReset">Aramayı temizle</button>`);
    }
    const rows = list.map(v => {
      const t = varTypeOf(v);
      const valCtrl = t === 'bool'
        ? `<button class="b sec" style="height:26px;width:100%;font-size:12px" data-a="p2VarBool" data-id="${v.id}">${v.v ? 'Evet' : 'Hayır'}</button>`
        : t === 'num'
          ? `<input class="p2-vin num" type="number" value="${esc(v.v)}" onchange="P2.setVarVal('${v.id}',this.value)" aria-label="Başlangıç değeri">`
          : `<input class="p2-vin" value="${esc(v.v)}" onchange="P2.setVarVal('${v.id}',this.value)" aria-label="Başlangıç değeri">`;
      return `<div class="p2-vrow" data-p2-var-ctx="${v.id}">
        <input class="p2-vin" value="${esc(v.name)}" onchange="P2.setVarName('${v.id}',this.value)" aria-label="Değişken adı">
        <button class="p2-vtype" data-a="p2VarTypeMenu" data-id="${v.id}" aria-haspopup="menu"><span>${VAR_TYPE_LABEL[t]}</span>${ic('down', 11, 'var(--t3)')}</button>
        <div>${valCtrl}</div>
        <button class="ib p2-row-more" data-a="p2VarMenu" data-id="${v.id}" aria-label="Değişken seçenekleri">${ic('more', 13)}</button>
      </div>`;
    }).join('');
    return `<div class="p2-vtable"><div class="p2-vhead"><span>Ad</span><span>Tür</span><span>Başlangıç</span><span></span></div>${rows}</div>`;
  }

  DOCK.registerPanel({
    id: 'degiskenler',
    ad: 'Değişkenler',
    ikon: 'var',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <div class="search">${ic('search', 13)}<input placeholder="Değişken ara" value="${esc(st.varQ)}" oninput="P2.onVarSearch(this.value)" aria-label="Değişken ara"></div>
          <button class="b sec" style="height:28px;padding:0 9px" data-a="p2VarAdd">${ic('plus', 13)}Ekle</button>
        </div>
        <div class="p2-scroll" id="p2-var-list">${renderVarsBody()}</div>
        <div class="p2-foot"><span class="num">${(S.vars || []).length} değişken</span><span class="cap">⋯ Kullanıldığı yerler</span></div>
      </div>`;
    },
  });

  /* ---- 1e) DÜĞÜM KİTAPLIĞI ---- */
  function renderNodesBody() {
    const q = st.nodeQ.trim().toLocaleLowerCase('tr');
    let any = false;
    const html = NODE_CATS.map(cat => {
      const items = cat.kinds.filter(k => KIND[k] && (!q || KIND[k][1].toLocaleLowerCase('tr').includes(q) || cat.name.toLocaleLowerCase('tr').includes(q)));
      if (!items.length) return '';
      any = true;
      const open = q ? true : st.nodeOpen[cat.id] !== false;
      return `<button class="grp" data-a="p2NodeCat" data-c="${cat.id}">${ic(open ? 'down' : 'chev', 12, 'var(--t3)')}${esc(cat.name)}<span class="n num">${items.length}</span></button>` +
        (open ? items.map(k => `<button class="p2-node-row" draggable="true" data-a="p2NodeAdd" data-k="${k}" data-p2-drag-node="${k}">${ic(KIND[k][0], 14, 'var(--t3)')}<span style="flex:1">${esc(KIND[k][1])}</span><span class="cap">${U.view === 'akis' ? 'Sürükle / Ekle' : 'Ekle'}</span></button>`).join('') : '');
    }).join('');
    if (!any) return emptyBox('search', 'Eşleşen düğüm bulunamadı.', `<button class="b sec" data-a="p2NodeReset">Aramayı temizle</button>`);
    return html;
  }

  function makeSceneForNodeKind(kind, x, y) {
    const id = nid('s');
    const lab = KIND[kind]?.[1] || 'Yeni sahne';
    let blk;
    if (kind === 'line') { const ilk = Object.keys(S.characters || {})[0] || ''; blk = { id: nid('b'), t: 'line', who: ilk, face: S.characters[ilk]?.exprs[0]?.id || '', pos: 'orta', text: '' }; }
    else if (kind === 'choice') blk = { id: nid('b'), t: 'choice', options: [{ text: 'Seçenek 1', to: null }, { text: 'Seçenek 2', to: null }] };
    else if (kind === 'jump') blk = { id: nid('b'), t: 'jump', to: null };
    else if (kind === 'cond') blk = { id: nid('b'), t: 'cond', var: S.vars[0]?.id || '', text: '' };
    else blk = { id: nid('b'), t: 'narr', text: '' };
    mut('Yeni sahne: ' + lab, () => {
      S.scenes[id] = { title: 'Yeni ' + lab.toLocaleLowerCase('tr'), bg: 'cliff', x, y, blocks: [blk] };
      S.chapters[0].scenes.push(id);
      U.scene = id;
      U.sel = { k: 'scene', id };
    });
    toast(`Akış tuvaline "${lab}" sahnesi eklendi`);
  }

  DOCK.registerPanel({
    id: 'dugum',
    ad: 'Düğüm kitaplığı',
    ikon: 'branch',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <div class="search">${ic('search', 13)}<input placeholder="Düğüm ara" value="${esc(st.nodeQ)}" oninput="P2.onNodeSearch(this.value)" aria-label="Düğüm ara"></div>
        </div>
        <div class="p2-scroll" id="p2-node-list">${renderNodesBody()}</div>
        <div class="p2-foot"><span class="cap">${U.view === 'akis' ? 'Tuvale sürükle ya da tıkla' : U.view === 'yaz' ? 'Seçili bloğun altına ekler' : 'Yaz ya da Akış kipinde ekler'}</span></div>
      </div>`;
    },
  });

  /* ---- 1f) DİYALOG GEÇMİŞİ ---- */
  DOCK.registerPanel({
    id: 'gecmis',
    ad: 'Diyalog geçmişi',
    ikon: 'history',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const s = scene();
      if (!s) return emptyBox('history', 'Seçili sahne bulunamadı.');
      const blocks = s.blocks || [];
      let endIdx = blocks.length - 1;
      if (U.pvStep != null && U.pvStep >= 0 && U.pvStep < blocks.length) {
        endIdx = U.pvStep;
      } else if (U.sel?.k === 'block') {
        const idx = blocks.findIndex(b => b.id === U.sel.id);
        if (idx >= 0) endIdx = idx;
      }
      const items = blocks.slice(0, endIdx + 1).filter(b => b.t === 'line' || b.t === 'narr');
      if (!items.length) {
        return emptyBox('history', 'Bu sahnede henüz konuşma satırı yok.', U.view === 'yaz' ? `<button class="b sec" data-a="p2HistAddLine">${ic('plus', 13)}Konuşma ekle</button>` : '');
      }
      return `<div class="p2-wrap">
        <div class="p2-iss-sum">${esc(s.title)} · seçili satıra kadar <span class="num">${items.length}</span> satır</div>
        <div class="p2-scroll">${items.map(b => {
          const isLine = b.t === 'line';
          const who = isLine ? (S.characters[b.who]?.name || 'Anlatıcı') : 'Anlatım';
          const on = U.sel?.k === 'block' && U.sel.id === b.id;
          return `<button class="p2-hist-row ${on ? 'on' : ''}" data-a="p2HistPick" data-b="${b.id}">
            <span class="p2-hist-who ${isLine ? '' : 'narr'}">${esc(who)}</span>
            <span class="p2-hist-tx ${isLine ? '' : 'narr'}">${esc(b.text || 'Boş satır')}</span>
          </button>`;
        }).join('')}</div>
      </div>`;
    },
  });

  /* ---- 1g) BETİK (LUA) ---- */
  const LUA_KW = new Set(['and', 'break', 'do', 'else', 'elseif', 'end', 'false', 'for', 'function', 'goto', 'if', 'in', 'local', 'nil', 'not', 'or', 'repeat', 'return', 'then', 'true', 'until', 'while']);
  function highlightLua(code) {
    const re = /(--[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code)) !== null) {
      if (m.index > last) out += esc(code.slice(last, m.index));
      if (m[1]) out += `<span class="p2-lua-cm">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="p2-lua-str">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="p2-lua-num">${esc(m[3])}</span>`;
      else if (m[4]) out += LUA_KW.has(m[4]) ? `<span class="p2-lua-kw">${esc(m[4])}</span>` : esc(m[4]);
      last = re.lastIndex;
    }
    if (last < code.length) out += esc(code.slice(last));
    return out + (code.endsWith('\n') ? ' ' : '');
  }

  function ensureScripts() {
    if (!Array.isArray(S.scripts)) S.scripts = [];
    if (!st.scriptId || !S.scripts.some(x => x.id === st.scriptId)) st.scriptId = S.scripts[0]?.id || null;
    return S.scripts;
  }

  DOCK.registerPanel({
    id: 'betik',
    ad: 'Betik',
    ikon: 'code',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const scripts = ensureScripts();
      const cur = scripts.find(x => x.id === st.scriptId);
      if (!cur) {
        return emptyBox('code', 'Projede henüz Lua betiği yok.', `<button class="b pri" data-a="p2ScriptNew">${ic('plus', 13)}Yeni betik</button>`);
      }
      const lineCnt = Math.max(1, (cur.code || '').split('\n').length);
      const nums = Array.from({ length: lineCnt }, (_, i) => i + 1).join('\n');
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <button class="b sec" style="height:26px;padding:0 9px;font-size:12px" data-a="p2ScriptMenu" aria-haspopup="menu">${ic('code', 13, 'var(--t3)')}<span>${esc(cur.name)}</span>${ic('down', 11, 'var(--t3)')}</button>
          <button class="ib" style="width:26px;height:26px" data-a="p2ScriptNew" data-tip="Yeni betik" aria-label="Yeni betik">${ic('plus', 13)}</button>
          <span style="flex:1"></span>
          <span class="p2-hint-pill" data-tip="Lua yürütücüsü prototipte kapalı">${ic('warn', 12, 'var(--t3)')}Prototipte çalışmaz</span>
        </div>
        <div class="p2-code-wrap">
          <pre class="p2-gutter num" id="p2-lua-gut" aria-hidden="true">${nums}</pre>
          <div class="p2-code-area">
            <pre class="p2-code-hl" id="p2-lua-hl" aria-hidden="true">${highlightLua(cur.code || '')}</pre>
            <textarea class="p2-code-ta" id="p2-lua-ta" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" aria-label="Lua betik düzenleyici" oninput="P2.onScriptInput(this)" onscroll="P2.syncScriptScroll(this)">${esc(cur.code || '')}</textarea>
          </div>
        </div>
      </div>`;
    },
  });

  /* ---- 1h) KAYIT YUVALARI ---- */
  function ensureSaves() {
    if (!Array.isArray(S.saves) || S.saves.length !== 6) {
      S.saves = Array.from({ length: 6 }, (_, i) => ({ slot: i + 1, sceneId: null, date: '' }));
    }
    return S.saves;
  }

  function nowDateStr() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  DOCK.registerPanel({
    id: 'kayit',
    ad: 'Kayıt yuvaları',
    ikon: 'save',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const saves = ensureSaves();
      return `<div class="p2-wrap">
        <div class="p2-scroll">
          <div class="p2-sgrid">${saves.map(sl => {
            const sc = sl.sceneId && S.scenes[sl.sceneId];
            return `<div class="p2-slot">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                <span style="font-weight:500;font-size:12.5px">Yuva ${sl.slot}</span>
                ${sc ? `<span class="cap num">${esc(sl.date)}</span>` : '<span class="cap">Boş</span>'}
              </div>
              <div class="p2-slot-th">${sc ? sceneArt(sc) : '<span>Boş yuva</span>'}</div>
              <div style="font-size:12.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${sc ? 'var(--t1)' : 'var(--t4)'}">${sc ? esc(sc.title) : 'Boş yuva'}</div>
              <div class="p2-slot-act">
                <button class="b sec" data-a="p2SaveWrite" data-s="${sl.slot}">${sc ? 'Kaydet' : 'Buraya kaydet'}</button>
                ${sc ? `<button class="b pri" data-a="p2SaveLoad" data-s="${sl.slot}">Yükle</button>` : ''}
              </div>
            </div>`;
          }).join('')}</div>
        </div>
      </div>`;
    },
  });

  /* ---- 1i) ÇEVİRİ MASASI ---- */
  function collectTransRows() {
    if (!S.translations || typeof S.translations !== 'object') S.translations = {};
    const rows = [];
    for (const [sid, sc] of Object.entries(S.scenes)) {
      const add = (key, tr, bid) => {
        const entry = S.translations[key] || { en: '', status: 'incelenecek' };
        const status = TR_STATUS[entry.status] ? entry.status : 'incelenecek';
        const en = entry.en || '';
        const missing = status !== 'cevirme' && !en.trim();
        rows.push({ key, sid, bid, tr: tr || '', en, status, missing });
      };
      add(`${sid}.baslik`, sc.title, null);
      (sc.blocks || []).forEach(b => {
        if (b.t === 'narr' || b.t === 'line') add(`${sid}.${b.id}`, b.text, b.id);
        else if (b.t === 'choice') (b.options || []).forEach((o, i) => add(`${sid}.${b.id}.${i + 1}`, o.text, b.id));
      });
    }
    return rows;
  }

  function transStats(allRows) {
    const active = allRows.filter(r => r.status !== 'cevirme');
    const done = active.filter(r => r.en.trim()).length;
    const pct = active.length ? Math.round((done / active.length) * 100) : 100;
    return { total: allRows.length, active: active.length, done, pct };
  }

  function renderTransBody(allRows) {
    const q = st.trQ.trim().toLocaleLowerCase('tr');
    const shown = allRows.filter(r =>
      (!st.trOnlyMiss || r.missing)
      && (!q || r.key.toLocaleLowerCase('tr').includes(q) || r.tr.toLocaleLowerCase('tr').includes(q) || r.en.toLocaleLowerCase('tr').includes(q))
    );
    if (!allRows.length) return emptyBox('globe', 'Çevrilecek satır bulunamadı.');
    if (!shown.length) {
      return emptyBox('check', st.trOnlyMiss ? 'Eksik çeviri yok.' : 'Eşleşen satır bulunamadı.', `<button class="b sec" data-a="p2TrReset">Tüm satırları göster</button>`);
    }
    return shown.map(r => `<div class="p2-tr-row ${r.missing ? 'miss' : ''} ${st.trSel.has(r.key) ? 'sel' : ''}" data-p2-tr-key="${esc(r.key)}" data-p2-tr-sid="${r.sid}" data-p2-tr-bid="${r.bid || ''}">
      <input type="checkbox" ${st.trSel.has(r.key) ? 'checked' : ''} onchange="P2.toggleTrSel('${esc(r.key)}',this.checked)" aria-label="Satırı seç">
      <span class="p2-tr-key" title="${esc(r.key)}">${esc(r.key)}</span>
      <span class="p2-tr-src" title="${esc(r.tr)}">${esc(r.tr || '—')}</span>
      <input class="p2-vin" value="${esc(r.en)}" placeholder="${r.status === 'cevirme' ? 'Çevrilmeyecek' : 'İngilizce çeviri'}" oninput="P2.onTrInput('${esc(r.key)}',this)" aria-label="İngilizce çeviri">
      <button class="p2-vtype" data-a="p2TrStatusMenu" data-k="${esc(r.key)}" aria-haspopup="menu"><span>${TR_STATUS[r.status]}</span>${ic('down', 11, 'var(--t3)')}</button>
    </div>`).join('');
  }

  DOCK.registerPanel({
    id: 'ceviri',
    ad: 'Çeviri masası',
    ikon: 'globe',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const allRows = collectTransRows();
      const stats = transStats(allRows);
      const selInAll = allRows.filter(r => st.trSel.has(r.key)).length;
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <div class="search" style="max-width:220px">${ic('search', 13)}<input placeholder="Anahtar veya metin ara" value="${esc(st.trQ)}" oninput="P2.onTrSearch(this.value)" aria-label="Çeviri ara"></div>
          <div class="p2-tr-prog" id="p2-tr-prog"><div class="p2-tr-bar"><i style="width:${stats.pct}%"></i></div><span class="num">%${stats.pct}</span></div>
          <span style="flex:1"></span>
          <label style="display:inline-flex;align-items:center;gap:7px;font-size:12px;color:var(--t2);cursor:pointer">
            <span>Yalnız eksikler</span>
            <button class="sw ${st.trOnlyMiss ? 'on' : ''}" role="switch" aria-checked="${st.trOnlyMiss}" data-a="p2TrOnlyMiss" aria-label="Yalnız eksikler"></button>
          </label>
        </div>
        <div class="p2-tr-head"><span></span><span>Anahtar</span><span>Türkçe</span><span>İngilizce</span><span>Durum</span></div>
        <div class="p2-scroll" id="p2-tr-list">${renderTransBody(allRows)}</div>
        <div class="p2-foot"><span class="num" id="p2-tr-foot">${allRows.length} satırdan ${selInAll} seçili</span>${selInAll ? `<button class="b ghost" style="height:22px;padding:0 6px;font-size:12px" data-a="p2TrClearSel">Seçimi temizle</button>` : '<span class="cap">Sağ tık: durum değiştir</span>'}</div>
      </div>`;
    },
  });

  /* ---- 1j) VARLIK MAĞAZASI ---- */
  function storeThumb(pk) {
    if (pk.art) return ART.scene(pk.art);
    if (pk.seed) return typeof wave === 'function' ? wave(pk.seed, 160, 38) : ic('sound', 22, 'var(--t3)');
    if (pk.bust) return `<div style="height:100%;aspect-ratio:200/250;margin-top:10%">${ART.bust(pk.bust, { bg: false })}</div>`;
    return `<span class="lit" style="font-size:32px;color:var(--t2)">Aa</span>`;
  }

  function renderStoreBody() {
    const q = st.storeQ.trim().toLocaleLowerCase('tr');
    const list = STORE_PACKS.filter(pk =>
      (st.storeKind === 'all' || pk.kind === st.storeKind)
      && (!q || pk.name.toLocaleLowerCase('tr').includes(q) || pk.kindLabel.toLocaleLowerCase('tr').includes(q))
    );
    if (!list.length) {
      return emptyBox('store', 'Eşleşen mağaza paketi bulunamadı.', `<button class="b sec" data-a="p2StoreReset">Filtreyi temizle</button>`);
    }
    return `<div class="p2-mgrid">${list.map(pk => `<div class="p2-mcard">
      <div class="p2-mth">${storeThumb(pk)}</div>
      <div style="font-weight:500;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(pk.name)}</div>
      <div class="cap" style="display:flex;justify-content:space-between;gap:6px"><span>${esc(pk.author)} · ${esc(pk.kindLabel)}</span><span class="num">${esc(pk.size)}</span></div>
      <button class="b sec" style="height:26px;font-size:12px;opacity:.7" data-a="p2StoreOffline">${ic('store', 12)}Çevrimdışı</button>
    </div>`).join('')}</div>`;
  }

  DOCK.registerPanel({
    id: 'magaza',
    ad: 'Varlık mağazası',
    ikon: 'store',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const kinds = [['all', 'Tümü'], ['bg', 'Arka plan'], ['char', 'Karakter'], ['sound', 'Ses'], ['font', 'Yazı tipi']];
      return `<div class="p2-wrap">
        <div class="p2-offline">${ic('warn', 14, 'var(--t3)')}<span>Mağaza prototipte çevrimdışı; aşağıdaki paketler yalnızca örnek önizlemedir.</span></div>
        <div class="p2-bar">
          <div class="search">${ic('search', 13)}<input placeholder="Paket ara" value="${esc(st.storeQ)}" oninput="P2.onStoreSearch(this.value)" aria-label="Paket ara"></div>
          <div class="p2-pills">${kinds.map(([k, lab]) => `<button class="p2-pill ${st.storeKind === k ? 'on' : ''}" data-a="p2StoreKind" data-k="${k}">${lab}</button>`).join('')}</div>
        </div>
        <div class="p2-scroll" id="p2-store-list">${renderStoreBody()}</div>
      </div>`;
    },
  });

  /* ---- EYLEMLER ---- */
  function openAssetMenu(anchor, id, posOpt) {
    const a = S.assets.find(x => x.id === id);
    if (!a) return;
    const items = [
      { label: 'Tam kitaplıkta aç', icon: 'popout', run: () => { U.asset = a.id; A.openAssets(); U.ascope = a.scope; U.afolder = null; render(); } },
      { label: 'Kullanıldığı yerler…', icon: 'search', run: () => openUsedBy('asset', a.id) },
    ];
    if (a.kind === 'bg') {
      items.push('-', {
        label: 'Bu sahnenin arka planı yap',
        icon: 'image',
        run: () => {
          mut('Arka plan', () => {
            if (a.url) scene().bgUrl = a.url;
            else { scene().bg = a.art; delete scene().bgUrl; }
          });
          toast(`${scene().title} arka planı değişti`);
        },
      });
    }
    menu(anchor, items, posOpt || {});
  }

  function openVarMenu(anchor, id, posOpt) {
    const v = S.vars.find(x => x.id === id);
    if (!v) return;
    menu(anchor, [
      { label: 'Kullanıldığı yerler…', icon: 'search', run: () => openUsedBy('var', v.id) },
      '-',
      {
        label: 'Sil',
        icon: 'close',
        danger: true,
        run: () => {
          const before = snap();
          mut('Değişken sil', () => { S.vars = S.vars.filter(x => x.id !== v.id); });
          toast(`"${v.name}" silindi`, () => { restore(before); render(); });
        },
      },
    ], posOpt || {});
  }

  function openTrStatusMenu(anchor, key, sid, bid, posOpt) {
    const cur = S.translations?.[key]?.status || 'incelenecek';
    const setSt = next => {
      mut('Çeviri durumu', () => {
        if (!S.translations) S.translations = {};
        if (!S.translations[key]) S.translations[key] = { en: '', status: next };
        else S.translations[key].status = next;
      });
    };
    const items = Object.entries(TR_STATUS).map(([k, lab]) => ({ label: lab, checked: cur === k, run: () => setSt(k) }));
    if (sid && S.scenes[sid]) {
      items.push('-', { label: 'Sahneye git', icon: 'jump', run: () => jumpToRef(bid ? { goKind: 'block', sid, bid } : { goKind: 'scene-yaz', sid }) });
    }
    menu(anchor, items, posOpt || {});
  }

  A.p2CharMenu = (el, e) => {
    e?.stopPropagation();
    const cid = el.dataset.c;
    if (!S.characters[cid]) return;
    menu(el, [
      { label: 'Düzenle', icon: 'edit', run: () => { U.char = cid; U.back = U.view; go('karakter'); } },
      { label: 'Kullanıldığı yerler…', icon: 'search', run: () => openUsedBy('char', cid) },
    ]);
  };

  A.p2AssetPick = (el, e) => {
    if (e.target.closest('button')) return;
    U.asset = el.dataset.id;
    DOCK.refresh(['varliklar']);
  };
  A.p2AssetMenu = (el, e) => { e.stopPropagation(); openAssetMenu(el, el.dataset.id); };
  A.p2AssetKind = el => { st.assetKind = el.dataset.k; DOCK.refresh(['varliklar']); };
  A.p2AssetView = () => { st.assetView = st.assetView === 'grid' ? 'list' : 'grid'; DOCK.refresh(['varliklar']); };
  A.p2AssetReset = () => { st.assetKind = 'all'; st.assetQ = ''; DOCK.refresh(['varliklar']); };

  A.p2LogFilter = el => { st.logFilter = el.dataset.f; DOCK.refresh(['konsol']); };
  A.p2LogClear = () => clearLogs();
  A.p2LogReset = () => { st.logFilter = 'all'; st.logQ = ''; DOCK.refresh(['konsol']); };

  A.p2IssueGo = el => {
    const it = collectIssues()[+el.dataset.i];
    if (it) jumpToRef(it);
  };

  A.p2VarAdd = () => {
    const id = nid('v');
    mut('Değişken ekle', () => {
      if (!Array.isArray(S.vars)) S.vars = [];
      S.vars.push({ id, name: 'Yeni değişken', v: 0 });
    });
  };
  A.p2VarReset = () => { st.varQ = ''; DOCK.refresh(['degiskenler']); };
  A.p2VarBool = el => {
    const v = S.vars.find(x => x.id === el.dataset.id);
    if (!v) return;
    mut('Değişken değeri', () => { v.v = !v.v; });
  };
  A.p2VarTypeMenu = (el, e) => {
    e.stopPropagation();
    const v = S.vars.find(x => x.id === el.dataset.id);
    if (!v) return;
    const cur = varTypeOf(v);
    const setType = t => {
      if (t === cur) return;
      mut('Değişken türü', () => {
        if (t === 'bool') v.v = Boolean(v.v);
        else if (t === 'num') v.v = Number(v.v) || 0;
        else v.v = String(v.v ?? '');
      });
    };
    menu(el, [
      { label: 'Sayı', checked: cur === 'num', run: () => setType('num') },
      { label: 'Evet/Hayır', checked: cur === 'bool', run: () => setType('bool') },
      { label: 'Metin', checked: cur === 'str', run: () => setType('str') },
    ], { w: 150 });
  };
  A.p2VarMenu = (el, e) => { e.stopPropagation(); openVarMenu(el, el.dataset.id); };

  A.p2NodeCat = el => { st.nodeOpen[el.dataset.c] = st.nodeOpen[el.dataset.c] === false; DOCK.refresh(['dugum']); };
  A.p2NodeReset = () => { st.nodeQ = ''; DOCK.refresh(['dugum']); };
  A.p2NodeAdd = el => {
    const k = el.dataset.k;
    if (U.view === 'yaz' && typeof addBlock === 'function') {
      addBlock(k, '', true);
      return;
    }
    if (U.view === 'akis') {
      const cv = $('#cv');
      const r = cv ? cv.getBoundingClientRect() : { width: 800, height: 500 };
      const wx = Math.round(((r.width / 2 - U.pan.x) / U.zoom - (typeof NODE_W === 'number' ? NODE_W / 2 : 125)) / 10) * 10;
      const wy = Math.round(((r.height / 2 - U.pan.y) / U.zoom - 70) / 10) * 10;
      makeSceneForNodeKind(k, wx, wy);
      return;
    }
    toast(`"${KIND[k]?.[1] || k}" eklemek için Yaz ya da Akış kipine geç`);
  };

  A.p2HistPick = el => {
    const bid = el.dataset.b;
    U.sel = { k: 'block', id: bid };
    U.pvStep = null;
    render();
    setTimeout(() => $(`.blk[data-b="${bid}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 20);
  };
  A.p2HistAddLine = () => { if (typeof addBlock === 'function') addBlock('line', '', true); };

  A.p2ScriptMenu = el => {
    const scripts = ensureScripts();
    menu(el, scripts.map(sc => ({
      label: sc.name,
      icon: 'code',
      checked: sc.id === st.scriptId,
      run: () => { st.scriptId = sc.id; DOCK.refresh(['betik']); },
    })), { w: 200 });
  };
  A.p2ScriptNew = () => {
    const scripts = ensureScripts();
    let n = 1;
    while (scripts.some(x => x.name === `betik_${n}.lua`)) n++;
    const id = nid('sc');
    const name = `betik_${n}.lua`;
    mut('Yeni betik', () => {
      scripts.push({ id, name, code: `-- ${name}\nlocal function calistir()\n  return true\nend\n\nreturn calistir\n` });
      st.scriptId = id;
    });
  };

  A.p2SaveWrite = el => {
    const slotNum = +el.dataset.s;
    const saves = ensureSaves();
    const sl = saves.find(x => x.slot === slotNum);
    if (!sl) return;
    mut(`Kayıt yuvası ${slotNum}`, () => {
      sl.sceneId = U.scene;
      sl.date = nowDateStr();
    });
    toast(`Yuva ${slotNum} kaydedildi: ${scene()?.title || ''}`);
  };
  A.p2SaveLoad = el => {
    const slotNum = +el.dataset.s;
    const sl = ensureSaves().find(x => x.slot === slotNum);
    const sc = sl?.sceneId && S.scenes[sl.sceneId];
    if (!sc) return;
    log(`Kayıt yuvası yüklendi: Yuva ${slotNum} (${sc.title})`, 'info');
    toast(`Yuva ${slotNum} yüklendi: ${sc.title} (prototip görseli)`);
  };

  A.p2TrOnlyMiss = () => { st.trOnlyMiss = !st.trOnlyMiss; DOCK.refresh(['ceviri']); };
  A.p2TrReset = () => { st.trOnlyMiss = false; st.trQ = ''; DOCK.refresh(['ceviri']); };
  A.p2TrClearSel = () => { st.trSel.clear(); DOCK.refresh(['ceviri']); };
  A.p2TrStatusMenu = (el, e) => {
    e.stopPropagation();
    const row = el.closest('[data-p2-tr-key]');
    openTrStatusMenu(el, el.dataset.k, row?.dataset.p2TrSid, row?.dataset.p2TrBid);
  };

  A.p2StoreKind = el => { st.storeKind = el.dataset.k; DOCK.refresh(['magaza']); };
  A.p2StoreReset = () => { st.storeKind = 'all'; st.storeQ = ''; DOCK.refresh(['magaza']); };
  A.p2StoreOffline = () => toast('Mağaza prototipte çevrimdışı');

  /* ---- GLOBAL OLAYLAR (ÇİFT TIK, SAĞ TIK, SÜRÜKLEME) ---- */
  document.addEventListener('dblclick', e => {
    const aEl = e.target.closest('[data-p2-asset-dbl]');
    if (!aEl || e.target.closest('button')) return;
    const a = S.assets.find(x => x.id === aEl.dataset.p2AssetDbl);
    if (!a) return;
    U.asset = a.id;
    A.openAssets();
    U.ascope = a.scope;
    U.afolder = null;
    render();
  });

  document.addEventListener('contextmenu', e => {
    const charRow = e.target.closest('[data-char-ctx]');
    if (charRow) {
      e.preventDefault();
      const cid = charRow.dataset.charCtx;
      menu(charRow, [
        { label: 'Düzenle', icon: 'edit', run: () => { U.char = cid; U.back = U.view; go('karakter'); } },
        { label: 'Kullanıldığı yerler…', icon: 'search', run: () => openUsedBy('char', cid) },
      ], { x: e.clientX, y: e.clientY });
      return;
    }
    const aRow = e.target.closest('[data-p2-asset-ctx]');
    if (aRow) {
      e.preventDefault();
      openAssetMenu(aRow, aRow.dataset.p2AssetCtx, { x: e.clientX, y: e.clientY });
      return;
    }
    const vRow = e.target.closest('[data-p2-var-ctx]');
    if (vRow) {
      e.preventDefault();
      openVarMenu(vRow, vRow.dataset.p2VarCtx, { x: e.clientX, y: e.clientY });
      return;
    }
    const trRow = e.target.closest('[data-p2-tr-key]');
    if (trRow) {
      e.preventDefault();
      openTrStatusMenu(trRow, trRow.dataset.p2TrKey, trRow.dataset.p2TrSid, trRow.dataset.p2TrBid, { x: e.clientX, y: e.clientY });
    }
  });

  document.addEventListener('dragstart', e => {
    const nr = e.target.closest('[data-p2-drag-node]');
    if (!nr) return;
    e.dataTransfer.setData('text/rowl-node', nr.dataset.p2DragNode);
    e.dataTransfer.effectAllowed = 'copy';
  });

  /* ---- DIŞA AKTARIM (INLINE HANDLER VE POPOUT KÖPRÜSÜ) ---- */
  window.P2 = {
    openUsedBy,
    dropNodeOnAkis(kind, x, y) {
      makeSceneForNodeKind(kind, x, y);
    },
    onAssetSearch(val) {
      st.assetQ = val;
      const box = $('#p2-asset-list');
      if (box) box.innerHTML = renderAssetsBody();
      const q = val.trim().toLocaleLowerCase('tr');
      const cnt = S.assets.filter(a => (st.assetKind === 'all' || a.kind === st.assetKind) && (!q || a.name.toLocaleLowerCase('tr').includes(q) || (a.tags || []).some(t => t.toLocaleLowerCase('tr').includes(q)))).length;
      const cEl = $('#p2-asset-cnt');
      if (cEl) cEl.textContent = `${cnt} varlık`;
    },
    onLogSearch(val) {
      st.logQ = val;
      const box = $('#p2-log-list');
      if (box) box.innerHTML = renderConsoleBody();
    },
    onVarSearch(val) {
      st.varQ = val;
      const box = $('#p2-var-list');
      if (box) box.innerHTML = renderVarsBody();
    },
    onNodeSearch(val) {
      st.nodeQ = val;
      const box = $('#p2-node-list');
      if (box) box.innerHTML = renderNodesBody();
    },
    onStoreSearch(val) {
      st.storeQ = val;
      const box = $('#p2-store-list');
      if (box) box.innerHTML = renderStoreBody();
    },
    onTrSearch(val) {
      st.trQ = val;
      const box = $('#p2-tr-list');
      if (box) box.innerHTML = renderTransBody(collectTransRows());
    },
    setVarName(id, val) {
      const v = S.vars.find(x => x.id === id);
      const next = val.trim();
      if (!v || !next || next === v.name) return;
      mut('Değişken adı', () => { v.name = next; });
    },
    setVarVal(id, val) {
      const v = S.vars.find(x => x.id === id);
      if (!v) return;
      const next = varTypeOf(v) === 'num' ? (Number(val) || 0) : String(val);
      if (next === v.v) return;
      mut('Değişken değeri', () => { v.v = next; });
    },
    onScriptInput(ta) {
      const cur = ensureScripts().find(x => x.id === st.scriptId);
      if (!cur) return;
      if (!ta._h) { H.past.push(snap()); H.fut = []; ta._h = 1; }
      cur.code = ta.value;
      U.dirty = true;
      const sv = $('#saved'); if (sv) sv.textContent = 'Kaydediliyor';
      savedSoon();
      const hl = $('#p2-lua-hl');
      if (hl) hl.innerHTML = highlightLua(cur.code);
      const gut = $('#p2-lua-gut');
      if (gut) {
        const lineCnt = Math.max(1, cur.code.split('\n').length);
        gut.textContent = Array.from({ length: lineCnt }, (_, i) => i + 1).join('\n');
      }
      this.syncScriptScroll(ta);
    },
    syncScriptScroll(ta) {
      const hl = $('#p2-lua-hl');
      const gut = $('#p2-lua-gut');
      if (hl) { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; }
      if (gut) gut.scrollTop = ta.scrollTop;
    },
    onTrInput(key, inp) {
      if (!inp._h) { H.past.push(snap()); H.fut = []; inp._h = 1; }
      if (!S.translations) S.translations = {};
      if (!S.translations[key]) S.translations[key] = { en: '', status: 'incelenecek' };
      S.translations[key].en = inp.value;
      U.dirty = true;
      const sv = $('#saved'); if (sv) sv.textContent = 'Kaydediliyor';
      savedSoon();
      const row = inp.closest('.p2-tr-row');
      if (row) {
        const isMiss = S.translations[key].status !== 'cevirme' && !inp.value.trim();
        row.classList.toggle('miss', isMiss);
      }
      const stats = transStats(collectTransRows());
      const prog = $('#p2-tr-prog');
      if (prog) prog.innerHTML = `<div class="p2-tr-bar"><i style="width:${stats.pct}%"></i></div><span class="num">%${stats.pct}</span>`;
    },
    toggleTrSel(key, checked) {
      if (checked) st.trSel.add(key); else st.trSel.delete(key);
      const row = $(`.p2-tr-row[data-p2-tr-key="${CSS.escape(key)}"]`);
      if (row) row.classList.toggle('sel', checked);
      const allRows = collectTransRows();
      const selInAll = allRows.filter(r => st.trSel.has(r.key)).length;
      const ft = $('#p2-tr-foot');
      if (ft) ft.textContent = `${allRows.length} satırdan ${selInAll} seçili`;
    },
    afterRender() {
      const ta = $('#p2-lua-ta');
      if (ta) this.syncScriptScroll(ta);
    },
  };
})();
