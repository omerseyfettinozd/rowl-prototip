/* Canlı karakter: yazarın kliplerini "ne zaman oynar" kuralına göre oynatır.
   Kullanım: <div class="anim" data-ac="nuri" data-ae="sakin" data-talk="1" data-elle="k4"></div>
   A4 ekleri: katmanlı ifadeler, sprite sayfası klipleri, ifade harmanı (data-harman-yuz/data-harman-sure),
   satır hareketi (data-hareket JSON) ve iskelet yer tutucu nefes animasyonu. */
const KATMAN_SIRA4 = ['govde', 'yuz', 'kiyafet', 'aksesuar'];
/* Hazır (art) parçalarda katmanın gösterdiği bölge; yüklenen resimlerde kırpma uygulanmaz. */
const KAT_KIRP4 = { govde: 'inset(34% 0 0 0)', yuz: 'inset(0 0 58% 0)', kiyafet: 'inset(28% 0 16% 0)', aksesuar: 'inset(6% 18% 42% 18%)' };
function katmanliExprArt(cid, eid, v = '', opt = {}) {
  const c = S.characters?.[cid];
  const e = c?.exprs?.find(x => x.id === eid) || c?.exprs?.[0];
  if (!c || !e) return exprArt(cid, eid, v, opt);
  if (v && v.startsWith('ifade:')) return katmanliExprArt(cid, v.slice(6), '', opt);
  if (v && v.startsWith('url:')) return exprArt(cid, eid, v, opt);
  const sec = e.katmanlar;
  if (!sec || !KATMAN_SIRA4.some(k => sec[k])) return exprArt(cid, eid, v, opt);
  const parcalar = c.katmanParcalari || {};
  const html = KATMAN_SIRA4.map(kat => {
    const p = (parcalar[kat] || []).find(x => x.id === sec[kat]);
    if (!p) return '';
    if (p.url) return `<div class="a4-katman"><img src="${esc(p.url)}" alt=""></div>`;
    if (p.art) {
      let s = ART.bust(p.art, { blink: v === 'kirp' && kat === 'yuz', bg: opt.bg });
      if (kat === 'yuz' && typeof MOUTH !== 'undefined' && MOUTH[v]) s = s.replace(/<path d="[^"]*" stroke="#4A3A32" stroke-width="1.3"\/>/, MOUTH[v]);
      return `<div class="a4-katman" style="clip-path:${KAT_KIRP4[kat]}">${s}</div>`;
    }
    return '';
  }).join('');
  return html ? `<div class="a4-katmanlar">${html}</div>` : exprArt(cid, eid, v, opt);
}
function sayfaHtml4(sayfa, kare) {
  const sutun = Math.max(1, Math.round(Number(sayfa?.sutun) || 1));
  const satir = Math.max(1, Math.round(Number(sayfa?.satir) || 1));
  const toplam = sutun * satir;
  const f = ((Math.round(Number(kare) || 0) % toplam) + toplam) % toplam;
  const col = f % sutun, row = Math.floor(f / sutun);
  const x = sutun > 1 ? (col / (sutun - 1) * 100) : 0;
  const y = satir > 1 ? (row / (satir - 1) * 100) : 0;
  const src = String(sayfa?.src || '').replace(/['"]/g, '');
  return `<div class="a4-sayfa" style="background-image:url('${src}');background-size:${sutun * 100}% ${satir * 100}%;background-position:${x}% ${y}%"></div>`;
}
function sayfaKaresi4(clip, fr) {
  const s = clip?.sayfa;
  if (!s?.src) return null;
  const hiz = Number(s.hiz) || 0;
  return { sayfa: s, kare: hiz > 0 ? Math.floor(Number(fr || 0) * hiz / (Number(clip.fps) || 24)) : fr };
}
function animHtml(cid, eid, o = {}) {
  return `<div class="anim" data-ac="${cid}" data-ae="${eid || ''}" ${o.talk ? 'data-talk="1"' : ''} ${o.elle ? `data-elle="${o.elle}"` : ''} ${o.only ? `data-only="${o.only}"` : ''}><div class="an">${katmanliExprArt(cid, eid)}</div></div>`;
}
(function () {
  const PRI = { elle: 4, konusurken: 3, rastgele: 2, giris: 2, bosta: 1 };
  function frameOf(el, clip, t) {
    const st = el._st || (el._st = {});
    const fr = x => Math.floor(x * clip.fps);
    if (el.dataset.only) return clip.id === el.dataset.only ? (clip.loop ? fr(t) % clip.len : Math.min(fr(t) % (clip.len + clip.fps), clip.len)) : null;
    if (clip.when === 'bosta') return fr(t) % clip.len;
    if (clip.when === 'konusurken') { if (el.dataset.talk !== '1') { st.talk0 = null; return null; } st.talk0 ??= t; return fr(t - st.talk0) % clip.len; }
    if (clip.when === 'rastgele') {
      const k = 'r' + clip.id; st[k] ??= { next: t + (clip.min || 2) * Math.random(), at: -99 };
      if (t >= st[k].next) { st[k].at = t; st[k].next = t + (clip.min || 3) + Math.random() * Math.max(0, (clip.max || 5) - (clip.min || 3)); }
      const f = fr(t - st[k].at); return f <= clip.len ? f : null;
    }
    if (clip.when === 'elle' || clip.when === 'giris') {
      if (el.dataset.elle !== clip.id) return null; const k = 'e' + clip.id; st[k] ??= t;
      const f = fr(t - st[k]); return clip.loop ? f % clip.len : f <= clip.len ? f : null;
    }
    return null;
  }
  function hareketKapali() {
    try {
      if (typeof OY !== 'undefined' && OY && OY.tercih && OY.tercih.hareket) return true;
    } catch (e) { }
    return false;
  }
  function tick(now) {
    const t = now / 1000;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion') || hareketKapali();
    for (const el of document.querySelectorAll('.anim')) {
      const c = S.characters[el.dataset.ac]; const inner = el.firstElementChild; if (!c || !inner) continue;
      const st4 = el._a4 || (el._a4 = { yuz: null, sonHtml: '', blend: null });
      const hedefYuz = el.dataset.harmanYuz || el.dataset.ae || '';
      let src = '', pri = 0, scale = 100, rot = 0, dx = 0, dy = 0, op = 100;
      let sayfaBilgi = null, sayfaPri = 0;
      if (!still) for (const clip of c.anims || []) {
        if (clip.off) continue; const f = frameOf(el, clip, t); if (f == null) continue;
        const o = animEval(clip, f);
        if (o.src && (PRI[clip.when] || 1) >= pri) { src = o.src; pri = PRI[clip.when] || 1; }
        const sb = sayfaKaresi4(clip, f);
        if (sb && (PRI[clip.when] || 1) >= sayfaPri) { sayfaBilgi = sb; sayfaPri = PRI[clip.when] || 1; }
        scale *= o.scale / 100; rot += o.rot; dx += o.dx; dy += o.dy; op = op * o.op / 100;
      }
      if (!still) {
        /* İskelet (Spine/Live2D) prototipte benzetim: seçiliyse hafif nefes animasyonu */
        if (c.iskelet?.dosya) { const nef = Math.sin(t * 2 * Math.PI / 3.2); scale *= 1 + 0.012 * nef; dy += 0.25 * nef; }
        if (el.dataset.hareket) {
          try {
            const hv = JSON.parse(el.dataset.hareket);
            const p = Math.min(1, Math.max(0, (Date.now() - (Number(hv.t0) || Date.now())) / 1000 / Math.max(0.05, Number(hv.dur) || 0.6)));
            const eo = 1 - Math.pow(1 - p, 3), ei = p * p * p;
            if (hv.tur === 'kayma-giris') {
              if (hv.yon === 'sagdan') dx += 30 * (1 - eo); else if (hv.yon === 'yukaridan') dy += -22 * (1 - eo); else if (hv.yon === 'asagidan') dy += 22 * (1 - eo); else dx += -30 * (1 - eo);
            } else if (hv.tur === 'kayma-cikis') {
              if (hv.yon === 'sagdan') dx += 30 * ei; else if (hv.yon === 'yukaridan') dy += -22 * ei; else if (hv.yon === 'asagidan') dy += 22 * ei; else dx += -30 * ei;
            } else if (hv.tur === 'ziplama') dy += -7 * Math.abs(Math.sin(Math.PI * p));
            else if (hv.tur === 'titreme') dx += Math.sin(p * Math.PI * 12) * (1 - p) * 1.8;
            else if (hv.tur === 'yaklasma') scale *= 1 + 0.16 * Math.sin(Math.PI * p);
            if (p >= 1) delete el.dataset.hareket;
          } catch (e) { delete el.dataset.hareket; }
        }
      }
      const varyant = src === 'ifade' ? '' : src;
      const baz = sayfaBilgi ? sayfaHtml4(sayfaBilgi.sayfa, sayfaBilgi.kare) : katmanliExprArt(el.dataset.ac, hedefYuz || el.dataset.ae, varyant);
      const key = (hedefYuz || el.dataset.ae) + '|' + varyant + '|' + (sayfaBilgi ? sayfaBilgi.sayfa.src + '|' + sayfaBilgi.kare : '');
      if (st4.yuz === null) st4.yuz = el.dataset.ae || hedefYuz;
      if (hedefYuz !== st4.yuz) {
        const sureSn = (el.dataset.harmanSure !== undefined && el.dataset.harmanSure !== '') ? +el.dataset.harmanSure : (c.harman ?? 0.3);
        st4.blend = (!still && (+sureSn || 0) > 0) ? { bas: now, sure: Math.max(0, (+sureSn || 0) * 1000), eski: st4.sonHtml || katmanliExprArt(el.dataset.ac, st4.yuz, varyant) } : null;
        st4.yuz = hedefYuz;
      }
      let harmanP = -1;
      if (st4.blend) {
        const p = st4.blend.sure <= 0 ? 1 : Math.min(1, (now - st4.blend.bas) / st4.blend.sure);
        if (p >= 1 || still) { st4.blend = null; el._key = null; } else harmanP = p;
      }
      if (harmanP >= 0) {
        if (el._key !== key) { el._key = key; inner.innerHTML = `<div class="a4yuz a4yuz-eski">${st4.blend.eski}</div><div class="a4yuz a4yuz-yeni">${baz}</div>`; }
        const eskiEl = inner.children[0], yeniEl = inner.children[1];
        if (eskiEl) eskiEl.style.opacity = String(1 - harmanP);
        if (yeniEl) yeniEl.style.opacity = String(harmanP);
      } else if (el._key !== key) {
        el._key = key; inner.innerHTML = baz;
      }
      st4.sonHtml = baz;
      inner.style.transform = `translate(${dx}%,${dy}%) rotate(${rot}deg) scale(${scale / 100})`; inner.style.opacity = op / 100;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
