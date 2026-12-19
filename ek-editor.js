/* Editör ve Akış (B1): linter denetimleri, Basit/İleri kip, erişim ayarları,
   çalışan kısayollar ve denetçi rozetleri. Akış tuvali akis.js içindedir.
   Sözleşme: _referans/GENISLEME-SOZLESME.md */
(function () {
  'use strict';
  const R = window.ROWL;
  if (!R) return;
  const tr = s => String(s ?? '').toLocaleLowerCase('tr');
  const $1 = (q, r) => (r || document).querySelector(q);

  /* ---------- tercihler: erişim + kip ---------- */
  const ERISIM_KEY = 'rowl-b1-erisim-v1';
  const KIP_KEY = 'rowl-b1-kip';
  let erisim = { contrast: false, motion: false, olcek: 1 };
  try {
    const ham = JSON.parse(localStorage.getItem(ERISIM_KEY) || 'null');
    if (ham && typeof ham === 'object') erisim = { contrast: !!ham.contrast, motion: !!ham.motion, olcek: [0.9, 1, 1.15, 1.3].includes(Number(ham.olcek)) ? Number(ham.olcek) : 1 };
    else if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) erisim.motion = true;
  } catch (e) { }
  function erisimKaydet() { try { localStorage.setItem(ERISIM_KEY, JSON.stringify(erisim)); } catch (e) { } }
  function erisimUygula() {
    const d = document.documentElement;
    if (erisim.contrast) d.dataset.b1Contrast = '1'; else delete d.dataset.b1Contrast;
    if (erisim.motion) d.dataset.b1Motion = '1'; else delete d.dataset.b1Motion;
    /* Z2/ED-31: arayüz ölçeği bütün editöre uygulanır, seçim kalıcıdır */
    try { d.style.zoom = String(erisim.olcek || 1); } catch (e) { }
  }
  const GELISMIS_PANELLER = ['betik', 'konsol', 'etkinlik', 'mikser', 'derleme', 'surumler'];
  let kip = 'ileri';
  try {
    const k = localStorage.getItem(KIP_KEY);
    if (k === 'basit' || k === 'ileri') kip = k;
    else if (!new URLSearchParams(location.search).has('ders') && window.matchMedia && matchMedia('(max-width:760px)').matches) {
      /* Z2/ED-41: telefonda ilk açılışta Basit kip varsayılanı; kullanıcı seçimi
         kaydedilirse o kalıcı olur. Dersle açılışta kip kendiliğinden değişmez. */
      kip = 'basit';
    }
  } catch (e) { }
  function kipUygula(once) {
    const d = document.documentElement;
    d.dataset.b1kip = kip;
    if (kip === 'basit' && !once) {
      GELISMIS_PANELLER.forEach(id => { try { window.DOCK?.closePanel?.(id); } catch (e) { } });
    }
  }
  window.B1BasitMi = () => kip === 'basit';
  window.B1 = window.B1 || {};
  window.B1.kip = () => kip;
  window.B1.kipAyarla = v => { kip = v === 'basit' ? 'basit' : 'ileri'; try { localStorage.setItem(KIP_KEY, kip); } catch (e) { } kipUygula(); b1KipCubugu(); if (typeof render === 'function') render(); toast(kip === 'basit' ? 'Basit kip: ileri paneller gizlendi' : 'İleri kip açık'); };
  window.B1.erisim = () => ({ ...erisim });
  window.B1.olcek = () => erisim.olcek;
  erisimUygula(); kipUygula(true);

  /* ---------- üst çubuk: Basit/İleri anahtarı ---------- */
  function b1KipCubugu() {
    const r = $1('header.top .r') || $1('.top .r');
    if (!r || $1('.b1-kip-switch', r)) {
      const eski = $1('.b1-kip-switch', r);
      if (eski) eski.querySelectorAll('[data-a="b1KipSet"]').forEach(b => b.classList.toggle('on', b.dataset.v === kip));
      return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'b1-kip-switch seg';
    wrap.setAttribute('data-tur', 'basit-ileri-kip');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Düzenleyici kipi');
    wrap.innerHTML = `<button type="button" data-a="b1KipSet" data-v="basit" class="${kip === 'basit' ? 'on' : ''}">Basit</button><button type="button" data-a="b1KipSet" data-v="ileri" class="${kip === 'ileri' ? 'on' : ''}">İleri</button>`;
    const paletBtn = $1('[data-a="palette"]', r);
    if (paletBtn) r.insertBefore(wrap, paletBtn); else r.appendChild(wrap);
  }
  A.b1KipSet = el => window.B1.kipAyarla(el.dataset.v);
  A.b1KipToggle = () => window.B1.kipAyarla(kip === 'basit' ? 'ileri' : 'basit');

  /* ---------- normalize / örnek ---------- */
  R.kanca('normalize', S2 => {
    if (!S2 || !S2.project || typeof S2.project !== 'object') return;
    if (!Array.isArray(S2.project.flowGroups)) S2.project.flowGroups = [];
    if (!Array.isArray(S2.project.flowNotes)) S2.project.flowNotes = [];
    if (!Array.isArray(S2.project.nodeTemplates)) S2.project.nodeTemplates = [];
    (S2.project.flowGroups || []).forEach(g => { if (typeof g.collapsed !== 'boolean') g.collapsed = false; });
  });
  R.kanca('ornek', S2 => {
    if (!S2 || !S2.project) return;
    if (!Array.isArray(S2.project.nodeTemplates)) S2.project.nodeTemplates = [];
    if (!S2.project.nodeTemplates.length) {
      const ilkKarakter = Object.keys(S2.characters || {})[0] || '';
      S2.project.nodeTemplates.push({
        id: 'sablon-ornek', ad: 'Karşılama sahnesi',
        bloklar: [
          { id: 'tpl1', t: 'narr', text: 'Kapı aralanıyor. İçeride bir sessizlik var.' },
          { id: 'tpl2', t: 'line', who: ilkKarakter, face: '', pos: 'orta', text: 'Hoş geldin. Seni bekliyorduk.' },
          { id: 'tpl3', t: 'choice', options: [{ text: 'Gir içeri', to: null }, { text: 'Biraz dışarıda kal', to: null }] },
        ],
      });
    }
  });

  /* ---------- linter (ED-16, VP-11) ---------- */
  function sahneKenarlari(S2) {
    const kenar = {};
    Object.entries(S2.scenes || {}).forEach(([sid, s]) => {
      const cikti = new Set();
      (s.blocks || []).forEach(b => {
        if (b.t === 'choice') (b.options || []).forEach(o => { if (o.to) cikti.add(o.to); });
        else if (b.t === 'jump' && b.to) cikti.add(b.to);
        else if (b.t === 'cond') { if (b.to) cikti.add(b.to); if (b.elseTo) cikti.add(b.elseTo); }
        else if (b.to && typeof b.to === 'string') cikti.add(b.to);
      });
      kenar[sid] = cikti;
    });
    return kenar;
  }
  function gucluBilesenler(kenar) {
    let sayac = 0; const indeks = {}, dusuk = {}, yigin = [], yiginda = new Set(), sonuc = [];
    function ziyaret(v) {
      indeks[v] = sayac; dusuk[v] = sayac; sayac++;
      yigin.push(v); yiginda.add(v);
      (kenar[v] || []).forEach(w => {
        if (!kenar[w]) return;
        if (indeks[w] === undefined) { ziyaret(w); dusuk[v] = Math.min(dusuk[v], dusuk[w]); }
        else if (yiginda.has(w)) dusuk[v] = Math.min(dusuk[v], indeks[w]);
      });
      if (dusuk[v] === indeks[v]) {
        const bilesen = []; let w;
        do { w = yigin.pop(); yiginda.delete(w); bilesen.push(w); } while (w !== v);
        sonuc.push(bilesen);
      }
    }
    Object.keys(kenar).forEach(v => { if (indeks[v] === undefined) ziyaret(v); });
    return sonuc;
  }
  R.kanca('linter', S2 => {
    const out = [];
    if (!S2 || !S2.scenes) return out;
    /* çıkışsız döngü */
    const kenar = sahneKenarlari(S2);
    gucluBilesenler(kenar).forEach(bilesen => {
      const kume = new Set(bilesen);
      const dongu = bilesen.length > 1 || (kenar[bilesen[0]] || new Set()).has(bilesen[0]);
      if (!dongu) return;
      let cikisVar = false;
      bilesen.forEach(v => (kenar[v] || []).forEach(w => { if (!kume.has(w) && S2.scenes[w]) cikisVar = true; }));
      if (!cikisVar) {
        const bas = bilesen[0];
        out.push({ seviye: 'uyari', metin: `"${S2.scenes[bas]?.title || bas}" sahnesi çıkışsız bir döngüde. Bir seçim ya da atlama ile dışarı yol ekle.`, sahne: bas });
      }
    });
    /* varlık başvuruları */
    const varliklar = Array.isArray(S2.assets) ? S2.assets : [];
    const varlikId = new Set(varliklar.map(a => a.id));
    const varlikAd = new Set(varliklar.map(a => tr(a.name)));
    const kullanilan = new Set();
    const sahneMetni = tr(JSON.stringify({ scenes: S2.scenes, characters: S2.characters, playerUi: S2.playerUi, voices: S2.voices, scripts: S2.scripts }));
    varliklar.forEach(a => {
      if (sahneMetni.includes('"' + a.id + '"') || sahneMetni.includes(tr(a.name))) kullanilan.add(a.id);
      if (a.kind === 'char' && a.char && S2.characters && S2.characters[a.char]) kullanilan.add(a.id);
    });
    Object.entries(S2.scenes).forEach(([sid, s]) => {
      if (s.music && !varlikAd.has(tr(s.music)) && !varlikId.has(s.music)) {
        out.push({ seviye: 'uyari', metin: `"${s.title}": müzik dosyası varlıklara eklenmemiş (${s.music})`, sahne: sid });
      }
      (s.objs || []).forEach(o => (o.comps || []).forEach(c => {
        ['asset', 'file'].forEach(alan => {
          const v = c[alan];
          if (!v || typeof v !== 'string') return;
          if (v.startsWith('data:') || v.startsWith('http')) return;
          kullanilan.add(v);
          if (!varlikId.has(v) && !varlikAd.has(tr(v))) {
            out.push({ seviye: 'hata', metin: `"${s.title}": "${o.name || 'Nesne'}" bileşeni kayıp varlığa başvuruyor (${v})`, sahne: sid });
          }
        });
      }));
    });
    varliklar.forEach(a => { if (a.yerlesik || a.scope === 'genel') return; if (!kullanilan.has(a.id) && !kullanilan.has(a.name)) out.push({ seviye: 'uyari', metin: `Kullanılmayan varlık: ${a.name}` }); });
    /* boş seçenek metni + çevrilmemiş satır */
    const cev = (S2.translations && typeof S2.translations === 'object') ? S2.translations : {};
    let cevrilmemis = 0;
    Object.entries(S2.scenes).forEach(([sid, s]) => {
      (s.blocks || []).forEach(b => {
        const satirKontrol = (key, metin) => {
          if (!String(metin || '').trim()) return;
          const e = cev[key];
          const durum = e && e.status;
          if (durum === 'cevirme') return;
          if (!e || !String(e.en || '').trim()) cevrilmemis++;
        };
        if (b.t === 'line' || b.t === 'narr') satirKontrol(`${sid}.${b.id}`, b.text);
        if (b.t === 'choice') (b.options || []).forEach((o, i) => {
          if (!String(o.text || '').trim()) out.push({ seviye: 'hata', metin: `"${s.title}": boş seçenek metni. Seçeneğe bir yazı yaz.`, sahne: sid, blok: b.id });
          satirKontrol(`${sid}.${b.id}.${i + 1}`, o.text);
        });
      });
    });
    if (cevrilmemis) out.push({ seviye: 'uyari', metin: `${cevrilmemis} çevrilmemiş satır var. Çeviri masasında tamamla.` });
    return out;
  });

  /* ---------- denetçi rozetleri (ED-07) ---------- */
  function rozetHtml(metinler) {
    const liste = (metinler || []).filter(Boolean);
    if (!liste.length) return '';
    return `<div class="b1-rozet" data-tur="denetci-rozet"><span class="b1-dot b1-dot-lg" aria-hidden="true"></span><span>${liste.map(x => esc(x)).join(' ')}</span></div>`;
  }
  R.kanca('satirDenetci', b => {
    const sorun = [];
    if (b && b.t === 'line') {
      const c = S.characters && S.characters[b.who];
      if (!b.who || !c) sorun.push('Konuşan seçilmedi.');
      else if (c.missing || !(c.exprs || []).length) sorun.push('Konuşanın görseli yok. Karakterler bölümünden ifade ekle.');
      if (!String(b.text || '').trim()) sorun.push('Satır boş.');
    } else if (b && b.t === 'narr' && !String(b.text || '').trim()) sorun.push('Anlatım boş.');
    return rozetHtml(sorun);
  });
  R.kanca('secimDenetci', b => {
    const sorun = [];
    if (b && b.t === 'choice') (b.options || []).forEach((o, i) => {
      if (!String(o.text || '').trim()) sorun.push(`${i + 1}. seçeneğin metni boş.`);
      if (!o.to || !S.scenes[o.to]) sorun.push(`"${(o.text || 'Seçenek').trim()}" seçeneğinin hedef sahnesi yok. Hedef seç ya da Akışta portu sürükle.`);
    });
    return rozetHtml(sorun);
  });
  R.kanca('sahneDenetci', sid => {
    const sorun = [];
    const s = S.scenes && S.scenes[sid];
    if (!s) return '';
    if (!(s.blocks || []).length) sorun.push('Bu sahnede henüz blok yok.');
    return rozetHtml(sorun);
  });
  /* kancası olmayan denetçiler (cond/jump) için: çizim sonrası rozet */
  document.addEventListener('rowl:render', () => {
    b1KipCubugu();
    const insp = $1('.insp[data-tur="denetci"]') || $1('.insp');
    if (!insp || insp.querySelector('.b1-rozet')) return;
    try {
      if (!U.sel || U.sel.k !== 'block') return;
      const bulunan = typeof blockById === 'function' ? blockById(U.sel.id) : [null];
      const b = bulunan[0]; if (!b) return;
      let sorun = [];
      if (b.t === 'cond') {
        if (!b.var) sorun.push('Koşul değişkeni seçilmedi.');
        if (!b.to || !S.scenes[b.to]) sorun.push('"Doğruysa git" hedefi yok. Bir sahne seç.');
      } else if (b.t === 'jump') {
        if (!b.to || !S.scenes[b.to]) sorun.push('Atlama hedefi sahne seçilmedi.');
      }
      if (sorun.length) insp.insertAdjacentHTML('afterbegin', rozetHtml(sorun));
    } catch (e) { }
  });

  /* ---------- komut paleti ek sonuçları (ara) ---------- */
  R.kanca('ara', q => {
    const sorgu = tr(q || '').trim();
    const hepsi = [
      { ad: 'Basit / İleri kip değiştir', ikon: 'eye', calistir: () => A.b1KipToggle?.() },
      { ad: 'Erişim ayarlarını aç', ikon: 'eye', calistir: () => window.P3?.openSettingsDlg?.('b1-erisim') },
      { ad: 'Akış: sahneleri hizala', ikon: 'move', calistir: () => { try { window.B1?.hizala?.('sol'); } catch (e) { } } },
      { ad: 'Akış: seçili sahneyi çoğalt', ikon: 'layers', calistir: () => { try { window.B1?.cogalt?.(); } catch (e) { } } },
      { ad: 'Akış: mini haritayı göster/gizle', ikon: 'grid', calistir: () => { try { window.B1?.miniGizle?.(); } catch (e) { } } },
      { ad: 'Çalışan kısayollar', ikon: 'grid', calistir: () => window.P3?.openSettingsDlg?.('b1-erisim') },
    ];
    return hepsi.filter(x => !sorgu || tr(x.ad).includes(sorgu));
  });

  /* ---------- kısayollar (ED-29): tam liste, gerçekten çalışır ---------- */
  const KISA_VARSAYILAN = [
    { id: 'yaz', ad: 'Yaz kipine geç', grup: 'Kipler', key: '1' },
    { id: 'akis', ad: 'Akış kipine geç', grup: 'Kipler', key: '2' },
    { id: 'sahne', ad: 'Sahne kipine geç', grup: 'Kipler', key: '3' },
    { id: 'oyna', ad: 'Bu sahneden oyna', grup: 'Oynatma', key: 'P' },
    { id: 'palet', ad: 'Her şeyi bul (komut paleti)', grup: 'Genel', key: 'Ctrl K' },
    { id: 'ara', ad: 'Genel arama (önekli palet)', grup: 'Genel', key: 'Ctrl F' },
    { id: 'ayarlar', ad: 'Editör ayarları', grup: 'Genel', key: 'Ctrl ,' },
    { id: 'kaydet', ad: 'Projeyi kaydet', grup: 'Proje', key: 'Ctrl S' },
    { id: 'geri', ad: 'Geri al', grup: 'Düzenleme', key: 'Ctrl Z' },
    { id: 'yinele', ad: 'Yinele', grup: 'Düzenleme', key: 'Ctrl Shift Z' },
    { id: 'cogalt', ad: 'Sahneyi çoğalt (Akış)', grup: 'Akış', key: 'Ctrl D' },
    { id: 'sil', ad: 'Seçili sahneleri sil (Akış)', grup: 'Akış', key: 'Delete' },
    { id: 'kopyala', ad: 'Sahne kopyala (Akış)', grup: 'Akış', key: 'Ctrl C' },
    { id: 'yapistir', ad: 'Sahne yapıştır (Akış)', grup: 'Akış', key: 'Ctrl V' },
    { id: 'hizala', ad: 'Sola hizala (Akış)', grup: 'Akış', key: 'Alt H' },
    { id: 'dagit', ad: 'Yatay dağıt (Akış)', grup: 'Akış', key: 'Alt Shift H' },
    { id: 'mini', ad: 'Mini harita (Akış)', grup: 'Akış', key: 'Alt M' },
    { id: 'altgraf', ad: 'Alt grafa gir / dön (Akış)', grup: 'Akış', key: 'Alt Enter' },
    { id: 'kip', ad: 'Basit / İleri kip değiştir', grup: 'Genel', key: 'Alt K' },
    { id: 'slash', ad: 'Blok ekleme satırına odaklan (Yaz)', grup: 'Yazma', key: '/' },
    { id: 'esc', ad: 'Geri dön / iptal et', grup: 'Genel', key: 'Esc' },
  ];
  const KISA_KEY = 'rowl-b1-kisayol-v1';
  let kisa = Object.fromEntries(KISA_VARSAYILAN.map(s => [s.id, s.key]));
  try {
    const p3 = JSON.parse(localStorage.getItem('rowl-editor-prefs-v1') || 'null');
    if (p3 && p3.shortcuts) KISA_VARSAYILAN.forEach(s => { if (typeof p3.shortcuts[s.id] === 'string' && p3.shortcuts[s.id]) kisa[s.id] = p3.shortcuts[s.id]; });
  } catch (e) { }
  try {
    const kendi = JSON.parse(localStorage.getItem(KISA_KEY) || 'null');
    if (kendi && typeof kendi === 'object') KISA_VARSAYILAN.forEach(s => { if (typeof kendi[s.id] === 'string' && kendi[s.id]) kisa[s.id] = kendi[s.id]; });
  } catch (e) { }
  function kisaKaydet() {
    try { localStorage.setItem(KISA_KEY, JSON.stringify(kisa)); } catch (e) { }
    try {
      const ham = JSON.parse(localStorage.getItem('rowl-editor-prefs-v1') || '{}');
      ham.shortcuts = { ...(ham.shortcuts || {}), ...kisa };
      localStorage.setItem('rowl-editor-prefs-v1', JSON.stringify(ham));
    } catch (e) { }
  }
  function comboFromEvent(e) {
    const parts = [];
    if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    let k = e.key;
    if (k === ' ') k = 'Space';
    else if (k.length === 1) k = k.toLocaleUpperCase('tr');
    parts.push(k);
    return parts.join(' ');
  }
  function comboEslesir(kayitli, combo) { return String(kayitli || '').split(' / ').map(x => x.trim()).includes(combo); }
  let kayitId = null;
  function akisAcikMi() { try { return typeof panelGorunur === 'function' && panelGorunur('akis'); } catch (e) { return false; } }
  async function b1SilSecili() {
    const ids = (window.B1 && U.flowSel && U.flowSel.length ? U.flowSel : [U.scene]).filter(id => S.scenes[id] && id !== S.start);
    if (!ids.length) { toast('Silinecek sahne seçilmedi'); return; }
    const ok = await confirmDlg({ title: 'Sahneleri sil', body: ids.length + ' sahne silinsin mi? Geri al ile dönebilirsin.', ok: 'Sil', danger: true });
    if (!ok) return;
    mut('Sahneleri sil', () => {
      ids.forEach(id => {
        delete S.scenes[id];
        S.chapters.forEach(c => { c.scenes = c.scenes.filter(x => x !== id); });
      });
      if (!S.scenes[U.scene]) { U.scene = S.start; U.sel = { k: 'scene', id: S.start }; }
    });
    try { if (window.B1) U.flowSel = []; } catch (e) { }
  }
  function kisaCalistir(id) {
    switch (id) {
      case 'yaz': go('yaz'); return true;
      case 'akis': go('akis'); return true;
      case 'sahne': go('sahne'); return true;
      case 'oyna': A.play?.(); return true;
      case 'palet': case 'ara': if (typeof openPalette === 'function') openPalette(); return true;
      case 'ayarlar': window.P3?.openSettingsDlg?.('genel'); return true;
      case 'kaydet': A.saveProj?.(); return true;
      case 'geri': A.undo?.(); return true;
      case 'yinele': A.redo?.(); return true;
      case 'cogalt': window.B1?.cogalt?.(); return true;
      case 'kopyala': window.B1?.kopyala?.(); return true;
      case 'yapistir': window.B1?.yapistir?.(); return true;
      case 'hizala': window.B1?.hizala?.('sol'); return true;
      case 'dagit': window.B1?.hizala?.('yatay'); return true;
      case 'mini': window.B1?.miniGizle?.(); return true;
      case 'altgraf':
        if (U.b1Alt) A.akisAltGrafDon?.();
        else { const g = (S.project.flowGroups || []).find(x => x.collapsed); if (g) A.akisAltGrafGir?.({ dataset: { gr: g.id } }); else toast('Önce bir grubu daralt (alt graf yap)'); }
        return true;
      case 'sil': b1SilSecili(); return true;
      case 'kip': A.b1KipToggle?.(); return true;
      case 'slash': { const nl = $1('#nl'); if (nl) { nl.focus(); return true; } return false; }
      default: return false;
    }
  }
  const AKIS_ISTEYEN = new Set(['cogalt', 'kopyala', 'yapistir', 'hizala', 'dagit', 'mini', 'altgraf', 'sil']);
  document.addEventListener('keydown', e => {
    if (kayitId) {
      e.preventDefault(); e.stopPropagation();
      if (e.key === 'Escape') { kayitId = null; const b = $1(`.b1-key-btn[data-id="${kayitId}"]`); }
      if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
      const id = kayitId; kayitId = null;
      kisa[id] = comboFromEvent(e);
      kisaKaydet();
      const btn = $1(`.b1-key-btn[data-id="${id}"]`); if (btn) btn.textContent = kisa[id];
      toast('Kısayol güncellendi ve çalışıyor: ' + kisa[id]);
      return;
    }
    const combo = comboFromEvent(e);
    const id = KISA_VARSAYILAN.find(s => comboEslesir(kisa[s.id], combo))?.id;
    if (!id || id === 'esc') return;
    const typing = !!(e.target.closest && e.target.closest('input,textarea,[contenteditable=true],select'));
    const modlu = combo.startsWith('Ctrl') || combo.startsWith('Alt');
    if (typing && !modlu) return;
    if (typing && ['geri', 'yinele'].includes(id)) return;
    if (AKIS_ISTEYEN.has(id) && !akisAcikMi()) return;
    /* B-09: Oyna paneli seçim gösterirken kip kısayolları (1/2/3) çalışmaz; tuş oyna.js'ye bırakılır */
    if (['yaz', 'akis', 'sahne'].includes(id)) { try { if (typeof panelGorunur === 'function' && panelGorunur('oyna') && typeof OY !== 'undefined' && OY.st?.choice) return; } catch (err) { } }
    if (['yaz', 'akis', 'sahne', 'oyna', 'slash'].includes(id)) {
      let alanda = false;
      try { alanda = typeof calismaAlaninda === 'function' ? calismaAlaninda(U.view) : false; } catch (err) { }
      if (!alanda && !(id === 'slash' && $1('#nl'))) return;
    }
    if (kisaCalistir(id)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  A.b1KeyRec = el => {
    kayitId = kayitId === el.dataset.id ? null : el.dataset.id;
    $$('.b1-key-btn').forEach(b => { b.textContent = b.dataset.id === kayitId ? 'Tuşa bas…' : (kisa[b.dataset.id] || ''); b.classList.toggle('b1-rec', b.dataset.id === kayitId); });
  };
  A.b1KeyReset = () => {
    kisa = Object.fromEntries(KISA_VARSAYILAN.map(s => [s.id, s.key]));
    kisaKaydet();
    $$('.b1-key-btn').forEach(b => { b.textContent = kisa[b.dataset.id] || ''; });
    toast('Kısayollar varsayılana döndü');
  };
  A.b1ErisToggle = el => {
    const k = el.dataset.k;
    if (k !== 'contrast' && k !== 'motion') return;
    erisim[k] = !erisim[k];
    erisimKaydet(); erisimUygula();
    el.classList.toggle('on', erisim[k]);
    el.setAttribute('aria-checked', String(erisim[k]));
    toast((k === 'contrast' ? 'Yüksek karşıtlık' : 'Azaltılmış hareket') + (erisim[k] ? ' açık' : ' kapalı'));
  };
  /* Z2/ED-31: arayüz ölçeği */
  A.b1OlcekSet = el => {
    const v = Number(el.dataset.v);
    if (![0.9, 1, 1.15, 1.3].includes(v)) return;
    erisim.olcek = v;
    erisimKaydet(); erisimUygula();
    document.querySelectorAll('[data-a="b1OlcekSet"]').forEach(b => b.classList.toggle('on', Number(b.dataset.v) === v));
    toast('Arayüz ölçeği: %' + Math.round(v * 100));
  };

  /* ---------- editorAyar sekmesi: Erişim ---------- */
  R.kanca('editorAyar', () => [{
    id: 'b1-erisim',
    ad: 'Erişim',
    ikon: 'eye',
    html() {
      const sw = (k, lab, acik) => `<button class="sw ${acik ? 'on' : ''}" role="switch" aria-checked="${acik}" data-a="b1ErisToggle" data-k="${k}" aria-label="${esc(lab)}"></button>`;
      const satirlar = KISA_VARSAYILAN.map(s => `<div class="p3-key-row b1-key-row"><span style="flex:1;min-width:0"><span style="display:block">${esc(s.ad)}</span><span class="cap">${esc(s.grup)}</span></span><button class="p3-key-btn b1-key-btn" data-a="b1KeyRec" data-id="${s.id}">${esc(kisa[s.id] || s.key)}</button></div>`).join('');
      return `<div style="font-weight:600;font-size:14px;margin-bottom:6px">Erişim</div>
        <div class="dk-aprow"><div class="dk-aphead"><span>Yüksek karşıtlık</span>${sw('contrast', 'Yüksek karşıtlık', erisim.contrast)}</div><div class="cap">Editör yazı ve çizgilerini güçlendirir.</div></div>
        <div class="dk-aprow"><div class="dk-aphead"><span>Azaltılmış hareket</span>${sw('motion', 'Azaltılmış hareket', erisim.motion)}</div><div class="cap">Geçiş ve hareketleri en aza indirir. Tarayıcı tercihi de başlangıçta okunur.</div></div>
        <div class="dk-aprow"><div class="dk-aphead"><span>Arayüz ölçeği</span><div class="seg" role="group" aria-label="Arayüz ölçeği" data-tur="arayuz-olcegi">${[[0.9, '%90'], [1, '%100'], [1.15, '%115'], [1.3, '%130']].map(([v, l]) => `<button type="button" class="${Number(erisim.olcek || 1) === v ? 'on' : ''}" data-a="b1OlcekSet" data-v="${v}" data-tur="arayuz-olcegi-${Math.round(v * 100)}">${l}</button>`).join('')}</div></div><div class="cap">Editörün bütün arayüzünü büyütür ya da küçültür. Seçim bu tarayıcıda kalıcıdır.</div></div>
        <div class="dk-aprow"><div class="dk-aphead"><span>Basit / İleri kip</span><div class="seg" role="group" aria-label="Düzenleyici kipi">${['basit', 'ileri'].map(v => `<button type="button" class="${kip === v ? 'on' : ''}" data-a="b1KipSet" data-v="${v}">${v === 'basit' ? 'Basit' : 'İleri'}</button>`).join('')}</div></div><div class="cap">Basit kipte Betik, Konsol, Etkinlik, Mikser, Derleme ve Sürümler panelleri gizlenir. Üst çubuktan da değiştirilebilir.</div></div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:14px 0 8px"><div style="font-weight:600;font-size:14px">Kısayollar</div><button class="b ghost" style="height:26px;padding:0 8px" data-a="b1KeyReset">Varsayılana dön</button></div>
        <div class="cap" style="margin-bottom:6px">Düzenlemek için kısayol tuşuna tıkla, sonra istediğin tuşlara bas. Değişiklik bu tarayıcıda saklanır ve hemen çalışır.</div>
        <div class="p3-key-tbl" data-tur="kisayollar-listesi">${satirlar}</div>`;
    },
  }]);

  /* açılışta üst çubuk anahtarı (render olayı gelmezse) */
  const b1Baslangic = setInterval(() => { if ($1('header.top .r')) { b1KipCubugu(); clearInterval(b1Baslangic); } }, 300);
  setTimeout(() => clearInterval(b1Baslangic), 15000);
})();
