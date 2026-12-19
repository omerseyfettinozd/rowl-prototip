/* Sahne kipi: sahnedeki nesneler (hiyerarşi), bileşenler ve sahnede doğrudan düzenleme. */
const COMP = {
  kamera: ['fit', 'Kamera'],
  gecis: ['layers', 'Geçiş'],
  ses: ['sound', 'Ses'],
  betik: ['code', 'Betik'],
  efekt: ['sliders', 'Efekt'],
  video: ['play', 'Video'],
  resim: ['image', 'Resim'],
  karakter: ['person', 'Karakter'],
  metin: ['book', 'Metin'],
  animasyon: ['speed', 'Animasyon'],
  tikla: ['choice', 'Tıklanınca'],
  kutu: ['talk', 'Konuşma kutusu'],
};
const COMP_META = {
  kamera: { desc: 'Yakınlaştır, kaydır, sarsıntı ön ayarı, odak, süre, eğri', scene: true, obj: true, multi: false },
  gecis: { desc: 'Sahne geçişleri: solma, silme, itme, iris, dissolve, flaş', scene: true, obj: true, multi: true },
  ses: { desc: 'Müzik, ortam sesi, efekt; seviye, döngü, solma, kanal', scene: true, obj: true, multi: true },
  betik: { desc: 'Lua dosyası ve giriş/çıkış/tıklama olayı', scene: true, obj: true, multi: true },
  efekt: { desc: 'Hava, parçacık, flaş, vinyet, ton ve renk filtresi', scene: true, obj: true, multi: true },
  video: { desc: 'Ara sahne videosu; yoksa yer tutucu, Atla düğmesi', scene: true, obj: true, multi: false },
  resim: { desc: 'Görsel varlık yerleşimi', scene: false, obj: true, multi: false },
  karakter: { desc: 'Karakter görünümü ve varsayılan ifade', scene: false, obj: true, multi: false },
  metin: { desc: 'Sahne üstü yazı katmanı', scene: false, obj: true, multi: false },
  animasyon: { desc: 'Kare ve değer animasyon klipleri', scene: false, obj: true, multi: false },
  tikla: { desc: 'Oyuncu tıklayınca çalışacak eylem', scene: false, obj: true, multi: false },
  kutu: { desc: 'Oyuncu konuşma kutusu yerleşimi', scene: false, obj: true, multi: false },
};
const COMP_DEF = {
  kamera: { zoom: 100, panX: 0, panY: 0, shake: 0, shakePreset: 'yok', shakeDur: 0.6, shakeFreq: 10, focus: '', dur: 0.8, ease: 'yumusak', rot: 0 },
  gecis: { when: 'giris', kind: 'siyaha-solma', renk: '#000000', mask: '', dur: 0.6 },
  ses: { kind: 'efekt', asset: '', vol: 80, loop: false, fadeIn: 0, fadeOut: 0, channel: 'efekt' },
  betik: { script: '', event: 'giris', fn: '' },
  efekt: { weather: 'yok', weatherAmt: 50, particle: 'yok', particleAmt: 50, shake: 0, colorFilter: 'yok', flasRenk: '#ffffff', flasSure: 0.5, flasSiddet: 0, vinyet: 0, vinyetRenk: '#000000', tonRenk: '#3a6ea5', tonOran: 0 },
  video: { file: '', skippable: true, loop: false, vol: 100 },
  resim: { asset: '', parX: 100, parY: 100 },
  karakter: { char: 'nuri' },
  metin: { text: 'Yeni metin', size: 5 },
  animasyon: {},
  tikla: { act: 'sahne', to: '' },
  kutu: {},
};
/* A3: rowl.transition türleri (motor 13 tür + flaş) */
const SX_GECIS_TURLERI = [
  ['yok', 'Yok (anında)'], ['crossfade', 'Çapraz solma'], ['siyaha-solma', 'Siyah solma'],
  ['beyaza-solma', 'Beyaz solma'], ['renge-solma', 'Renk solma'], ['silme-sol', 'Silme, soldan'],
  ['silme-sag', 'Silme, sağdan'], ['dissolve', 'Benekli geçiş'], ['itme-sol', 'İtme, soldan'],
  ['itme-sag', 'İtme, sağdan'], ['itme-yukari', 'İtme, yukarıdan'], ['itme-asagi', 'İtme, aşağıdan'],
  ['iris-iceri', 'İris içeri'], ['iris-disari', 'İris dışarı'], ['flas', 'Flaş'],
];
const SX_ONIZLE_BTN = tur => `<button type="button" class="b sec" style="margin-top:2px" data-a="sxOnizle" data-tur="${tur || 'sahne-onizle'}">${ic('play', 13)}Önizle</button>`;
U.leftS = 'nesneler'; U.obj = null; U.objOpen = {}; U.compFold = {}; U.sahneInspTab = 'obj';
function stageLine() { const l = curLine(); return l && blockById(l.id)[1] === U.scene ? l : lastLine(U.scene); }
const objIcon = o => o.comps.length ? (COMP[o.comps[0].t]?.[0] || 'grid') : 'grid';
const isEmptyObj = o => !o.comps.some(c => ['resim', 'karakter', 'metin', 'kutu'].includes(c.t));
function ensureSceneComps(s = scene()) { if (!s) return []; if (!Array.isArray(s.comps)) s.comps = []; return s.comps; }
function compListOf(scope) {
  if (scope === 'scene') return ensureSceneComps(scene());
  const o = U.obj && objById(U.obj);
  if (!o) return null;
  if (!Array.isArray(o.comps)) o.comps = [];
  return o.comps;
}
function depth(o) { let d = 0, p = o; while (p.parent) { d++; p = objById(p.parent); if (!p) break; } return d; }
function treeOrder() { const out = []; const walk = pid => ensureObjs(U.scene).filter(o => (o.parent || null) === pid).forEach(o => { out.push(o); if (U.objOpen[o.id] !== false) walk(o.id); }); walk(null); return out; }
const EYE_OFF = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 8s2.2-4 6-4 6 4 6 4-2.2 4-6 4-6-4-6-4z"/><path d="M3 13L13 3"/></svg>`;

/* hiyerarşi */
function objTree() {
  const rows = treeOrder().map(o => {
    const kids = kidsOf(o.id).length, d = depth(o), hid = hiddenUp(o), visLab = objVisLabel(o);
    return `<div class="orow ${U.obj === o.id ? 'on' : ''}" draggable="true" data-o="${o.id}" style="padding-left:${6 + d * 16}px">
      <button class="car" data-a="objFold" data-o="${o.id}" ${kids ? '' : 'style="visibility:hidden"'} aria-label="Aç kapa">${ic(U.objOpen[o.id] === false ? 'chev' : 'down', 11, 'var(--t3)')}</button>
      <span class="oic" style="${hid ? 'opacity:.4' : ''}">${ic(kids && isEmptyObj(o) ? 'folder' : objIcon(o), 13, 'var(--t3)')}</span>
      <span class="onm" data-o="${o.id}" style="${hid ? 'color:var(--t4)' : ''}">${esc(o.name)}</span>
      ${visLab ? `<span class="ovis">${esc(visLab)}</span>` : ''}
      ${o.lock ? `<span class="olk" data-tip="Kilitli: sahnede kaymaz">${ic('lock', 12, 'var(--t3)')}</span>` : ''}
      <button class="oeye ${o.hidden ? 'off' : ''}" data-a="objEye" data-o="${o.id}" aria-label="${o.hidden ? 'Göster' : 'Gizle'}">${o.hidden ? EYE_OFF : ic('eye', 13)}</button>
      <button class="omore" data-a="objMenu" data-o="${o.id}" aria-label="Diğer">${ic('more', 13)}</button></div>`;
  }).join('');
  return `<div class="otree" id="otree">${rows || '<div class="cap" style="padding:16px">Sahnede nesne yok. Aşağıdan ekle.</div>'}</div>`;
}

function addObj(preset, extra = {}) {
  const objs = ensureObjs(U.scene); const sel = U.obj && objById(U.obj);
  const parent = sel && isEmptyObj(sel) && !sel.comps.length ? sel.id : sel?.parent;
  const base = { id: nid('o'), x: 50, y: 50, w: 30, comps: [] };
  const P = {
    bos: { name: 'Boş nesne', w: 20 },
    resim: { name: 'Resim', w: 36, comps: [{ t: 'resim', asset: null }] },
    metin: { name: 'Metin', y: 20, w: 50, comps: [{ t: 'metin', text: 'Yeni metin', size: 5 }] },
    ses: { name: 'Ses', w: 10, comps: [{ t: 'ses', asset: null, loop: true, vol: 80 }] },
    karakter: { name: S.characters[extra.char]?.name || 'Karakter', y: 100, w: 30, comps: [{ t: 'karakter', char: extra.char }] },
    kutu: { name: 'Konuşma kutusu', y: 84, w: 92, comps: [{ t: 'kutu' }] },
  }[preset];
  const o = { ...base, ...P }; if (parent) o.parent = parent;
  mut('Nesne ekle', () => { const at = sel ? objs.indexOf(sel) + 1 + descOf(sel.id).length : objs.length; objs.splice(at, 0, o); if (parent) U.objOpen[parent] = true; U.obj = o.id; U.sahneInspTab = 'obj'; });
  toast(`${o.name} eklendi${parent ? ', ' + objById(parent).name + ' içine' : ''}`);
}
function addMenu(anchor) {
  const chars = Object.entries(S.characters);
  menu(anchor, [{ head: 'Sahneye ekle' }, { label: 'Boş nesne', icon: 'grid', run: () => addObj('bos') }, { label: 'Resim', icon: 'image', run: () => addObj('resim') }, ...chars.map(([id, c]) => ({ label: 'Karakter: ' + c.name, icon: 'person', run: () => addObj('karakter', { char: id }) })), { label: 'Metin', icon: 'book', run: () => addObj('metin') }, { label: 'Ses', icon: 'sound', run: () => addObj('ses') }, ...(ensureObjs(U.scene).some(o => o.comps.some(c => c.t === 'kutu')) ? [] : [{ label: 'Konuşma kutusu', icon: 'talk', run: () => addObj('kutu') }])]);
}
A.objAdd = el => addMenu(el);
A.objFold = (el, e) => { e.stopPropagation(); U.objOpen[el.dataset.o] = U.objOpen[el.dataset.o] === false; render(); };
A.objEye = (el, e) => { e.stopPropagation(); const o = objById(el.dataset.o); mut('Görünürlük', () => { o.hidden = !o.hidden; }); };
function delObj(id) {
  const o = objById(id); const n = descOf(id).length; const before = snap();
  mut('Nesne sil', () => { const gone = new Set([id, ...descOf(id).map(x => x.id)]); scene().objs = ensureObjs(U.scene).filter(x => !gone.has(x.id)); U.obj = null; });
  toast(n ? `${o.name} ve içindeki ${n} nesne silindi` : `${o.name} silindi`, () => { restore(before); U.obj = id; render(); });
}
function dupObj(id) {
  const objs = ensureObjs(U.scene); const o = objById(id); const fam = [o, ...descOf(id)]; const map = {};
  const copies = fam.map(x => { const c = JSON.parse(JSON.stringify(x)); map[x.id] = c.id = nid('o'); return c; });
  copies.forEach(c => { if (map[c.parent]) c.parent = map[c.parent]; }); copies[0].name = o.name + ' kopya'; copies[0].x = Math.min(95, o.x + 3);
  const last = fam.reduce((m, x) => Math.max(m, objs.indexOf(x)), 0);
  mut('Çoğalt', () => { objs.splice(last + 1, 0, ...copies); U.obj = copies[0].id; });
}
function wrapObj(id) {
  const objs = ensureObjs(U.scene); const o = objById(id); const g = { id: nid('o'), name: 'Grup', x: o.x, y: o.y, w: 20, comps: [] }; if (o.parent) g.parent = o.parent;
  mut('Grupla', () => { objs.splice(objs.indexOf(o), 0, g); o.parent = g.id; U.objOpen[g.id] = true; U.obj = g.id; });
}
function renameObj(id) { const n = $(`.orow[data-o="${id}"] .onm`); const o = objById(id); if (n) renameInline(n, o.name, v => mut('Ad', () => { o.name = v; })); }
A.objMenu = (el, e) => {
  e?.stopPropagation(); const o = objById(el.dataset.o); if (U.obj !== o.id) { U.obj = o.id; render(); el = $(`.orow[data-o="${o.id}"] .omore`) || el; }
  menu(el, [{ label: 'Yeniden adlandır', icon: 'edit', k: 'Çift tık', run: () => renameObj(o.id) },
    { label: 'Çoğalt', icon: 'plus', k: 'Ctrl D', run: () => dupObj(o.id) }, { label: 'Boş nesneye koy', icon: 'folder', run: () => wrapObj(o.id) },
    ...(o.parent ? [{ label: 'Dışarı çıkar', icon: 'back', run: () => mut('Dışarı', () => { const p = objById(o.parent)?.parent; if (p) o.parent = p; else delete o.parent; }) }] : []),
    { label: o.lock ? 'Kilidi aç' : 'Kilitle', icon: 'lock', run: () => mut('Kilit', () => { o.lock = !o.lock; }) }, '-',
    { label: 'Sil', icon: 'close', k: 'Delete', danger: true, disabled: o.comps.some(c => c.bg), run: () => delObj(o.id) }]);
};
function bindTree(kok) {
  const t = (kok && kok.querySelector ? kok.querySelector('#otree') : null) || $('#otree'); if (!t || t._bagli) return; t._bagli = true; let drag = null;
  t.addEventListener('dblclick', e => { const n = e.target.closest('.onm'); if (n) renameObj(n.dataset.o); });
  t.addEventListener('contextmenu', e => { const r = e.target.closest('.orow'); if (!r) return; e.preventDefault(); A.objMenu(r.querySelector('.omore'), e); });
  t.addEventListener('click', e => { const r = e.target.closest('.orow'); if (r && !e.target.closest('button') && e.detail < 2 && (U.obj !== r.dataset.o || U.sahneInspTab !== 'obj')) { U.obj = r.dataset.o; U.sahneInspTab = 'obj'; render(); } });
  t.addEventListener('dragstart', e => { const r = e.target.closest('.orow'); drag = r?.dataset.o; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', drag || ''); });
  t.addEventListener('dragover', e => { const r = e.target.closest('.orow'); if (!r || !drag) return; e.preventDefault(); $$('.orow.dt,.orow.di', t).forEach(x => x.classList.remove('dt', 'di')); const o = objById(r.dataset.o); const b = r.getBoundingClientRect(); const into = isEmptyObj(o) && !o.comps.some(c => c.bg) && e.clientY > b.top + b.height * .28 && e.clientY < b.bottom - b.height * .28; r.classList.add(into ? 'di' : 'dt'); });
  t.addEventListener('dragend', () => { drag = null; $$('.orow.dt,.orow.di', t).forEach(x => x.classList.remove('dt', 'di')); });
  t.addEventListener('drop', e => {
    const r = e.target.closest('.orow'); if (!r || !drag) return; e.preventDefault(); const into = r.classList.contains('di'); const tid = r.dataset.o; if (tid === drag || descOf(drag).some(x => x.id === tid)) { render(); return; }
    const objs = ensureObjs(U.scene); const o = objById(drag), tg = objById(tid); const fam = [o, ...descOf(drag)];
    mut('Taşı', () => { const arr = objs.filter(x => !fam.includes(x)); const at = arr.indexOf(tg) + (into ? 1 + descOf(tid).length : 0); arr.splice(at, 0, ...fam); scene().objs = arr; if (into) { o.parent = tid; U.objOpen[tid] = true; } else if (tg.parent) o.parent = tg.parent; else delete o.parent; U.obj = o.id; });
    toast(into ? `${o.name}, ${tg.name} içine taşındı` : `${o.name} taşındı`); drag = null;
  });
}

/* sahnede çizim (tek kare: tüm nesneler görünür; sonradan girenler %50 saydam + rozet) */
function objBox(o) {
  const chr = o.comps.find(c => c.t === 'karakter'), res = o.comps.find(c => c.t === 'resim'), met = o.comps.find(c => c.t === 'metin'), kut = o.comps.find(c => c.t === 'kutu');
  const tf = `rotate(${o.rot || 0}deg)`; const op = (o.op ?? 100) / 100;
  const visLab = objVisLabel(o);
  const visDim = o.vis && ((o.vis.k === 'from' && (o.vis.n || 1) > 1) || o.vis.k === 'until');
  const effOp = op * (visDim ? 0.5 : 1);
  const badge = visLab ? `<span class="ob-vis-badge">${esc(visLab)}</span>` : '';
  if (res?.bg) return `<div class="ob bgob" data-o="${o.id}" style="opacity:${op}">${sceneArt(scene())}</div>`;
  if (chr) {
    const firstL = scene().blocks.find(b => b.t === 'line' && b.who === chr.char);
    const ex = chr.expr || firstL?.face || S.characters[chr.char]?.exprs[0]?.id;
    if (!exprHasImg(chr.char, ex)) return '';
    const sc = projectScreen();
    const wPct = sc.h > sc.w ? Math.min(82, o.w * 2) : o.w;
    return `<div class="ob ob-chr ${visDim ? 'ob-later' : ''}" data-o="${o.id}" style="left:${o.x}%;top:${o.y}%;width:${wPct}%;transform:translate(-50%,-100%) ${tf}"><div class="ob-in" style="opacity:${effOp}">${animHtml(chr.char, ex)}</div>${badge}</div>`;
  }
  const box = inner => `<div class="ob ${visDim ? 'ob-later' : ''}" data-o="${o.id}" style="left:${o.x}%;top:${o.y}%;width:${o.w}%;transform:translate(-50%,-50%) ${tf}"><div class="ob-in" style="opacity:${effOp}">${inner}</div>${badge}</div>`;
  if (res) { const a = S.assets.find(x => x.id === res.asset); return box(a ? `<div style="position:relative;aspect-ratio:16/9;border-radius:4px;overflow:hidden">${a.url ? `<img src="${a.url}" alt="" style="width:100%;height:100%;object-fit:cover">` : ART.scene(a.art)}</div>` : `<div class="phbox">${ic('image', 18)}<span>Resim seç</span></div>`); }
  if (met) return box(`<div style="font-family:Literata,Georgia,serif;font-size:${met.size}cqh;line-height:1.2;color:#E9E4D0;text-align:center;text-shadow:0 2px 12px rgba(0,0,0,.6)">${esc(met.text)}</div>`);
  if (kut) { const sample = scene().blocks.find(b => b.t === 'line') || scene().blocks.find(b => b.t === 'narr'); const ch = sample?.t === 'line' ? S.characters[sample.who] : null; return box(`<div class="dlgin">${ch ? `<b>${esc(ch.name)}</b>` : ''}${sample ? (window.ROWL && ROWL.metin ? ROWL.metin(sample.text || '', { b: sample, yer: 'sahne' }) : esc(sample.text)) : 'Konuşma kutusu'}</div>`); }
  return U.obj === o.id ? `<div class="ob gizmo" data-o="${o.id}" style="left:${o.x}%;top:${o.y}%;opacity:${effOp}">${ic(o.comps.some(c => c.t === 'ses') ? 'sound' : 'grid', 14)}${badge}</div>` : '';
}
const SELBOX = '<div class="selbox" id="selbox"><i></i><i></i><i></i><i></i></div>';
function stageObjs() { return ensureObjs(U.scene).filter(o => !hiddenUp(o)).map(o => objBox(o)).join(''); }
function stageSafeHtml() { return projectScreen().safe ? '<div class="safe-guide"><span>Güvenli alan</span></div>' : ''; }
function obRect(el) { const r = (el.querySelector('.anim .an') || el).getBoundingClientRect(); const top = el.querySelector('.anim') ? r.top + r.height * .16 : r.top; return { left: r.left, right: r.right, top, bottom: r.bottom }; }
function selBoxPlace() {
  const st = $('#stage'), sb = $('#selbox'); if (!st || !sb) return; const el = U.obj && $(`#stage .ob[data-o="${U.obj}"]`);
  if (!el || el.classList.contains('bgob')) { sb.style.display = 'none'; placeTbar(); return; }
  const sr = st.getBoundingClientRect(), r = obRect(el); const lk = objById(U.obj)?.lock;
  Object.assign(sb.style, { display: '', left: r.left - sr.left + 'px', top: r.top - sr.top + 'px', width: r.right - r.left + 'px', height: r.bottom - r.top + 'px' }); sb.classList.toggle('lk', !!lk);
  placeTbar();
}
function tbarHtml(o) {
  const chr = o?.comps.find(c => c.t === 'karakter'); if (!chr) return '';
  const firstL = scene().blocks.find(b => b.t === 'line' && b.who === chr.char);
  const ex = chr.expr || firstL?.face || S.characters[chr.char]?.exprs[0]?.id;
  return `<div class="fl tbar" id="tbar" role="toolbar" aria-label="Karakter yerleşimi">
    ${Object.entries(POS).map(([k, v]) => `<button class="${Math.abs(o.x - POSX[k]) < 1 ? 'on' : ''}" data-a="stPos" data-p="${k}">${v}</button>`).join('')}<span class="sep"></span>
    <button data-a="stFace" style="display:inline-flex;align-items:center;gap:6px"><span style="width:18px;height:22px;overflow:hidden;border-radius:3px;background:var(--can)">${exprArt(chr.char, ex)}</span>${esc(exprName(chr.char, ex))}${ic('down', 11, 'var(--t3)')}</button></div>`;
}
function placeTbar() {
  const t = $('#tbar'), c = $('#selbox'), w = $('.stagewrap'); if (!t) return; if (!c || !w || c.style.display === 'none') { t.style.visibility = 'hidden'; return; }
  t.style.visibility = ''; const cr = c.getBoundingClientRect(), wr = w.getBoundingClientRect();
  let x = cr.left - wr.left + cr.width / 2 - t.offsetWidth / 2; x = Math.max(8, Math.min(x, wr.width - t.offsetWidth - 8));
  let y = cr.top - wr.top - t.offsetHeight - 12; if (y < 8) y = cr.top - wr.top + 10;
  t.style.left = x + 'px'; t.style.top = y + 'px';
}
function redrawStage() { const st = $('#stage'); if (st && !U.stagePlay) { st.innerHTML = stageObjs() + stageSafeHtml() + SELBOX; selBoxPlace(); } }

/* denetçi */
function dialAttrs(label, unit, min, max, fine, coarse) {
  return `data-dial="1" data-dlabel="${esc(label)}" data-dunit="${esc(unit)}" data-dmin="${min}" data-dmax="${max}" data-dfine="${fine}" data-dcoarse="${coarse}"`;
}
function num(k, v, unit, step = 1, opt = {}) {
  const min = opt.min ?? (k === 'Saydamlık' ? 0 : k === 'Genişlik' ? 4 : k === 'Döndürme' ? -180 : -50);
  const max = opt.max ?? (k === 'Saydamlık' ? 100 : k === 'Genişlik' ? 160 : k === 'Döndürme' ? 180 : 150);
  const fine = opt.fine ?? step;
  const coarse = opt.coarse ?? (k === 'Döndürme' ? 15 : 5);
  const dirty = opt.def !== undefined && Math.abs((Number(v) || 0) - opt.def) > 0.001;
  return `<label class="nf ${dirty ? 'dirty' : ''}"><span>${esc(k)}</span><input type="number" step="${step}" value="${Math.round(v * 10) / 10}" data-k="${esc(k)}" ${dialAttrs(k, unit, min, max, fine, coarse)} onchange="objNum(this)"><i>${esc(unit)}</i>${dirty ? `<button type="button" class="fld-rst" data-a="objRstField" data-k="${esc(k)}" data-tip="Varsayılana dön" aria-label="${esc(k)} varsayılana dön">${ic('undo', 11)}</button>` : ''}</label>`;
}
function compVal(c, k) {
  const def = COMP_DEF[c.t]?.[k];
  return c[k] === undefined || c[k] === null ? def : c[k];
}
function compFieldDirty(c, k) {
  const def = COMP_DEF[c.t]?.[k];
  if (def === undefined) return false;
  const cur = compVal(c, k);
  if (typeof def === 'number') return Math.abs(Number(cur) - def) > 0.001;
  return String(cur ?? '') !== String(def ?? '');
}
function isCompDirty(c) {
  const defs = COMP_DEF[c.t];
  if (!defs || c.bg) return false;
  return Object.keys(defs).some(k => compFieldDirty(c, k));
}
function compSummary(c) {
  if (c.t === 'kamera') return `${Math.round(compVal(c, 'zoom'))}% · ${compVal(c, 'dur')} sn`;
  if (c.t === 'gecis') {
    const kn = { kararma: 'Siyah solma', 'siyaha-solma': 'Siyah solma', crossfade: 'Çapraz solma', solma: 'Çapraz solma', 'beyaza-solma': 'Beyaz solma', 'renge-solma': 'Renk solma', 'silme-sol': 'Silme soldan', 'silme-sag': 'Silme sağdan', dissolve: 'Benekli', 'itme-sol': 'İtme soldan', 'itme-sag': 'İtme sağdan', 'itme-yukari': 'İtme yukarıdan', 'itme-asagi': 'İtme aşağıdan', 'iris-iceri': 'İris içeri', 'iris-disari': 'İris dışarı', flas: 'Flaş', kayma: 'İtme soldan', maske: 'İris içeri', yok: 'Yok' }[compVal(c, 'kind')] || compVal(c, 'kind');
    return `${kn} · ${compVal(c, 'dur')} sn`;
  }
  if (c.t === 'ses') {
    const a = S.assets.find(x => x.id === c.asset);
    return a ? a.name : ({ muzik: 'Müzik', ortam: 'Ortam', efekt: 'Efekt' }[compVal(c, 'kind')] || '');
  }
  if (c.t === 'betik') {
    const sc = (S.scripts || []).find(x => x.id === c.script);
    return sc ? sc.name : '';
  }
  if (c.t === 'efekt') {
    const parts = [];
    const w = compVal(c, 'weather');
    if (w !== 'yok') parts.push({ yagmur: 'Yağmur', kar: 'Kar', sis: 'Sis' }[w] || w);
    const cf = compVal(c, 'colorFilter');
    if (cf !== 'yok') parts.push({ gece: 'Gece', sepya: 'Sepya', soluk: 'Soluk', sicak: 'Sıcak' }[cf] || cf);
    if (compVal(c, 'shake') > 0) parts.push('Sarsıntı');
    if (compVal(c, 'particle') !== 'yok') parts.push({ toz: 'Toz', kivilcim: 'Kıvılcım', yaprak: 'Yaprak' }[compVal(c, 'particle')] || compVal(c, 'particle'));
    if (compVal(c, 'vinyet') > 0) parts.push('Vinyet');
    if (compVal(c, 'flasSiddet') > 0) parts.push('Flaş');
    if (compVal(c, 'tonOran') > 0) parts.push('Ton');
    return parts.join(' · ');
  }
  if (c.t === 'video') return c.file || '';
  return '';
}
function compRstBtn(scope, i, k, c) {
  return compFieldDirty(c, k)
    ? `<button type="button" class="fld-rst" data-a="compRstField" data-sc="${scope}" data-i="${i}" data-k="${k}" data-tip="Varsayılana dön" aria-label="Varsayılana dön">${ic('undo', 11)}</button>`
    : '';
}
function compBody(scope, owner, c, i) {
  const set = (k, expr) => `compSetS('${scope}',${i},'${k}',${expr})`;
  const sel = (opts, val, k) => `<select class="field" onchange="${set(k, 'this.value')}">${opts.map(([v, n]) => `<option value="${esc(v)}" ${String(val ?? '') === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const fhead = (lab, k, extra = '') => `<div class="fld-hd"><span class="lab" style="margin:0">${esc(lab)}</span><span class="fld-hd-r">${extra}${compRstBtn(scope, i, k, c)}</span></div>`;
  const nf = (lab, k, unit, min, max, fine, coarse) => {
    const v = compVal(c, k);
    const dirty = compFieldDirty(c, k);
    return `<label class="nf ${dirty ? 'dirty' : ''}"><span>${esc(lab)}</span><input type="number" min="${min}" max="${max}" step="${fine}" value="${Math.round(Number(v) * 100) / 100}" ${dialAttrs(lab, unit, min, max, fine, coarse)} onchange="${set(k, '+this.value')}"><i>${esc(unit)}</i>${compRstBtn(scope, i, k, c)}</label>`;
  };
  const swRow = (lab, k) => {
    const on = !!compVal(c, k);
    return `<div class="comp-sw"><span>${esc(lab)}</span><span class="fld-hd-r">${compRstBtn(scope, i, k, c)}<button type="button" class="sw ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-label="${esc(lab)}" onclick="${set(k, String(!on))}"></button></span></div>`;
  };
  const imgs = S.assets.filter(a => a.kind === 'bg');
  const snds = S.assets.filter(a => a.kind === 'sound' || a.kind === 'music');
  const objs = ensureObjs(U.scene);

  if (c.t === 'kamera') {
    return `<div class="comp-stack">
      <div class="nfs">
        ${nf('Yakınlaştır', 'zoom', '%', 20, 300, 1, 10)}
        ${nf('Sarsıntı', 'shake', '%', 0, 100, 1, 10)}
        ${nf('Kaydır X', 'panX', '%', -100, 100, 1, 5)}
        ${nf('Kaydır Y', 'panY', '%', -100, 100, 1, 5)}
      </div>
      <div>${fhead('Odak nesnesi', 'focus')}${sel([['', 'Yok (serbest)'], ...objs.map(x => [x.id, x.name])], compVal(c, 'focus'), 'focus')}</div>
      <div class="nfs">
        ${nf('Süre', 'dur', 'sn', 0, 10, 0.1, 0.5)}
      </div>
      <div>${fhead('Yumuşatma eğrisi', 'ease')}${sel([['dogrusal', 'Doğrusal'], ['yumusak', 'Yumuşak'], ['giris', 'Yavaş giriş'], ['cikis', 'Yavaş çıkış'], ['yay', 'Yaylı']], compVal(c, 'ease'), 'ease')}</div>
      <div data-tur="kamera-sarsinti-onayar"><div class="fld-hd"><span class="lab" style="margin:0">Sarsıntı ön ayarı</span>${compRstBtn(scope, i, 'shakePreset', c)}</div>
        <select class="field" onchange="sxCamPresetS('${scope}',${i},this.value)">${[['yok', 'Yok'], ['hafif', 'Hafif'], ['orta', 'Orta'], ['guclu', 'Güçlü'], ['ozel', 'Özel']].map(([v, n]) => `<option value="${v}" ${(compVal(c, 'shakePreset') || 'yok') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      ${compVal(c, 'shake') > 0 ? `<div class="nfs">${nf('Sarsıntı süresi', 'shakeDur', 'sn', 0.1, 3, 0.1, 0.5)}${nf('Sarsıntı hızı', 'shakeFreq', 'Hz', 2, 30, 1, 5)}</div>` : ''}
      <div data-tur="kamera-donus"><div class="fld-hd"><span class="lab" style="margin:0">Dönüş</span></div>
        <input type="number" class="field" value="${compVal(c, 'rot') || 0}" disabled aria-disabled="true">
        <div class="cap">Kamera dönüşü sürüm 1'de kapalı.</div></div>
      ${SX_ONIZLE_BTN()}
      <div class="cap">Kamera Oyna'da uygulanır; Önizle sahnede gösterir.</div>
    </div>`;
  }
  if (c.t === 'gecis') {
    const kind = compVal(c, 'kind');
    return `<div class="comp-stack">
      <div>${fhead('Uygulama', 'when')}${sel([['giris', 'Giriş'], ['cikis', 'Çıkış'], ['ikisi', 'Giriş ve çıkış']], compVal(c, 'when'), 'when')}</div>
      <div data-tur="gecis-turu"><div class="fld-hd"><span class="lab" style="margin:0">Geçiş türü</span><span class="fld-hd-r">${compRstBtn(scope, i, 'kind', c)}</span></div>${sel(SX_GECIS_TURLERI, kind, 'kind')}</div>
      ${(kind === 'iris-iceri' || kind === 'iris-disari' || kind === 'maske') ? `<div>${fhead('Maske resmi (isteğe bağlı)', 'mask')}${sel([['', 'Maske seç'], ...imgs.map(a => [a.id, a.name])], compVal(c, 'mask'), 'mask')}</div>` : ''}
      ${(kind === 'renge-solma' || kind === 'flas') ? `<div class="fld-hd"><span class="lab" style="margin:0">${kind === 'flas' ? 'Flaş rengi' : 'Geçiş rengi'}</span><span class="fld-hd-r">${compRstBtn(scope, i, 'renk', c)}<input type="color" value="${/^#[0-9a-fA-F]{6}$/.test(compVal(c, 'renk')) ? compVal(c, 'renk') : '#000000'}" onchange="${set('renk', 'this.value')}" aria-label="Geçiş rengi"></span></div>` : ''}
      ${nf('Süre', 'dur', 'sn', 0, 5, 0.1, 0.5)}
      ${SX_ONIZLE_BTN()}
      <div class="cap">Geçiş sahneye her girişte Oyna'da uygulanır.</div>
    </div>`;
  }
  if (c.t === 'ses') {
    const vol = compVal(c, 'vol');
    return `<div class="comp-stack">
      <div>${fhead('Tür', 'kind')}${sel([['muzik', 'Müzik'], ['ortam', 'Ortam sesi'], ['efekt', 'Ses efekti']], compVal(c, 'kind'), 'kind')}</div>
      <div>${fhead('Ses dosyası', 'asset')}${sel([['', 'Seçilmedi'], ...snds.map(a => [a.id, a.name + (a.scope === 'genel' ? ' (genel)' : '')])], compVal(c, 'asset'), 'asset')}</div>
      <div>${fhead('Seviye', 'vol', `<span class="num cap">${vol}%</span>`)}<input type="range" min="0" max="100" value="${vol}" onchange="${set('vol', '+this.value')}"></div>
      ${swRow('Döngü', 'loop')}
      <div class="nfs">
        ${nf('Giriş solması', 'fadeIn', 'sn', 0, 10, 0.1, 0.5)}
        ${nf('Çıkış solması', 'fadeOut', 'sn', 0, 10, 0.1, 0.5)}
      </div>
      <div>${fhead('Kanal', 'channel')}${sel([['muzik', 'Müzik'], ['ortam', 'Ortam'], ['efekt', 'Ses efekti'], ['seslendirme', 'Seslendirme']], compVal(c, 'channel'), 'channel')}</div>
    </div>`;
  }
  if (c.t === 'betik') {
    const scripts = S.scripts || [];
    return `<div class="comp-stack">
      <div>${fhead('Lua dosyası', 'script')}${sel([['', 'Seçilmedi'], ...scripts.map(x => [x.id, x.name])], compVal(c, 'script'), 'script')}</div>
      <div>${fhead('Olay', 'event')}${sel([['giris', 'Giriş'], ['cikis', 'Çıkış'], ['tiklama', 'Tıklama']], compVal(c, 'event'), 'event')}</div>
      <div>${fhead('Fonksiyon (isteğe bağlı)', 'fn')}<input class="field" placeholder="ör. sahne_basla" value="${esc(compVal(c, 'fn'))}" onchange="${set('fn', 'this.value.trim()')}"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <span class="cap">Betik seçili olayda oyunda çalışır.</span>
        <button type="button" class="b ghost" style="padding:0 6px;height:26px" data-a="openBetikPanel">${ic('code', 12)}Aç</button>
      </div>
    </div>`;
  }
  if (c.t === 'efekt') {
    const weather = compVal(c, 'weather');
    return `<div class="comp-stack">
      <div>${fhead('Hava', 'weather')}${sel([['yok', 'Yok'], ['yagmur', 'Yağmur'], ['kar', 'Kar'], ['sis', 'Sis']], weather, 'weather')}</div>
      ${weather !== 'yok' ? nf('Hava yoğunluğu', 'weatherAmt', '%', 5, 100, 5, 15) : ''}
      <div data-tur="parcacik-turu"><div class="fld-hd"><span class="lab" style="margin:0">Parçacık</span><span class="fld-hd-r">${compRstBtn(scope, i, 'particle', c)}</span></div>${sel([['yok', 'Yok'], ['toz', 'Toz zerreleri'], ['kivilcim', 'Kıvılcım'], ['yaprak', 'Yaprak']], compVal(c, 'particle'), 'particle')}</div>
      ${compVal(c, 'particle') !== 'yok' ? nf('Parçacık miktarı', 'particleAmt', '%', 0, 100, 5, 15) : ''}
      ${nf('Ekran sarsıntısı', 'shake', '%', 0, 100, 1, 10)}
      <div>${fhead('Renk filtresi', 'colorFilter')}${sel([['yok', 'Yok'], ['gece', 'Soğuk gece'], ['sepya', 'Sepya'], ['soluk', 'Soluk'], ['sicak', 'Sıcak']], compVal(c, 'colorFilter'), 'colorFilter')}</div>
      <div data-tur="ekran-flas">
        ${nf('Flaş şiddeti', 'flasSiddet', '%', 0, 100, 5, 15)}
        ${compVal(c, 'flasSiddet') > 0 ? `<div class="nfs">${nf('Flaş süresi', 'flasSure', 'sn', 0.05, 3, 0.1, 0.5)}</div><div class="fld-hd"><span class="lab" style="margin:0">Flaş rengi</span><span class="fld-hd-r">${compRstBtn(scope, i, 'flasRenk', c)}<input type="color" value="${/^#[0-9a-fA-F]{6}$/.test(compVal(c, 'flasRenk')) ? compVal(c, 'flasRenk') : '#ffffff'}" onchange="${set('flasRenk', 'this.value')}" aria-label="Flaş rengi"></span></div>` : ''}
      </div>
      <div data-tur="ekran-vinyet">
        ${nf('Vinyet', 'vinyet', '%', 0, 100, 5, 15)}
        ${compVal(c, 'vinyet') > 0 ? `<div class="fld-hd"><span class="lab" style="margin:0">Vinyet rengi</span><span class="fld-hd-r">${compRstBtn(scope, i, 'vinyetRenk', c)}<input type="color" value="${/^#[0-9a-fA-F]{6}$/.test(compVal(c, 'vinyetRenk')) ? compVal(c, 'vinyetRenk') : '#000000'}" onchange="${set('vinyetRenk', 'this.value')}" aria-label="Vinyet rengi"></span></div>` : ''}
      </div>
      <div data-tur="ekran-ton">
        ${nf('Renk tonu', 'tonOran', '%', 0, 100, 5, 15)}
        ${compVal(c, 'tonOran') > 0 ? `<div class="fld-hd"><span class="lab" style="margin:0">Ton rengi</span><span class="fld-hd-r">${compRstBtn(scope, i, 'tonRenk', c)}<input type="color" value="${/^#[0-9a-fA-F]{6}$/.test(compVal(c, 'tonRenk')) ? compVal(c, 'tonRenk') : '#3a6ea5'}" onchange="${set('tonRenk', 'this.value')}" aria-label="Ton rengi"></span></div>` : ''}
      </div>
      ${SX_ONIZLE_BTN()}
      <div class="cap">Efektler Oyna'da uygulanır; azaltılmış harekette parçacık ve flaş durur.</div>
    </div>`;
  }
  if (c.t === 'video') {
    const vol = compVal(c, 'vol');
    const vids = S.assets.filter(a => a.kind === 'video' || /\.(mp4|webm|mov|m4v)$/i.test(a.name || ''));
    return `<div class="comp-stack">
      <div data-tur="video-dosyasi"><div class="fld-hd"><span class="lab" style="margin:0">Video dosyası</span><span class="fld-hd-r">${compRstBtn(scope, i, 'file', c)}</span></div>${sel([['', 'Seçilmedi'], ['giris-fener.mp4', 'giris-fener.mp4 (örnek)'], ['firtina-ara.webm', 'firtina-ara.webm (örnek)'], ...vids.map(a => [a.id, a.name])], compVal(c, 'file'), 'file')}</div>
      ${swRow('Atlanabilir', 'skippable')}
      ${swRow('Döngü', 'loop')}
      <div>${fhead('Ses düzeyi', 'vol', `<span class="num cap">${vol}%</span>`)}<input type="range" min="0" max="100" value="${vol}" onchange="${set('vol', '+this.value')}"></div>
      ${SX_ONIZLE_BTN()}
      <div class="cap">Video sahneye girişte oynar ve oyun bitene kadar bekler; dosya yoksa "Ara sahne" yer tutucusu görünür.</div>
    </div>`;
  }
  if (c.t === 'resim') {
    const parHtml = `<div data-tur="paralaks"><span class="lab">Paralaks</span><div class="nfs">${nf('Paralaks X', 'parX', '%', 0, 200, 5, 15)}${nf('Paralaks Y', 'parY', '%', 0, 200, 5, 15)}</div><div class="cap">Arka plan kamera kayarken öndekinden yavaş ya da hızlı kayar. %100: önle aynı hız.</div></div>`;
    return c.bg ? `<span class="lab">Sahnenin arka planı</span>${sel([['', 'Arka plan seç'], ...imgs.map(a => [a.id, a.name + (a.scope === 'genel' ? ' (genel)' : '')])], (imgs.find(a => scene().bgUrl ? a.url === scene().bgUrl : a.art === scene().bg) || {}).id || '', 'bgAsset')}${parHtml}` : `${fhead('Resim', 'asset')}${sel([['', 'Seçilmedi'], ...imgs.map(a => [a.id, a.name])], compVal(c, 'asset'), 'asset')}${parHtml}`;
  }
  if (c.t === 'karakter') {
    const ch = S.characters[c.char];
    const firstL = scene().blocks.find(b => b.t === 'line' && b.who === c.char);
    const ex = c.expr || firstL?.face || ch?.exprs[0]?.id;
    return `${fhead('Karakter', 'char')}${sel(Object.entries(S.characters).map(([id, x]) => [id, x.name]), c.char, 'char')}
    <div class="cap" style="margin-top:8px;line-height:17px">Varsayılan ifade: <b style="color:var(--t1);font-weight:500">${esc(exprName(c.char, ex))}</b>. Satıra özel ifadeler Yaz kipinden değişir.</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><span class="cap">${ch?.exprs.length || 0} ifade, ${ch?.anims.length || 0} animasyon</span><button class="b ghost" data-a="openCharC" data-c="${c.char}" style="padding:0 6px">Düzenle</button></div>`;
  }
  if (c.t === 'metin') return `${fhead('Yazı', 'text')}<textarea class="field" rows="2" style="height:auto;padding:8px 10px;resize:vertical" oninput="compTextS('${scope}',${i},this)">${esc(c.text)}</textarea><div style="margin-top:10px">${fhead('Büyüklük', 'size', `<span class="num cap">${c.size}</span>`)}<input type="range" min="2" max="14" step=".5" value="${c.size}" onchange="${set('size', '+this.value')}"></div>`;
  if (c.t === 'animasyon') { const an = owner?.anims || []; return `${an.length ? an.map(a => `<div class="row" style="padding-left:8px;cursor:default">${ic('speed', 13, 'var(--t3)')}<span style="flex:1">${esc(a.name)}</span><span class="cap">${esc(WHEN[a.when])}</span></div>`).join('') : '<div class="cap">Bu nesnenin henüz klibi yok.</div>'}<button class="b sec" style="margin-top:8px" data-a="objAnim">${ic('speed', 13)}${an.length ? 'Klipleri düzenle' : 'Klip oluştur'}</button>`; }
  if (c.t === 'tikla') return `${fhead('Oyuncu tıklayınca', 'act')}${sel([['sahne', 'Sahneye git'], ['degisken', 'Değişkeni değiştir'], ['anim', 'Animasyon oynat']], compVal(c, 'act'), 'act')}${compVal(c, 'act') === 'sahne' ? `<div style="margin-top:8px">${sel([['', 'Sahne seç'], ...Object.entries(S.scenes).map(([id, s]) => [id, s.title])], compVal(c, 'to'), 'to')}</div>` : ''}`;
  if (c.t === 'kutu') return `<div class="cap" style="line-height:17px">Renk, 9-dilim çerçeve resmi, yazı tipi, yerleşim, metinler ve sesler oyuncu arayüzünden değiştirilebilir.</div><button class="b sec" style="margin-top:8px" data-a="openPlayerUi">Oyuncu arayüzünü düzenle</button>`;
  return '';
}
function compCardHtml(scope, owner, c, i) {
  const fk = `${scope}:${scope === 'scene' ? U.scene : owner.id}:${i}:${c.t}`;
  const folded = !!U.compFold[fk];
  const info = COMP[c.t] || ['grid', c.t];
  const sum = compSummary(c);
  const dirty = isCompDirty(c);
  return `<section class="comp ${folded ? 'folded' : ''}">
    <div class="ch2">
      <button type="button" class="comp-fold" data-a="compFold" data-fk="${esc(fk)}" aria-expanded="${!folded}" aria-label="${folded ? 'Genişlet' : 'Daralt'}">${ic(folded ? 'chev' : 'down', 12, 'var(--t3)')}</button>
      ${ic(info[0], 13, dirty ? 'var(--acc-t)' : 'var(--t3)')}
      <button type="button" class="comp-title" data-a="compFold" data-fk="${esc(fk)}"><span>${esc(info[1])}</span>${sum ? `<span class="comp-sum">${esc(sum)}</span>` : ''}</button>
      <button type="button" class="ib" style="width:26px;height:26px" data-a="compMenu" data-sc="${scope}" data-i="${i}" aria-label="Bileşen seçenekleri">${ic('more', 13)}</button>
    </div>
    ${folded ? '' : `<div class="cb">${compBody(scope, owner, c, i)}</div>`}
  </section>`;
}
function sceneCompsBlock() {
  const s = scene();
  const list = ensureSceneComps(s);
  return `<div class="comp-sect">
    <div class="fld-hd"><span class="lab" style="margin:0">Sahne bileşenleri</span><span class="cap num">${list.length}</span></div>
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span class="cap" style="flex:1">Kamera, geçiş ve efektleri sahnede gör.</span><button type="button" class="b sec" data-a="sxOnizle" data-tur="sahne-onizle">${ic('play', 13)}Önizle</button></div>
    ${list.length ? `<div class="comp-list">${list.map((c, i) => compCardHtml('scene', s, c, i)).join('')}</div>` : '<div class="cap" style="line-height:17px">Kamera, geçiş, ses, betik, efekt ya da video ekleyebilirsin.</div>'}
    <button type="button" class="b sec addc" data-a="compAdd" data-sc="scene">${ic('plus', 13)}Bileşen ekle</button>
  </div>`;
}
function objVisHtml(o) {
  const lines = sceneLines(U.scene);
  const maxN = Math.max(1, lines.length);
  const k = o.vis?.k || 'hep';
  const n = Math.min(maxN, Math.max(1, Number(o.vis?.n) || Math.min(2, maxN)));
  const targetLine = lines[n - 1];
  const raw = targetLine
    ? (targetLine.t === 'line' ? `${S.characters[targetLine.who]?.name || ''}: ` : '') + String(targetLine.text || 'Boş satır').replace(/<[^>]*>/g, '')
    : 'Bu sahnede henüz satır yok';
  const shortTxt = raw.length > 52 ? raw.slice(0, 51) + '…' : raw;
  return `<div class="vis-sect">
    <span class="lab">Ne zaman görünsün</span>
    <div class="vis-row">
      <select class="field" aria-label="Ne zaman görünsün" onchange="objVisMode(this.value)">
        <option value="hep" ${k === 'hep' ? 'selected' : ''}>Sahne boyunca</option>
        <option value="from" ${k === 'from' ? 'selected' : ''}>${n}. satırdan itibaren</option>
        <option value="until" ${k === 'until' ? 'selected' : ''}>${n}. satıra kadar</option>
      </select>
      ${k !== 'hep' ? `<label class="nf vis-num"><span>Satır</span><input type="number" min="1" max="${maxN}" step="1" value="${n}" ${dialAttrs('Satır', '', 1, maxN, 1, 5)} aria-label="Satır numarası" onchange="objVisNum(this)"></label>` : ''}
    </div>
    ${k !== 'hep' ? `<div class="cap vis-hint"><span class="num">${n}. satır:</span> ${esc(shortTxt)}</div>` : ''}
  </div>`;
}
function sahneInsp() {
  if (U.stagePlay) return '<div id="oyside" style="flex:1;min-height:0;display:flex;flex-direction:column"></div>';
  const o = U.obj && objById(U.obj);
  const showObj = !!o && U.sahneInspTab !== 'scene';
  const tabHtml = `<div class="seg" style="display:grid;grid-template-columns:1fr 1fr" role="tablist" aria-label="Denetçi hedefi">
    <button class="${!showObj ? 'on' : ''}" role="tab" aria-selected="${!showObj}" data-a="sahneInspTab" data-t="scene">Sahne</button>
    <button class="${showObj ? 'on' : ''}" role="tab" aria-selected="${showObj}" data-a="sahneInspTab" data-t="obj" ${o ? '' : 'disabled style="opacity:.45"'}>${o ? esc(o.name) : 'Nesne'}</button>
  </div>`;
  if (!showObj) {
    return `<div class="insp" style="gap:14px" data-tur="denetci">${tabHtml}
      <div><h3>${esc(scene().title)}</h3><div class="cap" style="margin-top:2px">${ensureObjs(U.scene).length} nesne · ${ensureSceneComps(scene()).length} bileşen</div></div>
      ${sceneCompsBlock()}
      <button class="b sec" data-a="objAdd">${ic('plus', 13)}Nesne ekle</button>
    </div>`;
  }
  return `<div class="insp" style="gap:14px" data-tur="denetci">${tabHtml}
    <div style="display:flex;gap:8px;align-items:center"><input class="field" style="flex:1;font-weight:600" value="${esc(o.name)}" aria-label="Nesne adı" onchange="objName(this)"><button class="ib" data-a="objMenu" data-o="${o.id}" aria-label="Diğer">${ic('more', 15)}</button></div>
    ${o.parent ? `<div class="cap" style="margin-top:-6px">İçinde olduğu nesne: <b style="color:var(--t2);font-weight:500">${esc(objById(o.parent)?.name)}</b></div>` : ''}
    ${o.comps.some(c => c.bg) ? '' : `<div><span class="lab">Yer ve boyut</span><div class="nfs">${num('X', o.x, '%', .5)}${num('Y', o.y, '%', .5)}${num('Genişlik', o.w, '%', .5)}${num('Döndürme', o.rot || 0, '°', 1, { def: 0 })}${num('Saydamlık', o.op ?? 100, '%', 1, { def: 100 })}</div></div>${objVisHtml(o)}`}
    ${o.comps.map((c, i) => compCardHtml('obj', o, c, i)).join('')}
    ${!o.comps.length ? `<p class="cap" style="margin:0;line-height:17px">Boş nesne. Oyunda görünmez; soldaki listede içine nesne sürükle ya da bileşen ekle.${kidsOf(o.id).length ? ` İçinde ${kidsOf(o.id).length} nesne var; taşıyınca hepsi birlikte taşınır.` : ''}</p>` : ''}
    ${window.ROWL ? ROWL.cagir('nesneDenetci', o, U.scene).filter(x => typeof x === 'string' && x).join('') : ''}
    <button type="button" class="b sec addc" data-a="compAdd" data-sc="obj" data-tur="nesne-bilesen-ekle">${ic('plus', 13)}Bileşen ekle</button></div>`;
}
function objVisMode(v) {
  const o = objById(U.obj); if (!o) return;
  const maxN = Math.max(1, sceneLines(U.scene).length);
  mut('Görünürlük zamanı', () => {
    if (v === 'hep') delete o.vis;
    else o.vis = { k: v, n: Math.min(maxN, Math.max(1, Number(o.vis?.n) || Math.min(2, maxN))) };
  });
}
function objVisNum(inp) {
  const o = objById(U.obj); if (!o || !o.vis) return;
  const maxN = Math.max(1, sceneLines(U.scene).length);
  const n = Math.min(maxN, Math.max(1, Math.round(Number(inp.value) || 1)));
  inp.value = n;
  mut('Görünürlük satırı', () => { o.vis.n = n; });
}
function objNum(inp) { const o = objById(U.obj); if (!o) return; const k = { X: 'x', Y: 'y', 'Genişlik': 'w', 'Döndürme': 'rot', 'Saydamlık': 'op' }[inp.dataset.k]; const v = +inp.value; const dx = k === 'x' ? v - o.x : 0, dy = k === 'y' ? v - o.y : 0; mut('Değer', () => { o[k] = v; descOf(o.id).forEach(d => { d.x += dx; d.y += dy; }); }); }
function objName(inp) { const o = objById(U.obj); if (o && inp.value.trim()) mut('Ad', () => { o.name = inp.value.trim(); }); }
function compSetS(scope, i, k, v) {
  const list = compListOf(scope); if (!list || !list[i]) return;
  const c = list[i];
  mut('Bileşen', () => {
    if (k === 'bgAsset') {
      const a = S.assets.find(x => x.id === v);
      if (a) { scene().bg = a.art || scene().bg; if (a.url) scene().bgUrl = a.url; else delete scene().bgUrl; }
      else if (!v) { scene().bg = null; delete scene().bgUrl; }
    } else {
      /* Ses türü değişince kanal da (elle değiştirilmemişse) türü izler */
      if (c.t === 'ses' && k === 'kind' && (!c.channel || c.channel === c.kind)) c.channel = v;
      c[k] = v;
    }
    if (scope === 'obj' && k === 'char') {
      const o = objById(U.obj);
      if (o && S.characters[v]) o.name = S.characters[v].name;
    }
  });
}
function compSet(i, k, v) { compSetS('obj', i, k, v); }
/* A3: kamera sarsıntı ön ayarı (hafif/orta/güçlü) şiddet+süreye yazar */
function sxCamPresetS(scope, i, preset) {
  const list = compListOf(scope); if (!list || !list[i]) return;
  const c = list[i];
  const P = { yok: { shake: 0, shakeDur: 0.6 }, hafif: { shake: 12, shakeDur: 0.35 }, orta: { shake: 38, shakeDur: 0.6 }, guclu: { shake: 72, shakeDur: 1 }, ozel: null }[preset];
  mut('Sarsıntı ön ayarı', () => {
    c.shakePreset = preset;
    if (P) { c.shake = P.shake; c.shakeDur = P.shakeDur; }
  });
}
let ctT;
function compTextS(scope, i, ta) {
  const list = compListOf(scope); if (!list || !list[i]) return;
  if (!ta._h) { H.past.push(snap()); H.fut = []; ta._h = 1; }
  list[i].text = ta.value;
  clearTimeout(ctT); ctT = setTimeout(() => { redrawStage(); savedSoon(); }, 120);
}
function compText(i, ta) { compTextS('obj', i, ta); }
function openCompAddPop(anchor, scope) {
  const list = compListOf(scope); if (!list) return;
  const have = new Set(list.map(c => c.t));
  const hasKutu = ensureObjs(U.scene).some(x => x.comps.some(c => c.t === 'kutu'));
  const allTypes = Object.keys(COMP).filter(t => {
    const m = COMP_META[t];
    if (!m) return false;
    if (scope === 'scene' && !m.scene) return false;
    if (scope === 'obj' && !m.obj) return false;
    if (t === 'kutu' && hasKutu) return false;
    return true;
  });
  popover(anchor, `<div class="search" style="margin:0 0 6px">${ic('search', 13)}<input placeholder="Bileşen ara" aria-label="Bileşen ara"></div><div class="comp-pop-list"></div>`, m => {
    const box = $('.comp-pop-list', m), inp = $('input', m);
    const draw = () => {
      const q = inp.value.trim().toLocaleLowerCase('tr');
      const items = allTypes.filter(t => {
        if (!q) return true;
        const name = COMP[t][1].toLocaleLowerCase('tr');
        const desc = (COMP_META[t]?.desc || '').toLocaleLowerCase('tr');
        return name.includes(q) || desc.includes(q);
      });
      box.innerHTML = items.length ? items.map(t => {
        const meta = COMP_META[t];
        const dis = !meta.multi && have.has(t);
        return `<button class="mi comp-pop-item" data-ct="${t}" ${dis ? 'disabled style="opacity:.45"' : ''}>
          ${ic(COMP[t][0], 14, 'var(--t2)')}
          <span class="comp-pop-txt"><span>${esc(COMP[t][1])}</span><span class="cap">${esc(meta.desc)}</span></span>
          ${dis ? '<span class="k">Ekli</span>' : ''}
        </button>`;
      }).join('') : '<div class="cap" style="padding:14px 8px;text-align:center">Eşleşen bileşen yok</div>';
    };
    draw();
    inp.oninput = draw;
    inp.focus();
    m.onclick = e => {
      const b = e.target.closest('[data-ct]');
      if (!b || b.disabled) return;
      const t = b.dataset.ct;
      closeMenu();
      mut('Bileşen ekle', () => {
        const target = compListOf(scope);
        if (target) target.push({ t, ...JSON.parse(JSON.stringify(COMP_DEF[t] || {})) });
      });
    };
  }, { w: 292 });
}
window.openCompAddForObj = el => openCompAddPop(el, 'obj');
A.sahneInspTab = el => { if (el.disabled) return; U.sahneInspTab = el.dataset.t === 'scene' ? 'scene' : 'obj'; render(); };
A.compFold = el => { const k = el.dataset.fk; U.compFold[k] = !U.compFold[k]; if (window.DOCK) DOCK.refresh(['denetci']); else render(); };
A.compRstField = (el, e) => {
  e.preventDefault(); e.stopPropagation();
  const scope = el.dataset.sc, i = +el.dataset.i, k = el.dataset.k;
  const list = compListOf(scope); if (!list || !list[i]) return;
  const def = COMP_DEF[list[i].t]?.[k];
  if (def === undefined) return;
  mut('Varsayılana dön', () => { list[i][k] = def; });
};
A.objRstField = (el, e) => {
  e.preventDefault(); e.stopPropagation();
  const o = objById(U.obj); if (!o) return;
  const k = el.dataset.k;
  if (k === 'Döndürme') mut('Varsayılana dön', () => { o.rot = 0; });
  else if (k === 'Saydamlık') mut('Varsayılana dön', () => { o.op = 100; });
};
A.compAdd = el => openCompAddPop(el, el.dataset.sc || 'obj');
A.compMenu = el => {
  const scope = el.dataset.sc || 'obj';
  const list = compListOf(scope); if (!list) return;
  const i = +el.dataset.i; const c = list[i]; if (!c) return;
  menu(el, [
    { label: 'Sıfırla', icon: 'undo', disabled: !isCompDirty(c) || !!c.bg, run: () => mut('Bileşeni sıfırla', () => { const d = COMP_DEF[c.t] || {}; Object.keys(d).forEach(k => { c[k] = d[k]; }); }) },
    { label: 'Yukarı taşı', icon: 'back', disabled: i === 0, run: () => mut('Sıra', () => { const [x] = list.splice(i, 1); list.splice(i - 1, 0, x); }) },
    { label: 'Aşağı taşı', icon: 'down', disabled: i >= list.length - 1, run: () => mut('Sıra', () => { const [x] = list.splice(i, 1); list.splice(i + 1, 0, x); }) },
    '-',
    { label: 'Kaldır', icon: 'close', danger: true, disabled: !!c.bg, run: () => mut('Bileşeni kaldır', () => { list.splice(i, 1); }) },
  ]);
};
A.openBetikPanel = () => { if (window.DOCK?.openPanel) DOCK.openPanel('betik'); else toast('Betik paneli açık değil'); };
A.openPlayerUi = () => { sayfaAc('oyuncu-arayuzu'); };
A.openCharC = el => { U.char = el.dataset.c; sayfaAc('karakter'); };
A.objAnim = () => { const o = objById(U.obj); U.animOwner = { k: 'obj', sid: U.scene, id: o.id }; U.animBack = 'sahne'; if (!o.anims?.length) { H.past.push(snap()); o.anims = [{ id: nid('k'), name: 'Yeni klip', when: 'elle', fps: 24, len: 24, loop: false, tracks: [{ id: nid('t'), t: 'konumy', name: 'Konum Y', keys: [{ f: 0, v: 0 }, { f: 12, v: -4 }, { f: 24, v: 0 }] }] }]; } U.clip = o.anims[0].id; sayfaAc('animasyon'); };

function sahnePlayingMi() {
  const showToggle = !window.DOCK || DOCK.prefs.playView !== 'panel';
  if (!showToggle && U.stagePlay) { U.stagePlay = false; if (window.OY) { OY.inline = false; OY.stop(); OY.st = null; } }
  return showToggle && !!U.stagePlay;
}
SAYFA.sahne = {
  ad: 'Sahne',
  ikon: 'image',
  ciz() {
    const playing = sahnePlayingMi();
    const showToggle = !window.DOCK || DOCK.prefs.playView !== 'panel';
    const objs = ensureObjs(U.scene); if (U.obj && !objById(U.obj)) U.obj = null;
    if (!U.obj && U.objScene !== U.scene) { const co = objs.find(o => o.comps.some(c => c.t === 'karakter')); U.obj = co?.id || null; }
    U.objScene = U.scene;
    const modeSeg = showToggle ? `<div class="seg stage-mode-seg" role="tablist" aria-label="Tuval kipi">
      <button class="${!playing ? 'on' : ''}" role="tab" aria-selected="${!playing}" data-a="stageEdit">${ic('edit', 12)}Düzenle</button>
      <button class="${playing ? 'on' : ''}" role="tab" aria-selected="${playing}" data-a="stagePlay">${ic('play', 11)}Oyna</button>
    </div>` : '';
    const stageBody = playing
      ? `<div class="stage stage-playing" id="stage"><div class="game uyum-genisle stage-game" id="stage-game" data-a="oyNext" tabindex="0" aria-label="Sahne önizlemesi"></div>${stageSafeHtml()}<div class="stage-play-badge">Oynatılıyor · Esc ile düzenlemeye dön</div></div>`
      : `<div class="stage" id="stage">${stageObjs()}${stageSafeHtml()}${!scene()?.bg && !scene()?.bgUrl ? '<div class="stage-bg-empty"><span>Bu sahnenin arka planı yok</span><button class="b sec" data-a="bgPickStage" data-tur="arka-plan">' + ic('image', 13) + 'Arka plan seç</button></div>' : ''}${SELBOX}</div>${tbarHtml(U.obj && objById(U.obj))}`;
    return `<div class="canvtop sahne-canvtop"><div class="crumb">${ic('image', 14)}<b>${esc(scene().title)}</b><span class="cap num sahne-nesne-sayisi">${objs.length} nesne</span></div>${modeSeg}<div class="sahne-canvtop-r" style="display:flex;gap:6px;align-items:center">${playing ? `<button class="b sec" data-a="oyRestart">${ic('rewind', 13)}Baştan</button>` : `<span class="cap hide-sm" style="margin-right:6px">Sürükle: taşı. Kenar tutamağı: boyutla. Delete: sil.</span><button class="b sec sahne-nesne-btn" data-a="objAdd" aria-label="Nesne ekle">${ic('plus', 13)}<span class="sahne-nesne-txt">Nesne</span></button>`}</div></div>
    <div class="stagewrap" id="sw" data-tur="sahne-tuval">${stageBody}</div>`;
  },
  sonra(kok) {
    bindTree(kok);
    if (sahnePlayingMi()) {
      OY.inline = true;
      if (!OY.st || OY.st.startSid !== U.scene) OY.reset(U.scene);
      else { const anim = !OY._noAnim; OY._noAnim = false; OY.draw(anim); }
    } else {
      bindStage(kok);
      requestAnimationFrame(selBoxPlace); document.fonts?.ready.then(() => panelGorunur('sahne') && !U.stagePlay && selBoxPlace());
    }
    if (kok) kok._bagli = true;
  },
  denetci() { return sahneInsp(); },
};
V.sahne = app => { app.innerHTML = shell('sahne'); SAYFA.sahne.sonra(app); };
addEventListener('resize', () => { if (panelGorunur('sahne') && !U.stagePlay) selBoxPlace(); });
let d = null;
function bindStage(kok) {
  if (U.stagePlay) return;
  const st = (kok && kok.querySelector ? kok.querySelector('#stage') : null) || $('#stage'); if (!st || st._bagli) return; st._bagli = true;
  st.addEventListener('pointerdown', e => {
    if (U.stagePlay) return;
    const h = e.target.closest('.selbox i'); const sr = st.getBoundingClientRect();
    if (h && U.obj) { const o = objById(U.obj); if (o.lock) return; const ix = [...h.parentNode.children].indexOf(h); d = { k: 'size', o, sx: e.clientX, w: o.w, before: snap(), side: ix % 2 ? 1 : -1 }; }
    else {
      const ob = [...$$('#stage .ob')].reverse().find(x => { if (x.classList.contains('bgob')) return false; const r = obRect(x); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }) || e.target.closest('.ob');
      if (!ob) return; const o = objById(ob.dataset.o);
      if (U.obj !== o.id || U.sahneInspTab !== 'obj') { U.obj = o.id; U.sahneInspTab = 'obj'; render(); }
      if (o.lock) return; d = { k: 'move', o, sx: e.clientX, sy: e.clientY, x: o.x, y: o.y, kids: descOf(o.id).map(k => [k, k.x, k.y]), before: snap(), moved: false };
    }
    d.sr = sr; $('#stage').setPointerCapture(e.pointerId);
  });
  document.onpointermove = e => {
    if (!d || !panelGorunur('sahne') || U.stagePlay) return; const sr = d.sr;
    if (d.k === 'move') { const dx = (e.clientX - d.sx) / sr.width * 100, dy = (e.clientY - d.sy) / sr.height * 100; if (Math.abs(dx) + Math.abs(dy) > .3) d.moved = true; if (!d.moved) return; d.o.x = Math.round((d.x + dx) * 2) / 2; d.o.y = Math.round((d.y + dy) * 2) / 2; d.kids.forEach(([k, x, y]) => { k.x = x + d.o.x - d.x; k.y = y + d.o.y - d.y; }); }
    else { d.moved = true; d.o.w = Math.max(4, Math.min(160, Math.round((d.w + d.side * (e.clientX - d.sx) / sr.width * 200) * 2) / 2)); }
    redrawStage();
  };
  document.onpointerup = () => { if (d?.moved) { H.past.push(d.before); H.fut = []; savedSoon(); d = null; render(); } d = null; };
}
document.addEventListener('keydown', e => {
  if (!panelGorunur('sahne') || U.stagePlay || e.target.closest('input,textarea,select,[contenteditable=true]') || $('.scrim') || $('#menu') || !U.obj) return;
  const o = objById(U.obj); if (!o) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); if (o.comps.some(c => c.bg)) toast('Arka plan silinmez; gizleyebilir ya da resmini değiştirebilirsin'); else delObj(o.id); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); dupObj(o.id); }
  else if (e.key.startsWith('Arrow') && !o.lock) { e.preventDefault(); const s = e.shiftKey ? 5 : .5; const dx = e.key === 'ArrowLeft' ? -s : e.key === 'ArrowRight' ? s : 0, dy = e.key === 'ArrowUp' ? -s : e.key === 'ArrowDown' ? s : 0; mut('Kaydır', () => { o.x += dx; o.y += dy; descOf(o.id).forEach(k => { k.x += dx; k.y += dy; }); }); }
});
A.bgPickStage = el => menu(el, [
  { head: 'Arka plan seç' },
  { label: 'Fener, gece', icon: 'image', run: () => mut('Arka plan', () => { scene().bg = 'cliff'; delete scene().bgUrl; }) },
  { label: 'Kasaba, akşam', icon: 'image', run: () => mut('Arka plan', () => { scene().bg = 'town'; delete scene().bgUrl; }) },
  { label: 'Vadi, sis', icon: 'image', run: () => mut('Arka plan', () => { scene().bg = 'hills'; delete scene().bgUrl; }) },
]);
A.stagePlay = () => { if (U.stagePlay) return; U.stagePlay = true; OY.inline = true; OY.st = null; log('Sahne oynatılıyor: ' + (scene()?.title || ''), 'info'); render(); };
A.stageEdit = () => { if (!U.stagePlay) return; U.stagePlay = false; OY.inline = false; OY.stop(); OY.st = null; render(); };
A.stPos = el => { const o = objById(U.obj); if (!o || o.lock) return; mut('Yer', () => { o.x = POSX[el.dataset.p] ?? 50; }); };
A.stFace = el => { const o = objById(U.obj); const chr = o?.comps.find(c => c.t === 'karakter'); if (!chr) return; const ex = chr.expr || S.characters[chr.char]?.exprs[0]?.id; exprPop(el, chr.char, ex, id => mut('İfade', () => { chr.expr = id; })); };
A.leftTabS = el => { U.leftS = el.dataset.t; render(); };
