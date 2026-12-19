/* Karakter: sınırsız ifade (gruplu, aranır, toplu yüklenir) ve animasyon klipleri. */
U.char = U.char || 'nuri'; U.ctab = 'ifadeler'; U.expr = null; U.eq = ''; U.eg = ''; U.cTalk = false; U.karDenAcik = !!U.karDenAcik;
const CHAR_COLORS = [['ada', 'Adaçayı'], ['gok', 'Gök'], ['kum', 'Kum'], ['gul', 'Gül'], ['lavanta', 'Lavanta'], ['zeytin', 'Zeytin'], ['toprak', 'Toprak'], ['deniz', 'Deniz']];
const KATMAN_AD4 = [['govde', 'Gövde'], ['yuz', 'Yüz'], ['kiyafet', 'Kıyafet'], ['aksesuar', 'Aksesuar']];
const ch = () => S.characters?.[U.char] || Object.values(S.characters || {})[0] || null;
function usesOf(cid, eid) { let n = 0; Object.values(S.scenes).forEach(s => s.blocks.forEach(b => { if (b.t === 'line' && b.who === cid && b.face === eid) n++; })); return n; }
function exprInsp(c) {
  const e = c.exprs.find(x => x.id === U.expr); if (!e) return `<div class="insp"><h3>İfade seç</h3><p class="cap" style="margin:0;line-height:17px">Bir ifadeye tıkla. İstediğin kadar ifade ekleyebilir, gruplara ayırabilirsin.</p></div>`;
  const groups = [...new Set(c.exprs.map(x => x.group).filter(Boolean))]; const n = usesOf(U.char, e.id);
  const kp = c.katmanParcalari || {};
  const katRows = KATMAN_AD4.map(([kat, ad]) => {
    const liste = kp[kat] || [];
    const secili = e.katmanlar?.[kat] || '';
    return `<div><span class="lab">${ad}</span><div class="a4-kat-satir"><select class="field" data-tur="katman-${kat}" onchange="exKatmanSet('${kat}',this.value)" aria-label="${ad} katmanı"><option value="">Yok</option>${liste.map(p => `<option value="${esc(p.id)}" ${p.id === secili ? 'selected' : ''}>${esc(p.ad)}</option>`).join('')}</select><button class="b sec" data-a="katParcaEkle" data-kat="${kat}" aria-label="${ad} parçası ekle">${ic('plus', 13)}</button><button class="b sec" data-a="katParcaSil" data-kat="${kat}" ${secili ? '' : 'disabled'} aria-label="${ad} parçasını kaldır">${ic('close', 13)}</button></div></div>`;
  }).join('');
  const katBolumu = `<div data-tur="ifade-katmanlar"><span class="lab">Katmanlar</span><p class="cap" style="margin:0 0 8px;line-height:17px">İfade bir ön ayardır: gövde, yüz, kıyafet ve aksesuar seçimleri oyunda üst üste çizilir. Hepsini boş bırakırsan aşağıdaki tek resim kullanılır. Artı düğmesi bu katmana resimden parça ekler.</p><div style="display:flex;flex-direction:column;gap:10px">${katRows}</div></div>`;
  return `<div class="insp"><div style="aspect-ratio:200/250;max-height:180px;align-self:center;border-radius:8px;overflow:hidden;background:var(--can)">${katmanliExprArt(U.char, e.id)}</div>
    <label><span class="lab">Ad</span><input class="field" data-tur="ifade-ad-alani" value="${esc(e.name)}" onchange="exSet('name',this.value)"></label>
    <label><span class="lab">Grup</span><input class="field" data-tur="ifade-grup-alani" list="grps" value="${esc(e.group || '')}" placeholder="Grupsuz" onchange="exSet('group',this.value)"><datalist id="grps">${groups.map(g => `<option value="${esc(g)}">`).join('')}</datalist></label>
    <div><span class="lab">Resim</span><div style="display:flex;gap:8px"><button class="b sec" data-a="exImg">${ic('image', 13)}Resmi değiştir</button></div><div class="cap" style="margin-top:6px">PNG, saydam zeminli. Katmanlı dosya da olabilir.</div></div>
    ${katBolumu}
    <div class="cap">${n ? `${n} satırda kullanılıyor` : 'Henüz hiçbir satırda kullanılmıyor'}</div>
    <div style="margin-top:auto;display:flex;gap:8px"><button class="b sec" data-a="exDup">Çoğalt</button><button class="b sec" data-a="exDel" style="color:var(--err)">Sil</button></div></div>`;
}
function animList(c) {
  return `<div style="flex:1;overflow:auto;padding:4px 12px 12px">${c.anims.map(a => `<div class="cliprow ${U.clip === a.id ? 'on' : ''}" data-a="clipSel" data-k="${a.id}">
    <span style="width:34px;height:34px;border-radius:7px;background:var(--can);display:flex;align-items:center;justify-content:center;color:var(--t3);flex:none">${ic(a.tracks[0] ? TRACK[a.tracks[0].t][0] : 'speed', 15)}</span>
    <span style="flex:1;min-width:0"><span style="display:block;font-weight:500">${esc(a.name)}</span><span class="cap">${esc(WHEN[a.when])}${a.when === 'rastgele' ? `, ${a.min} ila ${a.max} sn` : ''}, ${a.tracks.length} iz, ${a.len} kare, ${a.fps} fps${a.sayfa?.src ? ', sayfa animasyonu' : ''}${a.loop ? ', döngü' : ''}</span></span>
    <button class="sw ${a.off ? '' : 'on'}" role="switch" aria-checked="${!a.off}" aria-label="Açık" data-a="clipOn" data-k="${a.id}"></button>
    <button class="b sec" data-a="clipEdit" data-k="${a.id}">${ic('edit', 13)}Düzenle</button></div>`).join('') || '<div class="cap" style="padding:20px 4px">Henüz animasyon yok.</div>'}</div>`;
}
SAYFA.karakter = {
  ad: 'Karakter düzenleyici',
  ikon: 'person',
  ciz() {
    const g = karakterGovde(true);
    return `<div class="pg pg-karakter${U.karDenAcik ? ' kar-den-acik' : ''}">${g.list}${g.ana}${g.sag}</div>`;
  },
  sonra(kok) { karakterSonra(kok); },
};
function karakterGovde(panel) {
  const c = ch(); if (c && !(c.exprs || []).some(e => e.id === U.expr)) U.expr = c.exprs?.[0]?.id || null;
  const list = `<aside class="isl left pg-sol"><div class="pg-sol-liste" style="padding:8px;flex:1;overflow:auto">${Object.entries(S.characters || {}).map(([id, x]) => `<button class="row ${U.char === id ? 'on' : ''}" style="padding-left:8px;min-height:44px" data-a="caPick" data-c="${id}"><span style="width:28px;height:28px;border-radius:14px;overflow:hidden;background:var(--rai);flex:none;display:flex;align-items:center;justify-content:center;color:var(--t3)">${x.exprs?.length ? exprArt(id, x.exprs[0].id, '', { bg: true }) : ic('person', 14)}</span><span class="char-dot" style="background:${typeof charColorCss === 'function' && charColorCss(x.color) || 'var(--acc-t)'}" aria-hidden="true"></span><span style="display:flex;flex-direction:column;flex:1"><span class="char-name">${esc(x.name)}</span><span class="cap" style="${x.exprs?.length ? '' : 'color:var(--warn)'}">${x.exprs?.length ? `${x.exprs.length} ifade, ${(x.anims || []).length} animasyon` : 'İfade yok'}</span></span></button>`).join('')}</div>
    ${c ? `<div class="leftfoot"><button class="b sec" style="width:100%" data-a="caNew" data-tur="karakter-yeni">${ic('plus', 13)}Yeni karakter</button></div>` : ''}</aside>`;
  if (!c) {
    return {
      list,
      ana: `<main class="isl mid${panel ? ' pg-ana' : ''}" id="cmain"><div class="dk-empty">${ic('person', 30, 'var(--t3)')}<div style="font-weight:500;color:var(--t1)">Henüz karakter yok</div><p>Hikâyende konuşacak birini ekle. Ekledikten sonra Yaz kipinde satırına atayabilirsin.</p><button class="b pri" data-a="caNew" data-tur="karakter-yeni">${ic('plus', 13)}Yeni karakter</button></div></main>`,
      sag: `<div class="right kar-sag${panel ? ' pg-sag' : ''}"><section class="isl" style="flex:none;display:flex;flex-direction:column"><div class="insp"><h3>Karakterler</h3><p class="cap" style="margin:0;line-height:17px">Henüz karakter yok. Yeni karakter oluşturarak başla; ifadelerini sonra eklersin.</p></div></section></div>`,
    };
  }
  const q = U.eq.toLocaleLowerCase('tr'); const groups = [...new Set(c.exprs.map(e => e.group || 'Grupsuz'))];
  const shown = c.exprs.filter(e => (!q || e.name.toLocaleLowerCase('tr').includes(q)) && (!U.eg || (e.group || 'Grupsuz') === U.eg));
  const preview = `<div class="cstage" style="flex:none;height:min(42vh,360px)">${c.exprs.length ? `<div style="position:absolute;left:50%;bottom:0;height:96%;aspect-ratio:200/250;transform:translateX(-50%)">${animHtml(U.char, U.expr, { talk: U.cTalk })}</div>` : `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--t2)">${ic('person', 30)}<div style="font-weight:500;color:var(--t1)">${esc(c.name)} için ifade yok</div><div class="cap">Resimleri buraya sürükle ya da aşağıdan ekle. Her resim bir ifade olur.</div></div>`}
    <div style="position:absolute;left:12px;top:10px;display:flex;gap:6px"><span class="cap">Canlı önizleme</span></div>
    ${c.exprs.length ? `<div class="seg" style="position:absolute;right:10px;top:8px"><button class="${U.cTalk ? '' : 'on'}" data-a="caTalk" data-v="0">Boşta</button><button class="${U.cTalk ? 'on' : ''}" data-a="caTalk" data-v="1">Konuşurken</button></div>` : ''}</div>`;
  const exprTab = `<div class="etools"><div class="search" style="margin:0;width:200px">${ic('search', 13)}<input placeholder="İfade ara" value="${esc(U.eq)}" data-keep="eq" oninput="U.eq=this.value;render()" aria-label="İfade ara"></div>
      <div class="chipsx pg-sec">${['', ...groups].map(g => `<button class="chip ${U.eg === g ? 'on' : ''}" data-a="caGrp" data-g="${esc(g)}">${g ? esc(g) : 'Tümü'}<span class="num" style="opacity:.6">${g ? c.exprs.filter(e => (e.group || 'Grupsuz') === g).length : c.exprs.length}</span></button>`).join('')}</div><button type="button" class="ib pg-more" data-a="pgKarakterMenu" aria-label="Diğer araçlar" aria-haspopup="menu">${ic('more', 15)}</button>
      <button class="b pri" data-a="exAdd" style="margin-left:auto">${ic('plus', 13)}İfade ekle</button></div>
    <div class="egrid" id="egrid">${shown.map(e => `<button class="ecard ${U.expr === e.id ? 'on' : ''}" data-a="exSel" data-e="${e.id}"><div class="im" style="aspect-ratio:200/250;background:var(--can)">${katmanliExprArt(U.char, e.id)}</div><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:${U.expr === e.id ? 500 : 400}">${esc(e.name)}</span></button>`).join('')}${c.exprs.length && !shown.length ? '<div class="cap" style="grid-column:1/-1;padding:16px 0">Eşleşen ifade yok</div>' : ''}</div>`;
  const animTab = `<div class="etools"><span class="cap" style="line-height:17px;max-width:520px">Her klip ne zaman oynayacağını kendisi bilir. Konuşma, göz kırpma, nefes ya da kendi yaptığın herhangi bir hareket.</span><button class="b pri" data-a="clipNew" style="margin-left:auto">${ic('plus', 13)}Yeni animasyon</button></div>${animList(c)}`;
  const mid = `<div class="canvtop karakter-canvtop"><div class="crumb">${panel ? '' : `<button type="button" class="ib show-sm karakter-back" data-a="caExit" aria-label="Düzenleyiciye dön">${ic('back', 16)}</button>`}${ic('person', 14)}<input class="field karakter-ad-input" data-tur="karakter-ad" value="${esc(c.name)}" style="width:150px;height:28px" aria-label="Karakter adı" onchange="caSetName(this.value)"><input class="field cap karakter-rol-input" data-a="caRole" value="${esc(c.role || '')}" style="width:124px;height:28px" placeholder="Rol" aria-label="Rol" oninput="caRoleSet(this)"><span class="karakter-renkler" role="group" aria-label="Renk">${CHAR_COLORS.map(([k, lab]) => `<button type="button" class="ca-color-swatch ${c.color === k ? 'on' : ''}" data-a="caColor" data-c="${k}" data-tip="${esc(lab)}" aria-label="${esc(lab)}" aria-pressed="${c.color === k}" style="background:var(--kc-${k})"></button>`).join('')}</span><button type="button" class="ib karakter-menu-btn" data-a="caMenu" data-c="${U.char}" data-tur="karakter-menu" data-tip="Karakter işlemleri" aria-label="Karakter işlemleri">${ic('more', 16)}</button></div><button class="b sec show-sm karakter-yeni-btn" data-a="caNew" data-tur="karakter-yeni" aria-label="Yeni karakter">${ic('plus', 13)}<span class="karakter-yeni-txt">Yeni karakter</span></button><button class="b sec show-sm karakter-den-btn" data-a="caDenetci" data-tur="karakter-denetcisi" aria-pressed="${!!U.karDenAcik}" aria-label="Karakter denetçisi">${ic('edit', 13)}<span>Düzenle</span></button><div class="seg karakter-seg"><button class="${U.ctab === 'ifadeler' ? 'on' : ''}" data-a="caTab" data-t="ifadeler">İfadeler <span class="num" style="opacity:.6">${c.exprs.length}</span></button><button class="${U.ctab === 'anim' ? 'on' : ''}" data-a="caTab" data-t="anim">Animasyonlar <span class="num" style="opacity:.6">${c.anims.length}</span></button></div></div>
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;padding:12px 12px 0" id="cmid">${preview}<div style="flex:1;min-height:0;display:flex;flex-direction:column">${U.ctab === 'ifadeler' ? exprTab : animTab}</div></div>
    <div class="drop" id="drop">Bırak, her resim bir ifade olsun</div><input type="file" id="exfile" accept="image/*" multiple hidden onchange="exFiles(this.files)"><input type="file" id="exone" accept="image/*" hidden onchange="exReplace(this.files)"><input type="file" id="katfile" accept="image/*" hidden onchange="katParcaFiles(this.files)">`;
  const insp = U.ctab === 'ifadeler' ? exprInsp(c) : clipInsp(c);
  const seciliCharId = (S.characters && S.characters[U.char]) ? U.char : (Object.entries(S.characters || {}).find(([, x]) => x === c)?.[0] || U.char);
  const karEk = window.ROWL ? ROWL.cagir('karakterDenetci', seciliCharId).filter(x => typeof x === 'string' && x).join('') : '';
  return {
    list,
    ana: `<main class="isl mid${panel ? ' pg-ana' : ''}" id="cmain">${mid}</main>`,
    sag: `<div class="right kar-sag${panel ? ' pg-sag' : ''}"><section class="isl" style="flex:none;display:flex;flex-direction:column">${insp}</section>${karEk ? `<section class="isl a4-kar-den" style="flex:none;display:flex;flex-direction:column">${karEk}</section>` : ''}</div>`,
  };
}
function karakterSonra(kok) {
  const root = kok && kok.querySelector ? kok : document;
  const m = root.querySelector('#cmain') || $('#cmain'); if (!m || m._bagli) return; m._bagli = true;
  const c = ch(); let dc = 0;
  const drop = root.querySelector('#drop');
  m.addEventListener('dragenter', e => { if (U.ctab !== 'ifadeler') return; e.preventDefault(); dc++; drop?.classList.add('on'); });
  m.addEventListener('dragover', e => e.preventDefault());
  m.addEventListener('dragleave', () => { if (--dc <= 0) { dc = 0; drop?.classList.remove('on'); } });
  m.addEventListener('drop', e => { e.preventDefault(); dc = 0; drop?.classList.remove('on'); if (U.ctab === 'ifadeler') exFiles(e.dataTransfer.files); });
  (root.querySelector('#egrid') || $('#egrid'))?.addEventListener('dblclick', e => { const b = e.target.closest('.ecard'); if (!b || !c) return; const x = c.exprs.find(y => y.id === b.dataset.e); if (x) renameInline(b.querySelector('span'), x.name, v => mut('Ad', () => { x.name = v; })); });
  if (kok) kok._bagli = true;
}
V.karakter = app => {
  const g = karakterGovde(false);
  app.innerHTML = `<header class="top"><div class="l"><button class="b ghost karakter-geridon" data-a="caExit">${ic('back', 14)}<span>Düzenleyiciye dön</span></button></div>${topNavHtml('karakter')}<div class="r">${typeof panelYardimBtn === 'function' ? panelYardimBtn('karakter') : ''}<button class="ib" data-a="moreMenu" aria-label="Diğer">${ic('more', 16)}</button></div></header>
    <div class="work${U.karDenAcik ? ' kar-den-acik' : ''}">${g.list}${g.ana}${g.sag}</div>`;
  karakterSonra(app);
};
function clipInsp(c) {
  const a = c.anims.find(x => x.id === U.clip) || c.anims[0]; if (!a) return `<div class="insp"><h3>Animasyon yok</h3><p class="cap" style="margin:0">Yeni animasyon oluştur.</p></div>`; U.clip = a.id;
  return `<div class="insp"><div><h3>${esc(a.name)}</h3><div class="cap" style="margin-top:2px">${a.tracks.length} iz, ${(a.len / a.fps).toFixed(1).replace('.', ',')} sn</div></div>
    <label><span class="lab">Ne zaman oynar</span><select class="field" onchange="clipSet('when',this.value)">${Object.entries(WHEN).map(([k, v]) => `<option value="${k}" ${a.when === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    ${a.when === 'elle' ? '<div class="cap" style="margin-top:-8px;line-height:17px">Yaz kipinde bir satırın denetçisinden seçilince oynar.</div>' : ''}
    <div><span class="lab">İzler</span>${a.tracks.map(t => `<div class="row" style="padding-left:8px;cursor:default">${ic(TRACK[t.t][0], 13, 'var(--t3)')}<span style="flex:1">${esc(t.name)}</span><span class="cap num">${t.keys.length} ana kare</span></div>`).join('')}</div>
    <button class="b pri" data-a="clipEdit" data-k="${a.id}" style="margin-top:auto">${ic('edit', 13)}Zaman çizelgesinde aç</button></div>`;
}
function exSet(k, v) { const e = ch().exprs.find(x => x.id === U.expr); mut('İfade', () => { e[k] = v.trim(); }); }
function exFiles(files) {
  const fs = [...files].filter(f => f.type.startsWith('image/')); if (!fs.length) { toast('Yalnız resim dosyaları ifade olabilir'); return; }
  const c = ch(); let last;
  mut('İfade ekle', () => { fs.forEach(f => { const e = { id: nid('e'), name: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), url: URL.createObjectURL(f), group: U.eg && U.eg !== 'Grupsuz' ? U.eg : 'Yeni' }; c.exprs.push(e); last = e; }); c.missing = false; U.expr = last.id; });
  toast(fs.length === 1 ? `${last.name} ifadesi eklendi` : `${fs.length} ifade eklendi`);
}
function exReplace(files) { const f = files[0]; if (!f) return; const e = ch().exprs.find(x => x.id === U.expr); mut('Resim', () => { e.url = URL.createObjectURL(f); }); }
let katSecimKat = 'govde';
function exKatmanSet(kat, v) {
  const c = ch(); const e = c?.exprs.find(x => x.id === U.expr); if (!e) return;
  mut('İfade katmanı', () => {
    if (!e.katmanlar || typeof e.katmanlar !== 'object') e.katmanlar = { govde: '', yuz: '', kiyafet: '', aksesuar: '' };
    e.katmanlar[kat] = v || '';
  });
}
function katParcaFiles(files) {
  const f = [...(files || [])].find(x => x.type.startsWith('image/'));
  if (!f) { toast('Yalnız resim dosyaları katman parçası olabilir'); return; }
  const c = ch(); if (!c) return;
  const e = c.exprs.find(x => x.id === U.expr);
  const p = { id: nid('kp'), ad: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), url: URL.createObjectURL(f) };
  const kat = katSecimKat || 'govde';
  mut('Katman parçası', () => {
    if (!c.katmanParcalari || typeof c.katmanParcalari !== 'object') c.katmanParcalari = { govde: [], yuz: [], kiyafet: [], aksesuar: [] };
    KATMAN_AD4.forEach(([k]) => { if (!Array.isArray(c.katmanParcalari[k])) c.katmanParcalari[k] = []; });
    c.katmanParcalari[kat].push(p);
    if (e) {
      if (!e.katmanlar || typeof e.katmanlar !== 'object') e.katmanlar = { govde: '', yuz: '', kiyafet: '', aksesuar: '' };
      e.katmanlar[kat] = p.id;
    }
  });
  toast(`${p.ad} parçası eklendi ve bu ifadede seçildi`);
}
A.katParcaEkle = el => { katSecimKat = el.dataset.kat || 'govde'; $('#katfile')?.click(); };
A.katParcaSil = async el => {
  const kat = el.dataset.kat;
  const c = ch(); const e = c?.exprs.find(x => x.id === U.expr);
  const pid = e?.katmanlar?.[kat];
  if (!c || !pid) return;
  const parca = (c.katmanParcalari?.[kat] || []).find(p => p.id === pid);
  const baskasinda = (c.exprs || []).filter(x => x !== e && x.katmanlar?.[kat] === pid).length;
  if (baskasinda && !(await confirmDlg({ title: `${parca?.ad || 'Parça'} silinsin mi?`, body: `${baskasinda} başka ifade de bu parçayı kullanıyor; o ifadelerde katman boşalır. Ctrl Z ile geri alabilirsin.`, ok: 'Sil', danger: true }))) return;
  const before = snap();
  mut('Katman parçası sil', () => { c.katmanParcalari[kat] = (c.katmanParcalari[kat] || []).filter(p => p.id !== pid); (c.exprs || []).forEach(x => { if (x.katmanlar) x.katmanlar[kat] = ''; }); });
  toast(`${parca?.ad || 'Parça'} silindi`, () => { restore(before); render(); });
};
A.exAdd = el => menu(el, [{ label: 'Resimlerden ekle', icon: 'image', k: 'Çoklu seçim', run: () => $('#exfile').click() }, { label: 'Seçili ifadeyi çoğalt', icon: 'plus', disabled: !U.expr, run: A.exDup }]);
A.exImg = () => $('#exone').click();
A.exSel = el => { U.expr = el.dataset.e; render(); };
A.exDup = () => { const c = ch(); const e = c.exprs.find(x => x.id === U.expr); const n = { ...e, id: nid('e'), name: e.name + ' 2' }; mut('Çoğalt', () => { c.exprs.splice(c.exprs.indexOf(e) + 1, 0, n); U.expr = n.id; }); };
A.exDel = async () => { const c = ch(); const e = c.exprs.find(x => x.id === U.expr); const n = usesOf(U.char, e.id);
  if (n && !(await confirmDlg({ title: `${e.name} silinsin mi?`, body: `${n} satır bu ifadeyi kullanıyor; o satırlar ilk ifadeye döner. Ctrl Z ile geri alabilirsin.`, ok: 'Sil', danger: true }))) return;
  const before = snap(); mut('İfade sil', () => { c.exprs = c.exprs.filter(x => x !== e); U.expr = c.exprs[0]?.id; }); toast(`${e.name} silindi`, () => { restore(before); U.expr = e.id; render(); }); };
A.caGrp = el => { U.eg = el.dataset.g; render(); };
A.pgKarakterMenu = el => { const c = ch(); if (!c) return; const groups = [...new Set(c.exprs.map(e => e.group || 'Grupsuz'))]; menu(el, [{ head: 'İfade grubu' }, { label: 'Tümü', icon: 'grid', checked: !U.eg, run: () => { U.eg = ''; render(); } }, ...groups.map(g => ({ label: g, icon: 'folder', checked: U.eg === g, run: () => { U.eg = g; render(); } }))]); };
A.caTab = el => { U.ctab = el.dataset.t; render(); };
A.caDenetci = () => { U.karDenAcik = !U.karDenAcik; render(); };
A.caTalk = el => { U.cTalk = el.dataset.v === '1'; render(); };
A.caPick = el => { U.char = el.dataset.c; U.expr = null; U.clip = null; U.eg = ''; render(); };
function caSetName(v) {
  const c = ch(); const ad = String(v ?? '').trim();
  if (!c || !ad || ad === c.name) { render(); return; }
  mut('Karakter adı', () => { c.name = ad; });
}
function caRoleSet(inp) {
  const el = inp && inp.tagName === 'INPUT' ? inp : null;
  const v = el ? el.value : String(inp ?? '');
  const c = ch();
  if (!c || c.role === v) return;
  if (el && !el._h) { H.past.push(snap()); H.fut = []; H.futMeta = []; el._h = 1; }
  c.role = v;
  U.dirty = true; U.unsaved = true; U.unsavedCount = (U.unsavedCount || 0) + 1;
  const sv = $('#saved'); if (sv) sv.textContent = 'Kaydediliyor';
  savedSoon();
  window._rowlKurtarmaYaz?.();
}
A.caRole = (el, e) => {
  if (e && e.type && e.type !== 'input' && e.type !== 'change') return;
  caRoleSet(el);
};
document.addEventListener('input', e => {
  const el = e.target.closest?.('[data-a="caRole"]');
  if (el && A.caRole) A.caRole(el, e);
});
document.addEventListener('change', e => {
  const el = e.target.closest?.('[data-a="caRole"]');
  if (el && A.caRole) A.caRole(el, e);
});
A.caColor = el => {
  const c = ch(); const col = el.dataset.c;
  if (!c || !col || c.color === col) return;
  mut('Karakter rengi', () => { c.color = col; });
};
function askCharName(id) {
  const inp = $('[data-tur="karakter-ad"]');
  if (inp && U.char === id) { inp.focus(); inp.select(); return; }
  const el = $(`[data-a="caPick"][data-c="${id}"] .char-name`);
  const c = S.characters?.[id];
  if (el && c) renameInline(el, c.name, v => mut('Karakter adı', () => { c.name = v; }));
}
A.caNew = () => { const id = nid('c'); mut('Karakter', () => { S.characters[id] = { name: 'Yeni karakter', role: '', exprs: [], anims: [] }; U.char = id; U.expr = null; U.ctab = 'ifadeler'; }); askCharName(id); toast('Yeni karakter eklendi. Resimlerini sürükleyip bırak.'); };
/* B-4: karakter yeniden adlandır / çoğalt / sil (satırlarda kullanılıyorsa onaylı; o satırlar anlatıma döner) */
function karakterSatirSayisi(cid) { let n = 0; Object.values(S.scenes).forEach(sc => (sc.blocks || []).forEach(b => { if (b.t === 'line' && b.who === cid) n++; })); return n; }
function karakterAdDegistir(cid) {
  const c = S.characters[cid]; if (!c) return;
  if ($(`[data-a="caPick"][data-c="${cid}"] .char-name`) || $('[data-tur="karakter-ad"]')) { if (U.char !== cid) { U.char = cid; U.expr = null; render(); } setTimeout(() => askCharName(cid), 30); return; }
  U.char = cid; sayfaAc('karakter'); setTimeout(() => askCharName(cid), 80);
}
function karakterCogalt(cid) {
  const c = S.characters[cid]; if (!c) return;
  const id = nid('c'); const kopya = JSON.parse(JSON.stringify(c)); kopya.name = c.name + ' 2';
  (kopya.exprs || []).forEach(e => { e.id = nid('e'); });
  (kopya.anims || []).forEach(a => { a.id = nid('k'); });
  mut('Karakteri çoğalt', () => { S.characters[id] = kopya; U.char = id; U.expr = kopya.exprs?.[0]?.id || null; });
  toast(`${kopya.name} oluşturuldu`);
}
async function karakterSil(cid) {
  const c = S.characters[cid]; if (!c) return;
  const n = karakterSatirSayisi(cid);
  const ok = await confirmDlg({ title: `${c.name} silinsin mi?`, body: n ? `${c.name} ${n} satırda konuşuyor. Bu satırların yazısı kalır, yalnız konuşan olmadan anlatım satırına dönüşür. Ctrl Z ile geri alabilirsin.` : 'Hiçbir satırda kullanılmıyor. Ctrl Z ile geri alabilirsin.', ok: 'Karakteri sil', danger: true });
  if (!ok) return;
  mut('Karakter sil', () => {
    Object.values(S.scenes).forEach(sc => (sc.blocks || []).forEach(b => {
      if (b.t === 'line' && b.who === cid) { b.t = 'narr'; delete b.who; delete b.face; delete b.pos; delete b.anim; }
      if (Array.isArray(b.effects)) b.effects = b.effects.filter(fx => !(fx && fx.t === 'ifade' && fx.char === cid));
    }));
    S.assets = S.assets.filter(a => !(a.kind === 'char' && a.char === cid));
    delete S.characters[cid];
    if (U.char === cid) { U.char = Object.keys(S.characters)[0] || ''; U.expr = null; U.clip = null; }
  });
  toast(n ? `${c.name} silindi, ${n} satır anlatıma döndü` : `${c.name} silindi`, () => A.undo());
}
function karakterMenuItems(cid) {
  return [
    { label: 'Yeniden adlandır', icon: 'edit', run: () => karakterAdDegistir(cid) },
    { label: 'Çoğalt', icon: 'plus', run: () => karakterCogalt(cid) },
    '-',
    { label: 'Sil', icon: 'trash', danger: true, run: () => karakterSil(cid) },
  ];
}
A.caMenu = (el, e) => { if (e) e.stopPropagation(); menu(el, karakterMenuItems(el.dataset.c || U.char)); };
document.addEventListener('contextmenu', e => {
  const r = e.target.closest && e.target.closest('[data-a="caPick"][data-c]'); if (!r) return;
  e.preventDefault(); menu(null, [{ head: S.characters[r.dataset.c]?.name || 'Karakter' }, ...karakterMenuItems(r.dataset.c)], { x: e.clientX, y: e.clientY });
});
A.caExit = () => go(U.back && !['karakter', 'onizleme', 'animasyon'].includes(U.back) ? U.back : 'yaz');
A.clipSel = (el, e) => { if (e.target.closest('button')) return; U.clip = el.dataset.k; render(); };
A.clipOn = (el, e) => { e.stopPropagation(); const a = ch().anims.find(x => x.id === el.dataset.k); mut('Aç kapa', () => { a.off = !a.off; }); };
A.clipEdit = (el, e) => { e?.stopPropagation(); U.clip = el.dataset.k; U.animOwner = { k: 'char', id: U.char }; U.animBack = 'karakter'; sayfaAc('animasyon'); };
function clipSet(k, v) { const a = ch().anims.find(x => x.id === U.clip); mut('Klip', () => { a[k] = v; if (k === 'when' && v === 'rastgele') { a.min ??= 3; a.max ??= 5; } }); }
A.clipNew = el => {
  const c = ch(); const mk = (name, when, fps, len, loop, tracks) => { const a = { id: nid('k'), name, when, fps, len, loop, tracks }; mut('Animasyon', () => { c.anims.push(a); U.clip = a.id; }); U.animOwner = { k: 'char', id: U.char }; U.animBack = 'karakter'; sayfaAc('animasyon'); };
  menu(el, [{ head: 'Yeni animasyon' }, { label: 'Boş klip', icon: 'plus', run: () => mk('Yeni animasyon', 'elle', 24, 24, false, []) },
    { label: 'Resimlerden kare kare', icon: 'image', k: 'Resimleri seç', run: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.onchange = () => { const fs = [...i.files]; if (!fs.length) return; mk('Kare kare', 'elle', 12, fs.length, true, [{ id: nid('t'), t: 'kare', name: 'Kareler', keys: fs.map((f, n) => ({ f: n, src: 'url:' + URL.createObjectURL(f) })) }]); }; i.click(); } },
    { label: 'Konuşma (ağız kareleri)', icon: 'talk', run: () => mk('Konuşma 2', 'konusurken', 10, 6, true, [{ id: nid('t'), t: 'kare', name: 'Ağız', keys: [{ f: 0, src: 'ifade' }, { f: 2, src: 'agiz2' }, { f: 4, src: 'agiz1' }] }]) },
    { label: 'Hareket (ana karelerle)', icon: 'fit', run: () => mk('Hareket', 'elle', 24, 24, false, [{ id: nid('t'), t: 'konumy', name: 'Konum Y', keys: [{ f: 0, v: 0 }, { f: 12, v: -3 }, { f: 24, v: 0 }] }]) }]);
};
