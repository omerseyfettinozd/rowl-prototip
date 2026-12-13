/* Akış kipi: sahneler arası yollar; sürükle, kaydır, yakınlaştır, not ve grup çerçevesi. */
let _akisIcindeMi = false;
const NODE_W = 250;
const NODE_TH = 88;
const TAG_COLORS = [
  ['Yok', ''],
  ['Mavi', '#7AA7F7'],
  ['Yeşil', '#6FBF8E'],
  ['Kehribar', '#E2BC78'],
  ['Mercan', '#E5736A'],
  ['Lavanta', '#B39DDB'],
];
function flowNotes() { if (!Array.isArray(S.project.flowNotes)) S.project.flowNotes = []; return S.project.flowNotes; }
function flowGroups() { if (!Array.isArray(S.project.flowGroups)) S.project.flowGroups = []; return S.project.flowGroups; }
function noteHtml(n) {
  return `<div class="anote" data-nt="${n.id}" style="left:${n.x}px;top:${n.y}px;--ntag:${esc(n.tag || '#E2BC78')}">
    <div class="anote-hd">${ic('edit', 12, 'var(--t3)')}<span>Not</span><button class="ib anote-more" data-a="akisNoteMenu" data-nt="${n.id}" aria-label="Not seçenekleri">${ic('more', 12)}</button></div>
    <div class="anote-tx" contenteditable="true" spellcheck="false" data-ph="Not yaz…" oninput="editFlowNote('${n.id}',this)">${esc(n.text || '')}</div>
  </div>`;
}
function groupHtml(g) {
  return `<div class="agroup" data-gr="${g.id}" style="left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px;--gtag:${esc(g.tag || '#7AA7F7')}">
    <div class="agroup-hd"><span class="tag-dot" style="background:${esc(g.tag || '#7AA7F7')}"></span><span class="agroup-t" data-gr="${g.id}">${esc(g.title || 'Grup çerçevesi')}</span><button class="ib agroup-more" data-a="akisGroupMenu" data-gr="${g.id}" aria-label="Grup seçenekleri">${ic('more', 12)}</button></div>
    <div class="agroup-res" data-gr="${g.id}" aria-hidden="true"></div>
  </div>`;
}
function editFlowNote(id, el) {
  const n = flowNotes().find(x => x.id === id); if (!n) return;
  if (!el._h) { H.past.push(snap()); H.fut = []; el._h = 1; }
  n.text = el.textContent;
  U.dirty = true;
  const sv = $('#saved'); if (sv) sv.textContent = 'Kaydediliyor';
  savedSoon();
}
function tagColorSub(cur, apply) {
  return TAG_COLORS.map(([label, hex]) => ({
    label,
    icon: hex ? 'flag' : 'close',
    checked: (cur || '') === hex,
    run: () => apply(hex),
  }));
}
function dupScene(sid) {
  const src = S.scenes[sid]; if (!src) return;
  const id = nid('s');
  const copy = JSON.parse(JSON.stringify(src));
  copy.title = src.title + ' (kopya)';
  copy.x = (src.x || 100) + 40;
  copy.y = (src.y || 100) + 40;
  copy.blocks = (copy.blocks || []).map(b => ({ ...b, id: nid('b') }));
  if (Array.isArray(copy.objs)) {
    const map = {};
    copy.objs.forEach(o => { map[o.id] = nid('o'); });
    copy.objs = copy.objs.map(o => ({ ...o, id: map[o.id], ...(o.parent && map[o.parent] ? { parent: map[o.parent] } : {}) }));
  }
  mut('Sahne kopyala', () => {
    S.scenes[id] = copy;
    const ch = S.chapters.find(c => c.scenes.includes(sid)) || S.chapters[0];
    ch.scenes.push(id);
    U.scene = id;
    U.sel = { k: 'scene', id };
  });
  toast(`"${src.title}" kopyalandı`);
}
function addSceneAt(wx, wy) {
  const id = nid('s');
  const ad = typeof yeniSahneAdi === 'function' ? yeniSahneAdi() : 'Yeni sahne';
  mut('Yeni sahne', () => {
    S.scenes[id] = { title: ad, bg: null, x: wx, y: wy, blocks: [] };
    S.chapters[0].scenes.push(id);
    U.scene = id;
    U.sel = { k: 'scene', id };
  });
  toast('Yeni sahne eklendi');
}
function addFlowNoteAt(wx, wy) {
  const id = nid('nt');
  mut('Not ekle', () => { flowNotes().push({ id, x: wx, y: wy, text: '', tag: '#E2BC78' }); });
  setTimeout(() => $(`.anote[data-nt="${id}"] .anote-tx`)?.focus(), 20);
}
function addFlowGroupAt(wx, wy) {
  const id = nid('gr');
  mut('Grup çerçevesi', () => { flowGroups().push({ id, x: wx, y: wy, w: 420, h: 300, title: 'Yeni grup', tag: '#7AA7F7' }); });
}
function openNodeCtxMenu(sid, pos) {
  const s = S.scenes[sid]; if (!s) return;
  if (U.scene !== sid) { U.scene = sid; U.sel = { k: 'scene', id: sid }; $$('.node.on').forEach(x => x.classList.remove('on')); $(`.node[data-n="${sid}"]`)?.classList.add('on'); if ($('#wires')) $('#wires').innerHTML = wiresSvg(); refreshAkisRight(); }
  menu(null, [
    { head: s.title },
    { label: 'Aç', icon: 'edit', run: () => A.openYaz() },
    { label: 'Oyna buradan', icon: 'play', run: () => A.play() },
    { label: 'Kopyala', icon: 'plus', run: () => dupScene(sid) },
    { label: 'Renk etiketi', icon: 'flag', sub: tagColorSub(s.tag, hex => mut('Renk etiketi', () => { if (hex) s.tag = hex; else delete s.tag; })) },
    '-',
    { label: 'Sil', icon: 'trash', danger: true, disabled: sid === S.start, run: () => A.delScene() },
  ], pos);
}
function openNoteCtxMenu(id, anchor, pos) {
  const n = flowNotes().find(x => x.id === id); if (!n) return;
  menu(anchor, [
    { label: 'Renk etiketi', icon: 'flag', sub: tagColorSub(n.tag, hex => mut('Not rengi', () => { n.tag = hex || '#E2BC78'; })) },
    '-',
    { label: 'Notu sil', icon: 'trash', danger: true, run: () => mut('Notu sil', () => { S.project.flowNotes = flowNotes().filter(x => x.id !== id); }) },
  ], pos || {});
}
function openGroupCtxMenu(id, anchor, pos) {
  const g = flowGroups().find(x => x.id === id); if (!g) return;
  menu(anchor, [
    { label: 'Yeniden adlandır', icon: 'edit', run: () => { const el = $(`.agroup-t[data-gr="${id}"]`); if (el) renameInline(el, g.title, v => mut('Grup adı', () => { g.title = v; })); } },
    { label: 'Renk etiketi', icon: 'flag', sub: tagColorSub(g.tag, hex => mut('Grup rengi', () => { g.tag = hex || '#7AA7F7'; })) },
    '-',
    { label: 'Çerçeveyi sil', icon: 'trash', danger: true, run: () => mut('Grubu sil', () => { S.project.flowGroups = flowGroups().filter(x => x.id !== id); }) },
  ], pos || {});
}
A.akisNoteMenu = (el, e) => { e.stopPropagation(); openNoteCtxMenu(el.dataset.nt, el); };
A.akisGroupMenu = (el, e) => { e.stopPropagation(); openGroupCtxMenu(el.dataset.gr, el); };
function nodeH(sid) { const s = S.scenes[sid]; const ch = s.blocks.find(b => b.t === 'choice'); return NODE_TH + 74 + (ch ? ch.options.length * 36 : 0) + 30; }
function portY(sid, i) { const s = S.scenes[sid]; const ch = s.blocks.find(b => b.t === 'choice'); if (i < 0 || !ch) return 18; return NODE_TH + 74 + i * 36 + 18; }
function nodeThumb(sid) {
  const s = S.scenes[sid];
  const objs = ensureObjs(sid);
  const chrs = objs.filter(o => !hiddenUp(o, sid) && o.comps.some(c => c.t === 'karakter'));
  const chHtml = chrs.map(o => {
    const c = o.comps.find(x => x.t === 'karakter');
    const firstL = s.blocks.find(b => b.t === 'line' && b.who === c.char);
    const ex = c.expr || firstL?.face || S.characters[c.char]?.exprs[0]?.id;
    return `<span class="nth-chr" style="left:${o.x}%;width:${Math.min(46, Math.max(24, o.w))}%">${exprArt(c.char, ex)}</span>`;
  }).join('');
  const bgHtml = s.bg || s.bgUrl ? sceneArt(s) : `<div class="nth-nobg">${ic('image', 16, 'var(--t3)')}<span>Arka plan yok</span></div>`;
  return `<div class="nth">${bgHtml}${chHtml}</div>`;
}
function nodeHtml(sid) {
  const s = S.scenes[sid]; const r = reach(); const lost = !r.has(sid); const on = U.scene === sid;
  const ch = s.blocks.find(b => b.t === 'choice'); const jp = s.blocks.find(b => b.t === 'jump');
  const first = s.blocks.find(b => b.t === 'line' || b.t === 'narr');
  const lines = s.blocks.filter(b => b.t === 'line' || b.t === 'narr').length;
  return `<div class="node ${on ? 'on' : ''} ${lost ? 'lost' : ''} ${s.tag ? 'has-tag' : ''}" data-n="${sid}" style="left:${s.x}px;top:${s.y}px${s.tag ? `;--ntag:${esc(s.tag)}` : ''}">
    ${sid === S.start ? `<div class="start">${ic('flag', 11)}Başlangıç</div>` : ''}
    <div class="in"></div>
    ${nodeThumb(sid)}
    <div class="hd"><div class="nk">${s.tag ? `<span class="tag-dot" style="background:${esc(s.tag)}"></span>` : ''}${lost ? `<span style="color:var(--warn);display:inline-flex;align-items:center;gap:5px">${ic('warn', 12)}Hiçbir yol gelmiyor</span>` : `${ic('image', 12)}${esc(S.chapters.find(c => c.scenes.includes(sid))?.name || '')}`}</div><div class="tt">${esc(s.title)}</div><div class="bd">${esc(first?.text || 'Boş sahne')}</div></div>
    ${ch ? ch.options.map((o, i) => `<div class="opt">${ic('choice', 12, 'var(--t3)')}<span style="margin-left:7px;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.text || 'Seçenek')}</span><span class="port ${o.to ? 'on' : ''}" ${o.to ? '' : 'data-tip="Bağlanmadı"'}></span></div>`).join('') : ''}
    <div class="ft"><span class="num">${lines} satır</span>${jp ? `<span style="display:inline-flex;align-items:center;gap:5px">${ic('jump', 12)}${esc(S.scenes[jp.to]?.title || 'Seçilmedi')}</span>` : ch ? `<span>${ch.options.length} seçenek</span>` : `<span>Son</span>`}</div>
    ${jp ? `<span class="port ${jp.to ? 'on' : ''}" style="top:auto;bottom:10px"></span>` : ''}
  </div>`;
}
function portXY(sid, i) {
  const s = S.scenes[sid]; const el = document.querySelector(`.node[data-n="${sid}"]`);
  if (!el) return [s.x + NODE_W, s.y + (i < 0 ? nodeH(sid) - 15 : portY(sid, i))];
  if (i < 0) { const p = el.querySelector(':scope > .port'); return [s.x + el.offsetWidth, s.y + (p ? p.offsetTop + 5 : el.offsetHeight - 15)]; }
  const o = el.querySelectorAll('.opt')[i]; return [s.x + el.offsetWidth, s.y + (o ? o.offsetTop + o.offsetHeight / 2 : portY(sid, i))];
}
function inXY(sid) { const s = S.scenes[sid]; const el = document.querySelector(`.node[data-n="${sid}"] .in`); return [s.x, s.y + (el ? el.offsetTop + 5 : 21)]; }
function wiresSvg() {
  return edges().filter(e => S.scenes[e.from] && S.scenes[e.to]).map(e => {
    const [x1, y1] = portXY(e.from, e.i), [x2, y2] = inXY(e.to);
    const dx = Math.max(60, Math.abs(x2 - x1) * 0.5), back = x2 < x1 + 20;
    const d = back ? `M${x1} ${y1}C${x1 + 80} ${y1} ${x2 - 80} ${y2} ${x2} ${y2}` : `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
    const hot = e.from === U.scene || e.to === U.scene;
    return `<path d="${d}" stroke="${hot ? 'var(--acc)' : 'var(--t4)'}" stroke-width="${hot ? 1.8 : 1.4}" fill="none" ${e.i < 0 ? 'stroke-dasharray="5 4"' : ''}/><circle cx="${x2}" cy="${y2}" r="2.5" fill="${hot ? 'var(--acc)' : 'var(--t4)'}"/>`;
  }).join('');
}
function akisInsp() {
  const s = scene(); const inc = edges().filter(e => e.to === U.scene), out = edges().filter(e => e.from === U.scene);
  const lost = !reach().has(U.scene);
  const li = (e, dir) => { const id = dir ? e.to : e.from; return `<button class="row" style="padding-left:8px" data-a="pickNode" data-s="${id}">${ic(dir ? 'jump' : 'back', 13, 'var(--t3)')}<span style="flex:1">${esc(S.scenes[id]?.title)}</span>${e.label ? `<span class="cap" style="max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.label)}</span>` : ''}</button>`; };
  return `<div class="insp" data-tur="denetci"><div><h3>${esc(s.title)}</h3><div class="cap" style="margin-top:2px">${s.blocks.length} blok</div></div>
    ${lost ? `<div style="padding:10px 12px;border-radius:8px;background:var(--warn-soft);color:var(--warn);display:flex;gap:8px;line-height:18px">${ic('warn', 14)}<span>Oyuncu bu sahneye hiç gelmez. Bir seçimin hedefini buraya bağla ya da sil.</span></div>` : ''}
    <div><span class="lab">Buraya gelen yollar</span>${inc.length ? inc.map(e => li(e, 0)).join('') : `<div class="cap">${U.scene === S.start ? 'Oyun bu sahneyle başlar.' : 'Yok'}</div>`}</div>
    <div><span class="lab">Buradan giden yollar</span>${out.length ? out.map(e => li(e, 1)).join('') : '<div class="cap">Yok. Hikâye burada biter.</div>'}</div>
    <div style="margin-top:auto;display:flex;gap:8px;flex-wrap:wrap"><button class="b sec" data-a="openYaz">${ic('edit', 13)}Yaz kipinde aç</button><button class="b sec" data-a="delScene" style="color:var(--err)">Sil</button></div></div>`;
}
V.akis = app => {
  const ids = S.chapters.flatMap(c => c.scenes).filter(id => S.scenes[id]);
  const mid = `<div class="canvtop"><div class="crumb">${ic('branch', 14)}<b>${esc(S.project.name)}</b><span class="cap">${ids.length} sahne, ${edges().length} yol</span></div><span class="cap hide-sm" style="margin-left:auto;margin-right:12px">Sürükle: kaydır. Sağ tık: ekle / menü. Çift tıkla: yaz.</span><div style="display:flex;gap:6px"><button class="b sec" data-a="newScene">${ic('plus', 13)}Sahne</button><button class="ib" data-a="fitView" data-tip="Hepsini sığdır">${ic('fit', 15)}</button></div></div>
    <div class="canvas" id="cv" data-tur="akis-tuval"><div class="world" id="world" style="transform:translate(${U.pan.x}px,${U.pan.y}px) scale(${U.zoom})">${flowGroups().map(groupHtml).join('')}<svg class="wires" id="wires" width="1" height="1">${wiresSvg()}</svg>${ids.map(nodeHtml).join('')}${flowNotes().map(noteHtml).join('')}</div>${ids.length <= 1 && !edges().length ? '<div class="canvas-hint">Sahneleri buradan bağlarsın</div>' : ''}
    <div class="zoom"><button class="ib" data-a="zoomBy" data-d="-1" aria-label="Uzaklaş">−</button><span class="num" style="width:44px;text-align:center;font-size:12px;color:var(--t2)">${Math.round(U.zoom * 100)}%</span><button class="ib" data-a="zoomBy" data-d="1" aria-label="Yakınlaş">${ic('plus', 13)}</button></div></div>`;
  app.innerHTML = shell('akis', mid, akisInsp());
  if ($('#wires')) $('#wires').innerHTML = wiresSvg();
  document.fonts?.ready.then(() => { const w = $('#wires'); if (w && U.view === 'akis') w.innerHTML = wiresSvg(); });
  bindCanvas();
  const akisGirisi = !_akisIcindeMi; _akisIcindeMi = true;
  if (akisGirisi && matchMedia('(max-width:760px)').matches && $('#cv')) { U.fitted = true; A.fitView(); }
  else if (!U.fitted && $('#cv')) { U.fitted = true; A.homeView(); }
};
function applyView() { const w = $('#world'); if (w) w.style.transform = `translate(${U.pan.x}px,${U.pan.y}px) scale(${U.zoom})`; const z = $('.zoom .num'); if (z) z.textContent = Math.round(U.zoom * 100) + '%'; }
function bindCanvas() {
  const cv = $('#cv'); if (!cv) return;
  let drag = null;
  cv.addEventListener('contextmenu', e => {
    if (e.target.closest('.zoom')) return;
    e.preventDefault();
    const pos = { x: e.clientX, y: e.clientY };
    const n = e.target.closest('.node');
    if (n) { openNodeCtxMenu(n.dataset.n, pos); return; }
    const nt = e.target.closest('.anote');
    if (nt) { openNoteCtxMenu(nt.dataset.nt, null, pos); return; }
    const gr = e.target.closest('.agroup');
    if (gr) { openGroupCtxMenu(gr.dataset.gr, null, pos); return; }
    const r = cv.getBoundingClientRect();
    const wx = Math.round(((e.clientX - r.left - U.pan.x) / U.zoom) / 10) * 10;
    const wy = Math.round(((e.clientY - r.top - U.pan.y) / U.zoom) / 10) * 10;
    menu(null, [
      { head: 'Buraya ekle' },
      { label: 'Sahne ekle', icon: 'image', run: () => addSceneAt(wx, wy) },
      { label: 'Not ekle', icon: 'edit', run: () => addFlowNoteAt(wx, wy) },
      { label: 'Grup çerçevesi', icon: 'layout', run: () => addFlowGroupAt(wx, wy) },
    ], pos);
  });
  cv.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.zoom,button,input')) return;
    if (e.target.closest('.anote-tx')) return;
    const gres = e.target.closest('.agroup-res');
    if (gres) {
      const id = gres.dataset.gr; const g = flowGroups().find(x => x.id === id); const el = gres.closest('.agroup');
      if (!g || !el) return;
      drag = { kind: 'group-res', g, el, sx: e.clientX, sy: e.clientY, ow: g.w, oh: g.h, moved: false, before: snap() };
      cv.setPointerCapture(e.pointerId); return;
    }
    const n = e.target.closest('.node');
    if (n) {
      const sid = n.dataset.n; const s = S.scenes[sid];
      if (U.scene !== sid) { U.scene = sid; U.sel = { k: 'scene', id: sid }; $$('.node.on').forEach(x => x.classList.remove('on')); n.classList.add('on'); if ($('#wires')) $('#wires').innerHTML = wiresSvg(); log('Sahne seçildi: ' + (s?.title || sid), 'info'); refreshAkisRight(); }
      drag = { kind: 'node', sid, n, sx: e.clientX, sy: e.clientY, ox: s.x, oy: s.y, moved: false, before: snap() };
    } else if (e.target.closest('.anote')) {
      const el = e.target.closest('.anote'); const nt = flowNotes().find(x => x.id === el.dataset.nt);
      if (!nt) return;
      drag = { kind: 'note', nt, el, sx: e.clientX, sy: e.clientY, ox: nt.x, oy: nt.y, moved: false, before: snap() };
    } else if (e.target.closest('.agroup-hd')) {
      const el = e.target.closest('.agroup'); const g = flowGroups().find(x => x.id === el.dataset.gr);
      if (!g) return;
      drag = { kind: 'group', g, el, sx: e.clientX, sy: e.clientY, ox: g.x, oy: g.y, moved: false, before: snap() };
    } else drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, ox: U.pan.x, oy: U.pan.y };
    cv.setPointerCapture(e.pointerId); cv.classList.add('drag');
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (drag.kind === 'pan') { U.pan.x = drag.ox + dx; U.pan.y = drag.oy + dy; applyView(); }
    else if (drag.kind === 'node') { if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; const s = S.scenes[drag.sid]; s.x = Math.round((drag.ox + dx / U.zoom) / 10) * 10; s.y = Math.round((drag.oy + dy / U.zoom) / 10) * 10; drag.n.style.left = s.x + 'px'; drag.n.style.top = s.y + 'px'; if ($('#wires')) $('#wires').innerHTML = wiresSvg(); }
    else if (drag.kind === 'note') { if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; drag.nt.x = Math.round((drag.ox + dx / U.zoom) / 10) * 10; drag.nt.y = Math.round((drag.oy + dy / U.zoom) / 10) * 10; drag.el.style.left = drag.nt.x + 'px'; drag.el.style.top = drag.nt.y + 'px'; }
    else if (drag.kind === 'group') { if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; drag.g.x = Math.round((drag.ox + dx / U.zoom) / 10) * 10; drag.g.y = Math.round((drag.oy + dy / U.zoom) / 10) * 10; drag.el.style.left = drag.g.x + 'px'; drag.el.style.top = drag.g.y + 'px'; }
    else if (drag.kind === 'group-res') { if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; drag.g.w = Math.max(200, Math.round((drag.ow + dx / U.zoom) / 10) * 10); drag.g.h = Math.max(140, Math.round((drag.oh + dy / U.zoom) / 10) * 10); drag.el.style.width = drag.g.w + 'px'; drag.el.style.height = drag.g.h + 'px'; }
  });
  const end = () => { if (drag && drag.kind !== 'pan' && drag.moved) { H.past.push(drag.before); H.fut = []; savedSoon(); const u = $('[data-a=undo]'); if (u) u.disabled = false; } drag = null; cv.classList.remove('drag'); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('dblclick', e => {
    const gt = e.target.closest('.agroup-t');
    if (gt) { const g = flowGroups().find(x => x.id === gt.dataset.gr); if (g) renameInline(gt, g.title, v => mut('Grup adı', () => { g.title = v; })); return; }
    const n = e.target.closest('.node');
    if (n) { U.scene = n.dataset.n; const l = lastLine(U.scene); U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: U.scene }; go('yaz'); }
  });
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top; const z0 = U.zoom; const z = Math.min(1.6, Math.max(.4, z0 * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); U.pan.x = mx - (mx - U.pan.x) * z / z0; U.pan.y = my - (my - U.pan.y) * z / z0; U.zoom = z; applyView(); }, { passive: false });
  cv.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/rowl-node')) { e.preventDefault(); cv.classList.add('dropon'); } });
  cv.addEventListener('dragleave', () => cv.classList.remove('dropon'));
  cv.addEventListener('drop', e => {
    const kind = e.dataTransfer.getData('text/rowl-node');
    if (!kind) return;
    e.preventDefault();
    cv.classList.remove('dropon');
    const r = cv.getBoundingClientRect();
    const wx = Math.round(((e.clientX - r.left - U.pan.x) / U.zoom - NODE_W / 2) / 10) * 10;
    const wy = Math.round(((e.clientY - r.top - U.pan.y) / U.zoom - 60) / 10) * 10;
    window.P2?.dropNodeOnAkis?.(kind, wx, wy);
  });
}
function refreshAkisRight() { if (window.DOCK) { DOCK.refresh(['onizleme', 'denetci', 'gecmis']); $$('#tree .row').forEach(x => x.classList.toggle('on', x.dataset.s === U.scene)); return; } const r = $('.right'); if (!r) return; const t = document.createElement('div'); t.innerHTML = `<div class="right">${previewCard()}<section class="isl" style="flex:1;min-height:0;display:flex;flex-direction:column">${akisInsp()}</section></div>`; r.replaceWith(t.firstChild); $$('#tree .row').forEach(x => x.classList.toggle('on', x.dataset.s === U.scene)); }
A.pickNode = el => { U.scene = el.dataset.s; U.sel = { k: 'scene', id: U.scene }; log('Sahne seçildi: ' + (S.scenes[U.scene]?.title || U.scene), 'info'); render(); };
A.openYaz = () => { const l = lastLine(U.scene); U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: U.scene }; go('yaz'); };
A.zoomBy = el => { const cv = $('#cv'); if (!cv) return; const r = cv.getBoundingClientRect(); const mx = r.width / 2, my = r.height / 2; const z0 = U.zoom; const z = Math.min(1.6, Math.max(.4, z0 * (+el.dataset.d > 0 ? 1.2 : 1 / 1.2))); U.pan.x = mx - (mx - U.pan.x) * z / z0; U.pan.y = my - (my - U.pan.y) * z / z0; U.zoom = z; applyView(); };
A.homeView = () => { const cv = $('#cv'); if (!cv) return; const r = cv.getBoundingClientRect(); const ids = Object.keys(S.scenes); const x0 = Math.min(...ids.map(i => S.scenes[i].x)), y0 = Math.min(...ids.map(i => S.scenes[i].y)), y1 = Math.max(...ids.map(i => S.scenes[i].y + nodeH(i))); U.zoom = .8; U.pan.x = 40 - x0 * U.zoom; U.pan.y = Math.max(40, (r.height - (y1 - y0) * U.zoom) / 2) - y0 * U.zoom; applyView(); };
A.fitView = () => { const cv = $('#cv'); if (!cv) return; const r = cv.getBoundingClientRect(); const ids = Object.keys(S.scenes); if (!ids.length) return; const xs = ids.map(i => S.scenes[i].x), ys = ids.map(i => S.scenes[i].y); const nw = $('.node')?.offsetWidth || NODE_W; const yEnd = Math.max(...ys.map((y, k) => y + nodeH(ids[k]))); if (matchMedia('(max-width:760px)').matches) { const pay = 16; const x0 = Math.min(...xs), y0 = Math.min(...ys); const w = Math.max(...xs) + nw - x0, h = yEnd - y0; const z = Math.max(.4, Math.min(1.2, Math.min((r.width - pay * 2) / w, (r.height - pay * 2) / h))); U.zoom = z; U.pan.x = pay - x0 * z; U.pan.y = pay - y0 * z; applyView(); return; } const x0 = Math.min(...xs) - 30, y0 = Math.min(...ys) - 40, x1 = Math.max(...xs) + NODE_W + 30, y1 = yEnd + 30; const z = Math.min(1.2, Math.max(.4, Math.min(r.width / (x1 - x0), r.height / (y1 - y0)))); U.zoom = z; U.pan.x = (r.width - (x1 - x0) * z) / 2 - x0 * z; U.pan.y = (r.height - (y1 - y0) * z) / 2 - y0 * z; applyView(); };
document.addEventListener('rowl:render', e => { if (e.detail.view !== 'akis') _akisIcindeMi = false; });
