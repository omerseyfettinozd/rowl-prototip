/* Editör arayüz dili (Z2/ED-32): küçük EN kataloğu.
   Üst çubuk, çalışma alanı adları, panel başlıkları, Ayarlar penceresi sekme
   adları ve komut paleti grup adları çevrilir. Metin değişimi hiçbir
   data-tur/data-a adını değiştirmez. Ders balonları (.tur-*) ve oyun
   sahnesi (.game) ile hikâye metni (.doc) çevrim dışıdır; TR kalırlar. */
(function () {
  'use strict';
  var KATALOG = {
    /* üst çubuk / ana sayfa */
    'Projeler': 'Projects', 'Öğretici': 'Tutorial', 'Örnekler': 'Examples',
    'Varlık kitaplığı': 'Asset library', 'Özellik haritası': 'Feature map',
    'Cihaz görünümleri': 'Device views', 'Editör ayarları': 'Editor settings',
    'Tema': 'Theme', 'Pencereler': 'Windows', 'Dışa aktar': 'Export',
    'Oyna': 'Play', 'Karakterler': 'Characters', 'Varlıklar': 'Assets',
    'Son açılanlar': 'Recently opened', 'Yeni bir şeyle başla': 'Start something new',
    'Çalışan şablonlar': 'Working templates',
    /* çalışma alanları */
    'Yaz': 'Write', 'Akış': 'Flow', 'Sahne': 'Stage',
    /* panel başlıkları */
    'Denetçi': 'Inspector', 'Önizleme': 'Preview', 'Sahneler': 'Scenes',
    'Nesneler': 'Objects', 'Konsol': 'Console', 'Sorunlar': 'Issues',
    'Değişkenler': 'Variables', 'Düğüm kitaplığı': 'Node library',
    'Diyalog geçmişi': 'Dialogue history', 'Betik': 'Script',
    'Kayıt yuvaları': 'Save slots', 'Çeviri masası': 'Translation desk',
    'Varlık mağazası': 'Asset store', 'Varlık listesi': 'Asset list',
    'Derleme': 'Build', 'Galeri ve başarımlar': 'Gallery & achievements',
    'Ses mikseri': 'Audio mixer', 'Seslendirme': 'Voicing',
    'Etkinlik verisi': 'Activity data', 'Geri alma geçmişi': 'Undo history',
    'Sürümler': 'Versions', 'Ek içerik': 'Extra content', 'Eşyalar': 'Items',
    'Haritalar': 'Maps', 'Sözlük': 'Glossary', 'Konuşma sesi': 'Speech audio',
    'Oyuncu analitiği': 'Player analytics', 'Yardımcı': 'Assistant',
    'Yardım': 'Help', 'Animasyon': 'Animation', 'Karakter düzenleyici': 'Character editor',
    'Oyuncu arayüzü': 'Player UI',
    /* ayarlar penceresi sekmeleri ve başlıkları */
    'Genel': 'General', 'Görünüm': 'Appearance', 'Kısayollar': 'Shortcuts',
    'Canlı eşleme': 'Live pairing', 'Veri': 'Data', 'Eklentiler': 'Plugins',
    'Erişim': 'Accessibility', 'Hesap': 'Account', 'Yapay zekâ': 'AI',
    'Arayüz dili': 'Interface language', 'Tamam': 'Done', 'Vazgeç': 'Cancel',
    /* komut paleti grup adları */
    'Metinler': 'Texts', 'Eylemler': 'Actions'
  };
  var TERS = {};
  Object.keys(KATALOG).forEach(function (k) { TERS[KATALOG[k]] = k; });

  function dilSimdi() {
    try {
      var d = document.documentElement.dataset.uiLang;
      if (d === 'en' || d === 'tr') return d;
      var p = JSON.parse(localStorage.getItem('rowl-editor-prefs-v1') || 'null');
      if (p && p.lang === 'en') return 'en';
    } catch (e) { }
    return 'tr';
  }

  var calisiyor = false, hicCevrildi = false, zamanlayici = null;

  function izinli(el) {
    if (!el || !el.closest) return false;
    if (el.closest('.tur-root,.tur-alistirma,.tur-scrim,.tur-dlg,.game,.doc,[contenteditable="true"],textarea,script,style')) return false;
    if (el.closest('header.top,.knav,.home aside,.dk-tab,.dk-mtab,.dk-fl-title,.dk-pop-hd,.dk-epick')) return true;
    if (el.closest('.p3-set-nav,.p3-set-hd,.p3-set-ft,.p3-set-pane')) return true;
    if (el.closest('.pal .mhead')) return true;
    return false;
  }

  function uygula() {
    if (calisiyor || !document.body) return;
    calisiyor = true;
    try {
      var dil = dilSimdi();
      document.documentElement.lang = dil;
      var sozluk = dil === 'en' ? KATALOG : TERS;
      var gezgin = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var dugumler = [], n;
      while ((n = gezgin.nextNode())) dugumler.push(n);
      var degisti = 0;
      dugumler.forEach(function (node) {
        var ham = node.nodeValue || '';
        var trim = ham.trim();
        if (!trim) return;
        var ceviri = sozluk[trim];
        if (!ceviri || ceviri === trim) return;
        var ebeveyn = node.parentElement;
        if (!ebeveyn || !izinli(ebeveyn)) return;
        node.nodeValue = ham.replace(trim, ceviri);
        degisti++;
      });
      if (degisti) hicCevrildi = true;
    } catch (e) { }
    calisiyor = false;
  }
  function planla() {
    if (zamanlayici) clearTimeout(zamanlayici);
    zamanlayici = setTimeout(uygula, 120);
  }

  document.addEventListener('rowl:render', planla);
  document.addEventListener('rowl:ui-dil', function () { setTimeout(uygula, 0); planla(); });
  try {
    var gozcu = new MutationObserver(function () {
      if (calisiyor) return;
      if (dilSimdi() !== 'en' && !hicCevrildi) return;
      planla();
    });
    if (document.body) gozcu.observe(document.body, { childList: true, characterData: true, subtree: true });
  } catch (e) { }
  window.addEventListener('load', planla);
  window.ROWL_DIL = { uygula: uygula, dil: dilSimdi, katalog: KATALOG };
  planla();
})();
