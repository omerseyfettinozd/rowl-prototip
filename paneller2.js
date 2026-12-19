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
    logKaynak: 'all',
    logQ: '',
    varQ: '',
    nodeQ: '',
    nodeOpen: { hikaye: true, sahne: true, mantik: true },
    scriptId: null,
    trQ: '',
    trOnlyMiss: false,
    trLang: 'en',
    trSahte: false,
    trSel: new Set(),
    storeKind: 'all',
    storeQ: '',
    kayitSayfa: 1,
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
    if (window.ROWL) {
      const ekSorunlar = ROWL.cagir('linter', S);
      let ekI = 0;
      for (const liste of ekSorunlar) {
        if (!Array.isArray(liste)) continue;
        for (const it of liste) {
          if (!it || !it.metin) continue;
          const taban = {
            id: 'ext:' + (ekI++),
            level: it.seviye === 'hata' ? 'err' : 'warn',
            icon: it.ikon || 'warn',
            text: String(it.metin),
          };
          if (it.blok && it.sahne) out.push({ ...taban, goKind: 'block', sid: it.sahne, bid: it.blok });
          else if (it.sahne) out.push({ ...taban, goKind: 'scene-yaz', sid: it.sahne });
          else out.push({ ...taban, goKind: 'none' });
        }
      }
    }
    return out;
  }
  window.collectIssues = collectIssues;

  // B-03: Açılışta projedeki gerçek sorunları konsola bir kez özetle; proje açılış kancaları
  // (örnek sahneler) yüklendikten sonra hesaplanır, yoksa bayat SEED sayısı yazılırdı.
  const ozetle = () => {
    const initIssues = collectIssues();
    if (initIssues.length && typeof log === 'function') {
      log(`Projede ${initIssues.length} sorun algılandı (Sorunlar paneline bak)`, 'warn');
    }
  };
  if (document.readyState === 'complete') ozetle();
  else addEventListener('load', ozetle, { once: true });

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
              (o.ops || []).forEach(op => {
                if (op && op.var === id) {
                  const lab = typeof optOpLabel === 'function' ? optOpLabel(op) : id;
                  out.push({ icon: 'choice', title: s.title, sub: `Seçenek: ${o.text || 'Seçenek'} (${lab})`, goKind: 'block', sid, bid: b.id });
                }
              });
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
      sayfaAc('karakter');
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
    id: 'varlik-mini',
    ad: 'Varlık listesi',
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
  /* Z2/GT-05: yapılandırılmış girdiler {zaman, seviye, kaynak, ileti} + kaynak süzgeci */
  function logKaynak(x) { return x.kaynak || x.source || 'editör'; }
  function gorunurKayitlar() {
    const q = st.logQ.trim().toLocaleLowerCase('tr');
    return LOGS.filter(x => (st.logFilter === 'all' || x.level === st.logFilter)
      && (st.logKaynak === 'all' || logKaynak(x) === st.logKaynak)
      && (!q || (x.msg || x.ileti || '').toLocaleLowerCase('tr').includes(q)));
  }
  function renderConsoleBody() {
    const list = gorunurKayitlar();
    if (!LOGS.length) return emptyBox('terminal', 'Günlük kaydı yok.');
    if (!list.length) return emptyBox('search', 'Bu filtrede günlük kaydı yok.', `<button class="b sec" data-a="p2LogReset">Filtreyi temizle</button>`);
    const tagMap = { info: ['BİLGİ', 'p2-tag-info'], warn: ['UYARI', 'p2-tag-warn'], err: ['HATA', 'p2-tag-err'] };
    return list.map(x => {
      const [lab, cls] = tagMap[x.level] || tagMap.info;
      return `<div class="p2-log-row"><span class="p2-log-t num">${esc(x.time)}</span><span class="p2-tag ${cls}">${lab}</span><span class="cap" title="Kaynak: ${esc(logKaynak(x))}">${esc(logKaynak(x))}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(x.msg)}">${esc(x.msg)}</span></div>`;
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
        <div class="p2-bar" style="padding-top:6px">
          <div class="p2-pills" data-tur="konsol-kaynak">
            ${[['all','Tümü'],['oyun','Oyun'],['betik','Betik'],['editör','Editör'],['ses','Ses']].map(([v,l]) => `<button class="p2-pill ${st.logKaynak === v ? 'on' : ''}" data-a="p2LogKaynak" data-f="${v}" data-tur="konsol-kaynak-${v}">${l}</button>`).join('')}
          </div>
          <button class="b sec" style="height:26px;padding:0 8px;margin-left:auto" data-a="p2LogJson" data-tur="konsol-json-indir" title="Görünen kayıtları yapılandırılmış JSON olarak indir">${ic('download', 12)}JSON olarak indir</button>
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
    if (v.tur && ['num', 'bool', 'str', 'list', 'map'].includes(v.tur)) return v.tur;
    if (Array.isArray(v.v)) return 'list';
    if (v.v && typeof v.v === 'object') return 'map';
    if (typeof v.v === 'boolean') return 'bool';
    if (typeof v.v === 'number') return 'num';
    return 'str';
  }
  const VAR_TYPE_LABEL = { num: 'Sayı', bool: 'Evet/Hayır', str: 'Metin', list: 'Liste', map: 'Sözlük' };
  function varClamp(v, val) {
    if (varTypeOf(v) !== 'num') return val;
    let n = Number(val);
    if (isNaN(n)) return val;
    if (typeof v.min === 'number' && isFinite(v.min)) n = Math.max(v.min, n);
    if (typeof v.max === 'number' && isFinite(v.max)) n = Math.min(v.max, n);
    return n;
  }
  function varMapValConv(s) {
    const t = String(s ?? '').trim();
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : String(s ?? '');
  }

  function renderVarsBody() {
    const q = st.varQ.trim().toLocaleLowerCase('tr');
    const list = (S.vars || []).filter(v => !q || (v.name || '').toLocaleLowerCase('tr').includes(q) || (v.id || '').toLocaleLowerCase('tr').includes(q));
    if (!S.vars?.length) {
      return emptyBox('var', 'Projede henüz değişken yok.', `<button class="b pri" data-a="p2VarAdd">${ic('plus', 13)}Değişken ekle</button>`);
    }
    if (!list.length) {
      return emptyBox('search', 'Eşleşen değişken yok.', `<button class="b sec" data-a="p2VarReset">Aramayı temizle</button>`);
    }
    const esyaAdi = x => { const e = (S.esyalar || []).find(y => y && y.id === x); return e ? (e.ad || String(x)) : null; };
    const rows = list.map(v => {
      const t = varTypeOf(v);
      const degerYazi = x => window.ROWL && typeof ROWL.degerMetni === 'function' ? ROWL.degerMetni(x) : (x === null || x === undefined ? '' : String(x));
      const valCtrl = t === 'bool'
        ? `<button class="b sec" style="height:26px;width:100%;font-size:12px" data-a="p2VarBool" data-id="${v.id}">${v.v ? 'Evet' : 'Hayır'}</button>`
        : t === 'num'
          ? `<input class="p2-vin num" type="number" value="${esc(v.v)}" onchange="P2.setVarVal('${v.id}',this.value)" aria-label="Başlangıç değeri">`
          : t === 'list'
            ? `<span class="cap" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(degerYazi(v.v))}">${esc(Array.isArray(v.v) && v.v.length ? degerYazi(v.v) : 'Boş liste')}</span>`
            : t === 'map'
              ? `<span class="cap" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(degerYazi(v.v))}">${esc(v.v && typeof v.v === 'object' && Object.keys(v.v).length ? degerYazi(v.v) : 'Boş sözlük')}</span>`
              : `<input class="p2-vin" value="${esc(v.v ?? '')}" onchange="P2.setVarVal('${v.id}',this.value)" aria-label="Başlangıç değeri">`;
      const kaliciDepo = window.ROWL && typeof ROWL.kaliciDeger === 'function' ? ROWL.kaliciDeger(v.id) : undefined;
      const kapsamSel = `<select class="p2-vin" style="width:auto;min-width:128px" data-tur="degisken-kapsam" onchange="P2.setVarScope('${v.id}',this.value)" aria-label="Değişken kapsamı"><option value="oyun" ${v.kapsam !== 'kalici' ? 'selected' : ''}>Bu oyun</option><option value="kalici" ${v.kapsam === 'kalici' ? 'selected' : ''}>Tüm oyunlar (kalıcı)</option></select>`;
      const kaliciNotu = v.kapsam === 'kalici' && kaliciDepo !== undefined
        ? `<span class="cap">Kalıcı değer: ${esc(degerYazi(kaliciDepo))}</span>` : '';
      let detail = '';
      if (t === 'list') {
        const items = Array.isArray(v.v) ? v.v : [];
        detail = items.map((x, i) => { const ad = esyaAdi(x); const alan = ad !== null ? `<span class="cap" style="display:inline-flex;align-items:center;height:26px;padding:0 8px">${esc(ad)}</span>` : `<input class="p2-vin" style="width:104px" data-tur="degisken-liste-oge" value="${esc(x ?? '')}" onchange="P2.setVarListItem('${v.id}',${i},this.value)" aria-label="Liste öğesi ${i + 1}">`; return `<span style="display:inline-flex;gap:2px;align-items:center">${alan}<button class="ib" style="height:26px;width:26px" data-a="p2VarListDel" data-id="${v.id}" data-i="${i}" aria-label="Öğeyi sil">${ic('close', 12)}</button></span>`; }).join('') +
          `<button class="b sec" style="height:26px;padding:0 9px" data-a="p2VarListAdd" data-id="${v.id}" data-tur="degisken-liste-ekle">${ic('plus', 12)}Öğe ekle</button>`;
      } else if (t === 'map') {
        const keys = (v.v && typeof v.v === 'object' && !Array.isArray(v.v)) ? Object.keys(v.v) : [];
        detail = keys.map((k, i) => { const kAd = esyaAdi(k), vAd = esyaAdi(v.v[k]); const kAlan = kAd !== null ? `<span class="cap" style="display:inline-flex;align-items:center;height:26px;padding:0 8px">${esc(kAd)}</span>` : `<input class="p2-vin" style="width:82px" data-tur="degisken-sozluk-anahtar" value="${esc(k)}" onchange="P2.setVarMapKey('${v.id}',${i},this.value)" aria-label="Sözlük anahtarı">`; const vAlan = vAd !== null ? `<span class="cap" style="display:inline-flex;align-items:center;height:26px;padding:0 8px">${esc(vAd)}</span>` : `<input class="p2-vin" style="width:72px" data-tur="degisken-sozluk-deger" value="${esc(v.v[k] ?? '')}" onchange="P2.setVarMapVal('${v.id}',${i},this.value)" aria-label="Sözlük değeri">`; return `<span style="display:inline-flex;gap:2px;align-items:center">${kAlan}<span class="cap">:</span>${vAlan}<button class="ib" style="height:26px;width:26px" data-a="p2VarMapDel" data-id="${v.id}" data-i="${i}" aria-label="Anahtarı sil">${ic('close', 12)}</button></span>`; }).join('') +
          `<button class="b sec" style="height:26px;padding:0 9px" data-a="p2VarMapAdd" data-id="${v.id}" data-tur="degisken-sozluk-ekle">${ic('plus', 12)}Anahtar ekle</button>`;
      } else if (t === 'num') {
        detail = `<label class="cap" style="display:inline-flex;gap:4px;align-items:center">En az <input class="p2-vin num" style="width:58px" type="number" data-tur="degisken-sinir-enaz" placeholder="—" value="${typeof v.min === 'number' ? esc(v.min) : ''}" onchange="P2.setVarLimit('${v.id}','min',this.value)" aria-label="En az değer"></label>` +
          `<label class="cap" style="display:inline-flex;gap:4px;align-items:center">En çok <input class="p2-vin num" style="width:58px" type="number" data-tur="degisken-sinir-encok" placeholder="—" value="${typeof v.max === 'number' ? esc(v.max) : ''}" onchange="P2.setVarLimit('${v.id}','max',this.value)" aria-label="En çok değer"></label>`;
      }
      return `<div class="p2-vrow" data-p2-var-ctx="${v.id}">
        <input class="p2-vin" value="${esc(v.name)}" onchange="P2.setVarName('${v.id}',this.value)" aria-label="Değişken adı">
        <button class="p2-vtype" data-a="p2VarTypeMenu" data-id="${v.id}" data-tur="degisken-tur" aria-haspopup="menu"><span>${VAR_TYPE_LABEL[t]}</span>${ic('down', 11, 'var(--t3)')}</button>
        <div>${valCtrl}</div>
        <span style="display:inline-flex;gap:0"><button class="ib" style="width:24px;height:24px" data-a="p2VarDel" data-id="${v.id}" data-tur="degisken-sil" data-tip="Değişkeni sil" aria-label="Değişkeni sil">${ic('trash', 13)}</button><button class="ib p2-row-more" style="opacity:1" data-a="p2VarMenu" data-id="${v.id}" aria-label="Değişken seçenekleri">${ic('more', 13)}</button></span>
      </div>
      <div style="margin:1px 6px 7px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">${kapsamSel}${detail}${kaliciNotu}</div>`;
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
          <button class="b sec" style="height:28px;padding:0 9px" data-a="p2VarAdd" data-tur="degisken-ekle">${ic('plus', 13)}Ekle</button>
        </div>
        <div class="p2-scroll" id="p2-var-list">${renderVarsBody()}</div>
        <div class="p2-foot"><span class="num">${(S.vars || []).length} değişken</span><span class="cap">Silmek için çöp kutusu</span></div>
      </div>`;
    },
  });

  /* ---- 1e) DÜĞÜM KİTAPLIĞI ---- */
  /* B1: kullanıcı düğüm şablonları (HK-17) */
  function dugumSablonlari() {
    if (!S.project || typeof S.project !== 'object') S.project = { name: 'Proje' };
    if (!Array.isArray(S.project.nodeTemplates)) S.project.nodeTemplates = [];
    return S.project.nodeTemplates;
  }
  function sablonKlonla(bloklar) {
    return (Array.isArray(bloklar) ? bloklar : []).map(b => {
      const kopya = JSON.parse(JSON.stringify(b));
      kopya.id = nid('b');
      return kopya;
    });
  }
  function renderNodeTemplates(q) {
    const liste = dugumSablonlari().filter(t => !q || (t.ad || '').toLocaleLowerCase('tr').includes(q));
    const satirlar = liste.map(t => `<div class="p2-tpl-row"><button class="p2-node-row" draggable="true" data-a="p2TplAdd" data-id="${t.id}" data-p2-drag-node="tpl:${t.id}">${ic('layers', 14, 'var(--t3)')}<span style="flex:1">${esc(t.ad || 'Şablon')}</span><span class="cap num">${(t.bloklar || []).length} blok</span></button><button class="ib" data-a="p2TplDel" data-id="${t.id}" data-tip="Şablonu sil" aria-label="Şablonu sil">${ic('trash', 13)}</button></div>`).join('');
    return `<div class="p2-tpl-head">Şablonlarım</div>
      <div class="p2-tpl-save"><input id="p2-tpl-name" data-tur="sablon-adi" placeholder="Şablon adı" aria-label="Şablon adı"><button class="b sec" data-a="p2TplSaveScene" data-tur="sablon-sahne-kaydet">${ic('plus', 12)}Bu sahneyi kaydet</button><button class="b sec" data-a="p2TplSaveBlock" data-tur="sablon-blok-kaydet">Seçili bloğu kaydet</button></div>
      ${satirlar || '<div class="cap" style="padding:2px 4px 8px">Henüz şablon yok. Bir sahneyi ya da seçili bloğu kaydedebilirsin.</div>'}`;
  }
  function sablonSahneyeEkle(tpl) {
    if (!tpl) return;
    mut('Şablon ekle', () => {
      const s = scene(); if (!s) return;
      const yeni = sablonKlonla(tpl.bloklar);
      let idx = (s.blocks || []).length;
      if (U.sel && U.sel.k === 'block') { const i = (s.blocks || []).findIndex(b => b.id === U.sel.id); if (i >= 0) idx = i + 1; }
      s.blocks.splice(idx, 0, ...yeni);
      if (yeni[0]) U.sel = { k: 'block', id: yeni[0].id };
    });
    toast(`"${tpl.ad || 'Şablon'}" eklendi`);
  }
  function sablonAkisaEkle(tpl, x, y) {
    if (!tpl) return;
    const id = nid('s');
    mut('Şablon sahnesi', () => {
      S.scenes[id] = { title: tpl.ad || 'Şablon sahnesi', bg: null, x, y, blocks: sablonKlonla(tpl.bloklar) };
      if (!S.chapters || !S.chapters.length) S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [] }];
      S.chapters[0].scenes.push(id);
      U.scene = id; U.sel = { k: 'scene', id };
    });
    toast(`"${tpl.ad || 'Şablon'}" Akışa sahne olarak eklendi`);
  }
  function renderNodesBody() {
    const q = st.nodeQ.trim().toLocaleLowerCase('tr');
    let any = false;
    const html = NODE_CATS.map(cat => {
      const items = cat.kinds.filter(k => KIND[k] && (!q || KIND[k][1].toLocaleLowerCase('tr').includes(q) || cat.name.toLocaleLowerCase('tr').includes(q)));
      if (!items.length) return '';
      any = true;
      const open = q ? true : st.nodeOpen[cat.id] !== false;
      return `<button class="grp" data-a="p2NodeCat" data-c="${cat.id}">${ic(open ? 'down' : 'chev', 12, 'var(--t3)')}${esc(cat.name)}<span class="n num">${items.length}</span></button>` +
        (open ? items.map(k => `<button class="p2-node-row" draggable="true" data-a="p2NodeAdd" data-k="${k}" data-p2-drag-node="${k}">${ic(KIND[k][0], 14, 'var(--t3)')}<span style="flex:1">${esc(KIND[k][1])}</span><span class="cap">${panelGorunur('akis') ? 'Sürükle / Ekle' : 'Ekle'}</span></button>`).join('') : '');
    }).join('');
    const sablonHtml = renderNodeTemplates(q);
    if (!any && !dugumSablonlari().length) return emptyBox('search', 'Eşleşen düğüm bulunamadı.', `<button class="b sec" data-a="p2NodeReset">Aramayı temizle</button>`) + sablonHtml;
    return html + sablonHtml;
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
        <div class="p2-foot"><span class="cap">${panelGorunur('akis') ? 'Tuvale sürükle ya da tıkla' : panelGorunur('yaz') ? 'Seçili bloğun altına ekler' : 'Seçili sahneye ekler, sonra Yazda gösterir'}</span></div>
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
        return emptyBox('history', 'Bu sahnede henüz konuşma satırı yok.', panelGorunur('yaz') ? `<button class="b sec" data-a="p2HistAddLine">${ic('plus', 13)}Konuşma ekle</button>` : '');
      }
      return `<div class="p2-wrap">
        <div class="p2-iss-sum">${esc(s.title)} · seçili satıra kadar <span class="num">${items.length}</span> satır</div>
        <div class="p2-scroll">${items.map(b => {
          const isLine = b.t === 'line';
          const who = isLine ? (S.characters[b.who]?.name || 'Anlatıcı') : 'Anlatım';
          const on = U.sel?.k === 'block' && U.sel.id === b.id;
          return `<button class="p2-hist-row ${on ? 'on' : ''}" data-a="p2HistPick" data-b="${b.id}">
            <span class="p2-hist-who ${isLine ? '' : 'narr'}">${esc(who)}</span>
            <span class="p2-hist-tx ${isLine ? '' : 'narr'}">${window.ROWL ? ROWL.metin(b.text || 'Boş satır', { b, yer: 'gecmis-panel', baglantiSpan: true }) : esc(b.text || 'Boş satır')}</span>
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
      /* B2: Betik panelinin gövdesi ek-betik.js'tedir (Çalıştır, durum, Blok/Lua, Şemalar, Eklentiler). */
      if (typeof window.RowlBetikPanelHtml === 'function') {
        try { const ekHtml = window.RowlBetikPanelHtml(cur); if (ekHtml) return ekHtml; } catch (e) { console.warn('Betik paneli hatası', e); }
      }
      const lineCnt = Math.max(1, (cur.code || '').split('\n').length);
      const nums = Array.from({ length: lineCnt }, (_, i) => i + 1).join('\n');
      return `<div class="p2-wrap">
        <div class="p2-bar">
          <button class="b sec" style="height:26px;padding:0 9px;font-size:12px" data-a="p2ScriptMenu" aria-haspopup="menu">${ic('code', 13, 'var(--t3)')}<span>${esc(cur.name)}</span>${ic('down', 11, 'var(--t3)')}</button>
          <button class="ib" style="width:26px;height:26px" data-a="p2ScriptNew" data-tip="Yeni betik" aria-label="Yeni betik">${ic('plus', 13)}</button>
          <span style="flex:1"></span>
          <span class="p2-hint-pill" data-tip="Lua çalıştırılabilir">${ic('check', 12, 'var(--acc)')}Lua çalışır</span>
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
  function kayitYuvaSayisi() {
    return Math.max(1, Math.min(100, Math.round(Number(S.project?.kayitYuvaSayisi) || 6)));
  }
  function ensureSaves() {
    const n = kayitYuvaSayisi();
    const eski = Array.isArray(S.saves) ? S.saves : [];
    S.saves = Array.from({ length: n }, (_, i) => eski.find(x => x && x.slot === i + 1) || ({ slot: i + 1, sceneId: null, date: '' }));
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
      const sayfaBasina = 6;
      const sayfaSayisi = Math.max(1, Math.ceil(saves.length / sayfaBasina));
      st.kayitSayfa = Math.max(1, Math.min(sayfaSayisi, st.kayitSayfa || 1));
      const sayfa = st.kayitSayfa;
      const sayfaYuva = saves.slice((sayfa - 1) * sayfaBasina, sayfa * sayfaBasina);
      const nav = sayfaSayisi > 1 ? `<div style="display:flex;align-items:center;gap:8px;padding:8px 2px 2px"><button class="b sec" data-a="p2KayitSayfa" data-yon="-1" data-tur="kayit-paneli-sayfa-onceki" ${sayfa <= 1 ? 'disabled' : ''}>Önceki</button><span class="cap num">Sayfa ${sayfa} / ${sayfaSayisi}</span><button class="b sec" data-a="p2KayitSayfa" data-yon="1" data-tur="kayit-paneli-sayfa-sonraki" ${sayfa >= sayfaSayisi ? 'disabled' : ''}>Sonraki</button></div>` : '';
      return `<div class="p2-wrap">
        <div class="p2-scroll">
          <div class="p2-sgrid">${sayfaYuva.map(sl => {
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
          ${nav}
        </div>
      </div>`;
    },
  });

  /* ---- 1i) ÇEVİRİ MASASI ---- */
  function trAktifDil() { return st.trLang && st.trLang !== 'tr' ? st.trLang : 'en'; }
  function trDiller() {
    if (!S.project || typeof S.project !== 'object') S.project = { name: 'Rowl oyunu' };
    if (!Array.isArray(S.project.diller) || !S.project.diller.length) S.project.diller = [{ code: 'en', ad: 'English' }, { code: 'de', ad: 'Deutsch' }];
    if (!S.project.diller.some(d => d && d.code === 'en')) S.project.diller.unshift({ code: 'en', ad: 'English' });
    return S.project.diller;
  }
  function trDilAdi(code) { return trDiller().find(d => d.code === code)?.ad || code || 'English'; }

  function collectTransRows() {
    if (!S.translations || typeof S.translations !== 'object') S.translations = {};
    const rows = [];
    const aktifDil = trAktifDil();
    for (const [sid, sc] of Object.entries(S.scenes)) {
      const add = (key, tr, bid) => {
        const entry = S.translations[key] || { en: '', status: 'incelenecek' };
        const dilStatus = entry.durumlar && entry.durumlar[aktifDil] ? entry.durumlar[aktifDil] : entry.status;
        const status = TR_STATUS[dilStatus] ? dilStatus : 'incelenecek';
        const en = aktifDil === 'en' ? (entry.en || '') : (entry[aktifDil] || '');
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
    const dilAd = trDilAdi(trAktifDil());
    return shown.map(r => {
      const etiketli = /<[^>]+>|\{[^}]+\}/.test(r.tr || '');
      const kaynak = st.trSahte ? `${r.tr || '—'} ${'⋯'.repeat(6)} [uzatılmış]` : (r.tr || '—');
      return `<div class="p2-tr-row ${r.missing ? 'miss' : ''} ${st.trSel.has(r.key) ? 'sel' : ''}" data-p2-tr-key="${esc(r.key)}" data-p2-tr-sid="${r.sid}" data-p2-tr-bid="${r.bid || ''}">
      <label class="p2-tr-chk"><input type="checkbox" ${st.trSel.has(r.key) ? 'checked' : ''} onchange="P2.toggleTrSel('${esc(r.key)}',this.checked)" aria-label="Satırı seç"></label>
      <span class="p2-tr-key" title="${esc(r.key)}">${esc(r.key)}</span>
      <span class="p2-tr-src ${st.trSahte ? 'p2-tr-sahte' : ''}" title="${esc(r.tr)}">${esc(kaynak)}${etiketli ? `<span class="bh-etiket-uyari" title="Zengin metin etiketi var; çevrilirken etiketi aynen koru" data-tur="ceviri-etiket-uyarisi">${ic('warn', 11)}etiket</span>` : ''}</span>
      <input class="p2-vin" value="${esc(r.en)}" placeholder="${r.status === 'cevirme' ? 'Çevrilmeyecek' : dilAd + ' çeviri'}" oninput="P2.onTrInput('${esc(r.key)}',this)" aria-label="${esc(dilAd)} çeviri">
      <button class="p2-vtype" data-a="p2TrStatusMenu" data-k="${esc(r.key)}" aria-haspopup="menu"><span>${TR_STATUS[r.status]}</span>${ic('down', 11, 'var(--t3)')}</button>
    </div>`;
    }).join('');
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
      const aktifDil = trAktifDil();
      const dilOpts = trDiller().map(d => `<option value="${esc(d.code)}" ${d.code === aktifDil ? 'selected' : ''}>${esc(d.ad)} (${esc(d.code)})</option>`).join('');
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
        <div class="p2-bar bh-tr-bar2" style="border-top:1px solid var(--hair)">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t2)">Hedef dil
            <select class="field" style="height:26px" data-tur="ceviri-hedef-dil" onchange="P2.onTrLang(this.value)" aria-label="Hedef dil">${dilOpts}</select>
          </label>
          <button class="b sec" style="height:26px;font-size:12px" data-a="p2TrDilEkle" data-tur="ceviri-dil-ekle">${ic('plus', 12)}Dil ekle</button>
          <button class="b ${st.trSahte ? 'pri' : 'sec'}" style="height:26px;font-size:12px" data-a="p2TrSahte" data-tur="sahte-yerel-ayar" aria-pressed="${st.trSahte}">Sahte yerel ayar${st.trSahte ? ': açık' : ''}</button>
          <span style="flex:1"></span>
          <button class="b sec" style="height:26px;font-size:12px" data-a="p2TrCsv" data-tur="ceviri-csv">${ic('down', 12)}CSV indir</button>
          <button class="b sec" style="height:26px;font-size:12px" data-a="p2TrJson" data-tur="ceviri-json">${ic('down', 12)}JSON indir</button>
          <label class="b sec bh-dosya" style="height:26px;font-size:12px">${ic('plus', 12)}CSV/JSON içe aktar<input type="file" accept=".csv,.json,application/json,text/csv" hidden data-tur="ceviri-ice-aktar" onchange="P2.onTrImport(this)" aria-label="Çeviri içe aktar"></label>
        </div>
        <div class="cap" style="padding:4px 10px 6px" data-tur="ceviri-etiket-uyarisi">Zengin metin etiketleri (renk, hız gibi) çevrilirken aynı kalmalı. Dile özel görsel ve sesi sahne denetçisinden ayarlayın. <button class="b ghost" style="height:22px;padding:0 6px;font-size:12px" data-a="p2TrSahneyeGit" data-tur="dil-varlik-sahne-git">Sahneye git</button></div>
        <div class="p2-tr-head"><span></span><span>Anahtar</span><span>Türkçe</span><span>${esc(trDilAdi(aktifDil))}</span><span>Durum</span></div>
        <div class="p2-scroll" id="p2-tr-list">${renderTransBody(allRows)}</div>
        <div class="p2-foot"><span class="num" id="p2-tr-foot">${allRows.length} satırdan ${selInAll} seçili</span>${selInAll ? `<button class="b ghost" style="height:22px;padding:0 6px;font-size:12px" data-a="p2TrClearSel">Seçimi temizle</button>` : `<span class="cap">${window.matchMedia && matchMedia('(pointer:coarse)').matches ? 'Duruma dokun: değiştir' : 'Sağ tık: durum değiştir'}</span>`}</div>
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
    return `<div class="p2-mgrid">${list.map((pk, i) => `<div class="p2-mcard">
      <div class="p2-mth">${storeThumb(pk)}</div>
      <div style="font-weight:500;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(pk.name)}</div>
      <div class="cap" style="display:flex;justify-content:space-between;gap:6px"><span>${esc(pk.author)} · ${esc(pk.kindLabel)}</span><span class="num">${esc(pk.size)}</span></div>
      <button class="b sec" style="height:26px;font-size:12px" data-a="p2StoreOffline" data-tur="${i === 0 ? 'magaza-projeye-ekle-ilk' : 'magaza-projeye-ekle'}">${ic('plus', 12)}Projeye ekle</button>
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
        <div class="p2-offline">${ic('warn', 14, 'var(--t3)')}<span>Mağaza paketleri örnektir; Projeye ekle projeye gerçek varlık ekler.</span></div>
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
    if (typeof aAdDegistir === 'function') items.push('-', { label: 'Yeniden adlandır', icon: 'edit', run: () => aAdDegistir(a.id) }, { label: 'Sil', icon: 'trash', danger: true, run: () => { U.asset = a.id; A.aDel(); } });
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
        run: () => A.p2VarDel({ dataset: { id: v.id } }),
      },
    ], posOpt || {});
  }

  function openTrStatusMenu(anchor, key, sid, bid, posOpt) {
    const aktifDil = trAktifDil();
    const curEntry = S.translations?.[key];
    const cur = (curEntry?.durumlar && curEntry.durumlar[aktifDil]) || curEntry?.status || 'incelenecek';
    const setSt = next => {
      mut('Çeviri durumu', () => {
        if (!S.translations) S.translations = {};
        if (!S.translations[key]) S.translations[key] = { en: '', status: next };
        else {
          S.translations[key].status = next;
          if (!S.translations[key].durumlar || typeof S.translations[key].durumlar !== 'object') S.translations[key].durumlar = {};
          S.translations[key].durumlar[aktifDil] = next;
        }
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
      { label: 'Düzenle', icon: 'edit', run: () => { U.char = cid; sayfaAc('karakter'); } },
      { label: 'Kullanıldığı yerler…', icon: 'search', run: () => openUsedBy('char', cid) },
      '-',
      ...(typeof karakterMenuItems === 'function' ? karakterMenuItems(cid) : []),
    ]);
  };

  A.p2AssetPick = (el, e) => {
    if (e.target.closest('button')) return;
    U.asset = el.dataset.id;
    DOCK.refresh(['varlik-mini']);
  };
  A.p2AssetMenu = (el, e) => { e.stopPropagation(); openAssetMenu(el, el.dataset.id); };
  A.p2AssetKind = el => { st.assetKind = el.dataset.k; DOCK.refresh(['varlik-mini']); };
  A.p2AssetView = () => { st.assetView = st.assetView === 'grid' ? 'list' : 'grid'; DOCK.refresh(['varlik-mini']); };
  A.p2AssetReset = () => { st.assetKind = 'all'; st.assetQ = ''; DOCK.refresh(['varlik-mini']); };

  A.p2LogFilter = el => { st.logFilter = el.dataset.f; DOCK.refresh(['konsol']); };
  A.p2LogKaynak = el => { st.logKaynak = el.dataset.f; DOCK.refresh(['konsol']); };
  A.p2LogJson = () => {
    const kayitlar = gorunurKayitlar().map(x => ({
      zaman: x.zaman || new Date().toISOString(),
      seviye: x.seviye || x.level || 'info',
      kaynak: logKaynak(x),
      ileti: x.ileti != null ? x.ileti : (x.msg || ''),
    }));
    const blob = new Blob([JSON.stringify(kayitlar, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'rowl-konsol.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 800);
    toast(kayitlar.length + ' günlük kaydı JSON olarak indirildi');
  };
  A.p2LogClear = () => clearLogs();
  A.p2LogReset = () => { st.logFilter = 'all'; st.logKaynak = 'all'; st.logQ = ''; DOCK.refresh(['konsol']); };

  A.p2IssueGo = el => {
    const it = collectIssues()[+el.dataset.i];
    if (it) jumpToRef(it);
  };

  A.p2VarAdd = () => {
    const id = nid('v');
    mut('Değişken ekle', () => {
      if (!Array.isArray(S.vars)) S.vars = [];
      S.vars.push({ id, name: 'Yeni değişken', tur: 'num', kapsam: 'oyun', v: 0 });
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
        const eski = v.v;
        v.tur = t;
        if (t === 'bool') v.v = Array.isArray(eski) ? eski.length > 0 : (eski && typeof eski === 'object' ? Object.keys(eski).length > 0 : Boolean(eski));
        else if (t === 'num') {
          const n = Array.isArray(eski) ? Number(eski[0]) : (eski && typeof eski === 'object' ? NaN : Number(eski));
          v.v = varClamp(v, Number(n) || 0);
        } else if (t === 'list') v.v = Array.isArray(eski) ? eski.slice() : (eski === null || eski === undefined || eski === '' || eski === 0 || eski === false || (eski && typeof eski === 'object') ? [] : [String(eski)]);
        else if (t === 'map') v.v = (eski && typeof eski === 'object' && !Array.isArray(eski)) ? Object.assign({}, eski) : {};
        else {
          v.v = (Array.isArray(eski) || (eski && typeof eski === 'object'))
            ? (window.ROWL && typeof ROWL.degerMetni === 'function' ? ROWL.degerMetni(eski) : String(eski ?? ''))
            : String(eski ?? '');
          if (v.v === '—') v.v = '';
        }
        if (t !== 'num') { delete v.min; delete v.max; }
      });
    };
    menu(el, [
      { label: 'Sayı', checked: cur === 'num', run: () => setType('num') },
      { label: 'Evet/Hayır', checked: cur === 'bool', run: () => setType('bool') },
      { label: 'Metin', checked: cur === 'str', run: () => setType('str') },
      { label: 'Liste', checked: cur === 'list', run: () => setType('list') },
      { label: 'Sözlük', checked: cur === 'map', run: () => setType('map') },
    ], { w: 150 });
  };
  A.p2VarListAdd = el => {
    const v = S.vars.find(x => x.id === el.dataset.id);
    if (!v || varTypeOf(v) !== 'list') return;
    mut('Liste öğesi ekle', () => { if (!Array.isArray(v.v)) v.v = []; v.v.push(''); });
  };
  A.p2VarListDel = el => {
    const v = S.vars.find(x => x.id === el.dataset.id);
    const i = +el.dataset.i;
    if (!v || !Array.isArray(v.v) || !v.v[i] && v.v[i] !== '') return;
    mut('Liste öğesi sil', () => { v.v.splice(i, 1); });
  };
  A.p2VarMapAdd = el => {
    const v = S.vars.find(x => x.id === el.dataset.id);
    if (!v || varTypeOf(v) !== 'map') return;
    mut('Sözlük anahtarı ekle', () => {
      if (!v.v || typeof v.v !== 'object' || Array.isArray(v.v)) v.v = {};
      let n = 1;
      while (Object.prototype.hasOwnProperty.call(v.v, 'anahtar' + n)) n++;
      v.v['anahtar' + n] = '';
    });
  };
  A.p2VarMapDel = el => {
    const v = S.vars.find(x => x.id === el.dataset.id);
    const i = +el.dataset.i;
    if (!v || !v.v || typeof v.v !== 'object') return;
    const k = Object.keys(v.v)[i];
    if (!k) return;
    mut('Sözlük anahtarı sil', () => { delete v.v[k]; });
  };
  A.p2VarDel = async (el, e) => {
    e?.stopPropagation();
    const v = S.vars.find(x => x.id === el.dataset.id); if (!v) return;
    const n = findUsages('var', v.id).length;
    if (n) {
      const ok = await confirmDlg({ title: `"${v.name}" silinsin mi?`, body: `${n} yerde kullanılıyor. Silersen bu yerler değişkensiz kalır. İstersen Ctrl Z ile geri alabilirsin.`, ok: 'Yine de sil', danger: true });
      if (!ok) return;
    }
    const before = snap();
    mut('Değişken sil', () => { S.vars = S.vars.filter(x => x.id !== v.id); });
    toast(`"${v.name}" silindi`, () => { restore(before); render(); });
  };
  A.p2VarMenu = (el, e) => { e.stopPropagation(); openVarMenu(el, el.dataset.id); };

  A.p2NodeCat = el => { st.nodeOpen[el.dataset.c] = st.nodeOpen[el.dataset.c] === false; DOCK.refresh(['dugum']); };
  A.p2NodeReset = () => { st.nodeQ = ''; DOCK.refresh(['dugum']); };
  A.p2NodeAdd = el => {
    const k = el.dataset.k;
    if (!panelGorunur('akis') && panelGorunur('yaz') && typeof addBlock === 'function') {
      addBlock(k, '', true);
      return;
    }
    if (panelGorunur('akis')) {
      const cv = $('#cv');
      const r = cv ? cv.getBoundingClientRect() : { width: 800, height: 500 };
      const wx = Math.round(((r.width / 2 - U.pan.x) / U.zoom - (typeof NODE_W === 'number' ? NODE_W / 2 : 125)) / 10) * 10;
      const wy = Math.round(((r.height / 2 - U.pan.y) / U.zoom - 70) / 10) * 10;
      makeSceneForNodeKind(k, wx, wy);
      return;
    }
    /* Telefon/Düğüm kitaplığı: son seçili sahneye ekle, sonra Yaz panelinde bloğu göster */
    if ((panelGorunur('dugum') || (typeof window !== 'undefined' && window.innerWidth <= 760)) && typeof addBlock === 'function' && S.scenes && S.scenes[U.scene]) {
      const onceki = (S.scenes[U.scene].blocks || []).length;
      addBlock(k, '', true);
      const bloklar = S.scenes[U.scene].blocks || [];
      if (bloklar.length > onceki) {
        const bid = (U.sel && U.sel.k === 'block' && U.sel.id) || (bloklar[bloklar.length - 1] || {}).id || '';
        try { if (typeof sayfaAc === 'function') sayfaAc('yaz'); } catch (e) { }
        setTimeout(() => {
          try { if (window.DOCK && DOCK.openPanel) DOCK.openPanel('yaz'); } catch (e) { }
          setTimeout(() => { if (bid) $(`.blk[data-b="${bid}"]`)?.scrollIntoView({ block: 'center' }); }, 80);
        }, 80);
        return;
      }
    }
    toast(`"${KIND[k]?.[1] || k}" eklemek için Yaz ya da Akış panelini aç`);
  };

  A.p2TplSaveScene = () => {
    const s = scene();
    if (!s || !(s.blocks || []).length) { toast('Kaydedilecek sahnede blok yok'); return; }
    const ad = ($('#p2-tpl-name')?.value || '').trim() || s.title;
    const liste = dugumSablonlari();
    const id = nid('tpl');
    mut('Şablon kaydet', () => { liste.push({ id, ad, bloklar: JSON.parse(JSON.stringify(s.blocks)) }); });
    toast(`"${ad}" şablon olarak kaydedildi`);
  };
  A.p2TplSaveBlock = () => {
    const bulunan = (U.sel && U.sel.k === 'block' && typeof blockById === 'function') ? blockById(U.sel.id) : [null];
    const b = bulunan[0];
    if (!b) { toast('Önce Yazda bir blok seç'); return; }
    const ad = ($('#p2-tpl-name')?.value || '').trim() || (KIND[b.t]?.[1] || 'Blok');
    const liste = dugumSablonlari();
    const id = nid('tpl');
    mut('Şablon kaydet', () => { liste.push({ id, ad, bloklar: [JSON.parse(JSON.stringify(b))] }); });
    toast(`"${ad}" şablon olarak kaydedildi`);
  };
  A.p2TplAdd = el => {
    const tpl = dugumSablonlari().find(t => t.id === el.dataset.id);
    if (!tpl) return;
    if (panelGorunur('akis')) {
      const cv = $('#cv');
      const r = cv ? cv.getBoundingClientRect() : { width: 800, height: 500 };
      const wx = Math.round(((r.width / 2 - U.pan.x) / U.zoom - 125) / 10) * 10;
      const wy = Math.round(((r.height / 2 - U.pan.y) / U.zoom - 70) / 10) * 10;
      sablonAkisaEkle(tpl, wx, wy);
      return;
    }
    if (panelGorunur('yaz') || !panelGorunur('sahne')) { sablonSahneyeEkle(tpl); return; }
    toast('Şablonu eklemek için Yaz ya da Akış panelini aç');
  };
  A.p2TplDel = el => {
    const tpl = dugumSablonlari().find(t => t.id === el.dataset.id);
    if (!tpl) return;
    mut('Şablonu sil', () => { S.project.nodeTemplates = dugumSablonlari().filter(t => t.id !== tpl.id); });
    toast('Şablon silindi');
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

  A.p2KayitSayfa = el => {
    const sayfaSayisi = Math.max(1, Math.ceil(ensureSaves().length / 6));
    st.kayitSayfa = Math.max(1, Math.min(sayfaSayisi, (st.kayitSayfa || 1) + (+el.dataset.yon || 0)));
    DOCK.refresh(['kayit']);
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
  A.p2TrSahte = () => { st.trSahte = !st.trSahte; DOCK.refresh(['ceviri']); toast(st.trSahte ? 'Sahte yerel ayar açık: metinler uzatıldı (taşma testi)' : 'Sahte yerel ayar kapalı'); };
  A.p2TrSahneyeGit = () => { try { jumpToRef({ goKind: 'scene-yaz', sid: U.scene }); } catch (e) { toast('Sahneye gidilemedi'); } };
  A.p2TrDilEkle = () => {
    const adaylar = [['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['ar', 'العربية'], ['ja', '日本語']];
    const mevcut = new Set(trDiller().map(d => d.code));
    const yeni = adaylar.find(([c]) => !mevcut.has(c)) || ['x' + (mevcut.size + 1), 'Ek dil'];
    mut('Hedef dil ekle', () => {
      trDiller().push({ code: yeni[0], ad: yeni[1] });
    });
    st.trLang = yeni[0];
    DOCK.refresh(['ceviri']);
    toast(`Hedef dil eklendi: ${yeni[1]} (${yeni[0]})`);
  };
  function trIndir(metin, ad, tur) {
    try {
      const blob = new Blob([metin], { type: tur });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = ad;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 800);
    } catch (e) { toast('Dosya indirilemedi'); }
  }
  function trCsvEsc(v) {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  A.p2TrCsv = () => {
    const dil = trAktifDil();
    const satirlar = collectTransRows().map(r => [r.key, r.tr, r.en, r.status].map(trCsvEsc).join(';'));
    trIndir(['anahtar;kaynak;' + dil + ';durum', ...satirlar].join('\n'), `ceviri-${dil}.csv`, 'text/csv;charset=utf-8');
    toast(`CSV indirildi (${dil})`);
  };
  A.p2TrJson = () => {
    const dil = trAktifDil();
    const nesne = {};
    collectTransRows().forEach(r => { nesne[r.key] = { kaynak: r.tr, [dil]: r.en, durum: r.status }; });
    trIndir(JSON.stringify(nesne, null, 2), `ceviri-${dil}.json`, 'application/json');
    toast(`JSON indirildi (${dil})`);
  };

  A.p2StoreKind = el => { st.storeKind = el.dataset.k; DOCK.refresh(['magaza']); };
  A.p2StoreReset = () => { st.storeKind = 'all'; st.storeQ = ''; DOCK.refresh(['magaza']); };
  A.p2StoreOffline = () => toast('Paket projeye eklenemedi');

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
        { label: 'Düzenle', icon: 'edit', run: () => { U.char = cid; sayfaAc('karakter'); } },
        { label: 'Kullanıldığı yerler…', icon: 'search', run: () => openUsedBy('char', cid) },
        '-',
        ...(typeof karakterMenuItems === 'function' ? karakterMenuItems(cid) : []),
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
      if (typeof kind === 'string' && kind.startsWith('tpl:')) {
        const tpl = dugumSablonlari().find(t => t.id === kind.slice(4));
        if (tpl) { sablonAkisaEkle(tpl, x, y); return; }
      }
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
      const next = varTypeOf(v) === 'num' ? varClamp(v, Number(val) || 0) : String(val);
      if (next === v.v) return;
      mut('Değişken değeri', () => { v.v = next; });
    },
    setVarScope(id, val) {
      const v = S.vars.find(x => x.id === id);
      if (!v) return;
      const next = val === 'kalici' ? 'kalici' : 'oyun';
      if (next === (v.kapsam === 'kalici' ? 'kalici' : 'oyun')) return;
      mut('Değişken kapsamı', () => { v.kapsam = next; });
      if (next === 'kalici' && window.ROWL && typeof ROWL.kaliciKaydet === 'function') {
        try { ROWL.kaliciKaydet({ [v.id]: v.v }); } catch (e) { }
      }
    },
    setVarLimit(id, k, val) {
      const v = S.vars.find(x => x.id === id);
      if (!v || varTypeOf(v) !== 'num') return;
      const bos = String(val ?? '').trim() === '';
      const next = bos ? null : Number(val);
      if (!bos && isNaN(next)) return;
      mut('Değişken sınırı', () => {
        if (next === null) delete v[k];
        else v[k] = next;
        v.v = varClamp(v, v.v);
      });
    },
    setVarListItem(id, i, val) {
      const v = S.vars.find(x => x.id === id);
      if (!v || !Array.isArray(v.v) || !(i in v.v) || v.v[i] === val) return;
      mut('Liste öğesi', () => { v.v[i] = String(val); });
    },
    setVarMapKey(id, i, val) {
      const v = S.vars.find(x => x.id === id);
      if (!v || !v.v || typeof v.v !== 'object') return;
      const next = String(val ?? '').trim();
      const old = Object.keys(v.v)[i];
      if (!next || !old || next === old) return;
      if (Object.prototype.hasOwnProperty.call(v.v, next)) { toast('Bu anahtar zaten var'); return; }
      mut('Sözlük anahtarı', () => {
        const out = {};
        for (const k of Object.keys(v.v)) out[k === old ? next : k] = v.v[k];
        v.v = out;
      });
    },
    setVarMapVal(id, i, val) {
      const v = S.vars.find(x => x.id === id);
      if (!v || !v.v || typeof v.v !== 'object') return;
      const k = Object.keys(v.v)[i];
      if (!k) return;
      const next = varMapValConv(val);
      if (v.v[k] === next) return;
      mut('Sözlük değeri', () => { v.v[k] = next; });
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
      /* B2: ön tarama (hata satırı vurgusu) ve rowl. önerisi ek-betik.js'tedir. */
      if (typeof window.RowlBetikKodDegisti === 'function') { try { window.RowlBetikKodDegisti(ta, cur); } catch (e) { } }
    },
    syncScriptScroll(ta) {
      const hl = $('#p2-lua-hl');
      const gut = $('#p2-lua-gut');
      if (hl) { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; }
      if (gut) gut.scrollTop = ta.scrollTop;
    },
    onTrLang(val) {
      st.trLang = val && val !== 'tr' ? val : 'en';
      DOCK.refresh(['ceviri']);
    },
    onTrImport(inp) {
      const dosya = inp.files && inp.files[0];
      inp.value = '';
      if (!dosya) return;
      const bitir = (metin) => {
        try {
          const gelen = {};
          const ilk = metin.trim();
          if (ilk.startsWith('{')) {
            const nesne = JSON.parse(metin);
            const dil = trAktifDil();
            for (const [k, v] of Object.entries(nesne)) {
              if (typeof v === 'string') gelen[k] = { deger: v };
              else if (v && typeof v === 'object') gelen[k] = { deger: v[dil] ?? v.en ?? v.de ?? '', durum: v.durum || v.status };
            }
          } else {
            const satirlar = metin.split(/\r?\n/).filter(x => x.trim());
            const ayir = (s) => {
              const ayrac = s.includes(';') ? ';' : ',';
              const parcalar = [];
              let cur = '', tirnak = false;
              for (let i = 0; i < s.length; i++) {
                const c = s[i];
                if (tirnak) {
                  if (c === '"' && s[i + 1] === '"') { cur += '"'; i++; }
                  else if (c === '"') tirnak = false;
                  else cur += c;
                } else if (c === '"') tirnak = true;
                else if (c === ayrac) { parcalar.push(cur); cur = ''; }
                else cur += c;
              }
              parcalar.push(cur);
              return parcalar;
            };
            satirlar.slice(1).forEach(s => {
              const p = ayir(s);
              if (p[0]) gelen[p[0].trim()] = { deger: p[2] ?? p[1] ?? '', durum: p[3] };
            });
          }
          const anahtarlar = Object.keys(gelen);
          if (!anahtarlar.length) { toast('İçe aktarılacak satır bulunamadı'); return; }
          const dil = trAktifDil();
          mut('Çeviri içe aktar', () => {
            if (!S.translations) S.translations = {};
            anahtarlar.forEach(k => {
              if (!S.translations[k] || typeof S.translations[k] !== 'object') S.translations[k] = { en: '', status: 'incelenecek' };
              const g = gelen[k];
              if (dil === 'en') S.translations[k].en = g.deger || '';
              else S.translations[k][dil] = g.deger || '';
              if (g.durum && TR_STATUS[g.durum]) {
                if (!S.translations[k].durumlar || typeof S.translations[k].durumlar !== 'object') S.translations[k].durumlar = {};
                S.translations[k].durumlar[dil] = g.durum;
              }
            });
          });
          toast(`${anahtarlar.length} çeviri satırı içe aktarıldı (${dil})`);
        } catch (e) {
          console.warn('Çeviri içe aktarma hatası', e);
          toast('Dosya okunamadı: CSV/JSON biçimini dene');
        }
      };
      if (dosya.text) dosya.text().then(bitir).catch(() => toast('Dosya okunamadı'));
      else { const r = new FileReader(); r.onload = () => bitir(String(r.result || '')); r.readAsText(dosya); }
    },
    onTrInput(key, inp) {
      if (!inp._h) { H.past.push(snap()); H.fut = []; inp._h = 1; }
      if (!S.translations) S.translations = {};
      if (!S.translations[key]) S.translations[key] = { en: '', status: 'incelenecek' };
      const dil = trAktifDil();
      if (dil === 'en') S.translations[key].en = inp.value;
      else S.translations[key][dil] = inp.value;
      U.dirty = true;
      const sv = $('#saved'); if (sv) sv.textContent = 'Kaydediliyor';
      savedSoon();
      const row = inp.closest('.p2-tr-row');
      if (row) {
        const stDurum = (S.translations[key].durumlar && S.translations[key].durumlar[dil]) || S.translations[key].status;
        const isMiss = stDurum !== 'cevirme' && !inp.value.trim();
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
