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
  /* Yan profil: sağa bakan kuzgun, Ayaz'la aynı oranlar (büyük baş, iri göz,
     top gövde). Bölgeler yalnız dolgu tonlarıyla ayrılır; kenar ışığı yalnız
     üst konturda (baş tepesi, ense/sırt, kuyruk üstü). yon 'sol' ise tüm
     çizim yansıtılır. */

  var DUMAN_GOVDE = 'M80 54 C103 54 121 72 121 97 C121 122 103 140 80 140'
    + ' C57 140 39 122 39 97 C39 72 57 54 80 54 Z';

  var DUMAN_BAS_YOLU = 'M91 20 C106 20 118 32 118 47 C118 62 106 74 91 74'
    + ' C76 74 64 62 64 47 C64 32 76 20 91 20 Z';

  function dumanKuyruk() {
    return '<path d="M68 102 C54 114 40 126 26 136 L38 144 C52 142 64 134 70 122'
      + ' C74 114 72 106 68 102 Z" fill="#2C313B"/>';
  }

  function dumanArkaKanat() {
    return '<path d="M68 92 C58 75 47 60 36 51 Q29 46 29 55 Q22 60 29 66 Q23 72 31 78'
      + ' C38 91 50 102 61 103 C69 105 73 99 68 92 Z" fill="#363C48"/>';
  }

  function dumanKatliKanat() {
    return '<path d="M115 80 C115 94 103 112 85 122 C74 129 65 127 65 117'
      + ' C65 109 82 93 98 81 C109 74 115 73 115 80 Z" fill="#363C48"/>';
  }

  function dumanKalkanKanat() {
    return '<path d="M102 92 C118 81 134 72 148 68 Q157 67 153 75 Q157 82 148 85'
      + ' Q151 93 141 95 C130 104 114 109 104 105 C96 103 95 96 102 92 Z" fill="#363C48"/>';
  }

  function dumanGosterenKanat() {
    return '<path d="M101 82 C120 72 138 73 144 74 Q154 71 153 77 Q148 80 149 84'
      + ' Q157 86 154 91 Q147 94 146 96 C140 99 122 100 110 99 C101 97 97 88 101 82 Z" fill="#363C48"/>';
  }

  function dumanKanatlar(poz) {
    if (poz === 'selam' || poz === 'sevin') return dumanKalkanKanat();
    if (poz === 'goster') return dumanGosterenKanat();
    return dumanKatliKanat();
  }

  function dumanAyaklar() {
    return '<path d="M56 138 C62 134 70 135 74 139 C78 142 77 146 73 147'
      + ' C71 144 68 144 66 147 C63 144 59 144 57 147 C52 145 51 141 56 138 Z" fill="#21252D"/>'
      + '<path d="M84 138 C90 134 98 135 102 139 C106 142 105 146 101 147'
      + ' C99 144 96 144 94 147 C91 144 87 144 85 147 C80 145 79 141 84 138 Z" fill="#21252D"/>';
  }

  function dumanGoz(poz) {
    if (poz === 'sevin') {
      return '<path d="M92 42 Q99 35 106 42" fill="none" stroke="#111214" stroke-width="3"'
        + ' stroke-linecap="round"/>';
    }
    if (poz === 'dusun') {
      return '<circle cx="99" cy="41" r="7" fill="#111214"/>'
        + '<circle cx="96.8" cy="43.5" r="2" fill="#E6E7EA"/>'
        + '<path d="M92 41 A7 7 0 0 1 106 41 Z" fill="#2C313B"/>';
    }
    return '<circle cx="99" cy="41" r="7" fill="#111214"/>'
      + '<circle cx="96.6" cy="38.6" r="2.6" fill="#E6E7EA"/>'
      + '<ellipse class="mk-kapak" cx="99" cy="41" rx="7" ry="7" fill="#2C313B"/>';
  }

  function dumanGaga(poz) {
    var ust = '<path d="M111 34 C120 33 132 38 141 47 C145 51 147 54 147 56'
      + ' C147 59 146 61 144 62 C134 59 122 57 114 55 C110 48 109 40 111 34 Z" fill="#363C48"/>';
    if (poz === 'anlat' || poz === 'sevin') {
      var agiz = poz === 'sevin'
        ? '<path d="M113 54 C125 59 134 60 141 58 C134 65 122 66 115 59 Z" fill="#111214"/>'
        : '<path d="M113 54 C124 58 132 59 139 58 C132 63 121 64 115 58 Z" fill="#111214"/>';
      var alt = poz === 'sevin'
        ? '<path d="M114 56 C125 63 133 67 140 67 C135 74 124 76 117 72'
          + ' C113 68 112 61 114 56 Z" fill="#21252D"/>'
        : '<path d="M114 56 C124 61 131 64 138 64 C134 70 124 72 117 69'
          + ' C113 66 112 60 114 56 Z" fill="#21252D"/>';
      return agiz + alt + ust;
    }
    return '<path d="M114 54 C124 56 132 57 139 57 C135 62 125 65 117 63'
      + ' C113 61 112 57 114 54 Z" fill="#21252D"/>' + ust;
  }

  function dumanBas(poz) {
    var donusDeg = poz === 'dusun' ? -14 : poz === 'sevin' ? -9 : poz === 'selam' ? -6
      : poz === 'anlat' ? -3 : -1;
    var sakal = '<path d="M80 52 L114 52 L110 68 L109 82 L102 76 L102 86 L95 78'
      + ' L94 88 L88 79 L85 84 L86 70 L79 62 Z" fill="#21252D"/>';
    var ustKontur = '<path d="M67 55 C65 45 67 35 72 28 C78 21 86 20 94 20.5'
      + ' C103 21 111 27 115 36" fill="none" stroke="#5A667E" stroke-width="2"'
      + ' stroke-linecap="round"/>';
    return '<g transform="rotate(' + donusDeg + ' 88 68)">'
      + sakal
      + '<path d="' + DUMAN_BAS_YOLU + '" fill="#2C313B"/>'
      + ustKontur
      + dumanGoz(poz)
      + dumanGaga(poz)
      + '</g>';
  }

  function duman(poz, yon) {
    var ic = '<ellipse cx="80" cy="142" rx="42" ry="6.5" fill="#111214" opacity="0.3"/>'
      + dumanKuyruk()
      + (poz === 'sevin' ? dumanArkaKanat() : '')
      + '<path d="' + DUMAN_GOVDE + '" fill="#2C313B"/>'
      + dumanAyaklar()
      + '<path d="M66 56 C56 61 47 70 43 82 C40 92 40 102 41 111 C42 115 43 118 44 120"'
      + ' fill="none" stroke="#5A667E" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M44 120 C38 126 32 131 26 136" fill="none" stroke="#5A667E"'
      + ' stroke-width="2" stroke-linecap="round"/>'
      + dumanKanatlar(poz)
      + dumanBas(poz);
    return yon === 'sol' ? yansit(ic) : ic;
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
