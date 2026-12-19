/* Proje, kayıt geçmişi ve git (ek-proje) — B4.
   Sözleşme: _referans/GENISLEME-SOZLESME.md
   Kapsam: proje dosyası (.rowlproj içe/dışa), farklı kaydet, otomatik kayıt +
   kurtarma, kalıcı sürümler + fark + geri yükleme, deneme dalı, Git benzetimi
   (gönder/al/çakışma), eski v1 dönüşümü, çalışma şablonları, proje ayarları.

   Depolama anahtarları:
     rowl-b4-ayar-v1            editör ayarları (ızgara, varsayılan BGM, oto kayıt sn)
     rowl-otosave:<ad>          son otomatik kayıt {name,time,data}
     rowl-otosave:<ad>:iyi      bir önceki iyi kopya
     rowl-otosave:son           {name,time} son kayıt işaretçisi
     rowl-surumler:<ad>         S.versions (veri anlık görüntüleriyle)
     rowl-git:<ad>              {taban, uzak, commits, senaryo}
     rowl-deneme:<ad>           {base, startedAt}
     rowl-b4-projeler-v1        {list, copies} proje kaydı (kalıcı) */
(function () {
  const AYAR_KEY = 'rowl-b4-ayar-v1';
  const OTO_KEY = 'rowl-otosave:';
  const SURUM_KEY = 'rowl-surumler:';
  const GIT_KEY = 'rowl-git:';
  const DENEME_KEY = 'rowl-deneme:';
  const DEFTER_KEY = 'rowl-b4-projeler-v1';
  const REC_KAPALI = 'rowl-b4-rec-kapali-v1';
  const SURUM_SINIR = 50;

  /* ---------- küçük yardımcılar ---------- */
  const kopya = o => { try { return o == null ? o : JSON.parse(JSON.stringify(o)); } catch (e) { return null; } };
  const lsOku = (k, yedek) => { try { const v = localStorage.getItem(k); return v == null ? yedek : JSON.parse(v); } catch (e) { return yedek; } };
  const lsYaz = (k, v) => { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch (e) { return false; } };
  function hash(s) { let h = 5381; s = String(s || ''); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function tarihMetni(t) {
    const d = t instanceof Date ? t : new Date(t || Date.now());
    const p = n => String(n).padStart(2, '0');
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function sureMetni(t) {
    const sn = Math.max(0, Math.round((Date.now() - (Number(t) || Date.now())) / 1000));
    if (sn < 60) return sn + ' sn önce';
    const dk = Math.round(sn / 60);
    if (dk < 60) return dk + ' dk önce';
    const sa = Math.round(dk / 60);
    if (sa < 24) return sa + ' sa önce';
    return tarihMetni(t);
  }
  function kbMetni(metin) { const kb = Math.max(1, Math.round(String(metin || '').length / 1024)); return kb >= 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : kb + ' KB'; }
  function slug(s) {
    return String(s || 'proje').replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ı]/g, 'i').replace(/İ/g, 'i')
      .replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u')
      .toLocaleLowerCase('tr').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'proje';
  }
  const projeAdi = () => (typeof S !== 'undefined' && S.project && S.project.name) || 'Proje';

  /* sürüm verisi dışında S kopyası (iç içe büyümeyi önler) */
  function icerikKopya(src) {
    const c = kopya(src || (typeof S !== 'undefined' ? S : null));
    if (!c || typeof c !== 'object') return null;
    delete c.versions;
    delete c.projects;
    return c;
  }
  function icerikMetni(src) { const c = icerikKopya(src); return c ? JSON.stringify(c) : ''; }

  /* veriyi mut() ile uygula: geri alma çalışır, sürümler korunur */
  function veriyiUygula(data, label) {
    if (!data) return;
    const vers = typeof S !== 'undefined' ? kopya(S.versions || []) : [];
    mut(label || 'Değişiklik', () => {
      const t = kopya(data) || {};
      delete t.versions; delete t.projects;
      for (const k of Object.keys(t)) S[k] = t[k];
    });
    S.versions = vers;
  }

  /* ---------- ayarlar ---------- */
  let ayar = { grid: '16', bgm: '', otoSn: 30 };
  try {
    const a = lsOku(AYAR_KEY, null);
    if (a && typeof a === 'object') {
      if (['0', '8', '16', '32'].includes(String(a.grid))) ayar.grid = String(a.grid);
      if (typeof a.bgm === 'string') ayar.bgm = a.bgm;
      if ([0, 10, 30, 60, 300].includes(Number(a.otoSn))) ayar.otoSn = Number(a.otoSn);
    }
  } catch (e) { }
  function ayarYaz() { lsYaz(AYAR_KEY, ayar); }
  function izgarayiUygula() {
    try {
      document.documentElement.dataset.b4Grid = ayar.grid;
      if (ayar.grid !== '0') document.documentElement.style.setProperty('--b4-grid-px', ayar.grid + 'px');
      else document.documentElement.style.removeProperty('--b4-grid-px');
    } catch (e) { }
  }

  /* ---------- kalıcı proje kaydı (defter) ---------- */
  function kayitDefteriniYaz() {
    const copies = {};
    try { for (const [ad, veri] of Object.entries(window._rowlProjeler || {})) copies[ad] = kopya(veri); } catch (e) { }
    const defter = { list: kopya((typeof S !== 'undefined' && S.projects) || []), copies };
    if (lsYaz(DEFTER_KEY, defter)) return true;
    /* kota dolarsa sürüm verilerini bırakıp yeniden dene */
    try {
      for (const veri of Object.values(copies)) if (Array.isArray(veri.versions)) veri.versions.forEach(v => delete v.data);
      return lsYaz(DEFTER_KEY, defter);
    } catch (e) { return false; }
  }
  function defteriYukle() {
    try {
      const d = lsOku(DEFTER_KEY, null);
      if (!d || typeof d !== 'object') return;
      if (d.copies && typeof d.copies === 'object') {
        window._rowlProjeler = window._rowlProjeler || {};
        for (const [ad, veri] of Object.entries(d.copies)) if (veri && veri.project && veri.scenes) window._rowlProjeler[ad] = veri;
      }
      if (Array.isArray(d.list) && typeof S !== 'undefined' && Array.isArray(S.projects)) {
        const seedIds = new Set((window.SEED?.projects || []).map(p => p.id));
        const ozel = d.list.filter(p => p && p.name && !seedIds.has(p.id) && !S.projects.some(x => x.id === p.id || x.name === p.name));
        if (ozel.length) S.projects = [...ozel, ...S.projects];
        /* yeniden adlandırılmış örnek kartları (kasaba/vadi/fener) adını korur */
        d.list.forEach(p => { const x = p && S.projects.find(y => y.id === p.id); if (x && seedIds.has(p.id) && p.name && x.name !== p.name) x.name = p.name; });
      }
    } catch (e) { }
  }

  /* ---------- sürüm deposu ---------- */
  function surumleriOku(ad) {
    const v = lsOku(SURUM_KEY + (ad || projeAdi()), null);
    return Array.isArray(v) ? v : null;
  }
  function surumleriYaz() {
    const ad = projeAdi();
    if (!Array.isArray(S.versions)) S.versions = [];
    if (lsYaz(SURUM_KEY + ad, S.versions)) return true;
    try {
      const kucuk = kopya(S.versions);
      for (let i = kucuk.length - 1; i >= 0; i--) { if (kucuk[i]) delete kucuk[i].data; }
      return lsYaz(SURUM_KEY + ad, kucuk);
    } catch (e) { return false; }
  }
  function surumAl(label, auto) {
    if (typeof S === 'undefined') return null;
    if (!Array.isArray(S.versions)) S.versions = [];
    const data = icerikKopya(S);
    if (!data) return null;
    const metin = JSON.stringify(data);
    const h = hash(metin);
    if (S.versions[0] && S.versions[0].hash === h) return null;
    const entry = {
      id: (typeof nid === 'function' ? nid('b4v') : 'b4v' + Date.now()),
      date: tarihMetni(Date.now()),
      label: label || (auto ? 'Otomatik kayıt' : 'Anlık görüntü'),
      scenes: Object.keys(data.scenes || {}).length,
      size: kbMetni(metin),
      auto: !!auto,
      hash: h,
      data,
    };
    S.versions.unshift(entry);
    while (S.versions.length > SURUM_SINIR) S.versions.pop();
    surumleriYaz();
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['surumler']); } catch (e) { }
    return entry;
  }

  /* ---------- otomatik kayıt + kurtarma ---------- */
  let sonIcerikHash = '';
  let sonOtoMetin = null;
  /* Açılışta `ornek` kancaları içeriği değiştirebilir; taban hash'i load sonrası
     eşitlenir ki ilk otomatik kayıt önceki kurtarma kopyasının üstüne yazmasın. */
  let tabanHashAlindi = false;
  window.addEventListener('load', () => {
    try { tabanHashAlindi = true; sonIcerikHash = hash(icerikMetni()); } catch (e) { }
  });
  function otoKayitYaz(zorla) {
    if (!zorla && !tabanHashAlindi) return false;
    if (!ayar.otoSn && !zorla) return false;
    const metin = icerikMetni();
    if (!metin) return false;
    const h = hash(metin);
    if (!zorla && h === sonIcerikHash) return false;
    const ad = projeAdi();
    try {
      const onceki = localStorage.getItem(OTO_KEY + ad);
      if (onceki && onceki !== sonOtoMetin) localStorage.setItem(OTO_KEY + ad + ':iyi', onceki);
      const kayit = { name: ad, time: Date.now(), data: JSON.parse(metin) };
      localStorage.setItem(OTO_KEY + ad, JSON.stringify(kayit));
      localStorage.setItem(OTO_KEY + 'son', JSON.stringify({ name: ad, time: kayit.time }));
      sonIcerikHash = h; sonOtoMetin = metin;
      /* A-13: proje listesi ve bellek içi kopya da kalıcı olsun (yeni proje yenilemede Projeler sayfasında durur) */
      try { window._rowlProjeler = window._rowlProjeler || {}; window._rowlProjeler[ad] = kopya(S); kayitDefteriniYaz(); } catch (e) { }
      return true;
    } catch (e) {
      try { if (typeof log === 'function') log('Otomatik kayıt yazılamadı: ' + (e && e.message ? e.message : e), 'warn'); } catch (_) { }
      return false;
    }
  }
  function otoKayitOku(ad) {
    const v = lsOku(OTO_KEY + ad, null);
    return v && v.data && v.data.project && v.data.scenes ? v : null;
  }
  function kurtarmaBilgisi() {
    try {
      const son = lsOku(OTO_KEY + 'son', null);
      if (!son || !son.name) return null;
      const k = otoKayitOku(son.name);
      if (!k) return null;
      if (localStorage.getItem(REC_KAPALI) === String(k.time)) return null;
      if (hash(JSON.stringify(k.data)) === hash(icerikMetni())) return null;
      const iyiRaw = otoKayitOku(son.name + ':iyi');
      const iyi = iyiRaw && iyiRaw.time !== k.time ? iyiRaw : null;
      return { name: k.name, time: k.time, data: k.data, iyi };
    } catch (e) { return null; }
  }

  /* ---------- deneme dalı ---------- */
  function denemeOku(ad) {
    const v = lsOku(DENEME_KEY + (ad || projeAdi()), null);
    return v && v.base && v.base.scenes ? v : null;
  }
  function denemeYaz(v) { return v ? lsYaz(DENEME_KEY + projeAdi(), v) : lsYaz(DENEME_KEY + projeAdi(), 'null'); }
  function denemeRozetiGuncelle() {
    try {
      const aktif = !!denemeOku();
      let rozet = document.getElementById('b4-deneme-rozet');
      if (!aktif) { if (rozet) rozet.remove(); return; }
      if (!rozet) {
        const yer = document.querySelector('header.top .l') || document.querySelector('.top .l');
        if (!yer) return;
        rozet = document.createElement('span');
        rozet.id = 'b4-deneme-rozet';
        rozet.className = 'b4-rozet';
        rozet.setAttribute('data-tur', 'deneme-rozeti');
        yer.appendChild(rozet);
      }
      rozet.textContent = 'Deneme';
      rozet.title = 'Bir deneme dalı açık. Git panelinden kabul et ya da vazgeç.';
    } catch (e) { }
  }

  /* ---------- Git benzetimi durumu ---------- */
  function gitOku() {
    const v = lsOku(GIT_KEY + projeAdi(), null);
    return v && v.taban && v.uzak ? v : null;
  }
  function gitYaz(g) { return lsYaz(GIT_KEY + projeAdi(), g); }
  function gitDurum() {
    let g = gitOku();
    if (!g) {
      const simdi = icerikKopya(S);
      g = { taban: simdi, uzak: kopya(simdi), commits: [{ msg: 'İlk kayıt', time: Date.now(), author: 'sen' }], senaryo: false };
      gitYaz(g);
    }
    if (!Array.isArray(g.commits)) g.commits = [];
    return g;
  }

  /* ---------- satır düzleştirme + fark ---------- */
  function blokMetni(b, veri) {
    if (!b) return '';
    if (b.t === 'line' || b.t === 'narr') return String(b.text || '');
    if (b.t === 'choice') return 'Seçim: ' + (b.options || []).map(o => o.text || '').join(' / ');
    if (b.t === 'jump') return 'Sahneye git: ' + ((veri && veri.scenes && veri.scenes[b.to] && veri.scenes[b.to].title) || b.to || '');
    if (b.t === 'cond') return `Koşul: ${b.var || ''} ${b.op || ''} ${b.value != null ? b.value : ''}`.trim();
    return `[${b.t}] ${b.text || b.soru || ''}`;
  }
  function sahneSirasi(veri) {
    const out = [];
    const gor = new Set();
    for (const c of (veri && veri.chapters) || []) for (const sid of c.scenes || []) if (veri.scenes && veri.scenes[sid] && !gor.has(sid)) { gor.add(sid); out.push(sid); }
    for (const sid of Object.keys((veri && veri.scenes) || {})) if (!gor.has(sid)) out.push(sid);
    return out;
  }
  function satirlar(veri) {
    const out = [];
    if (!veri || typeof veri !== 'object') return out;
    out.push('Proje: ' + ((veri.project && veri.project.name) || ''));
    for (const sid of sahneSirasi(veri)) {
      const s = veri.scenes[sid];
      out.push('Sahne: ' + (s.title || sid));
      for (const b of s.blocks || []) {
        const m = blokMetni(b, veri);
        if (m) out.push(m);
      }
    }
    for (const c of Object.values(veri.characters || {})) out.push('Karakter: ' + (c.name || '') + ((c.exprs || []).length ? ` (${(c.exprs || []).map(e => e.name).join(', ')})` : ''));
    for (const v of veri.vars || []) out.push('Değişken: ' + v.name + ' = ' + (typeof window.ROWL !== 'undefined' && ROWL.degerMetni ? ROWL.degerMetni(v.v) : JSON.stringify(v.v)));
    return out;
  }
  function farkHesapla(aVeri, bVeri) {
    const say = liste => { const m = new Map(); for (const x of liste) m.set(x, (m.get(x) || 0) + 1); return m; };
    const ma = say(satirlar(aVeri)), mb = say(satirlar(bVeri));
    const eklenen = [], silinen = [];
    for (const [x, n] of mb) { const d = n - (ma.get(x) || 0); for (let i = 0; i < d; i++) eklenen.push(x); }
    for (const [x, n] of ma) { const d = n - (mb.get(x) || 0); for (let i = 0; i < d; i++) silinen.push(x); }
    return { eklenen, silinen };
  }
  function blokHaritasi(veri) {
    const m = new Map();
    if (!veri || !veri.scenes) return m;
    for (const sid of Object.keys(veri.scenes)) {
      const s = veri.scenes[sid];
      for (const b of s.blocks || []) m.set(sid + '/' + b.id, { sid, bid: b.id, sahne: s.title || sid, metin: blokMetni(b, veri), blok: b });
    }
    return m;
  }
  function degisiklikListesi(taban, yerel) {
    const out = [];
    const a = blokHaritasi(taban), b = blokHaritasi(yerel);
    const tSahne = (taban && taban.scenes) || {}, ySahne = (yerel && yerel.scenes) || {};
    for (const sid of Object.keys(ySahne)) if (!tSahne[sid]) out.push('Yeni sahne: ' + (ySahne[sid].title || sid));
    for (const sid of Object.keys(tSahne)) if (!ySahne[sid]) out.push('Silinen sahne: ' + (tSahne[sid].title || sid));
    for (const [anahtar, vb] of b) {
      const va = a.get(anahtar);
      if (!va) out.push(vb.sahne + ' sahnesine yeni satır: ' + kisalt(vb.metin, 60));
      else if (va.metin !== vb.metin) out.push(vb.sahne + ' satırı değişti: ' + kisalt(vb.metin, 60));
    }
    for (const [anahtar, va] of a) if (!b.has(anahtar)) out.push(va.sahne + ' satırı silindi: ' + kisalt(va.metin, 60));
    const aVar = new Map(((taban && taban.vars) || []).map(v => [v.id, v]));
    for (const v of (yerel && yerel.vars) || []) {
      const eski = aVar.get(v.id);
      if (!eski) out.push('Yeni değişken: ' + v.name);
      else if (JSON.stringify(eski.v) !== JSON.stringify(v.v)) out.push('Değişken değişti: ' + v.name);
    }
    return out;
  }
  function kisalt(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  /* ---------- diyalog yardımcısı ---------- */
  function dlg(title, bodyHtml, footHtml) {
    const w = document.createElement('div');
    w.className = 'scrim';
    w.innerHTML = `<div class="fl dlgw b4-dlggenis" role="dialog" aria-label="${esc(title)}">
      <div class="b4-dlg-hd"><span style="font-size:15px;font-weight:600">${esc(title)}</span><button class="ib" data-x="0" aria-label="Kapat">${ic('close', 14)}</button></div>
      <div class="b4-dlg-govde">${bodyHtml}</div>
      ${footHtml ? `<div class="b4-dlg-foot">${footHtml}</div>` : ''}</div>`;
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    w.onclick = e => { if (e.target === w || e.target.closest('[data-x="0"]') && !e.target.closest('[data-b4-kapatma]')) close(); };
    document.addEventListener('keydown', onKey);
    document.body.append(w);
    return { w, close };
  }
  function indirDosya(ad, metin, tur) {
    try {
      const blob = new Blob([metin], { type: tur || 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = ad;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { } }, 800);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- proje dosyası ---------- */
  function projeDosyasiMetni() {
    const data = icerikKopya(S);
    data.versions = (S.versions || []).map(v => ({ id: v.id, date: v.date, label: v.label, scenes: v.scenes, size: v.size, auto: !!v.auto, hash: v.hash }));
    return JSON.stringify({ format: 'rowl.proj/1', exportedAt: new Date().toISOString(), data }, null, 2);
  }
  function projeyiAc(data, label) {
    if (!data || !data.project || !data.scenes) { toast('Proje dosyası tanınmadı. Sahne ve proje adı gerekli.'); return false; }
    const ad = data.project.name || 'İçe aktarılan proje';
    data.project.name = ad;
    try { if (typeof rowlProjeyiKaydet === 'function') rowlProjeyiKaydet(); } catch (e) { }
    const liste = Array.isArray(S.projects) ? S.projects : [];
    const iceVer = kopya(data.versions);
    if (typeof rowlSVer === 'function') rowlSVer(kopya(data));
    else { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, kopya(data)); }
    S.projects = liste;
    if (iceVer && iceVer.length) S.versions = iceVer;
    if (!S.projects.some(p => p.name === ad)) {
      S.projects.unshift({ id: nid('pr'), name: ad, meta: Object.keys(S.scenes || {}).length + ' sahne', when: 'Az önce', art: 'cliff', folder: '~/Rowl/' + slug(ad), tpl: 'ice-aktarilan', orient: 'yatay', playable: true });
    }
    window._rowlProjeler = window._rowlProjeler || {};
    window._rowlProjeler[ad] = kopya(S);
    sonIcerikHash = hash(icerikMetni());
    kayitDefteriniYaz(); surumleriYaz();
    denemeRozetiGuncelle();
    if (typeof go === 'function') go('yaz');
    if (typeof log === 'function') log((label || 'Proje açıldı') + ': ' + ad, 'info');
    toast((label || 'Proje açıldı') + ': ' + ad);
    return true;
  }
  function hataKutusu(baslik, metin) {
    const { w, close } = dlg(baslik, `<p style="line-height:20px;color:var(--t2)">${esc(metin)}</p>
      <p class="cap" style="margin-top:8px">Beklenen biçim: <span class="num">rowl.proj/1</span> sarmalayıcısı ya da doğrudan proje kaydı (sahneler + proje adı). Eski v1 dosyaları da tanınır.</p>`,
      `<button class="b sec" data-v1ornek>${ic('download', 13)}Örnek eski (v1) dosyası indir</button><button class="b pri" data-x="0">Anladım</button>`);
    const btn = w.querySelector('[data-v1ornek]');
    if (btn) btn.onclick = () => { indirDosya('eski-proje-v1.rowlproj', JSON.stringify(ornekV1(), null, 2)); toast('Örnek v1 dosyası indi. İçe aktar ile açıp dönüştürmeyi dene.'); };
    w.querySelector('[data-x="0"]').onclick = close;
    return w;
  }

  /* ---------- eski v1 dönüşümü ---------- */
  function ornekV1() {
    return {
      surum: 1,
      projeAdi: 'Eski Telefon Kulübesi',
      karakterler: [
        { ad: 'Mert', rol: 'arkadaş' },
        { ad: 'Zeynep', rol: 'kız kardeş' },
      ],
      degiskenler: [{ ad: 'puan', deger: 0 }],
      sahneler: [
        {
          ad: 'Kulübe Önü', satirlar: [
            { tip: 'anlatim', metin: 'Yağmur yeni dinmişti. Kulübenin camı buğulanmıştı.' },
            { tip: 'konusma', kim: 'Mert', metin: 'Telefon hâlâ çalışıyor mu sence?' },
          ],
          secenekler: [
            { metin: 'Ahizeyi kaldır', hedef: 'Kulübe İçi' },
            { metin: 'Bekle', hedef: 'Kulübe İçi' },
          ],
        },
        {
          ad: 'Kulübe İçi', satirlar: [
            { tip: 'konusma', kim: 'Zeynep', metin: 'Alo? Duyuyor musun?' },
            { tip: 'anlatim', metin: 'Hat cızırtılıydı ama ses netleşti.' },
          ],
        },
      ],
    };
  }
  function v1Mi(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (v.format === 'rowl.proj/1' || v.format === 'rowl.proj/2') return false;
    if (v.surum === 1 || v.version === 1 || v.format === 'rowl.proj/0') return true;
    const sahneDizi = Array.isArray(v.sahneler) || Array.isArray(v.scenes) || Array.isArray(v.story);
    return sahneDizi && !(v.project && v.project.name && v.scenes && !Array.isArray(v.scenes));
  }
  function v1Donustur(v1) {
    const rapor = { sahne: 0, satir: 0, karakter: 0, secenek: 0, atlanan: [] };
    const baz = (typeof SEED !== 'undefined' && kopya(SEED)) || {};
    baz.project = baz.project || {};
    baz.project.name = v1.projeAdi || v1.proje || v1.name || (v1.project && v1.project.name) || 'Dönüştürülen proje';
    baz.project.screen = baz.project.screen || { yon: 'yatay', w: 1920, h: 1080, uyum: 'ayni', bant: '#000000', safe: false };

    const karakterler = {};
    const adToId = new Map();
    const karDizi = v1.karakterler || v1.kisiler || (Array.isArray(v1.characters) ? v1.characters : []);
    for (const k of karDizi) {
      const ad = k.ad || k.name || 'Karakter';
      const id = 'k' + (Object.keys(karakterler).length + 1);
      karakterler[id] = { name: ad, role: k.rol || k.role || '', exprs: [{ id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' }], anims: [] };
      adToId.set(ad, id);
      rapor.karakter++;
    }
    const varsaKarakter = ad => {
      if (!ad) return undefined;
      if (karakterler[ad]) return ad;
      if (adToId.has(ad)) return adToId.get(ad);
      const id = 'k' + (Object.keys(karakterler).length + 1);
      karakterler[id] = { name: ad, role: '', exprs: [{ id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' }], anims: [] };
      adToId.set(ad, id); rapor.karakter++;
      return id;
    };

    const sahneDizi = v1.sahneler || v1.scenes || v1.story || [];
    const adToSid = new Map();
    sahneDizi.forEach((s, i) => adToSid.set(s.ad || s.name || s.title || ('s' + (i + 1)), 's' + (i + 1)));
    const scenes = {};
    let blokNo = 0;
    sahneDizi.forEach((s, i) => {
      const sid = 's' + (i + 1);
      const satirlarV1 = s.satirlar || s.lines || s.blocks || [];
      const blocks = [];
      satirlarV1.forEach(ln => {
        blokNo++;
        const tip = ln.tip || ln.type || ln.t || '';
        const metin = ln.metin || ln.text || '';
        if (tip === 'choice' || tip === 'secim' || Array.isArray(ln.secenekler) || Array.isArray(ln.options)) {
          const opts = (ln.secenekler || ln.options || []).map(o => ({
            text: o.metin || o.text || '',
            to: adToSid.get(o.hedef || o.to) || (o.to && scenes[o.to] ? o.to : undefined),
          }));
          rapor.secenek += opts.length;
          blocks.push({ id: 'b' + blokNo, t: 'choice', options: opts });
        } else if (tip === 'jump' || tip === 'git') {
          blocks.push({ id: 'b' + blokNo, t: 'jump', to: adToSid.get(ln.hedef || ln.to) || ln.to });
        } else if (tip === 'konusma' || tip === 'line' || ln.kim || ln.who) {
          blocks.push({ id: 'b' + blokNo, t: 'line', who: varsaKarakter(ln.kim || ln.who), face: 'sakin', pos: 'orta', text: metin });
          rapor.satir++;
        } else if (metin) {
          blocks.push({ id: 'b' + blokNo, t: 'narr', text: metin });
          rapor.satir++;
        } else rapor.atlanan.push('Boş satır atlandı');
      });
      const secenekler = s.secenekler || s.options;
      if (Array.isArray(secenekler) && secenekler.length) {
        blokNo++;
        rapor.secenek += secenekler.length;
        blocks.push({
          id: 'b' + blokNo, t: 'choice',
          options: secenekler.map(o => ({ text: o.metin || o.text || '', to: adToSid.get(o.hedef || o.to) || o.to })),
        });
      }
      scenes[sid] = {
        title: s.ad || s.name || s.title || ('Sahne ' + (i + 1)),
        bg: s.arkaPlan || s.bg || null,
        music: s.muzik || s.music || undefined,
        x: 60 + i * 340, y: 120 + (i % 2) * 240,
        blocks,
        objs: [
          { id: 'o1', name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
          { id: 'o7', name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] },
        ],
      };
      rapor.sahne++;
    });
    if (!Object.keys(scenes).length) { scenes.s1 = { title: 'Başlangıç', bg: null, x: 60, y: 120, blocks: [], objs: baz.scenes && baz.scenes.s1 ? baz.scenes.s1.objs : [] }; rapor.sahne = 1; }

    const vars = (v1.degiskenler || v1.variables || []).map((d, i) => ({ id: slug(d.ad || d.name || ('v' + (i + 1))) || ('v' + (i + 1)), name: d.ad || d.name || ('Değişken ' + (i + 1)), v: d.deger != null ? d.deger : (d.v != null ? d.v : 0) }));
    baz.scenes = scenes;
    baz.characters = karakterler;
    baz.vars = vars;
    baz.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: Object.keys(scenes) }];
    baz.start = 's1';
    baz.versions = [];
    rapor.atlanan.push('Animasyonlar ve eski yerleşimler taşınmadı');
    return { data: baz, rapor };
  }
  function donusumKutusu(v1) {
    let donusum;
    try { donusum = v1Donustur(v1); } catch (e) { hataKutusu('Dönüşüm yapılamadı', 'Eski dosya okunurken bir sorun oluştu: ' + (e && e.message ? e.message : e)); return; }
    const r = donusum.rapor;
    const { w, close } = dlg('Eski proje dönüşümü',
      `<p style="line-height:20px;color:var(--t2)">Bu dosya eski biçimde (<span class="num">v1</span>) görünüyor. Tek tıkla güncel biçime çevirebilirsin; özgün dosya değişmez.</p>
       <div class="b4-rapor">
         <div><b>${r.sahne}</b> sahne çevrildi</div>
         <div><b>${r.satir}</b> satır çevrildi</div>
         <div><b>${r.karakter}</b> karakter oluşturuldu</div>
         <div><b>${r.secenek}</b> seçenek bağlandı</div>
       </div>
       <p class="cap" style="margin-top:8px;line-height:17px">Dönüşmeyen: ${esc(r.atlanan.join(', ') || 'yok')}.</p>
       <p class="cap" style="margin-top:6px">Prototipte benzetim: dönüşüm tarayıcıda yapılır, dosya biçimi güncel kayda çevrilir.</p>`,
      `<button class="b sec" data-x="0">Vazgeç</button><button class="b pri" data-b4-donustur>${ic('check', 13)}Dönüştür ve aç</button>`);
    w.querySelector('[data-x="0"]').onclick = close;
    w.querySelector('[data-b4-donustur]').onclick = () => { close(); projeyiAc(donusum.data, 'Dönüştürülen proje açıldı'); };
  }
  function iceAktarilanMetin(metin, dosyaAdi) {
    let v;
    try { v = JSON.parse(metin); }
    catch (e) { hataKutusu('Dosya okunamadı', `"${dosyaAdi || 'dosya'}" bir JSON dosyası değil. Proje dosyası (.rowlproj) ya da eski v1 dosyası seç.`); return false; }
    if (v && typeof v === 'object' && v.format === 'rowl.proj/1' && v.data) {
      if (v1Mi(v.data)) { donusumKutusu(v.data); return true; }
      return projeyiAc(v.data, 'İçe aktarılan proje açıldı');
    }
    if (v1Mi(v)) { donusumKutusu(v); return true; }
    if (v && v.project && v.scenes && !Array.isArray(v.scenes)) return projeyiAc(v, 'İçe aktarılan proje açıldı');
    hataKutusu('Dosya tanınmadı', `"${dosyaAdi || 'dosya'}" bir Rowl proje dosyası değil; sahneler ve proje adı bulunamadı.`);
    return false;
  }

  /* ---------- şablonlar ---------- */
  function temelObje(bg) {
    return [
      { id: 'o1', name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
      { id: 'o7', name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] },
    ];
  }
  function sablonVerisi(tpl, ad) {
    const baz = (typeof SEED !== 'undefined' && kopya(SEED)) || {};
    baz.project = baz.project || {};
    baz.project.name = ad;
    baz.project.screen = baz.project.screen || { yon: 'yatay', w: 1920, h: 1080, uyum: 'ayni', bant: '#000000', safe: false };
    baz.versions = [];
    baz.builds = [];
    const elif = { name: 'Elif', role: 'arkadaş', exprs: [{ id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' }], anims: [] };
    if (tpl === 'nokta') {
      baz.characters = { elif };
      baz.vars = [{ id: 'anahtar', name: 'Anahtara sahip', v: false }];
      baz.scenes = {
        s1: {
          title: 'Kilitli Oda', bg: 'town', x: 60, y: 120,
          blocks: [
            { id: 'b1', t: 'narr', text: 'Küçük oda kilitli. Komodinin çekmecesinde bir şey saklı olabilir.' },
            { id: 'b2', t: 'line', who: 'elif', face: 'sakin', pos: 'orta', text: 'Kapıyı açmak için anahtarı bulmalıyız. Önce odayı araştır.' },
            { id: 'b3', t: 'choice', options: [
              { text: 'Komodini ara', to: 's2', set: { anahtar: true } },
              { text: 'Kapıyı zorla', to: 's2' },
            ] },
          ],
          objs: [...temelObje('town'), { id: 'o9', name: 'Komodin', x: 68, y: 62, w: 18, comps: [{ t: 'tikla', act: 'sahne', to: 's2', item: 'anahtar' }] }],
        },
        s2: {
          title: 'Açılan Kapı', bg: 'town', x: 420, y: 120,
          blocks: [
            { id: 'b4', t: 'narr', text: 'Kapı açıldı. Koridorda ışık görünüyor.' },
            { id: 'b5', t: 'line', who: 'elif', face: 'sakin', pos: 'sol', text: 'Yolu bulduk. Şimdi buradan çıkabiliriz.' },
          ],
          objs: temelObje('town'),
        },
      };
    } else if (tpl === 'telefon') {
      baz.characters = {
        elif,
        sen: { name: 'Sen', role: 'oyuncu', exprs: [{ id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' }], anims: [] },
      };
      baz.vars = [{ id: 'mesaj', name: 'Mesajlar okundu', v: false }];
      baz.scenes = {
        s1: {
          title: 'Mesajlar', bg: null, x: 60, y: 120,
          blocks: [
            { id: 'b1', t: 'narr', text: 'Telefonun ekranı yandı. Yeni mesajlar var.' },
            { id: 'b2', t: 'line', who: 'elif', face: 'sakin', pos: 'sol', text: 'Kulübedeyim, yağmur dinmek üzere.' },
            { id: 'b3', t: 'line', who: 'sen', face: 'sakin', pos: 'sag', text: 'Geliyorum. Ahizeyi kaldırma, mesajla konuşalım.' },
            { id: 'b4', t: 'choice', options: [
              { text: '“Tamam, orada bekle” yaz', to: 's2', set: { mesaj: true } },
              { text: '“Yoldayım” yaz', to: 's2', set: { mesaj: true } },
            ] },
          ],
          objs: temelObje(null),
        },
        s2: {
          title: 'Cevap', bg: null, x: 420, y: 120,
          blocks: [
            { id: 'b5', t: 'line', who: 'elif', face: 'sakin', pos: 'sol', text: 'Tamam. Kulübenin önünde buluşuruz.' },
          ],
          objs: temelObje(null),
        },
      };
    } else { /* zamanli */
      baz.characters = { elif };
      baz.vars = [{ id: 'puan', name: 'Puan', v: 0 }];
      baz.scenes = {
        s1: {
          title: 'Hızlı Karar', bg: 'cliff', x: 60, y: 120,
          blocks: [
            { id: 'b1', t: 'narr', text: 'Kapı gıcırdıyor. Bir karar vermen gerekiyor, çabuk.' },
            { id: 'b2', t: 'line', who: 'elif', face: 'sakin', pos: 'orta', text: 'Hangi yolu seçiyoruz? Süre var, düşünmeden karar ver.' },
            { id: 'b3', t: 'choice', sure: 10, sureSn: 10, zamanli: true, zamanliVarsayilan: 0, options: [
              { text: 'Sağdaki koridora koş', to: 's2', set: { puan: 1 } },
              { text: 'Merdivene geri dön', to: 's2' },
            ] },
          ],
          objs: temelObje('cliff'),
        },
        s2: {
          title: 'Sonuç', bg: 'cliff', x: 420, y: 120,
          blocks: [
            { id: 'b4', t: 'narr', text: 'Karar verildi. Yol açıldı ya da kapandı; hikâye buradan sürüyor.' },
          ],
          objs: temelObje('cliff'),
        },
      };
    }
    baz.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: Object.keys(baz.scenes) }];
    baz.start = 's1';
    return baz;
  }
  const SABLONLAR = {
    nokta: { ad: 'Noktala-tıkla', varsayilan: 'Kilitli Oda', aciklama: 'Araştır, anahtarı bul, kapıyı aç. Tıklanabilir alan desteği gelince komodin tıklanabilir olur.' },
    telefon: { ad: 'Telefon hikâyesi', varsayilan: 'Mesajlar', aciklama: 'Karşılıklı mesajlar ve cevap seçimiyle telefon ekranı hikâyesi.' },
    zamanli: { ad: 'Zamanlı gerilim', varsayilan: 'Hızlı Karar', aciklama: 'Süre dolunca varsayılanda duran hızlı seçim örneği.' },
  };
  function sablonKutusu(tpl) {
    const t = SABLONLAR[tpl] || SABLONLAR.nokta;
    const { w, close } = dlg('Yeni proje: ' + t.ad,
      `<p class="cap" style="line-height:17px">${esc(t.aciklama)}</p>
       <label style="display:block;margin-top:12px"><span class="lab">Proje adı</span>
         <input class="field" data-b4-tpl-ad value="${esc(t.varsayilan)}" data-tur="sablon-adi" aria-label="Proje adı"></label>
       <p class="cap" style="margin-top:8px;line-height:17px">Şablon küçük ve çalışır bir örnekle gelir; iki sahne birbirine bağlıdır.</p>`,
      `<button class="b sec" data-x="0">Vazgeç</button><button class="b pri" data-b4-tpl-olustur data-tur="sablon-olustur">${ic('plus', 13)}Proje oluştur</button>`);
    w.querySelector('[data-x="0"]').onclick = close;
    w.querySelector('[data-b4-tpl-olustur]').onclick = () => {
      const ad = (w.querySelector('[data-b4-tpl-ad]').value || '').trim() || t.varsayilan;
      const data = sablonVerisi(tpl, ad);
      close();
      try { if (typeof rowlProjeyiKaydet === 'function') rowlProjeyiKaydet(); } catch (e) { }
      const liste = Array.isArray(S.projects) ? S.projects : [];
      if (typeof rowlSVer === 'function') rowlSVer(kopya(data));
      S.projects = liste;
      if (!S.projects.some(p => p.name === ad)) S.projects.unshift({ id: nid('pr'), name: ad, meta: '2 sahne, ' + t.ad.toLocaleLowerCase('tr'), when: 'Az önce', art: tpl === 'zamanli' ? 'cliff' : 'town', folder: '~/Rowl/' + slug(ad), tpl, orient: 'yatay', playable: true });
      window._rowlProjeler = window._rowlProjeler || {};
      window._rowlProjeler[ad] = kopya(S);
      sonIcerikHash = hash(icerikMetni());
      kayitDefteriniYaz(); surumleriYaz(); otoKayitYaz(true); denemeRozetiGuncelle();
      if (typeof go === 'function') go('yaz');
      if (typeof toast === 'function') toast('"' + ad + '" şablonla oluşturuldu');
    };
    setTimeout(() => { const i = w.querySelector('[data-b4-tpl-ad]'); if (i) { i.focus(); i.select(); } }, 30);
  }

  /* ---------- farklı kaydet ---------- */
  function farkliKaydetKutusu() {
    const suAn = projeAdi();
    const { w, close } = dlg('Farklı kaydet',
      `<p class="cap" style="line-height:17px">Projenin bir kopyasını yeni adla kaydeder. Düzenlemeye kopyayla devam edersin; özgün proje olduğu gibi kalır.</p>
       <label style="display:block;margin-top:12px"><span class="lab">Yeni ad</span>
         <input class="field" data-b4-fk-ad value="${esc(suAn + ' (kopya)')}" aria-label="Yeni proje adı"></label>`,
      `<button class="b sec" data-b4-fk-indir>${ic('download', 13)}Projeyi indir (.rowlproj)</button>
       <span style="flex:1"></span>
       <button class="b sec" data-x="0">Vazgeç</button><button class="b pri" data-b4-fk-kaydet>${ic('save', 13)}Farklı kaydet</button>`);
    w.querySelector('[data-x="0"]').onclick = close;
    w.querySelector('[data-b4-fk-indir]').onclick = () => { indirDosya(slug(projeAdi()) + '.rowlproj', projeDosyasiMetni()); toast('Proje dosyası indi: ' + slug(projeAdi()) + '.rowlproj'); };
    w.querySelector('[data-b4-fk-kaydet]').onclick = () => {
      const ad = (w.querySelector('[data-b4-fk-ad]').value || '').trim();
      if (!ad) { toast('Önce bir ad yaz.'); return; }
      const data = icerikKopya(S);
      data.project.name = ad;
      data.versions = kopya(S.versions || []);
      close();
      const liste = Array.isArray(S.projects) ? S.projects : [];
      try { if (typeof rowlProjeyiKaydet === 'function') rowlProjeyiKaydet(); } catch (e) { }
      if (typeof rowlSVer === 'function') rowlSVer(kopya(data));
      S.projects = liste;
      if (!S.projects.some(p => p.name === ad)) S.projects.unshift({ id: nid('pr'), name: ad, meta: Object.keys(S.scenes || {}).length + ' sahne', when: 'Az önce', art: 'cliff', folder: '~/Rowl/' + slug(ad), tpl: 'farkli-kopya', orient: 'yatay', playable: true });
      window._rowlProjeler = window._rowlProjeler || {};
      window._rowlProjeler[ad] = kopya(S);
      sonIcerikHash = hash(icerikMetni());
      kayitDefteriniYaz(); surumleriYaz(); otoKayitYaz(true); denemeRozetiGuncelle();
      toast('Farklı kaydedildi: ' + ad);
    };
    setTimeout(() => { const i = w.querySelector('[data-b4-fk-ad]'); if (i) { i.focus(); i.select(); } }, 30);
  }

  /* ---------- sürüm paneli ---------- */
  let seciliSurumler = [];
  function surumSatiriHtml(v) {
    const secili = seciliSurumler.includes(v.id);
    const verili = !!v.data;
    return `<div class="p2-row b4-surum-row ${secili ? 'on' : ''}" style="align-items:flex-start;padding:7px 8px" data-tur="surum-satiri">
      ${ic('save', 14, 'var(--t3)')}
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <span style="font-weight:500">${esc(v.label || 'Sürüm')}</span>
          <span class="${v.auto ? 'p3-badge-mut' : 'p3-badge-sm'}">${v.auto ? 'Otomatik' : 'Elle'}</span>
          ${secili ? '<span class="p3-badge-sm">Fark için seçildi</span>' : ''}
          ${verili ? '' : '<span class="cap">(verisi yok)</span>'}
        </div>
        <div class="cap num" style="margin-top:2px">${esc(v.date || '')}, ${esc(String(v.scenes != null ? v.scenes : '—'))} sahne, ${esc(v.size || '')}</div>
      </div>
      <button class="b sec" style="height:26px;padding:0 8px;font-size:12px" data-a="b4VerIsaretle" data-id="${esc(v.id)}" data-tur="surum-isaretle" aria-pressed="${secili}">${secili ? 'Seçimi kaldır' : 'Fark için işaretle'}</button>
      <button class="b sec" style="height:26px;padding:0 8px;font-size:12px" data-a="b4VerYukle" data-id="${esc(v.id)}" data-tur="surum-yukle" ${verili ? '' : 'disabled title="Bu eski kaydın verisi yok; geri yüklenemez"'}>Geri yükle</button>
      <button class="b sec" style="height:26px;padding:0 8px;font-size:12px" data-a="b4VerAdla" data-id="${esc(v.id)}" data-tur="surum-adla">Adlandır</button>
      <button class="b sec" style="height:26px;padding:0 8px;font-size:12px;color:var(--err,#E5484D)" data-a="b4VerSil" data-id="${esc(v.id)}" data-tur="surum-sil">Sil</button>
    </div>`;
  }
  function surumPanelCiz() {
    const vers = Array.isArray(S.versions) ? S.versions : [];
    const farkHazir = seciliSurumler.length === 2;
    return `<div class="p2-wrap">
      <div class="p2-bar">
        <span class="cap" style="flex:1">Kalıcı geçmiş: her kayıtta anlık görüntü, son ${SURUM_SINIR} sürüm tutulur</span>
        <button class="b sec" style="height:26px;padding:0 9px" data-a="b4VerAl" data-tur="surum-al">${ic('plus', 12)}Anlık görüntü al</button>
        <button class="b pri" style="height:26px;padding:0 9px" data-a="b4VerFark" data-tur="surum-fark" ${farkHazir ? '' : 'disabled'}>Farkı göster</button>
      </div>
      <div class="p2-scroll" data-tur="surum-listesi">
        ${seciliSurumler.length && !farkHazir ? '<div class="cap" style="padding:4px 8px 8px">Fark için bir sürüm daha işaretle.</div>' : ''}
        ${vers.length ? vers.map(surumSatiriHtml).join('') : '<div class="cap" style="padding:12px 8px;line-height:17px">Henüz anlık görüntü yok. "Anlık görüntü al" ile ilk sürümü kaydet; otomatik kayıtlar da buraya eklenir.</div>'}
      </div>
      <div class="p2-foot"><span class="cap">${vers.length} sürüm · son ${SURUM_SINIR} tutulur</span><span class="cap">İki sürüm işaretleyince fark gösterilir</span></div>
    </div>`;
  }
  function farkKutusu(aVeri, bVeri, aAd, bAd) {
    const f = farkHesapla(aVeri, bVeri);
    const toplam = f.eklenen.length + f.silinen.length;
    const satir = (t, sinif) => `<div class="b4-diff-line ${sinif}">${sinif === 'b4-diff-add' ? '+ ' : '− '}${esc(t)}</div>`;
    dlg(bAd + ' ile fark',
      `<p class="cap" style="line-height:17px">${esc(aAd)} sürümünden ${esc(bAd)} sürümüne: ${toplam ? `<b>${f.eklenen.length}</b> satır eklendi, <b>${f.silinen.length}</b> satır silindi` : 'İçerik aynı görünüyor.'}</p>
       <div class="b4-diff" data-tur="surum-fark-sonucu">
         ${f.silinen.map(t => satir(t, 'b4-diff-del')).join('')}
         ${f.eklenen.map(t => satir(t, 'b4-diff-add')).join('')}
         ${toplam ? '' : '<div class="cap" style="padding:8px">Fark yok.</div>'}
       </div>`,
      `<button class="b pri" data-x="0">Kapat</button>`);
  }
  function surumBul(id) { return (S.versions || []).find(v => v.id === id) || null; }

  /* ---------- Git paneli ---------- */
  let gitMesaj = 'Sahne düzenlemeleri';
  let gitIlerleme = null;
  let bekleyenCakisma = null;
  function takimDegisikligi(zorlaCakisma) {
    const g = gitDurum();
    const uzak = kopya(g.uzak) || icerikKopya(S);
    if (!uzak.scenes) uzak.scenes = {};
    if (!uzak.scenes.ortak1) {
      uzak.scenes.ortak1 = {
        title: 'Ortak Çalışma', bg: 'town', x: 1760, y: 120,
        blocks: [
          { id: 'ob1', t: 'narr', text: 'Takım arkadaşın ortak sahneyi ekledi. Buraya not bırakmış.' },
          { id: 'ob2', t: 'line', who: 'elif', face: 'sakin', pos: 'orta', text: 'Bu sahneyi birlikte doldurabiliriz.' },
        ],
        objs: [
          { id: 'o1', name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
          { id: 'o7', name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] },
        ],
      };
      if (Array.isArray(uzak.chapters) && uzak.chapters[0] && !uzak.chapters[0].scenes.includes('ortak1')) uzak.chapters[0].scenes.push('ortak1');
    }
    const basSahne = uzak.scenes[uzak.start];
    if (basSahne) {
      const blk = (basSahne.blocks || []).find(b => (b.t === 'line' || b.t === 'narr') && b.text);
      if (blk) {
        if (!blk.text.includes('[takım arkadaşı]')) blk.text = blk.text + ' [takım arkadaşı]';
        else if (!blk.text.includes('[takım arkadaşı güncellemesi]')) blk.text = blk.text + ' [takım arkadaşı güncellemesi]';
      }
    }
    if (!Array.isArray(uzak.assets)) uzak.assets = [];
    const kapak = uzak.assets.find(a => a.id === 'b4kapak');
    if (!kapak) uzak.assets.push({ id: 'b4kapak', name: 'kapak.png', kind: 'bg', art: 'hills', meta: 'Kapak görseli, sürüm 2', rev: 2, size: '640 KB, PNG' });
    else { kapak.rev = (Number(kapak.rev) || 1) + 1; kapak.meta = 'Kapak görseli, sürüm ' + kapak.rev; }
    g.uzak = uzak;
    g.senaryo = !!zorlaCakisma;
    gitYaz(g);
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
    toast(zorlaCakisma ? 'Çakışma senaryosu uzak depoya hazır; şimdi "Değişiklikleri al"a bas.' : 'Takım arkadaşı değişikliği uzak depoda; "Değişiklikleri al" ile uygula.');
  }
  function cekmePlani(g, zorla) {
    const taban = g.taban, yerel = icerikKopya(S), uzak = g.uzak;
    const plan = [], cakismalar = [];
    const bt = blokHaritasi(taban), by = blokHaritasi(yerel), bu = blokHaritasi(uzak);
    const tSahne = (taban && taban.scenes) || {}, ySahne = (yerel && yerel.scenes) || {}, uSahne = (uzak && uzak.scenes) || {};
    for (const sid of Object.keys(uSahne)) {
      if (tSahne[sid]) continue;
      if (!ySahne[sid]) plan.push({ tur: 'sahne-ekle', sid });
      else if (JSON.stringify(ySahne[sid]) !== JSON.stringify(uSahne[sid])) cakismalar.push({ tur: 'sahne', sid, baslik: 'Yeni sahne: ' + (uSahne[sid].title || sid), benimki: 'Sende var: ' + (ySahne[sid].title || sid), onunki: 'Uzakta var: ' + (uSahne[sid].title || sid) });
    }
    for (const [anahtar, vu] of bu) {
      const va = bt.get(anahtar), vy = by.get(anahtar);
      if (!va) { if (!vy && tSahne[vu.sid]) plan.push({ tur: 'satir-ekle', sid: vu.sid, bid: vu.bid }); continue; }
      if (vu.metin === va.metin) continue;
      if (!vy) { cakismalar.push({ tur: 'satir-silindi', sid: vu.sid, bid: vu.bid, baslik: vu.sahne + ' satırı', benimki: '(sende silindi)', onunki: vu.metin }); continue; }
      if (vy.metin === va.metin || vy.metin === vu.metin) plan.push({ tur: 'satir', sid: vu.sid, bid: vu.bid, metin: vu.metin });
      else cakismalar.push({ tur: 'satir', sid: vu.sid, bid: vu.bid, baslik: vu.sahne + ' satırı', benimki: vy.metin, onunki: vu.metin });
    }
    const aT = new Map((((taban && taban.assets) || []).map(a => [a.id, a])));
    const aY = new Map((((yerel && yerel.assets) || []).map(a => [a.id, a])));
    const aU = new Map((((uzak && uzak.assets) || []).map(a => [a.id, a])));
    for (const [aid, au] of aU) {
      const at = aT.get(aid), ay = aY.get(aid);
      if (!at && !ay) { if (au.id === 'b4kapak') plan.push({ tur: 'varlik-ekle', aid }); continue; }
      const degistiU = !at || JSON.stringify(at) !== JSON.stringify(au);
      const degistiY = !ay || !at || JSON.stringify(at) !== JSON.stringify(ay);
      if (!degistiU) continue;
      if (!degistiY || (ay && JSON.stringify(ay) === JSON.stringify(au))) plan.push({ tur: 'varlik', aid });
      else cakismalar.push({ tur: 'ikili', aid, baslik: 'İkili dosya: ' + (au.name || aid), benimki: 'Sende: ' + (ay.meta || ay.name || ''), onunki: 'Uzakta: ' + (au.meta || au.name || '') });
    }
    if (zorla) {
      /* senaryo: uzak değişiklikleri çakışma olarak sun */
      const kalanPlan = [];
      for (const p of plan) {
        if (p.tur === 'satir') { const vy = by.get(p.sid + '/' + p.bid); cakismalar.push({ tur: 'satir', sid: p.sid, bid: p.bid, baslik: (vy ? vy.sahne : 'Sahne') + ' satırı', benimki: vy ? vy.metin : '', onunki: p.metin }); }
        else if (p.tur === 'varlik' || p.tur === 'varlik-ekle') { const au = aU.get(p.aid), ay = aY.get(p.aid); cakismalar.push({ tur: 'ikili', aid: p.aid, baslik: 'İkili dosya: ' + ((au && au.name) || p.aid), benimki: ay ? ('Sende: ' + (ay.meta || ay.name || '')) : 'Sende bu dosya yok', onunki: 'Uzakta: ' + ((au && au.meta) || '') }); }
        else kalanPlan.push(p);
      }
      return { plan: kalanPlan, cakismalar };
    }
    return { plan, cakismalar };
  }
  function plandaUygula(plan, uzak) {
    const birlesik = icerikKopya(S);
    for (const p of plan) {
      if (p.tur === 'sahne-ekle') {
        birlesik.scenes[p.sid] = kopya(uzak.scenes[p.sid]);
        const ch = birlesik.chapters && birlesik.chapters[0];
        if (ch && !ch.scenes.includes(p.sid)) ch.scenes.push(p.sid);
      } else if (p.tur === 'satir' || p.tur === 'satir-ekle') {
        const sahne = birlesik.scenes[p.sid];
        const uzSahne = uzak.scenes[p.sid];
        const uzBlok = uzSahne && (uzSahne.blocks || []).find(b => b.id === p.bid);
        if (!sahne || !uzBlok) continue;
        const idx = (sahne.blocks || []).findIndex(b => b.id === p.bid);
        if (idx >= 0) sahne.blocks[idx] = kopya(uzBlok);
        else sahne.blocks.push(kopya(uzBlok));
      } else if (p.tur === 'varlik' || p.tur === 'varlik-ekle') {
        const au = (uzak.assets || []).find(a => a.id === p.aid);
        if (!au) continue;
        const i = (birlesik.assets || []).findIndex(a => a.id === p.aid);
        if (i >= 0) birlesik.assets[i] = kopya(au); else birlesik.assets.push(kopya(au));
      }
    }
    return birlesik;
  }
  function gitPanelCiz() {
    const g = gitDurum();
    const yerel = icerikKopya(S);
    const degisiklikler = degisiklikListesi(g.taban, yerel);
    const commits = g.commits || [];
    const deneme = denemeOku();
    const fark = farkHesapla(g.taban, g.uzak);
    const uzakSayi = fark.eklenen.length + fark.silinen.length;
    return `<div class="p2-wrap" data-tur="git-govde">
      <div class="p2-bar">
        <input class="field" style="flex:1;min-width:120px;height:28px" data-b4-gitmesaj value="${esc(gitMesaj)}" data-tur="git-mesaj" placeholder="Gönderi iletisi" aria-label="Gönderi iletisi">
      </div>
      <div class="p2-bar" style="box-shadow:none;padding-top:2px">
        <button class="b pri" style="height:28px;padding:0 10px" data-a="b4GitGonder" data-tur="git-gonder" ${gitIlerleme ? 'disabled' : ''}>${ic('popout', 12)}Gönder</button>
        <button class="b sec" style="height:28px;padding:0 10px" data-a="b4GitAl" data-tur="git-al">Değişiklikleri al</button>
        <button class="b sec" style="height:28px;padding:0 10px" data-a="b4GitTakim" data-tur="git-takim">Takım arkadaşı değişikliği getir</button>
        <button class="b ghost" style="height:28px;padding:0 8px" data-a="b4GitSenaryo" data-tur="git-senaryo">Çakışma senaryosu</button>
      </div>
      ${gitIlerleme ? `<div class="b4-git-ilerleme" role="status"><div class="b4-git-bar"><i style="width:${gitIlerleme}%" ></i></div><span class="cap">${gitIlerleme < 100 ? 'Gönderiliyor…' : 'Tamamlandı'}</span></div>` : ''}
      <div class="p2-scroll">
        <div class="b4-bolum-bas">Deneme dalı</div>
        ${deneme ? `<div class="cap" style="line-height:17px;padding:2px 8px 6px">Bir deneme dalı açık (${esc(sureMetni(deneme.startedAt))}). Değişikliklerin kabul edilebilir ya da başlangıca dönülebilir.</div>
          <div style="display:flex;gap:6px;padding:0 8px 8px;flex-wrap:wrap">
            <button class="b pri" style="height:28px;padding:0 10px" data-a="b4DenemeKabul" data-tur="deneme-kabul">${ic('check', 12)}Kabul et</button>
            <button class="b sec" style="height:28px;padding:0 10px" data-a="b4DenemeVazgec" data-tur="deneme-vazgec">Vazgeç</button>
          </div>`
          : `<div style="padding:0 8px 8px"><button class="b sec" style="height:28px;padding:0 10px" data-a="b4DenemeBaslat" data-tur="deneme-baslat">${ic('plus', 12)}Deneme başlat</button></div>`}
        <div class="b4-bolum-bas">Yerel değişiklikler (${degisiklikler.length})</div>
        ${degisiklikler.length ? degisiklikler.slice(0, 25).map(d => `<div class="p2-row" style="padding-left:8px"><span style="flex:1">${esc(d)}</span></div>`).join('') : '<div class="cap" style="padding:2px 8px 8px;line-height:17px">Gönderilmemiş değişiklik yok. Bir satır değiştirip buraya bak.</div>'}
        <div class="b4-bolum-bas">Uzak depo ${uzakSayi ? `(${uzakSayi} satır farkı)` : ''}</div>
        ${uzakSayi ? `<div class="cap" style="padding:2px 8px 8px;line-height:17px">“Değişiklikleri al” ile uzak farkı uygula. Aynı satır iki tarafta da değiştiyse çakışma ekranı açılır.</div>` : '<div class="cap" style="padding:2px 8px 8px;line-height:17px">Uzak depo güncel görünüyor. “Takım arkadaşı değişikliği getir” uzak depoya yeni iş yazar (benzetim).</div>'}
        <div class="b4-bolum-bas">Son gönderiler</div>
        ${commits.length ? commits.slice(0, 6).map(c => `<div class="p2-row" style="align-items:flex-start;padding-left:8px">${ic('save', 13, 'var(--t3)')}<span style="flex:1;min-width:0"><span style="display:block">${esc(c.msg)}</span><span class="cap num">${esc(c.author || 'sen')}, ${esc(sureMetni(c.time))}</span></span></div>`).join('') : '<div class="cap" style="padding:2px 8px 8px">Henüz gönderi yok.</div>'}
      </div>
      <div class="p2-foot"><span class="cap">Prototipte benzetim: Git sunucusu yok; uzak depo bu tarayıcıda tutulur.</span></div>
    </div>`;
  }
  function cakismaKutusu(cakismalar, plan, uzak) {
    bekleyenCakisma = { cakismalar, plan, uzak };
    const satirHtml = (c, i) => {
      const ikili = c.tur === 'ikili';
      return `<fieldset class="b4-cakisma" data-tur="git-cakisma">
        <legend>${esc(c.baslik)}</legend>
        <label><input type="radio" name="b4c-${i}" value="benimki" checked> <b>Benimki</b><span class="b4-cakisma-metin">${esc(c.benimki)}</span></label>
        <label><input type="radio" name="b4c-${i}" value="onunki"> <b>Onunki</b><span class="b4-cakisma-metin">${esc(c.onunki)}</span></label>
        ${ikili ? '<div class="cap" style="margin-top:4px">İkili dosyada birleştirilemez; birini seç.</div>' : `<label><input type="radio" name="b4c-${i}" value="birlestir"> <b>İkisini birleştir</b><span class="b4-cakisma-metin">${esc(c.benimki)} ${esc(c.onunki)}</span></label>`}
      </fieldset>`;
    };
    const { w, close } = dlg('Çakışma çözümü',
      `<p class="cap" style="line-height:17px">${cakismalar.length} öğede çakışma var. Her öğe için bir hâl seç; çözünce değişiklikler uygulanır.</p>
       <div class="b4-cakismalar">${cakismalar.map(satirHtml).join('')}</div>
       <p class="cap" style="margin-top:8px">Prototipte benzetim: Git sunucusu yok.</p>`,
      `<button class="b sec" data-x="0">Şimdi değil</button><button class="b pri" data-b4-coz>${ic('check', 13)}Çözümü uygula</button>`);
    w.querySelector('[data-x="0"]').onclick = close;
    w.querySelector('[data-b4-coz]').onclick = () => {
      const secimler = cakismalar.map((c, i) => {
        const r = w.querySelector(`input[name="b4c-${i}"]:checked`);
        return r ? r.value : 'benimki';
      });
      close();
      cakismayiCoz(secimler);
    };
  }
  function cakismayiCoz(secimler) {
    if (!bekleyenCakisma) return;
    const { cakismalar, plan, uzak } = bekleyenCakisma;
    bekleyenCakisma = null;
    let birlesik = plandaUygula(plan, uzak);
    cakismalar.forEach((c, i) => {
      const secim = secimler[i] || 'benimki';
      if (secim === 'benimki') return;
      if (c.tur === 'satir' || c.tur === 'satir-silindi') {
        const sahne = birlesik.scenes[c.sid];
        const uzBlok = uzak.scenes[c.sid] && (uzak.scenes[c.sid].blocks || []).find(b => b.id === c.bid);
        if (!sahne || !uzBlok) return;
        const idx = (sahne.blocks || []).findIndex(b => b.id === c.bid);
        const yeni = kopya(uzBlok);
        if (secim === 'birlestir') {
          const mevcut = idx >= 0 ? blokMetni(sahne.blocks[idx], birlesik) : c.benimki;
          if (yeni.t === 'line' || yeni.t === 'narr') yeni.text = (mevcut + ' ' + c.onunki).trim();
          else yeni.text = (mevcut + ' ' + c.onunki).trim();
        }
        if (idx >= 0) sahne.blocks[idx] = yeni; else sahne.blocks.push(yeni);
      } else if (c.tur === 'sahne') {
        if (secim === 'onunki' || secim === 'birlestir') birlesik.scenes[c.sid] = kopya(uzak.scenes[c.sid]);
      } else if (c.tur === 'ikili') {
        if (secim === 'onunki') {
          const au = (uzak.assets || []).find(a => a.id === c.aid);
          if (au) {
            const i = (birlesik.assets || []).findIndex(a => a.id === c.aid);
            if (i >= 0) birlesik.assets[i] = kopya(au); else birlesik.assets.push(kopya(au));
          }
        }
      }
    });
    veriyiUygula(birlesik, 'Çakışma çözüldü');
    const g = gitDurum();
    g.taban = icerikKopya(S);
    g.senaryo = false;
    g.commits = g.commits || [];
    g.commits.unshift({ msg: 'Çakışma çözüldü', time: Date.now(), author: 'sen' });
    gitYaz(g);
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
    toast('Çakışma çözüldü ve değişiklikler uygulandı');
  }

  /* ---------- eylemler ---------- */
  function panelAc(id) {
    try { if (typeof calismaAlaninda === 'function' && !calismaAlaninda(U.view)) go('yaz'); } catch (e) { }
    try { if (window.DOCK && DOCK.openPanel) DOCK.openPanel(id); } catch (e) { }
  }
  A.b4IceAktar = () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.rowlproj,.json,application/json';
    inp.style.display = 'none';
    document.body.append(inp);
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      inp.remove();
      if (!f) return;
      const r = new FileReader();
      r.onload = () => iceAktarilanMetin(String(r.result || ''), f.name);
      r.onerror = () => hataKutusu('Dosya okunamadı', 'Dosya okunurken bir sorun oluştu. Yeniden dene.');
      r.readAsText(f);
    };
    inp.click();
  };
  A.b4Indir = () => { if (indirDosya(slug(projeAdi()) + '.rowlproj', projeDosyasiMetni())) toast('Proje dosyası indi: ' + slug(projeAdi()) + '.rowlproj'); };
  A.b4FarkliKaydet = () => farkliKaydetKutusu();
  A.b4V1Ornek = () => { indirDosya('eski-proje-v1.rowlproj', JSON.stringify(ornekV1(), null, 2)); toast('Örnek v1 dosyası indi. Şimdi içe aktar ile aç.'); };
  A.b4RecAc = () => {
    const k = kurtarmaBilgisi();
    if (!k) { toast('Kurtarılacak otomatik kayıt bulunamadı'); return; }
    projeyiAc(kopya(k.data), 'Kurtarılmış sürüm açıldı');
  };
  A.b4RecIyi = () => {
    const k = kurtarmaBilgisi();
    if (!k || !k.iyi) { toast('Bir önceki iyi kopya bulunamadı'); return; }
    projeyiAc(kopya(k.iyi.data), 'Son iyi kopya açıldı');
  };
  A.b4RecYokSay = () => {
    const k = kurtarmaBilgisi();
    try { if (k) localStorage.setItem(REC_KAPALI, String(k.time)); } catch (e) { }
    if (typeof render === 'function') render();
    toast('Kurtarılmış sürüm yok sayıldı');
  };
  A.b4Sablon = el => sablonKutusu(el.dataset.tpl || 'nokta');
  function surumAlAd(ad) {
    const v = surumAl(ad, false);
    if (v) { toast('Anlık görüntü alındı'); try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['surumler']); } catch (e) { } }
    else toast('Bu hâli zaten son sürümle aynı');
  }
  const telefonMu = () => !!(window.matchMedia && matchMedia('(max-width:760px), (max-height:500px) and (orientation:landscape)').matches);
  /* telefonda ad sor (masaüstünde eski anlık alma davranışı) */
  A.b4VerAl = () => {
    if (!telefonMu()) { surumAlAd('Elle anlık görüntü'); return; }
    const { w, close } = dlg('Anlık görüntü al',
      `<label style="display:block"><span class="lab">Sürüm adı</span><input class="field" data-b4-sa-ad value="Elle anlık görüntü" maxlength="60" aria-label="Sürüm adı"></label>`,
      `<span style="flex:1"></span><button class="b sec" data-x="0">Vazgeç</button><button class="b pri" data-b4-sa-ok>Kaydet</button>`);
    const kaydet = () => { const ad = (w.querySelector('[data-b4-sa-ad]').value || '').trim() || 'Elle anlık görüntü'; close(); surumAlAd(ad); };
    w.querySelector('[data-b4-sa-ok]').onclick = kaydet;
    w.querySelector('[data-b4-sa-ad]').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); kaydet(); } };
    setTimeout(() => { const i = w.querySelector('[data-b4-sa-ad]'); if (i) { i.focus(); i.select(); } }, 30);
  };
  A.b4VerAdla = el => {
    const v = surumBul(el.dataset.id); if (!v) return;
    const { w, close } = dlg('Sürümü adlandır',
      `<label style="display:block"><span class="lab">Sürüm adı</span><input class="field" data-b4-sa-ad value="${esc(v.label || '')}" maxlength="60" aria-label="Sürüm adı"></label>`,
      `<span style="flex:1"></span><button class="b sec" data-x="0">Vazgeç</button><button class="b pri" data-b4-sa-ok>Kaydet</button>`);
    const kaydet = () => { const ad = (w.querySelector('[data-b4-sa-ad]').value || '').trim(); if (!ad) return; v.label = ad; close(); surumleriYaz(); try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['surumler']); } catch (e) { } toast('Sürüm adlandırıldı'); };
    w.querySelector('[data-b4-sa-ok]').onclick = kaydet;
    w.querySelector('[data-b4-sa-ad]').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); kaydet(); } };
    setTimeout(() => { const i = w.querySelector('[data-b4-sa-ad]'); if (i) { i.focus(); i.select(); } }, 30);
  };
  A.b4VerSil = async el => {
    const v = surumBul(el.dataset.id); if (!v) return;
    const ok = await confirmDlg({ title: 'Sürüm silinsin mi?', body: `"${v.label}" (${v.date}) sürümü kalıcı olarak silinir. Projen değişmez.`, ok: 'Sil', danger: true });
    if (!ok) return;
    S.versions = (S.versions || []).filter(x => x.id !== v.id);
    seciliSurumler = seciliSurumler.filter(x => x !== v.id);
    surumleriYaz();
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['surumler']); } catch (e) { }
    toast('Sürüm silindi');
  };
  A.b4VerIsaretle = el => {
    const id = el.dataset.id;
    const i = seciliSurumler.indexOf(id);
    if (i >= 0) seciliSurumler.splice(i, 1);
    else { seciliSurumler.push(id); if (seciliSurumler.length > 2) seciliSurumler.shift(); }
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['surumler']); } catch (e) { }
  };
  A.b4VerFark = () => {
    if (seciliSurumler.length !== 2) { toast('Fark için iki sürüm işaretle.'); return; }
    const a = surumBul(seciliSurumler[0]), b = surumBul(seciliSurumler[1]);
    if (!a || !b) { toast('Seçili sürüm bulunamadı'); return; }
    if (!a.data || !b.data) { toast('Eski sürümlerin verisi yok; fark gösterilemez. Yeni anlık görüntü al.'); return; }
    farkKutusu(a.data, b.data, a.date || a.label, b.date || b.label);
  };
  A.b4VerYukle = async el => {
    const v = surumBul(el.dataset.id);
    if (!v || !v.data) { toast('Bu sürümün verisi yok; geri yüklenemez.'); return; }
    const ok = await confirmDlg({ title: 'Sürüm geri yüklensin mi?', body: `"${v.label}" (${v.date}) içeriği geri yüklenecek. Şu anki hâlin de otomatik sürüm olarak saklanır.`, ok: 'Geri yükle' });
    if (!ok) return;
    surumAl('Geri yüklemeden önce', true);
    veriyiUygula(v.data, 'Sürüm geri yüklendi');
    surumleriYaz();
    seciliSurumler = seciliSurumler.filter(x => x !== v.id);
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['surumler']); } catch (e) { }
    toast('Sürüm geri yüklendi. Geri almak istersen üstteki Geri al düğmesini kullan.');
  };
  A.b4DenemeBaslat = () => {
    if (denemeOku()) { toast('Zaten bir deneme dalı açık.'); return; }
    const base = icerikKopya(S);
    if (!base) { toast('Deneme başlatılamadı.'); return; }
    lsYaz(DENEME_KEY + projeAdi(), { base, startedAt: Date.now() });
    denemeRozetiGuncelle();
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
    toast('Deneme başlatıldı. İstediğin gibi değiştir; kabul et ya da vazgeç.');
  };
  A.b4DenemeKabul = () => {
    if (!denemeOku()) { toast('Açık deneme dalı yok'); return; }
    lsYaz(DENEME_KEY + projeAdi(), 'null');
    surumAl('Deneme kabul edildi', false);
    denemeRozetiGuncelle();
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
    toast('Deneme kabul edildi; değişiklikler projede kaldı.');
  };
  A.b4DenemeVazgec = async () => {
    const d = denemeOku();
    if (!d) { toast('Açık deneme dalı yok'); return; }
    const ok = await confirmDlg({ title: 'Denemeden vazgeç?', body: 'Proje, deneme başlamadan önceki hâline döner. Bu dönüş tek adımda geri alınabilir.', ok: 'Vazgeç' });
    if (!ok) return;
    veriyiUygula(d.base, 'Denemeden vazgeçildi');
    lsYaz(DENEME_KEY + projeAdi(), 'null');
    denemeRozetiGuncelle();
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
    toast('Denemeden vazgeçildi; başlangıç hâline dönüldü.');
  };
  A.b4GitTakim = () => takimDegisikligi(false);
  A.b4GitSenaryo = () => takimDegisikligi(true);
  A.b4GitAl = () => {
    const g = gitDurum();
    const planIslem = cekmePlani(g, !!g.senaryo);
    if (!planIslem.plan.length && !planIslem.cakismalar.length) { toast('Alınacak değişiklik yok; uzak depo ile aynı içerik.'); return; }
    if (planIslem.cakismalar.length) { cakismaKutusu(planIslem.cakismalar, planIslem.plan, g.uzak); return; }
    const birlesik = plandaUygula(planIslem.plan, g.uzak);
    veriyiUygula(birlesik, 'Değişiklikler alındı');
    const gg = gitDurum();
    gg.taban = icerikKopya(S);
    gg.senaryo = false;
    gitYaz(gg);
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
    toast('Uzak değişiklikler alındı.');
  };
  A.b4GitGonder = () => {
    if (gitIlerleme) return;
    const g = gitDurum();
    const f = farkHesapla(g.taban, icerikKopya(S));
    if (!f.eklenen.length && !f.silinen.length) { toast('Gönderilecek değişiklik yok.'); return; }
    gitIlerleme = 25;
    try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
    const adimlar = [55, 82, 100];
    let i = 0;
    const tik = () => {
      if (i < adimlar.length) {
        gitIlerleme = adimlar[i++];
        try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
        setTimeout(tik, 340);
        return;
      }
      gitIlerleme = null;
      const gg = gitDurum();
      gg.taban = icerikKopya(S);
      gg.uzak = kopya(gg.taban);
      gg.senaryo = false;
      gg.commits = gg.commits || [];
      gg.commits.unshift({ msg: gitMesaj || 'Değişiklikler', time: Date.now(), author: 'sen' });
      gitYaz(gg);
      try { if (window.DOCK && DOCK.refresh) DOCK.refresh(['git']); } catch (e) { }
      toast('Gönderildi (benzetim): ' + (gitMesaj || 'Değişiklikler'));
    };
    setTimeout(tik, 340);
  };

  /* mevcut Sürümler panelini gerçek içerikle değiştir */
  try {
    const panels = (window.DOCK && DOCK.panels) || [];
    const mevcut = panels.find(p => p.id === 'surumler');
    if (mevcut) mevcut.ciz = surumPanelCiz;
  } catch (e) { }
  /* paneller3'ün eski eylemlerini gerçek davranışa bağla */
  A.p3VerSnap = () => A.b4VerAl();
  A.p3VerOpen = el => {
    const v = surumBul(el.dataset.id);
    if (!v) return;
    if (!v.data) { toast('Bu sürümün verisi yok; yeni anlık görüntü al.'); return; }
    farkKutusu(icerikKopya(S), v.data, 'Şu anki hâl', (v.date || v.label || 'Sürüm') + ' sürümü');
  };
  /* manuel kaydı sürüm anlık görüntüsüne bağla */
  try {
    const eskiKaydet = A.saveProj;
    if (typeof eskiKaydet === 'function') {
      A.saveProj = function () {
        const r = eskiKaydet.apply(null, arguments);
        try { if (typeof rowlProjeyiKaydet === 'function') rowlProjeyiKaydet(); } catch (e) { }
        surumAl('Kaydedildi', false);
        otoKayitYaz(true);
        kayitDefteriniYaz();
        return r;
      };
    }
  } catch (e) { }

  /* ---------- kayıtlar ---------- */
  if (window.ROWL) {
    ROWL.kanca('normalize', st => {
      try {
        if (!Array.isArray(st.versions)) st.versions = [];
        const ad = st.project && st.project.name;
        if (ad) { const stored = surumleriOku(ad); if (stored && stored.length) st.versions = stored; }
      } catch (e) { }
    });
    ROWL.kanca('ornek', st => {
      try {
        if (!Array.isArray(st.versions)) st.versions = [];
        if (!st.versions.some(v => v && v.data)) {
          const data = icerikKopya(st);
          st.versions.unshift({ id: 'b4-ornek', date: tarihMetni(Date.now()), label: 'Örnek proje açıldı', scenes: Object.keys(data.scenes || {}).length, size: kbMetni(JSON.stringify(data)), auto: true, hash: hash(JSON.stringify(data)), data });
        }
      } catch (e) { }
    });
    ROWL.kanca('sahneGiris', (sid, OY) => {
      try {
        if (!ayar.bgm || !window.ROWL.ses || typeof ROWL.ses.cal !== 'function') return;
        const sc = S.scenes && S.scenes[sid];
        if (sc && !sc.music) ROWL.ses.cal(ayar.bgm, 'muzik');
      } catch (e) { }
    });
    ROWL.kanca('editorAyar', () => [{
      id: 'b4-proje', ad: 'Proje ve kayıt', ikon: 'save',
      html() {
        const muzikler = ((S.assets || []).filter(a => a.kind === 'music'));
        const oto = v => ayar.otoSn === v ? 'selected' : '';
        const gridSec = v => ayar.grid === v ? 'selected' : '';
        return `<div style="font-weight:600;font-size:14px;margin-bottom:6px">Proje ve kayıt</div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Izgara aralığı</span>
              <select class="field" style="width:170px" data-b4-ayar="grid" data-tur="ayar-izgara" aria-label="Izgara aralığı">
                <option value="0" ${gridSec('0')}>Kapalı</option>
                <option value="8" ${gridSec('8')}>8 px</option>
                <option value="16" ${gridSec('16')}>16 px</option>
                <option value="32" ${gridSec('32')}>32 px</option>
              </select>
            </div>
            <div class="cap">Akış ve Sahne tuvalinde kılavuz aralığı. Değişiklik hemen uygulanır.</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Varsayılan arka plan müziği</span>
              <select class="field" style="width:210px" data-b4-ayar="bgm" data-tur="ayar-bgm" aria-label="Varsayılan arka plan müziği">
                <option value="">Yok</option>
                ${muzikler.map(a => `<option value="${esc(a.id)}" ${ayar.bgm === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
              </select>
            </div>
            <div class="cap">Müziği olmayan sahneye girişte bu parça çalar. Yeni sahneler için de başlangıç önerisidir.</div>
          </div>
          <div class="dk-aprow">
            <div class="dk-aphead"><span>Otomatik kayıt aralığı</span>
              <select class="field" style="width:170px" data-b4-ayar="otoSn" data-tur="ayar-oto-kayit" aria-label="Otomatik kayıt aralığı">
                <option value="0" ${oto(0)}>Kapalı</option>
                <option value="10" ${oto(10)}>10 saniye</option>
                <option value="30" ${oto(30)}>30 saniye</option>
                <option value="60" ${oto(60)}>1 dakika</option>
                <option value="300" ${oto(300)}>5 dakika</option>
              </select>
            </div>
            <div class="cap">Her aralıkta yerel otomatik kayıt alınır ve Sürümler geçmişine son ${SURUM_SINIR} sürüm tutulur.</div>
          </div>
          <div class="dk-aprow">
            <button class="b sec" data-a="b4OtoSimdi" style="height:28px;padding:0 10px">${ic('save', 12)}Şimdi otomatik kayıt al</button>
          </div>`;
      },
    }]);
    ROWL.kanca('ara', () => [
      { ad: 'Git panelini aç', ikon: 'branch', calistir: () => panelAc('git') },
      { ad: 'Sürümler panelini aç', ikon: 'save', calistir: () => panelAc('surumler') },
      { ad: 'Projeyi indir (.rowlproj)', ikon: 'download', calistir: () => A.b4Indir() },
      { ad: 'Farklı kaydet', ikon: 'save', calistir: () => farkliKaydetKutusu() },
      { ad: 'Deneme başlat', ikon: 'plus', calistir: () => A.b4DenemeBaslat() },
      { ad: 'Şimdi otomatik kayıt al', ikon: 'save', calistir: () => A.b4OtoSimdi() },
    ]);
  }
  A.b4OtoSimdi = () => {
    const yazildi = otoKayitYaz(true);
    const v = surumAl('Otomatik kayıt', true);
    kayitDefteriniYaz();
    toast(yazildi || v ? 'Otomatik kayıt alındı' : 'Değişiklik yok; kayıt zaten güncel');
  };

  /* Git paneli kaydı */
  if (window.ROWL && ROWL.panel) ROWL.panel({ id: 'git', ad: 'Git', ikon: 'branch', ciz: gitPanelCiz });

  /* ---------- dinleyiciler ve zamanlayıcılar ---------- */
  document.addEventListener('change', e => {
    const el = e.target.closest && e.target.closest('[data-b4-ayar]');
    if (!el) return;
    const k = el.dataset.b4Ayar;
    if (k === 'grid') { ayar.grid = el.value; izgarayiUygula(); }
    else if (k === 'bgm') { ayar.bgm = el.value; }
    else if (k === 'otoSn') { ayar.otoSn = Number(el.value) || 0; otoZamanlayiciBaslat(); }
    ayarYaz();
    toast('Ayar kaydedildi');
  });
  document.addEventListener('input', e => {
    const el = e.target.closest && e.target.closest('[data-b4-gitmesaj]');
    if (el) gitMesaj = el.value;
  });
  document.addEventListener('rowl:render', () => {
    denemeRozetiGuncelle();
    izgarayiUygula();
    if (!ayar.otoSn) return;
    clearTimeout(renderDebounce);
    renderDebounce = setTimeout(() => {
      if (!tabanHashAlindi && !(typeof U !== 'undefined' && U.unsaved)) {
        tabanHashAlindi = true;
        sonIcerikHash = hash(icerikMetni());
        return;
      }
      tabanHashAlindi = true;
      otoKayitYaz(false);
    }, 1200);
  });
  window.addEventListener('beforeunload', () => { try { otoKayitYaz(true); } catch (e) { } });

  let otoTimer = null;
  let renderDebounce = null;
  function otoZamanlayiciBaslat() {
    if (otoTimer) clearInterval(otoTimer);
    otoTimer = null;
    if (!ayar.otoSn) return;
    otoTimer = setInterval(() => {
      const yazildi = otoKayitYaz(false);
      if (yazildi) { surumAl('Otomatik kayıt', true); kayitDefteriniYaz(); }
    }, ayar.otoSn * 1000);
  }

  /* ---------- açılış ---------- */
  defteriYukle();
  /* A-13: sayfa yenilenince son açık projeyi otomatik kayıttan geri yükle.
     Öğretici/ders açılışları (?tur, ?ders, ?merkez) kendi projesini kurar; onlara dokunma. */
  function acilistaGeriYukle() {
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('tur') === '1' || q.get('ders') || q.get('merkez') === '1') return;
      const son = lsOku(OTO_KEY + 'son', null);
      if (!son || !son.name) return;
      const k = otoKayitOku(son.name);
      if (!k) return;
      if (S.project && S.project.name === k.name && hash(JSON.stringify(k.data)) === hash(icerikMetni())) return;
      const liste = S.projects;
      const surumler = surumleriOku(k.name);
      for (const key of Object.keys(S)) delete S[key];
      Object.assign(S, kopya(k.data));
      S.projects = liste;
      if (surumler) S.versions = surumler;
      if (typeof rowlDurumuSifirla === 'function') rowlDurumuSifirla();
      if (typeof applyProjectScreen === 'function') applyProjectScreen();
      if (typeof rowlNormalize === 'function') rowlNormalize();
      if (typeof sahneSeciminiDogrula === 'function') sahneSeciminiDogrula();
      if (typeof uidYukselt === 'function') uidYukselt();
    } catch (e) { }
  }
  acilistaGeriYukle();

  /* A-8: üst sol proje menüsüne "Yeniden adlandır…" (menü shell.js'te; burada sarmalanır) */
  try {
    const eskiProjMenu = A.projMenu;
    if (typeof eskiProjMenu === 'function') {
      A.projMenu = function (el) {
        const eskiMenu = window.menu;
        window.menu = function (hedef, ogeler, ...kalan) {
          window.menu = eskiMenu;
          if (Array.isArray(ogeler) && !ogeler.some(o => o && o.label === 'Yeniden adlandır…')) {
            const i = ogeler.findIndex(o => o && o.label === 'Kaydet');
            ogeler = ogeler.slice();
            ogeler.splice(i < 0 ? ogeler.length : i, 0, { label: 'Yeniden adlandır…', icon: 'edit', run: () => window.P3 && P3.renameCurrentProject && P3.renameCurrentProject() });
          }
          return eskiMenu.call(this, hedef, ogeler, ...kalan);
        };
        try { return eskiProjMenu.apply(this, arguments); } finally { window.menu = eskiMenu; }
      };
    }
  } catch (e) { }

  /* A-13: "Fener Kulesi" kartı, kayıtlı (düzenlenmiş) kopya varsa onu açar; yoksa örnek veri */
  try {
    const eskiOpenProj = A.openProj;
    if (typeof eskiOpenProj === 'function') {
      A.openProj = function (el) {
        const p = (S.projects || []).find(x => x.id === (el && el.dataset && el.dataset.p));
        const kayit = p && p.id === 'fener' && window._rowlProjeler && window._rowlProjeler[p.name];
        if (kayit && typeof rowlSVer === 'function') {
          if (typeof rowlProjeyiKaydet === 'function') rowlProjeyiKaydet();
          const vers = kopya((window._rowlProjeler[p.name] || {}).versions);
          rowlSVer(kopya(kayit));
          if (vers) S.versions = vers;
          go('yaz');
          return;
        }
        return eskiOpenProj.apply(this, arguments);
      };
    }
  } catch (e) { }
  sonIcerikHash = hash(icerikMetni());
  izgarayiUygula();
  otoZamanlayiciBaslat();
  denemeRozetiGuncelle();

  window.B4 = {
    ayar,
    surumAl, surumleriYaz, surumleriOku,
    otoKayitYaz, kurtarmaBilgisi,
    farkHesapla, satirlar, degisiklikListesi,
    gitDurum, takimDegisikligi, denemeOku,
    projeDosyasiMetni, iceAktarilanMetin, v1Donustur, v1Mi, ornekV1,
    sablonVerisi, icerikKopya, projeyiAc,
  };
})();
