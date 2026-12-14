/* Oyun türleri (A7): zamanlı seçim, telefon/mesaj, metin girişi, hızlı tepki (QTE), mini oyunlar.
   Sözleşme: _referans/GENISLEME-SOZLESME.md · Görev: _referans/GOREV-PAKETLER.md A7 */
(function () {
  if (!window.ROWL) return;
  const R = window.ROWL;

  function escHtml(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function icn(n, s) { return typeof ic === 'function' ? ic(n, s || 13) : ''; }
  function bul(id) { try { const x = blockById(id); return x ? x[0] : null; } catch (e) { return null; } }
  function hareketRM() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function hareketAzaltildi() {
    if (hareketRM()) return true;
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('reduce-motion')) return true;
    try { return !!(typeof OY !== 'undefined' && OY && OY.tercih && OY.tercih.hareket); } catch (e) { return false; }
  }
  function karistir(d) {
    const a = d.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function grit(sid) { return !!(sid && typeof S !== 'undefined' && S.scenes && S.scenes[sid]); }
  function gitVeyaDevam(OY, hedef) {
    if (hedef && grit(hedef)) OY.git(hedef);
    else OY.devam();
  }

  /* ---------------- Telefon durumu ---------------- */
  function telDurum(OY) {
    if (!OY || !OY.st) return { acik: false, mesajlar: [] };
    if (!OY.st.telefon || typeof OY.st.telefon !== 'object') OY.st.telefon = { acik: false, mesajlar: [] };
    const t = OY.st.telefon;
    if (!Array.isArray(t.mesajlar)) t.mesajlar = [];
    return t;
  }
  function telHtml(OY, t) {
    let sonKisi = t.yaziyor || '';
    if (!sonKisi) {
      for (let i = t.mesajlar.length - 1; i >= 0; i--) { if (t.mesajlar[i].yon === 'gelen') { sonKisi = t.mesajlar[i].kisi || ''; break; } }
    }
    const balonlar = t.mesajlar.map(m => {
      const giden = m.yon === 'giden';
      return `<div class="ot-balon ${giden ? 'giden' : 'gelen'}">${!giden && m.kisi ? `<span class="ot-balon-kisi">${escHtml(m.kisi)}</span>` : ''}<p>${escHtml(m.metin || '')}</p></div>`;
    }).join('');
    return `<div class="ot-tel" role="dialog" aria-label="Telefon mesajları">
      <div class="ot-tel-hd"><span class="ot-tel-baslik">${escHtml(sonKisi || 'Telefon')}</span><button type="button" class="ot-tel-kapat" data-a="a7TelKapat" aria-label="Telefonu kapat">${icn('close', 14)}</button></div>
      <div class="ot-tel-icerik">
        ${balonlar || '<div class="ot-tel-bos">Henüz mesaj yok.</div>'}
        ${t.yaziyor ? `<div class="ot-tel-yaziyor"><span>${escHtml(t.yaziyor)} yazıyor…</span></div>` : ''}
        <div class="ot-tel-cevaplar"></div>
      </div>
    </div>`;
  }
  R.kanca('katman', OY => {
    if (!OY || !OY.st) return null;
    const t = telDurum(OY);
    if (t.acik) return { ust: telHtml(OY, t) };
    if (t.mesajlar.length) return { ust: `<button type="button" class="ot-tel-ac" data-a="a7TelAc" data-tur="telefon-ac">${icn('phone', 13)}Telefon · ${t.mesajlar.length} mesaj</button>` };
    return null;
  });

  /* ---------------- Zamanlı seçim ---------------- */
  let tz = null; // {bid, sid, bit, toplam, g, to, iv}
  function tzTemizle() { if (tz) { clearTimeout(tz.to); clearInterval(tz.iv); tz = null; } }
  function tzHedefIdx(b, OY) {
    if (!b.options || !b.options.length) return -1;
    let i = parseInt(b.varsayilanSecenek, 10);
    if (isNaN(i)) i = 0;
    i = Math.max(0, Math.min(b.options.length - 1, i));
    if (OY.secenekDurumu(b.options[i]) === 'acik') return i;
    return b.options.findIndex(o => OY.secenekDurumu(o) === 'acik');
  }
  function tzCiz() {
    if (!tz || !tz.g) return;
    const kalan = Math.max(0, tz.bit - Date.now());
    const dolgu = tz.g.querySelector('.ot-sure-dolgu');
    const sayi = tz.g.querySelector('.ot-sure-sayi');
    if (dolgu) dolgu.style.width = (tz.toplam > 0 ? (kalan / tz.toplam) * 100 : 0) + '%';
    if (sayi) sayi.textContent = Math.ceil(kalan / 1000);
  }
  function sureCubuguHtml(kind, rm) {
    const zaman = kind === 'ot-sure';
    return `<div class="ot-sure${rm ? ' ot-sure-rm' : ''}" data-tur="${zaman ? 'zamanli-cubuk' : 'qte-sure-cubuk'}" role="timer" aria-label="Kalan süre">${rm ? '' : `<div class="${zaman ? 'ot-sure-dolgu' : 'ot-qte-dolgu'}"></div>`}<span class="${zaman ? 'ot-sure-sayi' : 'ot-qte-sayi'}"></span></div>`;
  }
  function tzBaslat(b, OY, g) {
    tzTemizle();
    const sn = Math.max(1, Number(b.sure) || 0);
    tz = { bid: b.id, sid: OY.st.sid, bit: Date.now() + sn * 1000, toplam: sn * 1000, g };
    tz.to = setTimeout(function tzFire() {
      const t = tz;
      if (!t || t.bid !== b.id || !OY.st || OY.st.choice !== t.bid) { if (t && t.bid === b.id) tzTemizle(); return; }
      if (!OY.inline && OY.screen !== 'play') { t.to = setTimeout(tzFire, 500); return; }
      tzTemizle();
      const idx = tzHedefIdx(b, OY);
      if (idx >= 0) OY.pick(idx);
    }, sn * 1000);
    tz.iv = setInterval(tzCiz, 100);
    tzCiz();
  }
  R.kanca('secim', (b) => { if (tz && b && tz.bid === b.id) tzTemizle(); });

  /* ---------------- Hızlı tepki (QTE) ---------------- */
  let qz = null; // {bid, sid, b, bit, toplam, bitti, to, iv}
  function qteTemizle() { if (qz) { clearTimeout(qz.to); clearInterval(qz.iv); qz = null; } }
  function qteBitir(OY, basari) {
    if (!qz || qz.bitti) return;
    const b = qz.b;
    qz.bitti = true;
    clearTimeout(qz.to); clearInterval(qz.iv);
    qz = null;
    if (!OY || !OY.st) return;
    gitVeyaDevam(OY, basari ? b.basari : b.basarisizlik);
  }
  function qteTusEslesiyor(e) {
    const tus = String(qz.b.tus || 'bosluk');
    if (tus === 'dokunma') return false;
    if (tus === 'bosluk') return e.key === ' ';
    if (tus === 'enter') return e.key === 'Enter';
    return String(e.key || '').toLowerCase() === tus.toLowerCase();
  }
  R.kanca('tus', (e, OY) => {
    if (!qz || qz.bitti || !OY || !OY.st || OY.st.wait !== qz.bid) return false;
    if (!qteTusEslesiyor(e)) return false;
    if (e.preventDefault) e.preventDefault();
    qteBitir(OY, true);
    return true;
  });
  /* Çekirdek tuş dinleyicisi yalnız Oyna panelinde çalışır; tam önizlemede de QTE tuşu işlesin diye kendi dinleyicim var. */
  document.addEventListener('keydown', e => {
    if (!qz || qz.bitti) return;
    const OY = oyun();
    if (!OY || !OY.st || OY.st.wait !== qz.bid || OY.st.sid !== qz.sid) return;
    if (!OY.inline && OY.screen !== 'play') return;
    const t = e.target;
    if (t && t.closest && t.closest('input,textarea,select,[contenteditable=true]')) return;
    if (!qteTusEslesiyor(e)) return;
    e.preventDefault();
    qteBitir(OY, true);
  });

  /* ---------------- Metin girişi ---------------- */
  let mg = null; // {bid, sid, odak}
  function metinGonder(el) {
    const OY = oyun();
    if (!OY || !OY.st || !el) return;
    const b = bul(el.dataset.b);
    if (!b || OY.st.wait !== b.id) return;
    const kapsayici = el.closest ? el.closest('.ot-metin') : null;
    const kutu = (kapsayici && kapsayici.querySelector('.ot-metin-input')) || document.querySelector('.ot-metin-input');
    if (!kutu) return;
    let deger = kutu.value;
    const en = Number(b.enUzun) || 0;
    if (en > 0) deger = deger.slice(0, en);
    const temiz = deger.trim();
    if (b.bosOlamaz && !temiz) {
      const h = kapsayici ? kapsayici.querySelector('.ot-metin-hata') : null;
      if (h) { h.hidden = false; h.textContent = 'Boş bırakamazsın; bir şey yaz.'; }
      kutu.focus();
      return;
    }
    if (b.degisken) {
      OY.st.vars[b.degisken] = temiz;
      if (OY.chg && OY.chg.add) OY.chg.add(b.degisken);
    }
    mg = null;
    OY.devam();
  }

  /* ---------------- Mini oyun ---------------- */
  let mz = null; // {bid, sid, b, tur, zorluk, bitti, kilit, kilitT, mesaj, ...}
  function miniTemizle() { if (mz && mz.kilitT) clearTimeout(mz.kilitT); mz = null; }
  function miniBitir(OY, basari) {
    if (!mz || mz.bitti) return;
    const b = mz.b;
    mz.bitti = true;
    if (mz.kilitT) clearTimeout(mz.kilitT);
    mz = null;
    if (!OY || !OY.st) return;
    gitVeyaDevam(OY, basari ? b.basari : b.basarisizlik);
  }
  function miniYenile(OY) { if (OY && typeof OY.draw === 'function') OY.draw(false); }
  function miniBaslat(b, OY) {
    const tur = ['kart', 'siralama', 'tahmin'].includes(b.tur) ? b.tur : 'kart';
    const zorluk = ['kolay', 'normal', 'zor'].includes(b.zorluk) ? b.zorluk : 'kolay';
    const taban = { bid: b.id, sid: OY && OY.st ? OY.st.sid : null, b, tur, zorluk, bitti: false, kilit: false, kilitT: null, mesaj: '' };
    if (tur === 'kart') {
      const cift = { kolay: 3, normal: 4, zor: 6 }[zorluk];
      const semboler = ['★', '☾', '●', '◆', '▲', '■'];
      const deste = karistir(semboler.slice(0, cift).reduce((acc, s) => acc.concat([{ sembol: s }, { sembol: s }]), []));
      return Object.assign(taban, { cift, limit: cift * 3, deste, aciklar: [], eslesmis: new Set(), hamle: 0, mesaj: 'Aynı iki resmi bul.' });
    }
    if (tur === 'siralama') {
      const n = { kolay: 4, normal: 6, zor: 8 }[zorluk];
      return Object.assign(taban, { n, parcalar: karistir(Array.from({ length: n }, (_, i) => i + 1)), yerlesmis: 0, hata: 0, mesaj: 'Küçükten büyüğe, sırayla işaretle.' });
    }
    const azami = { kolay: 10, normal: 20, zor: 50 }[zorluk];
    const hakLim = { kolay: 6, normal: 7, zor: 8 }[zorluk];
    return Object.assign(taban, {
      azami, hak: hakLim, hakLim,
      gizli: 1 + Math.floor(Math.random() * azami),
      mesaj: '1 ile ' + azami + ' arasında bir sayı tuttum. Tahminin ne?',
    });
  }
  function miniHtml(b, OY) {
    if (!mz || mz.bid !== b.id) mz = miniBaslat(b, OY);
    if (mz.tur === 'kart') {
      const cols = mz.cift <= 3 ? 3 : 4;
      const kartlar = mz.deste.map((k, i) => {
        const acik = mz.aciklar.includes(i) || mz.eslesmis.has(i);
        const es = mz.eslesmis.has(i);
        return `<button type="button" class="ot-kart${acik ? ' acik' : ''}${es ? ' eslesti' : ''}" data-a="a7MiniKart" data-i="${i}" data-tur="mini-kart"${es ? ' disabled' : ''} aria-label="Kart ${i + 1}">${acik ? escHtml(k.sembol) : '?'}</button>`;
      }).join('');
      return `<div class="ot-panel ot-mini"><div class="ot-mini-hd"><span>Kart eşleştirme</span><span class="ot-mini-sayac">Hamle ${mz.hamle} / ${mz.limit} · Çift ${Math.floor(mz.eslesmis.size / 2)}/${mz.cift}</span></div><div class="ot-kartlar" style="grid-template-columns:repeat(${cols},1fr)">${kartlar}</div><div class="ot-mini-not" role="status">${escHtml(mz.mesaj)}</div></div>`;
    }
    if (mz.tur === 'siralama') {
      const parcalar = mz.parcalar.map(v => {
        const yer = v <= mz.yerlesmis;
        return `<button type="button" class="ot-parca${yer ? ' yerlesti' : ''}" data-a="a7MiniSira" data-v="${v}" data-tur="mini-siralama-parca"${yer ? ' disabled' : ''}>${v}</button>`;
      }).join('');
      return `<div class="ot-panel ot-mini"><div class="ot-mini-hd"><span>Sıralama</span><span class="ot-mini-sayac">${mz.yerlesmis}/${mz.n} doğru · Yanlış ${mz.hata}/3</span></div><div class="ot-parcalar">${parcalar}</div><div class="ot-mini-not" role="status">${escHtml(mz.mesaj)}</div></div>`;
    }
    return `<div class="ot-panel ot-mini"><div class="ot-mini-hd"><span>Sayı tahmini</span><span class="ot-mini-sayac">Hak ${mz.hak}/${mz.hakLim}</span></div><label class="ot-tahmin-satir"><span>Tahminin</span><input class="ot-tahmin-input" data-tur="mini-tahmin-gir" data-b="${b.id}" type="number" min="1" max="${mz.azami}" inputmode="numeric" autocomplete="off"></label><button type="button" class="b pri ot-tahmin-btn" data-a="a7MiniTahmin" data-b="${b.id}" data-tur="mini-tahmin-dugme">Tahmin et</button><div class="ot-mini-not" role="status">${escHtml(mz.mesaj)}</div></div>`;
  }

  /* ---------------- Sahne girişi: artık sayaçları kapat ---------------- */
  R.kanca('sahneGiris', (sid) => {
    if (tz && tz.sid !== sid) tzTemizle();
    qteTemizle();
    miniTemizle();
    mg = null;
  });

  /* ---------------- Çizim sonrası: telefon cevapları, zamanlı çubuk, odak ---------------- */
  R.kanca('cizim', (g, OY) => {
    if (!g || !OY || !OY.st) return;
    const t = telDurum(OY);
    if (t.acik && OY.st.choice) {
      const opts = g.querySelector('.opts');
      const yer = g.querySelector('.ot-tel-cevaplar');
      if (opts && yer) { yer.appendChild(opts); opts.classList.add('ot-tel-opts'); }
    }
    const cid = OY.st.choice;
    if (cid) {
      const b = bul(cid);
      if (b && Number(b.sure) > 0) {
        const opts = g.querySelector('.opts');
        if (opts && opts.parentNode) {
          if (tz && tz.bid === cid && tz.sid === OY.st.sid) {
            tz.g = g;
            if (!g.querySelector('.ot-sure')) {
              const d = document.createElement('div');
              d.innerHTML = sureCubuguHtml('ot-sure', hareketAzaltildi());
              opts.insertBefore(d.firstChild, opts.firstChild);
            }
            tzCiz();
          } else {
            const d = document.createElement('div');
            d.innerHTML = sureCubuguHtml('ot-sure', hareketAzaltildi());
            opts.insertBefore(d.firstChild, opts.firstChild);
            tzBaslat(b, OY, g);
          }
        } else tzTemizle();
      } else tzTemizle();
    } else tzTemizle();
    const icerik = g.querySelector('.ot-tel-icerik');
    if (icerik) icerik.scrollTop = icerik.scrollHeight;
    const wb = OY.st.wait ? bul(OY.st.wait) : null;
    if (wb && wb.t === 'metin-girisi' && mg && mg.bid === wb.id && !mg.odak) {
      const inp = g.querySelector('.ot-metin-input');
      if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } mg.odak = true; }
    }
  });

  /* ---------------- Denetçi alanları ---------------- */
  function sahneSecHtml(b, alan, etiket, tur) {
    const cur = b[alan] || '';
    const opts = (typeof S !== 'undefined' && S.scenes ? Object.entries(S.scenes) : []).map(([id, s]) =>
      `<option value="${escHtml(id)}"${cur === id ? ' selected' : ''}>${escHtml(s.title || id)}</option>`).join('');
    return `<label><span class="lab">${escHtml(etiket)}</span><select class="field" data-tur="${tur}" data-a7="alan" data-b="${escHtml(b.id)}" data-k="${alan}" aria-label="${escHtml(etiket)}"><option value="">(Sıradaki satır)</option>${opts}</select></label>`;
  }
  function metinAlanHtml(b, k, tur, label, placeholder) {
    return `<label><span class="lab">${escHtml(label)}</span><input class="field" data-tur="${tur}" data-a7="alan" data-b="${escHtml(b.id)}" data-k="${k}" value="${escHtml(b[k] ?? '')}" placeholder="${escHtml(placeholder || '')}" aria-label="${escHtml(label)}"></label>`;
  }
  function sayiAlanHtml(b, k, tur, label, min) {
    return `<label><span class="lab">${escHtml(label)}</span><input class="field" data-tur="${tur}" data-a7="alan" data-b="${escHtml(b.id)}" data-k="${k}" type="number" min="${min ?? 0}" step="any" value="${escHtml(b[k] ?? 0)}" aria-label="${escHtml(label)}"></label>`;
  }
  function secimAlanHtml(b, k, tur, label, secenekler) {
    const cur = typeof b[k] === 'boolean' ? (b[k] ? '1' : '0') : String(b[k] ?? '');
    let opts = secenekler.map(([v, lab]) => `<option value="${escHtml(v)}"${String(v) === cur ? ' selected' : ''}>${escHtml(lab)}</option>`).join('');
    if (cur && !secenekler.some(([v]) => String(v) === cur)) {
      opts += `<option value="${escHtml(cur)}" selected>${escHtml(cur)}</option>`;
    }
    return `<label><span class="lab">${escHtml(label)}</span><select class="field" data-tur="${tur}" data-a7="alan" data-b="${escHtml(b.id)}" data-k="${k}" aria-label="${escHtml(label)}">${opts}</select></label>`;
  }
  function inspSar(b, baslik, govde, notMetni) {
    return `<div class="insp" data-tur="denetci"><h3>${escHtml(baslik)}</h3>${notMetni ? `<p class="cap" style="margin:0;color:var(--t2)">${escHtml(notMetni)}</p>` : ''}${govde}<div style="margin-top:auto"><button type="button" class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div></div>`;
  }
  function yazKart(b, secili, ikon, baslik, ozetStr) {
    return `<div class="blk ${secili ? 'on' : ''}" data-a="selBlock" data-b="${escHtml(b.id)}"><div class="chlab">${icn(ikon, 13)}${escHtml(baslik)}<span class="to" style="margin-left:6px;flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(ozetStr || '')}</span></div></div>`;
  }

  /* Zamanlı seçim alanları (seçim bloğu denetçisine bölüm) */
  R.kanca('secimDenetci', b => {
    if (!b || b.t !== 'choice' || !Array.isArray(b.options)) return '';
    const sure = Math.max(0, Number(b.sure) || 0);
    let sec = parseInt(b.varsayilanSecenek, 10);
    if (isNaN(sec)) sec = 0;
    sec = Math.max(0, Math.min(Math.max(0, b.options.length - 1), sec));
    const opts = b.options.map((o, i) =>
      `<option value="${i}"${i === sec ? ' selected' : ''}>${i + 1}. ${escHtml(o.text || 'Seçenek')}</option>`).join('');
    return `<div class="ot-sec-ayar">
      <h4>Zamanlı seçim</h4>
      <label><span class="lab">Süre (saniye, 0 = kapalı)</span><input class="field" data-tur="zamanli-sure" data-a7="alan" data-b="${escHtml(b.id)}" data-k="sure" type="number" min="0" step="1" value="${sure}" aria-label="Seçim süresi (saniye)"></label>
      <label><span class="lab">Süre dolunca seçilecek</span><select class="field" data-tur="zamanli-varsayilan" data-a7="alan" data-b="${escHtml(b.id)}" data-k="varsayilanSecenek" aria-label="Süre dolunca seçilecek seçenek">${opts}</select></label>
      <p class="cap" style="margin:0;color:var(--t2)">Süre dolunca bu seçenek kendiliğinden seçilir. Hareket azaltma açıksa çubuk yerine saniye sayısı görünür.</p>
    </div>`;
  });

  /* Denetçi alan değişimi (change) */
  const SAYI_ALANLAR = { sure: 1, gecikme: 1, enUzun: 1, varsayilanSecenek: 1 };
  document.addEventListener('change', e => {
    const el = e.target && e.target.closest ? e.target.closest('[data-a7="alan"]') : null;
    if (!el) return;
    const b = bul(el.dataset.b);
    if (!b) return;
    const k = el.dataset.k;
    let v = el.value;
    if (SAYI_ALANLAR[k]) v = Number(v) || 0;
    else if (k === 'bosOlamaz') v = eleBool(v);
    if (typeof mut !== 'function') return;
    mut('Oyun türü', () => { b[k] = v; });
  });
  function eleBool(v) { return v === true || v === '1' || v === 'true' || v === 'evet'; }

  /* ---------------- Blok tanımları ---------------- */
  R.bloklar['telefon-mesaj'] = {
    ad: 'Telefon mesajı', ikon: 'phone', grup: 'Oyun türleri', aciklama: 'Telefona bir mesaj balonu ekler',
    yeni() { return { kisi: '', metin: '', yon: 'gelen', gecikme: 0 }; },
    yazHtml(b, secili) { return yazKart(b, secili, 'phone', 'Telefon mesajı', this.ozet(b)); },
    denetciHtml(b) {
      return inspSar(b, 'Telefon mesajı',
        metinAlanHtml(b, 'kisi', 'tel-kisi', 'Kişi', 'ör. Nuri') +
        metinAlanHtml(b, 'metin', 'tel-metin', 'Mesaj', 'ör. Lambaya bakıver.') +
        secimAlanHtml(b, 'yon', 'tel-yon', 'Yön', [['gelen', 'Gelen (karşıdan)'], ['giden', 'Giden (oyuncudan)']]) +
        sayiAlanHtml(b, 'gecikme', 'tel-gecikme', 'Gecikme (saniye)', 0),
        'Ardışık telefon mesajları aynı ekranda birikir. Gecikme varken kişi önce “yazıyor” görünür.');
    },
    calis(b, OY) {
      const t = telDurum(OY);
      t.acik = true;
      const m = {
        kisi: String(b.kisi || '').trim() || 'Bilinmeyen',
        metin: b.metin || '',
        yon: b.yon === 'giden' ? 'giden' : 'gelen',
      };
      const ms = Math.max(0, Number(b.gecikme) || 0) * 1000;
      if (ms > 0) {
        if (m.yon === 'gelen') t.yaziyor = m.kisi;
        const sid = OY.st.sid;
        setTimeout(() => {
          if (!OY.st || OY.st.wait !== b.id || OY.st.sid !== sid) return;
          const tt = telDurum(OY);
          tt.yaziyor = null;
          tt.mesajlar.push(m);
          OY.draw(false);
          OY.devam();
        }, ms);
        return 'bekle';
      }
      t.mesajlar.push(m);
      return 'devam';
    },
    oyunHtml() { return ''; },
    ozet(b) { return (b.yon === 'giden' ? 'Giden: ' : 'Gelen: ') + (b.kisi || 'Kişi yok') + (b.metin ? ' — ' + b.metin : ''); },
  };

  R.bloklar['telefon-kapat'] = {
    ad: 'Telefonu kapat', ikon: 'phone', grup: 'Oyun türleri', aciklama: 'Açık telefon ekranını kapatır',
    yeni() { return {}; },
    yazHtml(b, secili) { return yazKart(b, secili, 'phone', 'Telefonu kapat', ''); },
    denetciHtml(b) {
      return inspSar(b, 'Telefonu kapat', '', 'Bu blok çalışınca telefon ekranı kapanır. Yeni bir telefon mesajı ekranı yeniden açar.');
    },
    calis(b, OY) {
      const t = telDurum(OY);
      t.acik = false;
      t.yaziyor = null;
      return 'devam';
    },
    ozet() { return 'Telefonu kapat'; },
  };

  R.bloklar['metin-girisi'] = {
    ad: 'Metin girişi', ikon: 'edit', grup: 'Oyun türleri', aciklama: 'Oyuncudan bir yazı ister, değişkene yazar',
    yeni() { return { soru: '', degisken: (typeof S !== 'undefined' && S.vars && S.vars[0] ? S.vars[0].id : ''), varsayilan: '', enUzun: 0, bosOlamaz: false }; },
    yazHtml(b, secili) { return yazKart(b, secili, 'edit', 'Metin girişi', this.ozet(b)); },
    denetciHtml(b) {
      const vars = (typeof S !== 'undefined' && Array.isArray(S.vars)) ? S.vars : [];
      const degOpts = vars.map(v => `<option value="${escHtml(v.id)}"${b.degisken === v.id ? ' selected' : ''}>${escHtml(v.name)}</option>`).join('');
      const degHtml = vars.length
        ? `<label><span class="lab">Yazılacak değişken</span><select class="field" data-tur="metin-degisken" data-a7="alan" data-b="${escHtml(b.id)}" data-k="degisken" aria-label="Yazılacak değişken">${degOpts}</select></label>`
        : `<p class="cap" style="margin:0;color:var(--t2)">Yazılacak değişken için önce Değişkenler panelinden bir değişken ekle.</p>`;
      return inspSar(b, 'Metin girişi',
        metinAlanHtml(b, 'soru', 'metin-soru', 'Soru', 'ör. Adın ne?') +
        degHtml +
        metinAlanHtml(b, 'varsayilan', 'metin-varsayilan', 'Varsayılan yazı', 'İstersen boş bırak') +
        sayiAlanHtml(b, 'enUzun', 'metin-en-uzun', 'En uzun (0 = sınır yok)', 0) +
        secimAlanHtml(b, 'bosOlamaz', 'metin-bos-olamaz', 'Boş olamaz?', [['0', 'Hayır'], ['1', 'Evet']]),
        'Oyuncu yazıp “Tamam”a basınca yazı seçili değişkene yazılır. Boş olamaz açıksa boş gönderilemez.');
    },
    calis(b, OY) {
      mg = { bid: b.id, sid: OY.st.sid, odak: false };
      return 'bekle';
    },
    oyunHtml(b) {
      const en = Number(b.enUzun) || 0;
      return `<div class="ot-panel ot-metin" role="form" aria-label="Metin girişi">
        <label class="ot-metin-soru" for="otmg-${escHtml(b.id)}">${escHtml(b.soru || 'Bir şey yaz')}</label>
        <input id="otmg-${escHtml(b.id)}" class="ot-metin-input" data-tur="metin-giris-kutu" data-b="${escHtml(b.id)}" value="${escHtml(b.varsayilan || '')}"${en > 0 ? ` maxlength="${en}"` : ''} placeholder="Yaz bakalım" autocomplete="off" spellcheck="false">
        <div class="ot-metin-hata" role="alert" hidden></div>
        <button type="button" class="b pri ot-metin-btn" data-a="a7MetinGonder" data-b="${escHtml(b.id)}" data-tur="metin-gonder">Tamam</button>
      </div>`;
    },
    ozet(b) { return b.soru || 'Metin girişi'; },
  };

  R.bloklar['hizli-tepki'] = {
    ad: 'Hızlı tepki (QTE)', ikon: 'wait', grup: 'Oyun türleri', aciklama: 'Süre içinde tuşa basmayı ya da dokunmayı ister',
    yeni() { return { tus: 'bosluk', sure: 3, basari: null, basarisizlik: null }; },
    yazHtml(b, secili) { return yazKart(b, secili, 'wait', 'Hızlı tepki', this.ozet(b)); },
    denetciHtml(b) {
      return inspSar(b, 'Hızlı tepki (QTE)',
        secimAlanHtml(b, 'tus', 'qte-tus', 'Tuş ya da dokunma', [['bosluk', 'Boşluk tuşu'], ['enter', 'Enter tuşu'], ['dokunma', 'Dokunma / tıklama'], ['a', 'A tuşu'], ['d', 'D tuşu'], ['s', 'S tuşu']]) +
        sayiAlanHtml(b, 'sure', 'qte-sure', 'Süre (saniye)', 0) +
        sahneSecHtml(b, 'basari', 'Başarıda git', 'qte-basari') +
        sahneSecHtml(b, 'basarisizlik', 'Başarısızlıkta git', 'qte-basarisizlik'),
        'Sahne boş bırakılırsa oyun sıradaki satırdan sürer. Hareket azaltma açıksa süre uzar.');
    },
    calis(b, OY) {
      qteTemizle();
      let sn = Math.max(0.5, Number(b.sure) || 3);
      if (hareketAzaltildi()) sn *= 1.5;
      const ms = Math.round(sn * 1000);
      qz = { bid: b.id, sid: OY.st.sid, b, bit: Date.now() + ms, toplam: ms, bitti: false, to: null, iv: null };
      qz.to = setTimeout(function qteFire() {
        if (!qz || qz.bitti || qz.bid !== b.id) return;
        if (!OY.st || OY.st.wait !== b.id || OY.st.sid !== qz.sid) { qteTemizle(); return; }
        if (!OY.inline && OY.screen !== 'play') { qz.to = setTimeout(qteFire, 500); return; }
        qteBitir(OY, false);
      }, ms);
      qz.iv = setInterval(() => {
        if (!qz) return;
        const d = document.querySelector('.ot-qte-dolgu');
        const s = document.querySelector('.ot-qte-sayi');
        const k = Math.max(0, qz.bit - Date.now());
        if (d) d.style.width = (qz.toplam > 0 ? (k / qz.toplam) * 100 : 0) + '%';
        if (s) s.textContent = Math.ceil(k / 1000);
      }, 100);
      return 'bekle';
    },
    oyunHtml(b) {
      const tus = String(b.tus || 'bosluk');
      const metin = tus === 'dokunma'
        ? 'Büyük düğmeye dokun ya da tıkla'
        : tus === 'bosluk' ? 'Boşluk tuşuna bas'
        : tus === 'enter' ? 'Enter tuşuna bas'
        : '“' + tus + '” tuşuna bas';
      return `<div class="ot-panel ot-qte"><div class="ot-qte-metin">${escHtml(metin)}</div>${sureCubuguHtml('ot-qte', hareketAzaltildi())}<button type="button" class="ot-qte-dugme" data-a="a7QteBas" data-b="${escHtml(b.id)}" data-tur="qte-dugme">Bas!</button></div>`;
    },
    ozet(b) {
      const tus = String(b.tus || 'bosluk');
      const lab = tus === 'dokunma' ? 'dokunma' : tus === 'bosluk' ? 'Boşluk' : tus === 'enter' ? 'Enter' : tus;
      return lab + ' · ' + (Number(b.sure) || 3) + ' sn';
    },
  };

  R.bloklar['mini-oyun'] = {
    ad: 'Mini oyun', ikon: 'dice', grup: 'Oyun türleri', aciklama: 'Kart eşleştirme, sıralama ya da sayı tahmini oynatır',
    yeni() { return { tur: 'kart', zorluk: 'kolay', basari: null, basarisizlik: null }; },
    yazHtml(b, secili) { return yazKart(b, secili, 'dice', 'Mini oyun', this.ozet(b)); },
    denetciHtml(b) {
      return inspSar(b, 'Mini oyun',
        secimAlanHtml(b, 'tur', 'mini-tur', 'Tür', [['kart', 'Kart eşleştirme'], ['siralama', 'Sıralama'], ['tahmin', 'Sayı tahmini']]) +
        secimAlanHtml(b, 'zorluk', 'mini-zorluk', 'Zorluk', [['kolay', 'Kolay'], ['normal', 'Normal'], ['zor', 'Zor']]) +
        sahneSecHtml(b, 'basari', 'Başarıda git', 'mini-basari') +
        sahneSecHtml(b, 'basarisizlik', 'Başarısızlıkta git', 'mini-basarisizlik'),
        'Sahne boş bırakılırsa oyun sıradaki satırdan sürer. Bütün denetimler dokunmayla çalışır.');
    },
    calis(b, OY) {
      mz = miniBaslat(b, OY);
      return 'bekle';
    },
    oyunHtml(b, OY) { return miniHtml(b, OY); },
    ozet(b) {
      const turLab = { kart: 'Kart eşleştirme', siralama: 'Sıralama', tahmin: 'Sayı tahmini' }[b.tur] || 'Mini oyun';
      const zorLab = { kolay: 'kolay', normal: 'normal', zor: 'zor' }[b.zorluk] || 'kolay';
      return turLab + ' · ' + zorLab;
    },
  };

  /* ---------------- normalize / örnek ---------------- */
  R.kanca('normalize', SEX => {
    const sahneler = (SEX && SEX.scenes) || {};
    Object.values(sahneler).forEach(sc => {
      (sc.blocks || []).forEach(b => {
        if (b.t === 'choice') {
          if (b.sure === undefined) b.sure = 0;
          if (b.varsayilanSecenek === undefined) b.varsayilanSecenek = 0;
        } else if (b.t === 'telefon-mesaj') {
          if (b.kisi === undefined) b.kisi = '';
          if (b.metin === undefined) b.metin = '';
          if (b.yon !== 'giden') b.yon = 'gelen';
          if (b.gecikme === undefined) b.gecikme = 0;
        } else if (b.t === 'metin-girisi') {
          if (b.soru === undefined) b.soru = '';
          if (b.degisken === undefined) b.degisken = '';
          if (b.varsayilan === undefined) b.varsayilan = '';
          if (b.enUzun === undefined) b.enUzun = 0;
          if (b.bosOlamaz === undefined) b.bosOlamaz = false;
        } else if (b.t === 'hizli-tepki') {
          if (!b.tus) b.tus = 'bosluk';
          if (b.sure === undefined) b.sure = 3;
          if (b.basari === undefined) b.basari = null;
          if (b.basarisizlik === undefined) b.basarisizlik = null;
        } else if (b.t === 'mini-oyun') {
          if (!['kart', 'siralama', 'tahmin'].includes(b.tur)) b.tur = 'kart';
          if (!['kolay', 'normal', 'zor'].includes(b.zorluk)) b.zorluk = 'kolay';
          if (b.basari === undefined) b.basari = null;
          if (b.basarisizlik === undefined) b.basarisizlik = null;
        }
      });
    });
  });

  R.kanca('ornek', SEX => {
    if (!SEX || !SEX.scenes) return;
    if (!Array.isArray(SEX.vars)) SEX.vars = [];
    if (!SEX.vars.some(v => v.id === 'kahraman')) SEX.vars.push({ id: 'kahraman', name: 'Kahramanın adı', v: '' });
    const ekle = [
      ['a7-tel', 'Telefon mesajı (örnek)', 1900, [
        { id: 'b-a7-t1', t: 'narr', text: 'Telefon titredi.' },
        { id: 'b-a7-t2', t: 'telefon-mesaj', kisi: 'Nuri', metin: 'Fenerde misin evlat? Lamba yine titriyor.', yon: 'gelen', gecikme: 1 },
        { id: 'b-a7-t3', t: 'telefon-mesaj', kisi: 'Sen', metin: 'Titremeyi gördüm, yukarı çıkıyorum.', yon: 'giden', gecikme: 0 },
        { id: 'b-a7-t4', t: 'telefon-mesaj', kisi: 'Nuri', metin: 'Merdiven başında bekliyorum. Hızlı ol.', yon: 'gelen', gecikme: 1 },
        { id: 'b-a7-t5', t: 'choice', sure: 0, varsayilanSecenek: 0, options: [
          { text: 'Hemen geliyorum', to: 'a7-giris' },
          { text: 'Önce limana bakayım', to: 'a7-giris' },
        ] },
      ]],
      ['a7-giris', 'Adını yaz (örnek)', 2160, [
        { id: 'b-a7-g1', t: 'telefon-kapat' },
        { id: 'b-a7-g2', t: 'narr', text: 'Kayıp defterine adını yazmanı istiyorlar.' },
        { id: 'b-a7-g3', t: 'metin-girisi', soru: 'Adın ne?', degisken: 'kahraman', varsayilan: '', enUzun: 24, bosOlamaz: true },
        { id: 'b-a7-g4', t: 'narr', text: 'Deftere adın yazıldı.' },
        { id: 'b-a7-g5', t: 'jump', to: 'a7-zamanli' },
      ]],
      ['a7-zamanli', 'Zamanlı seçim (örnek)', 2420, [
        { id: 'b-a7-z1', t: 'narr', text: 'Rüzgâr lambayı sallıyor. Ne yapacaksın?' },
        { id: 'b-a7-z2', t: 'choice', sure: 10, varsayilanSecenek: 1, options: [
          { text: 'Lambayı tut', to: 'a7-qte' },
          { text: 'Merdivene koş', to: 'a7-qte' },
        ] },
      ]],
      ['a7-qte', 'Hızlı tepki (örnek)', 2680, [
        { id: 'b-a7-q1', t: 'narr', text: 'Lamba düşmek üzere!' },
        { id: 'b-a7-q2', t: 'hizli-tepki', tus: 'bosluk', sure: 3, basari: 'a7-kart', basarisizlik: 'a7-basarisiz' },
      ]],
      ['a7-kart', 'Mini oyun: kart (örnek)', 2940, [
        { id: 'b-a7-k1', t: 'narr', text: 'Dağılmış fotoğraflardan çiftleri bul.' },
        { id: 'b-a7-k2', t: 'mini-oyun', tur: 'kart', zorluk: 'kolay', basari: 'a7-sirala', basarisizlik: 'a7-basarisiz' },
      ]],
      ['a7-sirala', 'Mini oyun: sıralama (örnek)', 3200, [
        { id: 'b-a7-s1', t: 'narr', text: 'Sayıları sırayla işaretle.' },
        { id: 'b-a7-s2', t: 'mini-oyun', tur: 'siralama', zorluk: 'kolay', basari: 'a7-tahmin', basarisizlik: 'a7-basarisiz' },
      ]],
      ['a7-tahmin', 'Mini oyun: tahmin (örnek)', 3460, [
        { id: 'b-a7-h1', t: 'narr', text: 'Aklımdan bir sayı tuttum.' },
        { id: 'b-a7-h2', t: 'mini-oyun', tur: 'tahmin', zorluk: 'kolay', basari: 'a7-son', basarisizlik: 'a7-basarisiz' },
      ]],
      ['a7-basarisiz', 'Tekrar dene (örnek)', 3720, [
        { id: 'b-a7-f1', t: 'narr', text: 'Olmadı. Bir daha dene bakalım.' },
        { id: 'b-a7-f2', t: 'jump', to: 'a7-qte' },
      ]],
      ['a7-son', 'Örnek bitti', 3980, [
        { id: 'b-a7-fn1', t: 'narr', text: 'Hepsi tamam, fener yanıyor.' },
        { id: 'b-a7-fn2', t: 'jump', to: 's7' },
      ]],
    ];
    /* Örnek sahneler ana hikâyeden ayrı "Örnekler" bölümünde toplanır */
    if (!Array.isArray(SEX.chapters)) SEX.chapters = [];
    let bolum = SEX.chapters.find(c => c.id === 'c-ornekler' || c.name === 'Örnekler') || null;
    if (!bolum) { bolum = { id: 'c-ornekler', name: 'Örnekler', scenes: [] }; SEX.chapters.push(bolum); }
    if (!Array.isArray(bolum.scenes)) bolum.scenes = [];
    ekle.forEach(([id, title, x, blocks]) => {
      if (!SEX.scenes[id]) SEX.scenes[id] = { title, bg: 'cliff', x, y: 120, blocks };
      SEX.chapters.forEach(c => { if (c !== bolum && Array.isArray(c.scenes)) c.scenes = c.scenes.filter(sid => sid !== id); });
      if (!bolum.scenes.includes(id)) bolum.scenes.push(id);
    });
  });

  /* ---------------- Oyun eylemleri (data-a) ---------------- */
  function oyun() { try { return (typeof OY !== 'undefined' && OY) ? OY : (window.OY || null); } catch (e) { return window.OY || null; } }
  if (typeof A !== 'undefined' && A && typeof A === 'object') {
    A.a7TelAc = (el, e) => {
      if (e) e.stopPropagation();
      const OY = oyun(); if (!OY || !OY.st) return;
      telDurum(OY).acik = true;
      OY.draw(false);
    };
    A.a7TelKapat = (el, e) => {
      if (e) e.stopPropagation();
      const OY = oyun(); if (!OY || !OY.st) return;
      telDurum(OY).acik = false;
      OY.draw(false);
    };
    A.a7MetinGonder = (el, e) => {
      if (e) e.stopPropagation();
      metinGonder(el);
    };
    A.a7QteBas = (el, e) => {
      if (e) e.stopPropagation();
      const OY = oyun(); if (!OY || !OY.st || !qz || OY.st.wait !== qz.bid) return;
      qteBitir(OY, true);
    };
    A.a7MiniKart = (el, e) => {
      if (e) e.stopPropagation();
      const OY = oyun();
      if (!mz || mz.bitti || mz.kilit || !OY || !OY.st || OY.st.wait !== mz.bid) return;
      const i = parseInt(el.dataset.i, 10);
      if (isNaN(i) || mz.eslesmis.has(i) || mz.aciklar.includes(i)) return;
      mz.aciklar.push(i);
      if (mz.aciklar.length < 2) { miniYenile(OY); return; }
      mz.hamle++;
      const x = mz.aciklar[0], y = mz.aciklar[1];
      if (mz.deste[x].sembol === mz.deste[y].sembol) {
        mz.eslesmis.add(x); mz.eslesmis.add(y);
        mz.aciklar = [];
        mz.mesaj = 'Buldun!';
        if (mz.eslesmis.size >= mz.cift * 2) { miniBitir(OY, true); return; }
        if (mz.hamle >= mz.limit) { miniBitir(OY, false); return; }
      } else {
        mz.mesaj = 'Olmadı, tekrar dene.';
        mz.kilit = true;
        const sonHamle = mz.hamle >= mz.limit;
        mz.kilitT = setTimeout(() => {
          if (!mz || mz.bitti) return;
          mz.kilitT = null;
          if (sonHamle) { miniBitir(OY, false); return; }
          mz.kilit = false;
          mz.aciklar = [];
          miniYenile(OY);
        }, 650);
      }
      miniYenile(OY);
    };
    A.a7MiniSira = (el, e) => {
      if (e) e.stopPropagation();
      const OY = oyun();
      if (!mz || mz.bitti || !OY || !OY.st || OY.st.wait !== mz.bid) return;
      const v = parseInt(el.dataset.v, 10);
      if (isNaN(v) || v <= mz.yerlesmis) return;
      if (v === mz.yerlesmis + 1) {
        mz.yerlesmis++;
        mz.mesaj = mz.yerlesmis >= mz.n ? 'Hepsi sıralandı!' : 'Doğru. Sıradaki: ' + (mz.yerlesmis + 1);
        if (mz.yerlesmis >= mz.n) { miniBitir(OY, true); return; }
      } else {
        mz.hata++;
        mz.mesaj = 'O değil. Sıradaki sayı: ' + (mz.yerlesmis + 1);
        if (mz.hata >= 3) { miniBitir(OY, false); return; }
      }
      miniYenile(OY);
    };
    A.a7MiniTahmin = (el, e) => {
      if (e) e.stopPropagation();
      const OY = oyun();
      if (!mz || mz.bitti || mz.kilit || !OY || !OY.st || OY.st.wait !== mz.bid) return;
      const kapsayici = el.closest ? el.closest('.ot-mini') : null;
      const kutu = (kapsayici && kapsayici.querySelector('.ot-tahmin-input')) || document.querySelector('.ot-tahmin-input');
      tahminEt(OY, kutu);
    };
  }
  function tahminEt(OY, kutu) {
    if (!mz || mz.bitti || !kutu) return;
    const v = parseInt(kutu.value, 10);
    if (isNaN(v)) {
      mz.mesaj = 'Önce bir sayı yaz.';
      miniYenile(OY);
      return;
    }
    if (v === mz.gizli) { miniBitir(OY, true); return; }
    mz.hak--;
    if (mz.hak <= 0) {
      mz.mesaj = 'Bilemedin; sayı ' + mz.gizli + ' idi.';
      mz.kilit = true;
      miniYenile(OY);
      setTimeout(() => { if (mz && !mz.bitti) miniBitir(OY, false); }, 900);
      return;
    }
    mz.mesaj = (v < mz.gizli ? 'Daha büyük' : 'Daha küçük') + ' bir sayı söyle. Kalan hak: ' + mz.hak;
    miniYenile(OY);
  }

  /* Enter: metin girişi ve sayı tahmininde gönder */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const t = e.target;
    if (!t || !t.classList) return;
    if (t.classList.contains('ot-metin-input')) {
      const btn = document.querySelector('.ot-metin-btn[data-b="' + (t.dataset.b || '') + '"]');
      if (btn) metinGonder(btn);
    } else if (t.classList.contains('ot-tahmin-input')) {
      const OY = oyun();
      if (OY && mz && !mz.bitti) tahminEt(OY, t);
    }
  });
})();
