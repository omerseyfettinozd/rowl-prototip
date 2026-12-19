/* Akış kipi: sahneler arası yollar; sürükle, kaydır, yakınlaştır, not ve grup çerçevesi. */
let _akisIcindeMi = false;
const _akisFitWs = new Set();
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

/* ---- B1: çoklu seçim, alt graf, pano, renk süzgeci ---- */
let _akisCoklu = new Set();
function akisCokluListesi() { return [..._akisCoklu].filter(id => S.scenes[id]); }
function akisCokluKaydet() { try { U.flowSel = akisCokluListesi(); } catch (e) { } }
function akisCokluCiz() {
  akisCokluKaydet();
  $$('.node[data-n]').forEach(el => el.classList.toggle('b1-coklu', _akisCoklu.has(el.dataset.n)));
  const s = $('#b1-sec-count'); if (s) s.textContent = _akisCoklu.size > 1 ? _akisCoklu.size + ' seçili' : '';
}
function akisCokluDegistir(id, ekle) {
  if (ekle) _akisCoklu.add(id); else _akisCoklu.delete(id);
  akisCokluCiz();
}
function akisSeciliIds(hepsiYedek = true) {
  const c = akisCokluListesi();
  if (c.length >= 2) return c;
  if (c.length === 1) return c;
  return hepsiYedek ? [U.scene] : [];
}
function akisOnemliIds() {
  const c = akisCokluListesi();
  if (c.length >= 2) return c;
  return visibleFlowIds();
}
function grupUyeleri(g) {
  if (!g) return [];
  if (Array.isArray(g.members) && g.members.length) return g.members.filter(id => S.scenes[id]);
  const merkezIcinde = Object.keys(S.scenes).filter(id => {
    const s = S.scenes[id]; const cx = (s.x || 0) + NODE_W / 2, cy = (s.y || 0) + 40;
    return cx >= g.x && cx <= g.x + g.w && cy >= g.y && cy <= g.y + g.h;
  });
  if (merkezIcinde.length) return merkezIcinde;
  /* yedek: çerçeve ile kesişenler (taşınmış/geri alınmış durumlarda üyelik kaybolmasın) */
  return Object.keys(S.scenes).filter(id => {
    const s = S.scenes[id];
    return (s.x || 0) < g.x + g.w && (s.x || 0) + NODE_W > g.x && (s.y || 0) < g.y + g.h && (s.y || 0) + nodeH(id) > g.y;
  });
}
function akisAltGrup() {
  if (!U.b1Alt) return null;
  const g = flowGroups().find(x => x.id === U.b1Alt);
  if (!g) { U.b1Alt = null; return null; }
  return g;
}
function visibleFlowIds() {
  const g = akisAltGrup();
  if (g) return grupUyeleri(g);
  const gizli = new Set();
  flowGroups().filter(x => x.collapsed).forEach(x => grupUyeleri(x).forEach(id => gizli.add(id)));
  return S.chapters.flatMap(c => c.scenes).filter(id => S.scenes[id] && !gizli.has(id));
}
function b1GrupAltGrafikMi(gid) { const g = akisAltGrup(); return !!(g && g.id === gid); }
let _akisPano = null;
try { _akisPano = JSON.parse(localStorage.getItem('rowl-b1-pano-v1') || 'null'); } catch (e) { _akisPano = null; }
function akisPanoSakla() { try { localStorage.setItem('rowl-b1-pano-v1', JSON.stringify(_akisPano)); } catch (e) { } }
function b1DerinKopya(sid) { const s = S.scenes[sid]; return s ? JSON.parse(JSON.stringify(s)) : null; }
function b1YeniSahneKopyasi(src, harita, dx, dy) {
  const id = nid('s'); harita[src.idSrc] = id;
  const copy = JSON.parse(JSON.stringify(src));
  delete copy._srcId; delete copy.idSrc;
  copy.title = src.title;
  copy.x = (src.x || 100) + dx; copy.y = (src.y || 100) + dy;
  copy.blocks = (copy.blocks || []).map(b => ({ ...b, id: nid('b') }));
  const bidHarita = {};
  (src.blocks || []).forEach((b, i) => { bidHarita[b.id] = copy.blocks[i].id; });
  harita._bloklar = harita._bloklar || {}; Object.assign(harita._bloklar, bidHarita);
  if (Array.isArray(copy.objs)) {
    const map = {};
    copy.objs.forEach(o => { map[o.id] = nid('o'); });
    copy.objs = copy.objs.map(o => ({ ...o, id: map[o.id], ...(o.parent && map[o.parent] ? { parent: map[o.parent] } : {}) }));
  }
  return [id, copy];
}
function b1HedefleriYenidenYaz(copy, src, harita) {
  (copy.blocks || []).forEach((b, i) => {
    const o = (src.blocks || [])[i]; if (!o) return;
    if (b.t === 'choice') (b.options || []).forEach((op, j) => { const to = o.options?.[j]?.to; if (to && harita[to]) op.to = harita[to]; });
    if (b.t === 'jump' && o.to && harita[o.to]) b.to = harita[o.to];
    if (b.t === 'cond') { if (o.to && harita[o.to]) b.to = harita[o.to]; if (o.elseTo && harita[o.elseTo]) b.elseTo = harita[o.elseTo]; }
  });
}
function b1SahneleriCogalt(liste, dx, dy, etiket) {
  const kaynaklar = (liste || []).filter(id => S.scenes[id]).map(id => ({ idSrc: id, ...b1DerinKopya(id) }));
  if (!kaynaklar.length) return 0;
  const harita = { _bloklar: {} };
  const hazir = kaynaklar.map(src => b1YeniSahneKopyasi(src, harita, dx, dy));
  hazir.forEach(([id, copy], idx) => b1HedefleriYenidenYaz(copy, kaynaklar[idx], harita));
  mut(etiket || 'Sahne çoğalt', () => {
    hazir.forEach(([id, copy], idx) => {
      S.scenes[id] = copy;
      const srcId = kaynaklar[idx].idSrc;
      const ch = S.chapters.find(c => c.scenes.includes(srcId)) || S.chapters[0] || (S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [] }], S.chapters[0]);
      ch.scenes.push(id);
    });
    const ilk = hazir[0][0];
    U.scene = ilk; U.sel = { k: 'scene', id: ilk };
    _akisCoklu = new Set(hazir.map(x => x[0]));
  });
  akisCokluCiz();
  return hazir.length;
}
function akisPanoKopyalaFn() {
  const ids = akisSeciliIds(false).length ? akisSeciliIds(false) : [U.scene].filter(id => S.scenes[id]);
  if (!ids.length) { toast('Kopyalanacak sahne seç'); return; }
  _akisPano = { ids, sahneler: ids.map(id => ({ ...b1DerinKopya(id), _srcId: id })), anchor: { x: S.scenes[ids[0]].x || 0, y: S.scenes[ids[0]].y || 0 }, adet: 0 };
  akisPanoSakla();
  toast(ids.length + ' sahne kopyalandı. Yapıştırmak için Ctrl+V ya da Yapıştır.');
}
function akisYapistirFn() {
  if (!_akisPano || !(_akisPano.sahneler || []).length) { toast('Önce sahne kopyala (Ctrl+C)'); return; }
  _akisPano.adet = (_akisPano.adet || 0) + 1;
  const n = _akisPano.adet;
  const harita = { _bloklar: {} };
  const kaynaklar = _akisPano.sahneler;
  const hazir = kaynaklar.map(src => { const k = { ...src, idSrc: src._srcId || src.title + '|' + (src.x || 0) + '|' + (src.y || 0) }; return b1YeniSahneKopyasi(k, harita, 40 * n, 40 * n); });
  hazir.forEach(([id, copy], idx) => b1HedefleriYenidenYaz(copy, kaynaklar[idx], harita));
  mut('Sahneyi yapıştır', () => {
    hazir.forEach(([id, copy], idx) => {
      S.scenes[id] = copy;
      const srcId = _akisPano.ids?.[idx];
      const ch = (srcId && S.chapters.find(c => c.scenes.includes(srcId))) || S.chapters[0];
      if (ch) ch.scenes.push(id);
    });
    U.scene = hazir[0][0]; U.sel = { k: 'scene', id: hazir[0][0] };
    _akisCoklu = new Set(hazir.map(x => x[0]));
  });
  akisCokluCiz();
  toast('Yapıştırıldı');
}
function akisCogaltFn() {
  const ids = akisSeciliIds(false).length ? akisSeciliIds(false) : [U.scene].filter(id => S.scenes[id]);
  if (!ids.length) return;
  const n = b1SahneleriCogalt(ids, 40, 40, 'Sahneyi çoğalt');
  if (n) toast(n + ' sahne çoğaltıldı');
}
function akisHizalaIsle(tur) {
  let ids = akisOnemliIds().filter(id => S.scenes[id]);
  if (ids.length < 2) { toast('Hizalamak için en az iki sahne seç ya da kutu çiz'); return; }
  const W = NODE_W;
  mut('Akışı hizala', () => {
    if (tur === 'sol') { const x = Math.min(...ids.map(i => S.scenes[i].x || 0)); ids.forEach(i => { S.scenes[i].x = x; }); }
    else if (tur === 'ust') { const y = Math.min(...ids.map(i => S.scenes[i].y || 0)); ids.forEach(i => { S.scenes[i].y = y; }); }
    else if (tur === 'yatay') {
      const sirali = [...ids].sort((a, b) => (S.scenes[a].x || 0) - (S.scenes[b].x || 0));
      const x0 = S.scenes[sirali[0]].x || 0, x1 = S.scenes[sirali[sirali.length - 1]].x || 0;
      const adim = sirali.length > 1 ? Math.max(W + 30, (x1 - x0) / (sirali.length - 1)) : 0;
      sirali.forEach((id, i) => { S.scenes[id].x = Math.round((x0 + i * adim) / 10) * 10; });
    } else if (tur === 'dikey') {
      const sirali = [...ids].sort((a, b) => (S.scenes[a].y || 0) - (S.scenes[b].y || 0));
      const y0 = S.scenes[sirali[0]].y || 0, y1 = S.scenes[sirali[sirali.length - 1]].y || 0;
      const adim = sirali.length > 1 ? Math.max(180, (y1 - y0) / (sirali.length - 1)) : 0;
      sirali.forEach((id, i) => { S.scenes[id].y = Math.round((y0 + i * adim) / 10) * 10; });
    }
  });
}
/* Yeni kayıp: bağlantı değişince ulaşılamaz kalan sahneleri toast ile bildir */
function akisKayipUyari(oncekiReach) {
  try {
    const simdi = reach();
    const kayip = [...oncekiReach].filter(id => S.scenes[id] && !simdi.has(id));
    if (!kayip.length) return false;
    const ad = kayip.slice(0, 2).map(id => '"' + (S.scenes[id].title || id) + '"').join(', ') + (kayip.length > 2 ? ' ve ' + (kayip.length - 2) + ' sahne daha' : '');
    toast(ad + ' artık ulaşılamıyor. Ctrl+Z ile geri alabilirsin.', () => A.undo());
    return true;
  } catch (e) { return false; }
}
function baglaKablo(from, i, to) {
  const sc = S.scenes[from]; if (!sc || !S.scenes[to] || from === to) return;
  const once = reach();
  mut('Kablo bağla', () => {
    const ch = (sc.blocks || []).find(b => b.t === 'choice');
    if (i >= 0 && ch && ch.options && ch.options[i]) { ch.options[i].to = to; }
    else {
      let jp = (sc.blocks || []).find(b => b.t === 'jump');
      if (!jp) { jp = { id: nid('b'), t: 'jump', to: null }; sc.blocks.push(jp); }
      jp.to = to;
    }
  });
  if (!akisKayipUyari(once)) toast('Bağlandı: ' + (sc.title || '') + ' → ' + (S.scenes[to].title || ''));
}
function kabloKaldir(from, i) {
  const sc = S.scenes[from]; if (!sc) return;
  const once = reach();
  const ch = (sc.blocks || []).find(b => b.t === 'choice');
  const jp = (sc.blocks || []).find(b => b.t === 'jump');
  const op = i >= 0 && ch && ch.options ? ch.options[i] : null;
  if (!(op && op.to) && !(i < 0 && jp && jp.to)) return;
  U.akisKablo = '';
  mut('Bağlantıyı kaldır', () => { if (op) op.to = null; else jp.to = null; });
  if (!akisKayipUyari(once)) toast(i >= 0 ? 'Bağlantı kaldırıldı; seçenek duruyor, hedefi boş.' : 'Bağlantı kaldırıldı.', () => A.undo());
}
function kabloSec(key) { U.akisKablo = key || ''; const w = $('#wires'); if (w) w.innerHTML = wiresSvg(); }
function kabloMenusu(from, i, pos) {
  const sc = S.scenes[from]; if (!sc) return;
  const ch = (sc.blocks || []).find(b => b.t === 'choice');
  const jp = (sc.blocks || []).find(b => b.t === 'jump');
  const to = i >= 0 ? ch?.options?.[i]?.to : jp?.to;
  kabloSec(from + '|' + i);
  menu(null, [
    { head: (sc.title || '') + ' → ' + (S.scenes[to]?.title || '') },
    { label: 'Bağlantıyı kaldır', icon: 'trash', danger: true, k: 'Delete', run: () => kabloKaldir(from, i) },
  ], pos);
}
/* Yeni sahne için boş yer: verilen noktadan başlayıp üst üste binmeyen ilk hücreyi bul */
function akisBosYer(wx, wy, haric) {
  const yuk = NODE_TH + 74 + 30, kutular = Object.keys(S.scenes).filter(id => id !== haric).map(id => { const q = S.scenes[id]; return [q.x || 0, q.y || 0, (q.x || 0) + NODE_W, (q.y || 0) + nodeH(id)]; });
  const bos = (x, y) => !kutular.some(k => x < k[2] + 24 && x + NODE_W > k[0] - 24 && y < k[3] + 24 && y + yuk > k[1] - 24);
  for (let r = 0; r < 40; r++) for (let c = 0; c < 8; c++) {
    const x = wx + c * (NODE_W + 40), y = wy + r * (yuk + 50);
    if (bos(x, y)) return [Math.round(x / 10) * 10, Math.round(y / 10) * 10];
  }
  return [wx, wy];
}
/* Yeni sahne görünür alanda değilse tuvali ona kaydır */
function akisGorunumeGetir(id) {
  const cv = $('#cv'), q = S.scenes[id]; if (!cv || !q) return;
  const r = cv.getBoundingClientRect(); if (!r.width) return;
  const x0 = q.x * U.zoom + U.pan.x, y0 = q.y * U.zoom + U.pan.y, x1 = x0 + NODE_W * U.zoom, y1 = y0 + nodeH(id) * U.zoom;
  if (x0 >= 8 && y0 >= 8 && x1 <= r.width - 8 && y1 <= r.height - 8) return;
  U.pan.x = r.width / 2 - (q.x + NODE_W / 2) * U.zoom; U.pan.y = r.height / 2 - (q.y + nodeH(id) / 2) * U.zoom; applyView();
}
function fitToIds(ids, ekstra = []) {
  const cv = $('#cv'); if (!cv) return;
  const liste = (ids || []).filter(id => S.scenes[id]);
  if (!liste.length && !ekstra.length) return;
  const r = cv.getBoundingClientRect(); const pay = 20;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  liste.forEach(id => { const s = S.scenes[id]; x0 = Math.min(x0, s.x || 0); y0 = Math.min(y0, s.y || 0); x1 = Math.max(x1, (s.x || 0) + NODE_W); y1 = Math.max(y1, (s.y || 0) + nodeH(id)); });
  ekstra.forEach(g => { x0 = Math.min(x0, g.x); y0 = Math.min(y0, g.y); x1 = Math.max(x1, g.x + g.w); y1 = Math.max(y1, g.y + g.h); });
  y0 -= 30; /* "Başlangıç" etiketi düğümün üstüne taşar */
  const w = x1 - x0, h = y1 - y0; if (!(w > 0) || !(h > 0)) return;
  const z = Math.max(.12, Math.min(1.2, Math.min(Math.max(1, r.width - pay * 2) / w, Math.max(1, r.height - pay * 2) / h)));
  U.zoom = z; U.pan.x = (r.width - w * z) / 2 - x0 * z; U.pan.y = (r.height - h * z) / 2 - y0 * z; applyView();
}
function renkFiltreSinif(tag) {
  const f = U.b1Renk || '';
  if (!f) return '';
  return (tag || '') === f ? '' : ' b1-dim';
}
function subnodeHtml(g) {
  const uyeler = grupUyeleri(g);
  return `<div class="node b1-subnode" data-gr="${g.id}" data-tur="altgraf-dugum" style="left:${g.x}px;top:${g.y}px"><div class="b1-sub-ic">${ic('layout', 18, 'var(--acc)')}</div><div class="b1-sub-tx"><b>${esc(g.title || 'Grup')}</b><span class="cap">${uyeler.length} sahne · Alt graf</span></div><button class="b sec b1-sub-btn" data-a="akisAltGrafGir" data-gr="${g.id}">İçine gir</button></div>`;
}
function minimapBounds() {
  const ids = Object.keys(S.scenes);
  if (!ids.length) return { x0: 0, y0: 0, x1: 1000, y1: 700 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  ids.forEach(id => { const s = S.scenes[id]; x0 = Math.min(x0, s.x || 0); y0 = Math.min(y0, s.y || 0); x1 = Math.max(x1, (s.x || 0) + NODE_W); y1 = Math.max(y1, (s.y || 0) + nodeH(id)); });
  flowGroups().forEach(g => { x0 = Math.min(x0, g.x); y0 = Math.min(y0, g.y); x1 = Math.max(x1, g.x + g.w); y1 = Math.max(y1, g.y + g.h); });
  const pad = 120;
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}
function minimapHtml() {
  const b = minimapBounds();
  const r = reach();
  const rects = Object.keys(S.scenes).map(id => {
    const s = S.scenes[id]; const on = id === U.scene;
    const fill = s.tag || (on ? 'var(--acc)' : 'var(--t3)');
    return `<rect x="${s.x || 0}" y="${s.y || 0}" width="${NODE_W}" height="${nodeH(id)}" rx="18" fill="${esc(fill)}" fill-opacity="${r.has(id) ? .55 : .25}" stroke="${on ? 'var(--acc)' : 'none'}" stroke-width="5"/>`;
  }).join('');
  const grp = flowGroups().map(g => `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="24" fill="none" stroke="var(--t4)" stroke-width="3" stroke-dasharray="10 8"/>`).join('');
  const gizli = U.b1MiniGizli ? ' b1-mm-gizli' : '';
  return `<button class="ib b1-mm-btn${U.b1MiniGizli ? '' : ' on'}" data-a="akisMiniToggle" aria-label="${U.b1MiniGizli ? 'Mini haritayı göster' : 'Mini haritayı gizle'}" data-tip="${U.b1MiniGizli ? 'Mini haritayı göster' : 'Mini haritayı gizle'}">${ic('grid', 13)}</button><div class="b1-minimap${gizli}" data-tur="mini-harita" data-bounds="${b.x0},${b.y0},${b.x1},${b.y1}" title="Mini harita: tıklayıp sürükle, görünüm taşınır"><svg id="b1-mm-svg" viewBox="${b.x0} ${b.y0} ${b.x1 - b.x0} ${b.y1 - b.y0}" preserveAspectRatio="none" aria-hidden="true">${grp}${rects}<rect id="b1-mm-vp" fill="none" stroke="var(--acc)" stroke-width="5"/></svg></div>`;
}
function minimapVpGuncelle() {
  const vp = $('#b1-mm-vp'); const cv = $('#cv'); if (!vp || !cv) return;
  const r = cv.getBoundingClientRect();
  vp.setAttribute('x', -U.pan.x / U.zoom); vp.setAttribute('y', -U.pan.y / U.zoom);
  vp.setAttribute('width', Math.max(1, r.width / U.zoom)); vp.setAttribute('height', Math.max(1, r.height / U.zoom));
}
function minimapMerkezle(e, el) {
  const cv = $('#cv'); if (!cv || !el) return;
  const b = (el.dataset.bounds || '0,0,1000,700').split(',').map(Number);
  const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
  const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
  const wx = b[0] + fx * (b[2] - b[0]), wy = b[1] + fy * (b[3] - b[1]);
  const cr = cv.getBoundingClientRect();
  U.pan.x = cr.width / 2 - wx * U.zoom; U.pan.y = cr.height / 2 - wy * U.zoom;
  applyView();
}
window.B1RenkSec = v => { U.b1Renk = v || ''; render(); };
function noteHtml(n) {
  return `<div class="anote" data-nt="${n.id}" style="left:${n.x}px;top:${n.y}px;--ntag:${esc(n.tag || '#E2BC78')}">
    <div class="anote-hd">${ic('edit', 12, 'var(--t3)')}<span>Not</span><button class="ib anote-more" data-a="akisNoteMenu" data-nt="${n.id}" aria-label="Not seçenekleri">${ic('more', 12)}</button></div>
    <div class="anote-tx" contenteditable="true" spellcheck="false" data-ph="Not yaz…" oninput="editFlowNote('${n.id}',this)">${esc(n.text || '')}</div>
  </div>`;
}
function groupHtml(g) {
  return `<div class="agroup${renkFiltreSinif(g.tag)}" data-gr="${g.id}" style="left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px;--gtag:${esc(g.tag || '#7AA7F7')}">
    <div class="agroup-hd" data-tur="grup-baslik"><span class="tag-dot" style="background:${esc(g.tag || '#7AA7F7')}"></span><span class="agroup-t" data-gr="${g.id}">${esc(g.title || 'Grup çerçevesi')}</span><button class="ib b1-grp-daralt" data-a="akisGrupDaralt" data-gr="${g.id}" data-tip="Daralt / alt graf yap" aria-label="Grubu daralt">${ic('down', 12)}</button><button class="ib agroup-more" data-a="akisGroupMenu" data-gr="${g.id}" aria-label="Grup seçenekleri">${ic('more', 12)}</button></div>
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
  [wx, wy] = akisBosYer(wx, wy);
  const id = nid('s');
  const ad = typeof yeniSahneAdi === 'function' ? yeniSahneAdi() : 'Yeni sahne';
  const alt = akisAltGrup();
  mut('Yeni sahne', () => {
    S.scenes[id] = { title: ad, bg: null, x: wx, y: wy, blocks: [] };
    const bol = (typeof bolumDe === 'function' ? bolumDe(U.scene) : null) || S.chapters[0];
    bol.scenes.push(id);
    if (alt) { if (!Array.isArray(alt.members)) alt.members = []; if (!alt.members.includes(id)) alt.members.push(id); }
    U.scene = id;
    U.sel = { k: 'scene', id };
  });
  toast('Yeni sahne eklendi. Çıkış noktasını sürükleyerek başka sahneye bağla.');
  return id;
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
    { label: _akisCoklu.has(sid) ? 'Çoklu seçimden çıkar' : 'Çoklu seçime ekle', icon: 'layers', run: () => { U.scene = sid; akisCokluDegistir(sid, !_akisCoklu.has(sid)); } },
    { label: 'Yeniden adlandır', icon: 'edit', k: 'F2', run: () => sahneAdiDegistir(sid) },
    { label: 'Başlangıç sahnesi yap', icon: 'flag', disabled: sid === S.start, run: () => mut('Başlangıç', () => { S.start = sid; }) },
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
    { label: g.collapsed ? 'Genişlet (alt graf düğümünü aç)' : 'Daralt (alt graf yap)', icon: 'layout', run: () => A.akisGrupDaralt({ dataset: { gr: id } }) },
    { label: 'İçine gir', icon: 'chev', run: () => A.akisAltGrafGir({ dataset: { gr: id } }) },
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
/* C-22: bölüm sırasına göre sabit küçük renk paleti */
const BOLUM_RENKLERI = ['#7AA7F7', '#6FBF8E', '#E2BC78', '#E5736A', '#B39DDB', '#5CC8C8', '#E58FB5', '#A3B86C'];
function bolumRengi(sid) {
  const i = (S.chapters || []).findIndex(c => (c.scenes || []).includes(sid));
  return i < 0 ? '' : BOLUM_RENKLERI[i % BOLUM_RENKLERI.length];
}
function nodeHtml(sid) {
  const s = S.scenes[sid]; const r = reach(); const bcol = bolumRengi(sid); const lost = !r.has(sid); const on = U.scene === sid;
  const ch = s.blocks.find(b => b.t === 'choice'); const jp = s.blocks.find(b => b.t === 'jump');
  const first = s.blocks.find(b => b.t === 'line' || b.t === 'narr');
  const lines = s.blocks.filter(b => b.t === 'line' || b.t === 'narr').length;
  return `<div class="node ${on ? 'on' : ''} ${lost ? 'lost' : ''} ${s.tag ? 'has-tag' : ''} ${_akisCoklu.has(sid) ? 'b1-coklu ' : ''}${renkFiltreSinif(s.tag)}" data-n="${sid}" style="left:${s.x}px;top:${s.y}px${bcol ? `;--chc:${bcol}` : ''}${s.tag ? `;--ntag:${esc(s.tag)}` : ''}">
    ${sid === S.start ? `<div class="start">${ic('flag', 11)}Başlangıç</div>` : ''}
    <div class="in" data-tur="akis-giris"></div>
    ${bcol ? `<div class="ch-strip" data-tur="akis-bolum-seridi" aria-hidden="true"></div>` : ''}
    ${nodeThumb(sid)}
    <div class="hd"><div class="nk">${s.tag ? `<span class="tag-dot" style="background:${esc(s.tag)}"></span>` : ''}${lost ? `<span style="color:var(--warn);display:inline-flex;align-items:center;gap:5px">${ic('warn', 12)}Hiçbir yol gelmiyor</span>` : `<span class="ch-dot" aria-hidden="true"></span>${esc(S.chapters.find(c => c.scenes.includes(sid))?.name || '')}`}</div><div class="tt">${esc(s.title)}</div><div class="bd">${esc(String(first?.text || '').replace(/<[^>]*>/g, '') || 'Boş sahne')}</div></div>
    ${ch ? ch.options.map((o, i) => `<div class="opt">${ic('choice', 12, 'var(--t3)')}<span style="margin-left:7px;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${!o.to ? `<span class="b1-dot" data-tur="denetci-rozet" title="Hedef sahne seçilmedi"></span>` : ''}${esc(o.text || 'Seçenek')}</span><span class="port b1-port ${o.to ? 'on' : ''}" data-tur="akis-port" ${o.to ? '' : 'data-tip="Bağlanmadı: noktayı sürükle"'}></span></div>`).join('') : ''}
    <div class="ft"><span class="num">${lines} satır</span>${jp ? `<span style="display:inline-flex;align-items:center;gap:5px">${ic('jump', 12)}${esc(S.scenes[jp.to]?.title || 'Seçilmedi')}</span>` : ch ? `<span>${ch.options.length} seçenek</span>` : `<span title="Bu sahneden çıkış yok. Sağdaki noktayı sürükleyip başka sahneye bırakırsan yol oluşur.">Son · çıkışı sürükle</span>`}</div>
    ${jp ? `<span class="port b1-port ${jp.to ? 'on' : ''}" data-tur="akis-port" style="top:auto;bottom:10px" ${jp.to ? '' : 'data-tip="Noktayı sürükleyerek bağla"'}></span>` : !ch ? `<span class="port b1-port b1-port-bos" data-tur="akis-port" style="top:auto;bottom:10px" data-tip="Çıkış: sürükleyip başka sahneye bırak. Yeni bir 'Sahneye git' yolu oluşur."></span>` : ''}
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
  const gorunur = new Set(visibleFlowIds());
  const sel = U.akisKablo || '';
  const defs = ['acc', 't4'].map(k => `<marker id="wire-arr-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--${k})"/></marker>`).join('');
  const govde = edges().filter(e => S.scenes[e.from] && S.scenes[e.to] && gorunur.has(e.from) && gorunur.has(e.to)).map(e => {
    const [x1, y1] = portXY(e.from, e.i), [x2, y2] = inXY(e.to);
    const dx = Math.max(60, Math.abs(x2 - x1) * 0.5), back = x2 < x1 + 20;
    const d = back ? `M${x1} ${y1}C${x1 + 80} ${y1} ${x2 - 80} ${y2} ${x2 - 6} ${y2}` : `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2 - 6} ${y2}`;
    const key = e.from + '|' + e.i;
    const secili = key === sel;
    const hot = secili || e.from === U.scene || e.to === U.scene;
    const renk = hot ? 'acc' : 't4';
    const metin = e.i >= 0 ? (e.label || 'Seçenek') : 'Sahneye git';
    const kisa = metin.length > 28 ? metin.slice(0, 27) + '…' : metin;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, lw = Math.max(40, kisa.length * 6.6 + 14);
    return `<g class="wire${secili ? ' sel' : ''}${hot ? ' hot' : ''}" data-from="${e.from}" data-i="${e.i}" data-tur="akis-kablo">
      <path class="wire-vis" d="${d}" stroke="var(--${renk})" stroke-width="${secili ? 2.6 : hot ? 1.8 : 1.4}" fill="none" marker-end="url(#wire-arr-${renk})" ${e.i < 0 ? 'stroke-dasharray="5 4"' : ''}/>
      <path class="wire-hit" d="${d}" fill="none" stroke="transparent" stroke-width="16"><title>${esc(metin)}: seç ya da sağ tıkla</title></path>
      <g class="wire-lbl" transform="translate(${mx} ${my})"><rect x="${-lw / 2}" y="-10" width="${lw}" height="20" rx="6"/><text text-anchor="middle" y="4">${esc(kisa)}</text></g>
    </g>`;
  }).join('');
  return `<defs>${defs}</defs>${govde}`;
}
function akisInsp() {
  const s = scene(); const inc = edges().filter(e => e.to === U.scene), out = edges().filter(e => e.from === U.scene);
  const lost = !reach().has(U.scene);
  const li = (e, dir) => { const id = dir ? e.to : e.from; return `<button class="row" style="padding-left:8px" data-a="pickNode" data-s="${id}">${ic(dir ? 'jump' : 'back', 13, 'var(--t3)')}<span style="flex:1">${esc(S.scenes[id]?.title)}</span>${e.label ? `<span class="cap" style="max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.label)}</span>` : ''}</button>`; };
  const hedefsiz = (s.blocks || []).some(b => b.t === 'choice' && (b.options || []).some(o => !o.to || !S.scenes[o.to]));
  return `<div class="insp" data-tur="denetci"><div><h3>${esc(s.title)}</h3><div class="cap" style="margin-top:2px">${s.blocks.length} blok</div></div>
    ${hedefsiz ? `<div class="b1-rozet" data-tur="denetci-rozet"><span class="b1-dot b1-dot-lg"></span><span>Hedefsiz seçenek var. Akışta portu sürükleyerek bağla ya da Yazda hedef seç.</span></div>` : ''}
    ${lost && U.scene !== S.start ? `<div class="b1-rozet" data-tur="denetci-rozet"><span class="b1-dot b1-dot-lg"></span><span>Oyuncu bu sahneye hiç gelmez. Bir seçimin hedefini buraya bağla ya da sil.</span></div>` : ''}
    <div><span class="lab">Buraya gelen yollar</span>${inc.length ? inc.map(e => li(e, 0)).join('') : `<div class="cap">${U.scene === S.start ? 'Oyun bu sahneyle başlar.' : 'Yok'}</div>`}</div>
    <div><span class="lab">Buradan giden yollar</span>${out.length ? out.map(e => li(e, 1)).join('') : '<div class="cap">Yok. Hikâye burada biter.</div>'}</div>
    <div style="margin-top:auto;display:flex;gap:8px;flex-wrap:wrap"><button class="b sec" data-a="openYaz">${ic('edit', 13)}Yaz kipinde aç</button><button class="b sec" data-a="delScene" style="color:var(--err)">Sil</button></div></div>`;
}
SAYFA.akis = {
  ad: 'Akış',
  ikon: 'branch',
  ciz() {
    const alt = akisAltGrup();
    const ids = visibleFlowIds();
    const gruplar = alt ? [] : flowGroups().filter(g => !g.collapsed);
    const daraltilmis = alt ? [] : flowGroups().filter(g => g.collapsed);
    const renkSec = `<select class="field b1-renk-select" data-tur="renk-suzgeci" aria-label="Renk etiketi süzgeci" onchange="window.B1RenkSec&&B1RenkSec(this.value)"><option value="">Tüm renkler</option>${TAG_COLORS.filter(([, h]) => h).map(([lab, hex]) => `<option value="${hex}" ${(U.b1Renk || '') === hex ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select>`;
    const crumbHtml = alt
      ? `<div class="crumb b1-crumb" data-tur="altgraf-ana-yol"><button class="b ghost b1-crumb-btn" data-a="akisAltGrafDon">${ic('back', 13)}Proje</button><span aria-hidden="true">/</span><b>${esc(alt.title || 'Grup')}</b><span class="cap">alt graf</span></div>`
      : `<div class="crumb">${ic('branch', 14)}<b>${esc(S.project.name)}</b><span class="cap akis-sayi">${ids.length} sahne, ${edges().length} yol</span></div>`;
    return `<div class="akis-icerik"><div class="canvtop b1-canvtop">${crumbHtml}<span class="cap hide-sm akis-ipucu" style="margin-left:auto;margin-right:8px">Sürükle: kaydır. Shift+sürükle: kutu seç. Portu sürükle: bağla.</span><span id="b1-sec-count" class="cap num" aria-live="polite"></span><div class="b1-canv-actions"><button class="b ${U.b1SecKipi ? 'pri' : 'sec'} show-sm" data-a="akisSecKipi" data-tur="akis-sec-kipi" data-tip="Seç kipi: dokunarak çoklu seçim" aria-pressed="${!!U.b1SecKipi}">${ic('check', 13)}<span>Seç</span></button><button class="b sec" data-a="akisHizalaMenu" data-tur="akis-hizala" data-tip="Hizala / dağıt">${ic('move', 13)}<span class="hide-sm">Hizala</span></button><button class="ib" data-a="akisPanoKopyala" data-tur="akis-kopyala" data-tip="Kopyala|Ctrl C" aria-label="Kopyala">${ic('layers', 14)}</button><button class="ib" data-a="akisYapistir" data-tur="akis-yapistir" data-tip="Yapıştır|Ctrl V" aria-label="Yapıştır">${ic('plus', 14)}</button><button class="ib" data-a="akisCogalt" data-tur="akis-cogalt" data-tip="Çoğalt|Ctrl D" aria-label="Çoğalt">${ic('grid', 14)}</button>${renkSec}<button class="b sec" data-a="akisGrupEkle" data-tur="akis-grup-ekle" data-tip="Grup ekle" aria-label="Grup ekle">${ic('layout', 13)}<span class="hide-sm">Grup ekle</span></button><button class="b sec" data-a="newScene">${ic('plus', 13)}<span class="hide-sm">Sahne</span></button><button class="ib" data-a="fitView" data-tip="Hepsini sığdır">${ic('fit', 15)}</button></div></div>
    <div class="canvas" id="cv" data-tur="akis-tuval"><div class="world" id="world" style="transform:translate(${U.pan.x}px,${U.pan.y}px) scale(${U.zoom})">${gruplar.map(groupHtml).join('')}<svg class="wires" id="wires" width="1" height="1">${wiresSvg()}</svg>${daraltilmis.map(subnodeHtml).join('')}${ids.map(nodeHtml).join('')}${alt ? '' : flowNotes().map(noteHtml).join('')}</div>${ids.length <= 1 && !edges().length && !daraltilmis.length ? '<div class="canvas-hint">Sahneleri buradan bağlarsın</div>' : ''}
    ${minimapHtml()}
    <div class="zoom"><button class="ib" data-a="zoomBy" data-d="-1" aria-label="Uzaklaş">−</button><span class="num" style="width:44px;text-align:center;font-size:12px;color:var(--t2)">${Math.round(U.zoom * 100)}%</span><button class="ib" data-a="zoomBy" data-d="1" aria-label="Yakınlaş">${ic('plus', 13)}</button></div></div></div>`;
  },
  sonra(kok) {
    const root = kok && kok.querySelector ? kok : document;
    const wires = root.querySelector('#wires') || $('#wires');
    if (wires) wires.innerHTML = wiresSvg();
    document.fonts?.ready.then(() => { const w = root.querySelector('#wires'); if (w && w.isConnected && panelGorunur('akis')) w.innerHTML = wiresSvg(); });
    bindCanvas(kok);
    akisCokluCiz(); minimapVpGuncelle();
    if (U.b1FitAlt) { U.b1FitAlt = false; const _alt = akisAltGrup(); if (_alt) { fitToIds(grupUyeleri(_alt)); } }
    const akisGirisi = !_akisIcindeMi; _akisIcindeMi = true;
    const wsSimdi = (typeof U !== 'undefined' && U.view) || '';
    const ilkAlan = !!wsSimdi && !_akisFitWs.has(wsSimdi);
    if ((akisGirisi || ilkAlan) && (root.querySelector('#cv') || $('#cv'))) {
      if (wsSimdi) _akisFitWs.add(wsSimdi);
      U.fitted = true;
      A.fitView();
    }
  },
  denetci() { return akisInsp(); },
};
V.akis = app => { app.innerHTML = shell('akis'); SAYFA.akis.sonra(app); };
function applyView() { const w = $('#world'); if (w) w.style.transform = `translate(${U.pan.x}px,${U.pan.y}px) scale(${U.zoom})`; if (w) w.style.setProperty('--akz', String(U.zoom)); const z = $('.zoom .num'); if (z) z.textContent = Math.round(U.zoom * 100) + '%'; minimapVpGuncelle(); }
function bindCanvas(kok) {
  const cv = (kok && kok.querySelector ? kok.querySelector('#cv') : null) || $('#cv'); if (!cv || cv._bagli) return; cv._bagli = true;
  if (kok) kok._bagli = true;
  let drag = null;
  const akisBaglamMenusu = (cx, cy, tgt) => {
    const pos = { x: cx, y: cy };
    const wr = tgt && tgt.closest ? tgt.closest('.wire') : null;
    if (wr) { kabloMenusu(wr.dataset.from, +wr.dataset.i, pos); return; }
    const sn = tgt && tgt.closest ? tgt.closest('.b1-subnode') : null;
    if (sn) { openGroupCtxMenu(sn.dataset.gr, null, pos); return; }
    const n = tgt && tgt.closest ? tgt.closest('.node') : null;
    if (n) { openNodeCtxMenu(n.dataset.n, pos); return; }
    const nt = tgt && tgt.closest ? tgt.closest('.anote') : null;
    if (nt) { openNoteCtxMenu(nt.dataset.nt, null, pos); return; }
    const gr = tgt && tgt.closest ? tgt.closest('.agroup') : null;
    if (gr) { openGroupCtxMenu(gr.dataset.gr, null, pos); return; }
    const r = cv.getBoundingClientRect();
    const wx = Math.round(((cx - r.left - U.pan.x) / U.zoom) / 10) * 10;
    const wy = Math.round(((cy - r.top - U.pan.y) / U.zoom) / 10) * 10;
    menu(null, [
      { head: 'Buraya ekle' },
      { label: 'Sahne ekle', icon: 'image', run: () => addSceneAt(wx, wy) },
      { label: 'Not ekle', icon: 'edit', run: () => addFlowNoteAt(wx, wy) },
      { label: 'Grup çerçevesi', icon: 'layout', run: () => addFlowGroupAt(wx, wy) },
    ], pos);
  };
  let lpTimer = null, lpX = 0, lpY = 0, lpAt = 0;
  const lpIptal = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };
  cv.addEventListener('contextmenu', e => {
    if (e.target.closest('.zoom,.b1-minimap,select')) return;
    e.preventDefault();
    if (lpAt && Date.now() - lpAt < 900) return;
    akisBaglamMenusu(e.clientX, e.clientY, e.target);
  });
  /* Telefonda uzun basınca aynı bağlam menüsünü aç */
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
    if (e.target.closest && e.target.closest('.zoom,.b1-minimap,select,button,input,textarea')) return;
    lpIptal(); lpX = e.clientX; lpY = e.clientY;
    lpTimer = setTimeout(() => {
      lpTimer = null; lpAt = Date.now();
      drag = null; cv.classList.remove('drag');
      const alt = document.elementFromPoint(lpX, lpY);
      if (alt && cv.contains(alt)) akisBaglamMenusu(lpX, lpY, alt);
    }, 550);
  }, { passive: true });
  cv.addEventListener('pointermove', e => { if (lpTimer && Math.hypot(e.clientX - lpX, e.clientY - lpY) > 12) lpIptal(); }, { passive: true });
  cv.addEventListener('pointerup', lpIptal, { passive: true });
  cv.addEventListener('pointercancel', lpIptal, { passive: true });
  cv.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.zoom,.b1-minimap,button,input,select')) return;
    if (e.target.closest('.anote-tx')) return;
    const kabloEl = e.target.closest('.wire-hit');
    if (kabloEl) {
      const g = kabloEl.closest('.wire'); _akisCoklu.clear(); akisCokluCiz();
      kabloSec(g.dataset.from + '|' + g.dataset.i); e.preventDefault(); return;
    }
    if (U.akisKablo) kabloSec('');
    const portEl = e.target.closest('.b1-port');
    if (portEl) {
      const nel = portEl.closest('.node'); const sid = nel?.dataset.n;
      if (sid) {
        const optEl = portEl.closest('.opt');
        const idx = optEl ? [...nel.querySelectorAll('.opt')].indexOf(optEl) : -1;
        const wires1 = $('#wires');
        const tp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        tp.setAttribute('class', 'b1-wire-temp'); tp.setAttribute('fill', 'none');
        if (wires1) wires1.appendChild(tp);
        drag = { kind: 'wire', from: sid, i: idx, sx: e.clientX, sy: e.clientY, moved: false, before: snap(), temp: tp };
        try { cv.setPointerCapture(e.pointerId); } catch (err) { } cv.classList.add('drag'); return;
      }
    }
    if (e.target.closest('.b1-subnode')) return;
    const gres = e.target.closest('.agroup-res');
    if (gres) {
      const id = gres.dataset.gr; const g = flowGroups().find(x => x.id === id); const el = gres.closest('.agroup');
      if (!g || !el) return;
      drag = { kind: 'group-res', g, el, sx: e.clientX, sy: e.clientY, ow: g.w, oh: g.h, moved: false, before: snap() };
      try { cv.setPointerCapture(e.pointerId); } catch (err) { } return;
    }
    const n = e.target.closest('.node');
    if (n) {
      const sid = n.dataset.n; const s = S.scenes[sid];
      if (!s) return;
      const optEl = e.target.closest('.opt');
      if (optEl) U.b1SecOpt = [...n.querySelectorAll('.opt')].indexOf(optEl);
      if (e.shiftKey || U.b1SecKipi) {
        if (U.scene !== sid) { U.scene = sid; U.sel = { k: 'scene', id: sid }; $$('.node.on').forEach(x => x.classList.remove('on')); n.classList.add('on'); }
        akisCokluDegistir(sid, !_akisCoklu.has(sid));
        if ($('#wires')) $('#wires').innerHTML = wiresSvg();
        refreshAkisRight();
        return;
      }
      if (!_akisCoklu.has(sid)) { _akisCoklu.clear(); }
      const uyeler = _akisCoklu.has(sid) && _akisCoklu.size > 1 ? [..._akisCoklu].filter(id => S.scenes[id]) : [sid];
      const members = uyeler.map(id => { const el = document.querySelector(`.node[data-n="${id}"]`); return { sid: id, el, ox: S.scenes[id].x || 0, oy: S.scenes[id].y || 0 }; }).filter(m => m.el);
      if (U.scene !== sid) { U.scene = sid; U.sel = { k: 'scene', id: sid }; $$('.node.on').forEach(x => x.classList.remove('on')); n.classList.add('on'); if ($('#wires')) $('#wires').innerHTML = wiresSvg(); log('Sahne seçildi: ' + (s?.title || sid), 'info'); refreshAkisRight(); }
      akisCokluCiz();
      drag = { kind: 'node', sid, n, members, sx: e.clientX, sy: e.clientY, ox: s.x, oy: s.y, moved: false, before: snap() };
    } else if (e.target.closest('.anote')) {
      const el = e.target.closest('.anote'); const nt = flowNotes().find(x => x.id === el.dataset.nt);
      if (!nt) return;
      drag = { kind: 'note', nt, el, sx: e.clientX, sy: e.clientY, ox: nt.x, oy: nt.y, moved: false, before: snap() };
    } else if (e.target.closest('.agroup-hd')) {
      const el = e.target.closest('.agroup'); const g = flowGroups().find(x => x.id === el.dataset.gr);
      if (!g) return;
      const uyeler0 = grupUyeleri(g);
      if (uyeler0.length && !(Array.isArray(g.members) && g.members.length)) { g.members = uyeler0; savedSoon(); }
      const members = uyeler0.map(sid => { const mel = document.querySelector(`.node[data-n="${sid}"]`); return mel ? { sid, el: mel, ox: S.scenes[sid].x || 0, oy: S.scenes[sid].y || 0 } : null; }).filter(Boolean);
      drag = { kind: 'group', g, el, members, sx: e.clientX, sy: e.clientY, ox: g.x, oy: g.y, moved: false, before: snap(), tapAdi: e.pointerType === 'touch' && !!(e.target.closest && e.target.closest('.agroup-t')) };
    } else if (e.shiftKey || U.b1SecKipi) {
      const rect = document.createElement('div'); rect.className = 'b1-box'; cv.appendChild(rect);
      drag = { kind: 'box', sx: e.clientX, sy: e.clientY, rectEl: rect, moved: false };
    } else drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, ox: U.pan.x, oy: U.pan.y, moved: false };
    try { cv.setPointerCapture(e.pointerId); } catch (err) { } cv.classList.add('drag');
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (drag.kind === 'pan') { if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; U.pan.x = drag.ox + dx; U.pan.y = drag.oy + dy; applyView(); }
    else if (drag.kind === 'wire') {
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      const r = cv.getBoundingClientRect();
      const wx = (e.clientX - r.left - U.pan.x) / U.zoom, wy = (e.clientY - r.top - U.pan.y) / U.zoom;
      const [x1, y1] = portXY(drag.from, drag.i);
      const ddx = Math.max(60, Math.abs(wx - x1) * .5);
      if (drag.temp && drag.temp.isConnected) drag.temp.setAttribute('d', `M${x1} ${y1}C${x1 + ddx} ${y1} ${wx - ddx} ${wy} ${wx} ${wy}`);
      const alt = document.elementFromPoint(e.clientX, e.clientY)?.closest('.node');
      $$('.node.b1-wire-hedef').forEach(x => x.classList.remove('b1-wire-hedef'));
      if (alt && alt.dataset.n && alt.dataset.n !== drag.from) alt.classList.add('b1-wire-hedef');
    }
    else if (drag.kind === 'box') {
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      const r = cv.getBoundingClientRect();
      const x = Math.min(e.clientX, drag.sx) - r.left, y = Math.min(e.clientY, drag.sy) - r.top;
      drag.rectEl.style.left = x + 'px'; drag.rectEl.style.top = y + 'px';
      drag.rectEl.style.width = Math.abs(dx) + 'px'; drag.rectEl.style.height = Math.abs(dy) + 'px';
    }
    else if (drag.kind === 'node') {
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      const pdx = Math.round((drag.ox + dx / U.zoom) / 10) * 10 - drag.ox;
      const pdy = Math.round((drag.oy + dy / U.zoom) / 10) * 10 - drag.oy;
      (drag.members || [{ sid: drag.sid, el: drag.n, ox: drag.ox, oy: drag.oy }]).forEach(m => {
        const s = S.scenes[m.sid]; if (!s) return;
        s.x = m.ox + pdx; s.y = m.oy + pdy;
        if (m.el) { m.el.style.left = s.x + 'px'; m.el.style.top = s.y + 'px'; }
      });
      if ($('#wires')) $('#wires').innerHTML = wiresSvg();
    }
    else if (drag.kind === 'note') { if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; drag.nt.x = Math.round((drag.ox + dx / U.zoom) / 10) * 10; drag.nt.y = Math.round((drag.oy + dy / U.zoom) / 10) * 10; drag.el.style.left = drag.nt.x + 'px'; drag.el.style.top = drag.nt.y + 'px'; }
    else if (drag.kind === 'group') {
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      const nx = Math.round((drag.ox + dx / U.zoom) / 10) * 10, ny = Math.round((drag.oy + dy / U.zoom) / 10) * 10;
      const gdx = nx - drag.ox, gdy = ny - drag.oy;
      const gg = flowGroups().find(x => x.id === drag.g.id) || drag.g;
      drag.g = gg;
      gg.x = nx; gg.y = ny; drag.el.style.left = nx + 'px'; drag.el.style.top = ny + 'px';
      (drag.members || []).forEach(m => { const s = S.scenes[m.sid]; if (!s) return; s.x = m.ox + gdx; s.y = m.oy + gdy; if (m.el) { m.el.style.left = s.x + 'px'; m.el.style.top = s.y + 'px'; } });
      if ($('#wires')) $('#wires').innerHTML = wiresSvg();
    }
    else if (drag.kind === 'group-res') { if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; drag.g.w = Math.max(200, Math.round((drag.ow + dx / U.zoom) / 10) * 10); drag.g.h = Math.max(140, Math.round((drag.oh + dy / U.zoom) / 10) * 10); drag.el.style.width = drag.g.w + 'px'; drag.el.style.height = drag.g.h + 'px'; }
  });
  const end = e => {
    const d = drag; drag = null; cv.classList.remove('drag');
    if (!d) return;
    if (e && e.type === 'pointerup' && !d.moved && (d.kind === 'node' || d.kind === 'pan')) { U.akisSecNode = d.kind === 'node' ? d.sid : null; try { window.DOCK?.refreshActionBar?.(); } catch (err) { } }
    if (d.kind === 'wire') {
      if (d.temp) d.temp.remove();
      $$('.node.b1-wire-hedef').forEach(x => x.classList.remove('b1-wire-hedef'));
      if (d.moved && e && e.type === 'pointerup') {
        const altEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('.node');
        const to = altEl?.dataset?.n;
        if (to && to !== d.from && to !== d.gr) baglaKablo(d.from, d.i, to);
        else if (!altEl || !altEl.dataset.n) {
          const r = cv.getBoundingClientRect();
          if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) {
            let wx = Math.round(((e.clientX - r.left - U.pan.x) / U.zoom) / 10) * 10;
            let wy = Math.round(((e.clientY - r.top - U.pan.y) / U.zoom) / 10) * 10;
            const nidYeni = nid('s');
            d.once = reach();
            [wx, wy] = akisBosYer(wx, wy);
            const adYeni = typeof yeniSahneAdi === 'function' ? yeniSahneAdi() : 'Yeni sahne';
            const alt = akisAltGrup();
            mut('Yeni sahne ve kablo', () => {
              S.scenes[nidYeni] = { title: adYeni, bg: null, x: wx, y: wy, blocks: [] };
              const ch0 = (typeof bolumDe === 'function' ? bolumDe(d.from) : null) || S.chapters[0] || (S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [] }], S.chapters[0]);
              ch0.scenes.push(nidYeni);
              if (alt) { if (!Array.isArray(alt.members)) alt.members = []; if (!alt.members.includes(nidYeni)) alt.members.push(nidYeni); }
              const sc = S.scenes[d.from];
              const ch = (sc.blocks || []).find(b => b.t === 'choice');
              if (d.i >= 0 && ch && ch.options && ch.options[d.i]) ch.options[d.i].to = nidYeni;
              else { let jp = (sc.blocks || []).find(b => b.t === 'jump'); if (!jp) { jp = { id: nid('b'), t: 'jump', to: null }; sc.blocks.push(jp); } jp.to = nidYeni; }
              U.scene = nidYeni; U.sel = { k: 'scene', id: nidYeni };
            });
            if (!akisKayipUyari(d.once)) toast('Yeni sahneye bağlandı: ' + adYeni);
          }
        }
      }
      return;
    }
    if (d.kind === 'box') {
      const r = cv.getBoundingClientRect();
      const x0 = (Math.min(e?.clientX ?? d.sx, d.sx) - r.left - U.pan.x) / U.zoom;
      const y0 = (Math.min(e?.clientY ?? d.sy, d.sy) - r.top - U.pan.y) / U.zoom;
      const x1 = (Math.max(e?.clientX ?? d.sx, d.sx) - r.left - U.pan.x) / U.zoom;
      const y1 = (Math.max(e?.clientY ?? d.sy, d.sy) - r.top - U.pan.y) / U.zoom;
      if (d.rectEl) d.rectEl.remove();
      _akisCoklu = new Set(Object.keys(S.scenes).filter(id => { const s = S.scenes[id]; const sx = s.x || 0, sy = s.y || 0; return sx < x1 && sx + NODE_W > x0 && sy < y1 && sy + nodeH(id) > y0 && visibleFlowIds().includes(id); }));
      akisCokluCiz();
      return;
    }
    if (d.kind === 'pan') { if (!d.moved && e && !e.shiftKey) { _akisCoklu.clear(); akisCokluCiz(); } return; }
    if (d.kind === 'group' && d.tapAdi && !d.moved) {
      const gg = flowGroups().find(x => x.id === d.g.id) || d.g;
      const adEl = document.querySelector(`.agroup-t[data-gr="${gg.id}"]`);
      if (adEl) renameInline(adEl, gg.title || 'Grup çerçevesi', v => mut('Grup adı', () => { gg.title = v; }));
      return;
    }
    if (d.moved) { H.past.push(d.before); H.fut = []; savedSoon(); const u = $('[data-a=undo]'); if (u) u.disabled = false; }
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  const mm = cv.querySelector('.b1-minimap');
  if (mm && !mm._bagli) {
    mm._bagli = true;
    let mmDrag = false;
    mm.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); mmDrag = true; try { mm.setPointerCapture(e.pointerId); } catch (err) { } minimapMerkezle(e, mm); });
    mm.addEventListener('pointermove', e => { if (mmDrag) minimapMerkezle(e, mm); });
    mm.addEventListener('pointerup', () => { mmDrag = false; });
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !U.b1Alt) return;
    if (e.target.closest && e.target.closest('input,textarea,[contenteditable=true]')) return;
    if (!panelGorunur('akis')) return;
    A.akisAltGrafDon?.();
  });
  /* F2: iki parmakla yakınlaştırma (telefon) */
  const dokunuslar = new Map(); let pinch = null;
  const pinchOlcu = () => { const [a, b] = [...dokunuslar.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; };
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    dokunuslar.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dokunuslar.size === 2) {
      lpIptal();
      if (drag) { if (drag.temp) drag.temp.remove(); if (drag.rectEl) drag.rectEl.remove(); $$('.node.b1-wire-hedef').forEach(x => x.classList.remove('b1-wire-hedef')); drag = null; cv.classList.remove('drag'); }
      const o = pinchOlcu(), r = cv.getBoundingClientRect();
      pinch = { d0: o.d, z0: U.zoom, wx: (o.cx - r.left - U.pan.x) / U.zoom, wy: (o.cy - r.top - U.pan.y) / U.zoom };
    }
    if (dokunuslar.size >= 2) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  cv.addEventListener('pointermove', e => {
    if (!dokunuslar.has(e.pointerId)) return;
    dokunuslar.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pinch || dokunuslar.size < 2) return;
    e.stopImmediatePropagation();
    const o = pinchOlcu(), r = cv.getBoundingClientRect();
    const z = Math.min(1.6, Math.max(.1, pinch.z0 * o.d / pinch.d0));
    U.zoom = z; U.pan.x = o.cx - r.left - pinch.wx * z; U.pan.y = o.cy - r.top - pinch.wy * z; applyView();
  }, true);
  const pinchBit = e => { if (!dokunuslar.delete(e.pointerId)) return; if (dokunuslar.size < 2) pinch = null; };
  cv.addEventListener('pointerup', pinchBit, true); cv.addEventListener('pointercancel', pinchBit, true);
  cv.addEventListener('dblclick', e => {
    /* Sürükleme için işaretçi tuvale kilitlendiğinden gerçek farede dblclick hedefi tuval olur: asıl öğeyi koordinattan bul */
    const tgt = (e.target === cv ? document.elementFromPoint(e.clientX, e.clientY) : null) || e.target;
    const sn = tgt.closest('.b1-subnode');
    if (sn) { A.akisAltGrafGir({ dataset: { gr: sn.dataset.gr } }); return; }
    const gh = tgt.closest('.agroup-hd');
    if (gh && !tgt.closest('button') && !tgt.closest('.agroup-t')) { const ge = gh.closest('.agroup'); if (ge) { A.akisAltGrafGir({ dataset: { gr: ge.dataset.gr } }); return; } }
    const gt = tgt.closest('.agroup-t');
    if (gt) { const g = flowGroups().find(x => x.id === gt.dataset.gr); if (g) renameInline(gt, g.title, v => mut('Grup adı', () => { g.title = v; })); return; }
    const n = tgt.closest('.node');
    if (n) { U.scene = n.dataset.n; const l = lastLine(U.scene); U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: U.scene }; sayfaAc('yaz'); /* Yaz paneli zaten açıksa başka sahneyi göstermez: yeniden çiz */ try { if (document.querySelector('[data-dk-panel="yaz"]')) render(); } catch (er) { } }
  });
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top; const z0 = U.zoom; const z = Math.min(1.6, Math.max(.1, z0 * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); U.pan.x = mx - (mx - U.pan.x) * z / z0; U.pan.y = my - (my - U.pan.y) * z / z0; U.zoom = z; applyView(); }, { passive: false });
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
A.akisNdAc = () => { const sid = U.akisSecNode; if (!sid || !S.scenes[sid]) return; U.scene = sid; A.openYaz(); };
A.akisNdAdla = () => { const sid = U.akisSecNode; if (sid && S.scenes[sid]) sahneAdiDegistir(sid); };
A.akisNdBasla = () => { const sid = U.akisSecNode; if (sid && S.scenes[sid] && sid !== S.start) mut('Başlangıç', () => { S.start = sid; }); };
A.akisNdSil = async () => { const sid = U.akisSecNode; if (!sid || !S.scenes[sid] || sid === S.start) return; U.scene = sid; U.sel = { k: 'scene', id: sid }; await A.delScene(); U.akisSecNode = null; render(); };
A.openYaz = () => { const l = lastLine(U.scene); U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: U.scene }; sayfaAc('yaz'); };
A.zoomBy = el => { const cv = $('#cv'); if (!cv) return; const r = cv.getBoundingClientRect(); const mx = r.width / 2, my = r.height / 2; const z0 = U.zoom; const z = Math.min(1.6, Math.max(.1, z0 * (+el.dataset.d > 0 ? 1.2 : 1 / 1.2))); U.pan.x = mx - (mx - U.pan.x) * z / z0; U.pan.y = my - (my - U.pan.y) * z / z0; U.zoom = z; applyView(); };
A.homeView = () => { const cv = $('#cv'); if (!cv) return; const r = cv.getBoundingClientRect(); const ids = Object.keys(S.scenes); const x0 = Math.min(...ids.map(i => S.scenes[i].x)), y0 = Math.min(...ids.map(i => S.scenes[i].y)), y1 = Math.max(...ids.map(i => S.scenes[i].y + nodeH(i))); U.zoom = .8; U.pan.x = 40 - x0 * U.zoom; U.pan.y = Math.max(40, (r.height - (y1 - y0) * U.zoom) / 2) - y0 * U.zoom; applyView(); };
A.fitView = () => { const ekstra = akisAltGrup() ? [] : flowGroups(); fitToIds(visibleFlowIds(), ekstra); };
A.akisHizalaMenu = el => {
  const ids = akisOnemliIds();
  menu(el, [
    { head: ids.length >= 2 ? ids.length + ' sahne' : 'Tüm sahneler' },
    { label: 'Sol kenarı hizala', icon: 'layers', run: () => akisHizalaIsle('sol') },
    { label: 'Üstü hizala', icon: 'layers', run: () => akisHizalaIsle('ust') },
    { label: 'Yatay dağıt', icon: 'move', run: () => akisHizalaIsle('yatay') },
    { label: 'Dikey dağıt', icon: 'move', run: () => akisHizalaIsle('dikey') },
  ], { w: 190 });
};
A.akisHizala = el => akisHizalaIsle(el.dataset.t || 'sol');
A.akisPanoKopyala = () => akisPanoKopyalaFn();
A.akisYapistir = () => akisYapistirFn();
A.akisCogalt = () => akisCogaltFn();
A.akisSecKipi = () => { U.b1SecKipi = !U.b1SecKipi; render(); toast(U.b1SecKipi ? 'Seç kipi açık: düğümlere dokunarak seç' : 'Seç kipi kapalı'); };
A.akisCokluTemizle = () => { _akisCoklu.clear(); akisCokluCiz(); };
A.akisRenkFiltre = el => { U.b1Renk = el.dataset.c || ''; render(); };
A.akisGrupEkle = () => {
  if (akisAltGrup()) { toast('Alt graf içinde grup eklenemez; önce Proje görünümüne dön'); return; }
  const cv = $('#cv'); const r = cv ? cv.getBoundingClientRect() : { width: 800, height: 500 };
  const wx = Math.round(((r.width / 2 - U.pan.x) / U.zoom - 210) / 10) * 10;
  const wy = Math.round(((r.height / 2 - U.pan.y) / U.zoom - 150) / 10) * 10;
  addFlowGroupAt(wx, wy);
  toast('Grup çerçevesi eklendi; başlığına dokunarak ya da uzun basıp Yeniden adlandır ile adını düzenle');
};
A.akisGrupDaralt = el => {
  const g = flowGroups().find(x => x.id === el.dataset.gr); if (!g) return;
  const uyeler = grupUyeleri(g);
  mut(g.collapsed ? 'Grubu genişlet' : 'Grubu daralt', () => {
    if (!Array.isArray(g.members)) g.members = uyeler;
    g.collapsed = !g.collapsed;
  });
  toast(g.collapsed ? 'Grup daraltıldı: ' + uyeler.length + ' sahne tek düğümde. Çift tıkla içine gir.' : 'Grup genişletildi');
};
A.akisAltGrafGir = el => {
  const g = flowGroups().find(x => x.id === el.dataset.gr); if (!g) return;
  const uyeler = grupUyeleri(g);
  if (!uyeler.length) { toast('Bu grupta sahne yok. Sahneleri çerçevenin içine taşı.'); return; }
  mut('Alt grafa gir', () => { if (!Array.isArray(g.members)) g.members = uyeler; if (!g.collapsed) g.collapsed = true; });
  U.b1Alt = g.id; U.b1FitAlt = true; _akisCoklu.clear();
  const ilk = uyeler[0]; U.scene = ilk; U.sel = { k: 'scene', id: ilk };
  render();
};
A.akisAltGrafDon = () => {
  U.b1Alt = null; _akisIcindeMi = false;
  render();
  setTimeout(() => A.fitView?.(), 30);
};
window.B1 = window.B1 || {};
window.B1.altGir = id => A.akisAltGrafGir({ dataset: { gr: id } });
window.B1.altDon = () => A.akisAltGrafDon();
window.B1.hizala = t => akisHizalaIsle(t || 'sol');
window.B1.kopyala = () => akisPanoKopyalaFn();
window.B1.yapistir = () => akisYapistirFn();
window.B1.cogalt = () => akisCogaltFn();
window.B1.miniGizle = () => {
  U.b1MiniGizli = !U.b1MiniGizli; const m = $('.b1-minimap'); if (m) m.classList.toggle('b1-mm-gizli', !!U.b1MiniGizli);
  const bt = $('.b1-mm-btn'); if (bt) { bt.classList.toggle('on', !U.b1MiniGizli); const t = U.b1MiniGizli ? 'Mini haritayı göster' : 'Mini haritayı gizle'; bt.setAttribute('aria-label', t); bt.dataset.tip = t; }
};
A.akisMiniToggle = () => window.B1.miniGizle();
document.addEventListener('rowl:render', e => { if (!panelGorunur('akis')) _akisIcindeMi = false; });

/* Seçili bağlantıyı Delete ile kaldır (sahne silme kısayolundan önce yakala) */
window.addEventListener('keydown', e => {
  if (!U.akisKablo || (e.key !== 'Delete' && e.key !== 'Backspace') || e.ctrlKey || e.metaKey) return;
  if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable=true]')) return;
  if (!panelGorunur('akis') || $('.scrim') || $('#menu')) return;
  const [from, i] = U.akisKablo.split('|');
  e.preventDefault(); e.stopImmediatePropagation();
  kabloKaldir(from, +i);
}, true);
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && U.akisKablo && panelGorunur('akis') && !$('.scrim') && !$('#menu')) { kabloSec(''); }
}, true);

/* "+ Sahne" (Sahneler paneli dahil): yeni sahne boş bir yere konsun ve görünür olsun */
if (typeof yeniSahneEkle === 'function') {
  const _yeniSahneEkle0 = yeniSahneEkle;
  yeniSahneEkle = function (bolumId) {
    const once = new Set(Object.keys(S.scenes)); const onceSahne = S.scenes[U.scene];
    _yeniSahneEkle0(bolumId);
    const id = Object.keys(S.scenes).find(k => !once.has(k)); if (!id) return;
    const yeni = S.scenes[id];
    const bx = onceSahne ? (onceSahne.x || 0) + NODE_W + 50 : 100, by = onceSahne ? (onceSahne.y || 0) : 100;
    [yeni.x, yeni.y] = akisBosYer(bx, by, id);
    U.dirty = true; savedSoon();
    try { if (panelGorunur('akis')) { render(); setTimeout(() => akisGorunumeGetir(id), 30); } } catch (er) { }
  };
}

/* Alt çubuktaki "Akışta göster": ulaşılamayan sahneleri sığdır ve kısa süre vurgula */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('.statusbar a[href="#akis"]'); if (!a) return;
  const kayip = Object.keys(S.scenes).filter(id => !reach().has(id) && S.chapters.some(c => c.scenes.includes(id)));
  const dene = (n) => {
    if (!$('#cv') && n > 0) { setTimeout(() => dene(n - 1), 80); return; }
    if (!$('#cv')) return;
    fitToIds(kayip.length ? kayip : visibleFlowIds());
    kayip.forEach(id => $(`.node[data-n="${id}"]`)?.classList.add('akis-vurgu'));
    setTimeout(() => $$('.node.akis-vurgu').forEach(x => x.classList.remove('akis-vurgu')), 2600);
  };
  setTimeout(() => dene(10), 120);
}, true);
