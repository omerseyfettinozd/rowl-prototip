/* Yaz kipi: sahneyi metin olarak yazmak. */
const LINE_FX = {
  sarsinti: ['sliders', 'Sarsıntı', 'Ekranı kısa süre sallar'],
  bekle: ['wait', 'Bekle', 'Metin akışını duraklatır'],
  ses: ['sound', 'Ses çal', 'Satırda ses efekti oynatır'],
  ifade: ['person', 'İfade değiştir', 'Satır içinde yüz ifadesi değiştirir'],
};
const LINE_FX_DEF = {
  sarsinti: { power: 40, dur: 0.4, at: 'bas' },
  bekle: { dur: 1.0, skip: true },
  ses: { asset: '', vol: 80, at: 'bas' },
  ifade: { char: 'nuri', face: '', at: 'orta' },
};
U.fxFold = U.fxFold || {};

function blockHtml(b) {
  const on = U.sel.k === 'block' && U.sel.id === b.id ? 'on' : '';
  const fxBadge = b.effects?.length ? `<span class="blk-fx-tag">${ic('sliders', 11)}${b.effects.length} efekt</span>` : '';
  if (b.t === 'narr') return `<div class="blk narr ${on}" data-a="selBlock" data-b="${b.id}">${fxBadge ? `<div class="blk-meta">${fxBadge}</div>` : ''}<div class="tx" contenteditable="true" spellcheck="false" data-keep="t${b.id}" data-ph="Anlatım yaz" oninput="editText('${b.id}',this)">${esc(b.text)}</div></div>`;
  if (b.t === 'line') {
    const c = S.characters[b.who];
    const ex = c?.exprs?.find(e => e.id === b.face) || c?.exprs?.[0];
    const animAd = b.anim ? (c?.anims?.find(a => a.id === b.anim)?.name || '') : '';
    const fTxt = [ex?.name || '', animAd].filter(Boolean).join(', ');
    const whoHtml = c ? esc(c.name) : `<button type="button" class="who-pick" data-a="whoPick" data-b="${b.id}">Konuşan seç</button>`;
    return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"><div class="who">${whoHtml}${fTxt ? `<span class="f">${esc(fTxt)}</span>` : ''}${fxBadge}</div><div class="tx" contenteditable="true" spellcheck="false" data-keep="t${b.id}" data-ph="Ne söylüyor?" oninput="editText('${b.id}',this)">${esc(b.text)}</div></div>`;
  }
  if (b.t === 'choice') { const [, bSid] = blockById(b.id); const ilkSecimMi = (S.scenes[bSid]?.blocks || []).find(x => x.t === 'choice')?.id === b.id; return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"${ilkSecimMi ? ' data-tur="secim-blok"' : ''}><div class="chlab">${ic('choice', 13)}Oyuncu seçer</div><div class="chs">${b.options.map((o, i) => `<div class="ch"><div class="tx" contenteditable="true" spellcheck="false" data-keep="o${b.id}_${i}" data-ph="Seçenek" oninput="editOpt('${b.id}',${i},this)">${esc(o.text)}</div><button class="to ${S.scenes[o.to] ? '' : 'none'}" data-a="pickTarget" data-b="${b.id}" data-i="${i}" ${i === 0 ? 'data-tur="secenek-hedef"' : ''} data-tip="Nereye gider">${S.scenes[o.to] ? esc(S.scenes[o.to].title) : 'Bağlanmadı'}</button></div>`).join('')}<div class="ch"><button class="b ghost" style="color:var(--t2);padding-left:0" data-a="addOpt" data-b="${b.id}" data-tur="secenek-ekle">${ic('plus', 13)}Seçenek ekle</button></div></div></div>`; }
  if (b.t === 'jump') return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"><div class="chlab">${ic('jump', 13)}Sahneye git<button class="to" style="margin-left:6px" data-a="pickJump" data-b="${b.id}">${esc(S.scenes[b.to]?.title || 'Seç')}</button></div></div>`;
  if (b.t === 'cond') { const vn = S.vars.find(v => v.id === b.var)?.name || b.var || 'Değişken seçilmedi'; return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"><div class="chlab">${ic('cond', 13)}Koşul<span class="to" style="margin-left:6px">${esc(vn)}</span></div><div class="tx" contenteditable="true" spellcheck="false" data-keep="t${b.id}" data-ph="Koşul açıklaması" oninput="editText('${b.id}',this)">${esc(b.text || '')}</div></div>`; }
  return '';
}
function editText(id, el) {
  const [b] = blockById(id); if (!b) return;
  if (!el._h) { H.past.push(snap()); H.fut = []; el._h = 1; }
  b.text = el.textContent; U.dirty = true; $('#saved') && ($('#saved').textContent = 'Kaydediliyor'); savedSoon();
  const pv = $('.pvbox');
  if (pv && selBlockInScene()?.id === id) pv.innerHTML = b.t === 'line' ? `<b>${esc(S.characters[b.who]?.name || '')}</b><br>${esc(b.text)}` : `<i>${esc(b.text)}</i>`;
}
function editOpt(id, i, el) { const [b] = blockById(id); if (!el._h) { H.past.push(snap()); H.fut = []; el._h = 1; } b.options[i].text = el.textContent; savedSoon(); }
A.selBlock = (el, e) => { const id = el.dataset.b; U.pvStep = null; const keep = e.target.closest('[data-keep]'); const blurYaz = () => { const ae = document.activeElement; if (!keep && ae && (ae.id === 'nl' || ae.tagName === 'TEXTAREA' || (ae.isContentEditable && ae.closest('.doc')))) ae.blur(); }; if (U.sel.id === id) { blurYaz(); if (keep) keep.focus(); return; } U.sel = { k: 'block', id }; $$('.blk.on').forEach(x => x.classList.remove('on')); el.classList.add('on'); refreshRight(); if (keep) keep.focus(); else blurYaz(); };
function refreshRight() { if (window.DOCK) { DOCK.refresh(['onizleme', 'denetci', 'gecmis']); return; } const r = $('.right'); if (!r) return; const tmp = document.createElement('div'); tmp.innerHTML = `<div class="right">${previewCard()}<section class="isl" style="flex:1;min-height:0;display:flex;flex-direction:column">${inspector()}</section></div>`; r.replaceWith(tmp.firstChild); }
A.pickTarget = (el, e) => { e.stopPropagation(); const [b] = blockById(el.dataset.b); const i = +el.dataset.i; menu(el, [{ head: 'Nereye gider' }, ...Object.entries(S.scenes).map(([id, s]) => ({ label: s.title, icon: 'image', run: () => mut('Hedef', () => { b.options[i].to = id; }) })), '-', { label: 'Yeni sahne oluştur', icon: 'plus', run: () => { const id = nid('s'); mut('Yeni sahne', () => { S.scenes[id] = { title: b.options[i].text.slice(0, 28) || 'Yeni sahne', bg: 'cliff', x: 600, y: 520, blocks: [{ id: nid('b'), t: 'narr', text: '' }] }; S.chapters[0].scenes.push(id); b.options[i].to = id; }); } }]); };
A.pickJump = (el, e) => { e.stopPropagation(); const [b] = blockById(el.dataset.b); menu(el, Object.entries(S.scenes).map(([id, s]) => ({ label: s.title, icon: 'image', run: () => mut('Hedef', () => { b.to = id; }) }))); };
A.addOpt = (el, e) => { e.stopPropagation(); const [b] = blockById(el.dataset.b); mut('Seçenek', () => b.options.push({ text: '', to: null })); };
A.goScene = el => { U.scene = el.dataset.s; const l = lastLine(U.scene); U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: U.scene }; render(); };

const SLASH = [['line', 'Konuşma', 'talk', 'Enter'], ['narr', 'Anlatım', 'book'], ['choice', 'Seçim', 'choice'], ['jump', 'Sahneye git', 'jump'], '-', ['bg', 'Arka plan', 'image'], ['music', 'Müzik', 'music']];
function addBlock(t, text = '', afterSelected = false) {
  const s = scene(); const prev = [...s.blocks].reverse().find(b => b.t === 'line');
  let b;
  if (t === 'line') {
    const ilkKarakter = Object.keys(S.characters || {})[0] || '';
    const who = prev?.who && S.characters[prev.who] ? prev.who : ilkKarakter;
    b = { id: nid('b'), t, who, face: (who && prev?.who === who ? prev?.face : '') || S.characters[who]?.exprs[0]?.id || '', pos: prev?.pos || 'orta', text };
  }
  else if (t === 'narr') b = { id: nid('b'), t, text };
  else if (t === 'choice') b = { id: nid('b'), t, options: [{ text: '', to: null }, { text: '', to: null }] };
  else if (t === 'jump') b = { id: nid('b'), t, to: null };
  else if (t === 'cond') b = { id: nid('b'), t, var: S.vars[0]?.id || '', text };
  else { toast(t === 'bg' ? 'Arka planı sağdaki sahne ayarlarından seç' : 'Müziği sağdaki sahne ayarlarından seç'); U.sel = { k: 'scene', id: U.scene }; render(); return; }
  let at;
  if (afterSelected && U.sel.k === 'block') {
    const idx = s.blocks.findIndex(x => x.id === U.sel.id);
    at = idx >= 0 ? idx + 1 : s.blocks.length;
  } else {
    const last = s.blocks[s.blocks.length - 1];
    at = last && last.t === 'choice' ? s.blocks.length - 1 : s.blocks.length;
  }
  mut('Blok: ' + (KIND[t]?.[1] || t), () => { s.blocks.splice(at, 0, b); U.sel = { k: 'block', id: b.id }; });
  const e = $(`[data-keep="t${b.id}"]`) || $(`[data-keep="o${b.id}_0"]`); if (e) e.focus();
}
function nlKey(e, inp) {
  if (e.key === '/' && !inp.value) { e.preventDefault(); menu(inp, SLASH.map(x => x === '-' ? '-' : { label: x[1], icon: x[2], k: x[3], run: () => addBlock(x[0]) }), { hot: 0, onEsc: () => inp.focus() }); }
  else if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); const v = inp.value; inp.value = ''; addBlock(Object.keys(S.characters || {}).length ? 'line' : 'narr', v); setTimeout(() => $('#nl')?.focus()); }
}
function titleEdit(el) { if (!el._h) { H.past.push(snap()); el._h = 1; } scene().title = el.textContent; savedSoon(); }
function titleKey(e, el) { if (e.key === 'Enter') { e.preventDefault(); el.blur(); render(); } }

function fxVal(fx, k) {
  const d = LINE_FX_DEF[fx.t]?.[k];
  return fx[k] === undefined || fx[k] === null ? d : fx[k];
}
function fxFieldDirty(fx, k) {
  const d = LINE_FX_DEF[fx.t]?.[k];
  if (d === undefined) return false;
  const v = fxVal(fx, k);
  if (typeof d === 'number') return Math.abs(Number(v) - d) > 0.001;
  return String(v ?? '') !== String(d ?? '');
}
function isFxDirty(fx) {
  const d = LINE_FX_DEF[fx.t];
  return d ? Object.keys(d).some(k => fxFieldDirty(fx, k)) : false;
}
function fxSummary(fx) {
  if (fx.t === 'sarsinti') return `%${fxVal(fx, 'power')} · ${fxVal(fx, 'dur')} sn`;
  if (fx.t === 'bekle') return `${fxVal(fx, 'dur')} sn`;
  if (fx.t === 'ses') {
    const a = S.assets.find(x => x.id === fx.asset);
    return a ? a.name : `%${fxVal(fx, 'vol')}`;
  }
  if (fx.t === 'ifade') {
    const cid = fxVal(fx, 'char') || 'nuri';
    return `${S.characters[cid]?.name || ''} · ${exprName(cid, fx.face)}`;
  }
  return '';
}
function fxBodyHtml(fx, i) {
  const rst = k => fxFieldDirty(fx, k)
    ? `<button type="button" class="fld-rst" data-a="fxRstField" data-i="${i}" data-k="${k}" data-tip="Varsayılana dön" aria-label="Varsayılana dön">${ic('undo', 11)}</button>`
    : '';
  const fhd = (lab, k, ex = '') => `<div class="fld-hd"><span class="lab" style="margin:0">${esc(lab)}</span><span class="fld-hd-r">${ex}${rst(k)}</span></div>`;
  const sel = (opts, val, k) => `<select class="field" onchange="fxSet(${i},'${k}',this.value)">${opts.map(([v, n]) => `<option value="${esc(v)}" ${String(val ?? '') === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const nf = (lab, k, unit, min, max, fine, coarse) => {
    const v = fxVal(fx, k);
    const dirty = fxFieldDirty(fx, k);
    return `<label class="nf ${dirty ? 'dirty' : ''}"><span>${esc(lab)}</span><input type="number" min="${min}" max="${max}" step="${fine}" value="${Math.round(Number(v) * 100) / 100}" data-dial="1" data-dlabel="${esc(lab)}" data-dunit="${esc(unit)}" data-dmin="${min}" data-dmax="${max}" data-dfine="${fine}" data-dcoarse="${coarse}" onchange="fxSet(${i},'${k}',+this.value)"><i>${esc(unit)}</i>${rst(k)}</label>`;
  };
  if (fx.t === 'sarsinti') {
    return `<div class="comp-stack">
      <div class="nfs">${nf('Şiddet', 'power', '%', 5, 100, 5, 15)}${nf('Süre', 'dur', 'sn', 0.1, 3, 0.1, 0.5)}</div>
      <div>${fhd('Ne zaman', 'at')}${sel([['bas', 'Satır başında'], ['son', 'Satır sonunda']], fxVal(fx, 'at'), 'at')}</div>
    </div>`;
  }
  if (fx.t === 'bekle') {
    const sk = !!fxVal(fx, 'skip');
    return `<div class="comp-stack">
      ${nf('Bekleme süresi', 'dur', 'sn', 0.1, 10, 0.1, 0.5)}
      <div class="comp-sw"><span>Tıklayınca geçilebilir</span><span class="fld-hd-r">${rst('skip')}<button type="button" class="sw ${sk ? 'on' : ''}" role="switch" aria-checked="${sk}" aria-label="Tıklayınca geçilebilir" onclick="fxSet(${i},'skip',${!sk})"></button></span></div>
    </div>`;
  }
  if (fx.t === 'ses') {
    const snds = S.assets.filter(a => a.kind === 'sound' || a.kind === 'music');
    const vol = fxVal(fx, 'vol');
    return `<div class="comp-stack">
      <div>${fhd('Ses dosyası', 'asset')}${sel([['', 'Seçilmedi'], ...snds.map(a => [a.id, a.name])], fxVal(fx, 'asset'), 'asset')}</div>
      <div>${fhd('Seviye', 'vol', `<span class="num cap">${vol}%</span>`)}<input type="range" min="0" max="100" value="${vol}" onchange="fxSet(${i},'vol',+this.value)"></div>
      <div>${fhd('Ne zaman', 'at')}${sel([['bas', 'Satır başında'], ['son', 'Satır sonunda']], fxVal(fx, 'at'), 'at')}</div>
    </div>`;
  }
  if (fx.t === 'ifade') {
    const cid = fxVal(fx, 'char') || Object.keys(S.characters)[0] || 'nuri';
    const ch = S.characters[cid];
    const exList = ch?.exprs || [];
    return `<div class="comp-stack">
      <div>${fhd('Karakter', 'char')}${sel(Object.entries(S.characters).map(([id, c]) => [id, c.name]), cid, 'char')}</div>
      <div>${fhd('İfade', 'face')}${sel(exList.length ? exList.map(e => [e.id, e.name]) : [['', 'İfade yok']], fx.face || exList[0]?.id || '', 'face')}</div>
      <div>${fhd('Ne zaman', 'at')}${sel([['bas', 'Satır başında'], ['orta', 'Metin ortasında'], ['son', 'Satır sonunda']], fxVal(fx, 'at'), 'at')}</div>
    </div>`;
  }
  return '';
}
function lineEffectsHtml(b) {
  const list = b.effects || [];
  const cards = list.map((fx, i) => {
    const fk = `${b.id}:${fx.id || i}`;
    const folded = !!U.fxFold[fk];
    const info = LINE_FX[fx.t] || ['sliders', fx.t];
    const sum = fxSummary(fx);
    return `<section class="comp comp-sub ${folded ? 'folded' : ''}">
      <div class="ch2">
        <button type="button" class="comp-fold" data-a="fxFold" data-fk="${esc(fk)}" aria-expanded="${!folded}" aria-label="${folded ? 'Genişlet' : 'Daralt'}">${ic(folded ? 'chev' : 'down', 12, 'var(--t3)')}</button>
        ${ic(info[0], 13, isFxDirty(fx) ? 'var(--acc-t)' : 'var(--t3)')}
        <button type="button" class="comp-title" data-a="fxFold" data-fk="${esc(fk)}"><span>${esc(info[1])}</span>${sum ? `<span class="comp-sum">${esc(sum)}</span>` : ''}</button>
        <button type="button" class="ib" style="width:26px;height:26px" data-a="fxMenu" data-i="${i}" aria-label="Efekt seçenekleri">${ic('more', 13)}</button>
      </div>
      ${folded ? '' : `<div class="cb">${fxBodyHtml(fx, i)}</div>`}
    </section>`;
  }).join('');
  return `<div class="comp-sect">
    <div class="fld-hd"><span class="lab" style="margin:0">Satır içi efektler</span>${list.length ? `<span class="cap num">${list.length}</span>` : ''}</div>
    ${cards ? `<div class="comp-list">${cards}</div>` : ''}
    <button type="button" class="b sec addc" data-a="fxAdd">${ic('plus', 13)}Satır içi efekt</button>
    ${list.length ? '<div class="cap">Prototipte satır içi efektler önizlemede oynatılmaz; satırda saklanır.</div>' : ''}
  </div>`;
}
function fxSet(i, k, v) {
  const [b] = blockById(U.sel.id);
  if (!b || !b.effects?.[i]) return;
  mut('Satır içi efekt', () => {
    b.effects[i][k] = v;
    if (k === 'char') b.effects[i].face = S.characters[v]?.exprs[0]?.id || '';
  });
}
function addLineFx(t) {
  const [b] = blockById(U.sel.id);
  if (!b || (b.t !== 'line' && b.t !== 'narr')) { toast('Önce bir konuşma ya da anlatım satırı seç'); return; }
  mut('Satır içi efekt ekle', () => {
    if (!Array.isArray(b.effects)) b.effects = [];
    const base = JSON.parse(JSON.stringify(LINE_FX_DEF[t] || {}));
    if (t === 'ifade') {
      base.char = b.who || Object.keys(S.characters)[0] || 'nuri';
      base.face = S.characters[base.char]?.exprs[0]?.id || '';
    }
    b.effects.push({ id: nid('fx'), t, ...base });
  });
}
A.fxAdd = el => {
  menu(el, [
    { head: 'Satır içi efekt ekle' },
    ...Object.entries(LINE_FX).map(([t, [icn, lab]]) => ({ label: lab, icon: icn, run: () => addLineFx(t) })),
  ]);
};
window.openLineFxAdd = el => A.fxAdd(el);
A.fxFold = el => { const k = el.dataset.fk; U.fxFold[k] = !U.fxFold[k]; if (window.DOCK) DOCK.refresh(['denetci']); else render(); };
A.fxRstField = (el, e) => {
  e.preventDefault(); e.stopPropagation();
  const [b] = blockById(U.sel.id); const i = +el.dataset.i, k = el.dataset.k;
  if (!b?.effects?.[i]) return;
  const def = LINE_FX_DEF[b.effects[i].t]?.[k];
  if (def === undefined) return;
  mut('Varsayılana dön', () => { b.effects[i][k] = def; });
};
A.fxMenu = el => {
  const [b] = blockById(U.sel.id); const i = +el.dataset.i;
  if (!b?.effects?.[i]) return;
  const list = b.effects, fx = list[i];
  menu(el, [
    { label: 'Sıfırla', icon: 'undo', disabled: !isFxDirty(fx), run: () => mut('Efekti sıfırla', () => { const d = LINE_FX_DEF[fx.t] || {}; Object.keys(d).forEach(k => { fx[k] = d[k]; }); }) },
    { label: 'Yukarı taşı', icon: 'back', disabled: i === 0, run: () => mut('Sıra', () => { const [x] = list.splice(i, 1); list.splice(i - 1, 0, x); }) },
    { label: 'Aşağı taşı', icon: 'down', disabled: i >= list.length - 1, run: () => mut('Sıra', () => { const [x] = list.splice(i, 1); list.splice(i + 1, 0, x); }) },
    '-',
    { label: 'Kaldır', icon: 'close', danger: true, run: () => mut('Efekti kaldır', () => { list.splice(i, 1); }) },
  ]);
};

function inspector() {
  if (U.sel.k === 'block') {
    const [b] = blockById(U.sel.id);
    if (b && b.t === 'line') {
      const chars = Object.entries(S.characters);
      const whoHtml = chars.length
        ? `<div><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px"><span class="lab" style="margin:0">Konuşan</span><a href="#karakter" class="cap" style="color:var(--acc-t);text-decoration:none;white-space:nowrap" data-a="openCharOf">Karakteri düzenle</a></div><select class="field" aria-label="Konuşan" onchange="setLine('who',this.value)">${chars.map(([id, c]) => `<option value="${id}" ${b.who === id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="__new__">+ Yeni karakter…</option></select></div>`
        : `<div><span class="lab">Konuşan</span><p class="cap" style="margin:6px 0 8px;line-height:17px">Önce bir karakter ekle</p><button class="b sec" type="button" onclick="setLine('who','__new__')">${ic('plus', 13)}Karakter ekle</button></div>`;
      const seciliChar = S.characters[b.who];
      const faceHtml = seciliChar
        ? `<div><span class="lab">Yüz ifadesi</span><button class="field" data-a="exprPick" style="display:flex;align-items:center;gap:10px;height:52px;padding:0 10px 0 4px;text-align:left"><span style="width:40px;height:46px;overflow:hidden;border-radius:6px;background:var(--can);flex:none">${exprArt(b.who, b.face)}</span><span style="flex:1"><span style="display:block">${esc(exprName(b.who, b.face))}</span><span class="cap">${seciliChar.exprs.length ? `${seciliChar.exprs.length} ifade arasından` : 'Karakter ekranından ifade ekleyebilirsin.'}</span></span>${ic('down', 12, 'var(--t3)')}</button></div>`
        : '';
      return `<div class="insp" data-tur="denetci"><h3>Bu satır</h3>
        ${whoHtml}
        ${faceHtml}
        <label><span class="lab">Bu satırda oynasın</span><select class="field" onchange="setLine('anim',this.value)"><option value="">Yalnız kendiliğinden olanlar</option>${(S.characters[b.who]?.anims || []).filter(a => a.when === 'elle').map(a => `<option value="${a.id}" ${b.anim === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select><span class="cap" style="display:block;margin-top:6px">Göz kırpma, konuşma gibi animasyonlar kendiliğinden oynar. <a href="#karakter" data-a="openCharOf">Animasyonları düzenle</a></span></label>
        <div><span class="lab">Ekrandaki yeri</span><div class="seg" style="display:grid;grid-template-columns:repeat(3,1fr)">${Object.entries(POS).map(([k, v]) => `<button class="${b.pos === k ? 'on' : ''}" data-a="setPos" data-p="${k}">${v}</button>`).join('')}</div></div>
        ${lineEffectsHtml(b)}
        <div style="margin-top:auto;display:flex;gap:8px"><button class="b sec" data-a="delBlock" style="color:var(--err)">Satırı sil</button></div></div>`;
    }
    if (b && b.t === 'narr') return `<div class="insp" data-tur="denetci"><h3>Anlatım</h3><p class="cap" style="margin:0;color:var(--t2)">Anlatım konuşma kutusunda isimsiz görünür.</p>${lineEffectsHtml(b)}<div style="margin-top:auto"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
    if (b && b.t === 'cond') return `<div class="insp" data-tur="denetci"><h3>Koşul</h3><label><span class="lab">Değişken</span><select class="field" onchange="setLine('var',this.value)"><option value="">Seçilmedi</option>${S.vars.map(v => `<option value="${v.id}" ${b.var === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label><p class="cap" style="margin:0;color:var(--t2)">Seçili değişkenin değerine göre dallanma notu.</p><div style="margin-top:auto"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
    if (b) return `<div class="insp" data-tur="denetci"><h3>${KIND[b.t][1]}</h3><p class="cap" style="margin:0;color:var(--t2)">${b.t === 'choice' ? 'Seçeneklerin yanındaki düğmeden nereye gideceğini seç.' : 'Oyun bu noktada başka sahneye geçer.'}</p><div style="margin-top:auto"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
  }
  const s = scene();
  return `<div class="insp" data-tur="denetci"><div><h3>${esc(s.title)}</h3><div class="cap" style="margin-top:2px">${esc(S.chapters.find(c => c.scenes.includes(U.scene))?.name || '')} bölümünde, ${s.blocks.length} blok</div></div>
    <div><span class="lab">Arka plan</span><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px" data-tur="arka-plan-sec">${['cliff', 'town', 'hills'].map(k => `<button data-a="setBg" data-k="${k}" style="position:relative;aspect-ratio:16/10;border-radius:6px;overflow:hidden;${s.bg === k ? 'outline:1.5px solid var(--acc);outline-offset:1px' : 'outline:1px solid var(--line);outline-offset:-1px'}">${ART.scene(k)}</button>`).join('')}</div></div>
    <label><span class="lab">Müzik</span><select class="field"><option>${esc(s.music || 'Önceki sahneden devam')}</option><option>Sessizlik</option></select></label>
    ${typeof sceneCompsBlock === 'function' ? sceneCompsBlock() : ''}
    <div style="margin-top:auto;display:flex;gap:8px">${U.scene !== S.start ? `<button class="b sec" data-a="setStart">${ic('flag', 13)}Başlangıç yap</button>` : ''}<button class="b sec" data-a="delScene" style="color:var(--err)">Sahneyi sil</button></div></div>`;
}
function setLine(k, v) {
  const [b] = blockById(U.sel.id);
  if (!b) return;
  if (k === 'who' && v === '__new__') {
    const id = nid('c');
    mut('Karakter', () => {
      S.characters[id] = { name: 'Yeni karakter', role: '', exprs: [], anims: [] };
      b.who = id;
      b.face = '';
    });
    U.char = id;
    U.back = U.view;
    U.ctab = 'ifadeler';
    go('karakter');
    setTimeout(() => { if (typeof askCharName === 'function') askCharName(id); }, 30);
    toast('Yeni karakter eklendi ve satıra atandı');
    return;
  }
  mut('Satır', () => { b[k] = v; if (k === 'who' && S.characters[v] && !S.characters[v].exprs.some(e => e.id === b.face)) b.face = S.characters[v].exprs[0]?.id || ''; });
}
A.setFace = el => setLine('face', el.dataset.f);
A.setPos = el => setLine('pos', el.dataset.p);
A.setBg = el => mut('Arka plan', () => { scene().bg = el.dataset.k; delete scene().bgUrl; });
A.setStart = () => mut('Başlangıç', () => { S.start = U.scene; });
A.delBlock = () => { const [b, sid] = blockById(U.sel.id); if (!b) return; const before = snap(); mut('Sil', () => { S.scenes[sid].blocks = S.scenes[sid].blocks.filter(x => x !== b); U.sel = { k: 'scene', id: sid }; }); toast('Blok silindi', () => { restore(before); render(); }); };
A.delScene = async () => {
  const id = U.scene, s = scene(); const inc = edges().filter(e => e.to === id && e.from !== id).length;
  if (id === S.start) { toast('Başlangıç sahnesi silinemez. Önce başka bir sahneyi başlangıç yap.'); return; }
  const ok = await confirmDlg({ title: `${s.title} silinsin mi?`, body: inc ? `Bu sahneye giden ${inc} yol boşta kalacak. İstersen Ctrl Z ile geri alabilirsin.` : 'Bu sahneye giden yol yok. İstersen Ctrl Z ile geri alabilirsin.', ok: 'Sahneyi sil', danger: true });
  if (!ok) return; const before = snap();
  mut('Sahne sil', () => { delete S.scenes[id]; S.chapters.forEach(c => c.scenes = c.scenes.filter(x => x !== id)); Object.values(S.scenes).forEach(sc => sc.blocks.forEach(b => { if (b.t === 'choice') b.options.forEach(o => { if (o.to === id) o.to = null; }); if (b.t === 'jump' && b.to === id) b.to = null; })); U.scene = S.start; U.sel = { k: 'scene', id: S.start }; });
  toast(`${s.title} silindi`, () => { restore(before); U.scene = id; render(); });
};

V.yaz = app => {
  const s = scene();
  const mid = `<div class="doc"><div class="docin">
    <h1 contenteditable="true" spellcheck="false" data-keep="title" data-tur="sahne-adi" oninput="titleEdit(this)" onkeydown="titleKey(event,this)" onblur="render()">${esc(s.title)}</h1>
    <div class="chips">${s.bg || s.bgUrl ? `<button class="chip" data-a="selScene" data-tur="arka-plan">${ic('image', 13)}${esc({ cliff: 'Fener, gece', town: 'Kasaba, akşam', hills: 'Vadi, sis' }[s.bg] || 'Özel arka plan')}</button>` : `<button class="chip add" data-a="selScene" data-tur="arka-plan">${ic('image', 13)}Arka plan seç</button>`}<button class="chip" data-a="selScene">${ic('music', 13)}${esc(s.music || 'Önceki müzik')}</button><button class="chip add" data-a="selScene">${ic('plus', 12)}Atmosfer</button></div>
    ${(s.blocks || []).map(blockHtml).join('')}
    <div class="newline" data-tur="yeni-blok">${ic('plus', 14, 'var(--t4)')}<input id="nl" placeholder="Yazmaya başla ya da / ile ekle" onkeydown="nlKey(event,this)" aria-label="Yeni satır"></div>
  </div></div><button class="fab" data-a="fabYaz" aria-label="Ekle">${ic('plus', 24, 'currentColor', 2)}</button>`;
  app.innerHTML = shell('yaz', mid, inspector());
};
A.selScene = () => { U.sel = { k: 'scene', id: U.scene }; render(); };
A.fabYaz = el => menu(el, SLASH.map(x => x === '-' ? '-' : { label: x[1], icon: x[2], run: () => addBlock(x[0]) }));

function exprGrid(cid, cur, q = '') {
  const c = S.characters[cid]; q = q.toLocaleLowerCase('tr');
  if (!c) return `<div class="cap" style="padding:18px 8px;text-align:center">Önce bir karakter ekle</div>`;
  const list = c.exprs.filter(e => !q || e.name.toLocaleLowerCase('tr').includes(q) || (e.group || '').toLocaleLowerCase('tr').includes(q));
  const groups = [...new Set(list.map(e => e.group || 'Diğer'))];
  if (!list.length) return `<div class="cap" style="padding:18px 8px;text-align:center">${c.exprs.length ? 'Eşleşen ifade yok' : 'Bu karakterin henüz ifadesi yok'}</div>`;
  return groups.map(g => `<div class="mhead" style="padding-left:2px">${esc(g)}</div><div style="display:grid;grid-template-columns:repeat(4,64px);gap:6px">${list.filter(e => (e.group || 'Diğer') === g).map(e => `<button class="ecard ${e.id === cur ? 'on' : ''}" style="width:64px;gap:3px" data-x="${e.id}"><div class="im" style="aspect-ratio:200/250;background:var(--can)">${exprArt(cid, e.id)}</div><span class="cap" style="color:${e.id === cur ? 'var(--t1)' : 'var(--t2)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.name)}</span></button>`).join('')}</div>`).join('');
}
function exprPop(anchor, cid, cur, pick) {
  popover(anchor, `<div class="search" style="margin:0 0 6px">${ic('search', 13)}<input placeholder="İfade ara" aria-label="İfade ara"></div><div class="eg" style="max-height:320px;overflow:auto;padding:2px"></div><div class="msep"></div><button class="mi" data-new>${ic('plus', 14)}<span>Yeni ifade ekle</span></button>`, m => {
    const g = $('.eg', m), inp = $('input', m); const draw = () => g.innerHTML = exprGrid(cid, cur, inp.value);
    draw(); inp.oninput = draw; inp.focus();
    m.onclick = e => { const b = e.target.closest('[data-x]'); if (b) { closeMenu(); pick(b.dataset.x); } if (e.target.closest('[data-new]')) { closeMenu(); U.char = cid; U.back = U.view; go('karakter'); } };
  }, { w: 312 });
}
A.exprPick = el => { const [b] = blockById(U.sel.id); if (!b) return; exprPop(el, b.who, b.face, id => setLine('face', id)); };
A.whoPick = (el, e) => { e?.stopPropagation(); const [b] = blockById(el.dataset.b); if (!b) return; U.sel = { k: 'block', id: b.id }; const chars = Object.entries(S.characters || {}); if (!chars.length) { menu(el, [{ head: 'Konuşan seç' }, { label: 'Önce bir karakter ekle', icon: 'person', disabled: true }, '-', { label: 'Karakter ekle', icon: 'plus', run: () => setLine('who', '__new__') }]); return; } menu(el, [{ head: 'Konuşan seç' }, ...chars.map(([id, c]) => ({ label: c.name, icon: 'person', checked: b.who === id, run: () => setLine('who', id) })), '-', { label: 'Yeni karakter…', icon: 'plus', run: () => setLine('who', '__new__') }]); };
A.openCharOf = (el, e) => { e.preventDefault(); const [b] = blockById(U.sel.id); U.char = (b?.who && S.characters[b.who]) ? b.who : (Object.keys(S.characters)[0] || ''); U.back = U.view; go('karakter'); };
