/* V4 Ustalık 15 (DERS-PLANI-V4.md U15, eski d31 + d13 kaydetme kısmı): editörü kendine göre ayarla.
   Tema, ölçek ve dil dene-ve-geri-al (ders bitince editör ilk hâlinde); sonunda kendi pencere düzenin kayıtlı kalır.
   Ek pencere yok: ayarlar ve yerleşim kaydı birer iletişim kutusudur. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tgm = function (sel) { return function () { return Tq(sel) ? 'css:' + sel : 'css:.game [data-a="oyQmenu"]'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Tson2 = function (dersId, adimId, pid, et) { return function () { var d = (window.ROWL_DERSLER || []).filter(function (x) { return x.id === dersId; })[0]; var st = d ? d.adimlar.filter(function (a) { return a.id === adimId; })[0] : null; return Tson(st ? st.hedef : null, pid, et)(); }; };
  'use strict';

  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var bas = {};   /* ders içi bayraklar: dene-ve-geri-al ve kayıt */

  var git = function (v) {
    try { var y = Y(); (y.goGuvenli || y.git)(v); return; } catch (e) { }
    try { if (typeof go === 'function') go(v); } catch (e) { }
  };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var gorunurMu = function (ad) { try { return !!(Y().hedefBul && Y().hedefBul(ad)); } catch (e) { return false; } };

  var ayarAcik = function () { return !!document.querySelector('.p3-set-dlg'); };
  var ayarKapat = function () {
    try {
      var b = document.querySelector('.p3-set-ft [data-x="0"]') || document.querySelector('.p3-set-hd [data-x="0"]');
      if (b) b.click();
    } catch (e) { }
  };
  /* Adım başında doğru sekmeyi öne getirir (gezinme; ayarı değiştirmez). Pencere kapalıysa açar. */
  var sekme = function (id) {
    return function () {
      try {
        if (!ayarAcik()) { if (window.P3 && P3.openSettingsDlg) P3.openSettingsDlg(id); return; }
        var t = document.querySelector('[data-es-tab="' + id + '"]');
        if (t && !t.classList.contains('on')) t.click();
      } catch (e) { }
    };
  };

  var temaSimdi = function () { return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'; };
  var dilSimdi = function () {
    try { if (window.ROWL_DIL && typeof window.ROWL_DIL.dil === 'function') return window.ROWL_DIL.dil(); } catch (e) { }
    return document.documentElement.dataset.uiLang === 'en' ? 'en' : 'tr';
  };
  var olcekSimdi = function () {
    try { if (window.B1 && typeof window.B1.erisim === 'function') return Number(window.B1.erisim().olcek || 1); } catch (e) { }
    try { return Number(JSON.parse(localStorage.getItem('rowl-b1-erisim-v1') || '{}').olcek || 1); } catch (e) { return 1; }
  };

  /* Düzen kaydı: kullanıcının kayıtlı yerleşimleri (dock kalıcı durumu). */
  var dockDurum = function () { try { return JSON.parse(localStorage.getItem('rowl-dock-v3') || '{}'); } catch (e) { return {}; } };
  var kayitliDuzenler = function () { var d = dockDurum(); return Array.isArray(d.userPresets) ? d.userPresets : []; };
  var aktifYerlesim = function () {
    try {
      var a = DOCK.duzenAnlik(), kip = (typeof U !== 'undefined' && U.view) || 'yaz';
      var l = (a.modes && a.modes[kip]) || a.shared || null;
      return (l && l.preset) || null;
    } catch (e) { return null; }
  };

  /* Tıklamaları yakala: dene-ve-geri-al adımlarında "gördü ve geri döndü" bilgisi. */
  var dinle = function () {
    if (window.__u15Dinle) document.removeEventListener('click', window.__u15Dinle, true);
    window.__u15Dinle = function (e) {
      try {
        var t = e.target && e.target.closest && e.target.closest('[data-es="theme"],[data-es="lang"],[data-a="b1OlcekSet"]');
        if (!t) return;
        var v = t.dataset.v;
        if (t.dataset.es === 'theme' && v === 'light') bas.temaAcik = true;
        if (t.dataset.es === 'lang' && v === 'en') bas.dilEn = true;
        if (t.dataset.a === 'b1OlcekSet' && Number(v) === 1.15) bas.olcek115 = true;
      } catch (x) { }
    };
    document.addEventListener('click', window.__u15Dinle, true);
  };

  return {
    id: 'u15-editor-ayar',
    seviye: 3,
    sira: 15,
    baslik: 'Editörü kendine göre ayarla',
    ozet: 'Temayı, ölçeği ve dili seç, kendi pencere düzenini kaydet.',
    sure: 5,
    proje: 'hikaye',
    yardim: { 'onizleme-oyun': 'ayar-ac' },
    kurulum: function () {
      bas = {};
      dinle();
      var not = '';
      var NOT = 'Başlangıç için koyu temaya, %100 ölçeğe ve Türkçeye döndürdüm.';
      /* Başlangıç: koyu tema, %100 ölçek, Türkçe (dene-ve-geri-al adımları bunlara döner). */
      try {
        if (temaSimdi() !== 'dark') {
          document.documentElement.dataset.theme = 'dark';
          try { localStorage.setItem('rowl-theme', 'dark'); } catch (e) { }
          try { if (window.DOCK && DOCK.syncPopoutsTheme) DOCK.syncPopoutsTheme(); } catch (e) { }
          not = NOT;
        }
        if (olcekSimdi() !== 1 && typeof A !== 'undefined' && A.b1OlcekSet) { A.b1OlcekSet({ dataset: { v: '1' } }); not = NOT; }
        if (dilSimdi() !== 'tr') {
          ayarKapat();
          if (window.P3 && P3.openSettingsDlg) P3.openSettingsDlg('genel');
          var tr = document.querySelector('[data-es="lang"][data-v="tr"]'); if (tr) tr.click();
          ayarKapat();
          not = NOT;
        }
      } catch (e) { }
      try { ayarKapat(); git('yaz'); renderle(); } catch (e) { }
      return not;
    },
    karsilama: {
      baslik: 'Editörü kendine göre ayarla',
      metin: 'Tema, ölçek ve dili deneyecek, sonra pencere düzenini kendi adınla kaydedeceksin. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Editörün ayarlarını denedin ve pencere düzenini kaydettin. Kaydın Pencereler menüsünde durur.',
      ipucu: 'Aynı ayar penceresi Ctrl+, ile açılır; Görünüm, Erişim ve Genel sekmelerinde daha fazla seçenek var.'
    },
    ogrenilenler: [
      'Editör ayarları Diğer menüsünden ya da Ctrl+, ile açılır',
      'Tema, ölçek ve dil editörün görünümünü değiştirir; oyunu değiştirmez',
      'Pencere düzeni adıyla kaydedilir',
      'Kayıtlı düzene Pencereler menüsünden dönülür'
    ],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Kayıtlı düzenini kullan: başka bir yerleşime geç, sonra kendi düzenine dön.',
      gorevler: [
        { metin: 'Pencereler menüsünden Oyun Testi yerleşimini uygula', bitti: function () { if (aktifYerlesim() === 'oyun-testi') bas.oyunTesti = true; return !!bas.oyunTesti; } },
        {
          metin: 'Kendi kaydettiğin düzene geri dön',
          bitti: function () {
            if (!bas.oyunTesti) return false;
            var a = aktifYerlesim();
            if (!a) return false;
            var ls = kayitliDuzenler();
            for (var i = 0; i < ls.length; i++) if (ls[i].id === a) return true;
            return false;
          }
        }
      ],
      ipuclari: [
        'Pencereler menüsünü aç; Yerleşimler altındaki kartlardan Oyun Testi\'ni seç.',
        'Aynı menüde kendi adını taşıyan kartı seç.'
      ]
    },
    adimlar: [
      { id: 'neden', bolum: 'Ayarlar', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Editör senin çalışma masan. Rengini, boyutunu ve dilini seçer, pencere düzenini kaydedersin.' },
      { id: 'ayar-ac', bolum: 'Ayarlar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { return gorunurMu('editor-ayarlari-ac') ? 'editor-ayarlari-ac' : 'diger-menu-ac'; },
        metin: 'Diğer menüsünden Editör ayarları\'nı aç. Ayarlar tek pencerede toplanır.',
        gorev: 'Editör ayarlarını aç',
        ipucu: { kim: 'duman', metin: 'Ctrl+, aynı işi yapar.' },
        hazirla: function () { ayarKapat(); git('yaz'); },
        bitti: function () { return ayarAcik(); } },
      { id: 'tema', bolum: 'Ayarlar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return 'css:[data-es="theme"][data-v="' + (temaSimdi() === 'light' ? 'dark' : (bas.temaAcik ? 'dark' : 'light')) + '"]'; },
        metin: 'Görünüm sekmesinde Açık\'ı seç, sonra Koyu\'ya dön. Tema yalnız editörün renklerini değiştirir.',
        gorev: 'Açık temayı dene, Koyu\'ya dön',
        hazirla: sekme('gorunum'),
        bitti: function () { return !!bas.temaAcik && temaSimdi() === 'dark'; } },
      { id: 'olcek', bolum: 'Ayarlar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { return olcekSimdi() === 1.15 || bas.olcek115 ? 'arayuz-olcegi-100' : 'arayuz-olcegi-115'; },
        metin: 'Erişim sekmesinde ölçeği %115 yap, sonra %100\'e dön. Ölçek bütün editörü büyütür.',
        gorev: 'Ölçeği %115 yap, %100\'e dön',
        hazirla: sekme('b1-erisim'),
        bitti: function () { return !!bas.olcek115 && olcekSimdi() === 1; } },
      { id: 'dil', bolum: 'Ayarlar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return 'css:[data-es="lang"][data-v="' + (dilSimdi() === 'en' || bas.dilEn ? 'tr' : 'en') + '"]'; },
        metin: 'Genel sekmesinde English\'i seç, sonra Türkçe\'ye dön. Dil menü ve panel adlarını değiştirir; ders kartları Türkçe kalır.',
        gorev: 'English\'i dene, Türkçe\'ye dön',
        hazirla: sekme('genel'),
        bitti: function () { return !!bas.dilEn && dilSimdi() === 'tr'; } },
      { id: 'kapat', bolum: 'Ayarlar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: 'css:.p3-set-ft [data-x="0"]',
        metin: 'Tamam\'a basıp ayarları kapat. Seçimlerin bu tarayıcıda saklanır.',
        gorev: 'Tamam\'a bas',
        bitti: function () { return !ayarAcik(); } },
      { id: 'yerlesim-menu', telefondaAtla: true, bolum: 'Düzen', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return gorunurMu('css:[data-dk-act="savePreset"]') ? 'css:[data-dk-act="savePreset"]' : 'pencereler'; },
        metin: 'Pencereler menüsünde Bu yerleşimi kaydet\'e bas. Yerleşim, pencerelerin o anki dizilişidir.',
        gorev: 'Bu yerleşimi kaydet\'e bas',
        hazirla: function () { bas.kayitOnce = kayitliDuzenler().length; },
        bitti: function () { return !!document.querySelector('#dk-pname-in') || kayitliDuzenler().length > (bas.kayitOnce || 0); } },
      { id: 'yerlesim-kaydet', telefondaAtla: true, bolum: 'Düzen', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { var i = document.querySelector('#dk-pname-in'); return i && !i.value.trim() ? 'css:#dk-pname-in' : 'css:.dlgw [data-x="1"]'; },
        metin: 'Düzenine bir ad ver ve Kaydet\'e bas. Ad sende kalır, istediğini yazabilirsin.',
        gorev: 'Adı yaz, Kaydet\'e bas',
        gosterim: { eylem: 'yaz', metin: 'Yazım masam' },
        bitti: function () { return kayitliDuzenler().length > (bas.kayitOnce || 0); } },
      { id: 'kapanis', telefonMetin: 'Ayarlar artık sende: tema, ölçek ve dil. Pencere düzenini kaydetmek bilgisayar sürümünde yapılır.', bolum: 'Düzen', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Kaydettiğin düzen Pencereler menüsündeki Yerleşimler altında kartıyla durur. Panelleri karıştırdığında tek tıkla dönersin.' }
    ]
  };
})());
