/* Hesap, yapay zekâ yardımcısı ve çok dilli çeviri (B6) — ek-hesap.
   Sözleşme: _referans/GENISLEME-SOZLESME.md
   Hesap/Premium/bulut kayıt, gerçek yapay zekâ sağlayıcısı ve MCP prototipte
   benzetime dayanır; çeviri ve reklam/satın alma bloğu oyun içinde gerçekten çalışır. */
(function () {
  const R = window.ROWL || (window.ROWL = {});
  const LS_HESAP = 'rowl-hesap-v1';
  const LS_SAGLAYICI = 'rowl-yz-saglayici-v1';
  const LS_SOHBET = 'rowl-yardimci-sohbet-v1';

  /* ---------- küçük yardımcılar ---------- */
  function lsOku(key, def) {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? def : v; } catch (e) { return def; }
  }
  function lsYaz(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { } }
  const metin = v => String(v ?? '');

  function diller() {
    if (!S.project || typeof S.project !== 'object') S.project = { name: 'Rowl oyunu' };
    if (!Array.isArray(S.project.diller) || !S.project.diller.length) S.project.diller = [{ code: 'en', ad: 'English' }, { code: 'de', ad: 'Deutsch' }];
    if (!S.project.diller.some(d => d && d.code === 'en')) S.project.diller.unshift({ code: 'en', ad: 'English' });
    return S.project.diller;
  }
  const dilAdi = code => (diller().find(d => d.code === code)?.ad) || code || 'Türkçe';
  function dilVarlik() {
    if (!S.project || typeof S.project !== 'object') S.project = { name: 'Rowl oyunu' };
    if (!S.project.dilVarlik || typeof S.project.dilVarlik !== 'object') S.project.dilVarlik = {};
    return S.project.dilVarlik;
  }
  function tarayiciDili() {
    try {
      const sd = (navigator.language || '').split('-')[0].toLowerCase();
      if (sd && sd !== 'tr' && diller().some(d => d.code === sd)) return sd;
    } catch (e) { }
    return 'tr';
  }
  function dilSecili(OY) {
    try { if (OY?.tercih && OY.tercih.dil) return OY.tercih.dil; } catch (e) { }
    try { if (typeof OY !== 'undefined' && OY?.tercih?.dil) return OY.tercih.dil; } catch (e) { }
    if (window._rowlDil) return window._rowlDil;
    const t = lsOku('rowl-oyuncu-tercih', null);
    if (t && t.dil) return t.dil;
    return tarayiciDili();
  }
  function sahteMetin(t) {
    const s = metin(t).trim();
    return s ? `${s} ${'⋯'.repeat(6)} [uzatılmış yerel ayar]` : `${'⋯'.repeat(10)} [sahte yerel ayar]`;
  }
  function entriesForKey(key) {
    if (!S.translations || typeof S.translations !== 'object') S.translations = {};
    if (!S.translations[key] || typeof S.translations[key] !== 'object') S.translations[key] = { en: '', status: 'incelenecek' };
    return S.translations[key];
  }
  function entryDeger(entry, code) {
    if (!entry) return '';
    if (code === 'en') return entry.en || '';
    return entry[code] || '';
  }
  function keyBul(b) {
    if (!b || typeof b !== 'object') return null;
    if (b._ceviriKey) return b._ceviriKey;
    if (b.key && typeof b.key === 'string' && b.key.includes('.')) return b.key;
    if (b.t === 'baslik' && b.sid) return b.sid + '.baslik';
    const id = b.id;
    if (id) {
      for (const [sid, sc] of Object.entries(S.scenes || {})) {
        if ((sc.blocks || []).some(x => x.id === id)) {
          let k = sid + '.' + id;
          if (b._i != null) k += '.' + (+b._i + 1);
          return k;
        }
      }
    }
    return null;
  }

  /* ---------- veri: normalize + örnek ---------- */
  R.kanca && R.kanca('normalize', (S_) => {
    if (!S_ || typeof S_ !== 'object') return;
    if (!S_.project || typeof S_.project !== 'object') S_.project = { name: 'Rowl oyunu' };
    if (!Array.isArray(S_.project.diller) || !S_.project.diller.length) S_.project.diller = [{ code: 'en', ad: 'English' }, { code: 'de', ad: 'Deutsch' }];
    if (!S_.project.diller.some(d => d && d.code === 'en')) S_.project.diller.unshift({ code: 'en', ad: 'English' });
    if (!S_.project.dilVarlik || typeof S_.project.dilVarlik !== 'object') S_.project.dilVarlik = {};
    if (!S_.translations || typeof S_.translations !== 'object') S_.translations = {};
    for (const e of Object.values(S_.translations)) {
      if (e && typeof e === 'object' && !e.status) e.status = 'incelenecek';
    }
  });

  R.kanca && R.kanca('ornek', (S_) => {
    if (!S_ || typeof S_ !== 'object') return;
    if (!S_.project || typeof S_.project !== 'object') S_.project = { name: 'Fener Kulesi' };
    if (!Array.isArray(S_.project.diller) || !S_.project.diller.length) S_.project.diller = [{ code: 'en', ad: 'English' }, { code: 'de', ad: 'Deutsch' }];
    if (!S_.translations || typeof S_.translations !== 'object') S_.translations = {};
    // Almanca örnek satırlar: Oyna'da dil Deutsch seçilince görünür.
    const de = {
      's1.b1': 'Der Wind rüttelt an den Fenstern. Unten schlagen die Wellen gegen die Felsen.',
      's1.b3': 'Was sollen wir tun?',
      's2.baslik': 'Lampenstube',
    };
    for (const [k, v] of Object.entries(de)) {
      if (!S_.translations[k] || typeof S_.translations[k] !== 'object') S_.translations[k] = { en: '', status: 'incelenecek' };
      if (!S_.translations[k].de) S_.translations[k].de = v;
    }
    // Dile özel görsel örneği: Almanca'da s1 için farklı arka plan.
    if (!S_.project.dilVarlik || typeof S_.project.dilVarlik !== 'object') S_.project.dilVarlik = {};
    if (!S_.project.dilVarlik.de) S_.project.dilVarlik.de = {};
    if (!S_.project.dilVarlik.de.s1 && Array.isArray(S_.assets) && S_.assets.some(a => a.id === 'a3')) S_.project.dilVarlik.de.s1 = { gorsel: 'a3', ses: '' };
    // Örnek reklam bloğu: s7 sonuna ödüllü reklam (ipucu değişkeni).
    if (!Array.isArray(S_.vars)) S_.vars = [];
    if (!S_.vars.some(v => v.id === 'ipucu')) S_.vars.push({ id: 'ipucu', name: 'İpucu hakkı', v: 0 });
    const s7 = S_.scenes?.s7;
    if (s7 && Array.isArray(s7.blocks) && !s7.blocks.some(b => b.t === 'odeme-reklam')) {
      const blok20 = { id: 'b20', t: 'odeme-reklam', tur: 'reklam', baslik: 'Kısa bir ara', urun: '', fiyat: '', odulDegisken: 'ipucu', odulMiktar: 1, siklik: 1 };
      const atlIdx = s7.blocks.findIndex(b => b.t === 'jump');
      if (atlIdx >= 0) s7.blocks.splice(atlIdx, 0, blok20);
      else s7.blocks.push(blok20);
    }
  });

  /* ---------- çeviri kancası (OY-58): A1 çağırır ---------- */
  R.kanca && R.kanca('ceviri', (b, dil) => {
    if (!b || typeof b !== 'object') return null;
    const d = (typeof dil === 'string' && dil) ? dil : dilSecili();
    if (d === 'tr') return null;
    if (d === 'sahte') return sahteMetin(b.text || '');
    const key = keyBul(b);
    if (!key) return null;
    const v = entryDeger(S.translations?.[key], d);
    return v && v.trim() ? v : null; // boşsa ana dil gösterilir
  });

  /* Dile özel görsel: katman kancası; dile özel ses: sahne girişinde elden çal (benzetim). */
  R.kanca && R.kanca('katman', (OY) => {
    try {
      const dil = dilSecili(OY);
      if (!dil || dil === 'tr' || dil === 'sahte') return null;
      const sid = OY?.st?.sid;
      const v = dilVarlik()?.[dil]?.[sid];
      const asset = v?.gorsel && (S.assets || []).find(a => a.id === v.gorsel);
      if (!asset) return null;
      const inner = asset.url
        ? `<img src="${esc(asset.url)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`
        : (asset.art && typeof ART !== 'undefined' ? ART.scene(asset.art) : '');
      if (!inner) return null;
      return { alt: `<div style="position:absolute;inset:0;overflow:hidden;pointer-events:none" data-tur="oyun-dil-gorsel">${inner}</div>` };
    } catch (e) { return null; }
  });
  R.kanca && R.kanca('sahneGiris', (sid, OY) => {
    try {
      const dil = dilSecili(OY);
      if (!dil || dil === 'tr' || dil === 'sahte') return;
      const v = dilVarlik()?.[dil]?.[sid];
      if (v?.ses && R.ses && typeof R.ses.cal === 'function') R.ses.cal(v.ses, 'muzik');
    } catch (e) { }
  });

  /* Sahne denetçisi: dile özel görsel/ses alanları */
  let bhDilVarlikDil = 'de';
  R.kanca && R.kanca('sahneDenetci', (sid) => {
    const dillerList = diller().filter(d => d.code !== 'en');
    const dil = dillerList.some(d => d.code === bhDilVarlikDil) ? bhDilVarlikDil : (dillerList[0]?.code || 'de');
    bhDilVarlikDil = dil;
    const cur = dilVarlik()?.[dil]?.[sid] || { gorsel: '', ses: '' };
    const gorseller = (S.assets || []).filter(a => ['bg', 'char'].includes(a.kind));
    const sesler = (S.assets || []).filter(a => ['music', 'sound'].includes(a.kind));
    const opt = (list, val) => list.map(a => `<option value="${a.id}" ${a.id === val ? 'selected' : ''}>${esc(a.name)}</option>`).join('');
    return `<div class="bh-kart" data-tur="dil-varlik-karti">
      <div class="bh-satir"><span style="font-weight:600;font-size:12.5px">Dil görseli ve sesi</span><span class="cap">bu sahne</span></div>
      <label style="display:block"><span class="lab">Dil</span><select class="field" data-tur="dil-varlik-dil" onchange="BH.dilVarlikDilSet(this.value)" aria-label="Dil">${dillerList.map(d => `<option value="${d.code}" ${d.code === dil ? 'selected' : ''}>${esc(d.ad)} (${esc(d.code)})</option>`).join('')}</select></label>
      <label style="display:block;margin-top:8px"><span class="lab">Görsel</span><select class="field" data-tur="dil-varlik-gorsel" aria-label="Dile özel görsel"><option value="">Sahne arka planı</option>${opt(gorseller, cur.gorsel)}</select></label>
      <label style="display:block;margin-top:8px"><span class="lab">Ses</span><select class="field" data-tur="dil-varlik-ses" aria-label="Dile özel ses"><option value="">Sahne sesi</option>${opt(sesler, cur.ses)}</select></label>
      <div style="margin-top:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        <button class="b sec" data-a="bhDilVarlikKaydet" data-sid="${esc(sid)}" data-tur="dil-varlik-kaydet">${ic('check', 13)}Kaydet</button>
        <span class="cap">Oyunda o dil seçiliyken uygulanır.</span>
      </div>
    </div>`;
  });
  A.bhDilVarlikKaydet = (el) => {
    const sid = el.dataset.sid;
    const kart = el.closest('[data-tur="dil-varlik-karti"]');
    const dil = bhDilVarlikDil;
    const gorsel = kart?.querySelector('[data-tur="dil-varlik-gorsel"]')?.value || '';
    const ses = kart?.querySelector('[data-tur="dil-varlik-ses"]')?.value || '';
    mut('Dile özel görsel/ses', () => {
      const dv = dilVarlik();
      if (!dv[dil]) dv[dil] = {};
      if (gorsel || ses) dv[dil][sid] = { gorsel, ses };
      else delete dv[dil][sid];
    });
    toast(`${dilAdi(dil)} için bu sahnenin görseli/sesi güncellendi`);
  };

  /* Oyna Ayarlar: dil seçimi satırı */
  R.kanca && R.kanca('oyunAyar', (OY) => {
    const dil = dilSecili(OY);
    const opts = [`<option value="tr" ${dil === 'tr' ? 'selected' : ''}>Türkçe (kaynak)</option>`]
      .concat(diller().map(d => `<option value="${esc(d.code)}" ${dil === d.code ? 'selected' : ''}>${esc(d.ad)}</option>`))
      .concat(`<option value="sahte" ${dil === 'sahte' ? 'selected' : ''}>Sahte yerel ayar (uzatılmış)</option>`);
    return `<div class="oy-set-row" data-tur="oyun-dili-satir"><span>Dil</span><select class="bh-oy-dil" data-tur="oyun-dili" onchange="BH.oyunDil(this.value)" aria-label="Oyun dili">${opts.join('')}</select></div>`;
  });
  window.BH = window.BH || {};
  BH.oyunDil = (v) => {
    window._rowlDil = v;
    try {
      const t = lsOku('rowl-oyuncu-tercih', {}) || {};
      t.dil = v;
      lsYaz('rowl-oyuncu-tercih', t);
    } catch (e) { }
    try { if (typeof OY !== 'undefined' && OY) { OY.tercih = OY.tercih || {}; OY.tercih.dil = v; if (OY.draw) OY.draw(false); } } catch (e) { }
    toast(v === 'tr' ? 'Dil: Türkçe' : `Dil: ${v === 'sahte' ? 'Sahte yerel ayar' : dilAdi(v)}`);
  };
  BH.dilVarlikDilSet = (v) => { bhDilVarlikDil = v; try { render(); } catch (e) { } };

  /* ---------- Hesap sekmesi (EK-27/28/22) ---------- */
  function hesapState() {
    const h = lsOku(LS_HESAP, null);
    return (h && typeof h === 'object') ? h : { bulutIstek: false };
  }
  function hesapHtml() {
    const h = hesapState();
    return `<div style="font-weight:600;font-size:14px;margin-bottom:6px">Hesap</div>
      <div class="bh-kart" data-tur="hesap-durum">
        <div class="bh-satir"><span style="font-weight:600">Giriş durumu</span><span class="bh-rozet">Giriş yapılmadı</span></div>
        <p class="cap" style="margin:6px 0 0">Hesap ve çevrim içi hizmetler ilk çıkışta yok; çıkıştan sonra gelecek. Kayıtların yerel olarak çalışmaya devam eder.</p>
        <label style="display:block;margin-top:10px"><span class="lab">E-posta</span><input class="field" data-tur="hesap-eposta" type="email" placeholder="ornek@eposta.com" autocomplete="off"></label>
        <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
          <button class="b pri" data-a="bhHesapGiris" data-tur="hesap-giris">${ic('person', 13)}Giriş yap</button>
          <button class="b sec" data-a="bhHesapGiris">Hesap aç</button>
        </div>
        <div class="cap" style="margin-top:8px">Kayıt kimliği (save_id): <span class="num">—</span> · ilk çıkışta yok</div>
        <div class="cap" data-tur="save-id">Bu cihazda save_id tutulmaz; ileride hesapla birlikte gelecek.</div>
      </div>
      <div class="bh-kart" data-tur="premium-karti" style="margin-top:10px">
        <div class="bh-satir"><span style="font-weight:600">Destekçi ve Premium</span><span class="bh-rozet">İlk çıkışta yok</span></div>
        <p class="cap" style="margin:6px 0 0"><b>Destekçi:</b> İsteğe bağlı destek sürümü; işlev kilidi yok, motor ve editör her zaman ücretsiz.<br>
        <b>Premium:</b> Bulutta çalışan sistemler için (bulut kayıt, bulut derleme, hazır reklam yönetimi gibi). Fiyat ve içerik ilk çıkıştan sonra netleşecek.</p>
        <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
          <button class="b sec" data-a="bhPremium" data-tur="destekci-hakkinda">${ic('store', 13)}Destekçi hakkında</button>
          <button class="b sec" data-a="bhPremium">${ic('save', 13)}Premium hakkında</button>
        </div>
      </div>
      <div class="bh-kart" data-tur="bulut-kayit-durumu" style="margin-top:10px">
        <div class="bh-satir"><span style="font-weight:600">Bulut kayıt</span><span class="bh-rozet">${h.bulutIstek ? 'İstek kaydedildi (benzetim)' : 'Kapalı'}</span></div>
        <p class="cap" style="margin:6px 0 0">Bağlı hesap olmadığı için bulut kayıt kapalı. Kayıtların yalnız bu tarayıcıda (yerel) tutulur.</p>
        <div style="margin-top:10px"><button class="b sec" data-a="bhBulut" ${h.bulutIstek ? 'disabled' : ''}>${ic('save', 13)}${h.bulutIstek ? 'Bulut kayıt isteği kaydedildi' : 'Bulut kaydını açmak istiyorum'}</button></div>
      </div>
      <p class="bh-benzetim">Prototipte benzetim: Hesap ekranı yalnız görünür; giriş yapılmaz, hiçbir bilgi gönderilmez veya saklanmaz.</p>`;
  }
  A.bhHesapGiris = () => toast('Prototipte giriş yok: hesap ilk çıkışta gelmiyor (benzetim)');
  A.bhPremium = () => toast('Destekçi/Premium ilk çıkışta yok; ayrıntılar sonra (benzetim)');
  A.bhBulut = () => {
    const h = hesapState(); h.bulutIstek = true; lsYaz(LS_HESAP, h);
    toast('Bulut kayıt isteği kaydedildi (benzetim); hesap yok, kayıt yerel sürer');
    ayarYenile();
  };
  function ayarYenile() {
    const pane = document.querySelector('.p3-set-pane');
    if (!pane) return;
    const id = document.querySelector('[data-es-tab].on')?.dataset.esTab;
    if (id === 'hesap') pane.innerHTML = hesapHtml();
    else if (id === 'yapay-zeka-ayar') pane.innerHTML = yzHtml();
  }

  /* ---------- Kendi yapay zekânı bağla (EK-34/35) ---------- */
  function saglayicilar() {
    const s = lsOku(LS_SAGLAYICI, null);
    if (Array.isArray(s) && s.length) return s;
    return [
      { ad: 'Kendi yapay zekâm (API)', ucp: '', model: '' },
      { ad: 'Yerel model (Ollama)', ucp: 'http://localhost:11434', model: '' },
    ];
  }
  function yzHtml() {
    const list = saglayicilar();
    return `<div style="font-weight:600;font-size:14px;margin-bottom:6px">Yapay zekâ</div>
      <p class="cap" style="margin:0 0 10px">Kendi hesabını veya yerel modelini bağlayabilirsin. Sağlayıcı satırları bu cihazda tutulur; anahtar alanı prototipte devre dışıdır ve kaydedilmez.</p>
      <div data-tur="yz-saglayici-listesi" style="display:flex;flex-direction:column;gap:10px">
      ${list.map((p, i) => `<div class="bh-kart">
        <div class="bh-satir"><span class="cap">Sağlayıcı ${i + 1}</span><button class="b ghost" style="height:26px" data-a="bhYzSil" data-i="${i}" aria-label="Sağlayıcıyı sil">${ic('trash', 12)}Sil</button></div>
        <label style="display:block;margin-top:6px"><span class="lab">Ad</span><input class="field" value="${esc(p.ad || '')}" oninput="BH.yzAlan(${i},'ad',this.value)" aria-label="Sağlayıcı adı"></label>
        <label style="display:block;margin-top:8px"><span class="lab">Uç nokta</span><input class="field" value="${esc(p.ucp || '')}" placeholder="https://…" oninput="BH.yzAlan(${i},'ucp',this.value)" aria-label="Uç nokta"></label>
        <label style="display:block;margin-top:8px"><span class="lab">Model</span><input class="field" value="${esc(p.model || '')}" placeholder="model adı" oninput="BH.yzAlan(${i},'model',this.value)" aria-label="Model"></label>
      </div>`).join('')}
      </div>
      <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">
        <button class="b sec" data-a="bhYzEkle" data-tur="yz-saglayici-ekle">${ic('plus', 13)}Sağlayıcı ekle</button>
      </div>
      <div class="bh-kart" style="margin-top:12px">
        <div class="bh-satir"><span style="font-weight:600;font-size:12.5px">API anahtarı</span><span class="bh-rozet">Devre dışı</span></div>
        <input class="field" data-tur="yz-anahtar" type="password" value="" placeholder="•••••••• (prototipte devre dışı)" disabled style="margin-top:8px" aria-label="API anahtarı">
        <p class="cap" style="margin:6px 0 0">Gerçek sürümde anahtar işletim sisteminin güvenli deposunda tutulur. Prototipte yazılmaz, kaydedilmez, gönderilmez.</p>
      </div>
      <div class="bh-kart" data-tur="mcp-durumu" style="margin-top:10px">
        <div class="bh-satir"><span style="font-weight:600;font-size:12.5px">MCP sunucusu</span><span class="bh-rozet">Kapalı</span></div>
        <p class="cap" style="margin:6px 0 0">Dış ajanların projeyi okuyup değiştirmesi için MCP sunucusu ilk çıkışta kapalı/gizli; ayrı güncellemeyle gelecek.</p>
      </div>
      <p class="bh-benzetim">Prototipte benzetim: Sağlayıcı satırları kaydedilir ama hiçbir yapay zekâ çağrısı yapılmaz; Yardımcı paneli yerel kurallarla yanıt verir.</p>`;
  }
  BH.yzAlan = (i, alan, v) => {
    const list = saglayicilar();
    if (list[i]) { list[i][alan] = v; lsYaz(LS_SAGLAYICI, list); }
  };
  A.bhYzEkle = () => {
    const list = saglayicilar();
    list.push({ ad: 'Yeni sağlayıcı', ucp: '', model: '' });
    lsYaz(LS_SAGLAYICI, list);
    ayarYenile();
    toast('Sağlayıcı satırı eklendi (yerel kaydedildi)');
  };
  A.bhYzSil = (el) => {
    const list = saglayicilar();
    list.splice(+el.dataset.i, 1);
    lsYaz(LS_SAGLAYICI, list.length ? list : [{ ad: 'Kendi yapay zekâm (API)', ucp: '', model: '' }]);
    ayarYenile();
    toast('Sağlayıcı satırı silindi');
  };

  R.kanca && R.kanca('editorAyar', () => ([
    { id: 'hesap', ad: 'Hesap', ikon: 'person', html: () => hesapHtml() },
    { id: 'yapay-zeka-ayar', ad: 'Yapay zekâ', ikon: 'sliders', html: () => yzHtml() },
  ]));

  /* ---------- Sorun bildir (EK-26) ---------- */
  function sistemBilgisi() {
    const satirlar = [
      `Rowl prototipi (web)`,
      `Tarayıcı: ${navigator.userAgent || 'bilinmiyor'}`,
      `Ekran: ${window.innerWidth}×${window.innerHeight}`,
      `Proje: ${S.project?.name || '—'}`,
      `Sahne: ${Object.keys(S.scenes || {}).length} · Karakter: ${Object.keys(S.characters || {}).length}`,
      `Dil: ${navigator.language || '—'} · Tarih: ${new Date().toLocaleString('tr-TR')}`,
    ];
    return satirlar.join('\n');
  }
  let sorunTimer = null;
  function sorunAc() {
    document.querySelector('#bh-sorun')?.remove();
    const w = document.createElement('div');
    w.className = 'scrim'; w.id = 'bh-sorun';
    w.innerHTML = `<div class="fl dlgw bh-sorun-dlg" role="dialog" aria-labelledby="bh-sorun-t">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <div id="bh-sorun-t" style="font-size:15px;font-weight:600">Sorun bildir</div>
        <button class="ib" data-x="0" aria-label="Kapat">${ic('close', 14)}</button>
      </div>
      <div class="bh-sorun-govde">
        <label style="display:block"><span class="lab">Konu</span>
          <select class="field" id="bh-sorun-konu" aria-label="Konu"><option>Hata</option><option>Sorun</option><option>Öneri</option><option>Diğer</option></select></label>
        <label style="display:block;margin-top:10px"><span class="lab">Ne oldu?</span>
          <textarea class="field bh-sorun-ta" id="bh-sorun-aciklama" data-tur="sorun-aciklama" placeholder="Sorunu kısaca anlat…"></textarea></label>
        <label style="display:block;margin-top:10px"><span class="lab">E-posta (isteğe bağlı)</span>
          <input class="field" id="bh-sorun-eposta" data-tur="sorun-eposta" type="email" placeholder="cevap için; yoksa boş bırak"></label>
        <label style="display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;font-size:12.5px;color:var(--t2)">
          <input type="checkbox" id="bh-sorun-sistem" data-tur="sorun-sistem-onayi" checked> Sistem bilgisini ekle
        </label>
        <pre class="bh-sistem" data-tur="sorun-sistem-bilgisi" id="bh-sorun-oniz">${esc(sistemBilgisi())}</pre>
        <div class="bh-sorun-sonuc" id="bh-sorun-sonuc" role="status"></div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
        <button class="b ghost" data-x="0">Vazgeç</button>
        <button class="b pri" id="bh-sorun-gonder" data-tur="sorun-gonder" data-a="bhSorunGonder">Gönder</button>
      </div>
      <p class="bh-benzetim">Prototipte benzetim: Bildirim hiçbir yere gitmez; gönderim burada biter.</p>
    </div>`;
    const govdeOniz = w.querySelector('#bh-sorun-oniz');
    const onay = w.querySelector('#bh-sorun-sistem');
    onay.onchange = () => { if (govdeOniz) govdeOniz.style.display = onay.checked ? '' : 'none'; };
    const kapat = () => { clearTimeout(sorunTimer); w.remove(); document.removeEventListener('keydown', tus, true); };
    const tus = (e) => { if (e.key === 'Escape') { e.preventDefault(); kapat(); } };
    w.onclick = (e) => {
      if (e.target === w || e.target.closest('[data-x]')) kapat();
    };
    document.addEventListener('keydown', tus, true);
    document.body.append(w);
    setTimeout(() => w.querySelector('#bh-sorun-aciklama')?.focus(), 30);
  }
  A.bhSorunAc = () => sorunAc();
  A.bhSorunGonder = (el) => {
    const aciklama = document.querySelector('#bh-sorun-aciklama')?.value.trim() || '';
    const sonuc = document.querySelector('#bh-sorun-sonuc');
    if (!aciklama) {
      if (sonuc) { sonuc.className = 'bh-sorun-sonuc hata'; sonuc.textContent = 'Önce sorunu kısaca yaz.'; }
      document.querySelector('#bh-sorun-aciklama')?.focus();
      return;
    }
    el.disabled = true; el.textContent = 'Gönderiliyor…';
    clearTimeout(sorunTimer);
    sorunTimer = setTimeout(() => {
      const kod = 'BH-' + Math.floor(1000 + Math.random() * 9000);
      const kayit = lsOku('rowl-sorunlar-v1', []);
      kayit.unshift({ kod, konu: document.querySelector('#bh-sorun-konu')?.value || '', tarih: new Date().toISOString() });
      lsYaz('rowl-sorunlar-v1', kayit.slice(0, 20));
      const b = document.querySelector('#bh-sorun-gonder');
      if (b) { b.disabled = false; b.textContent = 'Gönder'; }
      if (sonuc) { sonuc.className = 'bh-sorun-sonuc tamam'; sonuc.textContent = `Alındı (benzetim). Bildirim kodu: ${kod}`; }
      toast(`Sorun bildirimi alındı (benzetim): ${kod}`);
    }, 900);
  };
  // Yardım paneline "Sorun bildir" düğmesi ekle (paneller3'e dokunmadan).
  let yardimGozenleTimer = null;
  function yardimDugmesiEkle() {
    const host = document.querySelector('[data-dk-panel="yardim"] .p2-scroll') || document.querySelector('[data-dk-panel="yardim"]');
    if (!host || host.querySelector('[data-bh-sorun-ac]')) return;
    const b = document.createElement('button');
    b.className = 'p2-row';
    b.setAttribute('data-a', 'bhSorunAc');
    b.setAttribute('data-tur', 'sorun-bildir-ac');
    b.setAttribute('data-bh-sorun-ac', '1');
    b.innerHTML = `${ic('warn', 14, 'var(--t3)')}<span style="flex:1;text-align:left">Sorun bildir</span><span class="cap">Form</span>`;
    host.appendChild(b);
  }
  try {
    const mo = new MutationObserver(() => {
      clearTimeout(yardimGozenleTimer);
      yardimGozenleTimer = setTimeout(yardimDugmesiEkle, 200);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(yardimDugmesiEkle, 600);
  } catch (e) { }

  /* ---------- Oyuncu analitiği paneli (EK-31, örnek veri) ---------- */
  function tohumHash(s) {
    let h = 7;
    for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    return h;
  }
  function analitikVeri() {
    const secimler = [];
    for (const [sid, sc] of Object.entries(S.scenes || {})) {
      (sc.blocks || []).forEach(b => {
        if (b.t !== 'choice' || !(b.options || []).length) return;
        const agirlik = b.options.map((o, i) => 25 + (tohumHash(b.id + i + (o.text || '')) % 55));
        const toplam = agirlik.reduce((a, x) => a + x, 0) || 1;
        let yuvarlanan = b.options.map((o, i) => ({ ad: o.text || `Seçenek ${i + 1}`, pct: Math.round(agirlik[i] / toplam * 100) }));
        const fark = 100 - yuvarlanan.reduce((a, x) => a + x.pct, 0);
        if (yuvarlanan[0]) yuvarlanan[0].pct += fark;
        secimler.push({ sahne: sc.title || sid, bid: b.id, secenekler: yuvarlanan });
      });
    }
    const bolumler = (Array.isArray(S.chapters) ? S.chapters : []).map((c, i) => {
      // Örnek bırakma: ilk bölümde %100'e en yakın başlama, sonra azalma.
      const baslama = i === 0 ? 100 : Math.max(18, 82 - i * 23 - (tohumHash(c.id || c.name) % 11));
      return { ad: c.name || `Bölüm ${i + 1}`, sahne: (c.scenes || []).length, baslama, birakma: 100 - baslama };
    });
    return { secimler: secimler.slice(0, 6), bolumler };
  }
  R.panel && R.panel({
    id: 'analitik',
    ad: 'Oyuncu analitiği',
    ikon: 'speed',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const v = analitikVeri();
      const secHtml = v.secimler.length ? v.secimler.map(s => `<div class="bh-kart" style="margin-bottom:8px">
        <div style="font-weight:600;font-size:12.5px">${esc(s.sahne)} <span class="cap">seçimi</span></div>
        ${s.secenekler.map(o => `<div class="bh-oran-satir"><span class="bh-oran-ad" title="${esc(o.ad)}">${esc(o.ad)}</span><span class="bh-cubuk"><i style="width:${Math.max(0, Math.min(100, o.pct))}%"></i></span><span class="num">%${o.pct}</span></div>`).join('')}
      </div>`).join('') : '<p class="cap">Projede seçim bloğu yok.</p>';
      const bolHtml = v.bolumler.length ? v.bolumler.map((b, i) => `<div class="bh-oran-satir"><span class="bh-oran-ad">${esc(b.ad)} <span class="cap">(${b.sahne} sahne)</span></span><span class="bh-cubuk"><i style="width:${b.baslama}%"></i></span><span class="num">%${b.baslama}</span></div>
        <div class="cap" style="margin:-2px 0 6px 0">${i === 0 ? 'Başlayanların oranı' : 'Önceki bölümü bitirenlerin oranı'} · bırakma örneği %${b.birakma}</div>`).join('') : '<p class="cap">Bölüm bulunamadı.</p>';
      return `<div class="p2-wrap" data-tur="analitik-panel">
        <div class="p2-bar"><span style="font-weight:600">Oyuncu analitiği</span><span style="flex:1"></span><span class="cap">Örnek veri</span></div>
        <div class="p2-scroll">
          <div data-tur="analitik-secim-orani"><div class="bh-ana-h">Seçim oranları</div>${secHtml}</div>
          <div data-tur="analitik-bolum-birakma" style="margin-top:12px"><div class="bh-ana-h">Bölüm bırakma (örnek)</div>${bolHtml}</div>
          <p class="bh-benzetim">Prototipte benzetim: Gerçek oyuncu verisi yoktur; oranlar örnek olarak üretilir. Projede seçimler değiştikçe liste güncellenir.</p>
        </div>
      </div>`;
    },
  });

  /* ---------- Yapay zekâ yardımcısı paneli (HK-21, yerel kurallar) ---------- */
  function sohbetKey() { return LS_SOHBET + ':' + (S.project?.name || 'proje'); }
  function sohbetYukle() {
    const m = lsOku(sohbetKey(), null);
    if (Array.isArray(m) && m.length) return m;
    return [{ rol: 'asistan', metin: 'Merhaba. Bana bir sahneyi özetletebilir, bu satıra seçenek önertebilir, yazım denetimi yaptırabilir ya da akışta sorun buldurabilirsin. Yanıtlar projeden yerel kurallarla üretilir.' }];
  }
  let bhSohbet = null;
  function sohbet() {
    if (!bhSohbet) bhSohbet = sohbetYukle();
    return bhSohbet;
  }
  function sohbetKaydet() { lsYaz(sohbetKey(), sohbet().slice(-40)); }
  function yardimciMesajEkle(rol, metin, uygula) {
    const m = { rol, metin: String(metin ?? ''), uygula: uygula || null };
    sohbet().push(m);
    sohbetKaydet();
    try { DOCK?.refresh?.(['yardimci']); } catch (e) { }
    setTimeout(() => { document.querySelector('[data-dk-panel="yardimci"] .p2-scroll')?.scrollTo({ top: 99999 }); }, 30);
    return m;
  }

  function sahneOzeti(sid) {
    const sc = S.scenes?.[sid];
    if (!sc) return 'Önce bir sahne seç, sonra “Bu sahneyi özetle” de.';
    const satirlar = (sc.blocks || []).filter(b => b.t === 'line' || b.t === 'narr');
    const konusmalar = satirlar.filter(b => b.t === 'line');
    const kisiler = [...new Set(konusmalar.map(b => S.characters?.[b.who]?.name).filter(Boolean))];
    const secimler = (sc.blocks || []).filter(b => b.t === 'choice');
    const secMetin = secimler.map(b => (b.options || []).map(o => o.text).filter(Boolean).join(' / ')).filter(Boolean);
    const bolum = (S.chapters || []).find(c => (c.scenes || []).includes(sid))?.name || 'bölümsüz';
    return [
      `“${sc.title}” (${bolum}): ${satirlar.length} satır, ${konusmalar.length} konuşma, ${secimler.length} seçim bloğu.`,
      kisiler.length ? `Konuşanlar: ${kisiler.join(', ')}.` : 'Bu sahnede konuşan karakter yok.',
      secMetin.length ? `Seçenekler: ${secMetin.join('; ')}.` : 'Seçim yok; sahne düz anlatımla ilerliyor.',
    ].join('\n');
  }
  function secenekOner(b) {
    const t = String(b?.text || '').toLocaleLowerCase('tr');
    if (t.includes('?')) return ['Önce etrafı incele', 'Kısa ve net yanıt ver', 'Bir soru daha sor'];
    if (/tehlike|korku|kaç|dur|bekle/.test(t)) return ['Yavaşla, etrafı dinle', 'Risk alıp ilerle', 'Geri çekil'];
    if (/nere|kim|nasıl|ne yap/.test(t)) return ['Önce etrafı incele', 'Doğrudan ilerle', 'Kısa bir soru daha sor'];
    return ['Etrafı incele', 'İlerlemeye devam et', 'Bekle, gözlemle'];
  }
  const YAZIM_SOZLUK = [
    ['birşey', 'bir şey'], ['yanlız', 'yalnız'], ['herkez', 'herkes'], ['yapıcaz', 'yapacağız'],
    ['gelicek', 'gelecek'], ['değilmi', 'değil mi'], ['şöför', 'şoför'], ['süpriz', 'sürpriz'],
  ];
  function yazimDenetimi() {
    const sorunlar = [], duzeltmeler = [];
    for (const [sid, sc] of Object.entries(S.scenes || {})) {
      for (const b of (sc.blocks || [])) {
        if (!['line', 'narr'].includes(b.t) || typeof b.text !== 'string' || !b.text) continue;
        const sahneAd = sc.title || sid;
        const alt = b.text.toLocaleLowerCase('tr');
        for (const [yanlis, dogru] of YAZIM_SOZLUK) {
          if (yanlis !== dogru && alt.includes(yanlis)) {
            sorunlar.push(`“${sahneAd}”: “${yanlis}” yerine “${dogru}” yazın.`);
            duzeltmeler.push({ bid: b.id, eski: yanlis, yeni: dogru });
          }
        }
        if (/ {2,}/.test(b.text)) {
          sorunlar.push(`“${sahneAd}”: çift boşluk var.`);
          duzeltmeler.push({ bid: b.id, eski: '  ', yeni: ' ', hepsi: true });
        }
        if (b.text !== b.text.trim()) sorunlar.push(`“${sahneAd}”: satır başında/sonunda boşluk var.`);
        const tekrar = b.text.match(/\b(\w{2,})\s+\1\b/i);
        if (tekrar) sorunlar.push(`“${sahneAd}”: aynı sözcük tekrar ediyor (“${tekrar[1]}”). Satırı gözden geçir.`);
        if (b.text.length > 220) sorunlar.push(`“${sahneAd}”: çok uzun satır (${b.text.length} karakter); bölmek düşün.`);
      }
    }
    return { sorunlar, duzeltmeler };
  }
  function akisSorunlari() {
    const out = [];
    const reachSet = new Set();
    const basla = S.start && S.scenes?.[S.start] ? S.start : Object.keys(S.scenes || {})[0];
    if (basla) {
      const kuyruk = [basla];
      while (kuyruk.length) {
        const sid = kuyruk.pop();
        if (!sid || reachSet.has(sid) || !S.scenes?.[sid]) continue;
        reachSet.add(sid);
        for (const b of (S.scenes[sid].blocks || [])) {
          const hedefler = b.t === 'choice' ? (b.options || []).map(o => o.to) : b.t === 'jump' ? [b.to] : b.t === 'cond' ? [b.to, b.elseTo] : [];
          hedefler.forEach(t => { if (t && S.scenes[t]) kuyruk.push(t); });
        }
      }
    }
    for (const [sid, sc] of Object.entries(S.scenes || {})) {
      if (sid !== basla && !reachSet.has(sid)) out.push(`“${sc.title}” sahnesine hiçbir yol gelmiyor.`);
      const bosMu = !(sc.blocks || []).length || (sc.blocks || []).every(b => (b.t === 'line' || b.t === 'narr') && !String(b.text || '').trim());
      if (bosMu) out.push(`“${sc.title}” sahnesi boş.`);
      (sc.blocks || []).forEach(b => {
        if (b.t === 'choice') (b.options || []).forEach((o, i) => { if (!o.to || !S.scenes[o.to]) out.push(`“${sc.title}”: “${String(o.text || 'Seçenek').slice(0, 32)}” seçeneğinin hedefi yok.`); });
        if (b.t === 'jump' && (!b.to || !S.scenes[b.to])) out.push(`“${sc.title}”: Sahneye git bloğunun hedefi yok.`);
      });
    }
    for (const [cid, c] of Object.entries(S.characters || {})) {
      if (c.missing || !(c.exprs || []).length) out.push(`“${c.name}” karakterinin görseli/ifadeleri eksik.`);
    }
    return out;
  }

  function yardimciKomut(komut) {
    const sid = (typeof U !== 'undefined' && U.scene && S.scenes?.[U.scene]) ? U.scene : (S.start || Object.keys(S.scenes || {})[0]);
    const secili = (typeof blockById === 'function' && typeof U !== 'undefined' && U.sel?.k === 'block') ? blockById(U.sel.id)[0] : null;
    const satir = secili && ['line', 'narr'].includes(secili.t) ? secili : (typeof curLine === 'function' ? curLine() : null);
    if (komut === 'ozet') return { metin: sahneOzeti(sid) };
    if (komut === 'secenek') {
      if (!satir) return { metin: 'Önce Yaz’da bir konuşma ya da anlatım satırı seç, sonra “Bu satıra 3 seçenek öner” de.' };
      const oneriler = secenekOner(satir);
      return {
        metin: `Bu satır için 3 seçenek önerisi:\n${oneriler.map((o, i) => `${i + 1}. ${o}`).join('\n')}\n“Uygula” bu seçenekleri satırın altına yeni bir seçim bloğu olarak ekler; hedeflerini sonra bağlarsın.`,
        uygula: { tip: 'secenek', sid, satirId: satir.id, secenekler: oneriler },
      };
    }
    if (komut === 'yazim') {
      const d = yazimDenetimi();
      if (!d.sorunlar.length) return { metin: 'Yazım denetimi: belirgin sorun bulamadım. (Çift boşluk, sık yazım hataları ve tekrarlı sözcükler kontrol edildi.)' };
      return {
        metin: `Yazım denetiminde ${d.sorunlar.length} sorun:\n${d.sorunlar.slice(0, 10).map((s, i) => `${i + 1}. ${s}`).join('\n')}${d.sorunlar.length > 10 ? `\n… ve ${d.sorunlar.length - 10} sorun daha.` : ''}${d.duzeltmeler.length ? '\n“Uygula” güvenli düzeltmeleri uygular.' : ''}`,
        uygula: d.duzeltmeler.length ? { tip: 'yazim', duzeltmeler: d.duzeltmeler } : null,
      };
    }
    if (komut === 'akis') {
      const sorunlar = akisSorunlari();
      if (!sorunlar.length) return { metin: 'Akışta sorun bulamadım: tüm sahnelere yol geliyor, boş sahne ve hedefsiz dallanma görmedim.' };
      return { metin: `Akışta ${sorunlar.length} sorun:\n${sorunlar.slice(0, 12).map((s, i) => `${i + 1}. ${s}`).join('\n')}` };
    }
    return { metin: 'Şunları yapabilirim: “Bu sahneyi özetle”, “Bu satıra 3 seçenek öner”, “Yazım denetimi”, “Akışta sorun bul”.' };
  }
  function yardimciSerbest(metin) {
    const q = String(metin || '').toLocaleLowerCase('tr');
    if (/özet|ozet/.test(q)) return yardimciKomut('ozet');
    if (/seçenek|secenek|öner/.test(q)) return yardimciKomut('secenek');
    if (/yazım|yazim|denetle|kontrol/.test(q)) return yardimciKomut('yazim');
    if (/akış|akis|sorun bul/.test(q)) return yardimciKomut('akis');
    return { metin: 'Bunu yerel kurallarla yapamam. Şunları deneyebilirsin: “Bu sahneyi özetle”, “Bu satıra 3 seçenek öner”, “Yazım denetimi”, “Akışta sorun bul”.' };
  }

  R.panel && R.panel({
    id: 'yardimci',
    ad: 'Yardımcı',
    ikon: 'talk',
    kipler: ['yaz', 'akis', 'sahne'],
    ciz() {
      const msjlar = sohbet().map((m, i) => {
        const balon = m.rol === 'sen'
          ? `<div class="bh-msg sen"><span class="bh-msg-ad">Sen</span><p>${esc(m.metin)}</p></div>`
          : `<div class="bh-msg"><span class="bh-msg-ad">Yardımcı</span><p>${esc(m.metin).replace(/\n/g, '<br>')}</p>${m.uygula && !m.uygulandi ? `<button class="b sec" style="height:26px;margin-top:6px" data-a="bhUygula" data-mi="${i}" data-tur="yardimci-uygula">${ic('check', 12)}Uygula</button>` : ''}${m.uygulandi ? '<span class="cap" style="display:block;margin-top:4px">Uygulandı</span>' : ''}</div>`;
        return balon;
      }).join('');
      return `<div class="p2-wrap" data-tur="yardimci-panel">
        <div class="p2-bar bh-yard-bar">
          <button class="b sec" data-a="bhYardimciKomut" data-k="ozet" data-tur="yardimci-komut-ozet">Bu sahneyi özetle</button>
          <button class="b sec" data-a="bhYardimciKomut" data-k="secenek" data-tur="yardimci-komut-sec">Bu satıra 3 seçenek öner</button>
          <button class="b sec" data-a="bhYardimciKomut" data-k="yazim" data-tur="yardimci-komut-yazim">Yazım denetimi</button>
          <button class="b sec" data-a="bhYardimciKomut" data-k="akis" data-tur="yardimci-komut-akis">Akışta sorun bul</button>
        </div>
        <div class="p2-scroll bh-sohbet">${msjlar || '<p class="cap">Sohbet boş.</p>'}</div>
        <div class="bh-girdi-bar">
          <input class="field" data-tur="yardimci-girdi" id="bh-yardimci-girdi" placeholder="Yaz… (ör. bu sahneyi özetle)" aria-label="Yardımcıya yaz" onkeydown="if(event.key==='Enter'){BH.yardimciGonder()}">
          <button class="b pri" data-a="bhYardimciGonder" data-tur="yardimci-gonder">Gönder</button>
          <button class="b ghost" data-a="bhSorunAc" data-tur="sorun-bildir-ac-2" aria-label="Sorun bildir">${ic('warn', 13)}</button>
        </div>
        <div class="bh-benzetim" style="padding:6px 10px">Prototipte benzetim: Yanıtlar yerel kurallarla üretilir; proje verisi hiçbir yere gönderilmez. Uygula, öneriyi projeye yazar ve geri alınabilir (Ctrl+Z).</div>
      </div>`;
    },
  });
  A.bhYardimciKomut = (el) => {
    const ad = { ozet: 'Bu sahneyi özetle', secenek: 'Bu satıra 3 seçenek öner', yazim: 'Yazım denetimi', akis: 'Akışta sorun bul' }[el.dataset.k] || 'Yardımcı';
    const yan = yardimciKomut(el.dataset.k);
    yardimciMesajEkle('sen', ad);
    yardimciMesajEkle('asistan', yan.metin, yan.uygula);
  };
  A.bhYardimciGonder = () => BH.yardimciGonder();
  BH.yardimciGonder = () => {
    const inp = document.querySelector('#bh-yardimci-girdi');
    const v = (inp?.value || '').trim();
    if (!v) { inp?.focus(); return; }
    const yan = yardimciSerbest(v);
    yardimciMesajEkle('sen', v);
    yardimciMesajEkle('asistan', yan.metin, yan.uygula);
  };
  A.bhUygula = (el) => {
    const mi = +el.dataset.mi;
    const m = sohbet()[mi];
    if (!m?.uygula) return;
    const once = typeof snap === 'function' ? snap() : null;
    let yapildi = false;
    if (m.uygula.tip === 'secenek') {
      const sc = S.scenes?.[m.uygula.sid];
      if (!sc) return;
      const secenekler = m.uygula.secenekler || [];
      mut('Yardımcı önerisi: seçenekler', () => {
        const idx = (sc.blocks || []).findIndex(b => b.id === m.uygula.satirId);
        const blok = { id: (typeof nid === 'function' ? nid('b') : 'b' + Date.now()), t: 'choice', options: secenekler.map(t => ({ text: t, to: null })) };
        if (idx >= 0) sc.blocks.splice(idx + 1, 0, blok);
        else sc.blocks.push(blok);
      });
      yapildi = true;
    } else if (m.uygula.tip === 'yazim') {
      mut('Yardımcı önerisi: yazım düzeltmeleri', () => {
        for (const d of m.uygula.duzeltmeler || []) {
          const [b] = (typeof blockById === 'function' ? blockById(d.bid) : [null]);
          if (b && typeof b.text === 'string') b.text = d.hepsi ? b.text.split(d.eski).join(d.yeni) : b.text.replace(d.eski, d.yeni);
        }
      });
      yapildi = true;
    }
    if (yapildi) {
      m.uygulandi = true;
      sohbetKaydet();
      try { DOCK?.refresh?.(['yardimci']); } catch (e) { }
      if (once && typeof toast === 'function') toast('Öneri uygulandı', () => { try { restore(once); render(); DOCK?.refresh?.(['yardimci']); } catch (e) { } });
      else if (typeof toast === 'function') toast('Öneri uygulandı (geri almak için Ctrl+Z)');
    }
  };

  /* ---------- Reklam / satın alma bloğu (EK-25) ---------- */
  const odemeDurum = {}; // blokId -> {adım:'riza'|'izleniyor'|'odeme'|'sonuc'|'hata', metin}
  function odemeOzet(b) {
    if (!b) return '';
    if (b.tur === 'satin-alma') return `Satın alma: ${b.urun || 'ürün'}${b.fiyat ? ' · ' + b.fiyat : ''}`;
    return `Reklam${b.baslik ? ': ' + b.baslik : ''}${b.odulDegisken ? ' (ödül var)' : ''}`;
  }
  R.bloklar['odeme-reklam'] = {
    ad: 'Reklam / satın alma',
    ikon: 'store',
    grup: 'Oyun türleri',
    aciklama: 'Oyunda rıza ekranı gösterir; reklam izlenince ya da satın alma bitince ödül verir (benzetim)',
    yeni() {
      return { tur: 'reklam', baslik: '', urun: '', fiyat: '', odulDegisken: (Array.isArray(S.vars) && S.vars[0]?.id) || '', odulMiktar: 1, siklik: 1 };
    },
    yazHtml(b, secili) {
      return `<div class="blk ${secili ? 'on' : ''}" data-a="selBlock" data-b="${esc(b.id)}">
        <div class="chlab">${ic('store', 13)}${esc(odemeOzet(b) || 'Reklam / satın alma')}</div>
        <div class="cap" style="padding:0 2px 4px">Oyunda rıza ekranı · ödül: ${esc((S.vars || []).find(v => v.id === b.odulDegisken)?.name || 'yok')}</div>
      </div>`;
    },
    denetciHtml(b) {
      const varOpts = (S.vars || []).map(v => `<option value="${esc(v.id)}" ${v.id === b.odulDegisken ? 'selected' : ''}>${esc(v.name)}</option>`).join('');
      return `<div class="insp" data-tur="denetci">
        <h3>Reklam / satın alma</h3>
        <label><span class="lab">Tür</span><select class="field" data-tur="odeme-tur" onchange="BH.odemeSet('${esc(b.id)}','tur',this.value)" aria-label="Tür">
          <option value="reklam" ${b.tur !== 'satin-alma' ? 'selected' : ''}>Reklam (ödüllü)</option>
          <option value="satin-alma" ${b.tur === 'satin-alma' ? 'selected' : ''}>Satın alma</option></select></label>
        <label><span class="lab">Başlık</span><input class="field" data-tur="odeme-baslik" value="${esc(b.baslik || '')}" placeholder="Kısa bir ara" oninput="BH.odemeInput('${esc(b.id)}','baslik',this)" aria-label="Başlık"></label>
        <label><span class="lab">Ürün (satın almada)</span><input class="field" data-tur="odeme-urun" value="${esc(b.urun || '')}" placeholder="Ek bölüm: Sahil Yolu" oninput="BH.odemeInput('${esc(b.id)}','urun',this)" aria-label="Ürün"></label>
        <label><span class="lab">Fiyat (görünüm)</span><input class="field" data-tur="odeme-fiyat" value="${esc(b.fiyat || '')}" placeholder="₺49,99" oninput="BH.odemeInput('${esc(b.id)}','fiyat',this)" aria-label="Fiyat"></label>
        <div style="display:grid;grid-template-columns:1fr 110px;gap:8px">
          <label><span class="lab">Ödül değişkeni</span><select class="field" data-tur="odeme-odul-degisken" onchange="BH.odemeSet('${esc(b.id)}','odulDegisken',this.value)" aria-label="Ödül değişkeni"><option value="">Yok</option>${varOpts}</select></label>
          <label><span class="lab">Ödül miktarı</span><input class="field" data-tur="odeme-odul-miktar" type="number" value="${esc(b.odulMiktar ?? 1)}" onchange="BH.odemeSet('${esc(b.id)}','odulMiktar',this.value)" aria-label="Ödül miktarı"></label>
        </div>
        <label><span class="lab">Sıklık sınırı (bu oyunda en fazla gösterim; 0 = sınırsız)</span><input class="field" data-tur="odeme-siklik" type="number" min="0" value="${esc(b.siklik ?? 1)}" onchange="BH.odemeSet('${esc(b.id)}','siklik',this.value)" aria-label="Sıklık sınırı"></label>
        <p class="cap">Reklam yüklenemezse ya da oyuncu razı olmazsa oyun ödülsüz devam eder. Satın alma ve reklam prototipte benzetime dayanır; gerçek ödeme/reklam ağı bağlanmaz.</p>
        <div style="margin-top:auto;display:flex;gap:8px"><button class="b sec" data-a="delBlock" style="color:var(--err)">Bloğu sil</button></div>
      </div>`;
    },
    calis(b, OY) {
      try {
        OY._bhSayac = OY._bhSayac || {};
        const limit = Math.max(0, Number(b.siklik) || 0);
        const sayi = OY._bhSayac[b.id] || 0;
        if (limit > 0 && sayi >= limit) return 'devam';
        OY._bhSayac[b.id] = sayi + 1;
      } catch (e) { }
      odemeDurum[b.id] = { adim: 'riza', metin: '' };
      return 'bekle';
    },
    oyunHtml(b, OY) {
      const d = odemeDurum[b.id] || { adim: 'riza', metin: '' };
      const varAdi = (S.vars || []).find(v => v.id === b.odulDegisken)?.name || '';
      const odulMetin = b.odulDegisken ? `${varAdi} +${Number(b.odulMiktar) || 0}` : 'ödül yok';
      let govde = '';
      if (d.adim === 'riza') {
        govde = b.tur === 'satin-alma'
          ? `<p class="bh-odeme-acik">${esc(b.urun || 'Ürün')} ${esc(b.fiyat || '').trim() ? '· ' + esc(b.fiyat) : ''}<br><span class="cap">Satın alınca: ${esc(odulMetin)}</span></p>
             <div class="bh-odeme-btnler">
               <button class="oy-mbtn pri" data-a="bhOdemeSatinal" data-b="${esc(b.id)}" data-tur="odeme-satinal">Satın al (benzetim)</button>
               <button class="oy-mbtn" data-a="bhOdemeReddet" data-b="${esc(b.id)}" data-tur="odeme-vazgec">Vazgeç</button>
             </div>`
          : `<p class="bh-odeme-acik">Devam etmek için kısa bir reklam gösterilsin mi?<br><span class="cap">İzin verirsen ödül: ${esc(odulMetin)}. İzin vermezsen oyun ödülsüz devam eder.</span></p>
             <div class="bh-odeme-btnler">
               <button class="oy-mbtn pri" data-a="bhOdemeRiza" data-b="${esc(b.id)}" data-v="izin" data-tur="odeme-riza">İzlemeye razıyım</button>
               <button class="oy-mbtn" data-a="bhOdemeRiza" data-b="${esc(b.id)}" data-v="red" data-tur="odeme-riza-red">Razı değilim, ödülsüz devam et</button>
             </div>`;
      } else if (d.adim === 'izleniyor') {
        govde = `<p class="bh-odeme-acik">${esc(b.baslik || 'Reklam gösteriliyor')}…</p>
          <div class="bh-odeme-cubuk" role="progressbar" aria-label="Reklam ilerlemesi"><i style="width:${Math.min(100, Math.max(6, d.yuzde || 20))}%"></i></div>
          <p class="cap" style="margin-top:8px">Reklam bitince ödül verilir.</p>`;
      } else if (d.adim === 'odeme') {
        govde = `<p class="bh-odeme-acik">Ödeme işleniyor (benzetim)…</p>
          <div class="bh-odeme-cubuk" role="progressbar" aria-label="Ödeme ilerlemesi"><i style="width:${Math.min(100, Math.max(6, d.yuzde || 25))}%"></i></div>`;
      } else if (d.adim === 'sonuc') {
        govde = `<p class="bh-odeme-acik">${esc(d.metin || 'Tamamlandı.')}</p>
          <div class="bh-odeme-btnler"><button class="oy-mbtn pri" data-a="bhOdemeDevam" data-b="${esc(b.id)}" data-tur="odeme-devam">Devam et</button></div>`;
      } else {
        govde = `<p class="bh-odeme-acik">${esc(d.metin || 'Gösterilemedi; oyun devam ediyor.')}</p>
          <div class="bh-odeme-btnler"><button class="oy-mbtn pri" data-a="bhOdemeDevam" data-b="${esc(b.id)}" data-tur="odeme-devam">Devam et</button></div>`;
      }
      const baslik = b.tur === 'satin-alma' ? (b.baslik || 'Satın alma') : (b.baslik || 'Kısa bir reklam arası');
      return `<div class="bh-odeme-kap" data-tur="odeme-kap"><div class="bh-odeme-kart" role="dialog" aria-label="${esc(baslik)}">
        <div class="bh-odeme-baslik">${esc(baslik)}</div>
        ${govde}
        <div class="bh-benzetim" style="margin-top:10px">Prototipte benzetim: Gerçek reklam veya ödeme yoktur.</div>
      </div></div>`;
    },
    ozet(b) { return odemeOzet(b); },
  };
  function odemeBul(id) {
    if (typeof blockById === 'function') return blockById(id)[0];
    return null;
  }
  BH.odemeSet = (bid, alan, v) => {
    const b = odemeBul(bid); if (!b) return;
    if (['odulMiktar', 'siklik'].includes(alan)) v = Number(v) || 0;
    mut('Reklam/satın alma', () => { b[alan] = v; });
  };
  BH.odemeInput = (bid, alan, inp) => {
    const b = odemeBul(bid); if (!b) return;
    if (!inp._h && typeof H !== 'undefined') { H.past.push(snap()); H.fut = []; inp._h = 1; }
    b[alan] = inp.value;
    try { U.dirty = true; const sv = document.querySelector('#saved'); if (sv) sv.textContent = 'Kaydediliyor'; } catch (e) { }
  };
  function odemeOdulVer(b, OY) {
    if (!b.odulDegisken || !OY?.st?.vars) return '';
    const varAdi = (S.vars || []).find(v => v.id === b.odulDegisken)?.name || b.odulDegisken;
    const mik = Number(b.odulMiktar) || 0;
    try {
      OY.st.vars[b.odulDegisken] = (typeof ROWL !== 'undefined' && ROWL.islem)
        ? ROWL.islem(OY.st.vars, { var: b.odulDegisken, op: 'add', value: mik })
        : (Number(OY.st.vars[b.odulDegisken]) || 0) + mik;
    } catch (e) { OY.st.vars[b.odulDegisken] = (Number(OY.st.vars[b.odulDegisken]) || 0) + mik; }
    return `${varAdi} +${mik} eklendi.`;
  }
  A.bhOdemeRiza = (el) => {
    const b = odemeBul(el.dataset.b); if (!b || typeof OY === 'undefined') return;
    if (el.dataset.v === 'red') {
      odemeDurum[b.id] = { adim: 'sonuc', metin: 'Rıza verilmedi; ödül alınmadı, oyun devam ediyor.' };
      OY.draw(false);
      return;
    }
    odemeDurum[b.id] = { adim: 'izleniyor', yuzde: 25 };
    OY.draw(false);
    setTimeout(() => { const d = odemeDurum[b.id]; if (d && d.adim === 'izleniyor') { d.yuzde = 70; try { OY.draw(false); } catch (e) { } } }, 700);
    setTimeout(() => {
      const odul = odemeOdulVer(b, OY);
      odemeDurum[b.id] = { adim: 'sonuc', metin: `Reklam izlendi. ${odul || 'Ödül tanımlı değil.'}` };
      try { OY.draw(false); } catch (e) { }
    }, 1600);
  };
  A.bhOdemeSatinal = (el) => {
    const b = odemeBul(el.dataset.b); if (!b || typeof OY === 'undefined') return;
    odemeDurum[b.id] = { adim: 'odeme', yuzde: 30 };
    OY.draw(false);
    setTimeout(() => {
      const odul = odemeOdulVer(b, OY);
      odemeDurum[b.id] = { adim: 'sonuc', metin: `Satın alma tamamlandı (benzetim). ${odul || 'Ödül tanımlı değil.'}` };
      try { OY.draw(false); } catch (e) { }
    }, 1200);
  };
  A.bhOdemeReddet = (el) => {
    const b = odemeBul(el.dataset.b); if (!b || typeof OY === 'undefined') return;
    odemeDurum[b.id] = { adim: 'sonuc', metin: 'Vazgeçildi; oyun devam ediyor.' };
    OY.draw(false);
  };
  A.bhOdemeDevam = (el) => {
    const b = odemeBul(el.dataset.b);
    if (b) odemeDurum[b.id] = { adim: 'riza', metin: '' };
    try { if (typeof OY !== 'undefined' && OY.devam) OY.devam(); } catch (e) { }
  };

  /* ---------- komut paleti + linter (küçük) ---------- */
  R.kanca && R.kanca('ara', (q) => {
    const sorgu = String(q || '').toLocaleLowerCase('tr');
    const gir = (ad, ikon, calistir, anahtarlar) => {
      if (!sorgu || anahtarlar.some(k => k.toLocaleLowerCase('tr').includes(sorgu))) return { ad, ikon, calistir };
      return null;
    };
    const ac = id => () => { try { if (window.DOCK?.openPanel) DOCK.openPanel(id); else location.hash = '#yaz'; } catch (e) { } };
    return [
      gir('Yardımcı: Bu sahneyi özetle', 'talk', () => { ac('yardimci')(); A.bhYardimciKomut({ dataset: { k: 'ozet' } }); }, ['yardımcı', 'özet', 'yapay']),
      gir('Yardımcı panelini aç', 'talk', ac('yardimci'), ['yardımcı', 'yapay', 'ai']),
      gir('Oyuncu analitiğini aç', 'speed', ac('analitik'), ['analitik', 'oyuncu', 'oran']),
      gir('Sorun bildir', 'warn', () => sorunAc(), ['sorun', 'bildir', 'hata']),
      gir('Ayarlar: Hesap', 'person', () => { try { window.P3?.openSettingsDlg?.('hesap'); } catch (e) { } }, ['hesap', 'premium', 'bulut']),
      gir('Ayarlar: Yapay zekâ sağlayıcısı', 'sliders', () => { try { window.P3?.openSettingsDlg?.('yapay-zeka-ayar'); } catch (e) { } }, ['yapay', 'sağlayıcı', 'mcp', 'anahtar']),
      gir('Çeviri masasını aç', 'globe', ac('ceviri'), ['çeviri', 'dil', 'tercüme']),
    ].filter(Boolean);
  });
  R.kanca && R.kanca('linter', () => {
    const out = [];
    for (const [sid, sc] of Object.entries(S.scenes || {})) {
      (sc.blocks || []).forEach(b => {
        if (b.t !== 'odeme-reklam') return;
        if (b.tur === 'satin-alma' && !String(b.urun || '').trim()) out.push({ seviye: 'uyari', metin: `"${sc.title}": Satın alma bloğunda ürün adı yok`, sahne: sid, blok: b.id });
        if (b.odulDegisken && !(S.vars || []).some(v => v.id === b.odulDegisken)) out.push({ seviye: 'uyari', metin: `"${sc.title}": Ödül değişkeni bulunamadı`, sahne: sid, blok: b.id });
      });
    }
    return out;
  });

  /* İlk açılışta dil ipucunu sabitle (cihaz dili; seçim yoksa). */
  try { if (!window._rowlDil) window._rowlDil = lsOku('rowl-oyuncu-tercih', null)?.dil || tarayiciDili(); } catch (e) { }
  // Mevcut projeyi sessizce normalize et (alanları hemen görünür kıl).
  try { diller(); dilVarlik(); } catch (e) { }
})();
