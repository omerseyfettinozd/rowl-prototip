/* Yayın ve mağaza (ek-yayim) — B5.
   Sözleşme: _referans/GENISLEME-SOZLESME.md
   Dışa aktar diyaloğuna yayın ayarları + paylaşım bölümü (disaAktar kancası),
   varlık mağazasında "Projeye ekle" akışı. Derleme benzetiminin iskeleti
   paneller3.js Dışa aktar bölümündedir (bu paketin alanı). */
(function () {
  if (window.__rowlYayim) return;
  window.__rowlYayim = true;

  /* ---------- veri: S.yayin ---------- */
  function varsayilan() {
    return {
      kanal: 'kararli', not: '', icerikEtiketi: 'Hikâye', yas: '7+',
      karistir: false, kayitImzasi: false,
      webKod: '', telefonKod: '', telefonBagli: false,
    };
  }
  function yayinAyar() {
    if (!S.yayin || typeof S.yayin !== 'object') S.yayin = varsayilan();
    const d = varsayilan();
    for (const k in d) if (!(k in S.yayin)) S.yayin[k] = d[k];
    if (!['kararli', 'beta'].includes(S.yayin.kanal)) S.yayin.kanal = 'kararli';
    return S.yayin;
  }
  let geriYuklendi = false;
  function kaydet() {
    try { if (typeof ROWL_PROJE_KAYDET === 'function') ROWL_PROJE_KAYDET(); } catch (e) { }
    try { if (S.project && S.project.hikayem && typeof ROWL_HIKAYEM_KAYDET === 'function') ROWL_HIKAYEM_KAYDET(); } catch (e) { }
    try { localStorage.setItem('rowl-yayim:' + ((S.project && S.project.name) || ''), JSON.stringify(S.yayin || {})); } catch (e) { }
  }

  if (window.ROWL) {
    ROWL.kanca('normalize', function (Sx) {
      if (Sx !== S) return;
      const a = yayinAyar();
      try {
        const raw = localStorage.getItem('rowl-yayim:' + ((Sx.project && Sx.project.name) || ''));
        if (raw) { const o = JSON.parse(raw); if (o && typeof o === 'object') { Object.assign(a, o); geriYuklendi = true; } }
      } catch (e) { }
    });
    ROWL.kanca('ornek', function (Sx) {
      if (geriYuklendi) return;
      const a = yayinAyar();
      a.kanal = 'kararli';
      a.not = 'İlk yayın: fırtına gecesi ve lamba odası.';
      a.icerikEtiketi = 'Hikâye';
      a.yas = '7+';
      a.kayitImzasi = true;
    });
  }

  /* ---------- paylaşım yardımcıları ---------- */
  function slug(ad) {
    return String(ad || 'oyun').toLocaleLowerCase('tr')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u')
      .replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'oyun';
  }
  function webLink() {
    const a = yayinAyar();
    return a.webKod ? 'https://rowl.example/oyna/' + slug(S.project && S.project.name) + '-' + a.webKod : '';
  }
  function kareDesen(kod) {
    const s = String(kod || 'kod');
    let h = 7;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    let x = h || 1;
    const rnd = () => { x ^= (x << 13); x ^= (x >>> 17); x ^= (x << 5); x >>>= 0; return (x % 100) < 42; };
    const N = 21, rects = [];
    const finder = (ox, oy) => {
      for (let cy = 0; cy < 7; cy++) for (let cx = 0; cx < 7; cx++) {
        const kenar = cx === 0 || cy === 0 || cx === 6 || cy === 6;
        const merkez = cx >= 2 && cx <= 4 && cy >= 2 && cy <= 4;
        if (kenar || merkez) rects.push(`<rect x="${ox + cx}" y="${oy + cy}" width="1" height="1"/>`);
      }
    };
    const boslukta = (gx, gy) => (gx < 8 && gy < 8) || (gx >= N - 8 && gy < 8) || (gx < 8 && gy >= N - 8);
    for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
      if (!boslukta(gx, gy) && rnd()) rects.push(`<rect x="${gx}" y="${gy}" width="1" height="1"/>`);
    }
    finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
    return `<svg viewBox="0 0 ${N} ${N}" width="112" height="112" aria-hidden="true" focusable="false">${rects.join('')}</svg>`;
  }

  function webSonucHtml() {
    const a = yayinAyar();
    if (!a.webKod) return '<div class="cap">Henüz web bağlantısı yok. Bağlantıyı hazırla; oyunun tarayıcıda açılan adresi burada görünür.</div>';
    return `<div class="yayim-link" data-tur="yayim-web-link">${ic('globe', 13)}<span>${esc(webLink())}</span></div>
      <div style="margin-top:6px"><button class="b sec" data-a="yayimWebKopyala" data-tur="yayim-web-kopyala">${ic('check', 12)}Bağlantıyı kopyala</button></div>`;
  }
  function telSonucHtml() {
    const a = yayinAyar();
    if (!a.telefonKod) return '<div class="cap">Henüz eşleşme kodu yok. Telefonda oyna için kod al; telefon uygulaması bu kodu okutur.</div>';
    const durum = a.telefonBagli
      ? `<span class="yayim-badge-ok" data-tur="yayim-telefon-bagli">${ic('check', 12)}Bağlandı (benzetim)</span>`
      : `<button class="b sec" data-a="yayimTelefonBaglandi" data-tur="yayim-telefon-baglandi">${ic('phone', 13)}Bağlandı olarak işaretle</button>`;
    return `<div class="yayim-tel">
      <div class="yayim-qr">${kareDesen(a.telefonKod)}</div>
      <div style="min-width:0">
        <div class="yayim-tel-kod num" data-tur="yayim-telefon-kod">${esc(a.telefonKod)}</div>
        <div class="cap">${a.telefonBagli ? 'Telefon bu projeyi görüyor; değişiklikler anında gider (benzetim).' : 'Kodu telefonuna okut ya da altı haneli kodu yaz. Sonra bağlandı olarak işaretle.'}</div>
        <div style="margin-top:8px">${durum}</div>
      </div>
    </div>`;
  }
  function sonucGuncelle(secici, html) {
    document.querySelectorAll(secici).forEach(el => { el.innerHTML = html; });
  }

  /* ---------- disaAktar bölümü ---------- */
  const ETIKETLER = ['', 'Hikâye', 'Macera', 'Korku', 'Komik', 'Bilim kurgu', 'Eğitim'];
  const YASLAR = ['', 'Herkes', '7+', '12+', '16+', '18+'];
  function secenekler(liste, secili, bosMetin) {
    return liste.map((v, i) => `<option value="${esc(v)}" ${v === secili ? 'selected' : ''}>${i === 0 && bosMetin ? esc(bosMetin) : esc(v)}</option>`).join('');
  }
  function disaAktarHtml() {
    const a = yayinAyar();
    const swOn = v => v ? 'on' : '';
    const pressed = v => a.kanal === v ? 'true' : 'false';
    return `<section class="yayim-box" data-yayim-box aria-label="Yayın ayarları ve paylaşım">
      <div class="yayim-head"><span class="yayim-title">Yayın ayarları</span><span class="cap">Derleme kaydına işlenir.</span></div>
      <div class="yayim-grid">
        <div>
          <span class="lab">Sürüm kanalı</span>
          <div class="seg" data-tur="yayim-kanal" role="group" aria-label="Sürüm kanalı">
            <button class="${a.kanal === 'kararli' ? 'on' : ''}" data-a="yayimKanal" data-v="kararli" aria-pressed="${pressed('kararli')}">Kararlı</button>
            <button class="${a.kanal === 'beta' ? 'on' : ''}" data-a="yayimKanal" data-v="beta" aria-pressed="${pressed('beta')}">Beta</button>
          </div>
          <div class="cap" style="margin-top:4px">Beta deneme sürümüdür; kararlı herkese açılır.</div>
        </div>
        <div>
          <span class="lab">İçerik etiketi</span>
          <select class="field" data-yayim-field="icerikEtiketi" data-tur="yayim-icerik-etiket" aria-label="İçerik etiketi">${secenekler(ETIKETLER, a.icerikEtiketi, 'Seçilmedi')}</select>
        </div>
        <div>
          <span class="lab">Yaş derecesi</span>
          <select class="field" data-yayim-field="yas" data-tur="yayim-yas" aria-label="Yaş derecesi">${secenekler(YASLAR, a.yas, 'Seçilmedi')}</select>
        </div>
        <label style="display:block;min-width:0">
          <span class="lab">Sürüm notu</span>
          <input class="field" data-yayim-field="not" data-tur="yayim-not" value="${esc(a.not)}" placeholder="Bu sürümde ne değişti?">
        </label>
      </div>
      <div class="yayim-rows">
        <div class="yayim-row">
          <span class="yayim-row-text"><b>Varlık koruma</b><span class="cap">Paket içindeki varlık adları karıştırılır; oyun aynı görünür.</span></span>
          <button class="sw ${swOn(a.karistir)}" data-a="yayimKaristir" data-tur="yayim-varlik-koruma" role="switch" aria-checked="${!!a.karistir}" aria-label="Varlık koruma"></button>
        </div>
        <div class="yayim-row">
          <span class="yayim-row-text"><b>Kayıt imzası</b><span class="cap">Kurcalanmış kayıtta başarımlar kapanır.</span></span>
          <button class="sw ${swOn(a.kayitImzasi)}" data-a="yayimKayitImza" data-tur="yayim-kayit-imzasi" role="switch" aria-checked="${!!a.kayitImzasi}" aria-label="Kayıt imzası"></button>
        </div>
      </div>

      <div class="yayim-head" style="margin-top:4px"><span class="yayim-title">Paylaşım</span></div>
      <div class="yayim-pay">
        <div class="yayim-row" style="border:0;padding:0">
          <span class="yayim-row-text"><b>Web'de oyna</b><span class="cap">Tarayıcıda çalışan yayın bağlantısı hazırla.</span></span>
          <button class="b sec" data-a="yayimWebYayinla" data-tur="yayim-web-paylas">${ic('globe', 13)}Bağlantıyı hazırla</button>
        </div>
        <div data-yayim-web-sonuc>${webSonucHtml()}</div>
      </div>
      <div class="yayim-pay">
        <div class="yayim-row" style="border:0;padding:0">
          <span class="yayim-row-text"><b>Telefonda oyna</b><span class="cap">Eşleşme kodunu telefonuna okut, oyunu telefonda dene.</span></span>
          <button class="b sec" data-a="yayimTelefonKod" data-tur="yayim-telefon-esle">${ic('phone', 13)}Eşleşme kodu al</button>
        </div>
        <div data-yayim-tel-sonuc data-tur="yayim-telefon-sonuc">${telSonucHtml()}</div>
      </div>
      <p class="cap yayim-note">Prototipte benzetim: bağlantı ve eşleşme gerçek yayın yapmaz; gerçek yayın masaüstü Rowl uygulamasında çalışır.</p>
    </section>`;
  }
  if (window.ROWL) ROWL.kanca('disaAktar', disaAktarHtml);

  /* ayar alanları: yazdıkça S.yayin'e (diyalog yeniden çizilmez) */
  function alanYaz(e) {
    const f = e.target && e.target.closest ? e.target.closest('[data-yayim-field]') : null;
    if (!f) return;
    yayinAyar()[f.dataset.yayimField] = f.value;
    kaydet();
  }
  document.addEventListener('input', alanYaz);
  document.addEventListener('change', alanYaz);

  /* ---------- eylemler ---------- */
  A.yayimKanal = el => {
    const a = yayinAyar();
    a.kanal = el.dataset.v === 'beta' ? 'beta' : 'kararli';
    kaydet();
    const box = el.closest('[data-yayim-box]') || document;
    box.querySelectorAll('[data-a="yayimKanal"]').forEach(b => {
      const on = b.dataset.v === a.kanal;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };
  A.yayimKaristir = el => {
    const a = yayinAyar();
    a.karistir = !a.karistir;
    kaydet();
    el.classList.toggle('on', a.karistir);
    el.setAttribute('aria-checked', a.karistir ? 'true' : 'false');
    toast(a.karistir ? 'Varlık koruma açık: paket adları karıştırılacak (benzetim)' : 'Varlık koruma kapalı');
  };
  A.yayimKayitImza = el => {
    const a = yayinAyar();
    a.kayitImzasi = !a.kayitImzasi;
    kaydet();
    el.classList.toggle('on', a.kayitImzasi);
    el.setAttribute('aria-checked', a.kayitImzasi ? 'true' : 'false');
    toast(a.kayitImzasi ? 'Kayıt imzası açık: kurcalanmış kayıtta başarımlar kapanır' : 'Kayıt imzası kapalı');
  };
  A.yayimWebYayinla = () => {
    const a = yayinAyar();
    if (!a.webKod) a.webKod = Math.random().toString(36).slice(2, 8).toLowerCase();
    kaydet();
    sonucGuncelle('[data-yayim-web-sonuc]', webSonucHtml());
    toast('Web bağlantısı hazır (benzetim)');
  };
  A.yayimWebKopyala = async () => {
    const link = webLink();
    if (!link) return;
    try { await navigator.clipboard.writeText(link); toast('Bağlantı kopyalandı (benzetim)'); }
    catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = link; document.body.append(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        toast('Bağlantı kopyalandı (benzetim)');
      } catch (e2) { toast('Bağlantı: ' + link); }
    }
  };
  A.yayimTelefonKod = () => {
    const a = yayinAyar();
    a.telefonKod = String(100000 + Math.floor(Math.random() * 900000));
    a.telefonBagli = false;
    kaydet();
    sonucGuncelle('[data-yayim-tel-sonuc]', telSonucHtml());
  };
  A.yayimTelefonBaglandi = () => {
    const a = yayinAyar();
    if (!a.telefonKod) return;
    a.telefonBagli = true;
    kaydet();
    sonucGuncelle('[data-yayim-tel-sonuc]', telSonucHtml());
    toast('Telefon bağlandı (benzetim)');
  };

  /* ---------- varlık mağazası: Projeye ekle ---------- */
  const PAKETLER = [
    { id: 'pk1', ad: 'Kıyı Kasabası Arka Planları', varliklar: [
      { name: 'pazar-sabah.png', kind: 'bg', art: 'town', meta: 'Arka plan, 1920×1080', size: '1,1 MB, PNG', mobile: 'WebP, 250 KB', tags: ['kasaba', 'sabah', 'mağaza'] },
      { name: 'liman-sis.png', kind: 'bg', art: 'hills', meta: 'Arka plan, 1920×1080', size: '940 KB, PNG', mobile: 'WebP, 210 KB', tags: ['liman', 'sis', 'mağaza'] },
    ] },
    { id: 'pk2', ad: 'Gece ve Fırtına Sesleri', varliklar: [
      { name: 'gece-ruzgar.ogg', kind: 'sound', meta: 'Ses, 0:18', seed: 23, tags: ['gece', 'rüzgâr', 'mağaza'] },
      { name: 'firtina-uzak.ogg', kind: 'music', meta: 'Müzik, 1:12, döngü', seed: 29, tags: ['fırtına', 'mağaza'] },
    ] },
    { id: 'pk3', ad: 'Sisli Vadi Mekânları', varliklar: [
      { name: 'vadi-yolu.png', kind: 'bg', art: 'hills', meta: 'Arka plan, 1920×1080', size: '1,3 MB, PNG', mobile: 'WebP, 300 KB', tags: ['vadi', 'yol', 'mağaza'] },
      { name: 'tepe-sisi.png', kind: 'bg', art: 'cliff_dry', meta: 'Arka plan, 1920×1080', size: '880 KB, PNG', mobile: 'WebP, 200 KB', tags: ['tepe', 'sis', 'mağaza'] },
    ] },
    { id: 'pk4', ad: 'Denizci Karakter Taslakları', karakter: { id: 'magaza-denizci', name: 'Denizci', role: 'mağaza taslağı', exprs: [{ id: 'sakin', name: 'Sakin', art: 'sakin', group: 'Temel' }], anims: [] }, varliklar: [
      { name: 'Denizci', kind: 'char', char: 'magaza-denizci', meta: 'Karakter, 1 ifade', tags: ['denizci', 'mağaza'] },
    ] },
    { id: 'pk5', ad: 'Okuma Yazı Tipleri', varliklar: [
      { name: 'Mağaza Okuma', kind: 'font', meta: 'Yazı tipi, hikâye metni', tags: ['yazı tipi', 'mağaza'] },
    ] },
  ];
  function zatenVar(pk) { return (S.assets || []).some(a => a.from === 'magaza:' + pk.id); }
  function paketBul(el) {
    if (!el) return null;
    if (el.dataset && el.dataset.pack) { const p = PAKETLER.find(x => x.id === el.dataset.pack); if (p) return p; }
    const card = el.closest ? el.closest('.p2-mcard') : null;
    if (card) {
      const p = PAKETLER.find(x => card.textContent.includes(x.ad));
      if (p) return p;
      const cards = [...card.parentElement.querySelectorAll('.p2-mcard')];
      return PAKETLER[cards.indexOf(card)] || null;
    }
    return null;
  }
  A.yayimStoreAdd = el => {
    const pk = paketBul(el);
    if (!pk) { toast('Mağaza paketi bulunamadı'); return; }
    if (zatenVar(pk)) { toast('Bu paket projede var'); return; }
    mut('Mağaza paketi', () => {
      if (pk.karakter && S.characters && !S.characters[pk.karakter.id]) {
        S.characters[pk.karakter.id] = JSON.parse(JSON.stringify(pk.karakter));
      }
      pk.varliklar.forEach(v => {
        if ((S.assets || []).some(a => a.name === v.name && a.scope === 'proje')) return;
        S.assets.unshift({
          id: nid('a'), scope: 'proje',
          folder: (S.folders && S.folders.proje && S.folders.proje[0]) || null,
          origin: 'magaza', from: 'magaza:' + pk.id, isNew: true,
          ...JSON.parse(JSON.stringify(v)),
        });
      });
    });
    toast(pk.ad + ' projeye eklendi: ' + pk.varliklar.length + ' varlık');
  };
  /* paneller2'deki eski çevrimdışı eylemini aynı işe bağla (panel yeniden çizilmeden önce de çalışsın) */
  A.p2StoreOffline = A.yayimStoreAdd;

  function magazaDuzenle() {
    const panel = document.querySelector('[data-dk-panel="magaza"]');
    if (!panel) return;
    const off = panel.querySelector('.p2-offline span');
    if (off && !off.dataset.yayim) {
      off.dataset.yayim = '1';
      off.textContent = 'Mağaza paketleri örnektir; Projeye ekle projeye gerçek varlık ekler.';
    }
    panel.querySelectorAll('.p2-mcard').forEach((card, idx) => {
      const btn = card.querySelector('[data-a="p2StoreOffline"],[data-a="yayimStoreAdd"]');
      if (!btn) return;
      const pk = PAKETLER.find(p => card.textContent.includes(p.ad)) || PAKETLER[idx];
      if (!pk) return;
      const varMi = zatenVar(pk);
      btn.dataset.a = 'yayimStoreAdd';
      btn.dataset.pack = pk.id;
      btn.dataset.tur = pk.id === 'pk1' ? 'magaza-projeye-ekle-ilk' : 'magaza-projeye-ekle';
      btn.disabled = varMi;
      btn.style.opacity = varMi ? '.55' : '1';
      const html = ic(varMi ? 'check' : 'plus', 12) + (varMi ? 'Projede var' : 'Projeye ekle');
      if (btn.innerHTML !== html) btn.innerHTML = html;
    });
  }
  const gozcu = new MutationObserver(() => {
    if (gozcu._calisiyor) return;
    gozcu._calisiyor = true;
    requestAnimationFrame(() => {
      gozcu._calisiyor = false;
      try { magazaDuzenle(); } catch (e) { }
    });
  });
  gozcu.observe(document.body, { childList: true, subtree: true });

  window.ROWL_YAYIM = { ayar: yayinAyar, webLink, kareDesen, paketler: PAKETLER };
})();
