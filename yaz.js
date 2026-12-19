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
U.optSel = U.optSel || null;

/* Karakter rengi: bilinen tonlar style.css'teki --kc-* değişkenlerinden gelir;
   hex/var()/CSS renk adı verilirse aynen kullanılır. Renk yoksa boş (bugünkü renk). */
function charColorCss(color) {
  if (!color) return '';
  const c = String(color).trim();
  const known = ['ada', 'gok', 'kum', 'gul', 'lavanta', 'zeytin', 'toprak', 'deniz'];
  if (known.includes(c)) return 'var(--kc-' + c + ')';
  if (/^#[0-9a-fA-F]{3,8}$/.test(c) || /^var\(--[a-zA-Z0-9-_]+\)$/.test(c) || /^[a-zA-Z]+$/.test(c)) return c;
  return '';
}
function charNameColorStyle(color) {
  const v = charColorCss(color);
  return v ? ' style="color:' + v + '"' : '';
}
function optVarType(v) {
  if (!v) return 'str';
  if (['num', 'bool', 'str', 'list', 'map'].includes(v.tur)) return v.tur;
  if (Array.isArray(v.v)) return 'list';
  if (v.v && typeof v.v === 'object') return 'map';
  if (typeof v.v === 'boolean') return 'bool';
  if (typeof v.v === 'number') return 'num';
  return 'str';
}
function optVarById(id) { return (S.vars || []).find(v => v.id === id) || null; }
function optOpFmtVal(v) {
  if (typeof v === 'boolean') return v ? 'Evet' : 'Hayır';
  return String(v ?? '');
}
function optOpLabel(op) {
  const v = optVarById(op?.var);
  const name = v?.name || op?.var || 'Değişken';
  if (!op) return name;
  if (op.op === 'add' || op.op === 'sub') {
    const base = Number(op.value) || 0;
    const delta = op.op === 'add' ? base : -base;
    return name + ' ' + (delta >= 0 ? '+' + delta : String(delta));
  }
  if (op.op === 'toggle') return name + ' tersine çevrilir';
  if (op.op === 'push') return name + ' listesine “' + optOpFmtVal(op.value) + '” eklenir';
  if (op.op === 'remove') return name + ' listesinden “' + optOpFmtVal(op.value) + '” çıkarılır';
  if (op.op === 'clear') return name + ' temizlenir';
  if (op.op === 'set_key') return name + ' içinde ' + (op.key || 'anahtar') + ' = ' + optOpFmtVal(op.value);
  if (op.op === 'del_key') return name + ' içinden ' + (op.key || 'anahtar') + ' silinir';
  return name + ' = ' + optOpFmtVal(op.value);
}
function optOpDefault(v) {
  const t = optVarType(v);
  if (t === 'bool') return { var: v.id, op: 'set', value: true };
  if (t === 'num') return { var: v.id, op: 'add', value: 1 };
  if (t === 'list') return { var: v.id, op: 'push', value: '' };
  if (t === 'map') return { var: v.id, op: 'set_key', key: '', value: '' };
  return { var: v.id, op: 'set', value: '' };
}
function optOpNormalize(op) {
  const v = optVarById(op.var);
  const t = optVarType(v);
  const LIST_OPS = ['push', 'remove', 'clear'];
  const MAP_OPS = ['set_key', 'del_key'];
  let opName = op.op;
  if (t === 'list') { if (!LIST_OPS.includes(opName)) opName = 'push'; }
  else if (t === 'map') { if (!MAP_OPS.includes(opName)) opName = 'set_key'; }
  else if (LIST_OPS.includes(opName) || MAP_OPS.includes(opName)) opName = 'set';
  else if (!['set', 'add', 'sub', 'toggle'].includes(opName)) opName = 'set';
  const out = { var: op.var, op: opName, value: op.value };
  if (MAP_OPS.includes(opName)) out.key = String(op.key ?? '');
  if (opName === 'toggle') out.value = true;
  else if (opName === 'clear' || opName === 'del_key') out.value = '';
  else if (t === 'bool') out.value = out.value === true || out.value === 'true' || out.value === 1 || out.value === '1' ? true : out.value === false || out.value === 'false' || out.value === 0 || out.value === '0' ? false : Boolean(out.value);
  else if (t === 'num') {
    out.value = Number(out.value) || 0;
    if (opName === 'set' && v) {
      if (typeof v.min === 'number' && isFinite(v.min)) out.value = Math.max(v.min, out.value);
      if (typeof v.max === 'number' && isFinite(v.max)) out.value = Math.min(v.max, out.value);
    }
  }
  else out.value = String(out.value ?? '');
  return out;
}

/* Ç0 kancaları ve koşul biçimi */
const KOSUL_SYM = { '=': '=', '!=': '≠', '>': '>', '>=': '≥', '<': '<', '<=': '≤', '≠': '≠', '≥': '≥', '≤': '≤' };
const KOSUL_OPS = [['=', '='], ['!=', '≠'], ['>', '>'], ['>=', '≥'], ['<', '<'], ['<=', '≤']];
function kosulSym(op) { return KOSUL_SYM[op] || '='; }
function kosulOpAscii(op) { return { '≠': '!=', '≥': '>=', '≤': '<=' }[op] || op || '='; }
function hookHtml(ad, ...args) {
  if (!window.ROWL) return '';
  try { return ROWL.cagir(ad, ...args).filter(x => typeof x === 'string' && x).join(''); } catch (e) { return ''; }
}
function condValDefault(varId) {
  const t = optVarType(optVarById(varId));
  if (t === 'bool') return true;
  if (t === 'num') return 0;
  return '';
}
function condNormalizeValue(varId, value) {
  const t = optVarType(optVarById(varId));
  if (t === 'bool') return value === true || value === 'true' || value === 1 || value === '1';
  if (t === 'num') return Number(value) || 0;
  return String(value ?? '');
}
function condWhereLabel(w) {
  if (!w || !w.var) return '';
  const vn = optVarById(w.var)?.name || w.var;
  const val = (w.value === undefined || w.value === null || w.value === '') ? '' : ' ' + optOpFmtVal(w.value);
  return `${vn} ${kosulSym(w.op)}${val}`.trim();
}
function condSummary(b) {
  const vn = S.vars.find(v => v.id === b.var)?.name || b.var || 'Değişken seçilmedi';
  const hasVal = b.value !== undefined && b.value !== null && b.value !== '';
  const toT = S.scenes[b.to]?.title || 'sıradaki satır';
  const elT = S.scenes[b.elseTo]?.title || 'sıradaki satır';
  if (!b.op && !hasVal && !b.to && !b.elseTo) return vn + ' koşulu';
  const val = hasVal ? optOpFmtVal(b.value) : '';
  return (vn + ' ' + kosulSym(b.op) + (val ? ' ' + val : '') + ' ise → ' + toT + ', değilse → ' + elT).replace(/\s+/g, ' ');
}
function condSet(k, v) {
  const [b] = blockById(U.sel.id);
  if (!b || b.t !== 'cond') return;
  mut('Koşul', () => {
    if (k === 'var') { b.var = v; b.value = condValDefault(v); }
    else if (k === 'op') b.op = kosulOpAscii(v);
    else if (k === 'value') b.value = condNormalizeValue(b.var, v);
    else b[k] = v;
  });
}

/* Yaz görünümü: odakta değilken biçimli + soluk etiketler; odaklanınca ham metin (data-keep aynı kalır) */
function yazMetni(b, txt) { return window.ROWL && ROWL.yazMetni ? ROWL.yazMetni(txt == null ? '' : txt, { b, OY: typeof OY !== 'undefined' ? OY : null, yer: 'yaz' }) : esc(txt); }
function yazHamMetin(keep) {
  keep = String(keep || '');
  try {
    if (keep.charAt(0) === 'o') {
      const us = keep.lastIndexOf('_'); const bid = keep.slice(1, us); const i = +keep.slice(us + 1);
      const [b] = blockById(bid); if (!b || b.t !== 'choice' || !b.options || !b.options[i]) return null;
      return { b, metin: b.options[i].text || '' };
    }
    if (keep.charAt(0) === 't') {
      const [b] = blockById(keep.slice(1)); if (!b) return null;
      return { b, metin: b.text || '' };
    }
  } catch (e) { }
  return null;
}
function yazSecimOffsetleri(el) {
  try {
    const sel = getSelection(); if (!sel.rangeCount) return null;
    const r = sel.getRangeAt(0); if (!el.contains(r.startContainer) || !el.contains(r.endContainer)) return null;
    const mk = range => { const pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(range.startContainer, range.startOffset); return pre.toString().length; };
    const a = mk(r), b2 = (() => { const pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(r.endContainer, r.endOffset); return pre.toString().length; })();
    return [Math.min(a, b2), Math.max(a, b2)];
  } catch (e) { return null; }
}
function yazSecimKoy(el, bas, son) {
  try {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, acc = 0, sN = null, eN = null, sO = 0, eO = 0;
    while ((n = walker.nextNode())) {
      const len = (n.nodeValue || '').length;
      if (!sN && bas <= acc + len) { sN = n; sO = Math.min(Math.max(bas - acc, 0), len); }
      if (!eN && son <= acc + len) { eN = n; eO = Math.min(Math.max(son - acc, 0), len); }
      acc += len;
    }
    const r = document.createRange();
    if (!sN) { r.selectNodeContents(el); r.collapse(false); }
    else { r.setStart(sN, sO); r.setEnd(eN || sN, eO); }
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
  } catch (e) { }
}
function yazOdak(el) {
  if (!el || el._zgHam) return;
  const h = yazHamMetin(el.dataset.keep); if (!h) return;
  el._zgHam = 1;
  const off = yazSecimOffsetleri(el);
  el.innerHTML = esc(h.metin);
  if (off) yazSecimKoy(el, off[0], off[1]);
}
function yazOdakKayip(el) {
  if (!el) return;
  el._zgHam = 0;
  const h = yazHamMetin(el.dataset.keep); if (!h) return;
  el.innerHTML = yazMetni(h.b, h.metin);
}

/* Satır araçları: üstte yüzen küçük çubuk (Kalın, İtalik, Satır menüsü) */
function blkAraclarHtml(b) {
  const metinli = b.t === 'line' || b.t === 'narr';
  const bic = metinli ? `<button type="button" class="blk-tool" data-a="zgBicim" data-b="${b.id}" data-k="kalin" data-tip="Kalın (Ctrl+B)" aria-label="Kalın"><b>K</b></button><button type="button" class="blk-tool" data-a="zgBicim" data-b="${b.id}" data-k="italik" data-tip="İtalik (Ctrl+I)" aria-label="İtalik"><i>İ</i></button><span class="blk-tool-sep"></span>` : '';
  return `<div class="blk-tools" data-tur="satir-araclari" onmousedown="event.preventDefault()">${bic}<button type="button" class="blk-tool" data-a="blkMenu" data-b="${b.id}" data-tur="satir-menu" data-tip="Satır işlemleri" aria-label="Satır işlemleri">${ic('more', 14)}</button></div>`;
}
function blockHtml(b) {
  const h = blockHtmlIc(b);
  return /^<div class="blk[ "]/.test(h) ? h.replace(/^(<div class="blk[^>]*>)/, '$1' + blkAraclarHtml(b)) : h;
}
function blockHtmlIc(b) {
  const on = U.sel.k === 'block' && U.sel.id === b.id ? 'on' : '';
  const fxBadge = b.effects?.length ? `<span class="blk-fx-tag">${ic('sliders', 11)}${b.effects.length} efekt</span>` : '';
  if (b.t === 'narr') return `<div class="blk narr ${on}" data-a="selBlock" data-b="${b.id}">${fxBadge ? `<div class="blk-meta">${fxBadge}</div>` : ''}<div class="tx" contenteditable="true" spellcheck="false" data-keep="t${b.id}" data-ph="Anlatım yaz" oninput="editText('${b.id}',this)" onfocusin="yazOdak(this)" onclick="yazOdak(this)" onfocusout="yazOdakKayip(this)">${yazMetni(b, b.text)}</div></div>`;
  if (b.t === 'line') {
    const c = S.characters[b.who];
    const ex = c?.exprs?.find(e => e.id === b.face) || c?.exprs?.[0];
    const animAd = b.anim ? (c?.anims?.find(a => a.id === b.anim)?.name || '') : '';
    const fTxt = [ex?.name || '', animAd].filter(Boolean).join(', ');
    const whoHtml = c ? `<span class="who-name"${charNameColorStyle(c.color)}>${esc(c.name)}</span>` : `<button type="button" class="who-pick" data-a="whoPick" data-b="${b.id}">Konuşan seç</button>`;
    return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"><div class="who">${whoHtml}${fTxt ? `<span class="f">${esc(fTxt)}</span>` : ''}${fxBadge}</div><div class="tx" contenteditable="true" spellcheck="false" data-keep="t${b.id}" data-ph="Ne söylüyor?" oninput="editText('${b.id}',this)" onfocusin="yazOdak(this)" onclick="yazOdak(this)" onfocusout="yazOdakKayip(this)">${yazMetni(b, b.text)}</div></div>`;
  }
  if (b.t === 'choice') {
    const [, bSid] = blockById(b.id);
    const ilkSecimMi = (S.scenes[bSid]?.blocks || []).find(x => x.t === 'choice')?.id === b.id;
    const selI = U.optSel && U.optSel.b === b.id && b.options[U.optSel.i] ? U.optSel.i : null;
    const optsHtml = b.options.map((o, i) => {
      const ops = Array.isArray(o.ops) ? o.ops : [];
      const chips = ops.length ? `<div class="ch-ops">${ops.map(op => `<button type="button" class="opt-op-chip" data-a="optPick" data-b="${b.id}" data-i="${i}" aria-pressed="${selI === i}">${esc(optOpLabel(op))}</button>`).join('')}</div>` : '';
      const condChip = o.when ? `<span class="opt-op-chip" style="flex:none" data-tip="Seçenek koşulu">${ic('lock', 11)}${esc(condWhereLabel(o.when))}</span>` : '';
      return `<div class="ch opt-row ${selI === i ? 'opt-on' : ''}" data-a="optPick" data-b="${b.id}" data-i="${i}" style="flex-direction:column;align-items:stretch"><div class="ch-line"><div class="tx" contenteditable="true" spellcheck="false" data-keep="o${b.id}_${i}" data-ph="Seçenek" oninput="editOpt('${b.id}',${i},this)" onfocusin="yazOdak(this)" onclick="yazOdak(this)" onfocusout="yazOdakKayip(this)">${yazMetni(b, o.text)}</div>${condChip}<button class="to ${S.scenes[o.to] ? '' : 'none'}" data-a="pickTarget" data-b="${b.id}" data-i="${i}" ${i === 0 ? 'data-tur="secenek-hedef"' : ''} data-tip="Nereye gider">${S.scenes[o.to] ? esc(S.scenes[o.to].title) : 'Bağlanmadı'}</button><button type="button" class="ib opt-more" data-a="optMenu" data-b="${b.id}" data-i="${i}" data-tur="secenek-menu" data-tip="Seçenek işlemleri" aria-label="Seçenek işlemleri">${ic('more', 14)}</button></div>${chips}</div>`;
    }).join('');
    return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"${ilkSecimMi ? ' data-tur="secim-blok"' : ''}><div class="chlab">${ic('choice', 13)}Oyuncu seçer</div><div class="chs">${optsHtml}<div class="ch"><button class="b ghost" style="color:var(--t2);padding-left:0" data-a="addOpt" data-b="${b.id}" data-tur="secenek-ekle">${ic('plus', 13)}Seçenek ekle</button></div></div></div>`;
  }
  if (b.t === 'jump') return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"><div class="chlab">${ic('jump', 13)}Sahneye git<button class="to" style="margin-left:6px" data-a="pickJump" data-b="${b.id}">${esc(S.scenes[b.to]?.title || 'Seç')}</button></div></div>`;
  if (b.t === 'cond') return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"><div class="chlab">${ic('cond', 13)}Koşul<span class="to" style="margin-left:6px;flex:1;text-align:left">${esc(condSummary(b))}</span></div><div class="tx" contenteditable="true" spellcheck="false" data-keep="t${b.id}" data-ph="Koşul açıklaması" oninput="editText('${b.id}',this)" onfocusin="yazOdak(this)" onclick="yazOdak(this)" onfocusout="yazOdakKayip(this)">${yazMetni(b, b.text || '')}</div></div>`;
  const kayitli = window.ROWL && ROWL.bloklar && ROWL.bloklar[b.t];
  if (kayitli && typeof kayitli.yazHtml === 'function') {
    try { return kayitli.yazHtml(b, on === 'on'); }
    catch (e) { console.warn('Blok çizim hatası (' + b.t + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Blok çizim hatası (' + b.t + ')', 'warn'); }
  }
  return `<div class="blk ${on}" data-a="selBlock" data-b="${b.id}"><div class="chlab">${esc(KIND[b.t]?.[1] || b.t)}</div></div>`;
}
function editText(id, el) {
  const [b] = blockById(id); if (!b) return;
  if (!el._h) { H.past.push(snap()); H.fut = []; el._h = 1; }
  /* Odak olayı gelmeden yazılmaya başlanırsa: biçimli DOM'un metnini ham hâle çevirip aynı metinden sürdür */
  if (el && !el._zgHam) { const off = yazSecimOffsetleri(el); const txt = el.textContent; el._zgHam = 1; el.innerHTML = esc(txt); if (off) yazSecimKoy(el, off[0], off[1]); }
  b.text = el.textContent; U.dirty = true; $('#saved') && ($('#saved').textContent = 'Kaydediliyor'); savedSoon();
  const pv = $('.pvbox');
  const metinHtml = txt => window.ROWL ? ROWL.metin(txt, { b, OY: typeof OY !== 'undefined' ? OY : null, yer: 'yaz' }) : esc(txt);
  if (pv && selBlockInScene()?.id === id) pv.innerHTML = b.t === 'line' ? `<b${charNameColorStyle(S.characters[b.who]?.color)}>${esc(S.characters[b.who]?.name || '')}</b><br>${metinHtml(b.text)}` : `<i>${metinHtml(b.text)}</i>`;
}
function editOpt(id, i, el) { const [b] = blockById(id); if (!el._h) { H.past.push(snap()); H.fut = []; el._h = 1; } if (el && !el._zgHam) { const off = yazSecimOffsetleri(el); const txt = el.textContent; el._zgHam = 1; el.innerHTML = esc(txt); if (off) yazSecimKoy(el, off[0], off[1]); } b.options[i].text = el.textContent; savedSoon(); }
A.selBlock = (el, e) => {
  const id = el.dataset.b; U.pvStep = null;
  const [clickedBlock] = blockById(id);
  const isChoiceBlock = clickedBlock?.t === 'choice';
  if (isChoiceBlock) U.optSel = null;
  const keep = e.target.closest('[data-keep]');
  const blurYaz = () => { const ae = document.activeElement; if (!keep && ae && (ae.id === 'nl' || ae.tagName === 'TEXTAREA' || (ae.isContentEditable && ae.closest('.doc')))) ae.blur(); };
  if (U.sel.id === id) { if (isChoiceBlock) refreshRight(); blurYaz(); if (keep) keep.focus(); return; }
  U.sel = { k: 'block', id }; $$('.blk.on').forEach(x => x.classList.remove('on')); el.classList.add('on'); refreshRight(); if (keep) keep.focus(); else blurYaz();
};
A.optPick = (el, e) => {
  const bid = el.dataset.b; const i = +el.dataset.i;
  const [b] = blockById(bid);
  if (!b || b.t !== 'choice' || !b.options[i]) return;
  U.optSel = { b: bid, i }; U.optIdx = i; U.pvStep = null;
  const blkEl = document.querySelector('.blk[data-b="' + bid + '"]');
  if (!(U.sel.k === 'block' && U.sel.id === bid)) {
    U.sel = { k: 'block', id: bid };
    $$('.blk.on').forEach(x => x.classList.remove('on'));
    if (blkEl) blkEl.classList.add('on');
  }
  if (blkEl) {
    blkEl.querySelectorAll('.ch.opt-on').forEach(x => x.classList.remove('opt-on'));
    let rowEl = el.classList && el.classList.contains('ch') ? el : el.closest?.('.ch');
    if (!rowEl || !blkEl.contains(rowEl)) {
      const rows = blkEl.querySelectorAll('.ch.opt-row');
      rowEl = rows[i] || null;
    }
    if (rowEl) rowEl.classList.add('opt-on');
  }
  refreshRight();
};
function refreshRight() { if (window.DOCK) { DOCK.refresh(['onizleme', 'denetci', 'gecmis']); return; } const r = $('.right'); if (!r) return; const tmp = document.createElement('div'); tmp.innerHTML = `<div class="right">${previewCard()}<section class="isl" style="flex:1;min-height:0;display:flex;flex-direction:column">${inspector()}</section></div>`; r.replaceWith(tmp.firstChild); }
A.pickTarget = (el, e) => { e.stopPropagation(); const [b] = blockById(el.dataset.b); const i = +el.dataset.i; menu(el, [{ head: 'Nereye gider' }, ...Object.entries(S.scenes).map(([id, s]) => ({ label: s.title + (id === U.scene ? ' (bu sahne, başa döner)' : ''), icon: 'image', run: () => mut('Hedef', () => { b.options[i].to = id; }) })), '-', { label: 'Yeni sahne oluştur', icon: 'plus', run: () => { const id = nid('s'); const ust = S.scenes[U.scene] || {}; let nx = (ust.x || 60) + 320, ny = (ust.y || 120) + i * 180; while (Object.values(S.scenes).some(o => Math.abs((o.x || 0) - nx) < 260 && Math.abs((o.y || 0) - ny) < 150)) ny += 180; mut('Yeni sahne', () => { S.scenes[id] = { title: b.options[i].text.slice(0, 28) || 'Yeni sahne', bg: 'cliff', x: nx, y: ny, blocks: [{ id: nid('b'), t: 'narr', text: '' }] }; S.chapters[0].scenes.push(id); b.options[i].to = id; }); } }]); };
A.pickJump = (el, e) => { e.stopPropagation(); const [b] = blockById(el.dataset.b); menu(el, Object.entries(S.scenes).map(([id, s]) => ({ label: s.title + (id === U.scene ? ' (bu sahne, başa döner)' : ''), icon: 'image', run: () => mut('Hedef', () => { b.to = id; }) }))); };
A.pickCondTo = (el, e) => { e.stopPropagation(); const [b] = blockById(el.dataset.b); if (!b) return; menu(el, [{ head: 'Doğruysa git' }, ...Object.entries(S.scenes).map(([id, s]) => ({ label: s.title, icon: 'image', checked: b.to === id, run: () => mut('Koşul hedefi', () => { b.to = id; }) }))]); };
A.pickCondElseTo = (el, e) => { e.stopPropagation(); const [b] = blockById(el.dataset.b); if (!b) return; menu(el, [{ head: 'Değilse git' }, { label: 'Sıradaki satır', icon: 'chev', checked: !b.elseTo, run: () => mut('Koşul hedefi', () => { b.elseTo = null; }) }, '-', ...Object.entries(S.scenes).map(([id, s]) => ({ label: s.title, icon: 'image', checked: b.elseTo === id, run: () => mut('Koşul hedefi', () => { b.elseTo = id; }) }))]); };
A.addOpt = (el, e) => { e.stopPropagation(); const [b] = blockById(el.dataset.b); mut('Seçenek', () => b.options.push({ text: '', to: null })); };
/* ---- B-7 / B-8: satır ve seçenek işlemleri (taşı, çoğalt, araya ekle, sil) ---- */
/* Yapısal değişiklikten (taşı, ekle, sil) hemen sonra yazı alanındayken Ctrl+Z tarayıcının harf geri almasına değil projeye gider */
function yapiIsaretle() { U._yapiSon = H.past.length; }
function blkOdak(id, bas) {
  yapiIsaretle();
  const el = $(`.tx[data-keep="t${id}"]`); if (!el) return;
  el.focus();
  const n = el.textContent.length;
  yazSecimKoy(el, bas == null ? n : Math.min(bas, n), bas == null ? n : Math.min(bas, n));
}
function blkOpt(id, i, bas) {
  yapiIsaretle();
  const el = $(`.tx[data-keep="o${id}_${i}"]`); if (!el) return;
  el.focus(); const n = el.textContent.length; const p = bas == null ? n : Math.min(bas, n); yazSecimKoy(el, p, p);
}
function blkYeniBlok(b, arr, i, text) {
  if (b.t === 'line') return { id: nid('b'), t: 'line', who: b.who, face: b.face, pos: b.pos || 'orta', text: text || '' };
  if (b.t === 'narr') return { id: nid('b'), t: 'narr', text: text || '' };
  const onceki = arr.slice(0, i + 1).reverse().find(x => x.t === 'line');
  const who = onceki?.who && S.characters[onceki.who] ? onceki.who : Object.keys(S.characters || {})[0] || '';
  if (!who) return { id: nid('b'), t: 'narr', text: text || '' };
  return { id: nid('b'), t: 'line', who, face: (onceki?.who === who ? onceki.face : '') || S.characters[who]?.exprs?.[0]?.id || '', pos: onceki?.pos || 'orta', text: text || '' };
}
function blkEkle(id, nereye, text, bolunen) {
  const [b, sid] = blockById(id); if (!b) return null;
  const arr = S.scenes[sid].blocks; const i = arr.indexOf(b);
  const yeni = blkYeniBlok(b, arr, i, text);
  mut(bolunen ? 'Satırı böl' : (nereye === 'ust' ? 'Üste satır ekle' : 'Alta satır ekle'), () => {
    if (bolunen) b.text = bolunen.once;
    arr.splice(nereye === 'ust' ? i : i + 1, 0, yeni); U.sel = { k: 'block', id: yeni.id };
  });
  blkOdak(yeni.id, 0);
  return yeni.id;
}
function blkTasi(id, d, bas) {
  const [b, sid] = blockById(id); if (!b) return;
  const arr = S.scenes[sid].blocks; const i = arr.indexOf(b), j = i + d;
  if (j < 0 || j >= arr.length) { toast(d < 0 ? 'Bu satır zaten en üstte' : 'Bu satır zaten en altta'); return; }
  mut(d < 0 ? 'Satırı yukarı taşı' : 'Satırı aşağı taşı', () => { arr.splice(i, 1); arr.splice(j, 0, b); U.sel = { k: 'block', id }; });
  if (b.t === 'line' || b.t === 'narr') blkOdak(id, bas);
}
function blkCogalt(id) {
  const [b, sid] = blockById(id); if (!b) return;
  const arr = S.scenes[sid].blocks; const kopya = JSON.parse(JSON.stringify(b)); kopya.id = nid('b');
  (kopya.effects || []).forEach(fx => { if (fx && fx.id) fx.id = nid('fx'); });
  mut('Satırı çoğalt', () => { arr.splice(arr.indexOf(b) + 1, 0, kopya); U.sel = { k: 'block', id: kopya.id }; });
  toast('Satır çoğaltıldı');
}
function blkSil(id, odakOnceki) {
  const [b, sid] = blockById(id); if (!b) return;
  const arr = S.scenes[sid].blocks; const i = arr.indexOf(b); const onceki = arr[i - 1] || arr[i + 1] || null;
  mut('Satırı sil', () => { S.scenes[sid].blocks = arr.filter(x => x !== b); U.sel = onceki ? { k: 'block', id: onceki.id } : { k: 'scene', id: sid }; });
  toast('Satır silindi', () => A.undo());
  if (odakOnceki && onceki && (onceki.t === 'line' || onceki.t === 'narr')) blkOdak(onceki.id);
}
function blkMenuItems(id) {
  const [b, sid] = blockById(id); if (!b) return [];
  const arr = S.scenes[sid].blocks; const i = arr.indexOf(b);
  return [
    { label: 'Yukarı taşı', icon: 'up', k: 'Alt+↑', disabled: i <= 0, run: () => blkTasi(id, -1) },
    { label: 'Aşağı taşı', icon: 'down', k: 'Alt+↓', disabled: i >= arr.length - 1, run: () => blkTasi(id, 1) },
    '-',
    { label: 'Çoğalt', icon: 'plus', run: () => blkCogalt(id) },
    { label: 'Üstüne satır ekle', icon: 'plus', run: () => blkEkle(id, 'ust', '') },
    { label: 'Altına satır ekle', icon: 'plus', k: 'Enter', run: () => blkEkle(id, 'alt', '') },
    '-',
    { label: 'Sil', icon: 'trash', danger: true, run: () => blkSil(id) },
  ];
}
A.blkMenu = (el, e) => { if (e) e.stopPropagation(); menu(el, blkMenuItems(el.dataset.b)); };

function optTasi(bid, i, d, odak) {
  const [b] = blockById(bid); if (!b || b.t !== 'choice') return;
  const j = i + d; if (j < 0 || j >= b.options.length) { toast(d < 0 ? 'Bu seçenek zaten en üstte' : 'Bu seçenek zaten en altta'); return; }
  mut(d < 0 ? 'Seçeneği yukarı taşı' : 'Seçeneği aşağı taşı', () => { const [o] = b.options.splice(i, 1); b.options.splice(j, 0, o); U.sel = { k: 'block', id: bid }; U.optSel = { b: bid, i: j }; U.optIdx = j; });
  if (odak) blkOpt(bid, j, odak.bas);
}
function optSil(bid, i, odakOnceki) {
  const [b] = blockById(bid); if (!b || b.t !== 'choice') return;
  if (b.options.length <= 1) { toast('Seçimde en az bir seçenek kalmalı. Hepsini silmek için satırı sil.'); return; }
  mut('Seçeneği sil', () => { b.options.splice(i, 1); U.sel = { k: 'block', id: bid }; U.optSel = null; });
  toast('Seçenek silindi', () => A.undo());
  if (odakOnceki) blkOpt(bid, Math.max(0, i - 1));
}
function optMenuItems(bid, i) {
  const [b] = blockById(bid); if (!b || !b.options) return [];
  return [
    { label: 'Yukarı taşı', icon: 'up', k: 'Alt+↑', disabled: i <= 0, run: () => optTasi(bid, i, -1) },
    { label: 'Aşağı taşı', icon: 'down', k: 'Alt+↓', disabled: i >= b.options.length - 1, run: () => optTasi(bid, i, 1) },
    '-',
    { label: 'Seçeneği sil', icon: 'trash', danger: true, disabled: b.options.length <= 1, run: () => optSil(bid, i) },
  ];
}
A.optMenu = (el, e) => { if (e) e.stopPropagation(); menu(el, optMenuItems(el.dataset.b, +el.dataset.i)); };

/* sağ tık: satır ya da seçenek menüsü (yazı seçiliyken tarayıcının kopyala/yapıştır menüsü kalır) */
document.addEventListener('contextmenu', e => {
  const blk = e.target.closest && e.target.closest('.doc .blk[data-b]'); if (!blk) return;
  const sel = getSelection();
  if (sel && !sel.isCollapsed && e.target.closest('[contenteditable=true]') && sel.toString().length) return;
  e.preventDefault();
  const pos = { x: e.clientX, y: e.clientY };
  const opt = e.target.closest('.opt-row[data-i]');
  if (opt && blk.contains(opt)) { menu(null, [{ head: 'Seçenek' }, ...optMenuItems(blk.dataset.b, +opt.dataset.i)], pos); return; }
  menu(null, [{ head: 'Satır' }, ...blkMenuItems(blk.dataset.b)], pos);
});
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || String(e.key).toLowerCase() !== 'z') return;
  if (!e.target.closest || !e.target.closest('.doc .blk .tx[data-keep]')) return;
  if (U._yapiSon == null || U._yapiSon !== H.past.length) return;
  e.preventDefault(); U._yapiSon = null; e.shiftKey ? A.redo() : A.undo();
}, true);
/* klavye: Enter altına yeni satır (ortadaysa böler), boş satırda Backspace siler, Alt+↑/↓ taşır (dock'un Alt+ok panel gezintisinden önce, window yakalamasında) */
window.addEventListener('keydown', e => {
  const tx = e.target.closest && e.target.closest('.doc .blk .tx[data-keep]'); if (!tx || e.isComposing) return;
  const keep = tx.dataset.keep || '';
  const blkEl = tx.closest('.blk[data-b]'); if (!blkEl) return;
  const id = blkEl.dataset.b; const [b] = blockById(id); if (!b) return;
  const off = yazSecimOffsetleri(tx) || [0, 0]; const txt = tx.textContent;
  if (keep.charAt(0) === 't' && (b.t === 'line' || b.t === 'narr')) {
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopPropagation(); blkTasi(id, e.key === 'ArrowUp' ? -1 : 1, off[0]); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (off[0] >= txt.length && off[1] >= txt.length) blkEkle(id, 'alt', '');
      else blkEkle(id, 'alt', txt.slice(off[1]), { once: txt.slice(0, off[0]) });
      return;
    }
    if (e.key === 'Backspace' && !e.ctrlKey && !e.metaKey && !e.altKey && txt === '') {
      const [, sid] = blockById(id);
      if (S.scenes[sid].blocks.length > 1) { e.preventDefault(); blkSil(id, true); }
    }
    return;
  }
  if (keep.charAt(0) === 'o' && b.t === 'choice') {
    const i = +keep.slice(keep.lastIndexOf('_') + 1);
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopPropagation(); optTasi(id, i, e.key === 'ArrowUp' ? -1 : 1, { bas: off[0] }); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (i + 1 < b.options.length) blkOpt(id, i + 1, 0);
      else { mut('Seçenek', () => b.options.push({ text: '', to: null })); blkOpt(id, i + 1, 0); }
      return;
    }
    if (e.key === 'Backspace' && !e.ctrlKey && !e.metaKey && !e.altKey && txt === '' && b.options.length > 1) { e.preventDefault(); optSil(id, i, true); }
  }
}, true);

/* F1-6: Android ekran klavyesinde (kompozisyon açıkken keydown = Unidentified/229, isComposing) Enter ve boş satırda Backspace
   keydown'a hiç düşmeyebilir; beforeinput yedeği. keydown işleyicisi olayı zaten karşıladıysa (preventDefault) beforeinput gelmez → çift tetikleme yok. */
let _yazShiftEnter = 0;
window.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey) _yazShiftEnter = Date.now(); }, true);
window.addEventListener('beforeinput', e => {
  const it = e.inputType; if (!it) return;
  const tx = e.target.closest && e.target.closest('.doc .blk .tx[data-keep]'); if (!tx) return;
  const para = it === 'insertParagraph' || it === 'insertLineBreak';
  const geri = it === 'deleteContentBackward';
  if (!para && !geri) return;
  if (para && Date.now() - _yazShiftEnter < 400) return; /* Shift+Enter: tarayıcı varsayılanı */
  const keep = tx.dataset.keep || '';
  const blkEl = tx.closest('.blk[data-b]'); if (!blkEl) return;
  const id = blkEl.dataset.b; const [b] = blockById(id); if (!b) return;
  const off = yazSecimOffsetleri(tx) || [0, 0]; const txt = tx.textContent;
  if (keep.charAt(0) === 't' && (b.t === 'line' || b.t === 'narr')) {
    if (para) {
      e.preventDefault();
      if (off[0] >= txt.length && off[1] >= txt.length) blkEkle(id, 'alt', '');
      else blkEkle(id, 'alt', txt.slice(off[1]), { once: txt.slice(0, off[0]) });
    } else if (txt === '') {
      const [, sid] = blockById(id);
      if (S.scenes[sid].blocks.length > 1) { e.preventDefault(); blkSil(id, true); }
    }
    return;
  }
  if (keep.charAt(0) === 'o' && b.t === 'choice') {
    const i = +keep.slice(keep.lastIndexOf('_') + 1);
    if (para) {
      e.preventDefault();
      if (i + 1 < b.options.length) blkOpt(id, i + 1, 0);
      else { mut('Seçenek', () => b.options.push({ text: '', to: null })); blkOpt(id, i + 1, 0); }
    } else if (txt === '' && b.options.length > 1) { e.preventDefault(); optSil(id, i, true); }
  }
}, true);
/* "Yazmaya başla" girişinde "/" (IME'de keydown key=Unidentified olabilir) */
function nlBeforeInput(e, inp) {
  if (e.inputType === 'insertText' && e.data === '/' && !inp.value) { e.preventDefault(); menu(inp, blockAddItems(), { hot: 0, onEsc: () => inp.focus() }); }
}

A.goScene = el => { U.scene = el.dataset.s; const l = lastLine(U.scene); U.sel = l ? { k: 'block', id: l.id } : { k: 'scene', id: U.scene }; render(); };

const SLASH = [['line', 'Konuşma', 'talk', 'Enter'], ['narr', 'Anlatım', 'book'], ['choice', 'Seçim', 'choice'], ['jump', 'Sahneye git', 'jump'], ['cond', 'Koşul', 'cond'], '-', ['bg', 'Arka plan', 'image'], ['music', 'Müzik', 'music']];
function blockAddItems() {
  const items = SLASH.map(x => x === '-' ? '-' : { label: x[1], icon: x[2], k: x[3], run: () => addBlock(x[0]) });
  const gruplar = {}; const sira = [];
  if (window.ROWL && ROWL.bloklar) Object.entries(ROWL.bloklar).forEach(([t, def]) => {
    if (!def) return;
    const g = def.grup || 'Diğer';
    if (!gruplar[g]) { gruplar[g] = []; sira.push(g); }
    gruplar[g].push({ label: def.ad || t, icon: def.ikon || 'plus', run: () => addBlock(t) });
  });
  sira.forEach(g => { items.push('-', { head: g }, ...gruplar[g]); });
  return items;
}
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
  else if (t === 'cond') { const ilkVar = S.vars[0]?.id || ''; b = { id: nid('b'), t, var: ilkVar, op: '=', value: condValDefault(ilkVar), to: null, elseTo: null, text }; }
  else if (window.ROWL && ROWL.bloklar && ROWL.bloklar[t]) {
    const def = ROWL.bloklar[t]; let ek = {};
    try { ek = typeof def.yeni === 'function' ? (def.yeni(U.scene) || {}) : {}; } catch (e) { console.warn('Blok oluşturma hatası (' + t + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Blok oluşturma hatası (' + t + ')', 'warn'); }
    b = { id: nid('b'), t, ...ek };
  }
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
  if (e.key === '/' && !inp.value) { e.preventDefault(); menu(inp, blockAddItems(), { hot: 0, onEsc: () => inp.focus() }); }
  else if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); const v = inp.value; inp.value = ''; addBlock(Object.keys(S.characters || {}).length ? 'line' : 'narr', v); setTimeout(() => $('#nl')?.focus()); }
}
function titleEdit(el) { if (!el._h) { H.past.push(snap()); el._h = 1; el._eski = scene().title; } scene().title = el.textContent; savedSoon(); }
function titleBitir(el) { const s = scene(); if (s && !String(s.title).trim()) { s.title = el._eski || 'Adsız sahne'; toast('Sahne adı boş olamaz, eski ad geri geldi.'); } render(); }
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
  const kayitli = window.ROWL && ROWL.efektler && ROWL.efektler[fx.t];
  if (kayitli && typeof kayitli.ozet === 'function') { try { return kayitli.ozet(fx) || ''; } catch (e) { console.warn('Efekt özeti hatası (' + fx.t + '): ' + (e && e.message ? e.message : e), e); return ''; } }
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
  const kayitli = window.ROWL && ROWL.efektler && ROWL.efektler[fx.t];
  if (kayitli && typeof kayitli.duzenleHtml === 'function') {
    const [blk] = blockById(U.sel.id);
    try { return kayitli.duzenleHtml(fx, blk) || ''; } catch (e) { console.warn('Efekt düzenleyici hatası (' + fx.t + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Efekt düzenleyici hatası (' + fx.t + ')', 'warn'); return '<p class="cap">Efekt düzenleyicisi açılamadı.</p>'; }
  }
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
    const kayitliFx = window.ROWL && ROWL.efektler && ROWL.efektler[fx.t];
    const info = LINE_FX[fx.t] || (kayitliFx ? [kayitliFx.ikon || 'sliders', kayitliFx.ad || fx.t] : ['sliders', fx.t]);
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
    ${list.length && list.every(fx => fx.t !== 'bekle' && !(window.ROWL && ROWL.efektler && ROWL.efektler[fx.t] && typeof ROWL.efektler[fx.t].uygula === 'function')) ? '<div class="cap">Bu efektler oyunda henüz çalışmıyor; satırda saklanır.</div>' : ''}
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
    const kayitli = window.ROWL && ROWL.efektler && ROWL.efektler[t];
    let base = {};
    if (kayitli && typeof kayitli.yeni === 'function') { try { base = kayitli.yeni() || {}; } catch (e) { console.warn('Efekt oluşturma hatası (' + t + '): ' + (e && e.message ? e.message : e), e); } }
    else base = JSON.parse(JSON.stringify(LINE_FX_DEF[t] || {}));
    if (t === 'ifade') {
      base.char = b.who || Object.keys(S.characters)[0] || 'nuri';
      base.face = S.characters[base.char]?.exprs[0]?.id || '';
    }
    b.effects.push({ id: nid('fx'), t, ...base });
  });
}
A.fxAdd = el => {
  const ek = [];
  if (window.ROWL && ROWL.efektler) Object.entries(ROWL.efektler).forEach(([t, def]) => {
    if (!def || LINE_FX[t]) return;
    ek.push({ label: def.ad || t, icon: def.ikon || 'sliders', run: () => addLineFx(t) });
  });
  menu(el, [
    { head: 'Satır içi efekt ekle' },
    ...Object.entries(LINE_FX).map(([t, [icn, lab]]) => ({ label: lab, icon: icn, run: () => addLineFx(t) })),
    ...(ek.length ? ['-', { head: 'Eklenti efektleri' }, ...ek] : []),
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

function optOpValueHtml(b, i, j, op) {
  const v = optVarById(op.var);
  const t = optVarType(v);
  const attrs = `class="field opt-op-val" data-a="optOpSet" data-b="${b.id}" data-i="${i}" data-j="${j}" data-k="value" data-tur="islem-degeri" aria-label="Değer"`;
  if (op.op === 'toggle' || op.op === 'clear' || op.op === 'del_key') return `<input ${attrs} value="—" disabled>`;
  if (t === 'bool') return `<select ${attrs}>${[[true, 'Evet'], [false, 'Hayır']].map(([val, lab]) => `<option value="${val}" ${Boolean(op.value) === val ? 'selected' : ''}>${lab}</option>`).join('')}</select>`;
  if (t === 'num') return `<input ${attrs} type="number" value="${esc(op.value ?? 0)}">`;
  return `<input ${attrs} value="${esc(op.value ?? '')}">`;
}
function optOpRowHtml(b, i, j, op) {
  const t = optVarType(optVarById(op.var));
  const opOpts = t === 'list'
    ? [['push', 'Listeye ekle'], ['remove', 'Listeden çıkar'], ['clear', 'Listeyi temizle']]
    : t === 'map'
      ? [['set_key', 'Anahtarı ayarla'], ['del_key', 'Anahtarı sil']]
      : [['set', 'Eşitle'], ['add', 'Artır'], ['sub', 'Azalt'], ['toggle', 'Tersine çevir']];
  const keyInput = t === 'map'
    ? `<input class="field opt-op-key" data-a="optOpSet" data-b="${b.id}" data-i="${i}" data-j="${j}" data-k="key" data-tur="islem-anahtari" value="${esc(op.key ?? '')}" placeholder="Anahtar" aria-label="Anahtar">`
    : '';
  const secondVal = t === 'map' && op.op === 'set_key'
    ? `<div class="opt-op-line">${optOpValueHtml(b, i, j, op)}</div>` : '';
  return `<div class="opt-op-row">
    <div class="opt-op-line">
      <select class="field opt-op-var" data-a="optOpSet" data-b="${b.id}" data-i="${i}" data-j="${j}" data-k="var" data-tur="islem-degisken" aria-label="Değişken">${(S.vars || []).map(v => `<option value="${esc(v.id)}" ${op.var === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
      <button type="button" class="ib opt-op-del" data-a="optOpDel" data-b="${b.id}" data-i="${i}" data-j="${j}" data-tip="Etkiyi sil" aria-label="Etkiyi sil">${ic('close', 13)}</button>
    </div>
    <div class="opt-op-line">
      <select class="field opt-op-kind" data-a="optOpSet" data-b="${b.id}" data-i="${i}" data-j="${j}" data-k="op" data-tur="islem-turu" aria-label="İşlem">${opOpts.map(([v, lab]) => `<option value="${v}" ${op.op === v ? 'selected' : ''}>${lab}</option>`).join('')}</select>
      ${t === 'map' ? keyInput : optOpValueHtml(b, i, j, op)}
    </div>
    ${secondVal}
  </div>`;
}
function optCondValueHtml(b, i, w) {
  const v = optVarById(w.var);
  const t = optVarType(v);
  const attrs = `class="field opt-cond-val" data-a="optCondSet" data-b="${b.id}" data-i="${i}" data-k="value" aria-label="Koşul değeri"`;
  if (t === 'bool') return `<select ${attrs}>${[[true, 'Evet'], [false, 'Hayır']].map(([val, lab]) => `<option value="${val}" ${Boolean(w.value) === val ? 'selected' : ''}>${lab}</option>`).join('')}</select>`;
  if (t === 'num') return `<input ${attrs} type="number" value="${esc(w.value ?? 0)}">`;
  return `<input ${attrs} value="${esc(w.value ?? '')}">`;
}
function optCondSectionHtml(b, i, single) {
  const o = b.options[i];
  const vars = S.vars || [];
  if (!vars.length) return `<div class="opt-cond-sec" style="margin-top:10px;padding-top:10px;box-shadow:inset 0 1px 0 var(--hair)"><span class="lab" style="margin-top:0">Seçenek koşulu</span><p class="cap" style="margin:0;line-height:17px">Koşul için önce bir değişken ekle.</p></div>`;
  const w = o.when && o.when.var ? { var: o.when.var, op: kosulOpAscii(o.when.op), value: o.when.value } : { var: vars[0].id, op: '=', value: condValDefault(vars[0].id) };
  const ifFalse = o.ifFalse === 'gizle' ? 'gizle' : 'kilitli';
  return `<div class="opt-cond-sec" style="margin-top:10px;padding-top:10px;box-shadow:inset 0 1px 0 var(--hair)">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span class="lab" style="margin-top:0">Seçenek koşulu</span>${o.when ? `<button type="button" class="b ghost" style="height:24px;padding:0 8px;color:var(--err)" data-a="optCondSet" data-b="${b.id}" data-i="${i}" data-k="clear">Kaldır</button>` : ''}</div>
    <div class="opt-op-line" style="margin-bottom:6px">
      <select class="field opt-cond-var" data-tur="secenek-kosul" data-a="optCondSet" data-b="${b.id}" data-i="${i}" data-k="var" aria-label="Koşul değişkeni">${vars.map(v => `<option value="${esc(v.id)}" ${w.var === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
      <select class="field opt-cond-op" data-a="optCondSet" data-b="${b.id}" data-i="${i}" data-k="op" aria-label="Koşul karşılaştırması" style="flex:none;width:64px">${KOSUL_OPS.map(([v, lab]) => `<option value="${v}" ${w.op === v ? 'selected' : ''}>${lab}</option>`).join('')}</select>
      ${optCondValueHtml(b, i, w)}
    </div>
    <label style="display:block;margin-bottom:6px"><span class="lab">Koşul tutmazsa</span>
      <select class="field" data-tur="secenek-kosul-tutmazsa" data-a="optCondSet" data-b="${b.id}" data-i="${i}" data-k="ifFalse" aria-label="Koşul tutmazsa">
        <option value="gizle" ${ifFalse === 'gizle' ? 'selected' : ''}>Gizle</option>
        <option value="kilitli" ${ifFalse === 'kilitli' ? 'selected' : ''}>Kilitli göster</option>
      </select>
    </label>
    <label style="display:block"><span class="lab">İpucu</span>
      <input class="field" data-tur="secenek-ipucu" data-a="optCondSet" data-b="${b.id}" data-i="${i}" data-k="ipucu" value="${esc(o.ipucu || '')}" placeholder="ör. Merakın artsın, bu seçenek açılır">
    </label>
  </div>`;
}
function optOpsSectionHtml(b, i, single) {
  const o = b.options[i];
  const ops = Array.isArray(o.ops) ? o.ops : [];
  return `<div class="opt-ops-sec">
    ${single ? '' : `<div class="opt-ops-title">${esc(o.text || ('Seçenek ' + (i + 1)))}</div>`}
    ${ops.length ? ops.map((op, j) => optOpRowHtml(b, i, j, op)).join('') : '<p class="cap" style="margin:0 0 8px;line-height:17px">Bu seçenek seçilince bir şey değişmez.</p>'}
    <button type="button" class="b sec opt-op-add" data-a="optOpAdd" data-b="${b.id}" data-i="${i}">${ic('plus', 13)}Etki ekle</button>
    ${optCondSectionHtml(b, i, single)}
  </div>`;
}
function optOpsHtml(b) {
  const selI = U.optSel && U.optSel.b === b.id && b.options[U.optSel.i] ? U.optSel.i : null;
  const head = `<div class="opt-ops"><span class="lab" style="margin-top:0">Seçilince</span>`;
  if (!(S.vars || []).length) {
    return `${head}<p class="cap" style="margin:0 0 8px;line-height:17px">Önce Değişkenler panelinden bir değişken ekle</p><button type="button" class="b ghost opt-open-vars" data-a="optOpenVars" style="padding-left:0;color:var(--acc-t)">Değişkenler panelini aç</button></div>`;
  }
  const switcher = selI === null ? '' : `<div class="opt-pick-row">${b.options.map((o, i) => `<button type="button" class="chip ${i === selI ? 'on' : ''}" data-a="optPick" data-b="${b.id}" data-i="${i}" aria-pressed="${i === selI}">${esc(o.text || ('Seçenek ' + (i + 1)))}</button>`).join('')}</div>`;
  const idxs = selI === null ? b.options.map((_, i) => i) : [selI];
  return `${head}${switcher}${idxs.map(i => optOpsSectionHtml(b, i, selI !== null)).join('')}</div>`;
}
A.optOpenVars = (el, e) => { e?.stopPropagation(); if (window.DOCK?.openPanel) DOCK.openPanel('degiskenler'); else toast('Değişkenler paneli açık değil'); };
A.optOpAdd = (el, e) => {
  e?.stopPropagation();
  const [b] = blockById(el.dataset.b); const i = +el.dataset.i; const o = b?.options?.[i];
  if (!o) return;
  const v = (S.vars || [])[0];
  if (!v) { refreshRight(); return; }
  mut('Seçilince etki ekle', () => { if (!Array.isArray(o.ops)) o.ops = []; o.ops.push(optOpDefault(v)); });
};
A.optOpDel = (el, e) => {
  e?.stopPropagation();
  const [b] = blockById(el.dataset.b); const i = +el.dataset.i; const j = +el.dataset.j; const o = b?.options?.[i];
  if (!o || !Array.isArray(o.ops) || !o.ops[j]) return;
  mut('Seçilince etki sil', () => { o.ops.splice(j, 1); });
};
A.optOpSet = (el, e) => {
  if (e && e.type && e.type !== 'change' && e.type !== 'input') return;
  const [b] = blockById(el.dataset.b); const i = +el.dataset.i; const j = +el.dataset.j; const o = b?.options?.[i];
  const cur = o?.ops?.[j];
  if (!cur) return;
  const next = { ...cur };
  const k = el.dataset.k;
  if (k === 'var') next.var = el.value;
  else if (k === 'op') next.op = el.value;
  else if (k === 'value') next.value = el.value;
  else if (k === 'key') next.key = el.value;
  else return;
  const normalized = optOpNormalize(next);
  if (JSON.stringify(normalized) === JSON.stringify(optOpNormalize(cur))) return;
  mut('Seçilince etki', () => { o.ops[j] = normalized; });
};
A.optCondSet = (el, e) => {
  const k = el.dataset.k;
  if (k !== 'clear' && e && e.type && e.type !== 'change' && e.type !== 'input') return;
  const [b] = blockById(el.dataset.b); const i = +el.dataset.i; const o = b?.options?.[i];
  if (!o) return;
  if (k === 'clear') { mut('Seçenek koşulu kaldır', () => { delete o.when; delete o.ifFalse; delete o.ipucu; }); return; }
  mut('Seçenek koşulu', () => {
    const vars = S.vars || [];
    if (!o.when || !o.when.var) {
      const ilk = vars[0];
      o.when = { var: ilk?.id || '', op: '=', value: ilk ? condValDefault(ilk.id) : '' };
      if (o.ifFalse !== 'gizle' && o.ifFalse !== 'kilitli') o.ifFalse = 'kilitli';
    }
    if (k === 'var') { o.when.var = el.value; o.when.value = condValDefault(el.value); }
    else if (k === 'op') o.when.op = kosulOpAscii(el.value);
    else if (k === 'value') o.when.value = condNormalizeValue(o.when.var, el.value);
    else if (k === 'ifFalse') o.ifFalse = el.value === 'gizle' ? 'gizle' : 'kilitli';
    else if (k === 'ipucu') o.ipucu = el.value;
    else return;
  });
};
document.addEventListener('change', e => {
  const el = e.target.closest?.('[data-a="optOpSet"]');
  if (el && A.optOpSet) A.optOpSet(el, e);
  const cel = e.target.closest?.('[data-a="optCondSet"]');
  if (cel && A.optCondSet && cel.dataset.k !== 'clear') A.optCondSet(cel, e);
});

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
        ${hookHtml('satirDenetci', b)}
        <div style="margin-top:auto;display:flex;gap:8px"><button class="b sec" data-a="delBlock" style="color:var(--err)">Satırı sil</button></div></div>`;
    }
    if (b && b.t === 'narr') return `<div class="insp" data-tur="denetci"><h3>Anlatım</h3><p class="cap" style="margin:0;color:var(--t2)">Anlatım konuşma kutusunda isimsiz görünür.</p>${lineEffectsHtml(b)}${hookHtml('satirDenetci', b)}<div style="margin-top:auto"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
    if (b && b.t === 'cond') {
      const wv = optVarById(b.var); const wt = optVarType(wv);
      const opNow = kosulOpAscii(b.op);
      const valCtrl = wt === 'bool'
        ? `<select class="field" data-tur="kosul-deger" onchange="condSet('value',this.value)" aria-label="Koşul değeri">${[[true, 'Evet'], [false, 'Hayır']].map(([val, lab]) => `<option value="${val}" ${Boolean(b.value) === val ? 'selected' : ''}>${lab}</option>`).join('')}</select>`
        : wt === 'num'
          ? `<input class="field" data-tur="kosul-deger" type="number" value="${esc(b.value ?? 0)}" onchange="condSet('value',this.value)" aria-label="Koşul değeri">`
          : `<input class="field" data-tur="kosul-deger" value="${esc(b.value ?? '')}" onchange="condSet('value',this.value)" aria-label="Koşul değeri">`;
      return `<div class="insp" data-tur="denetci"><h3>Koşul</h3>
        <label><span class="lab">Değişken</span><select class="field" data-tur="kosul-degisken" onchange="condSet('var',this.value)" aria-label="Koşul değişkeni"><option value="">Seçilmedi</option>${S.vars.map(v => `<option value="${v.id}" ${b.var === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
        <div style="display:grid;grid-template-columns:110px 1fr;gap:8px">
          <label><span class="lab">Karşılaştırma</span><select class="field" data-tur="kosul-karsilastirma" onchange="condSet('op',this.value)" aria-label="Karşılaştırma">${KOSUL_OPS.map(([v, lab]) => `<option value="${v}" ${opNow === v ? 'selected' : ''}>${lab}</option>`).join('')}</select></label>
          <label><span class="lab">Değer</span>${valCtrl}</label>
        </div>
        <div><span class="lab">Doğruysa git</span><button type="button" class="field" data-a="pickCondTo" data-b="${b.id}" data-tur="kosul-dogruysa" style="display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left"><span>${esc(S.scenes[b.to]?.title || 'Seç')}</span>${ic('down', 12, 'var(--t3)')}</button></div>
        <div><span class="lab">Değilse git</span><button type="button" class="field" data-a="pickCondElseTo" data-b="${b.id}" data-tur="kosul-degilse" style="display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left"><span>${esc(S.scenes[b.elseTo]?.title || 'Sıradaki satır')}</span>${ic('down', 12, 'var(--t3)')}</button></div>
        <p class="cap" style="margin:0;color:var(--t2)">${esc(condSummary(b))}</p>
        <div style="margin-top:auto"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
    }
    if (b && b.t === 'choice') return `<div class="insp" data-tur="denetci"><h3>Seçim</h3><p class="cap" style="margin:0;color:var(--t2)">Seçeneklerin yanındaki düğmeden nereye gideceğini seç. Seçilince bölümünden seçeneğin değiştireceği değişkeni ekle.</p>${optOpsHtml(b)}${hookHtml('secimDenetci', b)}<div style="margin-top:auto"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
    if (b && window.ROWL && ROWL.bloklar && ROWL.bloklar[b.t] && typeof ROWL.bloklar[b.t].denetciHtml === 'function') {
      try { return ROWL.bloklar[b.t].denetciHtml(b); }
      catch (e) { console.warn('Blok denetçisi hatası (' + b.t + '): ' + (e && e.message ? e.message : e), e); if (typeof log === 'function') log('Blok denetçisi hatası (' + b.t + ')', 'warn'); }
    }
    if (b) return `<div class="insp" data-tur="denetci"><h3>${KIND[b.t][1]}</h3><p class="cap" style="margin:0;color:var(--t2)">Oyun bu noktada başka sahneye geçer.</p><div style="margin-top:auto"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
  }
  const s = scene();
  return `<div class="insp" data-tur="denetci"><div><h3>${esc(s.title)}</h3><div class="cap" style="margin-top:2px">${esc(S.chapters.find(c => c.scenes.includes(U.scene))?.name || '')} bölümünde, ${s.blocks.length} blok</div></div>
    <div><span class="lab">Arka plan</span><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px" data-tur="arka-plan-sec">${[['cliff', 'Fener, gece'], ['town', 'Kasaba, akşam'], ['hills', 'Vadi, sis']].map(([k, ad]) => `<div style="min-width:0"><button data-a="setBg" data-k="${k}" style="position:relative;width:100%;aspect-ratio:16/10;border-radius:6px;overflow:hidden;${s.bg === k ? 'outline:1.5px solid var(--acc);outline-offset:1px' : 'outline:1px solid var(--line);outline-offset:-1px'}">${ART.scene(k)}</button><span class="cap" style="display:block;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ad)}</span></div>`).join('')}</div></div>
    <label><span class="lab">Müzik</span><select class="field" data-tur="sahne-muzik" onchange="sceneMusicSet(this.value)"><option value=""${s.music ? '' : ' selected'}>Önceki sahneden devam</option>${S.assets.filter(a => a.kind === 'music').map(a => `<option value="${esc(a.name)}"${s.music === a.name || s.music === a.id ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
    ${typeof sceneCompsBlock === 'function' ? sceneCompsBlock() : ''}
    ${hookHtml('sahneDenetci', U.scene)}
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
    U.ctab = 'ifadeler';
    sayfaAc('karakter');
    setTimeout(() => { if (typeof askCharName === 'function') askCharName(id); }, 30);
    toast('Yeni karakter eklendi ve satıra atandı');
    return;
  }
  mut('Satır', () => { b[k] = v; if (k === 'who' && S.characters[v] && !S.characters[v].exprs.some(e => e.id === b.face)) b.face = S.characters[v].exprs[0]?.id || ''; });
}
A.setFace = el => setLine('face', el.dataset.f);
A.setPos = el => setLine('pos', el.dataset.p);
function sceneMusicSet(v) { const sc = scene(); if (!sc) return; mut('Sahne müziği', () => { if (v) sc.music = v; else delete sc.music; }); }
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

SAYFA.yaz = {
  ad: 'Yaz',
  ikon: 'edit',
  ciz() {
    const s = scene();
    return `<div class="doc"><div class="docin">
      <h1 contenteditable="true" spellcheck="false" data-keep="title" data-tur="sahne-adi" oninput="titleEdit(this)" onkeydown="titleKey(event,this)" onblur="titleBitir(this)">${esc(s.title)}</h1>
      <div class="chips">${s.bg || s.bgUrl ? `<button class="chip" data-a="selScene" data-f="bg" data-tur="arka-plan">${ic('image', 13)}${esc({ cliff: 'Fener, gece', town: 'Kasaba, akşam', hills: 'Vadi, sis' }[s.bg] || 'Özel arka plan')}</button>` : `<button class="chip add" data-a="selScene" data-f="bg" data-tur="arka-plan">${ic('image', 13)}Arka plan seç</button>`}<button class="chip" data-a="selScene" data-f="music" data-tur="sahne-muzik-rozet">${ic('music', 13)}${esc(s.music || 'Önceki müzik')}</button><button class="chip add" data-a="selScene" data-f="atm" data-tur="atmosfer-rozet">${ic('plus', 12)}Atmosfer</button></div>
      ${(s.blocks || []).map(blockHtml).join('')}
      <div class="newline" data-tur="yeni-blok">${ic('plus', 14, 'var(--t4)')}<input id="nl" placeholder="Yazmaya başla ya da / ile ekle" onkeydown="nlKey(event,this)" onbeforeinput="nlBeforeInput(event,this)" aria-label="Yeni satır"></div>
    </div></div><button class="fab" data-a="fabYaz" aria-label="Ekle">${ic('plus', 24, 'currentColor', 2)}</button>`;
  },
  sonra(kok) { if (!kok || kok._bagli) return; kok._bagli = true; },
  denetci() { return inspector(); },
};
V.yaz = app => { app.innerHTML = shell('yaz'); };
/* E-2: sahne rozetleri sahne ayarlarını (Denetçi) açar ve ilgili alanı vurgular */
A.selScene = el => {
  U.sel = { k: 'scene', id: U.scene }; render();
  const f = el && el.dataset ? el.dataset.f : '';
  try { if (window.DOCK && DOCK.openPanel && !panelGorunur('denetci')) DOCK.openPanel('denetci'); } catch (e) { }
  setTimeout(() => {
    const hedef = f === 'bg' ? $('[data-tur="arka-plan-sec"]') : f === 'music' ? $('[data-tur="sahne-muzik"]') : f === 'atm' ? $('[data-a="compAdd"][data-sc="scene"]') : null;
    if (!hedef) return;
    try { hedef.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { }
    const kutu = hedef.closest('label, div') || hedef; kutu.classList.add('flash-hedef'); setTimeout(() => kutu.classList.remove('flash-hedef'), 1400);
    if (f !== 'bg' && hedef.focus) hedef.focus({ preventScroll: true });
  }, 60);
};
A.fabYaz = el => menu(el, blockAddItems());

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
    m.onclick = e => { const b = e.target.closest('[data-x]'); if (b) { closeMenu(); pick(b.dataset.x); } if (e.target.closest('[data-new]')) { closeMenu(); U.char = cid; sayfaAc('karakter'); } };
  }, { w: 312 });
}
A.exprPick = el => { const [b] = blockById(U.sel.id); if (!b) return; exprPop(el, b.who, b.face, id => setLine('face', id)); };
A.whoPick = (el, e) => { e?.stopPropagation(); const [b] = blockById(el.dataset.b); if (!b) return; U.sel = { k: 'block', id: b.id }; const chars = Object.entries(S.characters || {}); if (!chars.length) { menu(el, [{ head: 'Konuşan seç' }, { label: 'Önce bir karakter ekle', icon: 'person', disabled: true }, '-', { label: 'Karakter ekle', icon: 'plus', run: () => setLine('who', '__new__') }]); return; } menu(el, [{ head: 'Konuşan seç' }, ...chars.map(([id, c]) => ({ label: c.name, icon: 'person', checked: b.who === id, run: () => setLine('who', id) })), '-', { label: 'Yeni karakter…', icon: 'plus', run: () => setLine('who', '__new__') }]); };
A.openCharOf = (el, e) => { e.preventDefault(); const [b] = blockById(U.sel.id); U.char = (b?.who && S.characters[b.who]) ? b.who : (Object.keys(S.characters)[0] || ''); sayfaAc('karakter'); };
