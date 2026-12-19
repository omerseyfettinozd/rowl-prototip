/* Varlık kitaplığı: projenin koleksiyonu + bütün projelerin paylaştığı genel koleksiyon, ikisinde de klasörler. */
const AK = { all: ['grid', 'Tümü'], bg: ['image', 'Arka plan'], char: ['person', 'Karakter'], music: ['music', 'Müzik'], sound: ['sound', 'Ses'], font: ['book', 'Yazı tipi'] };
U.akind = 'all'; U.aq = ''; U.ascope = 'proje'; U.afolder = null; U.asset = U.asset || 'a1';
try { U.aDonustur = localStorage.getItem('rowl-varlik-donustur') === '1'; } catch (e) { U.aDonustur = false; }
/* Z2/VP-08 boyut biçimi + benzetim hesabı */
function boyutMetni(kb) { return kb > 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.round(kb) + ' KB'; }
function boyutKbAyir(s) { const m = /([\d.,]+)\s*(MB|KB)/i.exec(String(s || '')); if (!m) return 0; const n = parseFloat(m[1].replace(',', '.')) || 0; return /mb/i.test(m[2]) ? n * 1024 : n; }
function donusumHesap(f, img) {
  const kb = (Number(f.size) || 0) / 1024;
  const oran = img ? 0.35 : 0.65;
  const sonKb = Math.max(1, Math.round(kb * oran));
  const onceExt = (String(f.name.split('.').pop() || '').toUpperCase());
  return { tur: img ? 'webp' : 'ogg', yeniExt: img ? 'webp' : 'ogg', once: boyutMetni(kb) + (onceExt ? ', ' + onceExt : ''), sonraKb: sonKb, sonra: boyutMetni(sonKb) + ', ' + (img ? 'WEBP' : 'OGG') };
}
function aLisansDegisti(el, id) { const a = S.assets.find(x => x.id === id); if (a) mut('Yazı tipi lisansı', () => { a.lisans = el.value; }); }
function wave(seed, w = 170, h = 40, c = 'var(--t3)') { let x = seed * 9301 + 49297, out = ''; for (let i = 0; i < 42; i++) { x = (x * 9301 + 49297) % 233280; const a = 4 + (x / 233280) * (h - 8) * (0.45 + 0.55 * Math.abs(Math.sin(i / (3 + seed % 5) + seed))); out += `<rect x="${i * (w / 42)}" y="${(h - a) / 2}" width="${w / 42 - 1.4}" height="${a}" rx="1"/>`; } return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="${c}" aria-hidden="true">${out}</svg>`; }
function athumb(a) {
  if (a.url && a.kind === 'bg') return `<img src="${a.url}" alt="">`;
  if (a.kind === 'bg') return ART.scene(a.art);
  if (a.kind === 'char') { const c = S.characters[a.char]; return !c?.exprs.length ? `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--t3)">${ic('person', 26)}<span class="cap">İfade yok</span></div>` : `<div style="height:100%;aspect-ratio:200/250;align-self:flex-end;margin-top:12%">${exprArt(a.char, c.exprs[0].id)}</div>`; }
  if (a.kind === 'music' || a.kind === 'sound') return wave(a.seed || 5);
  if (a.kind === 'font') return `<span style="font-family:${a.name === 'Inter' ? 'Inter' : 'Literata'},serif;font-size:40px;line-height:1">Aa</span>`;
  return '';
}
const usedIn = a => a.kind === 'bg' ? Object.values(S.scenes).filter(s => (a.url ? s.bgUrl === a.url : s.bg === a.art && !s.bgUrl)).map(s => s.title) : a.kind === 'char' ? Object.values(S.scenes).filter(s => s.blocks.some(b => b.who === a.char)).map(s => s.title) : (a.kind === 'music' || a.kind === 'sound') ? Object.values(S.scenes).filter(s => s.music === a.name || (s.objs || []).some(o => o.comps.some(c => c.asset === a.id))).map(s => s.title) : a.kind === 'font' ? (S.playerUi?.projectTheme?.font === a.name ? ['Oyuncu arayüzü teması'] : []) : [];
/* B5: köken rozeti + kullanılmayan işareti */
const ORIGIN_TR = { ice: 'İçe aktarıldı', magaza: 'Mağaza', olusturuldu: 'Oluşturuldu' };
function originOf(a) { if (a.origin && ORIGIN_TR[a.origin]) return a.origin; if (a.from && String(a.from).startsWith('magaza:')) return 'magaza'; if (a.url) return 'ice'; return 'olusturuldu'; }
function kullanilmiyor(a) { return a.scope === 'proje' && !a.yerlesik && a.kind !== 'font' && !usedIn(a).length; }
const inProj = () => U.back && !['projeler', ''].includes(U.back);
function aInsp() {
  const a = S.assets.find(x => x.id === U.asset);
  if (!a) return `<div class="insp"><h3>Bir varlık seç</h3><p class="cap" style="margin:0">Ayrıntılarını ve hangi sahnelerde kullanıldığını burada görürsün.</p></div>`;
  const used = usedIn(a); const g = a.scope === 'genel'; const copied = S.assets.some(x => x.from === a.id);
  return `<div class="insp"><div style="position:relative;aspect-ratio:16/10;border-radius:8px;overflow:hidden;background:var(--can);display:flex;align-items:center;justify-content:center;outline:1px solid var(--line);outline-offset:-1px">${athumb(a)}</div>
    <div><div style="display:flex;align-items:flex-start;gap:6px"><h3 style="word-break:break-all;flex:1;cursor:text" data-a="aRen" data-id="${esc(a.id)}" data-tur="varlik-ad" data-tip="Adı değiştirmek için tıkla" tabindex="0" role="button">${esc(a.name)}</h3><button type="button" class="ib" data-a="aMenu" data-id="${esc(a.id)}" data-tur="varlik-menu" aria-label="Varlık işlemleri" data-tip="Varlık işlemleri">${ic('more', 14)}</button></div><div class="cap" style="margin-top:2px">${esc(a.meta)}</div></div>
    <div style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center"><span class="cap">Koleksiyon</span><span>${g ? 'Genel, bütün projeler' : esc(S.project.name)}</span><span class="cap">Köken</span><span data-tur="varlik-koken">${ORIGIN_TR[originOf(a)]}</span>${kullanilmiyor(a) ? `<span class="cap">Durum</span><span><span class="chip" data-tur="varlik-kullanilmayan" style="color:var(--warn)">${ic('warn', 11)}Kullanılmayan varlık</span></span>` : ''}<span class="cap">Klasör</span><button class="b ghost" data-a="aMove" style="justify-self:start;padding:0 6px;margin-left:-6px">${ic('folder', 13)}${esc(a.folder || 'Klasörsüz')}${ic('down', 11, 'var(--t3)')}</button>${a.size ? `<span class="cap">Dosya</span><span class="num">${esc(a.size)}</span>` : ''}${a.mobile ? `<span class="cap">Telefonda</span><span class="num">${esc(a.mobile)}, kendiliğinden</span>` : ''}</div>
    ${a.tags ? `<div><span class="lab">Etiketler</span><div style="display:flex;gap:6px;flex-wrap:wrap">${a.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div></div>` : ''}
    ${a.kind === 'font' ? `<div><span class="lab">Yazı tipi lisansı</span><select class="field" data-tur="varlik-font-lisans" onchange="aLisansDegisti(this,'${esc(a.id)}')" aria-label="Yazı tipi lisansı">${[['ofl','OFL'],['ticari','Ticari lisanslı'],['bilinmiyor','Bilinmiyor']].map(([v,l]) => `<option value="${v}" ${(a.lisans || 'bilinmiyor') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>${a.lisans === 'bilinmiyor' ? '<div class="cap" data-tur="varlik-font-lisans-uyari" style="margin-top:4px;color:var(--warn)">Lisansı bilinmeyen yazı tipi Sorunlar panelinde uyarı verir.</div>' : ''}</div>` : ''}
    ${a.donusturuldu ? `<div><span class="lab">Dönüştürme</span><div class="cap" data-tur="varlik-donusturme">${esc(a.donusturTur === 'ogg' ? 'Ses OGG olarak' : 'Görsel WebP olarak')} dönüştürüldü (benzetim): Önce <span class="num">${esc(a.donusturOnce || '—')}</span> → Sonra <span class="num">${esc(a.donusturSonra || a.size || '—')}</span> <span class="chip" data-tur="varlik-donusturuldu">Dönüştürüldü</span></div><div class="cap" style="margin-top:3px">Prototipte benzetim: gerçek dosya üretilmez; boyut tahmini gösterilir.</div></div>` : ''}
    ${a.kind === 'bg' && (a.url || /PNG/.test(a.size || '') || /PNG/.test(a.meta || '')) && !a.donusturuldu ? `<div><span class="lab">WebP</span>${a.webpCevir ? `<div class="cap" data-tur="varlik-webp-durumu">WebP benzetimi uygulandı: görüntü küçültüldü sayılır.</div>` : `<button class="b sec" data-a="aWebpCevir" data-tur="varlik-webp-cevir">${ic('image', 13)}WebP’ye çevir (benzetim)</button>`}</div>` : ''}
    ${a.kind === 'sound' && !a.donusturuldu ? `<div><span class="lab">Dönüştürme</span><button class="b sec" data-a="aOggCevir" data-tur="varlik-ogg-cevir">${ic('sound', 13)}OGG’ye çevir (benzetim)</button></div>` : ''}
    ${g ? '' : `<div><span class="lab">Kullanıldığı yerler</span>${used.length ? used.map(t => `<div class="row" style="padding-left:8px;cursor:default">${ic('image', 13, 'var(--t3)')}${esc(t)}</div>`).join('') : '<div class="cap">Henüz hiçbir sahnede yok</div>'}</div>`}
    <div style="margin-top:auto;display:flex;gap:8px;flex-wrap:wrap">
      ${g ? `<button class="b pri" data-a="aToProj" ${copied ? 'disabled' : ''}>${ic(copied ? 'check' : 'plus', 13)}${copied ? 'Projede var' : esc(S.project.name) + ' projesine ekle'}</button>` : a.kind === 'bg' ? `<button class="b pri" data-a="useBg">${ic('image', 13)}${esc(scene().title)} sahnesinde kullan</button>` : a.kind === 'char' ? `<button class="b pri" data-a="aChar" data-c="${a.char}">${ic('person', 13)}Karakteri aç</button>` : ''}
      ${!g && a.kind !== 'char' ? `<button class="b sec" data-a="aToGen" ${copied ? 'disabled' : ''}>${copied ? 'Genel koleksiyonda' : 'Genel koleksiyona kaydet'}</button>` : ''}
      <button class="b sec" data-a="aDel" style="color:var(--err)">Sil</button></div></div>`;
}
function folderRows(scope) {
  const fs = S.folders[scope]; const cnt = f => S.assets.filter(a => a.scope === scope && (f == null || a.folder === f)).length;
  const row = (f, label, icn) => `<button class="row frow ${U.ascope === scope && U.afolder === f ? 'on' : ''}" style="padding-left:${f == null ? 8 : 24}px" data-a="aFolder" data-s="${scope}" data-f="${f == null ? '' : esc(f)}" data-drop="${scope}|${f == null ? '' : esc(f)}">${ic(icn, 14, 'var(--t3)')}<span class="fnm" style="flex:1">${esc(label)}</span><span class="cap num">${cnt(f)}</span></button>`;
  return row(null, scope === 'proje' ? S.project.name : 'Genel koleksiyon', scope === 'proje' ? 'book' : 'grid') + fs.map(f => row(f, f, 'folder')).join('') + `<button class="row" style="padding-left:24px;color:var(--t3)" data-a="aNewFolder" data-s="${scope}">${ic('plus', 13)}<span>Yeni klasör</span></button>`;
}
function varlikGovde(panel) {
  const q = U.aq.toLocaleLowerCase('tr');
  const list = S.assets.filter(a => a.scope === U.ascope && (U.afolder == null || a.folder === U.afolder) && (U.akind === 'all' || a.kind === U.akind) && (!q || a.name.toLocaleLowerCase('tr').includes(q) || (a.tags || []).some(t => t.includes(q))));
  if (!list.some(a => a.id === U.asset)) U.asset = list[0]?.id || null;
  const left = `<aside class="isl left pg-sol"><div class="pg-sol-liste" style="padding:8px;flex:1;overflow:auto"><div class="mhead" style="padding-left:8px">Bu proje</div>${folderRows('proje')}<div class="mhead" style="padding-left:8px;margin-top:10px">Bütün projeler</div>${folderRows('genel')}</div>
    <div class="leftfoot"><div class="cap" style="padding:2px 4px;line-height:16px">Bir varlığı klasöre sürükleyerek taşı. Klasöre ya da varlığa sağ tıkla: yeniden adlandır, sil. Genel koleksiyondakiler her projede kullanılabilir.</div></div></aside>`;
  const tile = a => `<button class="at ${U.asset === a.id ? 'on' : ''}" data-a="aPick" data-id="${a.id}" draggable="true"><div class="th">${athumb(a)}${a.kind === 'char' && !S.characters[a.char]?.exprs.length ? `<span class="tag err">${ic('warn', 11)}Resim yok</span>` : a.isNew ? `<span class="tag" style="color:var(--acc-t)">Yeni</span>` : ''}${a.kind === 'char' && S.characters[a.char]?.anims.length ? `<span class="badge">${ic('play', 9)}${S.characters[a.char].anims.length} animasyon</span>` : ''}<span class="tag ov-koken">${ORIGIN_TR[originOf(a)]}</span>${kullanilmiyor(a) ? `<span class="tag ov-kullanilmayan" data-tur="varlik-kullanilmayan">Kullanılmayan</span>` : ''}${a.webpCevir ? `<span class="tag ov-webp">WebP</span>` : ''}${a.donusturuldu ? `<span class="tag" data-tur="varlik-donusturuldu-rozet">Dönüştürüldü</span>` : ''}</div><div style="padding:0 2px"><div style="font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a.name)}</div><div class="cap" style="margin-top:2px">${esc(a.meta)}</div></div></button>`;
  const title = U.afolder ?? (U.ascope === 'proje' ? S.project.name : 'Genel koleksiyon');
  const mid = `<div class="canvtop" style="height:auto;min-height:52px;flex-wrap:wrap;gap:8px;padding:8px 10px 8px 14px"><div class="crumb">${ic(U.afolder ? 'folder' : U.ascope === 'proje' ? 'book' : 'grid', 14)}<b>${esc(title)}</b><span class="cap num">${list.length} varlık</span></div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><div class="search" style="margin:0;width:200px">${ic('search', 13)}<input placeholder="Ad ya da etiketle ara" value="${esc(U.aq)}" data-keep="aq" oninput="U.aq=this.value;render()" aria-label="Varlık ara"></div><label class="cap" style="display:inline-flex;align-items:center;gap:6px;min-height:44px" data-tur="varlik-donustur-sec"><input type="checkbox" id="aDonustur" ${U.aDonustur ? 'checked' : ''} onchange="U.aDonustur=this.checked;try{localStorage.setItem('rowl-varlik-donustur',this.checked?'1':'0')}catch(e){}"> Dönüştür (WebP/OGG)</label><button class="b pri" data-a="aImport">${ic('plus', 13)}İçe aktar</button><button type="button" class="ib pg-more" data-a="pgVarlikMenu" aria-label="Diğer araçlar" aria-haspopup="menu">${ic('more', 15)}</button></div></div>
    <div class="chipsx pg-sec" style="padding:10px 14px 0">${Object.entries(AK).map(([k, [i, n]]) => `<button class="chip ${U.akind === k ? 'on' : ''}" data-a="aKind" data-k="${k}">${ic(i, 12)}${n}</button>`).join('')}</div>
    <div style="flex:1;overflow:auto;padding:14px 16px 16px" id="agrid">${list.length ? `<div class="agrid">${list.map(tile).join('')}</div>` : `<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center"><div style="font-weight:500">${q ? `“${esc(U.aq)}” ile eşleşen varlık yok` : 'Bu klasör boş'}</div><div class="cap">Dosyaları buraya sürükleyip bırak; ${U.afolder ? esc(U.afolder) + ' klasörüne' : 'bu koleksiyona'} eklenir.</div></div>`}</div>
    <div class="drop" id="drop">Bırak, ${esc(title)} içine eklensin</div><input type="file" id="afile" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif,audio/ogg,audio/mpeg,audio/wav,audio/flac,audio/mp4,.png,.jpg,.jpeg,.webp,.gif,.svg,.avif,.ogg,.mp3,.wav,.flac,.m4a" multiple hidden onchange="aFiles(this.files)">`;
  return {
    left,
    ana: `<main class="isl mid${panel ? ' pg-ana' : ''}" id="amid">${mid}</main>`,
    sag: `<div class="right${panel ? ' pg-sag' : ''}"><section class="isl" style="flex:1;min-height:0;display:flex;flex-direction:column">${aInsp()}</section></div>`,
  };
}
function varlikSonra(kok) {
  const root = kok && kok.querySelector ? kok : document;
  const m = root.querySelector('#amid') || $('#amid'); if (!m || m._bagli) return; m._bagli = true;
  const drop = root.querySelector('#drop'); let dc = 0;
  m.addEventListener('dragenter', e => { if (!e.dataTransfer.types.includes('Files')) return; e.preventDefault(); dc++; drop?.classList.add('on'); });
  m.addEventListener('dragover', e => e.preventDefault());
  m.addEventListener('dragleave', () => { if (--dc <= 0) { dc = 0; drop?.classList.remove('on'); } });
  m.addEventListener('drop', e => { e.preventDefault(); dc = 0; drop?.classList.remove('on'); if (e.dataTransfer.files.length) aFiles(e.dataTransfer.files); });
  (root.querySelector('#agrid') || $('#agrid'))?.addEventListener('dragstart', e => { const t = e.target.closest('.at'); if (t) { e.dataTransfer.setData('text/rowl-asset', t.dataset.id); e.dataTransfer.effectAllowed = 'move'; } });
  $$('[data-drop]', root).forEach(r => { r.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/rowl-asset')) { e.preventDefault(); r.classList.add('dropon'); } }); r.addEventListener('dragleave', () => r.classList.remove('dropon'));
    r.addEventListener('drop', e => { const id = e.dataTransfer.getData('text/rowl-asset'); if (!id) return; e.preventDefault(); e.stopPropagation(); const [sc, f] = r.dataset.drop.split('|'); moveAsset(id, sc, f || null); }); });
  $$('.frow', root).forEach(r => r.addEventListener('dblclick', () => { if (!r.dataset.f) return; const sc = r.dataset.s, old = r.dataset.f; renameInline(r.querySelector('.fnm'), old, v => { if (S.folders[sc].includes(v)) { toast('Bu adda klasör var'); render(); return; } mut('Klasör', () => { S.folders[sc] = S.folders[sc].map(x => x === old ? v : x); S.assets.forEach(a => { if (a.scope === sc && a.folder === old) a.folder = v; }); if (U.afolder === old) U.afolder = v; }); }); }));
  if (kok) kok._bagli = true;
}
SAYFA.varliklar = {
  ad: 'Varlıklar',
  ikon: 'grid',
  ciz() {
    const g = varlikGovde(true);
    return `<div class="pg pg-varliklar">${g.left}${g.ana}${g.sag}</div>`;
  },
  sonra(kok) { varlikSonra(kok); },
};
V.varliklar = app => {
  const g = varlikGovde(false);
  app.innerHTML = `<header class="top"><div class="l"><button class="b ghost" data-a="aExit">${ic('back', 14)}<span>${inProj() ? 'Düzenleyiciye dön' : 'Projeler'}</span></button></div>${inProj() ? topNavHtml('varliklar') : '<div class="c" style="font-weight:500">Varlık kitaplığı</div>'}<div class="r">${typeof panelYardimBtn === 'function' ? panelYardimBtn('varliklar') : ''}<button class="ib" data-a="moreMenu" aria-label="Diğer">${ic('more', 16)}</button></div></header>
    <div class="work">${g.left}${g.ana}${g.sag}</div>`;
  varlikSonra(app);
};
function moveAsset(id, sc, f) {
  const a = S.assets.find(x => x.id === id); if (!a) return;
  if (a.scope !== sc) { const c = { ...JSON.parse(JSON.stringify(a)), id: nid('a'), scope: sc, folder: f || (sc === 'proje' ? S.folders.proje[0] : S.folders.genel[0]), origin: originOf(a), from: a.id, isNew: true }; mut('Kopyala', () => { S.assets.push(c); }); toast(sc === 'genel' ? `${a.name} genel koleksiyona kopyalandı` : `${a.name} projeye eklendi`); return; }
  mut('Taşı', () => { a.folder = f; }); toast(`${a.name} ${f ? f + ' klasörüne' : 'klasör dışına'} taşındı`);
}
/* B5 biçim kapısı: uzantı öncelikli, MIME yedek; desteklenmeyen açıkça reddedilir */
const VARLIK_RESIM_EXT = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif'];
const VARLIK_SES_EXT = ['ogg', 'mp3', 'wav', 'flac', 'm4a', 'aac'];
function aFiles(files) {
  const fs = [], reddedilen = [];
  [...files].forEach(f => {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    const extImg = VARLIK_RESIM_EXT.includes(ext), extSes = VARLIK_SES_EXT.includes(ext);
    const mimeImg = /^image\//.test(f.type || ''), mimeSes = /^audio\//.test(f.type || '');
    if (extImg || (!extSes && mimeImg)) fs.push({ f, img: true });
    else if (extSes || (!extImg && mimeSes)) fs.push({ f, img: false });
    else reddedilen.push(f);
  });
  if (reddedilen.length) {
    const msg = `Eklenmedi: ${reddedilen.map(f => f.name).join(', ')} (desteklenmeyen biçim). Yalnız resim (PNG, JPG, WebP, GIF, SVG, AVIF) ve ses (OGG, MP3, WAV, FLAC) eklenebilir.`;
    log(msg, 'err'); toast(msg);
    if (!fs.length) return;
  }
  if (!fs.length) return; /* B-04: boş dosya seçimi sessizce çıkılır */
  const before = snap(); let last;
  const donustur = (() => { const cb = document.getElementById('aDonustur'); return cb ? !!cb.checked : !!U.aDonustur; })();
  fs.forEach(({ f, img }) => {
    const url = URL.createObjectURL(f); const kb = f.size / 1024;
    const don = donustur ? donusumHesap(f, img) : null;
    const yeniAd = don ? f.name.replace(/\.[^.]+$/, '') + '.' + don.yeniExt : f.name;
    const a = { id: nid('a'), name: yeniAd, kind: img ? 'bg' : 'sound', url, origin: 'ice', meta: img ? 'Arka plan' : (don ? 'Ses, OGG (dönüştürüldü)' : 'Ses'), size: don ? don.sonra : (kb > 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.round(kb) + ' KB') + ', ' + (f.name.split('.').pop() || '').toUpperCase(), seed: f.size % 50, scope: U.ascope, folder: U.afolder ?? (U.ascope === 'proje' ? S.folders.proje[0] : null), isNew: true };
    if (don) { a.donusturuldu = true; a.donusturTur = don.tur; a.donusturOnce = don.once; a.donusturSonra = don.sonra; if (img) a.webpCevir = true; }
    if (img) { const im = new Image(); im.onload = () => { a.meta = `Arka plan, ${im.naturalWidth}×${im.naturalHeight}` + (don ? ', WebP (dönüştürüldü)' : ''); a.mobile = don ? 'WebP benzetimiyle küçültüldü' : 'WebP, küçültülecek'; if (panelGorunur('varliklar')) render(); }; im.src = url; }
    S.assets.unshift(a); last = a;
  });
  H.past.push(before); H.fut = []; U.asset = last.id; U.akind = 'all'; render(); toast(`${fs.length === 1 ? fs[0].f.name : fs.length + ' dosya'} ${U.ascope === 'proje' ? S.project.name + ' projesine' : 'genel koleksiyona'} eklendi${reddedilen.length ? `. ${reddedilen.length} dosya desteklenmeyen biçimde olduğu için eklenmedi.` : ''}${donustur ? '. Dönüştürme benzetimi uygulandı; önce/sonra boyutu varlık denetçisinde.' : ''}`);
}
/* B-13: varlık yeniden adlandırma, klasör yeniden adlandırma ve silme, sağ tık menüleri */
async function aAdDegistir(id) {
  const a = S.assets.find(x => x.id === id); if (!a) return;
  const v = await adSor({ title: 'Varlığı yeniden adlandır', body: a.url ? 'Dosyanın kendisi değişmez, yalnız kitaplıktaki adı değişir.' : '', deger: a.name, ok: 'Adı değiştir', max: 80 });
  if (!v || v === a.name) return;
  const ayni = S.assets.some(x => x !== a && x.scope === a.scope && x.name === v);
  const eski = a.name;
  mut('Varlık adı', () => {
    a.name = v;
    Object.values(S.scenes).forEach(sc => { if (sc.music === eski) sc.music = v; });
    if (a.kind === 'font' && S.playerUi?.projectTheme?.font === eski) S.playerUi.projectTheme.font = v;
  });
  toast(ayni ? `Ad değişti. Aynı adda başka bir varlık da var: ${v}` : `${eski} artık ${v}`);
}
A.aRen = el => aAdDegistir(el?.dataset?.id || U.asset);
async function aKlasorAdDegistir(sc, f) {
  const v = await adSor({ title: 'Klasörü yeniden adlandır', deger: f, ok: 'Adı değiştir', max: 60 });
  if (!v || v === f) return;
  if (S.folders[sc].includes(v)) { toast('Bu adda klasör var'); return; }
  mut('Klasör adı', () => { S.folders[sc] = S.folders[sc].map(x => x === f ? v : x); S.assets.forEach(a => { if (a.scope === sc && a.folder === f) a.folder = v; }); if (U.afolder === f) U.afolder = v; });
}
async function aKlasorSil(sc, f) {
  const n = S.assets.filter(a => a.scope === sc && a.folder === f).length;
  const ust = sc === 'proje' ? S.project.name : 'Genel koleksiyon';
  if (n) {
    const ok = await confirmDlg({ title: `${f} klasörü silinsin mi?`, body: `İçindeki ${n} varlık silinmez; ${ust} düzeyine çıkar. Ctrl Z ile geri alabilirsin.`, ok: 'Klasörü sil', danger: true });
    if (!ok) return;
  }
  mut('Klasör sil', () => { S.folders[sc] = S.folders[sc].filter(x => x !== f); S.assets.forEach(a => { if (a.scope === sc && a.folder === f) a.folder = null; }); if (U.afolder === f && U.ascope === sc) U.afolder = null; });
  toast(n ? `${f} silindi, ${n} varlık ${ust} düzeyine çıktı` : `${f} silindi`, () => A.undo());
}
function aKlasorMenuItems(sc, f) {
  return [
    { label: 'Yeniden adlandır', icon: 'edit', run: () => aKlasorAdDegistir(sc, f) },
    { label: 'Sil', icon: 'trash', danger: true, run: () => aKlasorSil(sc, f) },
  ];
}
function aMenuItems(id) {
  const a = S.assets.find(x => x.id === id); if (!a) return [];
  return [
    { label: 'Yeniden adlandır', icon: 'edit', run: () => aAdDegistir(id) },
    { label: 'Klasöre taşı', icon: 'folder', sub: () => [...S.folders[a.scope].map(f => ({ label: f, icon: f === a.folder ? 'check' : 'folder', run: () => moveAsset(a.id, a.scope, f) })), { label: 'Klasör dışına', icon: 'grid', run: () => moveAsset(a.id, a.scope, null) }] },
    '-',
    { label: 'Sil', icon: 'trash', danger: true, run: () => { U.asset = id; A.aDel(); } },
  ];
}
document.addEventListener('contextmenu', e => {
  const fr = e.target.closest && e.target.closest('#amid, .pg-sol, .frow') && e.target.closest('.frow[data-f]');
  if (fr && fr.dataset.f) { e.preventDefault(); menu(null, [{ head: fr.dataset.f }, ...aKlasorMenuItems(fr.dataset.s, fr.dataset.f)], { x: e.clientX, y: e.clientY }); return; }
  const at = e.target.closest && e.target.closest('.at[data-id]');
  if (at) { e.preventDefault(); U.asset = at.dataset.id; $$('.at.on').forEach(x => x.classList.remove('on')); at.classList.add('on'); menu(null, [{ head: S.assets.find(x => x.id === at.dataset.id)?.name || 'Varlık' }, ...aMenuItems(at.dataset.id)], { x: e.clientX, y: e.clientY }); }
});
A.aMenu = (el, e) => { if (e) e.stopPropagation(); menu(el, aMenuItems(el.dataset.id || U.asset)); };
A.aFolder = el => { U.ascope = el.dataset.s; U.afolder = el.dataset.f || null; render(); };
A.aNewFolder = el => { const sc = el.dataset.s; let n = 'Yeni klasör', i = 2; while (S.folders[sc].includes(n)) n = 'Yeni klasör ' + i++; mut('Klasör', () => { S.folders[sc].push(n); U.ascope = sc; U.afolder = n; }); const r = $(`.frow[data-s="${sc}"][data-f="${n}"] .fnm`); if (r) renameInline(r, n, v => mut('Klasör', () => { S.folders[sc] = S.folders[sc].map(x => x === n ? v : x); U.afolder = v; })); };
A.aMove = el => { const a = S.assets.find(x => x.id === U.asset); menu(el, [{ head: 'Klasöre taşı' }, ...S.folders[a.scope].map(f => ({ label: f, icon: f === a.folder ? 'check' : 'folder', run: () => moveAsset(a.id, a.scope, f) })), { label: 'Klasörsüz', icon: a.folder ? '' : 'check', run: () => moveAsset(a.id, a.scope, null) }]); };
A.aToProj = () => moveAsset(U.asset, 'proje', null);
A.aToGen = () => moveAsset(U.asset, 'genel', null);
A.aKind = el => { U.akind = el.dataset.k; render(); };
A.aPick = el => { U.asset = el.dataset.id; render(); };
A.aImport = () => $('#afile').click();
A.aExit = () => go(inProj() && !['varliklar', 'onizleme'].includes(U.back) ? U.back : 'projeler');
A.aChar = el => { U.char = el.dataset.c; sayfaAc('karakter'); };
A.pgVarlikMenu = el => menu(el, [{ head: 'Varlık türü' }, ...Object.entries(AK).map(([k, [i, n]]) => ({ label: n, icon: i, checked: U.akind === k, run: () => { U.akind = k; render(); } }))]);
A.useBg = () => { const a = S.assets.find(x => x.id === U.asset); mut('Arka plan', () => { if (a.url) scene().bgUrl = a.url; else { scene().bg = a.art; delete scene().bgUrl; } }); toast(`${scene().title} sahnesinin arka planı değişti`); };
A.aDel = async () => { const a = S.assets.find(x => x.id === U.asset); const used = a.scope === 'proje' ? usedIn(a) : []; const ok = await confirmDlg({ title: `${a.name} silinsin mi?`, body: a.scope === 'genel' ? 'Genel koleksiyondan kalkar; projelere eklenmiş kopyalar kalır. Ctrl Z ile geri alabilirsin.' : used.length ? `${used.length} sahnede kullanılıyor; orada boş görünecek. Ctrl Z ile geri alabilirsin.` : 'Hiçbir sahnede kullanılmıyor. Ctrl Z ile geri alabilirsin.', ok: 'Sil', danger: true }); if (!ok) return; const before = snap(); mut('Varlık sil', () => { S.assets = S.assets.filter(x => x !== a); U.asset = null; }); toast(`${a.name} silindi`, () => { restore(before); U.asset = a.id; render(); }); };
/* B5+Z2/VP-08: WebP/OGG'ye çevir benzetimi (gerçek dönüştürme yok; önce/sonra boyutu gösterilir) */
A.aWebpCevir = () => {
  const a = S.assets.find(x => x.id === U.asset); if (!a || a.kind !== 'bg') return;
  const onceKb = boyutKbAyir(a.size) || 800; const sonraKb = Math.max(1, Math.round(onceKb * 0.35));
  mut('WebP benzetimi', () => {
    a.donusturOnce = a.size; a.donusturSonra = boyutMetni(sonraKb) + ', WEBP';
    a.donusturuldu = true; a.donusturTur = 'webp'; a.webpCevir = true; a.size = a.donusturSonra; a.mobile = 'WebP benzetimi, küçültüldü';
    a.name = String(a.name).replace(/\.[^.]+$/, '') + '.webp';
  });
  toast(a.name + ' WebP benzetimiyle küçültüldü: ' + a.donusturOnce + ' → ' + a.donusturSonra + ' (gerçek dönüştürme yok)');
};
A.aOggCevir = () => {
  const a = S.assets.find(x => x.id === U.asset); if (!a || a.kind !== 'sound') return;
  const onceKb = boyutKbAyir(a.size) || 600; const sonraKb = Math.max(1, Math.round(onceKb * 0.65));
  mut('OGG benzetimi', () => {
    a.donusturOnce = a.size; a.donusturSonra = boyutMetni(sonraKb) + ', OGG';
    a.donusturuldu = true; a.donusturTur = 'ogg'; a.size = a.donusturSonra;
    a.name = String(a.name).replace(/\.[^.]+$/, '') + '.ogg'; a.meta = 'Ses, OGG (dönüştürüldü)';
  });
  toast(a.name + ' OGG benzetimiyle dönüştürüldü: ' + a.donusturOnce + ' → ' + a.donusturSonra + ' (gerçek dönüştürme yok)');
};
