/* V4 Orta 5 (DERS-PLANI-V4.md O5): oyuncunun ekranı. Başlık metni, vurgu rengi, seçim düzeni, Oyna'da başlık ekranı.
   Ek pencere: Oyuncu arayüzü (tam ekran açılır, Oyna adımında kapanır), sonra Oyna. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var PNL = '[data-dk-panel="oyuncu-arayuzu"]';
  var taban = {};
  var ekran = function (id) { try { return (S.playerUi && S.playerUi.screens && S.playerUi.screens[id]) || null; } catch (e) { return null; } };
  var baslik = function () { var s = ekran('baslik'); return s && s.texts ? String(s.texts.title || '') : ''; };
  var vurgu = function () {
    try {
      var s = ekran('baslik');
      var t = s && s.useCustom && s.theme && s.theme.accent ? s.theme : (S.playerUi && S.playerUi.projectTheme) || {};
      return String(t.accent || '').toLowerCase();
    } catch (e) { return ''; }
  };
  var duzen = function () { var s = ekran('secimler'); return s && s.choiceStyle ? s.choiceStyle.layout || '' : ''; };
  var ekranSecili = function (id) { try { var b = document.querySelector('[data-a="p3UiScreen"][data-s="' + id + '"]'); return !!(b && b.classList.contains('on')); } catch (e) { return false; } };
  /* Pencere küçük açılırsa (alt bölme) dersin işi sığmaz: bir kez tam ekrana al. */
  var genis = function () {
    try {
      if (!pg('oyuncu-arayuzu') || taban.genisletildi) return;
      var el = document.querySelector(PNL);
      if (el && el.getBoundingClientRect().height < 560) { taban.genisletildi = true; DOCK.openPanel('oyuncu-arayuzu', { tamEkran: true }); }
    } catch (e) { }
  };
  var ekranda = function (id) {
    return function () {
      genis();
      try { if (!ekranSecili(id)) { var b = document.querySelector('[data-a="p3UiScreen"][data-s="' + id + '"]'); if (b) b.click(); } } catch (e) { }
    };
  };
  return {
    id: 'o05-oyuncu-arayuzu',
    seviye: 2,
    sira: 5,
    baslik: 'Oyuncunun ekranı',
    ozet: 'Başlık ekranının yazısını ve rengini değiştir, seçim düğmelerini düzenle, oyunda gör.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'oyuncu-arayuzu',
    yardim: { 'oyuncu-arayuzu': 'baslik-metin' },
    kurulum: function () {
      taban = { baslik: baslik(), vurgu: vurgu(), duzen: duzen() };
      git('yaz');
    },
    karsilama: {
      baslik: 'Oyuncunun ekranı',
      metin: 'Oyuncunun ilk gördüğü başlık ekranını ve seçim düğmelerini kendine göre ayarlayacağız. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Başlık ekranına oyunun adını yazdın, vurgu rengini seçtin, seçim düğmelerini düzenledin ve başlığı oyunda gördün.',
      ipucu: 'Soldaki listede duraklatma, kayıt ve ayarlar ekranları da var; hepsi aynı şekilde düzenlenir.'
    },
    ogrenilenler: ['Oyuncu arayüzü: oyuncunun gördüğü menüler', 'Başlık ekranının yazısı ve rengi', 'Seçim düğmelerinin düzeni'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Alt başlığı değiştir, sonra oyunu başlatıp seçimlerin yeni düzenini gör.',
      gorevler: [
        { metin: 'Alt başlığı değiştir', bitti: function () { var s = ekran('baslik'); var v = s && s.texts ? String(s.texts.sub || '') : ''; if (!('sub' in taban)) taban.sub = v; return !!v.trim() && v !== taban.sub; } },
        { metin: 'Oyunda seçimlere kadar git', bitti: function () { if (taban.izgaraGoruldu) return true; try { if (pg('oyna') && document.querySelector('.game .opts .opt')) taban.izgaraGoruldu = true; } catch (e) { } return !!taban.izgaraGoruldu; } }
      ],
      ipuclari: ['Pencereler menüsünden Oyuncu arayüzü\'nü aç, Başlık ekranı\'nı seç, Alt başlık alanına yaz.', 'Oyunda Yeni oyun\'a bas; alttaki Seçime atla okumadığın satırda durur; seçim görünene kadar bas.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Arayüz', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Oyuncu arayüzü, oyuncunun gördüğü menüler ve düğmelerdir. Yazısını ve rengini sen seçersin.' },
      { id: 'ac', bolum: 'Arayüz', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return document.querySelector('#menu [data-dk-toggle="oyuncu-arayuzu"]') ? 'css:#menu [data-dk-toggle="oyuncu-arayuzu"]' : 'pencereler'; },
        metin: 'Üstteki Pencereler menüsünü aç ve Oyuncu arayüzü\'nü seç.',
        gorev: 'Oyuncu arayüzü penceresini aç',
        bitti: function () { return pg('oyuncu-arayuzu'); } },
      { id: 'baslik-sec', bolum: 'Başlık ekranı', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="p3UiScreen"][data-s="baslik"]', tur: 'eylem',
        hazirla: genis,
        metin: 'Pencereyi büyüttüm. Soldaki listeden Başlık ekranı\'nı seç.',
        gorev: 'Başlık ekranını seç',
        bitti: function () { return ekranSecili('baslik'); } },
      { id: 'baslik-metin', bolum: 'Başlık ekranı', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: ekranda('baslik'),
        hedef: 'css:' + PNL + ' input[oninput^="P3.setUiText(\'title\'"]',
        metin: function () { return taban.baslik === 'Fenerin Işığı' ? 'Sağdaki Başlık alanına oyunun için yeni bir ad yaz.' : 'Başlık hâlâ “' + (taban.baslik || 'eski ad') + '” diyor. Sağdaki Başlık alanına Fenerin Işığı yaz.'; },
        gorev: 'Oyunun başlığını yaz', gosterim: { eylem: 'yaz', metin: 'Fenerin Işığı' },
        bitti: function () { var v = baslik().trim(); return !!v && v !== taban.baslik; } },
      { id: 'vurgu', bolum: 'Başlık ekranı', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: ekranda('baslik'),
        hedef: 'css:' + PNL + ' input[onchange^="P3.setUiTheme(\'accent\'"]',
        metin: 'Tema bölümünde Vurgu rengine tıkla ve bir renk seç. Soldaki önizlemede düğmeler bu renge boyanır.',
        gorev: 'Vurgu rengini değiştir',
        bitti: function () { var v = vurgu(); return !!v && v !== taban.vurgu; } },
      { id: 'secim-duzen', bolum: 'Seçimler', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: genis,
        hedef: function () { return ekranSecili('secimler') ? 'css:' + PNL + ' [data-tur="secim-yerlesim-alani"] button:not(.on)' : 'css:[data-a="p3UiScreen"][data-s="secimler"]'; },
        metin: function () { return ekranSecili('secimler') ? 'Yerleşim\'i değiştir. Seçenekler oyunda yeni düzende dizilir.' : 'Şimdi seçim düğmeleri. Soldan Seçimler ekranını seç.'; },
        gorev: 'Seçim düğmelerinin düzenini değiştir',
        bitti: function () { var d = duzen(); return !!d && d !== taban.duzen; } },
      { id: 'oyna', bolum: 'Oyunda', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { if (pg('oyuncu-arayuzu')) DOCK.closePanel('oyuncu-arayuzu'); } catch (e) { } try { if (U.scene !== S.start) { U.scene = S.start; renderle(); } } catch (e) { } },
        metin: 'Arayüz penceresini kapattım. Oyna\'ya bas.',
        gorev: 'Oyunu aç',
        bitti: function () { return pg('oyna'); } },
      { id: 'baslik-goster', bolum: 'Oyunda', kim: 'ayaz', poz: 'goster', hedef: 'oyna-baslik-ekrani', tur: 'eylem', bekleme: 1500,
        metin: 'Üstteki Başlık ekranı düğmesine bas. Oyuncu oyunu açınca bu ekranı görür; yazdığın ad ve seçtiğin vurgu rengi orada.',
        gorev: 'Başlık ekranını göster',
        bitti: function () { try { var el = document.querySelector('.oy-title-name'); return !!(el && el.textContent.trim() === baslik().trim()); } catch (e) { return false; } } }
    ]
  };
})());
