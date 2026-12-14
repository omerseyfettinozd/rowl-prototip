(function () {
  'use strict';

  var stilEklendi = false;
  function stilEkle() {
    if (stilEklendi || typeof document === 'undefined') return;
    if (document.getElementById('mk-stil')) { stilEklendi = true; return; }
    var s = document.createElement('style');
    s.id = 'mk-stil';
    s.textContent = '.mk-kapak{transform:scaleY(0);transform-box:fill-box;transform-origin:50% 50%;animation:mk-kirpma 5s linear infinite}'
      + '@keyframes mk-kirpma{0%,92.8%{transform:scaleY(0)}94%{transform:scaleY(1)}95.2%,100%{transform:scaleY(0)}}'
      + '@media (prefers-reduced-motion:reduce){.mk-kapak{animation:none;transform:scaleY(0)}}'
      + 'html.reduce-motion .mk-kapak{animation:none;transform:scaleY(0)}';
    (document.head || document.documentElement).appendChild(s);
    stilEklendi = true;
  }

  function n(v) { return Math.round(v * 100) / 100; }
  function yol(d, fill, ozellik) {
    return '<path d="' + d + '" fill="' + fill + '"' + (ozellik ? ' ' + ozellik : '') + '/>';
  }
  function daire(cx, cy, r, fill) {
    return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + fill + '"/>';
  }
  function elips(cx, cy, rx, ry, fill, ozellik) {
    return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + fill + '"' + (ozellik ? ' ' + ozellik : '') + '/>';
  }
  function kapak(cx, cy, rx, ry, fill) {
    /* Özellik dönüşümü kapağı kapalı tutar; sayfa stili devreye girince animasyon onu ezer. */
    return '<g class="mk-kapak" transform="translate(' + n(cx) + ',' + n(cy) + ') scale(1,0) translate(' + n(-cx) + ',' + n(-cy) + ')">'
      + elips(cx, cy, rx, ry, fill) + '</g>';
  }

  /* ---------- Ayaz: kar baykuşu ---------- */

  function ayazGoz(x, y, tip, hl, kayma) {
    var px = x + (kayma || 0);
    if (tip === 'mutlu') {
      return yol('M' + n(x - 8) + ' ' + n(y + 2) + ' Q' + n(x) + ' ' + n(y - 9) + ' ' + n(x + 8) + ' ' + n(y + 2),
        'none', 'stroke="#111214" stroke-width="3" stroke-linecap="round"')
        + kapak(x, y - 1, 9.5, 8, '#ECEEF2');
    }
    if (tip === 'yari') {
      return yol('M' + n(x - 9) + ' ' + n(y) + ' Q' + n(x) + ' ' + n(y + 10) + ' ' + n(x + 9) + ' ' + n(y) + ' Z', '#E2BC78')
        + elips(px, y + 2, 3, 2.2, '#111214')
        + daire(px + hl * 1.8, y + 1.2, 1.3, '#E6E7EA')
        + kapak(x, y - 0.5, 9.6, 8, '#ECEEF2');
    }
    return daire(x, y, 9, '#E2BC78')
      + daire(px, y, 4.4, '#111214')
      + daire(px + hl * 2.7, y - 2.7, 2, '#E6E7EA')
      + kapak(x, y, 9.6, 9.6, '#ECEEF2');
  }

  function ayazGaga(acik) {
    if (acik) {
      return yol('M73 63 L87 63 L80 70 Z', '#111214')
        + yol('M76 72 L84 72 L80 76 Z', '#111214');
    }
    return yol('M73 64 L87 64 L81 73 Q80 75 79 73 Z', '#111214');
  }

  function ayazKanatlar(poz) {
    var ozellik = 'stroke="#C8CDD6" stroke-width="2" stroke-linejoin="round"';
    var solKapali = yol('M54 84 L38 110 Q34 120 42 126 L54 124 Q58 122 57 111 L56 90 Z', '#C8CDD6', ozellik);
    var sagKapali = yol('M106 84 L122 110 Q126 120 118 126 L106 124 Q102 122 103 111 L104 90 Z', '#C8CDD6', ozellik);
    if (poz === 'selam') {
      return solKapali + yol('M100 80 L132 48 Q138 42 138 54 L124 88 Q120 96 110 92 Z', '#C8CDD6', ozellik);
    }
    if (poz === 'goster') {
      return solKapali + yol('M102 80 L142 68 Q149 67 146 77 L134 92 Q128 98 116 94 L104 90 Z', '#C8CDD6', ozellik);
    }
    if (poz === 'sevin') {
      return yol('M60 82 L18 52 Q11 48 15 63 L32 90 Q36 97 48 92 Z', '#C8CDD6', ozellik)
        + yol('M100 82 L142 52 Q149 48 145 63 L128 90 Q124 97 112 92 Z', '#C8CDD6', ozellik);
    }
    return solKapali + sagKapali;
  }

  function ayazBenek(cx, cy) {
    return yol('M' + n(cx - 4) + ' ' + n(cy - 2) + ' L' + n(cx) + ' ' + n(cy + 3) + ' L' + n(cx + 4) + ' ' + n(cy - 2) + ' L' + n(cx) + ' ' + n(cy) + ' Z', '#6B7180');
  }

  function ayazSVG(poz, hl) {
    var gozTip = poz === 'sevin' ? 'mutlu' : (poz === 'dusun' ? 'yari' : 'acik');
    var kayma = poz === 'goster' ? 2 : 0;
    var gagaAcik = poz === 'anlat' || poz === 'sevin';
    var kafaDonus = poz === 'dusun' ? 'translate(0,5)'
      : poz === 'selam' ? 'rotate(-3,80,56)'
      : poz === 'sevin' ? 'translate(0,-2)' : '';
    var kafa = '<g' + (kafaDonus ? ' transform="' + kafaDonus + '"' : '') + '>'
      + yol('M80 26 L97 31 Q103 33 105 39 L109 51 Q110 56 109 61 L105 72 Q103 78 97 80 Q90 85 80 86 Q70 85 63 80 Q57 78 55 72 L51 61 Q50 56 51 51 L55 39 Q57 33 63 31 Z',
        '#ECEEF2', 'stroke="#C8CDD6" stroke-width="1.5" stroke-linejoin="round"')
      + ayazGoz(67, 55, gozTip, hl, kayma)
      + ayazGoz(93, 55, gozTip, hl, kayma)
      + ayazGaga(gagaAcik)
      + '</g>';
    var benekler = ayazBenek(62, 104) + ayazBenek(80, 118) + ayazBenek(94, 106)
      + ayazBenek(57, 121) + ayazBenek(70, 132) + ayazBenek(88, 130);
    return elips(80, 144, 40, 6, '#111214', 'opacity="0.14"')
      + ayazKanatlar(poz)
      + elips(67, 144, 8, 4.5, '#C8CDD6')
      + elips(93, 144, 8, 4.5, '#C8CDD6')
      + yol('M56 80 Q58 74 66 74 L94 74 Q102 74 104 80 L112 96 L115 133 Q115 143 105 143 L55 143 Q45 143 45 133 L48 96 Z',
        '#ECEEF2', 'stroke="#C8CDD6" stroke-width="1.5" stroke-linejoin="round"')
      + yol('M101 82 L110 97 L113 133 Q113 141 104 142 L98 142 Q103 112 101 82 Z', '#C8CDD6')
      + benekler
      + kafa;
  }

  /* ---------- Duman: kuzgun ---------- */

  function dumanGoz(x, y, tip, hl, kayma) {
    var px = x + (kayma || 0);
    if (tip === 'kisik') {
      return yol('M' + n(x - 6) + ' ' + n(y) + ' Q' + n(x) + ' ' + n(y + 4) + ' ' + n(x + 6) + ' ' + n(y)
        + ' Q' + n(x) + ' ' + n(y - 2) + ' ' + n(x - 6) + ' ' + n(y) + ' Z', '#0B0C0E',
        'stroke="#3B4352" stroke-width="1.2" stroke-linejoin="round"')
        + daire(px + hl * 1.4, y - 0.5, 1.2, '#E6E7EA')
        + kapak(x, y, 6.4, 5, '#1E2229');
    }
    return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="6.6" fill="none" stroke="#3B4352" stroke-width="1.2"/>'
      + daire(x, y, 6, '#15181D')
      + daire(px, y, 4.2, '#0B0C0E')
      + daire(px + hl * 1.6, y - 1.6, 1.8, '#E6E7EA')
      + kapak(x, y, 6.4, 6.4, '#1E2229');
  }

  function dumanGaga(poz) {
    var govde = yol('M66 54 L94 54 Q97 60 90 68 L84 79 Q80 84 76 79 L70 68 Q63 60 66 54 Z', '#2A2E36',
        'stroke="#3B4352" stroke-width="1.4" stroke-linejoin="round"')
      + yol('M80 57 L80 79', 'none', 'stroke="#15181D" stroke-width="2" opacity="0.55" stroke-linecap="round"');
    if (poz === 'dusun') return '<g transform="translate(0,-2) rotate(-8,80,66)">' + govde + '</g>';
    return govde;
  }

  function dumanKanatlar(poz) {
    var ozellik = 'stroke="#3B4352" stroke-width="1.6" stroke-linejoin="round"';
    var solKapali = yol('M62 84 L44 110 Q40 120 48 126 L60 122 Q64 118 63 106 L62 90 Z', '#15181D', ozellik);
    var sagKapali = yol('M98 84 L116 110 Q120 120 112 126 L100 122 Q96 118 97 106 L98 90 Z', '#15181D', ozellik);
    if (poz === 'selam') {
      return solKapali
        + yol('M98 78 L132 44 Q139 38 138 52 L124 88 Q119 96 108 90 Z', '#15181D', ozellik)
        + yol('M110 76 L126 56 L122 82 Z', '#7AA7F7', 'opacity="0.3"');
    }
    if (poz === 'goster') {
      return solKapali
        + yol('M96 80 L140 64 Q148 62 144 74 L130 92 Q124 98 112 92 Z', '#15181D', ozellik)
        + yol('M108 82 L134 72 L124 86 Z', '#7AA7F7', 'opacity="0.28"');
    }
    if (poz === 'sevin') {
      return yol('M62 78 L34 46 L26 62 L14 48 Q12 60 20 76 Q28 94 50 90 Z', '#15181D', ozellik)
        + yol('M48 80 L28 62 L30 84 Z', '#7AA7F7', 'opacity="0.28"')
        + yol('M98 78 L126 46 L134 62 L146 48 Q148 60 140 76 Q132 94 110 90 Z', '#15181D', ozellik)
        + yol('M112 80 L132 62 L130 84 Z', '#7AA7F7', 'opacity="0.28"');
    }
    return solKapali + sagKapali;
  }

  function dumanSakal(poz) {
    if (poz === 'sevin') {
      return yol('M62 76 L64 104 L69 90 L74 108 L78 92 L82 110 L86 92 L91 108 L96 90 L98 104 L98 76 Z', '#15181D');
    }
    return yol('M66 76 L68 100 L72 88 L76 102 L80 90 L84 102 L88 88 L92 100 L94 76 Z', '#15181D');
  }

  function dumanSVG(poz, hl) {
    var kayma = poz === 'goster' ? 1.5 : 0;
    var sagGozTip = poz === 'dusun' ? 'kisik' : 'acik';
    var kafaDonus = poz === 'anlat' ? 'rotate(-6,80,52)'
      : poz === 'selam' ? 'rotate(7,80,52)'
      : poz === 'goster' ? 'rotate(-4,80,52)'
      : poz === 'dusun' ? 'translate(0,-3) rotate(-9,80,52)'
      : poz === 'sevin' ? 'translate(0,-2)' : '';
    var kafa = '<g' + (kafaDonus ? ' transform="' + kafaDonus + '"' : '') + '>'
      + yol('M80 22 L94 28 Q100 31 102 38 L106 50 Q107 52 106 54 L102 66 Q100 73 94 76 Q87 81 80 82 Q73 81 66 76 Q60 73 58 66 L54 54 Q53 52 54 50 L58 38 Q60 31 66 28 Z',
        '#1E2229', 'stroke="#3B4352" stroke-width="2" stroke-linejoin="round"')
      + yol('M95 40 L100 45', 'none', 'stroke="#7AA7F7" stroke-width="2.5" opacity="0.3" stroke-linecap="round"')
      + yol('M60 40 L65 45', 'none', 'stroke="#7AA7F7" stroke-width="2" opacity="0.25" stroke-linecap="round"')
      + dumanGoz(69, 49, 'acik', hl, kayma)
      + dumanGoz(91, 49, sagGozTip, hl, kayma)
      + dumanGaga(poz)
      + '</g>';
    return elips(80, 143, 38, 6, '#0B0C0E', 'opacity="0.18"')
      + yol('M70 132 L64 154 L80 149 L96 154 L90 132 Z', '#15181D', 'stroke="#3B4352" stroke-width="1.6" stroke-linejoin="round"')
      + dumanKanatlar(poz)
      + yol('M60 82 Q62 74 70 74 L90 74 Q98 74 100 82 L106 98 L108 133 Q108 143 98 143 L62 143 Q52 143 52 133 L54 98 Z',
        '#1E2229', 'stroke="#3B4352" stroke-width="2" stroke-linejoin="round"')
      + yol('M97 84 L104 99 L106 133 Q106 141 97 142 L93 142 Q98 112 97 84 Z', '#15181D')
      + dumanSakal(poz)
      + kafa;
  }

  /* ---------- Ortak API ---------- */

  function svg(kim, poz, boyut, secenek) {
    stilEkle();
    var b = parseInt(boyut, 10);
    if (!isFinite(b) || b <= 0) b = 72;
    var gecerli = ['anlat', 'selam', 'goster', 'dusun', 'sevin'];
    var p = gecerli.indexOf(poz) >= 0 ? poz : 'anlat';
    var yon = secenek && secenek.yon === 'sol' ? 'sol' : 'sag';
    var yansit = p === 'goster' && yon === 'sol';
    /* Yansıtılan çizimde parlamayı karşıt kaydır ki görünen yerde hep aynı köşede kalsın. */
    var hl = yansit ? 1 : -1;
    var ic = kim === 'duman' ? dumanSVG(p, hl) : ayazSVG(p, hl);
    if (yansit) ic = '<g transform="translate(160,0) scale(-1,1)">' + ic + '</g>';
    var etiket = kim === 'duman' ? 'Duman, kuzgun' : 'Ayaz, kar baykuşu';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="' + b + '" height="' + b + '" role="img" aria-label="' + etiket + '">' + ic + '</svg>';
  }

  if (typeof window !== 'undefined') {
    window.MASKOT = { svg: svg };
  } else {
    globalThis.MASKOT = { svg: svg };
  }
  stilEkle();
})();
