/* Editör kabuğu: üst çubuk, dock yerleşimi, başlangıç ekranı, proje ayarları, komut paleti. */
function topNavHtml(active) {
  const seg = window.DOCK?.calismaAlaniHtml
    ? DOCK.calismaAlaniHtml()
    : ['yaz', 'akis', 'sahne'].map((m, i) => `<button class="${active === m ? 'on' : ''}" data-a="mode" data-m="${m}" data-tur="kip-${m}" data-tip="${['Yaz', 'Akış', 'Sahne'][i]}|${i + 1}">${['Yaz', 'Akış', 'Sahne'][i]}</button>`).join('');
  const odakId = (() => { try { return window.DOCK?.odak?.(); } catch (e) { return null; } })();
  const karOn = odakId ? (odakId === 'karakter' && panelGorunur('karakter')) : (active === 'karakter' || panelGorunur('karakter'));
  const varOn = odakId ? (odakId === 'varliklar' && panelGorunur('varliklar')) : (active === 'varliklar' || panelGorunur('varliklar'));
  const segHtml = window.DOCK?.calismaAlaniHtml ? seg : `<div class="seg" role="tablist" aria-label="Kip" data-tur="kipler">${seg}</div>`;
  return `<div class="c top-nav">
    ${segHtml}
    <span class="vr"></span>
    <div class="top-links">
      <button class="b ghost top-link ${karOn ? 'on' : ''}" data-a="openChars" data-tur="karakterler" data-tip="Karakterler" aria-label="Karakterler" ${karOn ? 'aria-current="page"' : ''}>${ic('person', 14)}<span class="top-link-t">Karakterler</span></button>
      <button class="b ghost top-link ${varOn ? 'on' : ''}" data-a="openAssets" data-tip="Varlıklar" aria-label="Varlıklar" ${varOn ? 'aria-current="page"' : ''}>${ic('grid', 14)}<span class="top-link-t">Varlıklar</span></button>
    </div>
  </div>`;
}
function topbar(mode) {
  return `<header class="top" data-mode="${mode}">
    <div class="l"><button class="proj" data-a="projMenu" title="${esc(S.project.name)}"><span class="proj-name">${esc(S.project.name)}</span>${ic('down', 12, 'var(--t3)')}</button><span class="vr hide-sm"></span>
      <button class="ib hide-sm" data-a="undo" data-tip="Geri al|Ctrl Z" ${H.past.length ? '' : 'disabled'}>${ic('undo', 15)}</button>
      <button class="ib hide-sm" data-a="redo" data-tip="Yinele|Ctrl Shift Z" ${H.fut.length ? '' : 'disabled'} style="transform:scaleX(-1)">${ic('undo', 15)}</button><button class="ib tel-ur" data-a="undo" aria-label="Geri al" ${H.past.length ? '' : 'disabled'}>${ic('undo', 17)}</button><button class="ib tel-ur" data-a="redo" aria-label="Yinele" ${H.fut.length ? '' : 'disabled'}><span style="display:inline-flex;transform:scaleX(-1)">${ic('undo', 17)}</span></button></div>
    ${topNavHtml(mode)}
    <div class="r"><span class="saved" id="saved">${U.dirty ? 'Kaydediliyor' : 'Kaydedildi'}</span>
      <button class="ib hide-sm" data-a="palette" data-tur="palet-ac" data-tip="Her şeyi bul|Ctrl K" aria-label="Ara">${ic('search', 15)}</button>
      <button class="b ghost dk-winbtn" data-a="winMenu" data-tur="pencereler" data-tip="Pencere ve yerleşimler" aria-label="Pencereler">${ic('layout', 15)}<span class="hide-sm">Pencereler</span></button>
      <button class="b sec" data-a="openExport" data-tur="disa-aktar" data-tip="Dışa aktar / Derle" aria-label="Dışa aktar">${ic('popout', 13)}<span class="hide-sm">Dışa aktar</span></button>
      <button class="b pri" data-a="play" data-tur="oyna" data-tip="Bu sahneden oyna|P">${ic('play', 12)}<span class="hide-sm">Oyna</span></button>
      <button class="ib" data-a="moreMenu" data-tur="diger-menu-ac" aria-label="Diğer">${ic('more', 16)}</button>
      <button class="ib show-sm" data-a="openChars" data-tur="karakterler" data-tip="Karakterler" aria-label="Karakterler">${ic('person', 16)}</button></div>
  </header>`;
}
A.mode = el => go(el.dataset.m);
A.openChars = () => { sayfaAc('karakter'); };
A.openPlayerUi = () => { sayfaAc('oyuncu-arayuzu'); };
A.openExport = () => window.P3?.openExportDlg?.();
A.openSettings = el => window.P3?.openSettingsDlg?.(el?.dataset?.tab || 'genel');
A.openNewProj = el => window.P3?.openNewProjectDlg?.(el?.dataset?.tpl || 'gorsel');
A.play = () => { OY.tam = OY.telTamMi?.() || false; U.stagePlay = false; OY.inline = false; OY.reset(U.scene); log('Oyun başlatıldı: ' + (S.scenes[U.scene]?.title || U.scene), 'info'); sayfaAc('oyna', { tamEkran: true }); };
A.palette = () => openPalette();
A.turBaslat = el => { const id = el?.dataset?.ders; if (id) window.TUR?.baslat?.(id); else window.TUR?.baslat?.(); };
A.turMerkez = () => { window.TUR?.merkez?.(); };
A.turKartKapat = () => { try { localStorage.setItem('rowl-tur-kart-kapali', '1'); } catch (e) { } render(); };
A.projMenu = el => menu(el, [
  { head: S.project.name },
  { label: 'Projeler', icon: 'folder', run: () => (window.P3 ? P3.leaveProject(() => go('projeler')) : go('projeler')) },
  { label: 'Öğreticiyi başlat', icon: 'book', run: () => window.TUR?.baslat?.() },
  { label: 'Kaydet', icon: 'save', k: 'Ctrl S', run: () => A.saveProj?.() },
  { label: 'Dışa aktar / Derle…', icon: 'popout', run: () => window.P3?.openExportDlg?.() },
  '-',
  { label: 'Varlıklar', icon: 'grid', run: A.openAssets },
  { label: 'Karakterler', icon: 'person', run: () => A.openChars() },
  { label: 'Oyuncu arayüzü', icon: 'layout', run: A.openPlayerUi },
  '-',
  { label: 'Proje ayarları…', icon: 'settings', run: () => openProjectSettingsDlg() },
]);
A.moreMenu = el => {
  /* V4-A2: telefonda üst çubukta gizlenen Pencereler + Basit/İleri kip satırları yalnız telefon menüsüne eklenir;
     Karakterler / Dışa aktar satırları zaten menüde var — telefonda data-tur ile işaretlenir (üst çubuk kopyası CSS ile gizli). */
  const telMi = !!(window.matchMedia && matchMedia('(max-width:760px), (max-height:500px) and (orientation: landscape)').matches);
  const kipAyarla = v => (A.b1KipSet ? A.b1KipSet({ dataset: { v } }) : window.B1?.kipAyarla?.(v));
  const tasinan = telMi ? [
    { label: 'Pencereler', icon: 'layout', run: () => A.winMenu?.(el) },
    { label: 'Basit kip', icon: 'eye', run: () => kipAyarla('basit') },
    { label: 'İleri kip', icon: 'eye', run: () => kipAyarla('ileri') },
  ] : [];
  const m = menu(el, [
    { label: 'Her şeyi bul', icon: 'search', k: 'Ctrl K', run: openPalette },
    ...tasinan,
    { label: 'Varlık kitaplığı', icon: 'grid', run: () => A.openAssets() },
    { label: 'Karakterler', icon: 'person', run: () => A.openChars() },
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
  if (m) {
    const paletItem = m.querySelector('.mi[data-i="0"]'); if (paletItem) paletItem.setAttribute('data-tur', 'palet-ac');
    const ayarItem = m.querySelector(`.mi[data-i="${telMi ? 10 : 7}"]`); if (ayarItem) ayarItem.setAttribute('data-tur', 'editor-ayarlari-ac');
    if (telMi) {
      /* taşınan satırlar: data-i 1 Pencereler, 2 Basit, 3 İleri, 5 Karakterler, 7 Dışa aktar */
      const tasinanTur = { 1: 'pencereler', 2: 'basit-kip', 3: 'ileri-kip', 5: 'karakterler', 7: 'disa-aktar' };
      Object.entries(tasinanTur).forEach(([i, ad]) => { const satir = m.querySelector(`.mi[data-i="${i}"]`); if (satir) satir.setAttribute('data-tur', ad); });
      const basitSatir = m.querySelector('.mi[data-i="2"]'); if (basitSatir) basitSatir.dataset.v = 'basit';
      const ileriSatir = m.querySelector('.mi[data-i="3"]'); if (ileriSatir) ileriSatir.dataset.v = 'ileri';
    }
  }
};
function showKeys() { confirmDlg({ title: 'Kısayollar', body: '1, 2, 3: kipler. P: oyna. Ctrl K: her şeyi bul. Ctrl Z / Ctrl Shift Z: geri al, yinele. Yaz kipinde boş satıra / yaz: blok ekle. Akış kipinde sürükle: kaydır, tekerlek: yakınlaştır. Önizlemede boşluk ya da tıklama: ilerle. Esc: geri dön ya da sürüklemeyi iptal et.', ok: 'Anladım' }); }

function filterTree(q) { U.treeQ = String(q || ''); const t = $('#tree'); if (t) t.innerHTML = treeHtml(U.treeQ); }
A.leftTab = el => { U.left = el.dataset.t; render(); };
A.toggleCh = el => { U.open[el.dataset.c] = !U.open[el.dataset.c]; render(); };
A.pickScene = el => { const telSahneler = !!(window.DOCK?.telefonMu?.() && DOCK.odakPanel?.() === 'sahneler'); U.scene = el.dataset.s; U.pvStep = null; const l = lastLine(U.scene); U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: U.scene }; if (panelGorunur('sahne') && U.stagePlay) OY.st = null; log('Sahne seçildi: ' + (S.scenes[U.scene]?.title || U.scene), 'info'); if (telSahneler) { U.sel = { k: 'scene', id: U.scene }; DOCK.openPanel?.('yaz'); } else render(); };
A.openChar = el => { U.char = el.dataset.c; sayfaAc('karakter'); };
A.openSorunlar = () => { if (window.DOCK && DOCK.openPanel) DOCK.openPanel('sorunlar'); };
function yeniSahneAdi() {
  const taken = new Set(Object.values(S.scenes || {}).map(s => s.title));
  if (!taken.has('Yeni sahne')) return 'Yeni sahne';
  let i = 2; while (taken.has('Yeni sahne ' + i)) i++;
  return 'Yeni sahne ' + i;
}
function bolumDe(sid) { return (S.chapters || []).find(c => (c.scenes || []).includes(sid)); }
function yeniSahneEkle(bolumId) {
  const id = nid('s'); const ad = yeniSahneAdi(); let hedefAd = '';
  mut('Yeni sahne', () => {
    S.scenes[id] = { title: ad, bg: null, x: 200 + Math.random() * 300, y: 500, blocks: [] };
    if (!S.chapters?.length) S.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: [], selectable: true, unlock_when: null, default_vars: {} }];
    const c = S.chapters.find(x => x.id === bolumId) || bolumDe(U.scene) || S.chapters[0];
    c.scenes.push(id); U.open[c.id] = true; hedefAd = c.name;
    U.scene = id; U.sel = { k: 'scene', id };
  });
  toast(`“${ad}” eklendi: ${hedefAd}. Bir seçimden buraya yol bağla.`);
}
A.newScene = () => yeniSahneEkle(null);

/* ---- Bölüm ve sahne yönetimi (Sahneler paneli) ---- */
function adSor({ title, body, deger = '', ok = 'Tamam', max = 60 }) {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'scrim';
    w.innerHTML = `<div class="fl dlgw" role="dialog" aria-labelledby="adsor-t"><div id="adsor-t" style="font-size:15px;line-height:22px;font-weight:600">${esc(title)}</div>${body ? `<p style="margin:6px 0 12px;color:var(--t2);line-height:19px">${esc(body)}</p>` : '<div style="height:12px"></div>'}<input class="field" id="adsor-in" maxlength="${max}" aria-label="${esc(title)}"><div style="margin-top:18px;display:flex;justify-content:flex-end;gap:8px"><button class="b sec" data-x="0">Vazgeç</button><button class="b pri" data-x="1">${esc(ok)}</button></div></div>`;
    const inp = w.querySelector('#adsor-in'); inp.value = deger;
    const close = v => { w.remove(); document.removeEventListener('keydown', k, true); res(v); };
    const kaydet = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } close(v); };
    const k = e => { if (e.key === 'Escape') { e.preventDefault(); close(null); } else if (e.key === 'Enter') { e.preventDefault(); kaydet(); } };
    w.onclick = e => { if (e.target === w) close(null); const x = e.target.closest('[data-x]'); if (x) x.dataset.x === '1' ? kaydet() : close(null); };
    document.addEventListener('keydown', k, true); document.body.append(w); inp.focus(); inp.select();
  });
}
function bolumAdiBosta() { let i = (S.chapters || []).length + 1; const a = new Set((S.chapters || []).map(c => c.name)); while (a.has(i + '. Bölüm')) i++; return i + '. Bölüm'; }
A.newChapter = async () => {
  const ad = await adSor({ title: 'Yeni bölüm', body: 'Bölüm adı oyuncunun bölüm seçme ekranında görünür.', deger: bolumAdiBosta(), ok: 'Bölüm ekle' });
  if (!ad) return; const id = nid('c');
  mut('Yeni bölüm', () => { if (!Array.isArray(S.chapters)) S.chapters = []; S.chapters.push({ id, name: ad, scenes: [], selectable: true, unlock_when: null, default_vars: {} }); U.open[id] = true; });
  toast(`“${ad}” bölümü eklendi. Sahneleri sağ tıkla ya da … menüsüyle bu bölüme taşıyabilirsin.`);
};
async function bolumAdiDegistir(cid) {
  const c = S.chapters.find(x => x.id === cid); if (!c) return;
  const ad = await adSor({ title: 'Bölümü yeniden adlandır', deger: c.name, ok: 'Kaydet' });
  if (!ad || ad === c.name) return; mut('Bölüm adı', () => { c.name = ad; });
}
async function bolumSil(cid) {
  const i = S.chapters.findIndex(x => x.id === cid); const c = S.chapters[i];
  if (!c) return; if (S.chapters.length < 2) { toast('Son bölüm silinemez. Projede en az bir bölüm olmalı.'); return; }
  const sahneler = (c.scenes || []).filter(x => S.scenes[x]);
  const hedef = i > 0 ? S.chapters[i - 1] : S.chapters[1];
  if (sahneler.length) {
    const ok = await confirmDlg({ title: `“${c.name}” silinsin mi?`, body: `Bölümdeki ${sahneler.length} sahne silinmez; “${hedef.name}” bölümüne taşınır. İstersen Ctrl Z ile geri alabilirsin.`, ok: 'Bölümü sil', danger: true });
    if (!ok) return;
  }
  mut('Bölüm sil', () => {
    if (i > 0) hedef.scenes = (hedef.scenes || []).concat(c.scenes || []); else hedef.scenes = (c.scenes || []).concat(hedef.scenes || []);
    if (sahneler.length) U.open[hedef.id] = true;
    S.chapters = S.chapters.filter(x => x !== c);
  });
  toast(sahneler.length ? `“${c.name}” silindi, sahneleri “${hedef.name}” bölümüne taşındı.` : `“${c.name}” silindi.`);
}
function sahneTasi(sid, yon) {
  const c = bolumDe(sid); if (!c) return; const L = c.scenes || [], i = L.indexOf(sid), j = i + yon; if (i < 0 || j < 0 || j >= L.length) return;
  mut(yon < 0 ? 'Sahneyi yukarı taşı' : 'Sahneyi aşağı taşı', () => { L.splice(i, 1); L.splice(j, 0, sid); });
}
function bolumTasi(cid, yon) {
  const i = S.chapters.findIndex(x => x.id === cid), j = i + yon; if (i < 0 || j < 0 || j >= S.chapters.length) return;
  mut(yon < 0 ? 'Bölümü yukarı taşı' : 'Bölümü aşağı taşı', () => { const [c] = S.chapters.splice(i, 1); S.chapters.splice(j, 0, c); });
}
function sahneyiBolumeTasi(sid, hedefId, oncesi) {
  const hedef = S.chapters.find(x => x.id === hedefId); if (!hedef || !S.scenes[sid]) return;
  mut('Sahne bölümü', () => {
    S.chapters.forEach(c => { c.scenes = (c.scenes || []).filter(x => x !== sid); });
    if (!Array.isArray(hedef.scenes)) hedef.scenes = [];
    const k = oncesi ? hedef.scenes.indexOf(oncesi) : -1;
    if (k >= 0) hedef.scenes.splice(k, 0, sid); else hedef.scenes.push(sid);
    U.open[hedef.id] = true;
  });
  toast(`“${S.scenes[sid].title}” → ${hedef.name}`);
}
async function sahneAdiDegistir(sid) {
  const sc = S.scenes[sid]; if (!sc) return;
  const ad = await adSor({ title: 'Sahneyi yeniden adlandır', deger: sc.title, ok: 'Kaydet' });
  if (!ad || ad === sc.title) return; mut('Sahne adı', () => { sc.title = ad; });
}
function bolumMenuAc(cid, pos, anchor) {
  const i = S.chapters.findIndex(x => x.id === cid), c = S.chapters[i]; if (!c) return;
  menu(anchor || null, [
    { head: c.name },
    { label: 'Yeniden adlandır', icon: 'edit', k: 'F2', run: () => bolumAdiDegistir(cid) },
    { label: 'Bu bölüme yeni sahne', icon: 'plus', run: () => yeniSahneEkle(cid) },
    '-',
    { label: 'Yukarı taşı', icon: 'up', disabled: i <= 0, run: () => bolumTasi(cid, -1) },
    { label: 'Aşağı taşı', icon: 'down', disabled: i >= S.chapters.length - 1, run: () => bolumTasi(cid, 1) },
    '-',
    { label: 'Yeni bölüm', icon: 'plus', run: () => A.newChapter() },
    { label: 'Sil', icon: 'trash', danger: true, disabled: S.chapters.length < 2, run: () => bolumSil(cid) },
  ], pos || {});
}
function sahneMenuAc(sid, pos, anchor) {
  const sc = S.scenes[sid]; if (!sc) return; const cur = bolumDe(sid);
  menu(anchor || null, [
    { head: sc.title },
    { label: 'Yeniden adlandır', icon: 'edit', k: 'F2', run: () => sahneAdiDegistir(sid) },
    { label: 'Çoğalt', icon: 'plus', run: () => dupScene(sid) },
    { label: 'Yukarı taşı', icon: 'up', disabled: !cur || (cur.scenes || []).indexOf(sid) <= 0, run: () => sahneTasi(sid, -1) },
    { label: 'Aşağı taşı', icon: 'down', disabled: !cur || (cur.scenes || []).indexOf(sid) >= (cur.scenes || []).length - 1, run: () => sahneTasi(sid, 1) },
    { label: 'Bölüme taşı', icon: 'folder', sub: () => S.chapters.map(c => ({ label: c.name, checked: c === cur, disabled: c === cur, run: () => sahneyiBolumeTasi(sid, c.id) })) },
    { label: 'Başlangıç sahnesi yap', icon: 'flag', disabled: sid === S.start, run: () => mut('Başlangıç', () => { S.start = sid; }) },
    '-',
    { label: 'Sil', icon: 'trash', danger: true, disabled: sid === S.start, run: async () => { U.scene = sid; U.sel = { k: 'scene', id: sid }; await A.delScene(); render(); } },
  ], pos || {});
}
A.chMenu = (el, e) => { if (e) e.stopPropagation(); bolumMenuAc(el.dataset.c, null, el); };
A.sceneMenu = (el, e) => { if (e) e.stopPropagation(); sahneMenuAc(el.dataset.s, null, el); };
function agacBosMenu(pos) {
  menu(null, [{ label: 'Yeni bölüm', icon: 'plus', run: () => A.newChapter() }, { label: 'Yeni sahne', icon: 'plus', run: () => A.newScene() }], pos);
}
document.addEventListener('contextmenu', e => {
  const t = e.target.closest && e.target.closest('#tree'); if (!t) return;
  e.preventDefault(); const pos = { x: e.clientX, y: e.clientY };
  const row = e.target.closest('.row[data-s]'), grp = e.target.closest('.grp[data-c]');
  if (row) sahneMenuAc(row.dataset.s, pos); else if (grp) bolumMenuAc(grp.dataset.c, pos); else agacBosMenu(pos);
});
/* ağaç tıklamada satırı yeniden çizdiği için tarayıcı dblclick üretmez; ikinci tıkı (detail 2) çift tık say */
document.addEventListener('click', e => {
  if (e.detail !== 2 || !e.target.closest || e.target.closest('.tree-more')) return;
  const grp = e.target.closest('#tree .grp[data-c]'); if (grp) { bolumAdiDegistir(grp.dataset.c); return; }
  const row = e.target.closest('#tree .row[data-s]'); if (row) sahneAdiDegistir(row.dataset.s);
}, true);
document.addEventListener('keydown', e => {
  const f = document.activeElement;
  if (e.key === 'Enter' || e.key === ' ') { if (f && f.classList && f.classList.contains('tree-more')) { e.preventDefault(); f.click(); } return; }
  if (e.key !== 'F2' || !f || !f.closest || !f.closest('#tree') || $('.scrim')) return;
  const row = f.closest('.row[data-s]'), grp = f.closest('.grp[data-c]');
  if (row) { e.preventDefault(); sahneAdiDegistir(row.dataset.s); } else if (grp) { e.preventDefault(); bolumAdiDegistir(grp.dataset.c); }
}, true);
/* sürükle-bırak: sahneyi başka bölüme ya da sıraya taşı */
(function () {
  let sur = null;
  document.addEventListener('dragstart', e => { const r = e.target.closest && e.target.closest('#tree .row[data-s]'); if (!r) return; sur = r.dataset.s; try { e.dataTransfer.setData('text/plain', sur); e.dataTransfer.effectAllowed = 'move'; } catch (x) { } });
  document.addEventListener('dragend', () => { sur = null; $$('#tree .drop').forEach(x => x.classList.remove('drop')); });
  document.addEventListener('dragover', e => { if (!sur) return; const h = e.target.closest && e.target.closest('#tree .row[data-s], #tree .grp[data-c]'); if (!h) return; e.preventDefault(); $$('#tree .drop').forEach(x => x.classList.remove('drop')); h.classList.add('drop'); });
  document.addEventListener('drop', e => {
    if (!sur) return; const h = e.target.closest && e.target.closest('#tree .row[data-s], #tree .grp[data-c]'); if (!h) return; e.preventDefault();
    const sid = sur; sur = null;
    if (h.dataset.s) { if (h.dataset.s === sid) return; const c = bolumDe(h.dataset.s); if (c) sahneyiBolumeTasi(sid, c.id, h.dataset.s); } else sahneyiBolumeTasi(sid, h.dataset.c);
  });
})();

function previewCard() {
  const s = scene(); const l = curLine(); const ch = l && S.characters[l.who];
  const blocks = s?.blocks || [];
  const firstText = blocks.find(b => b.t === 'line' || b.t === 'narr')?.text || '';
  const box = !blocks.length
    ? 'Bu sahnede henüz satır yok. Yaz kipinde ilk satırını ekle.'
    : l ? (ch ? `<b>${esc(ch.name)}</b><br>${esc(String(l.text || '').replace(/<[^>]*>/g, ''))}` : esc(String(l.text || '').replace(/<[^>]*>/g, ''))) : esc(firstText.replace(/<[^>]*>/g, ''));
  return `<section class="isl" style="padding:0 8px 8px" data-tur="onizleme"><div style="height:40px;display:flex;align-items:center;justify-content:space-between;padding-left:6px"><span style="font-weight:500">Önizleme</span><button class="ib" data-a="play" data-tip="Buradan oyna">${ic('play', 12)}</button></div>
    <div class="pv">${sceneArt(s)}${l && ch && exprHasImg(l.who, l.face) ? `<div style="position:absolute;bottom:0;left:${POSX[l.pos] || 50}%;width:26%;transform:translateX(-50%)">${animHtml(l.who, l.face)}</div>` : ''}<div class="pvbox">${box}</div></div></section>`;
}

function shell(mode, midHtml, inspHtml) {
  /* DOCK yeni API'deyse orta alan/denetçi HTML'ini DOCK alır; yoksa SAYFA ciz/denetci eski imzayla verilir */
  const sayfaId = SAYFA[mode] ? mode : 'yaz';
  const mid = midHtml ?? (window.SAYFA?.[sayfaId]?.ciz?.() || '');
  const insp = inspHtml ?? (window.SAYFA?.[sayfaId]?.denetci?.() || '');
  const workspace = window.DOCK?.renderWorkspaceHtml ? DOCK.renderWorkspaceHtml(mode, mid, insp) : mid;
  return topbar(mode) + `<div class="shell-body">${knav(mode)}${workspace}</div>` + statusbar();
}

function statusbar() {
  const lost = Object.keys(S.scenes).filter(s => !reach().has(s) && S.chapters.some(c => c.scenes.includes(s)));
  const issues = typeof collectIssues === 'function' ? collectIssues() : [];
  const lOn = window.DOCK?.isEdgeOpen?.('left'), bOn = window.DOCK?.isEdgeOpen?.('bottom'), rOn = window.DOCK?.isEdgeOpen?.('right');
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
      <span class="num">${(() => { const c = S.chapters.find(c => c.scenes.includes(U.scene)); if (!c) return `${Object.keys(S.scenes).length} sahne`; const n = c.scenes.filter(x => S.scenes[x]).length; return `${/bölüm$/i.test(c.name.trim()) ? c.name : c.name + ' bölümü'}, ${n} sahne`; })()}</span>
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
    if (typeof OY !== 'undefined' && panelGorunur('oyna')) OY._noAnim = true;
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

      <div class="ps-sect-t">Kayıt</div>

      <div class="dk-aprow">
        <div class="dk-aphead">
          <span>Kayıt yuvası sayısı</span>
          <input class="field" type="number" min="1" max="100" step="1" value="${Math.max(1, Math.min(100, Math.round(Number(S.project?.kayitYuvaSayisi) || 6)))}" data-ps-kayit-yuva data-tur="kayit-yuva-sayisi" aria-label="Kayıt yuvası sayısı" style="width:96px">
        </div>
        <div class="cap">Oyuncunun kullanabileceği kayıt yuvası sayısı (1–100). Kayıt ekranında sayfa başına 6 yuva gösterilir.</div>
      </div>

      <div class="dk-aprow">
        <div class="dk-aphead">
          <span>Geri sarma adımı</span>
          <input class="field" type="number" min="1" max="500" step="1" value="${Math.max(1, Math.min(500, Math.round(Number(S.project?.geriAdim) || 50)))}" data-ps-geri-adim data-tur="geri-adim-sayisi" aria-label="Geri sarma adımı sayısı" style="width:96px">
        </div>
        <div class="cap">Oyuncunun kaç adım geri sarabileceğini belirler; geçmiş kayıtlara da yazılır.</div>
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

    const kayitYuvalari = $('[data-ps-kayit-yuva]', w);
    if (kayitYuvalari) {
      kayitYuvalari.onchange = () => {
        const v = Math.max(1, Math.min(100, Math.round(Number(kayitYuvalari.value) || 6)));
        kayitYuvalari.value = v;
        applyMut('Kayıt yuvası sayısı', () => { S.project.kayitYuvaSayisi = v; });
        draw();
      };
    }
    const geriAdim = $('[data-ps-geri-adim]', w);
    if (geriAdim) {
      geriAdim.onchange = () => {
        const v = Math.max(1, Math.min(500, Math.round(Number(geriAdim.value) || 50)));
        geriAdim.value = v;
        applyMut('Geri sarma adımı', () => { S.project.geriAdim = v; });
        draw();
      };
    }

    const clr = $('.ps-color-in', w);
    if (clr) {
      clr.oninput = () => {
        if (!colorSnap) colorSnap = snap();
        const s = projectScreen();
        s.bant = clr.value;
        const sw = $('.ps-swatch', w); if (sw) sw.style.background = clr.value;
        const hx = $('#ps-bant-hex', w); if (hx) hx.textContent = clr.value.toUpperCase();
        saveProjectScreen();
        if (typeof OY !== 'undefined' && panelGorunur('oyna')) OY._noAnim = true;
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

/* Dersler yüklenince Projeler açıksa öğretici kartı güncel toplamla yeniden çizilsin. */
document.addEventListener('rowl:dersler', () => { try { if (typeof U !== 'undefined' && U.view === 'projeler' && typeof render === 'function') render(); } catch (e) { } });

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
  const b4tpl = (id, t, d, pic, tur) => `<button class="tpl" data-a="b4Sablon" data-tpl="${id}" data-tur="${tur}"><span class="pic">${pic}</span><span><span style="display:block;font-weight:600;font-size:14px">${esc(t)}</span><span style="display:block;margin-top:3px;color:var(--t2);font-size:12.5px;line-height:17px">${esc(d)}</span></span></button>`;
  const mark = `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="7" fill="var(--t1)"/><circle cx="9" cy="12" r="3.6" fill="var(--win)"/><circle cx="17" cy="12" r="3.6" fill="var(--win)"/><circle cx="9.8" cy="11.4" r="1.1" fill="var(--t1)"/><circle cx="17.8" cy="11.4" r="1.1" fill="var(--t1)"/><path d="M11.6 17.2l1.4 1.6 1.4-1.6z" fill="var(--win)"/></svg>`;
  const turKartKapali = (() => { try { return localStorage.getItem('rowl-tur-kart-kapali') === '1'; } catch (e) { return false; } })();
  const turBilgi = (() => {
    const katalog = [['d01-ilk-oyun', 'Editörü tanı, ilk satırın'], ['t02-karakter', 'Karakter konuşsun'], ['t03-sahneler', 'Sahneler ve Akış'], ['t04-secim', 'Oyuncuya seçim sun'], ['t05-oyna', 'Oyna, geri al, kaydet'], ['t06-pencereler', 'Pencereleri yönet'], ['o01-varliklar', 'Arka plan ve varlıklar'], ['o02-sahne', 'Sahneyi düzenle'], ['o03-ses', 'Ses ve müzik'], ['o04-degisken', 'Değişkenler ve koşullar'], ['o05-oyuncu-arayuzu', 'Oyuncunun ekranı'], ['o06-sonlar-kayit', 'Sonlar ve kayıt'], ['o07-yayimla', 'Yayımla'], ['u01-animasyon', 'Animasyon: kısa bir hareket'], ['u02-ifadeler', 'İfadeler ve katmanlar'], ['u03-kamera-gecis', 'Kamera ve sahne geçişi'], ['u04-zengin-metin', 'Zengin metin: sözcüğü öne çıkar'], ['u05-ses-mikser', 'Ortam sesi ve mikser'], ['u06-liste-degisken', 'Liste değişkeni: topladıkların'], ['u07-sablon', 'Şablonla hızlı sahne'], ['u08-blok-betik', 'Blok betik: kod yazmadan'], ['u09-lua', 'Lua betik: ilk satırın ve ilk hatan'], ['u10-surumler', 'Sürümler: geri dönüş yolu'], ['u11-ceviri', 'Çeviri: hikâyen başka dilde'], ['u12-git', 'Takımla çalışma: gönder ve al'], ['u13-yardimci', 'Yardımcı: özet ve seçenek önerisi'], ['u14-oyuncu-test', 'Oyuncu gözüyle dene'], ['u15-editor-ayar', 'Editörü kendine göre ayarla'], ['u16-muzik-odasi', 'Müzik odası ve bölümler'], ['y01-sablon-ornek', 'Hazır şablonla başla'], ['y02-noktala-envanter', 'Noktala-tıkla ve envanter'], ['y03-harita-isim', 'Harita ve oyuncudan isim alma'], ['y04-telefon-mesaj', 'Telefon mesajlaşma oyunu'], ['y05-zamanli-mini', 'Zamanlı seçim ve hızlı tepki']];
    let tamam = {}, o = null;
    try {
      o = window.TUR?.ozet?.();
      if (o) tamam = o.tamam || {};
      else {
        const kayit = JSON.parse(localStorage.getItem('rowl-dersler') || 'null');
        if (kayit) tamam = kayit.tamam || {};
        else {
          const eski = JSON.parse(localStorage.getItem('rowl-tur') || 'null');
          if (eski?.bitti) tamam = { 'd01-ilk-oyun': true };
        }
      }
    } catch (e) { }
    // Tutorial catalog lives in tur.js; the local list is only a fallback.
    // Dersler tamamen yüklenmeden toplam bilinemez: yanlış toplam hiç yazılmaz.
    const toplam = o?.derslerHazir ? o.toplam : null;
    const tamamSayi = o ? o.tamamSayi : katalog.filter(([id]) => !!tamam[id]).length;
    const siradaki = o ? (o.siradaki ? [o.siradaki.id, o.siradaki.baslik] : null) : (katalog.find(([id]) => !tamam[id]) || null);
    let birincilMetin = 'İlk hikâyeli oyununu yap', birincilDers = 'd01-ilk-oyun';
    if (tamam['d01-ilk-oyun'] && siradaki) { birincilMetin = 'Sıradaki ders: ' + siradaki[1]; birincilDers = siradaki[0]; }
    else if (tamam['d01-ilk-oyun'] && !siradaki) { birincilMetin = 'İlk hikâyeli oyununu yap'; birincilDers = 'd01-ilk-oyun'; }
    return { tamamSayi, toplam, birincilMetin, birincilDers };
  })();
  const turSayacHtml = turBilgi.toplam != null ? `<div style="margin-top:2px;font-size:12px;line-height:17px;color:var(--t2)">${turBilgi.tamamSayi}/${turBilgi.toplam} ders</div>` : '';
  const turHtml = !turKartKapali ? `<section class="p3-tur-card" data-tur="ogretici-kart">
    <div class="p3-tur-maskot">${window.MASKOT ? MASKOT.svg('ayaz', 'selam', 44) + MASKOT.svg('duman', 'selam', 44) : ''}</div>
    <div style="flex:1 1 180px;min-width:min(180px,100%)">
      <div style="font-size:14px;font-weight:600;line-height:19px">Rowl'u adım adım öğren</div>
      ${turSayacHtml}
    </div>
    <button class="b pri" data-a="turBaslat" data-ders="${esc(turBilgi.birincilDers)}">${esc(turBilgi.birincilMetin)}</button>
    <button class="b sec" data-a="turMerkez">Tüm dersler</button>
    <button class="ib" data-a="turKartKapat" aria-label="Öğretici kartını kapat">${ic('close', 14)}</button>
  </section>` : '';
  const kurtarma = window._rowlKurtarma ? window._rowlKurtarma() : null;
  const kurtarmaYas = window._rowlGoreliZaman ? window._rowlGoreliZaman(kurtarma ? kurtarma.time : null) : 'az önce';
  const kurtarmaAlinan = /\d{2}\.\d{2}\.\d{4}/.test(kurtarmaYas) ? kurtarmaYas + ' tarihinde alınan' : kurtarmaYas + ' alınan';
  const recoveryHtml = kurtarma && !U.recoveryDismissed ? `<section class="p3-rec" role="status">
    <div class="p3-rec-ic">${ic('warn', 16, 'var(--warn)')}</div>
    <div style="flex:1;min-width:200px">
      <div style="font-weight:600;font-size:13.5px;color:var(--t1)">Son oturum beklenmedik kapandı</div>
      <div class="cap" style="margin-top:2px;color:var(--t2)">${esc(kurtarma.name || S.project.name)} için ${esc(kurtarmaAlinan)} otomatik yedek hazır.</div>
    </div>
    <div class="p3-rec-act">
      <button class="b sec" data-a="p3RecOpen">Yedeği aç</button>
      <button class="b sec" data-a="p3RecIgnore">Yok say</button>
    </div>
  </section>` : '';
  const b4RecHtml = (() => {
    let k = null;
    try { k = window.B4 && window.B4.kurtarmaBilgisi ? window.B4.kurtarmaBilgisi() : null; } catch (e) { }
    if (!k) return '';
    const d = new Date(k.time); const p2 = n => String(n).padStart(2, '0');
    const zaman = `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
    return `<section class="p3-rec b4-rec" role="status" data-tur="kurtarilmis-surum">
    <div class="p3-rec-ic">${ic('save', 16, 'var(--warn)')}</div>
    <div style="flex:1;min-width:200px">
      <div style="font-weight:600;font-size:13.5px;color:var(--t1)">Kurtarılmış sürüm var</div>
      <div class="cap" style="margin-top:2px;color:var(--t2)">${esc(k.name)} için ${esc(zaman)} tarihli otomatik kayıt hazır. Son iyi kopya da duruyor.</div>
    </div>
    <div class="p3-rec-act b4-rec-act">
      <button class="b sec" data-a="b4RecAc" data-tur="kurtarilmis-ac">Kurtarılanı aç</button>
      ${k.iyi ? '<button class="b sec" data-a="b4RecIyi" data-tur="kurtarilmis-iyi">Son iyi kopyayı aç</button>' : ''}
      <button class="b sec" data-a="b4RecYokSay" data-tur="kurtarilmis-yok-say">Yok say</button>
    </div>
  </section>`;
  })();
  const hikayeKaydi = (() => { try { return window.ROWL_HIKAYEM_OKU ? window.ROWL_HIKAYEM_OKU() : JSON.parse(localStorage.getItem('rowl-hikayem') || 'null'); } catch (e) { return null; } })();
  const hikayeHtml = hikayeKaydi && hikayeKaydi.project && hikayeKaydi.scenes ? (() => {
    const ad = hikayeKaydi.project.name || 'Hikâyem';
    const meta = sayMeta(hikayeKaydi);
    const zaman = Number(hikayeKaydi.project.hikayemTime || hikayeKaydi.project.hikayemDuzenleme || 0);
    let zamanMetni = '';
    if (zaman) {
      const d = new Date(zaman); const p2 = n => String(n).padStart(2, '0');
      zamanMetni = `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
    }
    const basSahne = hikayeKaydi.scenes[hikayeKaydi.start];
    const gorsel = basSahne?.bg && typeof ART !== 'undefined' ? ART.scene(basSahne.bg) : `<div style="position:absolute;inset:0;background:var(--rai);display:flex;align-items:center;justify-content:center">${ic('book', 26, 'var(--t3)')}</div>`;
    return `<div class="pcard p3-pcard tur-hikaye-kart" data-tur="hikayem-kart">
      <button class="p3-pcard-hit" data-a="hikayeAc" aria-label="Hikâyem'i aç">
        <div class="cv">${gorsel}</div>
        <div class="p3-pcard-meta">
          <div style="min-width:0;flex:1">
            <div class="p3-pcard-name" style="font-weight:600;font-size:15px;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(ad)}<span style="margin-left:6px;font-size:11px;font-weight:500;color:var(--acc)">Hikâyem</span></div>
            <div style="margin-top:3px;color:var(--t2)">${esc(meta)}</div>
            ${zamanMetni ? `<div style="margin-top:3px;color:var(--t2)">Son düzenleme: ${esc(zamanMetni)}</div>` : ''}
          </div>
        </div>
      </button>
      <button class="b pri" data-a="hikayeAc" style="position:absolute;right:10px;bottom:10px;z-index:3">Aç</button>
    </div>`;
  })() : '';
  app.innerHTML = `<div class="home-mtop"><div style="display:flex;align-items:center;gap:8px;min-width:0">${mark}<span style="font-weight:600;font-size:15px">Rowl</span></div><button class="ib home-mmenu" data-a="homeMenu" aria-label="Menü" aria-haspopup="dialog"><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 4h10M3 8h10M3 12h10"/></svg></button></div>
  <div class="home"><aside><div style="display:flex;align-items:center;gap:10px;padding:2px 8px 22px">${mark}<span style="font-weight:600;font-size:16px">Rowl</span></div>
    <button class="nav on">${ic('folder', 16)}Projeler</button><button class="nav" data-a="turBaslat">${ic('book', 16)}Öğretici</button><button class="nav" data-a="orneklerGit" data-tur="ornekler-girisi">${ic('book', 16)}Örnekler</button><button class="nav" data-a="openAssets">${ic('grid', 16)}Varlık kitaplığı</button>
    <a class="nav" href="harita.html" style="text-decoration:none">${ic('layers', 16)}Özellik haritası</a>
    <a class="nav" href="cihazlar.html" style="text-decoration:none">${ic('phone', 16)}Cihaz görünümleri</a>
    <div style="margin-top:auto"><button class="nav" data-a="openSettings">${ic('settings', 16)}Editör ayarları</button><button class="nav" data-a="theme">${ic('eye', 16)}Tema</button></div></aside>
    <main class="isl"><div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap"><div><h1>Projeler</h1><p style="margin:4px 0 0;color:var(--t2);font-size:14px">Kaldığın yerden devam et ya da yeni bir hikâyeye başla.</p></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="search hide-sm" style="margin:0;width:220px" data-a="palette">${ic('search', 13)}<span style="flex:1;text-align:left">Projelerde ara</span><span class="kbd">Ctrl K</span></button><button class="b sec" style="height:32px" data-a="b4IceAktar" data-tur="proje-ice-aktar">${ic('popout', 13)}İçe aktar</button><button class="b sec" style="height:32px" data-a="b4FarkliKaydet" data-tur="proje-farkli-kaydet">Farklı kaydet</button><button class="b sec" style="height:32px" data-a="openNewProj">${ic('plus', 14, 'currentColor', 1.8)}Yeni proje</button></div></div>
      ${turHtml}
      ${recoveryHtml}
      ${b4RecHtml}
      <h2 style="margin:28px 0 14px;font-size:15px;font-weight:600">Son açılanlar</h2>
      <div class="cards">${hikayeHtml}${projs.length ? projs.map(card).join('') : '<div class="cap">Henüz proje yok. Yeni proje oluştur.</div>'}</div>
      <h2 style="margin:32px 0 14px;font-size:15px;font-weight:600">Yeni bir şeyle başla</h2>
      <div class="tpls">${tpl('bos', 'Boş', 'Yalnız bir başlangıç sahnesi.', ic('plus', 20, 'var(--t2)'))}${tpl('gorsel', 'Görsel roman', 'Arka plan, karakter ve konuşma kutusu hazır.', ic('image', 22, 'var(--acc)'))}${tpl('sesli', 'Sesli kitap', 'Anlatım, seslendirme ve bölüm akışı odaklı.', ic('sound', 22, 'var(--t2)'))}${tpl('secimli', 'Seçimli hikâye', 'Dallanan seçimler ve değişken akışı hazır.', ic('choice', 22, 'var(--t2)'))}</div>
      <h2 class="b4-sablon-bas">Çalışan şablonlar</h2>
      <div class="tpls">${b4tpl('nokta', 'Noktala-tıkla', 'Araştırılan oda, anahtar ve açılan kapı örneği.', ic('grid', 22, 'var(--acc)'), 'sablon-nokta')}${b4tpl('telefon', 'Telefon hikâyesi', 'Karşılıklı mesajlar ve cevap seçimi.', ic('phone', 22, 'var(--acc)'), 'sablon-telefon')}${b4tpl('zamanli', 'Zamanlı gerilim', 'Süreli seçim ve hızlı karar örneği.', ic('speed', 22, 'var(--acc)'), 'sablon-zamanli')}</div>
      <h2 class="b4-sablon-bas" id="z2-ornekler" data-tur="ornekler-baslik">Örnekler</h2>
      <div class="tpls" data-tur="ornekler">
        <button class="tpl" data-a="z2OrnekAc" data-ornek="fener" data-tur="ornek-fener"><span class="pic">${ic('book', 22, 'var(--acc)')}</span><span><span style="display:block;font-weight:600;font-size:14px">Fener Kulesi</span><span style="display:block;margin-top:3px;color:var(--t2);font-size:12.5px;line-height:17px">Tam örnek hikâye: fırtına gecesi, seçimler ve karakterler. Tek tıkla aç.</span></span></button>
        <button class="tpl" data-a="z2OrnekAc" data-ornek="nokta" data-tur="ornek-nokta"><span class="pic">${ic('grid', 22, 'var(--acc)')}</span><span><span style="display:block;font-weight:600;font-size:14px">Kilitli Oda (noktala-tıkla örneği)</span><span style="display:block;margin-top:3px;color:var(--t2);font-size:12.5px;line-height:17px">Araştır, anahtarı bul, kapıyı aç. İki sahneli çalışan şablon örneği.</span></span></button>
        <button class="tpl" data-a="z2OrnekAc" data-ornek="telefon" data-tur="ornek-telefon"><span class="pic">${ic('phone', 22, 'var(--acc)')}</span><span><span style="display:block;font-weight:600;font-size:14px">Mesajlar (telefon örneği)</span><span style="display:block;margin-top:3px;color:var(--t2);font-size:12.5px;line-height:17px">Karşılıklı mesajlar ve cevap seçimiyle telefon ekranı hikâyesi.</span></span></button>
        <button class="tpl" data-a="z2OrnekAc" data-ornek="zamanli" data-tur="ornek-zamanli"><span class="pic">${ic('speed', 22, 'var(--acc)')}</span><span><span style="display:block;font-weight:600;font-size:14px">Hızlı Karar (zamanlı örnek)</span><span style="display:block;margin-top:3px;color:var(--t2);font-size:12.5px;line-height:17px">Süre dolunca varsayılana düşen hızlı seçim örneği.</span></span></button>
      </div>
      <p class="cap" style="margin-top:14px;line-height:17px">Eski bir proje dosyan mı var? <button class="b ghost" style="height:24px;padding:0 6px;font-size:12px" data-a="b4V1Ornek" data-tur="v1-ornek-indir">Örnek eski (v1) dosyası indir</button> ile örneği al, sonra İçe aktar ile dönüşümü dene.</p>
      <p class="cap" style="margin-top:36px">Bu bir tasarım prototipi. Örnek içerik uydurmadır; yaptığın değişiklikler yalnız bu sekmede kalır.</p>
    </main></div>`;
};
A.hikayeAc = () => {
  if (typeof rowlProjeyiKaydet === 'function') rowlProjeyiKaydet();
  if (window.ROWL_HIKAYEM_AC && window.ROWL_HIKAYEM_AC()) return;
  try {
    const kayit = JSON.parse(localStorage.getItem('rowl-hikayem') || 'null');
    if (kayit && typeof rowlSVer === 'function') { rowlSVer(kayit); go('yaz'); return; }
  } catch (e) { }
  toast('Hikâyem bulunamadı');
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
    ['Örnekler', 'book', () => A.orneklerGit?.()],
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
/* Z2/VP-20: Örnekler — Fener ve şablon örnekleri tek tıkla açılır */
A.orneklerGit = () => {
  const el = document.getElementById('z2-ornekler');
  if (el) { el.scrollIntoView({ block: 'start' }); return; }
  if (U.view !== 'projeler') go('projeler');
  setTimeout(() => document.getElementById('z2-ornekler')?.scrollIntoView({ block: 'start' }), 60);
};
A.z2OrnekAc = el => {
  const tur = el?.dataset?.ornek || 'fener';
  if (tur === 'fener') { A.openProj({ dataset: { p: 'fener' } }); return; }
  const adlar = { nokta: 'Kilitli Oda', telefon: 'Mesajlar', zamanli: 'Hızlı Karar' };
  try {
    if (window.B4 && typeof window.B4.sablonVerisi === 'function' && typeof window.B4.projeyiAc === 'function') {
      const data = window.B4.sablonVerisi(tur, adlar[tur] || 'Örnek');
      if (window.B4.projeyiAc(JSON.parse(JSON.stringify(data)), 'Örnek proje açıldı')) return;
    }
  } catch (e) { }
  toast('Örnek proje açılamadı');
};
A.soon = el => {
  if (el.dataset.w === 'Oyuncu teması düzenleyicisi') { A.openPlayerUi(); return; }
  toast(`${el.dataset.w} bu prototipte henüz yok`);
};
A.openAssets = () => { U.ascope = U.view === 'projeler' ? 'genel' : 'proje'; U.afolder = null; sayfaAc('varliklar'); };

/* komut paleti */
function openPalette() {
  if ($('.scrim')) return; closeMenu();
  const items = [];
  Object.entries(S.scenes).forEach(([id, s]) => items.push({ g: 'Sahneler', cat: 'sahne', hay: (s.title + ' ' + (S.chapters.find(c => c.scenes.includes(id))?.name || '')).toLocaleLowerCase('tr'), icon: 'image', label: s.title, sub: S.chapters.find(c => c.scenes.includes(id))?.name || '', run: () => { U.scene = id; U.sel = { k: 'scene', id }; go(calismaAlaninda(U.view) ? U.view : 'yaz'); render(); } }));
  Object.entries(S.characters).forEach(([id, c]) => items.push({ g: 'Karakterler', cat: 'karakter', hay: (c.name + ' ' + (c.role || '')).toLocaleLowerCase('tr'), icon: 'person', label: c.name, sub: c.role, run: () => { U.char = id; sayfaAc('karakter'); } }));
  S.assets.forEach(a => items.push({ g: 'Varlıklar', cat: 'varlik', hay: (a.name + ' ' + (a.meta || '') + ' ' + (a.tags || []).join(' ')).toLocaleLowerCase('tr'), icon: { bg: 'image', char: 'person', anim: 'speed', music: 'music', sound: 'sound', font: 'book' }[a.kind], label: a.name, sub: a.meta, run: () => { U.asset = a.id; U.ascope = a.scope; U.afolder = null; sayfaAc('varliklar'); } }));
  /* B1: metin satırları (metin: öneki) */
  Object.entries(S.scenes).forEach(([sid, s]) => {
    (s.blocks || []).forEach(b => {
      const ekleMetin = (metin, alt) => {
        if (!String(metin || '').trim()) return;
        const kisalt = String(metin).trim().replace(/\s+/g, ' ').slice(0, 70);
        items.push({ g: 'Metinler', cat: 'metin', hay: (s.title + ' ' + metin).toLocaleLowerCase('tr'), icon: b.t === 'choice' ? 'choice' : (b.t === 'line' ? 'talk' : 'book'), label: s.title, sub: kisalt, run: () => { U.scene = sid; U.sel = { k: 'block', id: b.id }; go(panelGorunur('akis') && calismaAlaninda(U.view) ? U.view : 'yaz'); render(); setTimeout(() => $(`.blk[data-b="${b.id}"]`)?.scrollIntoView({ block: 'center' }), 30); } });
      };
      if (b.t === 'line' || b.t === 'narr') ekleMetin(b.text, '');
      else if (b.t === 'choice') (b.options || []).forEach(o => ekleMetin(o.text, 'seçenek'));
    });
  });
  /* B1: değişkenler (degisken: öneki) */
  (S.vars || []).forEach(v => {
    let kullanim = 0;
    Object.values(S.scenes || {}).forEach(s => (s.blocks || []).forEach(b => {
      if (b.t === 'choice') (b.options || []).forEach(o => { if ((o.set && Object.prototype.hasOwnProperty.call(o.set, v.id)) || (o.ops || []).some(op => op.var === v.id) || (o.when && o.when.var === v.id)) kullanim++; });
      else if (b.t === 'cond' && b.var === v.id) kullanim++;
    }));
    const turAd = typeof v.v === 'boolean' ? 'Evet/Hayır' : typeof v.v === 'number' ? 'Sayı' : Array.isArray(v.v) ? 'Liste' : (v.v && typeof v.v === 'object' ? 'Sözlük' : 'Metin');
    items.push({ g: 'Değişkenler', cat: 'degisken', hay: (v.name + ' ' + v.id).toLocaleLowerCase('tr'), icon: 'var', label: v.name, sub: `${turAd} · kullanım ${kullanim}`, run: () => { if (!calismaAlaninda(U.view)) go('yaz'); setTimeout(() => window.DOCK?.openPanel?.('degiskenler'), 40); } });
  });
  [
    ['Bu sahneden oyna', 'play', A.play],
    ['Dışa aktar / Derle', 'popout', () => window.P3?.openExportDlg?.()],
    ['Oyuncu arayüzü', 'layout', A.openPlayerUi],
    ['Karakter düzenleyici paneli', 'person', A.openChars],
    ['Varlıklar paneli', 'grid', A.openAssets],
    ['Animasyon paneli', 'speed', () => sayfaAc('animasyon')],
    ['Yeni sahne', 'plus', A.newScene],
    ['Yeni bölüm', 'plus', A.newChapter],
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
    ['Panel: Derleme', 'popout', () => { if (!calismaAlaninda(U.view)) go('yaz'); DOCK.openPanel('derleme'); }],
    ['Panel: Geri alma geçmişi', 'history', () => { if (!calismaAlaninda(U.view)) go('yaz'); DOCK.openPanel('geri-alma'); }],
    ['Panel: Sürümler', 'save', () => { if (!calismaAlaninda(U.view)) go('yaz'); DOCK.openPanel('surumler'); }],
    ['Panel: Galeri ve başarımlar', 'flag', () => { if (!calismaAlaninda(U.view)) go('yaz'); DOCK.openPanel('galeri'); }],
    ['Panel: Ses mikseri', 'sound', () => { if (!calismaAlaninda(U.view)) go('yaz'); DOCK.openPanel('mikser'); }],
    ['Panel: Seslendirme', 'talk', () => { if (!calismaAlaninda(U.view)) go('yaz'); DOCK.openPanel('seslendirme'); }],
    ['Panel: Etkinlik verisi', 'speed', () => { if (!calismaAlaninda(U.view)) go('yaz'); DOCK.openPanel('etkinlik'); }],
    ['Panel: Yardım', 'book', () => { if (!calismaAlaninda(U.view)) go('yaz'); DOCK.openPanel('yardim'); }],
    ['Öğreticiyi başlat', 'book', () => window.TUR?.baslat?.()],
    ['Temayı değiştir', 'eye', A.theme],
    ['Kısayolları göster', 'grid', () => window.P3?.openSettingsDlg?.('kisayollar') || showKeys()],
    ['Projelere dön', 'folder', () => (window.P3 ? P3.leaveProject(() => go('projeler')) : go('projeler'))],
  ].forEach(([l, i, r]) => items.push({ g: 'Eylemler', cat: 'eylem', hay: l.toLocaleLowerCase('tr'), icon: i, label: l, sub: '', run: r }));
  try {
    const hikayeVarMi = window.ROWL_HIKAYEM_VAR ? window.ROWL_HIKAYEM_VAR() : !!localStorage.getItem('rowl-hikayem');
    if (hikayeVarMi) items.push({ g: 'Eylemler', icon: 'book', label: "Hikâyem'i aç", sub: '', run: () => A.hikayeAc?.() });
  } catch (e) { }
  window.TUR?.paletKayit?.(o => items.push({ g: 'Eylemler', icon: 'book', label: o.label, sub: '', run: o.run }));
  const w = document.createElement('div'); w.className = 'scrim';
  w.innerHTML = `<div class="fl pal" role="dialog" aria-label="Her şeyi bul"><div class="in">${ic('search', 16, 'var(--t2)')}<input placeholder="Ara: sahne:, karakter:, metin:, degisken:" aria-label="Ara"><span class="kbd">Esc</span></div><div class="list"></div><div class="ft"><span><span class="kbd">↑</span> <span class="kbd">↓</span> gez</span><span><span class="kbd">Enter</span> aç</span><span class="cap">Önek: sahne: karakter: metin: degisken:</span></div></div>`;
  document.body.append(w);
  const inp = $('input', w), list = $('.list', w); let hot = 0, shown = [];
  const hl = (t, q) => { if (!q) return esc(t); const i = t.toLocaleLowerCase('tr').indexOf(q); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<b>' + esc(t.slice(i, i + q.length)) + '</b>' + esc(t.slice(i + q.length)); };
  let extCache = { q: null, list: [] };
  const draw = () => {
    const q = inp.value.trim().toLocaleLowerCase('tr');
    if (window.ROWL && extCache.q !== inp.value) {
      extCache = { q: inp.value, list: [] };
      try {
        for (const liste of ROWL.cagir('ara', inp.value)) {
          if (!Array.isArray(liste)) continue;
          for (const it of liste) {
            if (!it || !(it.ad || it.label)) continue;
            extCache.list.push({ g: it.grup || 'Eklentiler', icon: it.ikon || 'grid', label: it.ad || it.label, sub: it.alt || '', run: () => { try { if (it.calistir) it.calistir(); } catch (e) { console.warn('Ara sonucu hatası: ' + (e && e.message ? e.message : e), e); } } });
          }
        }
      } catch (e) { }
    }
    const hepsi = items.concat(extCache.list);
    /* B1: alan önekleriyle arama (sahne:/karakter:/metin:/degisken:) */
    const mOnek = /^(sahne|karakter|metin|degisken|değişken)\s*:\s*(.*)$/i.exec(inp.value.trim());
    const onek = mOnek ? mOnek[1].toLocaleLowerCase('tr').replace('değişken', 'degisken') : '';
    const term = (mOnek ? mOnek[2] : inp.value.trim()).toLocaleLowerCase('tr');
    const basitMi = !!(window.B1BasitMi && B1BasitMi());
    const GELISMIS_ETIKET = ['Panel: Derleme', 'Panel: Sürümler', 'Panel: Ses mikseri', 'Panel: Etkinlik verisi'];
    shown = hepsi.filter(i => {
      if (basitMi && GELISMIS_ETIKET.includes(i.label)) return false;
      if (onek && i.cat && i.cat !== onek) return false;
      if (onek && !i.cat) return false;
      const hay = (i.hay || i.label.toLocaleLowerCase('tr'));
      return !term || hay.includes(term) || i.label.toLocaleLowerCase('tr').includes(term) || (i.sub || '').toLocaleLowerCase('tr').includes(term);
    });
    hot = Math.min(hot, Math.max(0, shown.length - 1)); let g = '';
    const onekSatiri = onek ? `<div class="mhead">${onek}: ile aranıyor</div>` : '';
    list.innerHTML = shown.length ? onekSatiri + shown.map((it, i) => (it.g !== g ? `<div class="mhead">${(g = it.g)}</div>` : '') + `<button class="mi ${i === hot ? 'hot' : ''}" data-i="${i}">${ic(it.icon, 14, 'var(--t2)')}<span>${hl(it.label, term)}</span><span class="k">${hl(it.sub || '', term)}</span></button>`).join('') : `<div style="padding:28px 12px;text-align:center"><div style="font-weight:500">“${esc(inp.value)}” ile eşleşen bir şey yok</div><div class="cap" style="margin-top:4px">Yazımı kontrol et ya da daha kısa bir sözcük dene. Önekle dene: sahne:, karakter:, metin:, değişken:</div></div>`; $('.mi.hot', list)?.scrollIntoView({ block: 'nearest' });
  };
  const close = () => { w.remove(); document.removeEventListener('keydown', key, true); };
  const run = i => { const it = shown[i]; close(); it && it.run(); };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowDown') { e.preventDefault(); hot = (hot + 1) % shown.length; draw(); } else if (e.key === 'ArrowUp') { e.preventDefault(); hot = (hot - 1 + shown.length) % shown.length; draw(); } else if (e.key === 'Enter') { e.preventDefault(); run(hot); } };
  document.addEventListener('keydown', key, true); inp.oninput = () => { hot = 0; draw(); };
  w.onclick = e => { if (e.target === w) close(); const b = e.target.closest('[data-i]'); if (b) run(+b.dataset.i); };
  draw(); inp.focus();
}
