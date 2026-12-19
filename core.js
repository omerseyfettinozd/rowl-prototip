/* Rowl prototip çekirdeği: durum, geri al, yönlendirme, ortak katmanlar. */
const S = JSON.parse(JSON.stringify(SEED));
const U = { view: 'projeler', scene: 's1', sel: { k: 'block', id: 'b3' }, left: 'sahneler', zoom: 1, pan: { x: 40, y: 70 }, open: { c1: true, c2: false }, dirty: false, unsaved: false, unsavedCount: 0, recoveryDismissed: false, stagePlay: false, pvStep: null };
/* kurtarma işareti: yalnız önceki oturumda kaydedilmemiş değişiklik kaldıysa (açılış anındaki kopya) kart görünür */
const RECOVERY_KEY = 'rowl-recovery-v1';
const RECOVERY_KAPALI_KEY = 'rowl-recovery-kapali-v1';
let _kurtarmaBoot = null;
try { const r = JSON.parse(localStorage.getItem(RECOVERY_KEY) || 'null'); if (r && r.name) { _kurtarmaBoot = r; if (localStorage.getItem(RECOVERY_KAPALI_KEY) === String(r.time)) _kurtarmaBoot.kapali = true; } } catch (e) { }
window._rowlKurtarma = () => (_kurtarmaBoot && !_kurtarmaBoot.kapali ? _kurtarmaBoot : null);
window._rowlKurtarmaYaz = () => { try { localStorage.setItem(RECOVERY_KEY, JSON.stringify({ name: S.project?.name || '', time: Date.now() })); } catch (e) { } };
window._rowlKurtarmaKapat = () => { if (!_kurtarmaBoot) return; _kurtarmaBoot.kapali = true; try { localStorage.setItem(RECOVERY_KAPALI_KEY, String(_kurtarmaBoot.time)); } catch (e) { } };
window._rowlKurtarmaGeriAl = () => { if (_kurtarmaBoot) _kurtarmaBoot.kapali = false; try { localStorage.removeItem(RECOVERY_KAPALI_KEY); } catch (e) { } };
window._rowlKurtarmaTemizle = () => { _kurtarmaBoot = null; try { localStorage.removeItem(RECOVERY_KEY); localStorage.removeItem(RECOVERY_KAPALI_KEY); } catch (e) { } };
/* A-03/B-08: kayıt zaman damgasından göreli süre (az önce / N dk önce / N saat önce / tarih) */
window._rowlGoreliZaman = (time) => {
  const t = Number(time);
  if (!isFinite(t) || !t) return 'az önce';
  const fark = Date.now() - t;
  if (fark < 60 * 1000) return 'az önce';
  const dk = Math.floor(fark / 60000);
  if (dk < 60) return dk + ' dk önce';
  const sa = Math.floor(dk / 60);
  if (sa < 24) return sa + ' saat önce';
  const d = new Date(t); const p2 = n => String(n).padStart(2, '0');
  return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
const V = {}; // görünüm çiziciler
const A = {}; // eylemler
const SAYFA = window.SAYFA = window.SAYFA || {}; // D2: sayfa panelleri (DOCK çizim anında okur)
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, s = 16, c = 'currentColor', w = 1.5) => n === 'play'
  ? `<svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="${c}" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 00.9.5l7.6-4.8a.6.6 0 000-1L5.9 2.7a.6.6 0 00-.9.5z"/></svg>`
  : n === 'pause' ? `<svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="${c}" aria-hidden="true"><rect x="4" y="3" width="2.8" height="10" rx="1"/><rect x="9.2" y="3" width="2.8" height="10" rx="1"/></svg>`
  : `<svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const KIND = { narr: ['book', 'Anlatım'], line: ['talk', 'Konuşma'], choice: ['choice', 'Seçim'], jump: ['jump', 'Sahneye git'], cond: ['cond', 'Koşul'], bg: ['image', 'Arka plan'], music: ['music', 'Müzik'] };
const POS = { sol: 'Sol', orta: 'Orta', sag: 'Sağ' };
const POSX = { sol: 26, orta: 50, sag: 74 };
let uid = 100; const nid = p => p + (++uid);
/* Z2-1: proje her yüklendiğinde (açılış, proje değişimi, içe aktarma, sürüm geri
   yükleme, geri al) sayacı, projede görünen en büyük sayısal kimlik ekinin üstüne çıkar.
   Böylece yenilenmiş sayfada yeni bloklar eski kimliklerle çakışmaz. */
function uidYukselt(kok) {
  let enBuyuk = uid;
  const aday = s => { const m = /^([A-Za-z]+)(\d+)$/.exec(String(s)); if (m) enBuyuk = Math.max(enBuyuk, Number(m[2])); };
  const gor = (v, derinlik) => {
    if (derinlik > 40 || v == null) return;
    if (typeof v === 'string') { aday(v); return; }
    if (Array.isArray(v)) { v.forEach(x => gor(x, derinlik + 1)); return; }
    if (typeof v === 'object') { for (const k of Object.keys(v)) { aday(k); gor(v[k], derinlik + 1); } }
  };
  try { gor(kok || S, 0); } catch (e) { }
  if (enBuyuk > uid) uid = enBuyuk;
  return uid;
}
window.ROWL_UID_YUKSELT = uidYukselt;

/* proje ekran ayarı: yön, tasarım çözünürlüğü, uyum, bant rengi, güvenli alan */
const SCREEN_KEY = 'rowl-screen-v1';
const DEFAULT_SCREEN = { yon: 'yatay', w: 1920, h: 1080, uyum: 'ayni', bant: '#000000', safe: false };
function projectScreen() {
  if (!S.project) S.project = { name: 'Fener Kulesi' };
  const cur = S.project.screen && typeof S.project.screen === 'object' ? S.project.screen : {};
  const yon = ['yatay', 'dikey', 'ikisi'].includes(cur.yon) ? cur.yon : DEFAULT_SCREEN.yon;
  const w = Math.max(320, Math.min(7680, Math.round(Number(cur.w) || DEFAULT_SCREEN.w)));
  const h = Math.max(320, Math.min(7680, Math.round(Number(cur.h) || DEFAULT_SCREEN.h)));
  const uyum = ['ayni', 'doldur', 'genisle'].includes(cur.uyum) ? cur.uyum : DEFAULT_SCREEN.uyum;
  const bant = typeof cur.bant === 'string' && /^#[0-9a-fA-F]{6}$/.test(cur.bant) ? cur.bant : DEFAULT_SCREEN.bant;
  const safe = !!cur.safe;
  S.project.screen = { yon, w, h, uyum, bant, safe };
  return S.project.screen;
}
function applyProjectScreen() {
  const sc = projectScreen();
  const r = document.documentElement;
  r.style.setProperty('--proj-w', String(sc.w));
  r.style.setProperty('--proj-h', String(sc.h));
  r.dataset.projOrient = sc.h > sc.w ? 'portrait' : 'landscape';
}
function saveProjectScreen() {
  try { localStorage.setItem(SCREEN_KEY, JSON.stringify(projectScreen())); } catch (e) { }
}
function loadProjectScreen() {
  try {
    const raw = localStorage.getItem(SCREEN_KEY);
    if (raw) S.project.screen = { ...DEFAULT_SCREEN, ...JSON.parse(raw) };
  } catch (e) { }
  applyProjectScreen();
}
loadProjectScreen();

/* konsol günlüğü */
const LOGS = [];
function logTime() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
/* Z2/GT-05: yapılandırılmış günlük girdisi {zaman, seviye, kaynak, ileti};
   eski alanlar (time/level/msg) geriye uyum için korunur. Kaynak verilmezse
   çağıran dosyadan sezilir (oyna → oyun, betik → betik, ses → ses, öteki → editör). */
const LOG_KAYNAKLARI = ['oyun', 'betik', 'editör', 'ses'];
function logKaynakBul(kaynak) {
  const duzelt = s => {
    const t = String(s || '').toLocaleLowerCase('tr');
    if (t.includes('oyun') || t === 'game') return 'oyun';
    if (t.includes('betik') || t === 'script') return 'betik';
    if (t.includes('ses') || t === 'audio') return 'ses';
    if (t.includes('edit')) return 'editör';
    return null;
  };
  const dogrudan = duzelt(kaynak);
  if (dogrudan) return dogrudan;
  try {
    const satirlar = String(new Error().stack || '').split('\n');
    for (const satir of satirlar) {
      const m = /\/([A-Za-z0-9_.-]+\.js)(?::\d+)?(?::\d+)?/.exec(satir);
      if (!m || m[1] === 'core.js') continue;
      const dosya = m[1].toLocaleLowerCase('tr');
      if (dosya.includes('betik')) return 'betik';
      if (dosya.includes('ses')) return 'ses';
      if (dosya.startsWith('oyna') || dosya.includes('oynatim') || dosya.includes('oyun-turleri')) return 'oyun';
      return 'editör';
    }
  } catch (e) { }
  return 'editör';
}
function log(msg, level = 'info', kaynak) {
  const norm = level === 'warn' || level === 'uyari' ? 'warn' : (level === 'err' || level === 'error' || level === 'hata' ? 'err' : 'info');
  const ileti = String(msg);
  LOGS.unshift({ id: nid('lg'), zaman: new Date().toISOString(), time: logTime(), seviye: norm, level: norm, kaynak: logKaynakBul(kaynak), ileti: ileti, msg: ileti });
  if (LOGS.length > 200) LOGS.pop();
  if (window.DOCK && !window._inRender && $('[data-dk-panel="konsol"]')) DOCK.refresh(['konsol']);
}
function clearLogs() {
  LOGS.length = 0;
  if (window.DOCK && $('[data-dk-panel="konsol"]')) DOCK.refresh(['konsol']);
}
log('Proje yüklendi: ' + (S.project?.name || 'Rowl'), 'info');

/* geri al / yinele */
const H = {
  past: [],
  fut: [],
  meta: [],
  futMeta: [],
  syncMeta() {
    while (this.meta.length < this.past.length) this.meta.push({ label: 'Düzenleme', time: logTime() });
    if (this.meta.length > this.past.length) this.meta.length = this.past.length;
    while (this.futMeta.length < this.fut.length) this.futMeta.push({ label: 'Düzenleme', time: logTime() });
    if (this.futMeta.length > this.fut.length) this.futMeta.length = this.fut.length;
  },
  jumpTo(targetIdx) {
    this.syncMeta();
    const curIdx = this.past.length;
    if (targetIdx === curIdx || targetIdx < 0 || targetIdx > curIdx + this.fut.length) return;
    while (this.past.length > targetIdx) {
      this.fut.push(snap());
      this.futMeta.push(this.meta.pop() || { label: 'Düzenleme', time: logTime() });
      restore(this.past.pop());
    }
    while (this.past.length < targetIdx && this.fut.length) {
      this.past.push(snap());
      this.meta.push(this.futMeta.pop() || { label: 'Düzenleme', time: logTime() });
      restore(this.fut.pop());
    }
    log('Geri alma geçmişinde konuma dönüldü', 'info');
    render();
    toast('Seçili geçmiş noktasına dönüldü');
  },
};
/* Geri alma anlık görüntüsüne giren kök alanlar. `projects` (genel proje listesi; rowlSVer'de proje değişiminde korunur)
   ve `versions` (içinde tam proje kopyaları taşır, kendi deposu rowl-surumler:<ad>) bilinçli olarak dışarıda kalır. */
const SNAP_KEYS = ['project', 'scenes', 'chapters', 'assets', 'characters', 'folders', 'start', 'vars', 'scripts', 'saves', 'translations', 'playerUi', 'gallery', 'achievements', 'mixer', 'voices', 'sozluk', 'esyalar', 'haritalar', 'yayin', 'muzikOdasi', 'mods', 'sesAyar', 'builds', 'telemetry'];
function snap() { const o = {}; for (const k of SNAP_KEYS) if (S[k] !== undefined) o[k] = S[k]; return JSON.stringify(o); }
function mut(label, fn) {
  H.syncMeta();
  H.past.push(snap());
  H.meta.push({ label: label || 'Değişiklik', time: logTime() });
  if (H.past.length > 80) { H.past.shift(); H.meta.shift(); }
  H.fut = [];
  H.futMeta = [];
  fn();
  sahneSeciminiDogrula();
  applyProjectScreen();
  saveProjectScreen();
  U.dirty = true;
  U.unsaved = true;
  U.unsavedCount = (U.unsavedCount || 0) + 1;
  savedSoon(true);
  window._rowlKurtarmaYaz?.();
  log('Değişiklik: ' + label, 'info');
  render();
}
/* A-02: geri al/yinele, sürüm geri yükleme ve mut sonrası U.scene/U.sel silinmiş sahneye/bloka işaret ediyorsa geçerli bir sahneye düşürülür */
function sahneSeciminiDogrula() {
  const sahneler = S.scenes || {};
  if (!sahneler[U.scene]) {
    const ilk = (S.start && sahneler[S.start]) ? S.start : Object.keys(sahneler)[0];
    if (ilk) U.scene = ilk;
  }
  if (U.sel && U.sel.k === 'scene' && U.sel.id !== U.scene && sahneler[U.scene]) U.sel = { k: 'scene', id: U.scene };
  else if (U.sel && U.sel.k === 'block') {
    let varMi = false;
    for (const sc of Object.values(sahneler)) { if ((sc.blocks || []).some(b => b.id === U.sel.id)) { varMi = true; break; } }
    if (!varMi && sahneler[U.scene]) U.sel = { k: 'scene', id: U.scene };
  }
  if (U.objScene && !sahneler[U.objScene]) { U.objScene = null; U.obj = null; }
}
function restore(j) { const o = JSON.parse(j); for (const k of SNAP_KEYS) if (!(k in o)) delete S[k]; Object.assign(S, o); uidYukselt(); sahneSeciminiDogrula(); applyProjectScreen(); saveProjectScreen(); }
A.undo = () => { if (!H.past.length) return; H.syncMeta(); H.fut.push(snap()); H.futMeta.push(H.meta.pop() || { label: 'Düzenleme', time: logTime() }); restore(H.past.pop()); log('Geri alındı', 'info'); render(); toast('Geri alındı'); };
A.redo = () => { if (!H.fut.length) return; H.syncMeta(); H.past.push(snap()); H.meta.push(H.futMeta.pop() || { label: 'Düzenleme', time: logTime() }); restore(H.fut.pop()); log('Yinelendi', 'info'); render(); };
A.saveProj = () => { window._rowlKurtarmaTemizle?.(); U.dirty = false; U.unsaved = false; U.unsavedCount = 0; const e = $('#saved'); if (e) e.textContent = 'Kaydedildi'; log('Proje kaydedildi: ' + (S.project?.name || ''), 'info'); toast('Kaydedildi (bu tarayıcıda)'); };
let saveT; function savedSoon(fromMut) {
  if (!fromMut) { U.unsaved = true; U.unsavedCount = (U.unsavedCount || 0) + 1; }
  clearTimeout(saveT);
  saveT = setTimeout(() => { U.dirty = false; const e = $('#saved'); if (e) e.textContent = 'Kaydedildi'; }, 900);
}

/* boş proje + bellek içi proje sözlüğü (ad -> S kopyası) */
window._rowlProjeler = window._rowlProjeler || {};
function rowlProjeyiKaydet() {
  if (window._rowlAtlaKaydet > 0) { window._rowlAtlaKaydet--; return; }
  const ad = S.project?.name;
  if (ad) window._rowlProjeler[ad] = JSON.parse(JSON.stringify(S));
}
window.ROWL_PROJE_KAYDET = rowlProjeyiKaydet;
function rowlDurumuSifirla() {
  H.past = []; H.fut = []; H.meta = []; H.futMeta = [];
  U.scene = 's1'; U.sel = { k: 'scene', id: 's1' }; U.obj = null; U.objScene = null; U.char = null; U.expr = null; U.clip = null; U.pvStep = null; U.stagePlay = false;
  U.dirty = false; U.unsaved = false; U.unsavedCount = 0; U.open = { c1: true }; U.left = 'sahneler'; U.leftS = 'nesneler'; U.pan = { x: 40, y: 70 }; U.zoom = 1; U.fitted = false;
  U.animOwner = null; U.animBack = null; U.back = null; U.fxFold = {}; U.compFold = {}; U.objOpen = {}; U.ctab = 'ifadeler'; U.sahneInspTab = 'obj';
  U.asset = null; U.ascope = 'proje'; U.afolder = null;
  if (window.OY) { OY.inline = false; OY.st = null; OY.stop?.(); }
}
function rowlNormalize() { if (window.ROWL) ROWL.cagir('normalize', S); }
function rowlOrnek() { if (window.ROWL) ROWL.cagir('ornek', S); }
function rowlOrnekMi(veri) { return !!(veri && veri.project && typeof SEED !== 'undefined' && SEED.project && veri.project.name === SEED.project.name && veri.start === SEED.start && veri.scenes && veri.scenes.s1); }
function rowlSVer(veri) {
  const projeler = Array.isArray(S.projects) ? S.projects : null;
  const ornekMi = rowlOrnekMi(veri);
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, JSON.parse(JSON.stringify(veri)));
  if (projeler) S.projects = projeler;
  rowlDurumuSifirla();
  applyProjectScreen();
  rowlNormalize();
  if (ornekMi) rowlOrnek();
  uidYukselt();
}
window.ROWL_BOS_PROJE = (ad, sablon) => {
  const adTemiz = String(ad ?? '').trim() || 'Yeni hikâye';
  if (S.project?.name !== adTemiz) rowlProjeyiKaydet();
  const veri = JSON.parse(JSON.stringify(SEED));
  if (!veri.project || typeof veri.project !== 'object') veri.project = {};
  veri.project.name = adTemiz;
  if (!veri.project.screen) veri.project.screen = JSON.parse(JSON.stringify(DEFAULT_SCREEN));
  veri.chapters = [{ id: 'c1', name: '1. Bölüm', scenes: ['s1'] }];
  veri.start = 's1';
  veri.characters = {};
  /* B-3/A-9: örnek proje (Fener Kulesi) verisi yeni projeye sızmasın. Yalnız uygulamanın hazır medya paketi (arka plan/ses/müzik) kalır, 'yerlesik' işaretli. */
  veri.assets = (veri.assets || []).filter(a => a.kind !== 'char' && a.kind !== 'font' && a.scope !== 'genel').map(a => ({ ...a, scope: 'proje', folder: 'Hazır içerik', yerlesik: true }))
    .concat((veri.assets || []).filter(a => a.scope === 'genel'));
  veri.folders = { proje: ['Hazır içerik'], genel: (SEED.folders && SEED.folders.genel) ? SEED.folders.genel.slice() : [] };
  veri.scripts = []; veri.translations = {}; veri.gallery = []; veri.achievements = []; veri.voices = {}; veri.versions = [];
  veri.saves = (veri.saves || []).map(sv => ({ slot: sv.slot, sceneId: null, date: '' }));
  if (veri.telemetry) veri.telemetry = { ...veri.telemetry, events: [] };
  try {
    const ts = veri.playerUi && veri.playerUi.screens;
    if (ts && ts.baslik && ts.baslik.texts) { ts.baslik.texts.title = adTemiz; ts.baslik.texts.sub = ''; }
    if (ts && ts.hud && ts.hud.texts) { ts.hud.texts.nameTag = 'Anlatıcı'; ts.hud.texts.sampleLine = 'Konuşma satırı burada görünür.'; }
    if (ts && ts.bildirim && ts.bildirim.texts) ts.bildirim.texts.body = '';
  } catch (e) { }
  veri.vars = sablon === 'secimli' ? [{ id: 'puan', name: 'Puan', v: 0 }] : [];
  veri.scenes = {
    s1: {
      title: 'Başlangıç', bg: sablon === 'gorsel' ? 'cliff' : null, x: 60, y: 120, blocks: [],
      objs: [
        { id: 'o1', name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
        { id: 'o7', name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] },
      ],
    },
  };
  rowlSVer(veri);
  saveProjectScreen();
  log('Boş proje oluşturuldu: ' + S.project.name, 'info');
  go('yaz');
};
window.ROWL_ORNEK_PROJE = () => {
  const ad = SEED.project?.name;
  if (S.project?.name !== ad) rowlProjeyiKaydet();
  rowlSVer(JSON.parse(JSON.stringify(SEED)));
  saveProjectScreen();
  log('Örnek proje açıldı: ' + S.project.name, 'info');
  go('yaz');
};

/* Hikâyem kaydı: öğrencinin kendi oyunu localStorage['rowl-hikayem'] içinde (S'nin JSON'u). */
const HIKAYEM_KEY = 'rowl-hikayem';
window.ROWL_HIKAYEM_KEY = HIKAYEM_KEY;
window.ROWL_HIKAYEM_OKU = () => {
  try {
    const kayit = JSON.parse(localStorage.getItem(HIKAYEM_KEY) || 'null');
    if (kayit && kayit.project && kayit.scenes && typeof kayit.scenes === 'object') return kayit;
  } catch (e) { }
  return null;
};
window.ROWL_HIKAYEM_VAR = () => !!window.ROWL_HIKAYEM_OKU();
window.ROWL_HIKAYEM_KAYDET = (zorla) => {
  try {
    if (!S.project || typeof S.project !== 'object') return false;
    if (!zorla && !S.project.hikayem) return false;
    S.project.hikayem = true;
    S.project.hikayemTime = Date.now();
    localStorage.setItem(HIKAYEM_KEY, JSON.stringify(S));
    return true;
  } catch (e) { return false; }
};
window.ROWL_HIKAYEM_YAZ = window.ROWL_HIKAYEM_KAYDET;
window.ROWL_HIKAYEM_AC = () => {
  const kayit = window.ROWL_HIKAYEM_OKU();
  if (!kayit) return false;
  if (S.project?.name !== kayit.project?.name) rowlProjeyiKaydet();
  kayit.project.hikayem = true;
  rowlSVer(kayit);
  if (S.project && typeof S.project === 'object') S.project.hikayem = true;
  try {
    const ilkSahneId = (S.start && S.scenes?.[S.start]) ? S.start : Object.keys(S.scenes || {})[0];
    if (ilkSahneId) { U.scene = ilkSahneId; U.sel = { k: 'scene', id: ilkSahneId }; }
  } catch (e) { }
  saveProjectScreen();
  log('Hikâyem açıldı: ' + (S.project?.name || ''), 'info');
  go('yaz');
  return true;
};

/* yardımcılar */
const scene = (id = U.scene) => S.scenes?.[id];
const sceneArt = s => !s ? '' : s.bgUrl ? `<img src="${s.bgUrl}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` : s.bg ? ART.scene(s.bg) : `<div style="position:absolute;inset:0;background:var(--can)" aria-hidden="true"></div>`;
const blockById = id => { for (const [sid, sc] of Object.entries(S.scenes)) { const b = sc.blocks.find(x => x.id === id); if (b) return [b, sid]; } return [null, null]; };
function reach() { const seen = new Set([S.start]); const st = [S.start]; while (st.length) { const s = S.scenes[st.pop()]; if (!s) continue; for (const b of s.blocks) { const tos = b.t === 'choice' ? b.options.map(o => o.to) : b.t === 'jump' ? [b.to] : b.t === 'cond' ? [b.to, b.elseTo] : []; for (const t of tos) if (t && !seen.has(t) && S.scenes[t]) { seen.add(t); st.push(t); } } } return seen; }
function edges() { const out = []; for (const [sid, s] of Object.entries(S.scenes)) s.blocks.forEach(b => { if (b.t === 'choice') b.options.forEach((o, i) => o.to && out.push({ from: sid, to: o.to, i, n: b.options.length, label: o.text })); if (b.t === 'jump' && b.to) out.push({ from: sid, to: b.to, i: -1 }); }); return out; }
function sceneLines(sid = U.scene) { return (S.scenes[sid]?.blocks || []).filter(b => b.t === 'line' || b.t === 'narr'); }
function lastLine(sid) { const bl = (scene(sid)?.blocks || []).filter(b => b.t === 'line'); return bl[bl.length - 1]; }
function curLine() { if (U.sel.k === 'block') { const [b] = blockById(U.sel.id); if (b && b.t === 'line') return b; } return lastLine(U.scene); }
function selBlockInScene(sid = U.scene) {
  if (U.sel.k === 'block') {
    const [b, bsid] = blockById(U.sel.id);
    if (b && bsid === sid && (b.t === 'line' || b.t === 'narr')) return b;
  }
  return lastLine(sid) || sceneLines(sid)[0] || null;
}

/* ifadeler: karakter başına yazar tanımlı, sınırsız */
const MOUTH = { agiz1: '<path d="M10.3 12.9c.6 1.2 2.8 1.2 3.4 0z" fill="#3A2A24" stroke="#4A3A32" stroke-width="1"/>', agiz2: '<ellipse cx="12" cy="13.7" rx="1.8" ry="1.45" fill="#3A2A24" stroke="#4A3A32" stroke-width="1"/>' };
const SRC_TR = { ifade: 'Seçili ifade', kirp: 'Gözler kapalı', agiz1: 'Ağız yarı açık', agiz2: 'Ağız açık' };
function exprOf(cid, eid) { const c = S.characters[cid]; return c?.exprs.find(e => e.id === eid) || c?.exprs[0]; }
function exprHasImg(cid, eid) { const e = exprOf(cid, eid); return !!(e && (e.url || e.art)); }
const exprName = (cid, eid) => exprOf(cid, eid)?.name || 'İfade yok';
function exprArt(cid, eid, v = '', opt = {}) {
  const e = exprOf(cid, eid);
  if (v && v.startsWith('ifade:')) return exprArt(cid, v.slice(6), '', opt);
  if (v && v.startsWith('url:')) return `<img src="${v.slice(4)}" alt="" style="width:100%;display:block">`;
  if (!e) return `<div style="width:100%;aspect-ratio:200/250;display:flex;align-items:center;justify-content:center;color:var(--t4)">${ic('person', 28)}</div>`;
  if (e.url) return `<img src="${e.url}" alt="" style="width:100%;display:block">`;
  let s = ART.bust(e.art, { blink: v === 'kirp', bg: opt.bg });
  if (MOUTH[v]) s = s.replace(/<path d="[^"]*" stroke="#4A3A32" stroke-width="1.3"\/>/, MOUTH[v]);
  return s;
}
/* animasyon klibi: kare izi resmi seçer, değer izleri ana kareler arasında yumuşak geçer */
function animEval(clip, fr) {
  const o = { src: '', scale: 100, rot: 0, dx: 0, dy: 0, op: 100 };
  for (const tr of clip.tracks) {
    if (tr.off) continue;
    const ks = [...tr.keys].sort((a, b) => a.f - b.f); if (!ks.length) continue;
    if (tr.t === 'kare') { let k = ks[0]; for (const x of ks) if (x.f <= fr) k = x; o.src = k.src; continue; }
    if (tr.t === 'ses') continue;
    let a = ks[0], b = ks[ks.length - 1];
    for (let i = 0; i < ks.length - 1; i++) if (ks[i].f <= fr && ks[i + 1].f >= fr) { a = ks[i]; b = ks[i + 1]; break; }
    let v = a.v; if (b.f > a.f && fr >= a.f && fr <= b.f) { const t = (fr - a.f) / (b.f - a.f); const e = t * t * (3 - 2 * t); v = a.v + (b.v - a.v) * e; } else if (fr > b.f) v = b.v;
    ({ olcek: () => o.scale = v, donus: () => o.rot = v, konumx: () => o.dx = v, konumy: () => o.dy = v, saydam: () => o.op = v })[tr.t]?.();
  }
  return o;
}
const WHEN = { bosta: 'Boştayken hep', konusurken: 'Konuşurken', rastgele: 'Rastgele aralıkla', elle: 'Satırdan çağrılınca', giris: 'Sahneye girerken' };
const TRACK = { kare: ['image', 'Kare dizisi'], olcek: ['fit', 'Ölçek'], donus: ['undo', 'Döndürme'], konumx: ['back', 'Konum X'], konumy: ['down', 'Konum Y'], saydam: ['eye', 'Saydamlık'], ses: ['sound', 'Ses olayı'] };

/* sahne nesneleri: her nesne ad + konum + bileşenler; boş nesne başka nesneleri taşır */
function ensureObjs(sid) {
  const s = S.scenes[sid]; if (s.objs) return s.objs;
  const who = [...new Set(s.blocks.filter(b => b.t === 'line').map(b => b.who))];
  s.objs = [{ id: nid('o'), name: 'Arka plan', x: 50, y: 50, w: 100, lock: true, comps: [{ t: 'resim', bg: true }] },
    ...who.map(c => ({ id: nid('o'), name: S.characters[c]?.name || c, x: 50, y: 100, w: 30, comps: [{ t: 'karakter', char: c }] })),
    { id: nid('o'), name: 'Konuşma kutusu', x: 50, y: 84, w: 92, lock: true, comps: [{ t: 'kutu' }] }];
  return s.objs;
}
const objById = (id, sid = U.scene) => ensureObjs(sid).find(o => o.id === id);
const kidsOf = (id, sid = U.scene) => ensureObjs(sid).filter(o => o.parent === id);
function descOf(id, sid = U.scene) { const out = []; const st = [id]; while (st.length) { const p = st.pop(); kidsOf(p, sid).forEach(k => { out.push(k); st.push(k.id); }); } return out; }
function hiddenUp(o, sid = U.scene) { let p = o; while (p) { if (p.hidden) return true; p = p.parent && objById(p.parent, sid); } return false; }
function objVisLabel(o) {
  if (!o?.vis || o.vis.k === 'hep') return '';
  const n = Math.max(1, Number(o.vis.n) || 1);
  return o.vis.k === 'from' ? `${n}. satırdan` : o.vis.k === 'until' ? `${n}. satıra kadar` : '';
}
function objVisibleAt(o, lineNum, sid = U.scene) {
  if (hiddenUp(o, sid)) return false;
  if (!o?.vis || o.vis.k === 'hep' || !lineNum) return true;
  const n = Math.max(1, Number(o.vis.n) || 1);
  if (o.vis.k === 'from') return lineNum >= n;
  if (o.vis.k === 'until') return lineNum <= n;
  return true;
}

/* görünür alan (ekran klavyesi açıkken innerHeight değil, görsel alan): [üst, alt] */
function gorunurAlan(ancha) {
  const vv = window.visualViewport;
  let ust = 0, alt = innerHeight;
  if (vv && document.documentElement.classList.contains('klavye-acik')) {
    ust = vv.offsetTop; alt = vv.height + vv.offsetTop;
    /* hızlı ekle şeridi klavyenin üstünde duruyorsa menü onun altına inmesin (şeridin kendi menüsü hariç) */
    const q = document.querySelector('.dk-qbar');
    if (q && !(ancha && q.contains && q.contains(ancha))) alt = Math.min(alt, q.getBoundingClientRect().top);
  }
  return [ust, alt];
}
/* yüzen katman yerleşimi */
function placeFl(m, anchor, opt = {}) {
  const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: opt.x ?? 8, top: opt.y ?? 8, bottom: opt.y ?? 8, right: opt.x ?? 8 };
  let x = opt.x ?? r.left, y = opt.y ?? r.bottom + 6;
  const mw = m.offsetWidth; let mh = m.offsetHeight;
  const [gUst, gAlt] = gorunurAlan(anchor);
  if (x + mw > innerWidth - 8) x = innerWidth - mw - 8;
  if (document.documentElement.classList.contains('klavye-acik')) {
    /* klavye açık: menü yazılan alanı örtmesin; sığan yöne aç, sığmıyorsa geniş yöne açıp yüksekliği sınırla */
    /* P2-5 (M1-3): şeritten açılan menü odaktaki satırı örtmesin: satırın altındaki ya da üstündeki boşluğa yerleş */
    const ae0 = (document.activeElement && !m.contains(document.activeElement)) ? (m._ae0 = document.activeElement) : m._ae0;
    const odakSatir = anchor && anchor.closest && anchor.closest('.dk-qbar') && ae0 && ae0 !== document.body && ae0.closest ? (ae0.closest('.blk') || ae0) : null;
    const orc = odakSatir ? odakSatir.getBoundingClientRect() : null;
    const aBos = orc ? r.top - 6 - (orc.bottom + 6) : 0, uBos = orc ? orc.top - 6 - (gUst + 8) : 0;
    if (orc && Math.max(aBos, uBos) >= 150) {
      const alta = mh <= aBos || (mh > uBos && aBos >= uBos), bs = alta ? aBos : uBos;
      if (mh > bs) { m.style.maxHeight = Math.max(48, bs) + 'px'; mh = m.offsetHeight; }
      y = alta ? orc.bottom + 6 : Math.max(gUst + 8, orc.top - mh - 6);
    } else {
      const altBos = gAlt - (opt.y ?? r.bottom + 6) - 8, ustBos = (opt.y ?? r.top) - 6 - 8 - gUst;
      const asagi = mh <= altBos || (mh > ustBos && altBos >= ustBos);
      const bos = asagi ? altBos : ustBos;
      if (mh > bos) { m.style.maxHeight = Math.max(48, bos) + 'px'; mh = m.offsetHeight; }
      y = asagi ? (opt.y ?? r.bottom + 6) : Math.max(gUst + 8, (opt.y ?? r.top) - mh - 6);
    }
  } else if (y + mh > gAlt - 8) y = Math.max(8, (opt.y ?? r.top) - mh - 6);
  m.style.left = Math.max(8, x) + 'px'; m.style.top = y + 'px';
}
function popover(anchor, html, setup, opt = {}) {
  closeMenu();
  const m = document.createElement('div'); m.className = 'fl menu'; m.id = 'menu'; m.style.padding = '8px'; if (opt.w) m.style.width = opt.w + 'px';
  m.innerHTML = html; document.body.append(m); placeFl(m, anchor, opt);
  setup && setup(m); /* içerik çizildikten sonra gerçek yükseklikle yeniden yerleştir */
  placeFl(m, anchor, opt);
  m._key = e => { if (e.key === 'Escape') { e.preventDefault(); closeMenu(); } };
  document.addEventListener('keydown', m._key, true);
  setTimeout(() => document.addEventListener('pointerdown', closeOutside, true));
  return m;
}
/* yerinde ad değiştirme (prompt yok) */
function renameInline(el, cur, done) {
  const inp = document.createElement('input'); inp.className = 'field'; inp.value = cur; inp.style.height = '26px'; inp.style.width = '100%';
  el.replaceWith(inp); inp.focus(); inp.select();
  let fin = false; const end = ok => { if (fin) return; fin = true; const v = inp.value.trim(); if (ok && v && v !== cur) done(v); else render(); };
  inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); };
  inp.onblur = () => end(true); inp.onclick = e => e.stopPropagation();
}

/* P2-5: telefonda bildirim yazılan alanı / ders kartını örtmesin; üst ya da alt aday arasından az örtüleni seç */
function toastYerles(box) {
  const tel = window.matchMedia && matchMedia('(max-width:760px), (max-height:500px) and (orientation:landscape)').matches;
  if (!tel) { box.style.top = ''; box.style.bottom = ''; return; }
  const vv = window.visualViewport, vt = vv ? vv.offsetTop : 0, vb = vv ? vv.height + vv.offsetTop : innerHeight;
  const bh = box.offsetHeight || 56, av = [], ae = document.activeElement;
  if (ae && ae !== document.body && ae.matches && ae.matches('input,textarea,[contenteditable=""],[contenteditable="true"]')) av.push(ae.getBoundingClientRect());
  document.querySelectorAll('.tur-card,.tur-hap,.tur-alistirma').forEach(e => { if (e.getClientRects().length) av.push(e.getBoundingClientRect()); });
  let taban = vb - 8;
  document.querySelectorAll('.dk-qbar,.knav,.dk-actbar,.statusbar').forEach(e => { if (e.getClientRects().length) taban = Math.min(taban, e.getBoundingClientRect().top - 8); });
  const ustY = vt + 8, altY = taban - bh;
  const kes = y => av.reduce((t, r) => t + Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, y + bh) - Math.max(r.top, y)), 0);
  const klavye = document.documentElement.classList.contains('klavye-acik');
  const varsUst = klavye, kV = kes(varsUst ? ustY : altY), kD = kes(varsUst ? altY : ustY);
  const ustSec = kV > 0 && kD < kV ? !varsUst : varsUst;
  if (ustSec === varsUst) { box.style.top = ''; box.style.bottom = ''; return; }
  if (ustSec) { box.style.top = Math.round(ustY) + 'px'; box.style.bottom = 'auto'; }
  else { box.style.top = Math.round(altY) + 'px'; box.style.bottom = 'auto'; }
}

/* bildirim */
function toast(msg, undo) {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.append(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Geri al</button>' : ''}<button aria-label="Kapat" style="width:28px;padding:0;color:inherit;opacity:.6">${ic('close', 12)}</button>`;
  const bs = t.querySelectorAll('button'); if (undo) bs[0].onclick = () => { undo(); t.remove(); };
  bs[bs.length - 1].onclick = () => t.remove();
  box.append(t); if (box.children.length > 2) box.firstChild.remove();
  try { toastYerles(box); } catch (e) { }
  let left = undo ? 8000 : 5000, t0 = Date.now(), tm; const go = () => tm = setTimeout(() => t.remove(), left);
  t.onmouseenter = () => { clearTimeout(tm); left -= Date.now() - t0; }; t.onmouseleave = () => { t0 = Date.now(); go(); }; go();
}

/* onay penceresi */
function confirmDlg({ title, body, ok = 'Tamam', danger }) {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'scrim';
    w.innerHTML = `<div class="fl dlgw" role="alertdialog" aria-labelledby="dt"><div id="dt" style="font-size:15px;line-height:22px;font-weight:600">${esc(title)}</div><p style="margin:6px 0 0;color:var(--t2);line-height:20px;white-space:pre-line">${esc(body)}</p><div style="margin-top:20px;display:flex;justify-content:flex-end;gap:8px"><button class="b sec" data-x="0">Vazgeç</button><button class="b ${danger ? 'danger' : 'pri'}" data-x="1">${esc(ok)}</button></div></div>`;
    const close = v => { w.remove(); document.removeEventListener('keydown', k); res(v); };
    const k = e => { if (e.key === 'Escape') close(false); };
    w.onclick = e => { if (e.target === w) close(false); const x = e.target.closest('[data-x]'); if (x) close(x.dataset.x === '1'); };
    document.addEventListener('keydown', k); document.body.append(w); w.querySelector('[data-x="0"]').focus();
  });
}

/* açılır menü (alt menü destekli) */
let _menuStack = [];
function _renderMenuItems(items, hotIdx = -1) {
  return items.map((it, i) => it === '-' ? '<div class="msep"></div>' : it.head ? `<div class="mhead">${esc(it.head)}</div>` :
    `<button class="mi ${it.danger ? 'dan' : ''} ${i === hotIdx ? 'hot' : ''} ${it.sub ? 'has-sub' : ''}" role="menuitem" ${it.sub ? 'aria-haspopup="menu"' : ''} data-i="${i}" ${it.disabled ? 'disabled style="opacity:.45"' : ''}>${it.checked ? ic('check', 14, 'var(--acc)') : it.icon ? ic(it.icon, 14) : ''}<span>${esc(it.label)}</span>${it.sub ? `<span class="k">${ic('chev', 12, 'var(--t3)')}</span>` : it.k ? `<span class="k${/^(Ctrl|Alt|Shift|Enter|Esc|Tab|F\d+|Del|Backspace|[⌘⌥⇧])/i.test(String(it.k)) ? ' k-kisa' : ''}">${esc(it.k)}</span>` : ''}</button>`).join('');
}
function _closeSubsFrom(depth) {
  while (_menuStack.length > depth) { const el = _menuStack.pop(); el && el.remove(); }
}
function _openSubMenu(parentBtn, items, depth) {
  _closeSubsFrom(depth);
  const subItems = typeof items === 'function' ? items() : items;
  if (!subItems || !subItems.length) return null;
  const sm = document.createElement('div'); sm.className = 'fl menu submenu'; sm.setAttribute('role', 'menu');
  sm.style.zIndex = String(30 + depth);
  sm.innerHTML = _renderMenuItems(subItems, -1);
  document.body.append(sm);
  const pr = parentBtn.getBoundingClientRect();
  let x = pr.right + 4, y = pr.top - 4;
  const mw = sm.offsetWidth, mh = sm.offsetHeight;
  const gAlt = gorunurAlan(parentBtn)[1];
  if (x + mw > innerWidth - 8) x = Math.max(8, pr.left - mw - 4);
  if (y + mh > gAlt - 8) y = Math.max(8, gAlt - mh - 8);
  sm.style.left = x + 'px'; sm.style.top = y + 'px';
  sm._items = subItems;
  _bindMenuEl(sm, subItems, depth);
  _menuStack.push(sm);
  return sm;
}
function _bindMenuEl(m, items, depth) {
  let subTimer = null;
  m.addEventListener('pointerover', e => {
    const b = e.target.closest('[data-i]'); if (!b || !m.contains(b)) return;
    if (e.pointerType === 'touch') return;
    const it = items[+b.dataset.i];
    clearTimeout(subTimer);
    if (it && it.sub && !b.disabled) {
      subTimer = setTimeout(() => {
        $$('.mi.hot', m).forEach(x => x.classList.remove('hot'));
        b.classList.add('hot');
        _openSubMenu(b, it.sub, depth + 1);
      }, 90);
    } else {
      subTimer = setTimeout(() => _closeSubsFrom(depth + 1), 110);
    }
  });
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b || b.disabled) return;
    const it = items[+b.dataset.i];
    if (it.sub) { e.stopPropagation(); _openSubMenu(b, it.sub, depth + 1); return; }
    closeMenu(); it.run && it.run();
  });
}
function menu(anchor, items, opt = {}) {
  closeMenu();
  const m = document.createElement('div'); m.className = 'fl menu'; m.setAttribute('role', 'menu'); m.id = 'menu';
  if (opt.w) m.style.width = opt.w + 'px';
  m.innerHTML = _renderMenuItems(items, opt.hot ?? -1);
  document.body.append(m);
  placeFl(m, anchor, opt);
  m._items = items;
  _menuStack = [m];
  _bindMenuEl(m, items, 0);
  const activeMenu = () => _menuStack[_menuStack.length - 1] || m;
  const btns = el => $$('.mi:not([disabled])', el);
  m._key = e => {
    const cur = activeMenu(), bs = btns(cur); if (!bs.length) return;
    const idx = bs.indexOf($('.mi.hot', cur));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const hi = (idx + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length;
      bs.forEach((b, j) => b.classList.toggle('hot', j === hi));
    } else if (e.key === 'ArrowRight') {
      const h = $('.mi.hot', cur);
      if (h) { const it = cur._items[+h.dataset.i]; if (it?.sub && !h.disabled) { e.preventDefault(); const sm = _openSubMenu(h, it.sub, _menuStack.length); const sb = sm && btns(sm)[0]; if (sb) sb.classList.add('hot'); } }
    } else if (e.key === 'ArrowLeft') {
      if (_menuStack.length > 1) { e.preventDefault(); _closeSubsFrom(_menuStack.length - 1); }
    } else if (e.key === 'Enter') {
      const h = $('.mi.hot', cur); if (h) { e.preventDefault(); h.click(); }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (_menuStack.length > 1) { _closeSubsFrom(_menuStack.length - 1); }
      else { closeMenu(); opt.onEsc && opt.onEsc(); }
    }
  };
  document.addEventListener('keydown', m._key, true);
  setTimeout(() => document.addEventListener('pointerdown', closeOutside, true));
  return m;
}
function closeOutside(e) { if (e.target.closest('#menu,.submenu')) return; closeMenu(); }
function closeMenu() {
  const m = $('#menu');
  if (m) { document.removeEventListener('keydown', m._key, true); m.remove(); }
  $$('.submenu').forEach(s => s.remove());
  _menuStack = [];
  document.removeEventListener('pointerdown', closeOutside, true);
}

/* ipucu */
let tipT; document.addEventListener('pointerover', e => {
  const t = e.target.closest('[data-tip]'); clearTimeout(tipT); $('.tip')?.remove(); if (!t || !t.dataset.tip || e.pointerType === 'touch') return;
  tipT = setTimeout(() => { const d = document.createElement('div'); d.className = 'tip'; const [a, k] = t.dataset.tip.split('|'); d.innerHTML = esc(a) + (k ? `<span class="kbd">${esc(k)}</span>` : ''); document.body.append(d); const r = t.getBoundingClientRect(); let x = r.left + r.width / 2 - d.offsetWidth / 2; x = Math.max(8, Math.min(x, innerWidth - d.offsetWidth - 8)); d.style.left = x + 'px'; d.style.top = (r.bottom + 8 + d.offsetHeight > innerHeight ? Math.max(8, r.top - d.offsetHeight - 8) : r.bottom + 8) + 'px'; }, 300);
});
document.addEventListener('pointerdown', () => { clearTimeout(tipT); $('.tip')?.remove(); });

/* D2: çalışma alanı + sayfa paneli yardımcıları (D1 API'si yoksa bugünkü davranışa düş) */
function calismaAlaninda(v = U.view) { return ['yaz', 'akis', 'sahne'].includes(v) || (typeof v === 'string' && v.startsWith('ca-')); }
function panelGorunur(id) {
  try { if (window.DOCK?.panelGorunur) return !!DOCK.panelGorunur(id); } catch (e) { }
  if (document.querySelector(`[data-dk-panel="${id}"]`)) return true;
  if (id === 'oyna') return U.view === 'onizleme';
  return U.view === id;
}
function dockSayfaPaneliVar(id) {
  const panels = window.DOCK?.panels;
  if (Array.isArray(panels) && panels.some(p => p.id === id)) return true;
  return !!(window.DOCK?.panelGorunur || window.DOCK?.calismaAlaniHtml);
}
function sayfaPanelAc(id, opts) {
  if (!calismaAlaninda(U.view) || !window.DOCK?.openPanel || !dockSayfaPaneliVar(id)) return false;
  DOCK.openPanel(id, opts);
  return true;
}
/* sayfa panelini kapat: D1 closePanel'i varsa o, yoksa yüzen kapatma eylemi (aynı iç işlev) */
function sayfaPanelKapat(id) {
  try { if (window.DOCK?.closePanel) { DOCK.closePanel(id); return true; } } catch (e) { }
  if (typeof A !== 'undefined' && A.dkCloseFloat) { A.dkCloseFloat({ dataset: { p: id } }); return true; }
  return false;
}
/* editörde panel aç; DOCK tarafı yoksa eski tam sayfa görünümüne düş */
function sayfaAc(id, opts) {
  if (id === 'oyna') {
    if (sayfaPanelAc('oyna', { tamEkran: true, ...(opts || {}) })) return true;
    if (calismaAlaninda(U.view)) U.back = U.view;
    go('onizleme');
    return false;
  }
  if (sayfaPanelAc(id, opts)) return true;
  if (calismaAlaninda(U.view)) U.back = U.view;
  go(id);
  return false;
}
/* DOM'a giren sayfa panellerinin sonra() bağlamalarını tek tek yap (çift bağlama sonra() içindeki işaretle önlenir) */
function baglaSayfaPanelleri(kok = document) {
  const sayfa = window.SAYFA || {};
  kok.querySelectorAll?.('[data-dk-panel]').forEach(el => {
    const id = el.dataset.dkPanel;
    if (sayfa[id]?.sonra) { try { sayfa[id].sonra(el); } catch (e) { console.error(e); } }
  });
  /* eski DOCK: ana panelin gövdesinde çalışma alanı paneli — id U.view'dan gelir */
  if (calismaAlaninda(U.view) && SAYFA[U.view]?.sonra && !kok.querySelector?.(`[data-dk-panel="${U.view}"]`)) {
    const ana = kok.querySelector?.('[data-dk-panel="ana"]');
    const hedef = ana || kok;
    if (hedef) { try { SAYFA[U.view].sonra(hedef); } catch (e) { console.error(e); } }
  }
}

/* yönlendirme */
const VIEWS = ['projeler', 'yaz', 'akis', 'sahne', 'onizleme', 'varliklar', 'karakter', 'animasyon', 'oyuncu-arayuzu'];
let _bootParamsHandled = false;
function go(v) { if (location.hash.slice(1) !== v) location.hash = v; else route(); }
const SAYFA_HASH = { karakter: 'karakter', varliklar: 'varliklar', animasyon: 'animasyon', 'oyuncu-arayuzu': 'oyuncu-arayuzu', onizleme: 'oyna' };
function route() {
  const h = location.hash.slice(1);
  const qs = !_bootParamsHandled ? new URLSearchParams(location.search) : null;
  const qPanel = qs?.get('panel');
  const qDlg = qs?.get('dlg');
  const qTab = qs?.get('tab');
  const sayfaId = SAYFA_HASH[h];
  if (sayfaId) {
    /* doğrudan sayfa adresi: önce Yaz çalışma alanını çiz, sonra paneli aç; adres #yaz olur */
    U.view = 'yaz';
    if (U.stagePlay) { U.stagePlay = false; if (typeof OY !== 'undefined') { OY.inline = false; OY.stop(); OY.st = null; } }
    closeMenu();
    render();
    if (sayfaId === 'oyna' && typeof OY !== 'undefined' && !OY.st) OY.reset(U.scene);
    if (sayfaPanelAc(sayfaId, sayfaId === 'oyna' ? { tamEkran: true } : undefined)) {
      try { history.replaceState(null, '', '#yaz'); } catch (e) { location.hash = 'yaz'; }
    } else {
      /* DOCK tarafı yok: eski tam sayfa görünümü (adres korunur) */
      U.view = h;
      render();
    }
  } else {
    U.view = VIEWS.includes(h) || (typeof h === 'string' && h.startsWith('ca-')) ? h : (qPanel ? 'yaz' : 'projeler');
    if (!panelGorunur('sahne') && U.stagePlay) {
      U.stagePlay = false;
      if (typeof OY !== 'undefined') { OY.inline = false; OY.stop(); OY.st = null; }
    }
    closeMenu();
    render();
  }
  if (!_bootParamsHandled) {
    _bootParamsHandled = true;
    if (qPanel && calismaAlaninda(U.view) && window.DOCK?.openPanel) {
      DOCK.openPanel(qPanel);
    }
    if (qDlg) {
      setTimeout(() => {
        if (qDlg === 'ayarlar') window.P3?.openSettingsDlg?.(qTab || 'genel');
        else if (qDlg === 'disa-aktar') window.P3?.openExportDlg?.();
        else if (qDlg === 'proje-ayarlari' && typeof openProjectSettingsDlg === 'function') openProjectSettingsDlg();
        else if (qDlg === 'yeni-proje') window.P3?.openNewProjectDlg?.();
      }, 20);
    }
    if (qs?.get('tur') === '1') setTimeout(() => { window.TUR?.baslat?.(); }, 30);
  }
}
addEventListener('hashchange', route);
function render() {
  window._inRender = true;
  const app = $('#app'); const keep = document.activeElement && document.activeElement.dataset.keep;
  if (window.DOCK) DOCK.saveScroll();
  try {
    if (calismaAlaninda(U.view)) {
      /* editörde çalışma alanı çizimi tek işleve iner */
      app.innerHTML = shell(U.view);
      if (window.DOCK) DOCK.afterRender();
      baglaSayfaPanelleri(app);
    } else {
      (V[U.view] || V.projeler)(app);
      if (window.DOCK) DOCK.afterRender();
    }
  } finally {
    window._inRender = false;
  }
  document.title = { projeler: 'Rowl: projeler', onizleme: 'Rowl: önizleme', 'oyuncu-arayuzu': 'Rowl: oyuncu arayüzü' }[U.view] || 'Rowl: ' + S.project.name;
  if (keep) { const e = $(`[data-keep="${keep}"]`); if (e && (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA')) { e.focus(); try { const n = e.value.length; e.setSelectionRange(n, n); } catch (_) { } } else if (e) { e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }
  document.dispatchEvent(new CustomEvent('rowl:render', { detail: { view: U.view } }));
}

/* eylem dağıtımı */
document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t) return; const f = A[t.dataset.a]; if (f) { f(t, e); } });

/* kısayollar */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && window.DOCK && DOCK.handleEsc()) { e.preventDefault(); return; }
  const typing = e.target.closest('input,textarea,[contenteditable=true]');
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
  if (mod && e.key === ',') { e.preventDefault(); window.P3?.openSettingsDlg?.('genel'); return; }
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); A.saveProj?.(); return; }
  if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); e.shiftKey ? A.redo() : A.undo(); return; }
  if (mod && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); A.redo(); return; }
  if (typing || $('.scrim') || $('#menu')) return;
  /* oyun paneli: Esc önce oyunun kendi menüsüne gider; menüdeki "Düzenleyiciye dön" paneli kapatır */
  if (e.key === 'Escape' && calismaAlaninda(U.view) && panelGorunur('oyna') && !U.stagePlay && typeof OY !== 'undefined' && !OY.inline) {
    if (OY.handleEsc?.()) { e.preventDefault(); return; }
    e.preventDefault(); A.oyPanelKapat?.(); return;
  }
  if (e.key === 'Escape' && panelGorunur('sahne') && U.stagePlay) { e.preventDefault(); A.stageEdit(); return; }
  if (calismaAlaninda(U.view) || panelGorunur('yaz') || panelGorunur('akis') || panelGorunur('sahne')) { /* B-09: Oyna paneli seçim gösterirken 1/2/3 seçim yapar (oyna.js), editör kipini değiştirmez */ const oySecimi = panelGorunur('oyna') && typeof OY !== 'undefined' && OY.st?.choice; if (!oySecimi) { if (e.key === '1') go('yaz'); if (e.key === '2') go('akis'); if (e.key === '3') go('sahne'); } if (e.key === 'F5' || (e.key === 'p' && !mod)) { e.preventDefault(); A.play(); } }
  if (e.key === 'Escape' && !calismaAlaninda(U.view) && ['onizleme', 'varliklar', 'karakter', 'oyuncu-arayuzu'].includes(U.view)) go(U.back || 'yaz');
  if (e.key === 'Escape' && U.view === 'animasyon' && !calismaAlaninda(U.view)) go(U.animBack || 'karakter');
});

/* açılış kancaları: kayit.js ve ek modüller core.js'ten sonra yüklenir; kayıtlar hazır olunca bir kez çalışır */
function rowlAcilisKancalari() { rowlNormalize(); if (rowlOrnekMi(S)) rowlOrnek(); uidYukselt(); /* B-07: açılış kancaları route()'un ilk çiziminden sonra yük kancasında çalıştığı için bayat (7 sahneli SEED) DOM yeniden çizilir; böylece doğrudan #yaz/F5 açılışı karttan açılışla aynı örnek içeriği gösterir */ try { render(); } catch (e) { } }
if (window.ROWL) rowlAcilisKancalari(); else addEventListener('load', rowlAcilisKancalari, { once: true });

/* tema */
A.theme = () => { const r = document.documentElement; const cur = r.dataset.theme === 'light' ? 'dark' : 'light'; r.dataset.theme = cur; try { localStorage.setItem('rowl-theme', cur); } catch (e) { } if (window.DOCK) DOCK.syncPopoutsTheme(); toast(cur === 'light' ? 'Açık tema' : 'Koyu tema'); };
try { const t = new URLSearchParams(location.search).get('tema') === 'acik' ? 'light' : localStorage.getItem('rowl-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) { }
