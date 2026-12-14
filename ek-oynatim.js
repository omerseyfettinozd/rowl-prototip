/* Oynatım ve kayıt (A1): gerçek kayıt yuvaları, tercihler, giriş, hata ayıklayıcı.
   Sözleşme: _referans/GENISLEME-SOZLESME.md. Çekirdek `oyna.js` içindedir; burada kancalar ve eylemler. */
(function () {
  'use strict';
  if (!window.ROWL || typeof OY === 'undefined') return;

  const TERC_KEY = 'rowl-oyuncu-tercih';
  const clampSayi = (v, lo, hi, def) => { const n = Number(v); return isNaN(n) ? def : Math.max(lo, Math.min(hi, Math.round(n))); };
  const projeAdi = () => (typeof S !== 'undefined' && S.project && S.project.name) || 'Proje';
  const kayitAnahtari = () => 'rowl-kayit:' + projeAdi();
  const okunduAnahtari = () => 'rowl-okundu:' + projeAdi();
  const escX = s => (typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  /* ---------- proje alanları ---------- */
  ROWL.kanca('normalize', Sn => {
    if (!Sn.project || typeof Sn.project !== 'object') Sn.project = { name: 'Fener Kulesi' };
    Sn.project.kayitYuvaSayisi = clampSayi(Sn.project.kayitYuvaSayisi, 1, 100, 6);
    Sn.project.geriAdim = clampSayi(Sn.project.geriAdim, 1, 500, 50);
    if (!Array.isArray(Sn.project.testProfiller)) Sn.project.testProfiller = [];
    if (!Sn.project.kayitYonlendirme || typeof Sn.project.kayitYonlendirme !== 'object' || Array.isArray(Sn.project.kayitYonlendirme)) Sn.project.kayitYonlendirme = {};
  });
  ROWL.kanca('ornek', Sn => {
    const b5 = Sn.scenes && Sn.scenes.s2 && (Sn.scenes.s2.blocks || []).find(b => b.id === 'b5');
    if (b5 && b5.auto === undefined) b5.auto = 2;
    if (Array.isArray(Sn.project.testProfiller) && !Sn.project.testProfiller.length) {
      Sn.project.testProfiller = [{ ad: 'Cesur başlangıç', vars: { cesaret: 3, merak: 1, guven: 3 } }];
    }
  });

  const yuvaSayi = () => clampSayi(typeof S !== 'undefined' && S.project ? S.project.kayitYuvaSayisi : 6, 1, 100, 6);
  const geriLimiti = () => clampSayi(typeof S !== 'undefined' && S.project ? S.project.geriAdim : 50, 1, 500, 50);
  OY._yuvaSayi = yuvaSayi;
  OY._geriLimiti = geriLimiti;

  /* ---------- oyuncu tercihleri ---------- */
  const TUS_VARSAYILAN = { ilerle: ' ', geri: 'ArrowLeft', hizliKayit: 'F5', hizliYukle: 'F9', otomatik: 'o', atlaTus: '.', gecmis: 'h', yukari: 'ArrowUp', asagi: 'ArrowDown', sol: 'ArrowLeft', sag: 'ArrowRight', duraklat: 'Escape' };
  /* Z2/OY-39+OY-37: kumanda eylemleri ve varsayılan düğme dizinleri */
  const KONTROL_VARSAYILAN_PAD = { ilerle: 0, geri: 1, yukari: 12, asagi: 13, sol: 14, sag: 15, duraklat: 9 };
  const KONTROL_EYLEMLERI = [
    { id: 'ilerle', ad: 'İlerlet / Seç', kb: 'ilerle' },
    { id: 'geri', ad: 'Geri', kb: 'geri' },
    { id: 'yukari', ad: 'Yukarı', kb: 'yukari' },
    { id: 'asagi', ad: 'Aşağı', kb: 'asagi' },
    { id: 'sol', ad: 'Sol', kb: 'sol' },
    { id: 'sag', ad: 'Sağ', kb: 'sag' },
    { id: 'duraklat', ad: 'Duraklat', kb: 'duraklat' },
  ];
  const PAD_ADLARI = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'Back', 9: 'Start', 10: 'L3', 11: 'R3', 12: 'Yukarı', 13: 'Aşağı', 14: 'Sol', 15: 'Sağ' };
  function padMetni(i) { const n = Number(i); return (PAD_ADLARI[n] || ('Düğme ' + n)) + ' (' + n + ')'; }
  function kumandaVarMi() { try { return !!(navigator.getGamepads && [...navigator.getGamepads()].find(g => g && g.connected)); } catch (e) { return false; } }
  function kumandaDurumMetni() {
    try {
      const g = navigator.getGamepads && [...navigator.getGamepads()].find(x => x && x.connected);
      if (g) return 'Bağlı: ' + String(g.id || 'oyun kumandası').slice(0, 48);
    } catch (e) { }
    return 'Bağlı kumanda yok';
  }
  const TUS_ADLARI = { ilerle: 'İlerlet', geri: 'Geri sar', hizliKayit: 'Hızlı kaydet', hizliYukle: 'Hızlı yükle', otomatik: 'Otomatik', atlaTus: 'Atla', gecmis: 'Geçmiş' };
  function tusMetni(k) {
    if (k === ' ') return 'Boşluk';
    const soz = { ArrowLeft: '← Sol ok', ArrowRight: '→ Sağ ok', ArrowUp: '↑ Yukarı ok', ArrowDown: '↓ Alt ok', Enter: 'Enter', Escape: 'Esc', Backspace: 'Geri al tuşu' };
    return soz[k] || String(k);
  }
  function tercihVarsayilan() {
    return { dil: 'tr', olcek: 1, karsit: false, hareket: false, kutuKonumu: 'alt', kutuSaydam: 100, atla: 'okunan', tuslar: { ...TUS_VARSAYILAN }, kumanda: { ...KONTROL_VARSAYILAN_PAD } };
  }
  function tercihYukle() {
    const t = tercihVarsayilan();
    try {
      const o = JSON.parse(localStorage.getItem(TERC_KEY) || 'null');
      if (o && typeof o === 'object') {
        if (typeof o.dil === 'string' && o.dil) t.dil = o.dil;
        if ([1, 1.25, 1.5].includes(Number(o.olcek))) t.olcek = Number(o.olcek);
        t.karsit = !!o.karsit; t.hareket = !!o.hareket;
        if (o.kutuKonumu === 'ust' || o.kutuKonumu === 'alt') t.kutuKonumu = o.kutuKonumu;
        t.kutuSaydam = clampSayi(o.kutuSaydam, 40, 100, 100);
        if (o.atla === 'okunan' || o.atla === 'hepsi') t.atla = o.atla;
        if (o.tuslar && typeof o.tuslar === 'object') for (const k of Object.keys(TUS_VARSAYILAN)) if (typeof o.tuslar[k] === 'string' && o.tuslar[k]) t.tuslar[k] = o.tuslar[k];
        if (o.kumanda && typeof o.kumanda === 'object') for (const k of Object.keys(KONTROL_VARSAYILAN_PAD)) { const n = Number(o.kumanda[k]); if (Number.isInteger(n) && n >= 0 && n <= 30) t.kumanda[k] = n; }
      }
    } catch (e) { }
    return t;
  }
  const tercih = tercihYukle();
  OY.tercih = tercih;
  function tercihKaydet() { try { localStorage.setItem(TERC_KEY, JSON.stringify(OY.tercih)); } catch (e) { } }
  OY._tusAd = function (k) { const t = (OY.tercih && OY.tercih.tuslar) || {}; return t[k] || TUS_VARSAYILAN[k] || ''; };
  OY._padAd = function (k) { const t = (OY.tercih && OY.tercih.kumanda) || {}; const n = t[k] !== undefined ? Number(t[k]) : KONTROL_VARSAYILAN_PAD[k]; return Number.isInteger(n) ? n : (KONTROL_VARSAYILAN_PAD[k] || 0); };
  OY._secimSayisi = function () { try { const [b] = blockById(OY.st && OY.st.choice); return b && b.options ? b.options.length : 0; } catch (e) { return 0; } };
  OY._secimOdakla = function (yon) {
    const n = OY._secimSayisi(); if (!n) return;
    let i = Number(OY._secimOdakOpt) || 0;
    i = ((i + (yon < 0 ? -1 : 1)) % n + n) % n;
    OY._secimOdakOpt = i;
    if (typeof OY.draw === 'function') OY.draw(false);
  };
  OY._kumandaEylemi = function (eylem) {
    if (!OY.st && eylem !== 'duraklat') return;
    if (eylem === 'ilerle' || eylem === 'sec') {
      if (OY.st && OY.st.choice && OY.screen === 'play') OY.pick(Number(OY._secimOdakOpt) || 0);
      else if (OY.screen === 'play' || OY.inline) OY.next();
      return;
    }
    if (eylem === 'geri') {
      if (!OY.inline && OY.screen && OY.screen !== 'play' && OY.screen !== 'title') { if (OY.handleEsc && OY.handleEsc()) return; }
      OY.back(); return;
    }
    if (eylem === 'yukari' || eylem === 'sol') { OY._secimOdakla(-1); return; }
    if (eylem === 'asagi' || eylem === 'sag') { OY._secimOdakla(1); return; }
    if (eylem === 'duraklat') {
      if (OY.inline) { OY.next(); return; }
      if (OY.screen === 'play') { OY.stop(); OY.screen = 'pause'; OY.draw(false); }
      else if (OY.screen === 'pause') { OY.screen = 'play'; OY.draw(false); }
      else if (OY.handleEsc) OY.handleEsc();
    }
  };
  OY._tercihUygula = function (g) {
    const el = g || (typeof OY.gameEl === 'function' ? OY.gameEl() : null);
    if (!el) return;
    const t = OY.tercih || tercihVarsayilan();
    el.classList.toggle('oy-hc', !!t.karsit);
    el.classList.toggle('oy-hareket-az', !!t.hareket);
    el.classList.toggle('oy-kutu-ust', t.kutuKonumu === 'ust');
    el.classList.toggle('oy-kutu-saydam', Number(t.kutuSaydam) < 100);
    el.style.setProperty('--oy-olcek', String(Number(t.olcek) || 1));
    el.style.setProperty('--oy-kutu-op', String(clampSayi(t.kutuSaydam, 40, 100, 100) / 100));
  };

  /* ---------- okundu takibi ---------- */
  let okunduProje = null, okunduSet = new Set(), okunduYazT = null;
  function okunduYukle() {
    const ad = projeAdi();
    if (okunduProje === ad) return;
    okunduProje = ad; okunduSet = new Set();
    try {
      const o = JSON.parse(localStorage.getItem(okunduAnahtari()) || 'null');
      if (Array.isArray(o)) o.forEach(id => okunduSet.add(String(id)));
    } catch (e) { }
  }
  function okunduYazHemen() { try { localStorage.setItem(okunduAnahtari(), JSON.stringify([...okunduSet])); } catch (e) { } }
  function okunduYaz() { clearTimeout(okunduYazT); okunduYazT = setTimeout(okunduYazHemen, 250); }
  OY._okunduMu = function (id) { okunduYukle(); return okunduSet.has(String(id)); };
  OY._okunduIsaretle = function (id) {
    if (!id) return;
    okunduYukle();
    const k = String(id);
    if (okunduSet.has(k)) return;
    okunduSet.add(k); okunduYaz();
  };

  /* ---------- oynama süresi ---------- */
  OY._sureSimdi = function () { return Math.round((((OY._sure || 0) + (OY._sureBasla ? (Date.now() - OY._sureBasla) / 1000 : 0)) * 10)) / 10; };
  OY._sureMetni = function (sn) {
    const s = Number(sn);
    if (!isFinite(s) || s < 0) return '';
    const tam = Math.round(s), dk = Math.floor(tam / 60), sn2 = tam % 60;
    return dk ? (sn2 ? dk + ' dk ' + sn2 + ' sn' : dk + ' dk') : sn2 + ' sn';
  };

  /* ---------- kayıt deposu ---------- */
  function kayitlariOku() {
    try {
      const o = JSON.parse(localStorage.getItem(kayitAnahtari()) || 'null');
      if (o && typeof o === 'object' && o.slots && typeof o.slots === 'object') return o;
    } catch (e) { }
    return { slots: {} };
  }
  function kayitlariYaz(v) { try { localStorage.setItem(kayitAnahtari(), JSON.stringify(v)); return true; } catch (e) { return false; } }
  function tarihStr(ts) {
    const d = new Date(ts || Date.now()); const p = n => String(n).padStart(2, '0');
    return d.getDate() + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function bolumAdi(sid) { return ((typeof S !== 'undefined' && S.chapters) || []).find(c => (c.scenes || []).includes(sid))?.name || ''; }
  function ozetYap(st) {
    if (!st) return '';
    try {
      if (st.choice) {
        const [cb] = blockById(st.choice);
        const o = cb && cb.options && cb.options[0];
        if (o) return 'Seçim: ' + String(o.text || '').slice(0, 70);
      }
      if (st.last) {
        const [b] = blockById(st.last);
        if (b && typeof b.text === 'string' && b.text.trim()) {
          const kim = b.t === 'line' && typeof S !== 'undefined' && S.characters && S.characters[b.who] ? S.characters[b.who].name + ': ' : '';
          return (kim + b.text.trim()).slice(0, 90);
        }
      }
    } catch (e) { }
    return (typeof S !== 'undefined' && S.scenes && S.scenes[st.sid] ? S.scenes[st.sid].title : '') || '';
  }
  function gecerli(kayit) { return !!(kayit && typeof kayit === 'object' && kayit.st && typeof kayit.st === 'object' && kayit.st.vars && typeof kayit.st.vars === 'object' && kayit.sceneId); }

  /* ---------- kayıt imzası (EK-12, karar 17): proje ayarı S.yayin.kayitImzasi açıksa basit özet yazılır ---------- */
  function imzaAcikMi() { try { return !!(typeof S !== 'undefined' && S.yayin && S.yayin.kayitImzasi); } catch (e) { return false; } }
  function imzaHesap(kayit) {
    const s = String(kayit.slot) + '|' + String(kayit.sceneId) + '|' + String(kayit.ts) + '|' + JSON.stringify(kayit.st || {});
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function imzaBozukMu(kayit) {
    if (!imzaAcikMi() || !kayit || !kayit.imza) return false;
    try { return imzaHesap(kayit) !== String(kayit.imza); } catch (e) { return false; }
  }

  OY._kayitlar = function () {
    okunduYukle();
    const depo = kayitlariOku().slots;
    const cikti = {};
    for (const k of Object.keys(depo)) if (gecerli(depo[k]) || depo[k]) cikti[k] = depo[k];
    /* SEED'deki eski S.saves kayıtları yalnız görüntüde: gerçek kayıt yoksa sahne bilgisi */
    if (typeof S !== 'undefined' && Array.isArray(S.saves)) {
      for (const sl of S.saves) {
        const k = String(sl.slot);
        if (sl.sceneId && !cikti[k] && S.scenes && S.scenes[sl.sceneId]) {
          cikti[k] = { slot: sl.slot, legacy: true, sceneId: sl.sceneId, tarih: sl.date || '', sceneName: S.scenes[sl.sceneId].title || '', ozet: '', sure: 0, kapak: { bg: S.scenes[sl.sceneId].bg || null, title: S.scenes[sl.sceneId].title || '' } };
        }
      }
    }
    return cikti;
  };

  OY._kaydet = function (slot, sessiz, etiket) {
    if (!OY.st) { if (!sessiz) toast('Kaydedilecek oyun yok'); return false; }
    okunduYukle();
    const st = JSON.parse(JSON.stringify(OY.st));
    const sahne = (typeof S !== 'undefined' && S.scenes && S.scenes[st.sid]) || null;
    const simdi = Date.now();
    const sure = OY._sureSimdi();
    const hist = (OY.hist || []).slice(-geriLimiti());
    const kayit = {
      format: 'rowl.save/1',
      slot: String(slot),
      saved_at: new Date(simdi).toISOString(),
      ts: simdi,
      tarih: tarihStr(simdi),
      sceneId: st.sid,
      sceneName: sahne ? sahne.title : st.sid,
      label: { chapter: bolumAdi(st.sid), scene: sahne ? sahne.title : st.sid, line: ozetYap(st) },
      ozet: ozetYap(st),
      sure: sure, playtime_s: sure,
      position: { scene: st.sid, line: st.last || null, line_index: typeof st.bi === 'number' ? st.bi : -1 },
      variables: JSON.parse(JSON.stringify(st.vars || {})),
      trail: (() => { const iz = [...(st.path || [])]; if (st.sid && !iz.includes(st.sid)) iz.push(st.sid); return iz; })(),
      history: hist,
      rollback: hist,
      okundu: [...okunduSet],
      kapak: { bg: sahne && sahne.bg ? sahne.bg : null, bgUrlVar: !!(sahne && sahne.bgUrl), title: sahne ? sahne.title : '' },
      st: st,
    };
    if (imzaAcikMi()) kayit.imza = imzaHesap(kayit);
    const depo = kayitlariOku();
    depo.slots[String(slot)] = kayit;
    const ok = kayitlariYaz(depo);
    if (ok && /^\d+$/.test(String(slot)) && typeof S !== 'undefined') {
      try {
        if (!Array.isArray(S.saves)) S.saves = [];
        const hedef = Math.max(6, Number(slot));
        while (S.saves.length < hedef) S.saves.push({ slot: S.saves.length + 1, sceneId: null, date: '' });
        const sl = S.saves.find(x => x.slot === Number(slot));
        if (sl) { sl.sceneId = st.sid; sl.date = kayit.tarih; }
      } catch (e) { }
    }
    if (!sessiz) {
      const ad = etiket || ('Yuva ' + slot);
      if (ok) { toast(ad + ' kaydedildi: ' + kayit.sceneName); if (typeof log === 'function') log('Oyun kaydedildi (' + ad + '): ' + kayit.sceneName, 'info'); }
      else toast('Kayıt yazılamadı; tarayıcı deposu dolu olabilir');
    }
    return ok;
  };

  function yedekSahneBul(kayit, stK) {
    /* EK-10 (karar 21): önce izdeki en son hâlâ var olan sahne; iz boş/ölü ise başlangıç.
       Proje kayıt yönlendirmesi yalnız iz sonuç vermezse yedek olarak denenir. */
    const iz = [...((kayit && kayit.trail) || []), ...(kayit && kayit.position && kayit.position.scene ? [kayit.position.scene] : []), ...(stK.path || [])];
    for (let i = iz.length - 1; i >= 0; i--) if (iz[i] !== stK.sid && typeof S !== 'undefined' && S.scenes && S.scenes[iz[i]]) return iz[i];
    const yon = (typeof S !== 'undefined' && S.project && S.project.kayitYonlendirme) || {};
    let hedef = stK.sid; const gorulen = new Set();
    while (yon[hedef] && !gorulen.has(hedef)) {
      gorulen.add(hedef); hedef = yon[hedef];
      if (typeof S !== 'undefined' && S.scenes && S.scenes[hedef]) return hedef;
    }
    return (typeof S !== 'undefined' && S.start && S.scenes && S.scenes[S.start]) ? S.start : (typeof S !== 'undefined' && S.start) || null;
  }

  function kaydiUygula(kayit, slotEtiketi) {
    const kurcalandi = imzaBozukMu(kayit);
    const stK = JSON.parse(JSON.stringify(kayit.st));
    if (kurcalandi) stK.kurcalandi = true;
    if (stK.wait === '__betik_bekle') stK.wait = null;
    try { clearTimeout(OY._betikBekleT); OY._betikBekleT = null; } catch (e) { }
    const vars = {};
    for (const v of (typeof S !== 'undefined' && S.vars) || []) {
      const sv = stK.vars ? stK.vars[v.id] : undefined;
      if (sv === undefined) vars[v.id] = v.v;
      else if (typeof v.v === 'number' && typeof sv !== 'number' && sv !== '' && sv !== null && !isNaN(Number(sv))) vars[v.id] = Number(sv);
      else vars[v.id] = sv;
    }
    let bildirim = null;
    if (!S.scenes || !S.scenes[stK.sid]) {
      const yedek = yedekSahneBul(kayit, stK);
      if (!yedek || !S.scenes[yedek]) throw new Error('uygun sahne yok');
      stK.sid = yedek; stK.bi = -1; stK.last = null; stK.choice = null; stK.wait = null; stK.ended = false;
      stK.path = (stK.path || []).filter(x => S.scenes[x]);
      if (!stK.path.includes(yedek)) stK.path.push(yedek);
      bildirim = 'Kaydedilen sahne artık yok; en yakın noktadan devam ediliyor';
    }
    stK.vars = vars;
    if (!stK.startSid || !S.scenes[stK.startSid]) stK.startSid = S.start;
    const bloklar = (S.scenes[stK.sid] && S.scenes[stK.sid].blocks) || [];
    if (typeof stK.bi !== 'number' || isNaN(stK.bi)) stK.bi = -1;
    if (stK.bi >= bloklar.length) stK.bi = bloklar.length ? bloklar.length - 1 : -1;
    if (typeof stK.path !== 'object' || !Array.isArray(stK.path) || !stK.path.length) stK.path = [stK.sid];

    OY.stop();
    OY.st = stK;
    const hist = Array.isArray(kayit.rollback) && kayit.rollback.length ? kayit.rollback : (Array.isArray(kayit.history) ? kayit.history : []);
    OY.hist = hist.slice(-geriLimiti());
    OY.chg = new Set(); OY.qmenuOpen = false;
    OY.screen = 'play'; OY.backScreen = 'play'; OY.screenStack = [];
    OY.kesmede = null; OY._kesmeIzin = null; OY.debugDuraklat = false; OY._adimIzin = false; OY._bekleFxUntil = 0;
    if (Array.isArray(kayit.okundu)) { okunduYukle(); kayit.okundu.forEach(id => okunduSet.add(String(id))); okunduYazHemen(); }
    OY._sure = Number(kayit.sure != null ? kayit.sure : kayit.playtime_s) || 0;
    OY._sureBasla = Date.now();
    if (bildirim) { OY.step(); toast(bildirim); }
    else OY.draw(true);
    if (kurcalandi) toast('Kayıt değiştirilmiş; başarımlar bu oyunda kapalı');
    if (typeof log === 'function') log('Kayıt yüklendi (' + (slotEtiketi || '') + '): ' + (S.scenes[stK.sid] ? S.scenes[stK.sid].title : stK.sid), 'info');
    return true;
  }

  OY._yukle = function (slot) {
    const anahtar = String(slot);
    const kayit = kayitlariOku().slots[anahtar];
    if (!gecerli(kayit)) {
      const eski = OY._kayitlar()[anahtar];
      if (eski && eski.legacy && eski.sceneId && typeof S !== 'undefined' && S.scenes && S.scenes[eski.sceneId]) {
        OY.reset(eski.sceneId);
        toast('Yuva ' + slot + ' eski kaydı açıldı: ' + eski.sceneName + ' (gerçek kayıt yeni kayıtta saklanır)');
        return true;
      }
      toast('Bu kayıt yuvası boş ya da bozuk');
      return false;
    }
    try { return kaydiUygula(kayit, 'Yuva ' + slot); }
    catch (e) {
      try { console.warn('Kayıt yüklenemedi:', e); } catch (_) { }
      toast('Kayıt yüklenemedi: kayıt kullanılamaz durumda');
      return false;
    }
  };

  OY._devamEt = function () {
    const depo = kayitlariOku().slots;
    let enIyi = null, enTs = -1, enSlot = null;
    for (const k of Object.keys(depo)) {
      const v = depo[k];
      if (!gecerli(v)) continue;
      const ts = Number(v.ts) || Date.parse(v.saved_at || '') || 0;
      if (ts > enTs) { enTs = ts; enIyi = v; enSlot = k; }
    }
    if (!enIyi) { toast('Devam edilecek kayıt yok'); return false; }
    try {
      kaydiUygula(enIyi, enSlot === 'oto' ? 'Otomatik kayıt' : enSlot === '0' ? 'Hızlı kayıt' : 'Yuva ' + enSlot);
      return true;
    } catch (e) { toast('En yeni kayıt yüklenemedi'); return false; }
  };

  OY._hizliKaydet = function () { return OY._kaydet('0', false, 'Hızlı kayıt'); };
  OY._hizliYukle = function () {
    if (!gecerli(kayitlariOku().slots['0'])) { toast('Hızlı kayıt yok'); return false; }
    return OY._yukle('0');
  };

  /* ---------- otomatik kayıt, okundu, canlı parmak izi ---------- */
  let otoT = null, canliParmak = '';
  function otoKaydetPlanli() {
    clearTimeout(otoT);
    otoT = setTimeout(() => { otoT = null; if (OY.st) OY._kaydet('oto', true); }, 0);
  }
  ROWL.kanca('sahneGiris', (sid, oy) => { if (!oy._sureBasla) oy._sureBasla = Date.now(); otoKaydetPlanli(); });
  ROWL.kanca('secim', () => { otoKaydetPlanli(); });
  ROWL.kanca('satir', b => {
    if (b && b.id) { OY._okunduIsaretle(b.id); canliParmak = b.id + '|' + (b.text || ''); }
  });
  ROWL.kanca('cizim', g => {
    OY._tercihUygula(g);
    const lim = geriLimiti();
    if (OY.hist && OY.hist.length > lim) OY.hist.splice(0, OY.hist.length - lim);
    /* Z2/OY-39: sanal kumanda açıkken oyun tuvaline küçük ekran kumandası ekle */
    try {
      if (OY._sanalPad && g && !g.querySelector('.oy-sanal-pad') && (OY.screen === 'play' || OY.screen === 'pause' || OY.inline)) {
        const tus = (eylem, etiket, sinif) => '<button type="button" class="oy-sanal-tus ' + sinif + '" data-a="oySanalPad" data-eylem="' + eylem + '" data-tur="sanal-kumanda-tus" data-pad-eylem="' + eylem + '">' + etiket + '</button>';
        const d = document.createElement('div');
        d.className = 'oy-sanal-pad fl';
        d.setAttribute('data-tur', 'sanal-kumanda-acik');
        d.innerHTML = '<div class="oy-sanal-bas"><span>Sanal kumanda</span><button type="button" class="ib" data-a="oySanalPadKapat" data-tur="sanal-kumanda-kapat" aria-label="Sanal kumandayı kapat">' + (typeof ic === 'function' ? ic('close', 12) : '×') + '</button></div>'
          + '<div class="oy-sanal-izgara">'
          + tus('yukari', '↑', 'oy-sanal-solust') + tus('sag', '→', 'oy-sanal-sagust')
          + tus('sol', '←', 'oy-sanal-solalt') + tus('asagi', '↓', 'oy-sanal-sagalt')
          + tus('ilerle', 'A', 'oy-sanal-a') + tus('geri', 'B', 'oy-sanal-b') + tus('duraklat', 'Start', 'oy-sanal-start')
          + '</div><div class="cap oy-sanal-not">Benzetim: fiziksel kumanda yerine aynı eylemleri çalıştırır.</div>';
        g.appendChild(d);
      }
    } catch (e) { }
  });

  /* ---------- çeviri yedeği (B6 kendi işleyicisini ekleyebilir) ---------- */
  ROWL.kanca('ceviri', (b, dil) => {
    if (!b || !dil || dil === 'tr' || typeof S === 'undefined') return null;
    try {
      const [, sid] = blockById(b.id);
      if (!sid) return null;
      const tr = S.translations && S.translations[sid + '.' + b.id];
      const metin = tr && typeof tr === 'object' ? tr[dil] : null;
      return metin && String(metin).trim() ? String(metin) : null;
    } catch (e) { return null; }
  });

  /* ---------- hızlı menü ---------- */
  ROWL.kanca('hizliMenu', () => [
    { ad: 'Hızlı kaydet', ikon: 'save', a: 'oyHizliKaydet' },
    { ad: 'Hızlı yükle', ikon: 'folder', a: 'oyHizliYukle' },
    { ad: 'Tam ekran', ikon: 'fit', a: 'oyTamEkran' },
  ]);

  /* ---------- ayarlar bölümü (oyunAyar) ---------- */
  function tusSatiri(k, t) {
    const bekliyor = OY._tusBekle === k;
    return '<div class="oy-set-row oy-tus-row"><span>' + escX(TUS_ADLARI[k] || k) + '</span>' +
      '<span style="display:inline-flex;gap:6px;align-items:center"><span class="num" data-tur="tus-degistir">' + escX(bekliyor ? 'Tuşa bas…' : tusMetni(t.tuslar[k] || TUS_VARSAYILAN[k])) + '</span>' +
      '<button class="b sec oy-tercih-btn" data-a="oyTusAta" data-k="' + escX(k) + '" aria-pressed="' + !!bekliyor + '">' + (bekliyor ? 'Bekleniyor' : 'Değiştir') + '</button></span></div>';
  }
  ROWL.kanca('oyunAyar', () => {
    const t = OY.tercih || tercihVarsayilan();
    const seg = (ad, secili, liste, tur) => liste.map(([v, lab]) => '<button class="' + (String(secili) === String(v) ? 'on' : '') + '" data-a="' + ad + '" data-v="' + escX(v) + '" data-tur="' + tur + '">' + escX(lab) + '</button>').join('');
    const anahtar = (k, acik, tur, ad) => '<div class="oy-set-row"><span>' + escX(ad) + '</span><button class="oy-back-btn oy-tercih-btn ' + (acik ? 'on' : '') + '" data-a="oyTercihAnahtar" data-k="' + k + '" data-tur="' + tur + '" aria-pressed="' + !!acik + '">' + (acik ? 'Açık' : 'Kapalı') + '</button></div>';
    const kontrolSatiri = e => {
      const kbBekle = OY._tusBekle === e.kb;
      const padBekle = OY._padBekle === e.id;
      return '<div class="oy-set-row oy-kontrol-row"><span>' + escX(e.ad) + '</span>'
        + '<span style="display:inline-flex;gap:6px;align-items:center">'
        + '<button class="b sec oy-tercih-btn" data-a="oyKontrolKb" data-k="' + escX(e.kb) + '" data-tur="kontrol-klavye-degistir" aria-pressed="' + !!kbBekle + '">' + (kbBekle ? 'Tuşa bas…' : escX(tusMetni(t.tuslar[e.kb] || TUS_VARSAYILAN[e.kb]))) + '</button>'
        + '<button class="b sec oy-tercih-btn" data-a="oyKontrolPad" data-k="' + escX(e.id) + '" data-tur="kontrol-kumanda-degistir" aria-pressed="' + !!padBekle + '">' + (padBekle ? 'Düğmeye bas…' : escX(padMetni(OY._padAd(e.id)))) + '</button>'
        + '</span></div>';
    };
    const kontrolHtml = '<div class="oy-set-hd">Kontroller</div>'
      + '<div class="oy-set-row"><span>Bağlı kumanda</span><span class="num" data-tur="kumanda-durumu">' + escX(kumandaDurumMetni()) + '</span></div>'
      + '<div class="oy-kontrol-bas cap"><span>Eylem</span><span>Klavye · Kumanda</span></div>'
      + KONTROL_EYLEMLERI.map(kontrolSatiri).join('')
      + '<div class="cap" style="margin:-2px 0 6px">Klavye düğmesini değiştirmek için tuşa, kumanda düğmesini değiştirmek için kumandadaki düğmeye bas. Seçim değişir.</div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px">'
      + '<button class="b sec oy-tercih-btn" data-a="oyKontrolVarsayilan" data-tur="kontrol-varsayilana-don">Varsayılana dön</button>'
      + '<button class="b sec oy-tercih-btn" data-a="oySanalKumanda" data-tur="sanal-kumanda" aria-pressed="' + !!OY._sanalPad + '">Sanal kumanda</button>'
      + '</div>'
      + '<div class="cap" style="margin-bottom:8px">Benzetim: Sanal kumanda, fiziksel kumanda yokken aynı eylemleri ekran üzerinden çalıştırır.</div>';
    return '<div class="oy-tercih-ek">' +
      '<div class="oy-set-hd">Dil ve görünüm</div>' +
      '<div class="oy-set-row"><span>Dil</span><select class="field oy-tercih-sec" data-oy-tercih="dil" data-tur="tercih-dil" aria-label="Oyun dili">' +
      '<option value="tr"' + (t.dil === 'tr' ? ' selected' : '') + '>Türkçe</option>' +
      '<option value="en"' + (t.dil === 'en' ? ' selected' : '') + '>English</option></select></div>' +
      '<div class="cap" style="margin:-4px 0 2px">Çevirisi olan satırlar seçili dilde gösterilir; eksik satır Türkçe kalır.</div>' +
      '<div class="oy-set-row"><span>Yazı ölçeği</span><span class="oy-seg">' + seg('oyOlcek', t.olcek, [[1, '1×'], [1.25, '1,25×'], [1.5, '1,5×']], 'tercih-olcek') + '</span></div>' +
      anahtar('karsit', t.karsit, 'tercih-karsitlik', 'Yüksek karşıtlık') +
      anahtar('hareket', t.hareket, 'tercih-hareket', 'Azaltılmış hareket') +
      '<div class="oy-set-row"><span>Metin kutusu konumu</span><span class="oy-seg">' + seg('oyKutuKonumu', t.kutuKonumu, [['alt', 'Alt'], ['ust', 'Üst']], 'tercih-kutu-konumu') + '</span></div>' +
      '<div class="oy-set-row"><span>Metin kutusu saydamlığı</span><span style="display:inline-flex;gap:8px;align-items:center;flex:1;justify-content:flex-end"><input type="range" min="40" max="100" value="' + clampSayi(t.kutuSaydam, 40, 100, 100) + '" data-oy-kutu-op data-tur="tercih-kutu-saydamligi" aria-label="Metin kutusu saydamlığı"><span class="num">' + clampSayi(t.kutuSaydam, 40, 100, 100) + '%</span></span></div>' +
      '<div class="oy-set-row"><span>Atla</span><span class="oy-seg">' + seg('oyAtla', t.atla, [['okunan', 'Yalnız okunanlar'], ['hepsi', 'Hepsi']], 'tercih-atla') + '</span></div>' +
      '<div class="oy-set-hd">Tuşlar</div>' +
      Object.keys(TUS_ADLARI).map(k => tusSatiri(k, t)).join('') +
      kontrolHtml +
      '<div class="oy-set-row"><span>Pencere</span><button class="b sec oy-tercih-btn" data-a="oyTamEkran" data-tur="tam-ekran">' + (typeof ic === 'function' ? ic('fit', 13) : '') + 'Tam ekran</button></div>' +
      '</div>';
  });

  /* ---------- satır denetçisi (auto + kesme + satırdan oyna) ---------- */
  ROWL.kanca('satirDenetci', b => {
    if (!b || (b.t !== 'line' && b.t !== 'narr')) return '';
    const okundu = OY._okunduMu(b.id);
    return '<div class="oy-satir-ek">' +
      '<div class="oy-set-hd">Oynatım</div>' +
      '<label><span class="lab">Bu satırdan sonra otomatik ilerle (saniye)</span>' +
      '<input class="field" type="number" min="0" step="0.5" value="' + (b.auto != null ? escX(b.auto) : '') + '" placeholder="Kapalı" data-oy-auto="' + escX(b.id) + '" data-tur="satir-otomatik" aria-label="Satır otomatik ilerleme süresi"></label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
      '<button class="b sec oy-ek-btn" data-a="oyKesme" data-b="' + escX(b.id) + '" data-tur="kesme-noktasi" aria-pressed="' + !!b.kesme + '">' + (b.kesme ? 'Kesme noktasını kaldır' : 'Burada dur') + '</button>' +
      '<button class="b sec oy-ek-btn" data-a="oySatirdanOyna" data-b="' + escX(b.id) + '" data-tur="satirdan-oyna">Bu satırdan oyna</button>' +
      '</div>' +
      '<p class="cap" style="margin:8px 0 0">' + (b.kesme ? 'Kesme noktası var; oyunda bu satırda durulur. ' : '') + (okundu ? 'Bu satır okundu işaretli.' : 'Bu satır henüz okunmadı.') + '</p>' +
      '</div>';
  });

  /* ---------- yan bölüm: hata ayıklayıcı ---------- */
  function varGirdiHtml(v, val) {
    const ad = escX(v.name);
    if (typeof v.v === 'boolean' || v.t === 'bool') {
      const evet = val === true || val === 'true' || val === 'Evet' || val === 1;
      return '<select class="field" data-oy-var="' + escX(v.id) + '" data-tur="debug-degisken" aria-label="' + ad + ' değeri"><option value="true"' + (evet ? ' selected' : '') + '>Evet</option><option value="false"' + (!evet ? ' selected' : '') + '>Hayır</option></select>';
    }
    if (typeof v.v === 'number' || v.t === 'num') {
      return '<input class="field" type="number" value="' + escX(val != null ? val : v.v) + '" data-oy-var="' + escX(v.id) + '" data-tur="debug-degisken" aria-label="' + ad + ' değeri">';
    }
    return '<input class="field" value="' + escX(val != null ? String(val) : '') + '" data-oy-var="' + escX(v.id) + '" data-tur="debug-degisken" aria-label="' + ad + ' değeri">';
  }
  ROWL.kanca('yanBolum', () => {
    const st = OY.st;
    if (!st) return '';
    const profiller = (typeof S !== 'undefined' && S.project && S.project.testProfiller) || [];
    return '<div class="oy-debug"><span class="lab">Hata ayıklama</span>' +
      (OY.kesmede ? '<div class="cap oy-debug-not">Kesme noktasında duruldu. Adım ile geç.</div>' : '') +
      '<div class="oy-debug-btns">' +
      '<button class="b sec oy-ek-btn" data-a="oyDebugDuraklat" data-tur="debug-duraklat" aria-pressed="' + !!OY.debugDuraklat + '">' + (OY.debugDuraklat ? 'Sürdür' : 'Duraklat') + '</button>' +
      '<button class="b sec oy-ek-btn" data-a="oyDebugAdim" data-tur="debug-adim">Adım</button>' +
      '</div>' +
      '<span class="lab">Değişkenler</span>' +
      (((typeof S !== 'undefined' && S.vars) || []).length
        ? S.vars.map(v => '<div class="oy-debug-var"><span>' + escX(v.name) + '</span>' + varGirdiHtml(v, st.vars ? st.vars[v.id] : undefined) + '</div>').join('')
        : '<div class="cap">Henüz değişken yok.</div>') +
      '<span class="lab">Test profili</span>' +
      '<div class="oy-debug-profil"><input class="field" id="oyProfilAd" placeholder="Profil adı" data-tur="test-profil-adi" aria-label="Test profili adı">' +
      '<button class="b sec oy-ek-btn" data-a="oyProfilKaydet" data-tur="test-profil-kaydet">Güncel değerleri kaydet</button></div>' +
      '<select class="field" id="oyProfilSec" data-tur="test-profil-sec" aria-label="Test profili seç">' +
      (profiller.length ? profiller.map((p, i) => '<option value="' + i + '">' + escX(p.ad) + '</option>').join('') : '<option value="">Profil yok</option>') +
      '</select>' +
      '<button class="b sec oy-ek-btn" data-a="oyProfilUygula" data-tur="test-profil-uygula"' + (profiller.length ? '' : ' disabled') + '>Bu profille baştan oyna</button>' +
      '</div>';
  });

  /* ---------- eylemler ---------- */
  A.oyKayitSayfa = el => {
    const toplam = Math.max(1, Math.ceil(yuvaSayi() / 6));
    OY._kayitSayfa = Math.max(1, Math.min(toplam, (OY._kayitSayfa || 1) + (Number(el.dataset.yon) || 0)));
    OY.draw(false);
  };
  A.oyHizliKaydet = (el, e) => { e && e.stopPropagation(); OY._hizliKaydet(); OY.qmenuOpen = false; if (OY.screen === 'play') OY.draw(false); };
  A.oyHizliYukle = (el, e) => { e && e.stopPropagation(); OY.qmenuOpen = false; OY._hizliYukle(); };
  A.oyTamEkran = (el, e) => {
    e && e.stopPropagation();
    try {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      const g = OY.gameEl();
      const p = g && g.requestFullscreen ? g.requestFullscreen() : null;
      if (p && p.catch) p.catch(() => toast('Tam ekran bu tarayıcıda açılamadı'));
      else if (!g || !g.requestFullscreen) toast('Tam ekran bu tarayıcıda açılamadı');
    } catch (err) { toast('Tam ekran bu tarayıcıda açılamadı'); }
  };
  A.oyOlcek = el => { tercih.olcek = Number(el.dataset.v) || 1; tercihKaydet(); OY.draw(false); };
  A.oyTercihAnahtar = el => { const k = el.dataset.k; tercih[k] = !tercih[k]; tercihKaydet(); OY.draw(false); };
  A.oyKutuKonumu = el => { tercih.kutuKonumu = el.dataset.v === 'ust' ? 'ust' : 'alt'; tercihKaydet(); OY.draw(false); };
  A.oyAtla = el => { tercih.atla = el.dataset.v === 'hepsi' ? 'hepsi' : 'okunan'; tercihKaydet(); OY.draw(false); };
  A.oyTusAta = el => { OY._tusBekle = el.dataset.k; toast('Yeni tuş: ' + (TUS_ADLARI[el.dataset.k] || el.dataset.k) + ' için bir tuşa bas (Esc iptal)'); OY.draw(false); };
  /* Z2/OY-39: kontrol eşleme eylemleri */
  A.oyKontrolKb = el => {
    OY._tusBekle = el.dataset.k; OY._padBekle = null;
    toast('Yeni klavye tuşu: ' + (TUS_ADLARI[el.dataset.k] || (KONTROL_EYLEMLERI.find(x => x.kb === el.dataset.k) || {}).ad || el.dataset.k) + ' için bir tuşa bas (Esc iptal)');
    OY.draw(false);
  };
  A.oyKontrolPad = el => {
    OY._padBekle = el.dataset.k; OY._tusBekle = null; OY._sanalPad = true;
    toast('Yeni kumanda düğmesi: kumandada bir düğmeye bas ya da sanal kumandadan seç');
    OY.draw(false);
  };
  A.oyKontrolVarsayilan = el => {
    tercih.tuslar = { ...TUS_VARSAYILAN };
    tercih.kumanda = { ...KONTROL_VARSAYILAN_PAD };
    OY._tusBekle = null; OY._padBekle = null;
    tercihKaydet(); OY.draw(false);
    toast('Kontroller varsayılana döndü');
  };
  A.oySanalKumanda = el => {
    OY._sanalPad = !OY._sanalPad;
    if (!OY._sanalPad) OY._padBekle = null;
    OY.draw(false);
  };
  A.oySanalPadKapat = () => { OY._sanalPad = false; OY._padBekle = null; OY.draw(false); };
  A.oySanalPad = el => {
    const eylem = el.dataset.eylem;
    if (OY._padBekle) {
      const hedef = OY._padBekle;
      tercih.kumanda[hedef] = KONTROL_VARSAYILAN_PAD[eylem] !== undefined ? KONTROL_VARSAYILAN_PAD[eylem] : 0;
      OY._padBekle = null;
      tercihKaydet();
      toast('Kumanda düğmesi atandı: ' + padMetni(tercih.kumanda[hedef]));
      OY.draw(false);
      return;
    }
    OY._kumandaEylemi(eylem);
  };

  A.oyKesme = el => {
    const [b] = blockById(el.dataset.b);
    if (!b || typeof mut !== 'function') return;
    mut(b.kesme ? 'Kesme noktası kaldırıldı' : 'Kesme noktası konuldu', () => { if (b.kesme) delete b.kesme; else b.kesme = true; });
  };
  A.oySatirdanOyna = el => {
    const [b, sid] = blockById(el.dataset.b);
    if (!b || !sid || typeof S === 'undefined' || !S.scenes[sid]) return;
    OY.stop(); OY.inline = false;
    OY.st = { sid: sid, startSid: S.start, bi: -1, vars: Object.fromEntries((S.vars || []).map(v => [v.id, v.v])), path: [sid], last: null, choice: null, ended: false, wait: null };
    OY.hist = []; OY.chg = new Set(); OY.qmenuOpen = false; OY.screen = 'play'; OY.backScreen = 'play'; OY.screenStack = [];
    OY.kesmede = null; OY._kesmeIzin = null; OY.debugDuraklat = false; OY._adimIzin = false; OY._bekleFxUntil = 0;
    OY._sure = 0; OY._sureBasla = Date.now();
    const idx = (S.scenes[sid].blocks || []).indexOf(b);
    OY.st.bi = idx - 1;
    try { if (typeof sayfaAc === 'function') sayfaAc('oyna', { tamEkran: true }); } catch (e) { }
    setTimeout(() => { try { OY._hk('sahneGiris', sid, OY); OY.step(); } catch (e) { console.warn('Satırdan başlatılamadı:', e); } }, 40);
    toast('Bu satırdan başlanıyor');
  };
  A.oyDebugDuraklat = (el, e) => {
    e && e.stopPropagation();
    OY.debugDuraklat = !OY.debugDuraklat;
    if (OY.debugDuraklat) { OY.stop(); clearTimeout(OY.autoT); }
    OY.draw(false);
    if (!OY.debugDuraklat) OY.queueAuto();
  };
  A.oyDebugAdim = (el, e) => {
    e && e.stopPropagation();
    OY._adimIzin = true;
    try { if (OY.typing || OY._typeWaitT) OY.finishType(); else OY.next(); }
    finally { OY._adimIzin = false; }
    if (OY._hkHtml) OY.side();
  };
  A.oyProfilKaydet = el => {
    const inp = document.getElementById('oyProfilAd');
    const ad = ((inp && inp.value) || '').trim() || ('Profil ' + (((typeof S !== 'undefined' && S.project && S.project.testProfiller) || []).length + 1));
    if (typeof mut !== 'function') return;
    mut('Test profili kaydedildi', () => {
      if (!Array.isArray(S.project.testProfiller)) S.project.testProfiller = [];
      S.project.testProfiller.push({ ad: ad, vars: JSON.parse(JSON.stringify((OY.st && OY.st.vars) || {})) });
    });
    toast('Test profili kaydedildi: ' + ad);
  };
  A.oyProfilUygula = el => {
    const sel = document.getElementById('oyProfilSec');
    const liste = (typeof S !== 'undefined' && S.project && S.project.testProfiller) || [];
    const p = liste[sel ? Number(sel.value) : 0];
    if (!p) { toast('Uygulanacak profil yok'); return; }
    OY._testVars = JSON.parse(JSON.stringify(p.vars || {}));
    OY.reset(S.start);
    toast('Profil uygulandı: ' + p.ad);
  };

  /* ---------- tuş yakalama: atama + hızlı tuşlar (çekirdeğin F5'inden önce) ---------- */
  document.addEventListener('keydown', e => {
    if (OY._tusBekle) {
      const k = OY._tusBekle;
      if (e.key === 'Escape' && k !== 'duraklat') { OY._tusBekle = null; toast('Tuş atama iptal edildi'); }
      else { tercih.tuslar[k] = e.key; tercihKaydet(); OY._tusBekle = null; toast('Tuş atandı: ' + tusMetni(e.key)); }
      e.preventDefault(); e.stopPropagation();
      if (typeof OY.draw === 'function') OY.draw(false);
      return;
    }
    let aktif = false;
    try { aktif = (typeof panelGorunur === 'function') && (panelGorunur('oyna') || (panelGorunur('sahne') && typeof U !== 'undefined' && U.stagePlay)); } catch (err) { }
    if (!aktif && !OY.inline && OY.screen && OY.screen !== 'title') aktif = true;
    if (!aktif) return;
    const hedef = e.target;
    if (hedef && hedef.closest && hedef.closest('input,textarea,select,[contenteditable=true]')) return;
    /* Z2/OY-37: seçimde ok tuşları odağı gezdirir, ilerlet tuşu odaklı seçeneği seçer */
    if (OY.st && OY.st.choice && OY.screen === 'play') {
      const yonKey = { yukari: OY._tusAd('yukari'), asagi: OY._tusAd('asagi'), sol: OY._tusAd('sol'), sag: OY._tusAd('sag') };
      const yon = Object.keys(yonKey).find(k => e.key === yonKey[k]);
      if (yon) { e.preventDefault(); e.stopPropagation(); OY._kumandaEylemi(yon); return; }
      if (e.key === OY._tusAd('ilerle') && !(hedef && hedef.closest && hedef.closest('button'))) { e.preventDefault(); e.stopPropagation(); OY.pick(Number(OY._secimOdakOpt) || 0); return; }
    }
    if (e.key === OY._tusAd('hizliKayit')) { e.preventDefault(); e.stopPropagation(); OY._hizliKaydet(); }
    else if (e.key === OY._tusAd('hizliYukle')) { e.preventDefault(); e.stopPropagation(); OY._hizliYukle(); }
  }, true);

  /* ---------- ayar girişleri: dil, satır auto, değişken değeri, kutu saydamlığı ---------- */
  document.addEventListener('change', e => {
    const t = e.target;
    if (!t.closest) return;
    const dilSel = t.closest('[data-oy-tercih]');
    if (dilSel) { tercih.dil = dilSel.value || 'tr'; tercihKaydet(); OY.draw(false); return; }
    const au = t.closest('[data-oy-auto]');
    if (au) {
      const [b] = blockById(au.dataset.oyAuto);
      if (!b || typeof mut !== 'function') return;
      const v = parseFloat(au.value);
      mut('Satır otomatik ilerleme', () => { if (isNaN(v) || v <= 0) delete b.auto; else b.auto = v; });
      return;
    }
    const vr = t.closest('[data-oy-var]');
    if (vr && OY.st && OY.st.vars) {
      const id = vr.dataset.oyVar;
      const def = ((typeof S !== 'undefined' && S.vars) || []).find(x => x.id === id);
      let val = vr.value;
      if (def && (typeof def.v === 'boolean' || def.t === 'bool')) val = val === 'true';
      else if (def && (typeof def.v === 'number' || def.t === 'num')) { const n = Number(val); val = isNaN(n) ? 0 : n; }
      OY.st.vars[id] = val;
      if (OY.chg) OY.chg.add(id);
      OY.draw(false);
    }
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t.closest) return;
    const rop = t.closest('[data-oy-kutu-op]');
    if (rop) {
      tercih.kutuSaydam = clampSayi(rop.value, 40, 100, 100);
      const lab = rop.closest('.oy-set-row') && rop.closest('.oy-set-row').querySelector('.num');
      if (lab) lab.textContent = tercih.kutuSaydam + '%';
      OY._tercihUygula(); tercihKaydet();
      return;
    }
    /* oynarken düzenleme: Yaz'da metin değişince oyundaki satır anında güncellenir */
    if (!t.closest('.doc')) return;
    const blkEl = t.closest('[data-b]');
    const bid = blkEl && blkEl.dataset.b;
    if (!bid || !OY.st || OY.st.last !== bid) return;
    const [b] = blockById(bid);
    if (!b) return;
    const g = typeof OY.gameEl === 'function' ? OY.gameEl() : null;
    const p = g && g.querySelector('#say p');
    if (!p) return;
    if (OY.typing || OY._typeWaitT) OY.finishType();
    p.innerHTML = ROWL.metin(typeof OY._metni === 'function' ? OY._metni(b) : b.text, { b: b, OY: OY, yer: 'oyun' });
    canliParmak = b.id + '|' + (b.text || '');
  });

  /* mut() yoluyla gelen metin değişimleri için hafif denetim */
  setInterval(() => {
    try {
      if (!OY.st || !OY.st.last) return;
      let gorunur = false;
      try { gorunur = (typeof panelGorunur === 'function' && panelGorunur('oyna')) || OY.inline === true; } catch (e) { }
      if (!gorunur) return;
      const [b] = blockById(OY.st.last);
      if (!b) return;
      const f = b.id + '|' + (b.text || '');
      if (!canliParmak) { canliParmak = f; return; }
      if (canliParmak === f) return;
      const g = OY.gameEl(); const p = g && g.querySelector('#say p');
      if (!p) return;
      if (OY.typing || OY._typeWaitT) OY.finishType();
      p.innerHTML = ROWL.metin(typeof OY._metni === 'function' ? OY._metni(b) : b.text, { b: b, OY: OY, yer: 'oyun' });
      canliParmak = f;
    } catch (e) { }
  }, 400);

  /* Z2/OY-39: Gamepad API anketi — A ilerlet/seç, B geri, yönler seçeneklerde gezinir, Start duraklatır */
  function oyunAktifMi() {
    try { if ((typeof panelGorunur === 'function' && panelGorunur('oyna')) || OY.inline) return true; } catch (e) { }
    return !!(OY.st && OY.screen && OY.screen !== 'title');
  }
  let padOnceki = [];
  setInterval(() => {
    const el = document.querySelector('[data-tur="kumanda-durumu"]');
    if (el) el.textContent = kumandaDurumMetni();
  }, 1000);
  setInterval(() => {
    let gp = null;
    try { gp = navigator.getGamepads && [...navigator.getGamepads()].find(g => g && g.connected && g.buttons); } catch (e) { }
    if (!gp) { padOnceki = []; return; }
    const simdiki = gp.buttons.map(b => !!b.pressed);
    /* atama bekleniyorsa ilk basılan fiziksel düğme eşlenir */
    if (OY._padBekle) {
      const idx = simdiki.findIndex(p => p);
      if (idx >= 0) {
        tercih.kumanda[OY._padBekle] = idx; tercihKaydet();
        const hedef = OY._padBekle; OY._padBekle = null;
        toast('Kumanda düğmesi atandı: ' + padMetni(idx));
        try { if (typeof log === 'function') log('Kumanda düğmesi atandı (' + hedef + ' → ' + padMetni(idx) + ')', 'info', 'oyun'); } catch (e) { }
        if (OY.screen === 'settings' && typeof OY.draw === 'function') OY.draw(false);
      }
      padOnceki = simdiki; return;
    }
    if (!oyunAktifMi()) { padOnceki = simdiki; return; }
    for (let i = 0; i < simdiki.length; i++) {
      if (!simdiki[i] || padOnceki[i]) continue;
      const eylem = Object.keys(KONTROL_VARSAYILAN_PAD).find(k => OY._padAd(k) === i);
      if (eylem) OY._kumandaEylemi(eylem);
    }
    padOnceki = simdiki;
  }, 80);
  try {
    addEventListener('gamepadconnected', e => {
      const ad = e.gamepad && e.gamepad.id ? String(e.gamepad.id).slice(0, 48) : 'oyun kumandası';
      toast('Oyun kumandası bağlandı: ' + ad);
      log('Oyun kumandası bağlandı: ' + ad, 'info', 'oyun');
    });
    addEventListener('gamepaddisconnected', () => { toast('Oyun kumandası ayrıldı'); log('Oyun kumandası ayrıldı', 'warn', 'oyun'); });
  } catch (e) { }

  OY._tercihUygula();
})();
