/* Envanter (çanta), tıklanabilir alan ve harita (A6).
   Sözleşme: _referans/GENISLEME-SOZLESME.md. Yalnız ek-envanter.js/.css bu pakete aittir.
   Çanta kararı 36: eşya kimlikleri bir liste değişkeninde durur. */
(function () {
  'use strict';
  const R = window.ROWL;
  if (!R) return;

  const DURUM = { selItem: null, selMap: null, selPin: null, secili: null, suruklenen: null };

  /* ---------- küçük yardımcılar ---------- */
  const $ = q => document.querySelector(q);
  const esc2 = s => (typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const S_E = () => { try { return S; } catch (e) { return null; } };
  const ikonVarMi = n => { try { return !!(window.ICONS && ICONS[n]); } catch (e) { return false; } };
  const ic2 = (n, s) => { try { return typeof ic === 'function' ? ic(n, s || 14) : ''; } catch (e) { return ''; } };
  const mut2 = (lab, fn) => {
    let calisti = false;
    const sarmal = (...a) => { calisti = true; return fn(...a); };
    try {
      if (typeof mut === 'function') { mut(lab, sarmal); return; }
    } catch (e) {
      /* mut, işi yaptıktan sonra çizimde takılırsa iş ikinci kez yapılmaz */
      if (calisti) return;
    }
    if (!calisti) { try { fn(); } catch (e) { } }
    try { if (typeof render === 'function') render(); } catch (e) { }
  };
  const nid2 = p => { try { return typeof nid === 'function' ? nid(p) : p + Date.now(); } catch (e) { return p + Date.now(); } };
  const toast2 = m => { try { if (typeof toast === 'function') toast(m); } catch (e) { } };
  const oyGet = () => { try { return OY; } catch (e) { return null; } };
  function esyalar() { const s = S_E(); if (!s) return []; if (!Array.isArray(s.esyalar)) s.esyalar = []; return s.esyalar; }
  function haritalar() { const s = S_E(); if (!s) return []; if (!Array.isArray(s.haritalar)) s.haritalar = []; s.haritalar.forEach(h => { if (!Array.isArray(h.pins)) h.pins = []; }); return s.haritalar; }
  const esyaById = id => esyalar().find(x => x.id === id) || null;
  const esyaAdi = id => { const e = id && esyaById(id); return e ? e.ad : (id ? '(silinmiş eşya)' : ''); };
  function haritaById(id) { return haritalar().find(h => h.id === id) || null; }
  function selHtml(opts, val, attrs) {
    return `<select class="field" ${attrs || ''}>${opts.map(([v, n]) => `<option value="${esc2(v)}" ${String(val ?? '') === String(v) ? 'selected' : ''}>${esc2(n)}</option>`).join('')}</select>`;
  }
  const sahneOpts = bosEtiket => [['', bosEtiket || 'Seçilmedi'], ...Object.entries(S_E()?.scenes || {}).map(([id, s]) => [id, s.title])];
  const varOpts = bosEtiket => [['', bosEtiket || 'Seçilmedi'], ...(S_E()?.vars || []).map(v => [v.id, v.name])];
  const esyaOpts = bosEtiket => [['', bosEtiket || 'Seçilmedi'], ...esyalar().map(e => [e.id, e.ad])];
  const OP_LISTE = [['set', 'Ayarla'], ['add', 'Arttır'], ['sub', 'Azalt'], ['toggle', 'Değiştir']];

  /* ---------- çanta: liste değişkeni (karar 36) ---------- */
  function cantaVarId(tercih) {
    const vars = S_E()?.vars || [];
    if (tercih && vars.some(v => v.id === tercih)) return tercih;
    if (vars.some(v => v.id === 'canta')) return 'canta';
    const liste = vars.find(v => Array.isArray(v.v) || /list/i.test(String(v.type || '')));
    return liste ? liste.id : '';
  }
  function cantaDizisi(OY, tercih) {
    if (!OY || !OY.st || !OY.st.vars) { if (OY) OY._cantaYedek = OY._cantaYedek || []; return OY ? OY._cantaYedek : []; }
    const id = cantaVarId(tercih);
    if (!id) { OY._cantaYedek = OY._cantaYedek || []; return OY._cantaYedek; }
    if (!Array.isArray(OY.st.vars[id])) OY.st.vars[id] = [];
    /* OY.reset vars'ı S.vars varsayılanıyla paylaşır; çanta başlangıç dizisini kopyala ki yeni oyun eskiyi taşımasın */
    const def = (S_E()?.vars || []).find(v => v.id === id);
    if (def && OY.st.vars[id] === def.v) OY.st.vars[id] = Array.isArray(def.v) ? def.v.slice() : [];
    return OY.st.vars[id];
  }
  const bagHas = (OY, item, tercih) => !!item && cantaDizisi(OY, tercih).includes(item);
  function bagGive(OY, item, tercih) {
    if (!OY || !item) return false;
    const d = cantaDizisi(OY, tercih);
    d.push(item);
    return true;
  }
  function bagTake(OY, item, tercih) {
    if (!OY || !item) return false;
    const d = cantaDizisi(OY, tercih);
    const i = d.indexOf(item);
    if (i < 0) return false;
    d.splice(i, 1);
    return true;
  }

  function tklIsaret(OY) {
    if (!OY || !OY.st) return {};
    if (!OY.st._tkl || typeof OY.st._tkl !== 'object') OY.st._tkl = {};
    return OY.st._tkl;
  }

  /* ---------- tıklanabilir alan eylemi ---------- */
  function alanCalistir(OY, o, c, mod, suruklenenEsya) {
    if (!OY || !OY.st || !o || !c) return;
    const sid = OY.st.sid;
    const p = mod === 'drop' ? 'drop' : '';
    const alan = k => {
      if (mod !== 'drop') {
        const m = { To: 'to', Satir: 'satir', Var: 'islemVar', Op: 'islemOp', Value: 'islemValue' };
        return c[m[k] || k];
      }
      return c[p + k];
    };
    const act = mod === 'drop' ? (c.dropAct || '') : (c.act || 'sahne');
    if (!act) { if (mod === 'drop') toast2('Bu alan eşya kabul etmiyor'); return; }
    if (mod === 'drop') {
      const istenen = c.dropIstenen || '';
      if (istenen && suruklenenEsya !== istenen) { toast2(`Bu alana yalnız ${esyaAdi(istenen)} bırakılır`); return; }
    } else {
      const gerek = c.gerek || '';
      if (gerek && !bagHas(OY, gerek)) {
        OY._envMesaj = c.yokMetin || `${esyaAdi(gerek)} gerekli.`;
        OY.draw(false);
        return;
      }
      if (c.once) {
        const isaret = tklIsaret(OY);
        if (isaret[sid + ':' + o.id + ':tik']) { toast2('Bu alan bir kez çalışıyor'); return; }
      }
    }
    const isaretle = () => {
      const isaret = tklIsaret(OY);
      if (mod === 'drop') { if (c.once) isaret[sid + ':' + o.id + ':birak'] = 1; }
      else if (c.once) isaret[sid + ':' + o.id + ':tik'] = 1;
    };
    if (act === 'sahne') {
      const hedef = alan('To');
      if (hedef && S_E()?.scenes?.[hedef]) {
        isaretle();
        if (OY.screenStack && OY.screenStack.length) OY.screen = OY.screenStack.pop();
        else if (OY.screen !== 'play' && !OY.inline) OY.screen = 'play';
        if (mod === 'drop' && c.dropAl && suruklenenEsya) bagTake(OY, suruklenenEsya);
        OY.git(hedef);
        return;
      }
      toast2('Gidilecek sahne seçili değil');
      return;
    }
    isaretle();
    if (act === 'esya') {
      const verilen = mod === 'drop' ? (c.dropVerilen || '') : (c.item || '');
      if (verilen && bagGive(OY, verilen)) toast2(`${esyaAdi(verilen)} çantaya eklendi`);
      else if (!verilen) toast2('Verilecek eşya seçili değil');
    } else if (act === 'satir') {
      const metin = alan('Satir') || '';
      OY._envMesaj = metin || '…';
    } else if (act === 'degisken') {
      const v = alan('Var'), op = alan('Op') || 'set', val = alan('Value');
      if (v && OY.st.vars && R.islem) {
        let deger = val;
        const cur = OY.st.vars[v];
        if (typeof cur === 'number') deger = Number(val) || 0;
        else if (typeof cur === 'boolean') deger = (val === true || val === 'true' || val === 1 || val === '1');
        OY.st.vars[v] = R.islem(OY.st.vars, { var: v, op, value: deger });
      }
    } else if (act === 'anim') {
      toast2('Animasyon oynatıldı (prototipte yalnızca bildirim)');
    }
    if (mod === 'drop' && c.dropAl && suruklenenEsya) bagTake(OY, suruklenenEsya);
    if (mod === 'drop') {
      OY.screen = (OY.screenStack && OY.screenStack.pop()) || 'play';
      if (OY.screen === 'pause' || OY.screen === 'title') OY.screen = 'play';
    }
    OY.draw(false);
  }

  /* ---------- eşya resmi ---------- */
  function esyaThumb(e, buyuk) {
    if (!e) return `<span class="env-thumb">${ic2('grid', 18)}</span>`;
    const asset = e.resim ? (S_E()?.assets || []).find(a => a.id === e.resim) : null;
    if (asset && asset.url) return `<span class="env-thumb"><img src="${esc2(asset.url)}" alt=""></span>`;
    if (asset && asset.art && window.ART) return `<span class="env-thumb env-thumb-art">${ART.scene(asset.art)}</span>`;
    return `<span class="env-thumb">${ic2(e.ikon && ikonVarMi(e.ikon) ? e.ikon : 'grid', buyuk ? 26 : 18)}</span>`;
  }

  /* ---------- oyuncu: çanta ekranı ---------- */
  function alanlarOf(sid) {
    const s = S_E()?.scenes?.[sid];
    if (!s) return [];
    const out = [];
    (s.objs || []).forEach(o => {
      const c = (o.comps || []).find(x => x.t === 'tikla');
      if (c) out.push({ o, c });
    });
    return out;
  }
  function bagHtml(OY, inlineMi) {
    const dizi = cantaDizisi(OY);
    const sayac = {};
    dizi.forEach(id => { sayac[id] = (sayac[id] || 0) + 1; });
    const seciliId = DURUM.secili && sayac[DURUM.secili] ? DURUM.secili : (Object.keys(sayac)[0] || '');
    if (seciliId && DURUM.secili !== seciliId) DURUM.secili = seciliId;
    const secili = seciliId ? esyaById(seciliId) : null;
    const kartlar = Object.keys(sayac).map(id => {
      const e = esyaById(id);
      const ad = e ? e.ad : '(silinmiş eşya)';
      return `<button type="button" class="env-item-card ${seciliId === id ? 'on' : ''}" draggable="true" data-a="envItemSec" data-item="${esc2(id)}" data-tur="canta-esya-sec" aria-label="${esc2(ad)}">
        ${esyaThumb(e)}<span class="env-item-ad">${esc2(ad)}</span>${sayac[id] > 1 ? `<span class="env-item-sayi num">×${sayac[id]}</span>` : ''}
      </button>`;
    }).join('');
    const bolgeler = alanlarOf(OY?.st?.sid || '').map(({ o, c }) =>
      `<button type="button" class="env-dropzone" data-a="envBirak" data-o="${esc2(o.id)}" data-sid="${esc2(OY.st.sid)}" data-tur="canta-birak-alan">${ic2('pin', 13)}${esc2(o.name)}<span class="cap">eşyayı buraya bırak</span></button>`).join('');
    const govde = `<div class="env-bag">
      <div class="env-bag-main">
        <div class="env-bag-grid">${kartlar || '<div class="env-bos cap">Çanta boş. Hikâyede bir eşya aldığında burada görünür.</div>'}</div>
        ${secili ? `<div class="env-bag-detail" data-tur="canta-incele">${esyaThumb(secili, true)}<div><b>${esc2(secili.ad)}</b><p>${esc2(secili.aciklama || 'Açıklama yok.')}</p><p class="cap">Sürükle: aşağıdaki alanlardan birine bırak. Telefonda: eşyaya dokun, sonra alana dokun.</p></div></div>` : ''}
      </div>
      <div class="env-bag-side"><span class="lab">Sahnedeki alanlar</span>${bolgeler || '<p class="cap">Bu sahnede eşya bırakılabilecek alan yok.</p>'}</div>
    </div>`;
    if (inlineMi) return `<div class="env-inline">${govde}</div>`;
    return `<div class="oy-ovl" role="dialog" aria-label="Çanta"><div class="oy-ovl-card oy-wide-card">
      <div class="oy-ovl-hd"><div class="oy-ovl-t">Çanta</div><button class="oy-back-btn" data-a="oyCloseSub">${ic2('back', 12)}Geri</button></div>
      ${govde}</div></div>`;
  }

  /* ---------- oyuncu: harita ekranı ---------- */
  function haritaBgHtml(h) {
    const a = h && h.resim ? (S_E()?.assets || []).find(x => x.id === h.resim) : null;
    if (a && a.url) return `<img src="${esc2(a.url)}" alt="">`;
    if (a && a.art && window.ART) return ART.scene(a.art);
    return `<div class="env-mapbos">${ic2('image', 22)}<span>Harita resmi yok</span></div>`;
  }
  function pinGorunurmu(OY, pin) {
    if (!pin || pin.gizli) return false;
    if (pin.kosul && pin.kosul.var && OY && OY.st && R.kosul) {
      try { if (!R.kosul(OY.st.vars, pin.kosul)) return false; } catch (e) { return false; }
    }
    return true;
  }
  function haritaHtml(OY, haritaId) {
    const liste = haritalar();
    const h = haritaById(haritaId) || liste[0] || null;
    if (!h) return `<div class="env-mapwrap"><div class="env-maphd"><b>Harita</b></div><p class="cap">Harita tanımlı değil.</p></div>`;
    const secici = liste.length > 1 && !OY?._haritaId
      ? `<div class="env-mapchips">${liste.map(x => `<button type="button" class="env-chip ${x.id === h.id ? 'on' : ''}" data-a="envMapGoster" data-m="${esc2(x.id)}">${esc2(x.ad)}</button>`).join('')}</div>` : '';
    const pins = (h.pins || []).filter(p => pinGorunurmu(OY, p)).map(p =>
      `<button type="button" class="env-pin" style="left:${Number(p.x) || 50}%;top:${Number(p.y) || 50}%" data-a="envYerSec" data-sahne="${esc2(p.sahne || '')}" data-tur="harita-yer-sec" aria-label="${esc2(p.ad)}">${ic2('pin', 13)}<span>${esc2(p.ad)}</span></button>`).join('');
    return `<div class="env-mapwrap">
      <div class="env-maphd"><b>${esc2(h.ad)}</b><span class="cap">Bir yer seç</span></div>
      ${secici}
      <div class="env-maparea">${haritaBgHtml(h)}${pins || '<span class="env-mapexpty cap">Gösterilecek yer yok</span>'}</div>
    </div>`;
  }
  function haritaEkranHtml(OY) {
    return `<div class="oy-ovl" role="dialog" aria-label="Harita"><div class="oy-ovl-card oy-wide-card">
      <div class="oy-ovl-hd"><div class="oy-ovl-t">Harita</div><button class="oy-back-btn" data-a="oyCloseSub">${ic2('back', 12)}Geri</button></div>
      ${haritaHtml(OY, OY._haritaId || '')}</div></div>`;
  }

  /* ---------- bloklar ---------- */
  function blokYazHtml(bl, ad, ikon) {
    return `<div class="blk ${bl.on ? 'on' : ''}" data-a="selBlock" data-b="${esc2(bl.id)}"><div class="chlab">${ic2(ikon, 13)}${esc2(ad)}<span class="to" style="margin-left:6px;flex:1;text-align:left">${esc2(bl.ozet)}</span></div></div>`;
  }
  function esyaBlokCommon(t, b) {
    const set = k => `EnvA6.blkSet('${b.id}','${k}',this.value)`;
    return `
      <label><span class="lab">Eşya</span>${selHtml(esyaOpts('Eşya seç'), b.item || '', `data-tur="esya-blok-esya" onchange="${set('item')}"`)}</label>
      <label><span class="lab">Çanta değişkeni</span>${selHtml(varOpts('Otomatik (liste değişkeni)'), b.canta || '', `data-tur="esya-blok-canta" onchange="${set('canta')}"`)}</label>
      ${!esyalar().length ? `<p class="cap" style="margin:0;line-height:17px">Tanımlı eşya yok. <button type="button" class="b ghost" style="padding:0 4px;height:26px" data-a="envPanelAc" data-p="esyalar">Eşyalar panelini aç</button></p>` : ''}`;
  }
  function blokDenetciSar(b, baslik, govde, tur) {
    return `<div class="insp" data-tur="${tur}"><h3>${esc2(baslik)}</h3>${govde}<div style="margin-top:auto"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
  }

  R.bloklar['esya-ver'] = {
    ad: 'Eşya ver', ikon: 'grid', grup: 'Envanter', aciklama: 'Oyuncunun çantasına seçili eşyayı ekler',
    yeni() { return { item: esyalar()[0]?.id || '', canta: '' }; },
    yazHtml(b, on) { return blokYazHtml({ id: b.id, on, ozet: this.ozet(b) }, 'Eşya ver', 'grid'); },
    denetciHtml(b) { return blokDenetciSar(b, 'Eşya ver', esyaBlokCommon('esya-ver', b) + '<p class="cap" style="margin:0;line-height:17px">Satır görünürken eşya çantaya eklenir ve oyuncuya haber verilir.</p>', 'blok-esya-ver'); },
    calis(b, OY) { if (b.item && bagGive(OY, b.item, b.canta)) toast2(`${esyaAdi(b.item)} çantaya eklendi`); return 'devam'; },
    ozet(b) { return 'Eşya ver: ' + (esyaAdi(b.item) || 'seçilmedi'); },
  };
  R.bloklar['esya-al'] = {
    ad: 'Eşya al', ikon: 'grid', grup: 'Envanter', aciklama: 'Oyuncunun çantasından seçili eşyayı alır',
    yeni() { return { item: esyalar()[0]?.id || '', canta: '' }; },
    yazHtml(b, on) { return blokYazHtml({ id: b.id, on, ozet: this.ozet(b) }, 'Eşya al', 'grid'); },
    denetciHtml(b) { return blokDenetciSar(b, 'Eşya al', esyaBlokCommon('esya-al', b) + '<p class="cap" style="margin:0;line-height:17px">Eşya çantada yoksa hiçbir şey olmaz.</p>', 'blok-esya-al'); },
    calis(b, OY) { if (b.item && bagTake(OY, b.item, b.canta)) toast2(`${esyaAdi(b.item)} çantadan alındı`); return 'devam'; },
    ozet(b) { return 'Eşya al: ' + (esyaAdi(b.item) || 'seçilmedi'); },
  };
  R.bloklar['esya-varsa'] = {
    ad: 'Eşya varsa', ikon: 'cond', grup: 'Envanter', aciklama: 'Çantada eşya varsa bir sahneye, yoksa başka sahneye gider',
    yeni() { return { item: esyalar()[0]?.id || '', canta: '', to: '', elseTo: '' }; },
    yazHtml(b, on) { return blokYazHtml({ id: b.id, on, ozet: this.ozet(b) }, 'Eşya varsa', 'cond'); },
    denetciHtml(b) {
      const set = k => `EnvA6.blkSet('${b.id}','${k}',this.value)`;
      const govde = esyaBlokCommon('esya-varsa', b) + `
        <label><span class="lab">Varsa git</span>${selHtml(sahneOpts('Sıradaki satır'), b.to || '', `data-tur="esya-varsa-dogruysa" onchange="${set('to')}"`)}</label>
        <label><span class="lab">Yoksa git</span>${selHtml(sahneOpts('Sıradaki satır'), b.elseTo || '', `data-tur="esya-varsa-degilse" onchange="${set('elseTo')}"`)}</label>`;
      return blokDenetciSar(b, 'Eşya varsa', govde, 'blok-esya-varsa');
    },
    calis(b, OY) {
      const ok = bagHas(OY, b.item, b.canta);
      const hedef = ok ? b.to : b.elseTo;
      if (!hedef || !S_E()?.scenes?.[hedef]) return 'devam';
      setTimeout(() => { if (OY && OY.st) { OY.st.wait = null; OY.git(hedef); } }, 0);
      return 'bekle';
    },
    ozet(b) { return `Eşya varsa: ${esyaAdi(b.item) || '—'}`; },
  };
  R.bloklar['harita-ac'] = {
    ad: 'Haritayı aç', ikon: 'pin', grup: 'Envanter', aciklama: 'Oyuncuya harita ekranını açar; yer seçilince o sahneye gider',
    yeni() { return { harita: haritalar()[0]?.id || '' }; },
    yazHtml(b, on) { return blokYazHtml({ id: b.id, on, ozet: this.ozet(b) }, 'Haritayı aç', 'pin'); },
    denetciHtml(b) {
      const liste = haritalar();
      const govde = liste.length
        ? `<label><span class="lab">Harita</span>${selHtml(liste.map(h => [h.id, h.ad]), b.harita || '', `data-tur="harita-blok-harita" onchange="EnvA6.blkSet('${b.id}','harita',this.value)"`)}</label>`
        : `<p class="cap" style="margin:0;line-height:17px">Tanımlı harita yok. <button type="button" class="b ghost" style="padding:0 4px;height:26px" data-a="envPanelAc" data-p="haritalar">Haritalar panelini aç</button></p>`;
      return blokDenetciSar(b, 'Haritayı aç', govde + '<p class="cap" style="margin:0;line-height:17px">Oyun durur; oyuncu bir yer seçince o sahneye gidilir.</p>', 'haritayi-ac-blok');
    },
    calis(b, OY) {
      OY._haritaId = b.harita || '';
      OY._haritaBlok = b.id;
      if (OY.ekranAc) OY.ekranAc('harita');
      return 'bekle';
    },
    oyunHtml(b, OY) { return OY.inline ? haritaHtml(OY, b.harita || OY._haritaId || '') : ''; },
    ozet(b) { const h = haritaById(b.harita); return 'Haritayı aç: ' + (h ? h.ad : 'seçilmedi'); },
  };

  /* ---------- ekranlar ---------- */
  R.ekranlar['canta'] = { ad: 'Çanta', ikon: 'grid', baslikta: false, duraklatta: true, html(OY) { return bagHtml(OY, false); } };
  R.ekranlar['harita'] = { ad: 'Harita', ikon: 'pin', baslikta: false, duraklatta: true, html(OY) { return haritaEkranHtml(OY); } };

  /* ---------- tikla bileşeni ---------- */
  const TIKLA_DEF = {
    act: 'sahne', to: '', item: '', satir: '', islemVar: '', islemOp: 'set', islemValue: '',
    gerek: '', yokMetin: '', cursor: 'pointer', once: false,
    dropAct: '', dropIstenen: '', dropVerilen: '', dropTo: '', dropSatir: '', dropVar: '', dropOp: 'set', dropValue: '', dropAl: false,
  };
  R.bilesen('tikla', { ikon: 'choice', ad: 'Tıklanınca', desc: 'Oyuncu tıklayınca ya da eşya bırakınca çalışır', def: TIKLA_DEF });
  const tikVal = (c, k) => (c[k] === undefined || c[k] === null ? TIKLA_DEF[k] : c[k]);

  function islemHtml(pref, c, setFn) {
    const v = tikVal(c, pref + 'Var'), op = tikVal(c, pref + 'Op') || 'set', val = c[pref + 'Value'] ?? '';
    return `<div class="env-row2">
      ${selHtml(varOpts('Değişken seç'), v, `onchange="${setFn(pref + 'Var')}"`)}
      ${selHtml(OP_LISTE, op, `style="flex:none;width:104px" onchange="${setFn(pref + 'Op')}"`)}
      <input class="field" style="flex:none;width:84px" value="${esc2(val)}" placeholder="Değer" aria-label="İşlem değeri" onchange="${setFn(pref + 'Value')}">
    </div>`;
  }
  R.kanca('nesneDenetci', (o, sid) => {
    if (!o || !Array.isArray(o.comps)) return '';
    const i = o.comps.findIndex(c => c.t === 'tikla');
    if (i < 0) {
      return `<div class="env-tiklabox" data-tur="tikla-bolum" style="margin-top:12px"><span class="lab">Tıklanabilir alan</span>
        <p class="cap" style="margin:0;line-height:17px">Bu nesneye <b style="color:var(--t2)">Tıklanınca</b> bileşeni eklersen oyunda tıklanabilir alan olur.</p>
        <button type="button" class="b sec" style="margin-top:8px" data-a="compAdd" data-sc="obj" data-tur="tikla-bilesen-ekle">${ic2('plus', 13)}Tıklanınca bileşeni ekle</button></div>`;
    }
    const c = o.comps[i];
    const setFn = k => `EnvA6.tikSet('${esc2(sid)}','${esc2(o.id)}',${i},'${k}',this.value)`;
    const setBool = k => `EnvA6.tikSetBool('${esc2(sid)}','${esc2(o.id)}',${i},'${k}',this.checked)`;
    const act = tikVal(c, 'act') || 'sahne';
    const dAct = tikVal(c, 'dropAct') || '';
    const actOpts = [['sahne', 'Sahneye git'], ['esya', 'Eşya ver'], ['satir', 'Satır göster'], ['degisken', 'Değişken işlemi']];
    const hedefHtml = pref => {
      const a = pref === 'drop' ? dAct : act;
      if (a === 'sahne') return `<label><span class="lab">Gidilecek sahne</span>${selHtml(sahneOpts(), tikVal(c, pref + 'To'), `data-tur="tikla-hedef" onchange="${setFn(pref + 'To')}"`)}</label>`;
      if (a === 'esya') return `<label><span class="lab">Verilecek eşya</span>${selHtml(esyaOpts('Eşya seç'), tikVal(c, pref === 'drop' ? 'dropVerilen' : 'item'), `data-tur="${pref === 'drop' ? 'tikla-birak-verilecek-esya' : 'tikla-verilecek-esya'}" onchange="${setFn(pref === 'drop' ? 'dropVerilen' : 'item')}"`)}</label>`;
      if (a === 'satir') return `<label><span class="lab">Gösterilecek satır</span><input class="field" value="${esc2(c[pref === 'drop' ? 'dropSatir' : 'satir'] || '')}" data-tur="tikla-satir" placeholder="Örn. Kapı kilitli." onchange="${setFn(pref === 'drop' ? 'dropSatir' : 'satir')}"></label>`;
      if (a === 'degisken') return `<label><span class="lab">Değişken işlemi</span>${islemHtml(pref === 'drop' ? 'drop' : 'islem', c, setFn)}</label>`;
      return '';
    };
    return `<div class="env-tiklabox" data-tur="tikla-bolum" style="margin-top:12px">
      <span class="lab">Tıklanabilir alan</span>
      <label><span class="lab">Gerekli eşya</span>${selHtml(esyaOpts('Yok (herkes tıklayabilir)'), tikVal(c, 'gerek'), `data-tur="tikla-gerekli-esya" onchange="${setFn('gerek')}"`)}</label>
      <label><span class="lab">Yoksa gösterilecek satır</span><input class="field" value="${esc2(c.yokMetin || '')}" placeholder="Örn. Anahtar gerekli." onchange="${setFn('yokMetin')}"></label>
      <label><span class="lab">Tıklanınca</span>${selHtml(actOpts, act, `data-tur="tikla-eylem" onchange="${setFn('act')}"`)}</label>
      ${hedefHtml('')}
      <div class="env-row2">
        <label style="flex:1"><span class="lab">İmleç</span>${selHtml([['pointer', 'El'], ['grab', 'Tut'], ['help', 'Soru işareti'], ['default', 'Ok']], tikVal(c, 'cursor'), `data-tur="tikla-imlec" onchange="${setFn('cursor')}"`)}</label>
        <label class="env-check"><input type="checkbox" ${tikVal(c, 'once') ? 'checked' : ''} data-tur="tikla-bir-kez" onchange="${setBool('once')}">Bir kez</label>
      </div>
      <span class="lab" style="margin-top:10px">Eşya bırakılınca</span>
      <label><span class="lab">Bırakma eylemi</span>${selHtml([['', 'Yok'], ...actOpts], dAct, `data-tur="tikla-birak-eylem" onchange="${setFn('dropAct')}"`)}</label>
      ${dAct ? `<label><span class="lab">Bırakılacak eşya</span>${selHtml(esyaOpts('Hepsi (istenen yok)'), tikVal(c, 'dropIstenen'), `onchange="${setFn('dropIstenen')}"`)}</label>
      <label class="env-check"><input type="checkbox" ${tikVal(c, 'dropAl') ? 'checked' : ''} onchange="${setBool('dropAl')}">Bırakınca eşyayı çantadan al</label>
      ${hedefHtml('drop')}` : ''}
    </div>`;
  });

  /* ---------- oyuncu katmanı: tıklanabilir alanlar ---------- */
  R.kanca('katman', OY => {
    if (!OY || !OY.st) return null;
    let ust = '';
    const oyunEkrani = OY.inline || OY.screen === 'play';
    if (oyunEkrani) {
      const sid = OY.st.sid;
      const engelVar = OY.st.choice || OY.st.wait;
      const lines = (typeof sceneLines === 'function') ? sceneLines(sid) : [];
      const lineNum = (lines.findIndex(b => b.id === OY.st.last) + 1) || 0;
      if (!engelVar) alanlarOf(sid).forEach(({ o, c }) => {
        let gorunur = true;
        try { gorunur = (typeof objVisibleAt === 'function') ? objVisibleAt(o, lineNum, sid) : !o.hidden; } catch (e) { gorunur = !o.hidden; }
        if (!gorunur) return;
        const cursor = ['pointer', 'grab', 'help', 'default'].includes(tikVal(c, 'cursor')) ? tikVal(c, 'cursor') : 'pointer';
        const isaret = tklIsaret(OY);
        const bitti = tikVal(c, 'once') && isaret[sid + ':' + o.id + ':tik'];
        ust += `<button type="button" class="env-area ${OY._alanlar ? 'show' : ''} ${bitti ? 'done' : ''}" style="left:${Number(o.x) || 50}%;top:${Number(o.y) || 50}%;width:${Math.max(6, Number(o.w) || 20)}%;cursor:${cursor}" data-a="envTikla" data-o="${esc2(o.id)}" data-sid="${esc2(sid)}" aria-label="${esc2(o.name)}${bitti ? ' (çalıştı)' : ''}">${OY._alanlar ? `<span class="env-area-lab">${esc2(o.name)}</span>` : ''}</button>`;
      });
      if (!engelVar && alanlarOf(sid).length) {
        ust += `<button type="button" class="env-ipucu ${OY._alanlar ? 'on' : ''}" data-a="envAlanGoster" data-tur="tikla-alanlari-goster" aria-pressed="${!!OY._alanlar}">${ic2('eye', 13)}Alanları göster</button>`;
      }
      if (OY._envMesaj) {
        ust += `<div class="env-mesaj" role="status"><div class="env-mesaj-txt">${esc2(OY._envMesaj)}</div><button type="button" class="b pri" data-a="envMesajKapat">Tamam</button></div>`;
      }
      const bekleyen = OY.st.wait && (typeof blockById === 'function' ? blockById(OY.st.wait)[0] : null);
      if (bekleyen && bekleyen.t === 'harita-ac' && OY.screen === 'play' && !OY.inline) {
        ust += `<button type="button" class="b pri env-haritaac" data-a="envHaritaAc" data-b="${esc2(bekleyen.id)}" data-tur="harita-ac-dugme">${ic2('pin', 13)}Haritayı aç</button>`;
      }
      if (OY.inline && OY.screen === 'canta') ust += `<div class="env-inline-wrap">${bagHtml(OY, true)}</div>`;
    }
    return ust ? { ust } : null;
  });

  /* hızlı menü kancası (A1 çağrı satırını ekleyince çalışır) + cizim yedeği.
     Çanta düğmesi projede eşya varsa doğrudan görünür: mevcut hızlı menü düğmesi
     işaretlenir (data-tur + env-canta-btn), yoksa yedek düğme eklenir. */
  R.kanca('hizliMenu', () => esyalar().length ? [{ ad: 'Çanta', ikon: 'grid', a: 'envCantaAc' }] : []);
  R.kanca('cizim', (g) => {
    try {
      const kok = g && g.querySelector ? g : document;
      const q = kok.querySelector('.oy-qmenu');
      if (!q) return;
      const varOlan = q.querySelector('[data-a="envCantaAc"]');
      if (!esyalar().length) { if (varOlan) varOlan.remove(); return; }
      if (varOlan) {
        varOlan.classList.add('env-canta-btn');
        varOlan.setAttribute('data-tur', 'canta-ac');
        return;
      }
      const b = document.createElement('button');
      b.className = 'oy-qbtn env-canta-btn';
      b.setAttribute('data-a', 'envCantaAc');
      b.setAttribute('data-tip', 'Çanta|I');
      b.setAttribute('aria-label', 'Çanta');
      b.setAttribute('data-tur', 'canta-ac');
      b.innerHTML = `${ic2('grid', 12)}<span>Çanta</span>`;
      const ayar = q.querySelector('[data-a="oyOpenSub"][data-sub="settings"]');
      if (ayar) q.insertBefore(b, ayar); else q.appendChild(b);
    } catch (e) { }
  });
  R.kanca('tus', (e, OY) => {
    if (!OY || !OY.st) return false;
    const k = (e.key || '').toLocaleLowerCase('tr');
    if (k === 'i' || k === 'ı') {
      if (OY.screen === 'canta') { OY.screen = (OY.screenStack && OY.screenStack.pop()) || 'play'; }
      else if (OY.screen === 'play' || OY.inline) { OY.ekranAc && OY.ekranAc('canta'); return true; }
      else return false;
      OY.draw(false);
      return true;
    }
    if (k === 'a') { OY._alanlar = !OY._alanlar; OY.draw(false); return true; }
    return false;
  });

  /* ---------- editör panelleri ---------- */
  const IKON_LISTE = ['grid', 'lock', 'key', 'pin', 'flag', 'book', 'image', 'person', 'music', 'sound', 'var', 'star', 'check', 'choice', 'cond', 'jump', 'save', 'eye', 'layers', 'store', 'tool', 'dice'].filter(ikonVarMi);
  if (!IKON_LISTE.length) IKON_LISTE.push('grid');
  const IKON_AD = { grid: 'Izgara', lock: 'Kilit', key: 'Anahtar', pin: 'Raptiye', flag: 'Bayrak', book: 'Kitap', image: 'Resim', person: 'Kişi', music: 'Müzik', sound: 'Ses', var: 'Değişken', star: 'Yıldız', check: 'Onay', choice: 'Seçim', cond: 'Koşul', jump: 'Atlama', save: 'Kayıt', eye: 'Göz', layers: 'Katmanlar', store: 'Dükkân', tool: 'Alet', dice: 'Zar', warn: 'Uyarı', heart: 'Kalp', home: 'Ev', map: 'Harita', clock: 'Saat', search: 'Arama', edit: 'Kalem', trash: 'Çöp kutusu', plus: 'Artı', close: 'Kapat', more: 'Daha fazla', play: 'Oynat', pause: 'Duraklat' };

  function esyalarPanelHtml() {
    const liste = esyalar();
    if (!DURUM.selItem || !liste.some(e => e.id === DURUM.selItem)) DURUM.selItem = liste[0]?.id || null;
    const secili = esyaById(DURUM.selItem);
    const set = k => `EnvA6.itemSet('${secili ? secili.id : ''}','${k}',this.value)`;
    return `<div class="p2-wrap env-panel" data-tur="esyalar-paneli">
      <div class="p2-bar"><span class="cap num">${liste.length} eşya</span><span style="flex:1"></span>
        <button class="b pri" data-a="envItemAdd" data-tur="esya-ekle">${ic2('plus', 13)}Eşya ekle</button></div>
      <div class="p2-scroll">
        ${liste.length ? liste.map(e => `<button type="button" class="env-row ${DURUM.selItem === e.id ? 'on' : ''}" data-a="envItemSec" data-id="${esc2(e.id)}" data-tur="esya-sec">${esyaThumb(e)}<span class="env-row-txt"><b>${esc2(e.ad)}</b><span class="cap">${esc2(e.aciklama || '')}</span></span></button>`).join('') : '<div class="cap" style="padding:12px">Henüz eşya yok. Ekle düğmesiyle ilk eşyanı tanımla; sonra Yaz’da “Eşya ver” bloğuyla oyuncuya verirsin.</div>'}
        ${secili ? `<div class="insp" style="padding:10px 0 0">
          <label><span class="lab">Ad</span><input class="field" value="${esc2(secili.ad)}" data-tur="esya-ad" onchange="${set('ad')}"></label>
          <label><span class="lab">Açıklama</span><textarea class="field" rows="2" style="height:auto;resize:vertical" data-tur="esya-aciklama" onchange="${set('aciklama')}">${esc2(secili.aciklama || '')}</textarea></label>
          <label><span class="lab">Simge</span>${selHtml((ikonVarMi(secili.ikon) ? [...IKON_LISTE] : [...IKON_LISTE, secili.ikon]).filter((v, i, a) => v && a.indexOf(v) === i).map(n => [n, IKON_AD[n] || n]), secili.ikon || 'grid', `data-tur="esya-ikon" onchange="${set('ikon')}"`)}</label>
          <label><span class="lab">Resim (isteğe bağlı)</span>${selHtml([['', 'Yok (simge kullanılır)'], ...(S_E()?.assets || []).map(a => [a.id, a.name])], secili.resim || '', `data-tur="esya-resim" onchange="${set('resim')}"`)}</label>
          <div style="display:flex;justify-content:flex-end"><button class="b sec" data-a="envItemDel" data-id="${esc2(secili.id)}" data-tur="esya-sil" style="color:var(--err)">${ic2('trash', 12)}Eşyayı sil</button></div>
        </div>` : ''}
      </div>
      <div class="p2-foot"><span class="cap">Çanta, bir liste değişkeninde durur.</span></div>
    </div>`;
  }

  function haritalarPanelHtml() {
    const liste = haritalar();
    if (!DURUM.selMap || !liste.some(h => h.id === DURUM.selMap)) DURUM.selMap = liste[0]?.id || null;
    const h = haritaById(DURUM.selMap);
    const pin = h ? (h.pins || []).find(p => p.id === DURUM.selPin) : null;
    const setM = k => `EnvA6.mapSet('${h.id}','${k}',this.value)`;
    const setP = k => `EnvA6.pinSet('${h.id}','${pin.id}','${k}',this.value)`;
    const pset = k => (v) => `EnvA6.pinSet('${h.id}','${pin.id}','${k}',${v})`;
    return `<div class="p2-wrap env-panel" data-tur="haritalar-paneli">
      <div class="p2-bar"><span class="cap num">${liste.length} harita</span><span style="flex:1"></span>
        <button class="b pri" data-a="envMapAdd" data-tur="harita-ekle">${ic2('plus', 13)}Harita ekle</button></div>
      <div class="p2-scroll">
        ${liste.length ? liste.map(x => `<button type="button" class="env-row ${DURUM.selMap === x.id ? 'on' : ''}" data-a="envMapSec" data-id="${esc2(x.id)}" data-tur="harita-sec">${ic2('pin', 16)}<span class="env-row-txt"><b>${esc2(x.ad)}</b><span class="cap num">${(x.pins || []).length} yer</span></span></button>`).join('') : '<div class="cap" style="padding:12px">Henüz harita yok. Ekle düğmesiyle harita oluştur, resim seç ve alanın üstüne tıklayarak yer pimi koy.</div>'}
        ${h ? `<div class="insp" style="padding:10px 0 0">
          <label><span class="lab">Harita adı</span><input class="field" value="${esc2(h.ad)}" data-tur="harita-ad" onchange="${setM('ad')}"></label>
          <label><span class="lab">Resim</span>${selHtml([['', 'Resim yok'], ...(S_E()?.assets || []).filter(a => a.kind === 'bg' || a.art).map(a => [a.id, a.name])], h.resim || '', `data-tur="harita-resim" onchange="${setM('resim')}"`)}</label>
          <span class="lab">Yerler — eklemek için haritaya tıkla</span>
          <div class="env-mapedit" data-a="envPinAdd" data-m="${esc2(h.id)}" data-tur="harita-alan" role="button" aria-label="Haritaya yer ekle">
            ${haritaBgHtml(h)}
            ${(h.pins || []).map(p => `<button type="button" class="env-pinedit ${DURUM.selPin === p.id ? 'on' : ''} ${p.gizli ? 'gizli' : ''}" style="left:${Number(p.x) || 50}%;top:${Number(p.y) || 50}%" data-a="envPinSec" data-m="${esc2(h.id)}" data-pin="${esc2(p.id)}" data-tur="harita-pin-sec">${ic2('pin', 12)}<span>${esc2(p.ad)}</span></button>`).join('')}
          </div>
          ${pin ? `<div class="env-pinform">
            <label><span class="lab">Yer adı</span><input class="field" value="${esc2(pin.ad)}" data-tur="harita-pin-ad" onchange="${setP('ad')}"></label>
            <label><span class="lab">Gidilecek sahne</span>${selHtml(sahneOpts(), pin.sahne || '', `data-tur="harita-pin-sahne" onchange="${setP('sahne')}"`)}</label>
            <label><span class="lab">Koşul değişkeni</span>${selHtml(varOpts('Koşul yok'), pin.kosul?.var || '', `data-tur="harita-pin-kosul" onchange="${setP('kosulVar')}"`)}</label>
            ${pin.kosul?.var ? `<div class="env-row2">
              ${selHtml([['=', '='], ['!=', '≠'], ['>', '>'], ['>=', '≥'], ['<', '<'], ['<=', '≤']], pin.kosul.op || '=', `style="flex:none;width:72px" onchange="${setP('kosulOp')}"`)}
              <input class="field" value="${esc2(pin.kosul.value ?? '')}" aria-label="Koşul değeri" onchange="${setP('kosulValue')}">
            </div>` : ''}
            <div style="display:flex;gap:8px;align-items:center">
              <button type="button" class="b sec" data-a="envPinGizli" data-m="${esc2(h.id)}" data-pin="${esc2(pin.id)}" data-tur="harita-pin-gizli" aria-pressed="${!!pin.gizli}">${ic2('eye', 12)}${pin.gizli ? 'Gizli (oyuncuda görünmez)' : 'Görünür'}</button>
              <span style="flex:1"></span>
              <button type="button" class="b sec" data-a="envPinDel" data-m="${esc2(h.id)}" data-pin="${esc2(pin.id)}" data-tur="harita-pin-sil" style="color:var(--err)">${ic2('trash', 12)}Pimi sil</button>
            </div>
          </div>` : '<p class="cap" style="margin:0;line-height:17px">Haritada bir yere tıkla ya da bir pim seç.</p>'}
          <div style="display:flex;justify-content:flex-end"><button class="b sec" data-a="envMapDel" data-id="${esc2(h.id)}" data-tur="harita-sil" style="color:var(--err)">${ic2('trash', 12)}Haritayı sil</button></div>
        </div>` : ''}
      </div>
      <div class="p2-foot"><span class="cap">Gizli pim ve koşulu tutmayan pim oyuncuya görünmez.</span></div>
    </div>`;
  }

  R.panel({ id: 'esyalar', ad: 'Eşyalar', ikon: 'grid', kipler: ['yaz', 'akis', 'sahne'], ciz() { return esyalarPanelHtml(); } });
  R.panel({ id: 'haritalar', ad: 'Haritalar', ikon: 'pin', kipler: ['yaz', 'akis', 'sahne'], ciz() { return haritalarPanelHtml(); } });

  /* ---------- eylemler ---------- */
  const A6 = {
    envPanelAc(el) { try { if (window.DOCK?.openPanel) DOCK.openPanel(el.dataset.p); } catch (e) { } },
    envItemAdd() {
      const e = { id: nid2('esya'), ad: 'Yeni eşya', aciklama: '', ikon: 'grid', resim: '' };
      DURUM.selItem = e.id;
      mut2('Eşya ekle', () => { esyalar().push(e); });
      DOCK.refresh && DOCK.refresh(['esyalar']);
      const inp = $('[data-tur="esya-ad"]'); if (inp) { inp.focus(); inp.select(); }
    },
    envItemSec(el) { DURUM.selItem = el.dataset.id; DOCK.refresh && DOCK.refresh(['esyalar']); },
    envItemDel(el) {
      const id = el.dataset.id;
      const adi = esyaAdi(id);
      mut2('Eşya sil', () => { const s = S_E(); s.esyalar = esyalar().filter(x => x.id !== id); });
      DURUM.selItem = null;
      toast2(`${adi} silindi`);
    },
    envMapAdd() {
      const h = { id: nid2('harita'), ad: 'Yeni harita', resim: '', pins: [] };
      mut2('Harita ekle', () => { haritalar().push(h); });
      DURUM.selMap = h.id; DURUM.selPin = null;
    },
    envMapSec(el) { DURUM.selMap = el.dataset.id; DURUM.selPin = null; DOCK.refresh && DOCK.refresh(['haritalar']); },
    envMapDel(el) {
      const h = haritaById(el.dataset.id);
      mut2('Harita sil', () => { const s = S_E(); s.haritalar = haritalar().filter(x => x.id !== el.dataset.id); });
      DURUM.selMap = null; DURUM.selPin = null;
      toast2(h ? `${h.ad} silindi` : 'Harita silindi');
    },
    envPinAdd(el, e) {
      if (e && e.target.closest && e.target.closest('.env-pinedit')) return;
      const h = haritaById(el.dataset.m);
      if (!h) return;
      const r = el.getBoundingClientRect();
      const x = Math.max(2, Math.min(98, Math.round(((e.clientX - r.left) / r.width) * 1000) / 10));
      const y = Math.max(3, Math.min(97, Math.round(((e.clientY - r.top) / r.height) * 1000) / 10));
      const p = { id: nid2('pin'), ad: 'Yeni yer', sahne: '', x, y, kosul: null, gizli: false };
      DURUM.selPin = p.id;
      mut2('Yer ekle', () => { haritalar(); h.pins = h.pins || []; h.pins.push(p); });
    },
    envPinSec(el, e) { e && e.stopPropagation && e.stopPropagation(); DURUM.selPin = el.dataset.pin; DURUM.selMap = el.dataset.m; DOCK.refresh && DOCK.refresh(['haritalar']); },
    envPinDel(el) {
      const h = haritaById(el.dataset.m);
      if (!h) return;
      mut2('Pim sil', () => { h.pins = (h.pins || []).filter(p => p.id !== el.dataset.pin); });
      DURUM.selPin = null;
    },
    envPinGizli(el) {
      const h = haritaById(el.dataset.m);
      const p = h && (h.pins || []).find(x => x.id === el.dataset.pin);
      if (!p) return;
      mut2('Pim görünürlüğü', () => { p.gizli = !p.gizli; });
    },
    /* oyuncu */
    envCantaAc(el, e) { e && e.stopPropagation && e.stopPropagation(); const OY = oyGet(); if (OY && OY.ekranAc) OY.ekranAc('canta'); },
    envAlanGoster(el, e) { e && e.stopPropagation && e.stopPropagation(); const OY = oyGet(); if (OY) { OY._alanlar = !OY._alanlar; OY.draw(false); } },
    envTikla(el, e) {
      e && e.stopPropagation && e.stopPropagation();
      const OY = oyGet(); if (!OY || !OY.st) return;
      const o = (S_E()?.scenes?.[el.dataset.sid]?.objs || []).find(x => x.id === el.dataset.o);
      const c = o && (o.comps || []).find(x => x.t === 'tikla');
      if (o && c) alanCalistir(OY, o, c, 'tik');
    },
    envItemSec(el, e) { DURUM.secili = el.dataset.item; const OY = oyGet(); if (OY) OY.draw(false); },
    envBirak(el, e) {
      e && e.stopPropagation && e.stopPropagation();
      const OY = oyGet(); if (!OY || !OY.st) return;
      const item = DURUM.suruklenen || DURUM.secili || '';
      if (!item) { toast2('Önce çantadan bir eşya seç ya da sürükle'); return; }
      const o = (S_E()?.scenes?.[el.dataset.sid]?.objs || []).find(x => x.id === el.dataset.o);
      const c = o && (o.comps || []).find(x => x.t === 'tikla');
      if (o && c) alanCalistir(OY, o, c, 'drop', item);
      DURUM.suruklenen = null;
    },
    envMesajKapat(el, e) { e && e.stopPropagation && e.stopPropagation(); const OY = oyGet(); if (OY) { OY._envMesaj = ''; OY.draw(false); } },
    envHaritaAc(el, e) {
      e && e.stopPropagation && e.stopPropagation();
      const OY = oyGet(); if (!OY || !OY.st) return;
      const b = (typeof blockById === 'function') ? blockById(el.dataset.b)[0] : null;
      OY._haritaId = b ? (b.harita || '') : '';
      OY._haritaBlok = el.dataset.b;
      if (OY.ekranAc) OY.ekranAc('harita');
    },
    envMapGoster(el, e) { e && e.stopPropagation && e.stopPropagation(); const OY = oyGet(); if (OY) { OY._haritaId = el.dataset.m; OY.draw(false); } },
    envYerSec(el, e) {
      e && e.stopPropagation && e.stopPropagation();
      const OY = oyGet(); if (!OY || !OY.st) return;
      const sid = el.dataset.sahne;
      OY.st.wait = null;
      OY._haritaId = null; OY._haritaBlok = null;
      let geri = 'play';
      if (OY.screenStack && OY.screenStack.length) { const p = OY.screenStack.pop(); geri = (p && p !== 'pause' && p !== 'title') ? p : 'play'; }
      OY.screen = geri;
      if (sid && S_E()?.scenes?.[sid]) OY.git(sid); else OY.draw(false);
    },
  };
  try { Object.assign(window.A || {}, A6); } catch (e) { }
  if (typeof A !== 'undefined') Object.assign(A, A6);

  /* sürükle-bırak (çanta içi bölgeler) */
  document.addEventListener('dragstart', e => {
    const k = e.target.closest && e.target.closest('.env-item-card');
    if (!k) return;
    DURUM.suruklenen = k.dataset.item;
    DURUM.secili = k.dataset.item;
    try { e.dataTransfer.setData('text/plain', k.dataset.item); e.dataTransfer.effectAllowed = 'move'; } catch (err) { }
  });
  document.addEventListener('dragover', e => {
    const z = e.target.closest && e.target.closest('.env-dropzone');
    if (!z) return;
    e.preventDefault();
    z.classList.add('hot');
  });
  document.addEventListener('dragleave', e => {
    const z = e.target.closest && e.target.closest('.env-dropzone');
    if (z) z.classList.remove('hot');
  });
  document.addEventListener('drop', e => {
    const z = e.target.closest && e.target.closest('.env-dropzone');
    if (!z) return;
    e.preventDefault();
    z.classList.remove('hot');
    let item = DURUM.suruklenen || '';
    try { item = e.dataTransfer.getData('text/plain') || item; } catch (err) { }
    DURUM.suruklenen = item || null;
    if (typeof A !== 'undefined' && A.envBirak) A.envBirak(z, e);
  });

  /* ---------- satır içi düzenleme işlevleri ---------- */
  function blokBul(id) { try { return typeof blockById === 'function' ? blockById(id)[0] : null; } catch (e) { return null; } }
  window.EnvA6 = {
    blkSet(bid, k, v) { const b = blokBul(bid); if (!b) return; mut2('Blok ayarı', () => { b[k] = v; }); },
    itemSet(id, k, v) { const e2 = esyaById(id); if (!e2) return; mut2('Eşya ayarı', () => { e2[k] = v; }); },
    mapSet(id, k, v) { const h = haritaById(id); if (!h) return; mut2('Harita ayarı', () => { h[k] = v; }); },
    pinSet(mid, pid, k, v) {
      const h = haritaById(mid); const p = h && (h.pins || []).find(x => x.id === pid);
      if (!p) return;
      mut2('Pim ayarı', () => {
        if (k === 'kosulVar') p.kosul = v ? { var: v, op: p.kosul?.op || '=', value: p.kosul?.value ?? '' } : null;
        else if (k === 'kosulOp') { if (!p.kosul) p.kosul = { var: '', op: '=', value: '' }; p.kosul.op = v; }
        else if (k === 'kosulValue') { if (!p.kosul) p.kosul = { var: '', op: '=', value: '' }; p.kosul.value = v; }
        else p[k] = v;
      });
    },
    tikSet(sid, oid, idx, k, v) {
      mut2('Tıklanabilir alan', () => {
        const o = (S_E()?.scenes?.[sid]?.objs || []).find(x => x.id === oid);
        const c = o && (o.comps || [])[idx];
        if (!c) return;
        /* drop değişken işlemi alanları dropVar/dropOp/dropValue; tıklama islemVar/... */
        c[k] = v;
      });
    },
    tikSetBool(sid, oid, idx, k, v) {
      mut2('Tıklanabilir alan', () => {
        const o = (S_E()?.scenes?.[sid]?.objs || []).find(x => x.id === oid);
        const c = o && (o.comps || [])[idx];
        if (c) c[k] = !!v;
      });
    },
  };

  /* ---------- kancalar: veri, örnek, sorunlar, arama ---------- */
  R.kanca('normalize', S => {
    if (!Array.isArray(S.esyalar)) S.esyalar = [];
    if (!Array.isArray(S.haritalar)) S.haritalar = [];
    S.haritalar.forEach(h => { if (!Array.isArray(h.pins)) h.pins = []; h.pins.forEach(p => { if (p.x === undefined) p.x = 50; if (p.y === undefined) p.y = 50; }); });
    /* eski tikla anahtarlari: hedef->to, esya->item (yeni alan bossa tasi, eskileri sil) */
    Object.values(S.scenes || {}).forEach(sc => ((sc && sc.objs) || []).forEach(o => ((o && o.comps) || []).forEach(c => {
      if (!c || c.t !== 'tikla') return;
      if ((c.to === undefined || c.to === null || c.to === '') && c.hedef != null) c.to = c.hedef;
      if ((c.item === undefined || c.item === null || c.item === '') && c.esya != null) c.item = c.esya;
      delete c.hedef; delete c.esya;
    })));
  });
  function ornekVerisi(S) {
    try {
      if (!S || S.project?.name !== 'Fener Kulesi' || !S.scenes?.s1) return;
      if (!Array.isArray(S.esyalar)) S.esyalar = [];
      if (!S.esyalar.some(e => e.id === 'lamba-anahtari')) {
        S.esyalar.push({ id: 'lamba-anahtari', ad: 'Lamba anahtarı', aciklama: 'Kule kapısının paslı anahtarı. Kilit görünenden daha kolay açılıyor.', ikon: 'lock', resim: '' });
      }
      if (!Array.isArray(S.vars)) S.vars = [];
      if (!S.vars.some(v => v.id === 'canta')) S.vars.push({ id: 'canta', name: 'Çanta', v: [], type: 'liste' });
      const s1 = S.scenes.s1;
      if (!Array.isArray(s1.objs)) s1.objs = [];
      if (!s1.objs.some(o => o.id === 'o-env-kapi')) {
        s1.objs.push({
          id: 'o-env-kapi', name: 'Kule kapısı', x: 80, y: 60, w: 14,
          comps: [
            { t: 'metin', text: 'Kule kapısı', size: 5 },
            { t: 'tikla', act: 'esya', to: '', item: 'lamba-anahtari', satir: '', islemVar: '', islemOp: 'set', islemValue: '', gerek: '', yokMetin: '', cursor: 'pointer', once: true, dropAct: 'satir', dropIstenen: 'lamba-anahtari', dropVerilen: '', dropTo: '', dropSatir: 'Anahtar döndü; kilit açıldı.', dropVar: '', dropOp: 'set', dropValue: '', dropAl: true },
          ],
        });
      }
      if (!Array.isArray(S.haritalar)) S.haritalar = [];
      if (!S.haritalar.some(h => h.id === 'kasaba')) {
        S.haritalar.push({
          id: 'kasaba', ad: 'Kıyı kasabası', resim: 'a2',
          pins: [
            { id: 'kasaba-liman', ad: 'Liman', sahne: 's3', x: 28, y: 58, kosul: null, gizli: false },
            { id: 'kasaba-pazar', ad: 'Pazar yeri', sahne: 's5', x: 64, y: 36, kosul: { var: 'merak', op: '>=', value: 1 }, gizli: false },
          ],
        });
      }
      const s4 = S.scenes.s4;
      if (s4 && Array.isArray(s4.blocks) && !s4.blocks.some(b => b.id === 'env-ornek-esya')) {
        s4.blocks.push({ id: 'env-ornek-esya', t: 'esya-ver', item: 'lamba-anahtari', canta: 'canta' });
        s4.blocks.push({ id: 'env-ornek-harita', t: 'harita-ac', harita: 'kasaba' });
      }
    } catch (e) { }
  }
  R.kanca('ornek', ornekVerisi);
  /* Açılışta `load` gecikirse örnek proje yine de hazır olsun; işlev korunmalı ve yalnız örnek projeye dokunur. */
  try { ornekVerisi(S_E()); } catch (e) { }
  R.kanca('linter', S => {
    const sorun = [];
    const ekle = (metin, sid, blok) => sorun.push({ seviye: 'uyari', metin, sahne: sid, blok });
    try {
      const esyaVar = id => (S.esyalar || []).some(e => e.id === id);
      Object.entries(S.scenes || {}).forEach(([sid, sc]) => {
        (sc.blocks || []).forEach(b => {
          if (['esya-ver', 'esya-al', 'esya-varsa'].includes(b.t)) {
            if (!b.item) ekle('Eşya bloğunda eşya seçili değil.', sid, b.id);
            else if (!esyaVar(b.item)) ekle(`Blokta olmayan eşya: ${b.item}`, sid, b.id);
            if (b.canta && !(S.vars || []).some(v => v.id === b.canta)) ekle('Çanta değişkeni bulunamadı.', sid, b.id);
          }
          if (b.t === 'esya-varsa' && !b.to && !b.elseTo) ekle('“Eşya varsa” bloğu hiçbir sahneye gitmiyor.', sid, b.id);
          if (b.t === 'harita-ac') {
            if (!b.harita) ekle('Harita bloğunda harita seçili değil.', sid, b.id);
            else if (!(S.haritalar || []).some(h => h.id === b.harita)) ekle('Blokta olmayan harita seçili.', sid, b.id);
          }
        });
        (sc.objs || []).forEach(o => {
          (o.comps || []).filter(c => c.t === 'tikla').forEach(c => {
            const act = c.act || 'sahne';
            if (act === 'sahne' && !c.to) ekle(`“${o.name}” tıklanınca gidilecek sahne yok.`, sid);
            if (act === 'sahne' && c.to && !S.scenes[c.to]) ekle(`“${o.name}” olmayan sahneye gidiyor.`, sid);
            if (act === 'esya' && c.item && !esyaVar(c.item)) ekle(`“${o.name}” olmayan eşya veriyor.`, sid);
            if (c.gerek && !esyaVar(c.gerek)) ekle(`“${o.name}” için gerekli eşya tanımlı değil.`, sid);
            if (c.dropAct === 'sahne' && c.dropTo && !S.scenes[c.dropTo]) ekle(`“${o.name}” bırakınca olmayan sahneye gidiyor.`, sid);
          });
        });
      });
      (S.haritalar || []).forEach(h => {
        (h.pins || []).forEach(p => {
          if (!p.sahne) ekle(`“${h.ad}”deki “${p.ad}” piminde sahne yok.`);
          else if (!S.scenes[p.sahne]) ekle(`“${h.ad}”deki “${p.ad}” olmayan sahneye gidiyor.`);
          if (p.kosul?.var && !(S.vars || []).some(v => v.id === p.kosul.var)) ekle(`“${h.ad}”deki “${p.ad}” koşulundaki değişken yok.`);
        });
      });
    } catch (e) { }
    return sorun;
  });
  const panelAc6 = id => () => { try { if (window.DOCK?.openPanel) DOCK.openPanel(id); } catch (e) { } };
  R.kanca('ara', () => [
    { ad: 'Eşyalar panelini aç', ikon: 'grid', calistir: panelAc6('esyalar') },
    { ad: 'Haritalar panelini aç', ikon: 'pin', calistir: panelAc6('haritalar') },
    { ad: 'Çantayı aç (Oyna)', ikon: 'grid', calistir() { const OY = oyGet(); if (OY && OY.ekranAc && OY.st) OY.ekranAc('canta'); } },
  ]);

  /* kayıt defteri üzerinden çanta işlemleri — diğer paketler kullanabilir */
  R.canta = {
    listele(OY, tercih) { return cantaDizisi(OY, tercih).slice(); },
    varMi(OY, item, tercih) { return bagHas(OY, item, tercih); },
    ver(OY, item, tercih) { return bagGive(OY, item, tercih); },
    al(OY, item, tercih) { return bagTake(OY, item, tercih); },
  };
})();
