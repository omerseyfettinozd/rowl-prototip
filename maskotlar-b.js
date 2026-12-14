/* Maskotlar — Varyant B: daha yumuşak ve hacimli.
   Yuvarlak organik hatlar, tüy katmanları ton basamaklarıyla,
   gövdede tek radyal gölge (basamaklı kopyalarla). */
(function (global) {
  'use strict';

  var STIL = '.mk-kapak{transform-box:fill-box;transform-origin:50% 0%;transform:scaleY(0);animation:mk-kirp 5s ease-in-out infinite}'
    + '@keyframes mk-kirp{0%,90.5%{transform:scaleY(0)}91.7%{transform:scaleY(1)}92.9%,100%{transform:scaleY(0)}}'
    + '@media (prefers-reduced-motion:reduce){.mk-kapak{animation:none}}'
    + 'html.reduce-motion .mk-kapak{animation:none}';

  function stilEkle() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('mk-stil')) return;
    var el = document.createElement('style');
    el.id = 'mk-stil';
    el.textContent = STIL;
    (document.head || document.documentElement).appendChild(el);
  }
  stilEkle();

  /* Küçük yardımcılar */

  /* Hilal / ok başı benek (kar baykuşu deseni) */
  function benek(x, y, donus, olcek) {
    return '<path transform="translate(' + x + ' ' + y + ') rotate(' + donus + ') scale(' + olcek + ')"'
      + ' d="M0 -7 C4 -3 5 3 0 7 C-5 3 -4 -3 0 -7 Z" fill="#6B7180" opacity="0.85"/>';
  }

  /* Tüy katmanı: üst üste yarım yaylar, tek tonda çizgi */
  function tuySatiri(x, y, adet, genislik, ton, opaklik) {
    var adim = genislik / adet;
    var d = 'M' + x + ' ' + y;
    for (var i = 0; i < adet; i++) {
      var orta = x + adim * (i + 0.5);
      var son = x + adim * (i + 1);
      d += ' Q' + orta.toFixed(1) + ' ' + (y + 7) + ' ' + son.toFixed(1) + ' ' + y;
    }
    return '<path d="' + d + '" fill="none" stroke="' + ton + '" stroke-width="2.4"'
      + ' stroke-linecap="round" opacity="' + opaklik + '"/>';
  }

  /* Tek radyal gölge: gövde yolunun odak noktasına küçülen basamakları */
  function radyalBasamaklar(yol, cx, cy, ton, opakliklar) {
    var olcekler = [0.78, 0.56, 0.34];
    var s = '';
    for (var i = 0; i < olcekler.length; i++) {
      s += '<path transform="translate(' + cx + ' ' + cy + ') scale(' + olcekler[i] + ')'
        + ' translate(-' + cx + ' -' + cy + ')" d="' + yol + '" fill="' + ton
        + '" opacity="' + opakliklar[i] + '"/>';
    }
    return s;
  }

  /* Sağ kanat içeriğini sola yansıt */
  function yansit(icerik) {
    return '<g transform="translate(160 0) scale(-1 1)">' + icerik + '</g>';
  }

  /* Tüylü ayak ucu: üç küçük tümsek, yalnız uçları görünür */
  function ayak(cx, cy, ton, cizgi) {
    return '<g transform="translate(' + cx + ' ' + cy + ')">'
      + '<path d="M-9 -1 Q-4 -8 0 -1 Q4 -8 9 -1 Q7 6 0 6 Q-7 6 -9 -1 Z" fill="' + ton + '"/>'
      + '<path d="M-4 0 L-4 3 M0 -1 L0 4 M4 0 L4 3" stroke="' + cizgi + '" stroke-width="1.4"'
      + ' stroke-linecap="round" fill="none"/>'
      + '</g>';
  }

  /* ---------------- Ayaz — kar baykuşu ---------------- */

  var AYAZ_GOVDE = 'M80 36 C104 36 120 58 121 90 C122 118 108 140 80 140'
    + ' C52 140 38 118 39 90 C40 58 56 36 80 36 Z';

  function ayazDinlenenKanatSag() {
    return '<path d="M113 78 C122 88 124 106 116 122 C112 132 102 136 96 130'
      + ' C90 124 94 104 100 88 C104 78 108 74 113 78 Z" fill="#DCE1E9"/>'
      + '<path d="M104 92 C100 104 100 118 106 128" fill="none" stroke="#C8CDD6"'
      + ' stroke-width="2" stroke-linecap="round" opacity="0.8"/>'
      + tuySatiri(100, 106, 2, 16, '#C8CDD6', 0.75)
      + tuySatiri(102, 118, 2, 14, '#C8CDD6', 0.6)
      + benek(112, 98, -15, 0.9)
      + benek(106, 120, 10, 0.75);
  }

  function ayazKalkanKanatSag() {
    return '<path d="M107 88 C118 72 130 58 142 50 Q150 46 149 55 Q155 60 148 66'
      + ' Q153 72 145 77 C138 90 124 100 113 100 C105 100 102 94 107 88 Z" fill="#DCE1E9"/>'
      + '<path d="M112 90 Q126 74 142 60" fill="none" stroke="#C8CDD6" stroke-width="2.2"'
      + ' stroke-linecap="round" opacity="0.85"/>'
      + '<path d="M114 97 Q126 84 140 72" fill="none" stroke="#C8CDD6" stroke-width="2"'
      + ' stroke-linecap="round" opacity="0.65"/>'
      + benek(128, 72, 40, 0.8)
      + benek(119, 86, 40, 0.6);
  }

  function ayazGosterenKanatSag() {
    return '<path d="M104 78 C124 68 142 72 154 84'
      + ' C142 98 122 108 110 104 C101 100 99 86 104 78 Z" fill="#DCE1E9"/>'
      + '<path d="M112 90 Q128 86 146 88" fill="none" stroke="#C8CDD6" stroke-width="2.2"'
      + ' stroke-linecap="round" opacity="0.85"/>'
      + '<path d="M112 98 Q126 96 142 96" fill="none" stroke="#C8CDD6" stroke-width="1.8"'
      + ' stroke-linecap="round" opacity="0.6"/>'
      + benek(130, 88, 90, 0.8);
  }

  function ayazKanatlar(poz, yon) {
    var dinlenenSag = ayazDinlenenKanatSag();
    var dinlenenSol = yansit(dinlenenSag);
    if (poz === 'selam') return dinlenenSol + ayazKalkanKanatSag();
    if (poz === 'sevin') return ayazKalkanKanatSag() + yansit(ayazKalkanKanatSag());
    if (poz === 'goster') {
      var gosteren = yon === 'sol' ? yansit(ayazGosterenKanatSag()) : ayazGosterenKanatSag();
      return dinlenenSol + gosteren;
    }
    return dinlenenSol + dinlenenSag;
  }

  function ayazGoz(cx, cy, poz, yon) {
    if (poz === 'sevin') {
      return '<path d="M' + (cx - 10) + ' ' + (cy + 2) + ' Q' + cx + ' ' + (cy - 12) + ' ' + (cx + 10) + ' ' + (cy + 2) + '"'
        + ' fill="none" stroke="#111214" stroke-width="3.5" stroke-linecap="round"/>';
    }
    var dx = 0;
    var dy = 0;
    if (poz === 'goster') { dx = yon === 'sol' ? -3 : 3; dy = 1; }
    if (poz === 'selam') { dx = 1; }
    if (poz === 'dusun') {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="#E2BC78"/>'
        + '<circle cx="' + cx + '" cy="' + (cy + 3) + '" r="6.5" fill="#111214"/>'
        + '<circle cx="' + (cx - 4) + '" cy="' + (cy + 1) + '" r="2.4" fill="#E6E7EA"/>'
        + '<ellipse cx="' + cx + '" cy="' + (cy - 12) + '" rx="13" ry="13" fill="#F7F8FA"/>'
        + '<path d="M' + (cx - 12) + ' ' + cy + ' Q' + cx + ' ' + (cy + 4) + ' ' + (cx + 12) + ' ' + cy + '"'
        + ' fill="none" stroke="#C8CDD6" stroke-width="2" stroke-linecap="round"/>';
    }
    return '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="#E2BC78"/>'
      + '<circle cx="' + (cx + dx) + '" cy="' + (cy + dy) + '" r="6.8" fill="#111214"/>'
      + '<circle cx="' + (cx + dx - 4) + '" cy="' + (cy + dy - 5) + '" r="2.6" fill="#E6E7EA"/>'
      + '<ellipse class="mk-kapak" cx="' + cx + '" cy="' + cy + '" rx="13" ry="13" fill="#F7F8FA"/>';
  }

  function ayazGaga(poz) {
    if (poz === 'anlat') {
      return '<path d="M72 93 Q80 90 88 93 Q86 100 80 103 Q74 100 72 93 Z" fill="#3E444F"/>'
        + '<ellipse cx="80" cy="104" rx="4.5" ry="2" fill="#111214"/>'
        + '<path d="M74 104 Q80 102 86 104 Q84 109 80 110 Q76 109 74 104 Z" fill="#5A616D"/>';
    }
    return '<path d="M73 93 Q80 90 87 93 Q85 103 80 106 Q75 103 73 93 Z" fill="#3E444F"/>'
      + '<path d="M80 94 L80 102" stroke="#6B7180" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>';
  }

  function ayazBas(poz, yon) {
    var donus = poz === 'dusun' ? ' transform="rotate(7 80 90)"' : '';
    return '<g' + donus + '>'
      + '<path d="M80 52 C96 52 108 66 108 82 C108 100 94 110 80 110'
      + ' C66 110 52 100 52 82 C52 66 64 52 80 52 Z" fill="#F7F8FA"/>'
      + '<path d="M54 68 Q66 58 79 66 Q94 58 106 68" fill="none" stroke="#C8CDD6"'
      + ' stroke-width="2" stroke-linecap="round" opacity="0.75"/>'
      + benek(58, 50, -20, 0.7)
      + benek(102, 50, 20, 0.7)
      + benek(80, 45, 0, 0.6)
      + ayazGoz(63, 80, poz, yon)
      + ayazGoz(97, 80, poz, yon)
      + ayazGaga(poz)
      + '</g>';
  }

  function ayaz(poz, yon) {
    return '<ellipse cx="80" cy="141" rx="40" ry="7" fill="#C8CDD6" opacity="0.5"/>'
      + '<path d="' + AYAZ_GOVDE + '" fill="#ECEEF2"/>'
      + radyalBasamaklar(AYAZ_GOVDE, 94, 112, '#C8CDD6', [0.2, 0.15, 0.11])
      + '<path d="M80 86 C95 86 103 100 101 116 C99 130 91 138 80 138'
      + ' C69 138 61 130 59 116 C57 100 65 86 80 86 Z" fill="#F7F8FA"/>'
      + tuySatiri(64, 106, 4, 32, '#C8CDD6', 0.75)
      + tuySatiri(63, 118, 4, 34, '#C8CDD6', 0.65)
      + tuySatiri(66, 130, 3, 28, '#C8CDD6', 0.55)
      + ayazKanatlar(poz, yon)
      + ayak(64, 138, '#D6DBE3', '#A9B0BE')
      + ayak(96, 138, '#D6DBE3', '#A9B0BE')
      + ayazBas(poz, yon);
  }

  /* ---------------- Duman — kuzgun ---------------- */

  var DUMAN_GOVDE = 'M80 28 C100 28 111 48 110 80 C109 112 100 140 80 140'
    + ' C60 140 51 112 50 80 C49 48 60 28 80 28 Z';

  function dumanDinlenenKanatSag() {
    return '<path d="M106 76 C114 86 116 106 110 124 C106 134 96 138 90 132'
      + ' C84 126 88 104 94 88 C98 78 102 72 106 76 Z" fill="#15181D" stroke="#3B4352" stroke-width="1.5"/>'
      + '<path d="M96 92 C92 104 92 118 98 128" fill="none" stroke="#2A2E36" stroke-width="2"'
      + ' stroke-linecap="round" opacity="0.9"/>'
      + '<path d="M112 88 Q118 104 114 120" fill="none" stroke="#7AA7F7" stroke-width="3"'
      + ' stroke-linecap="round" opacity="0.3"/>'
      + tuySatiri(94, 108, 2, 16, '#2A2E36', 0.8)
      + tuySatiri(96, 120, 2, 13, '#2A2E36', 0.65);
  }

  function dumanKalkanKanatSag() {
    return '<path d="M106 92 C118 76 131 62 145 53 Q152 49 149 59 Q153 67 145 72'
      + ' C137 86 123 98 112 100 C104 101 101 97 106 92 Z" fill="#15181D" stroke="#3B4352" stroke-width="1.5"/>'
      + '<path d="M112 90 C122 77 132 65 143 56 C140 69 134 82 126 91'
      + ' C120 97 114 97 112 90 Z" fill="#1E2229"/>'
      + '<path d="M110 89 Q124 68 143 54" fill="none" stroke="#7AA7F7" stroke-width="3"'
      + ' stroke-linecap="round" opacity="0.32"/>'
      + '<path d="M111 96 Q125 80 141 66" fill="none" stroke="#2A2E36" stroke-width="2.4"'
      + ' stroke-linecap="round" opacity="0.9"/>';
  }

  function dumanGosterenKanatSag() {
    return '<path d="M104 78 C124 68 142 72 154 84'
      + ' C142 98 122 106 110 102 C101 99 99 86 104 78 Z" fill="#15181D" stroke="#3B4352" stroke-width="1.5"/>'
      + '<path d="M112 84 C126 76 140 77 148 84 C140 94 126 99 116 96'
      + ' C110 94 109 88 112 84 Z" fill="#1E2229"/>'
      + '<path d="M108 82 Q126 74 148 82" fill="none" stroke="#7AA7F7" stroke-width="3"'
      + ' stroke-linecap="round" opacity="0.3"/>'
      + '<path d="M112 94 Q128 92 144 90" fill="none" stroke="#2A2E36" stroke-width="2.2"'
      + ' stroke-linecap="round" opacity="0.9"/>';
  }

  function dumanKanatlar(poz, yon) {
    var dinlenenSag = dumanDinlenenKanatSag();
    var dinlenenSol = yansit(dinlenenSag);
    if (poz === 'selam') return dinlenenSol + dumanKalkanKanatSag();
    if (poz === 'sevin') return dumanKalkanKanatSag() + yansit(dumanKalkanKanatSag());
    if (poz === 'goster') {
      var gosteren = yon === 'sol' ? yansit(dumanGosterenKanatSag()) : dumanGosterenKanatSag();
      return dinlenenSol + gosteren;
    }
    return dinlenenSol + dinlenenSag;
  }

  function dumanGoz(cx, cy, poz, yon, kisik) {
    var dx = poz === 'goster' ? (yon === 'sol' ? -2.5 : 2.5) : 0;
    var taban = '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="#2A2E36"/>'
      + '<circle cx="' + (cx + dx) + '" cy="' + cy + '" r="7.8" fill="#0B0C0E"/>'
      + '<circle cx="' + (cx + dx - 2.5) + '" cy="' + (cy - 3) + '" r="2.1" fill="#E6E7EA"/>';
    if (kisik) {
      return taban
        + '<ellipse cx="' + cx + '" cy="' + (cy - 8) + '" rx="8.5" ry="8" fill="#21262F"/>'
        + '<path d="M' + (cx - 8) + ' ' + cy + ' Q' + cx + ' ' + (cy + 3) + ' ' + (cx + 8) + ' ' + cy + '"'
        + ' fill="none" stroke="#3B4352" stroke-width="1.8" stroke-linecap="round"/>';
    }
    return taban
      + '<ellipse class="mk-kapak" cx="' + cx + '" cy="' + cy + '" rx="10" ry="10" fill="#21262F"/>';
  }

  function dumanGaga(poz) {
    if (poz === 'dusun') {
      return '<path d="M66 72 Q79 62 93 68 Q92 82 84 92 Q74 88 68 80 Z" fill="#2A2E36" stroke="#3B4352" stroke-width="1.5"/>'
        + '<path d="M78 66 Q84 78 82 88" fill="none" stroke="#15181D" stroke-width="2" stroke-linecap="round"/>'
        + '<path d="M69 73 Q73 82 78 88" fill="none" stroke="#3B4352" stroke-width="1.8"'
        + ' stroke-linecap="round" opacity="0.8"/>'
        + '<path d="M74 86 Q82 84 88 87 Q84 93 79 93 Q75 91 74 86 Z" fill="#15181D"/>';
    }
    return '<path d="M65 74 Q80 68 95 74 Q93 87 80 97 Q67 87 65 74 Z" fill="#2A2E36" stroke="#3B4352" stroke-width="1.5"/>'
      + '<path d="M80 72 Q83 81 80 89" fill="none" stroke="#15181D" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M69 76 Q72 86 78 93" fill="none" stroke="#3B4352" stroke-width="2.2"'
      + ' stroke-linecap="round" opacity="0.85"/>'
      + '<path d="M73 91 Q80 89 87 91 Q84 97 80 99 Q76 97 73 91 Z" fill="#15181D" opacity="0.85"/>';
  }

  function dumanSakal(poz) {
    if (poz === 'sevin') {
      return '<path d="M60 84 Q80 96 100 84 L99 104 L90 92 L88 116 L80 98 L72 116 L70 92 L61 104 Z" fill="#2A2E36"/>'
        + '<path d="M73 100 L80 112 L87 100" fill="none" stroke="#15181D" stroke-width="1.8"'
        + ' stroke-linecap="round" opacity="0.7"/>';
    }
    return '<path d="M63 86 Q80 96 97 86 L95 102 L88 92 L86 110 L80 96 L74 110 L72 92 L65 102 Z" fill="#2A2E36"/>';
  }

  function dumanKabarıkSivri() {
    var sol = '<path d="M54 92 L41 103 L56 105 Z" fill="#2A2E36"/>'
      + '<path d="M56 106 L45 119 L63 117 Z" fill="#2A2E36"/>';
    return sol + yansit(sol);
  }

  function dumanBas(poz, yon) {
    var donusDeg = poz === 'anlat' ? -5 : poz === 'selam' ? -7 : poz === 'dusun' ? -10 : 0;
    var donus = donusDeg !== 0 ? ' transform="rotate(' + donusDeg + ' 80 78)"' : '';
    var kisikSag = poz === 'dusun';
    return '<g' + donus + '>'
      + (poz === 'sevin' ? dumanKabarıkSivri() : '')
      + '<ellipse cx="80" cy="66" rx="35" ry="32" fill="#21262F"/>'
      + '<path d="M56 50 Q66 36 84 34" fill="none" stroke="#7AA7F7" stroke-width="3"'
      + ' stroke-linecap="round" opacity="0.26"/>'
      + '<path d="M92 38 Q100 44 102 52" fill="none" stroke="#7AA7F7" stroke-width="2.2"'
      + ' stroke-linecap="round" opacity="0.22"/>'
      + dumanSakal(poz)
      + dumanGoz(63, 70, poz, yon, false)
      + dumanGoz(97, 70, poz, yon, kisikSag)
      + dumanGaga(poz)
      + '</g>';
  }

  function duman(poz, yon) {
    return '<ellipse cx="80" cy="144" rx="38" ry="6" fill="#0B0C0E" opacity="0.45"/>'
      + '<path d="M64 114 C68 128 73 138 80 148 C87 138 92 128 96 114'
      + ' C88 122 72 122 64 114 Z" fill="#15181D" stroke="#3B4352" stroke-width="1.5"/>'
      + '<path d="M71 130 L74 142 M80 134 L80 146 M89 130 L86 142" stroke="#3B4352"'
      + ' stroke-width="1.5" stroke-linecap="round" fill="none"/>'
      + '<path d="' + DUMAN_GOVDE + '" fill="#1E2229" stroke="#3B4352" stroke-width="2"/>'
      + radyalBasamaklar(DUMAN_GOVDE, 92, 110, '#15181D', [0.55, 0.4, 0.28])
      + '<path d="M80 90 C91 90 98 100 97 114 C96 128 89 136 80 136'
      + ' C71 136 64 128 63 114 C62 100 69 90 80 90 Z" fill="#272D38"/>'
      + tuySatiri(68, 112, 4, 24, '#15181D', 0.8)
      + tuySatiri(67, 123, 4, 26, '#15181D', 0.7)
      + tuySatiri(70, 133, 3, 20, '#15181D', 0.6)
      + dumanKanatlar(poz, yon)
      + ayak(64, 138, '#2A2E36', '#15181D')
      + ayak(96, 138, '#2A2E36', '#15181D')
      + dumanBas(poz, yon);
  }

  /* ---------------- Ortak kapı ---------------- */

  var POZLAR = ['anlat', 'selam', 'goster', 'dusun', 'sevin'];

  function svg(kim, poz, boyut, secenek) {
    stilEkle();
    var k = kim === 'duman' ? 'duman' : 'ayaz';
    var p = POZLAR.indexOf(poz) >= 0 ? poz : 'anlat';
    var yon = secenek && secenek.yon === 'sol' ? 'sol' : 'sag';
    var sz = parseInt(boyut, 10);
    if (!isFinite(sz) || sz <= 0) sz = 72;
    var etiket = k === 'duman' ? 'Duman, kuzgun' : 'Ayaz, kar baykuşu';
    var ic = k === 'duman' ? duman(p, yon) : ayaz(p, yon);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="' + sz
      + '" height="' + sz + '" role="img" aria-label="' + etiket + '">' + ic + '</svg>';
  }

  global.MASKOT = { svg: svg };
})(typeof window !== 'undefined' ? window : globalThis);
