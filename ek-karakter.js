/* Karakter ve animasyon ekleri (A4): katman ön ayarları zaten karakter.js/anim.js içinde,
   burada satır efektleri (ifade harmanı, karakter hareketi), iskelet benzetimi ve örnek veri. */
function a4Durum(OY) {
  OY._a4 = OY._a4 || { bekleyen: [], yuz: {}, yuzHarman: {}, hareket: {} };
  return OY._a4;
}
function a4TekUygula(OY, bk) {
  if (!bk || bk.uygulandi || !OY) return;
  bk.uygulandi = true;
  const d = a4Durum(OY);
  if (bk.tur === 'ifade') {
    d.yuz[bk.kim] = bk.yuz;
    if (bk.harman !== undefined && bk.harman !== null && bk.harman !== '') d.yuzHarman[bk.kim] = +bk.harman;
  } else if (bk.tur === 'hareket') {
    d.hareket[bk.kim] = { tur: bk.hareketT, yon: bk.yon, dur: bk.dur, t0: Date.now(), anahtar: bk.blok + ':' + bk.kim + ':' + bk.t0 };
  }
  const g = typeof OY.gameEl === 'function' ? OY.gameEl() : null;
  if (g) a4DomAyarla(g, OY);
}
function a4DomAyarla(g, OY) {
  if (!g || !g.querySelectorAll || !OY) return;
  const d = a4Durum(OY);
  const yaziyor = !!(OY.typing || OY._typeWaitT);
  for (const bk of d.bekleyen) {
    if (bk.uygulandi) continue;
    if (bk.at === 'bas') { a4TekUygula(OY, bk); continue; }
    if (!yaziyor && !bk.zamanlandi) {
      bk.zamanlandi = true;
      setTimeout(() => a4TekUygula(OY, bk), bk.at === 'son' ? 1100 : 500);
    }
  }
  g.querySelectorAll('.anim').forEach(el => {
    const kim = el.dataset.ac;
    if (!kim) return;
    if (d.yuz[kim] && el.dataset.harmanYuz !== d.yuz[kim]) {
      el.dataset.harmanYuz = d.yuz[kim];
      if (d.yuzHarman[kim] !== undefined) el.dataset.harmanSure = String(d.yuzHarman[kim]);
    }
    const hv = d.hareket[kim];
    if (hv && el._a4HareketKey !== hv.anahtar) {
      el._a4HareketKey = hv.anahtar;
      el.dataset.hareket = JSON.stringify({ tur: hv.tur, yon: hv.yon, dur: hv.dur, t0: hv.t0 });
    }
  });
}
const A4_HAREKET_TURLERI = [['kayma-giris', 'Kayarak giriş'], ['kayma-cikis', 'Kayarak çıkış'], ['ziplama', 'Zıplama'], ['titreme', 'Titreme'], ['yaklasma', 'Yaklaşma']];
const A4_YONLER = [['soldan', 'Soldan'], ['sagdan', 'Sağdan'], ['yukaridan', 'Yukarıdan'], ['asagidan', 'Aşağıdan']];
function a4FxSelect(i, k, opts, val) {
  return `<select class="field" onchange="fxSet(${i},'${k}',this.value)">${opts.map(([v, n]) => `<option value="${esc(v)}" ${String(val ?? '') === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
}
function a4CharAd(cid) { return S.characters?.[cid]?.name || cid || ''; }

if (window.ROWL) {
  /* İfade satır efektinin oyundaki etkisi (var olan etki): yüz değişimi + harman */
  ROWL.efektler['ifade'] = {
    ad: 'İfade değiştir', ikon: 'person',
    yeni() { return { char: '', face: '', at: 'orta', harman: 0.35 }; },
    ozet(fx) {
      const cid = fx.char || 'nuri';
      const harman = (fx.harman === undefined || fx.harman === null) ? 0.35 : +fx.harman;
      return `${a4CharAd(cid)} · ${typeof exprName === 'function' ? exprName(cid, fx.face) : (fx.face || '')} · harman ${harman} sn`;
    },
    duzenleHtml(fx, b) {
      const i = (b?.effects || []).indexOf(fx);
      if (i < 0 || typeof fxSet !== 'function') return '<p class="cap">Efekt düzenleyicisi açılamadı.</p>';
      const cid = fx.char || b?.who || Object.keys(S.characters || {})[0] || '';
      const cx = S.characters[cid];
      const exList = cx?.exprs || [];
      const harman = (fx.harman === undefined || fx.harman === null) ? 0.35 : +fx.harman;
      return `<div class="comp-stack">
        <div><span class="lab">Karakter</span>${a4FxSelect(i, 'char', Object.entries(S.characters || {}).map(([id, cc]) => [id, cc.name]), cid)}</div>
        <div><span class="lab">İfade</span>${a4FxSelect(i, 'face', exList.length ? exList.map(e => [e.id, e.name]) : [['', 'İfade yok']], fx.face || exList[0]?.id || '')}</div>
        <div><span class="lab">Ne zaman</span>${a4FxSelect(i, 'at', [['bas', 'Satır başında'], ['orta', 'Metin ortasında'], ['son', 'Satır sonunda']], fx.at || 'orta')}</div>
        <div class="nfs"><label class="nf"><span>Harman</span><input type="number" min="0" max="2" step="0.1" value="${harman}" data-tur="ifade-harman-sure" onchange="fxSet(${i},'harman',+this.value)"><i>sn</i></label></div>
        <p class="cap" style="margin:0;line-height:17px">Harman süresi, eski yüzün yeniye karışma süresidir. Boş bırakılan sürede karakterin kendi harman ayarı kullanılır.</p></div>`;
    },
    uygula(fx, b, OY) {
      const kim = fx.char || b?.who;
      if (!kim || !fx.face || !OY) return;
      a4Durum(OY).bekleyen.push({ tur: 'ifade', kim, yuz: fx.face, at: fx.at || 'orta', harman: (fx.harman === undefined || fx.harman === null ? undefined : +fx.harman), blok: b?.id || '', t0: Date.now(), uygulandi: false });
    },
  };

  /* Yeni satır efekti: karakter hareketi (süreli tween, anim.js oynatır) */
  ROWL.efektler['karakter-hareketi'] = {
    ad: 'Karakter hareketi', ikon: 'fit',
    yeni() { return { char: '', tur: 'kayma-giris', yon: 'soldan', dur: 0.8, at: 'bas' }; },
    ozet(fx) {
      const etiket = (A4_HAREKET_TURLERI.find(x => x[0] === fx.tur) || [])[1] || fx.tur || '';
      return `${a4CharAd(fx.char)} · ${etiket} · ${fx.dur || 0.8} sn`;
    },
    duzenleHtml(fx, b) {
      const i = (b?.effects || []).indexOf(fx);
      if (i < 0 || typeof fxSet !== 'function') return '<p class="cap">Efekt düzenleyicisi açılamadı.</p>';
      const cid = fx.char || b?.who || Object.keys(S.characters || {})[0] || '';
      return `<div class="comp-stack">
        <div><span class="lab">Karakter</span>${a4FxSelect(i, 'char', Object.entries(S.characters || {}).map(([id, cc]) => [id, cc.name]), cid)}</div>
        <div><span class="lab">Hareket</span>${a4FxSelect(i, 'tur', A4_HAREKET_TURLERI, fx.tur || 'kayma-giris')}</div>
        <div><span class="lab">Yön</span>${a4FxSelect(i, 'yon', A4_YONLER, fx.yon || 'soldan')}</div>
        <div class="nfs"><label class="nf"><span>Süre</span><input type="number" min="0.1" max="5" step="0.1" value="${fx.dur || 0.8}" data-tur="karakter-hareketi-sure" onchange="fxSet(${i},'dur',+this.value)"><i>sn</i></label></div>
        <div><span class="lab">Ne zaman</span>${a4FxSelect(i, 'at', [['bas', 'Satır başında'], ['orta', 'Metin ortasında'], ['son', 'Satır sonunda']], fx.at || 'bas')}</div>
        <p class="cap" style="margin:0;line-height:17px">Yön yalnız kayma hareketlerinde kullanılır.</p></div>`;
    },
    uygula(fx, b, OY) {
      const kim = fx.char || b?.who;
      if (!kim || !OY) return;
      a4Durum(OY).bekleyen.push({ tur: 'hareket', kim, hareketT: fx.tur || 'kayma-giris', yon: fx.yon || 'soldan', dur: Math.max(0.1, +fx.dur || 0.8), at: fx.at || 'bas', blok: b?.id || '', t0: Date.now(), uygulandi: false });
    },
  };

  ROWL.kanca('sahneGiris', (sid, OY) => { if (OY) OY._a4 = { bekleyen: [], yuz: {}, yuzHarman: {}, hareket: {} }; });
  ROWL.kanca('harf', (n, b, OY) => {
    if (!b || !OY) return;
    const d = a4Durum(OY);
    const toplam = String(b.text || '').length;
    if (!toplam) return;
    for (const bk of d.bekleyen) {
      if (bk.uygulandi || bk.blok !== b.id) continue;
      if ((bk.at === 'orta' && n >= toplam / 2) || (bk.at === 'son' && n >= toplam)) a4TekUygula(OY, bk);
    }
  });
  ROWL.kanca('cizim', (g, OY) => a4DomAyarla(g, OY));

  /* Eksik alanları tamamla: katman parçaları ve sprite sayfası sayıları */
  ROWL.kanca('normalize', S2 => {
    Object.values(S2.characters || {}).forEach(c => {
      if (!c || typeof c !== 'object') return;
      const kp = (c.katmanParcalari && typeof c.katmanParcalari === 'object') ? c.katmanParcalari : {};
      KATMAN_SIRA4.forEach(k => { if (!Array.isArray(kp[k])) kp[k] = []; });
      c.katmanParcalari = kp;
      (c.anims || []).forEach(a => {
        if (a && a.sayfa && typeof a.sayfa === 'object') {
          a.sayfa.sutun = Math.max(1, Math.round(Number(a.sayfa.sutun) || 1));
          a.sayfa.satir = Math.max(1, Math.round(Number(a.sayfa.satir) || 1));
          a.sayfa.hiz = Math.max(0, Number(a.sayfa.hiz) || 0);
          a.sayfa.src = String(a.sayfa.src || '');
        }
      });
    });
  });

  /* Örnek veri: Nuri için katman parçaları ve ifade ön ayarları */
  ROWL.kanca('ornek', S2 => {
    const c = S2.characters?.nuri;
    if (!c) return;
    if (c.harman === undefined || c.harman === null) c.harman = 0.35;
    const kp = c.katmanParcalari || (c.katmanParcalari = { govde: [], yuz: [], kiyafet: [], aksesuar: [] });
    KATMAN_SIRA4.forEach(k => { if (!Array.isArray(kp[k])) kp[k] = []; });
    if (!kp.govde.length) kp.govde.push({ id: 'gov-fenerci', ad: 'Fenerci gövdesi', art: 'sakin' });
    if (!kp.yuz.length) kp.yuz.push(
      { id: 'yuz-sakin', ad: 'Sakin yüz', art: 'sakin' },
      { id: 'yuz-endiseli', ad: 'Endişeli yüz', art: 'endiseli' },
      { id: 'yuz-kizgin', ad: 'Kızgın yüz', art: 'kizgin' },
      { id: 'yuz-gulen', ad: 'Gülen yüz', art: 'gulen' });
    if (!kp.kiyafet.length) kp.kiyafet.push({ id: 'kiy-fenerci', ad: 'Fenerci ceketi', art: 'sakin' });
    const yuzEsle = { sakin: 'yuz-sakin', endiseli: 'yuz-endiseli', kizgin: 'yuz-kizgin', gulen: 'yuz-gulen' };
    (c.exprs || []).forEach(e => {
      const y = yuzEsle[e.id] || ('yuz-' + e.id);
      if (kp.yuz.some(p => p.id === y) && kp.govde.some(p => p.id === 'gov-fenerci')) {
        e.katmanlar = { govde: 'gov-fenerci', yuz: y, kiyafet: 'kiy-fenerci', aksesuar: '' };
      }
    });
  });

  /* Karakter denetçi bölümü: iskelet benzetimi + varsayılan harman süresi (A8 sesini de bu kancaya koyar) */
  ROWL.kanca('karakterDenetci', charId => {
    const c = S.characters?.[charId];
    if (!c) return '';
    const isk = c.iskelet || {};
    const harman = (c.harman === undefined || c.harman === null) ? 0.35 : +c.harman;
    return `<div class="insp" data-tur="iskelet-animasyonu">
      <h3>İskelet animasyonu</h3>
      <label><span class="lab">Tür</span><select class="field" id="a4-iskelet-tur" onchange="a4IskeletTurSet(this.value)">
        <option value="" ${!isk.tur ? 'selected' : ''}>Yok</option>
        <option value="spine" ${isk.tur === 'spine' ? 'selected' : ''}>Spine</option>
        <option value="live2d" ${isk.tur === 'live2d' ? 'selected' : ''}>Live2D</option></select></label>
      ${isk.dosya ? `<p class="cap" style="margin:0;line-height:17px">Seçili dosya: <b>${esc(isk.dosya)}</b></p>` : '<p class="cap" style="margin:0;line-height:17px">İskelet dosyası seçilmedi.</p>'}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="b sec" data-a="iskeletSec" data-tur="iskelet-dosyasi-sec" ${isk.tur ? '' : 'disabled'}>${ic('image', 13)}Dosyayı seç</button>${isk.dosya ? `<button class="b sec" data-a="iskeletTemizle">Kaldır</button>` : ''}</div>
      <input type="file" id="a4-iskelet-dosya" accept=".json,.skel,.model3.json,.moc3" hidden onchange="a4IskeletDosya(this)">
      <p class="cap" style="margin:0;line-height:17px">Prototipte benzetim: iskelet dosyası burada gerçekten oynatılmaz; seçilince yer tutucu nefes animasyonu gösterilir. Gerçek destek eklentiyle gelir.</p>
      <h3 style="margin-top:6px">İfade harmanı</h3>
      <div data-tur="ifade-harmani"><div class="nfs"><label class="nf"><span>Harman süresi</span><input type="number" min="0" max="2" step="0.1" value="${harman}" data-tur="ifade-harman-sure" onchange="karHarmanSet(this.value)"><i>sn</i></label></div>
      <p class="cap" style="margin:0;line-height:17px">İfade değişirken eski yüz bu sürede yeniye karışır. 0 anında değiştirir. Satır efektindeki süre bunu geçersiz kılar.</p></div></div>`;
  });
}
function a4IskeletTurSet(v) {
  const c = typeof ch === 'function' ? ch() : null;
  if (!c) return;
  mut('İskelet animasyonu', () => {
    if (!v) { delete c.iskelet; return; }
    c.iskelet = { tur: v, dosya: c.iskelet?.dosya || '' };
  });
}
function a4IskeletDosya(inp) {
  const f = inp?.files?.[0];
  const c = typeof ch === 'function' ? ch() : null;
  if (!f || !c) return;
  const sel = document.getElementById('a4-iskelet-tur');
  const tur = sel?.value || c.iskelet?.tur || 'spine';
  mut('İskelet dosyası', () => { c.iskelet = { tur, dosya: f.name }; });
  toast(`${f.name} seçildi (benzetim: yer tutucu nefes animasyonu oynar)`);
}
function karHarmanSet(v) {
  const c = typeof ch === 'function' ? ch() : null;
  if (!c) return;
  const deger = Math.max(0, Math.min(2, Number(v) || 0));
  mut('İfade harmanı', () => { c.harman = deger; });
}
A.iskeletSec = () => {
  const sel = document.getElementById('a4-iskelet-tur');
  const inp = document.getElementById('a4-iskelet-dosya');
  if (!sel?.value) { toast('Önce Spine ya da Live2D seç'); return; }
  inp?.click();
};
A.iskeletTemizle = () => {
  const c = typeof ch === 'function' ? ch() : null;
  if (!c || !c.iskelet?.dosya) return;
  mut('İskelet kaldır', () => { c.iskelet = { tur: c.iskelet.tur, dosya: '' }; });
};
