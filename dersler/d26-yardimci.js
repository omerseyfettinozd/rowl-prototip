(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  'use strict';
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var goGuvenli = function (v) { var y = Y(); if (typeof y.goGuvenli === 'function') y.goGuvenli(v); else if (typeof y.git === 'function') y.git(v); else if (typeof go === 'function') go(v); };
  var panelHazirla = function (ad) { var y = Y(); if (typeof y.panelHazirla === 'function') return y.panelHazirla(ad); return function () { goGuvenli('yaz'); try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { } }; };
  var bs = function () { var y = Y(); try { return typeof y.bs === 'function' ? y.bs() : null; } catch (e) { return null; } };
  var panelGorunurMu = function (ad) {
    try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(ad); } catch (e) { }
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(ad); } catch (e) { }
    return false;
  };
  var sohbet = function () {
    try {
      if (typeof S === 'undefined' || !S.project || !S.project.name) return [];
      var m = JSON.parse(localStorage.getItem('rowl-yardimci-sohbet-v1:' + S.project.name) || '[]');
      return Array.isArray(m) ? m : [];
    } catch (e) { return []; }
  };
  var panelMetni = function () {
    try { var el = document.querySelector('[data-tur="yardimci-panel"]'); return el ? String(el.textContent || '') : ''; } catch (e) { return ''; }
  };
  var metinlerdeAra = function (parca) {
    try {
      if (typeof S === 'undefined' || !S.scenes) return false;
      var ids = Object.keys(S.scenes);
      for (var i = 0; i < ids.length; i++) {
        var bsx = (S.scenes[ids[i]] && S.scenes[ids[i]].blocks) || [];
        for (var j = 0; j < bsx.length; j++) if (bsx[j] && String(bsx[j].text || '').indexOf(parca) >= 0) return true;
      }
    } catch (e) { return false; }
    return false;
  };
  var ayarKapat = function () {
    try {
      var w = document.querySelector('.p3-set-dlg');
      var btn = w && w.querySelector('[data-x="0"]');
      if (btn) btn.click();
      else if (w) w.closest && w.closest('.scrim') && w.closest('.scrim').remove();
    } catch (e) { }
  };
  var sorunKapat = function () {
    try {
      var w = document.querySelector('#bh-sorun');
      var btn = w && w.querySelector('[data-x="0"]');
      if (btn) btn.click();
      else if (w) w.remove();
    } catch (e) { }
  };
  var ayarAc = function (sekme) {
    return function () {
      ayarKapat();
      sorunKapat();
      try { if (window.P3 && typeof window.P3.openSettingsDlg === 'function') window.P3.openSettingsDlg(sekme); } catch (e) { }
    };
  };
  var ilkMetniSec = function () {
    try {
      var s = bs();
      if (!s || typeof U === 'undefined') return;
      U.scene = (typeof S !== 'undefined' && S.start && S.scenes[S.start]) ? S.start : U.scene;
      var ilk = null;
      ((S.scenes[U.scene] && S.scenes[U.scene].blocks) || []).forEach(function (b) { if (!ilk && b && (b.t === 'narr' || b.t === 'line')) ilk = b; });
      U.sel = ilk ? { k: 'block', id: ilk.id } : { k: 'scene', id: U.scene };
    } catch (e) { }
  };
  var yardimciHazirla = function () {
    ayarKapat();
    sorunKapat();
    goGuvenli('yaz');
    ilkMetniSec();
    try { if (typeof render === 'function') render(); } catch (e) { }
    panelHazirla('yardimci')();
  };
  var cssYol = function (el) {
    try {
      var parcalar = [], node = el;
      while (node && node.nodeType === 1 && node.tagName !== 'BODY') {
        var seg = node.tagName.toLowerCase(), cocuk = node.parentNode ? node.parentNode.childNodes : [], sayi = 0, konum = 0;
        for (var i = 0; i < cocuk.length; i++) {
          if (cocuk[i].nodeType === 1 && cocuk[i].tagName === node.tagName) { sayi++; if (cocuk[i] === node) konum = sayi; }
        }
        seg += ':nth-of-type(' + (konum || 1) + ')';
        parcalar.unshift(seg);
        node = node.parentNode;
      }
      return 'body>' + parcalar.join('>');
    } catch (e) { return ''; }
  };
  var hesapIsaret = {};
  var sarHesap = function () {
    try {
      if (typeof A === 'undefined' || !A) return;
      if (A.bhHesapGiris && !A.bhHesapGiris._k6Sarili) { var e1 = A.bhHesapGiris; var s1 = function () { hesapIsaret.giris = true; return e1.apply(this, arguments); }; s1._k6Sarili = true; A.bhHesapGiris = s1; }
      if (A.bhPremium && !A.bhPremium._k6Sarili) { var e2 = A.bhPremium; var s2 = function () { hesapIsaret.premium = true; return e2.apply(this, arguments); }; s2._k6Sarili = true; A.bhPremium = s2; }
    } catch (e) { }
  };
  var toastVarMi = function (parca) {
    try {
      var t = '';
      document.querySelectorAll('.toasts .toast').forEach(function (el) { t += ' ' + String(el.textContent || ''); });
      return t.indexOf(parca) >= 0;
    } catch (e) { return false; }
  };
  var yardimPaneliHazirla = function () {
    ayarKapat();
    goGuvenli('yaz');
    panelHazirla('yardim')();
    try {
      setTimeout(function () {
        var host = document.querySelector('[data-dk-panel="yardim"] .p2-scroll') || document.querySelector('[data-dk-panel="yardim"]');
        if (host) host.scrollTop = host.scrollHeight;
      }, 350);
    } catch (e) { }
  };
  var tabanlar = {};
  var artisSayac = 0;
  var artisBitti = function (kaynak) {
    var anahtar = 't' + (++artisSayac);
    return function () {
      var v = -1;
      try { v = kaynak(); } catch (e) { return false; }
      if (typeof v !== 'number') return false;
      if (!(anahtar in tabanlar)) { tabanlar[anahtar] = v; return false; }
      return v > tabanlar[anahtar];
    };
  };
  var secimSayisi = function () {
    try {
      var s = bs();
      if (!s || !Array.isArray(s.blocks)) return 0;
      return s.blocks.filter(function (b) { return b && b.t === 'choice'; }).length;
    } catch (e) { return 0; }
  };
  var kapakSayiFn = function () {
    try {
      var liste = document.querySelector('[data-tur="yz-saglayici-listesi"]');
      return liste ? liste.querySelectorAll('.bh-kart').length : 0;
    } catch (e) { return 0; }
  };
  return {
    id: 'd26-yardimci',
    seviye: 4,
    sira: 26,
    baslik: 'Yapay zekâ yardımcısı ve hesap',
    ozet: 'Yardımcıya sahne özetlet, seçenek ve yazım önerilerini uygula; hesabı ve sağlayıcıyı gör.',
    sure: 12,
    proje: 'hikaye',
    kapsam: ['HK-21', 'EK-34', 'EK-22', 'EK-26', 'EK-27', 'EK-28', 'EK-31'],
    kapsamBilgi: ['EK-35'],
    yardim: { yardimci: 'yardimci-tanit', analitik: 'analitik-ac' },
    gerekli: function () {
      var eksik = [];
      try {
        var s = bs();
        if (!s) eksik.push('sahne');
        else if (!((s.blocks || []).some(function (b) { return b && (b.t === 'narr' || b.t === 'line'); }))) eksik.push('sahne satırı');
      } catch (e) { }
      return eksik;
    },
    kurulum: function () {
      tabanlar = {};
      sarHesap();
      try {
        var s = bs();
        if (!s) return '';
        if (!Array.isArray(s.blocks)) s.blocks = [];
        var typoVar = metinlerdeAra('birşey') || metinlerdeAra('yapıcaz');
        if (!typoVar) {
          s.blocks.push({ id: 'b-dy26-yazim', t: 'narr', text: 'Bu satırda birşey var, yapıcaz.' });
          return 'Yazım denetimini denemen için hatalı yazılmış küçük bir satır ekledim.';
        }
      } catch (e) { }
      return '';
    },
    karsilama: {
      baslik: 'Yapay zekâ yardımcısını tanıyalım',
      metin: 'Yardımcıya sahneni özetletecek, seçenek ve yazım önerilerini uygulatacaksın. Sonra hesap, sağlayıcı ve analitik ekranlarına bakıp bir sorun bildireceğiz. Yaklaşık 12 dakika sürer.'
    },
    bitis: {
      metin: 'Yardımcıyı kullandın, önerilerini uyguladın, hesabı ve yapay zekâ ayarlarını gördün, sorun bildirdin ve oyununu oynadın.',
      ipucu: 'Yardımcının eklediği seçim bloğunun hedeflerini Akış\'ta bağlamayı unutma.'
    },
    ogrenilenler: ['Yardımcı komutları: özet, seçenek, yazım, akış', 'Serbest yazıyla yardımcıya sorma', 'Önerileri Uygula ve geri alma', 'Hesap, bulut ve sağlayıcı ayarları', 'Analitik paneli ve sorun bildirme'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Yardımcıyı ve ayarları yardımsız kullan.',
      gorevler: [
        {
          metin: 'Yardımcıya bu sahneyi özetlet ve yanıtı oku',
          bitti: artisBitti(function () {
            return sohbet().filter(function (m) { return m && m.rol !== 'sen' && String(m.metin || '').indexOf('seçim bloğu') >= 0; }).length;
          })
        },
        {
          metin: 'Yazım denetimi çalıştır; sorun bulursa Uygula\'ya bas',
          bitti: artisBitti(function () {
            return sohbet().filter(function (m) { return m && m.rol !== 'sen' && (String(m.metin || '').indexOf('Yazım denetimi') === 0 || String(m.metin || '').indexOf('Yazım denetiminde') >= 0); }).length;
          })
        },
        {
          metin: 'Ayarlar > Yapay zekâ sekmesinden bir sağlayıcı daha ekle',
          bitti: artisBitti(function () {
            try {
              var v = JSON.parse(localStorage.getItem('rowl-yz-saglayici-v1') || 'null');
              return Array.isArray(v) ? v.length : 2;
            } catch (e) { return 2; }
          })
        }
      ],
      ipuclari: [
        'Yardımcı panelindeki komut düğmeleri hızlı yoldur.',
        'Serbest kutuya \'bu sahneyi özetle\' yazıp Gönder\'e basabilirsin.',
        'Ayarlar Ctrl+, ile açılır; Yapay zekâ sekmesini seç.'
      ]
    },
    adimlar: [
      {
        id: 'yardimci-tanit', bolum: 'Yardımcı ile tanış', kim: 'ayaz', poz: 'anlat', hedef: 'yardimci-panel', tur: 'bilgi',
        metin: 'Yardımcı paneli sahneni özetler, seçenek önerir, yazımı denetler ve akışta sorun bulur. Yanıtlar yereldir; projen hiçbir yere gönderilmez.',
        hazirla: yardimciHazirla
      },
      {
        id: 'yardimci-ozet', bolum: 'Yardımcı ile tanış', kim: 'duman', poz: 'goster', hedef: 'yardimci-komut-ozet', tur: 'eylem',
        metin: 'İlk komutla başlayalım: Bu sahneyi özetle\'ye bas. Sahnenin satır ve konuşma sayısını görürsün.',
        gorev: '\'Bu sahneyi özetle\' düğmesine bas',
        hazirla: yardimciHazirla,
        bitti: function () { return panelMetni().indexOf('seçim bloğu') >= 0; }
      },
      {
        id: 'yardimci-serbest', bolum: 'Yardımcı ile tanış', kim: 'ayaz', poz: 'goster', hedef: 'yardimci-girdi', tur: 'eylem',
        metin: 'Aynı işi serbest yazıyla da yapabilirsin. Kutuya bu sahneyi özetle yazıp Gönder\'e bas.',
        gorev: 'Kutuya \'bu sahneyi özetle\' yazıp Gönder\'e bas',
        hazirla: yardimciHazirla,
        gosterim: { eylem: 'yaz', metin: 'bu sahneyi özetle' },
        bitti: artisBitti(function () { return sohbet().length; })
      },
      {
        id: 'yardimci-sec-oner', bolum: 'Önerileri uygula', kim: 'duman', poz: 'goster', hedef: 'yardimci-komut-sec', tur: 'eylem',
        metin: 'Seçili satırın için üç seçenek önertebilirsin. Öneri kartında Uygula düğmesi çıkar; önce açıklamayı oku.',
        gorev: '\'Bu satıra 3 seçenek öner\' düğmesine bas',
        hazirla: yardimciHazirla,
        bitti: function () {
          try { return !!document.querySelector('[data-tur="yardimci-uygula"]') && panelMetni().indexOf('seçenek önerisi') >= 0; } catch (e) { return false; }
        }
      },
      {
        id: 'yardimci-sec-uygula', bolum: 'Önerileri uygula', kim: 'ayaz', poz: 'goster', hedef: 'yardimci-uygula', tur: 'eylem',
        metin: 'Uygula\'ya bas. Önerilen üç seçenek, satırın altına hedefsiz yeni bir seçim bloğu olarak eklenir.',
        gorev: 'Öneri kartındaki Uygula düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Uygulanan öneri geri alınabilir: bildirimdeki Geri al düğmesi ya da Ctrl+Z.' },
        hazirla: yardimciHazirla,
        bitti: artisBitti(secimSayisi)
      },
      {
        id: 'yardimci-yazim', bolum: 'Önerileri uygula', kim: 'duman', poz: 'goster', hedef: 'yardimci-komut-yazim', tur: 'eylem',
        metin: 'Yazım denetimi sık hataları ve çift boşlukları bulur. Eklediğim küçük satırda denetlenecek iki hata var.',
        gorev: '\'Yazım denetimi\' düğmesine bas',
        hazirla: yardimciHazirla,
        bitti: function () { return panelMetni().indexOf('birşey') >= 0; }
      },
      {
        id: 'yardimci-yazim-uygula', bolum: 'Önerileri uygula', kim: 'ayaz', poz: 'goster', hedef: 'yardimci-uygula', tur: 'eylem',
        metin: 'Uygula\'ya basıp güvenli düzeltmeleri uygula. Hatalı sözcükler doğru hâllerine döner.',
        gorev: 'Yazım kartındaki Uygula düğmesine bas',
        hazirla: yardimciHazirla,
        bitti: function () { return !metinlerdeAra('birşey') && metinlerdeAra('bir şey'); }
      },
      {
        id: 'yardimci-akis', bolum: 'Önerileri uygula', kim: 'duman', poz: 'dusun', hedef: 'yardimci-komut-akis', tur: 'eylem',
        metin: 'Son komut akışı denetler: yol gelmeyen, boş ve hedefsiz dallar. Az önce eklediğin seçim hedefsiz; onu yakalar.',
        gorev: '\'Akışta sorun bul\' düğmesine bas',
        hazirla: yardimciHazirla,
        bitti: function () {
          var m = sohbet().filter(function (x) { return x && x.rol !== 'sen'; });
          var son = m.length ? String(m[m.length - 1].metin || '') : '';
          return son.indexOf('Akışta') === 0;
        }
      },
      {
        id: 'hesap-giris', bolum: 'Hesap ve yapay zekâ', kim: 'ayaz', poz: 'goster', hedef: 'hesap-giris', tur: 'eylem',
        metin: 'Hesap ilk çıkışta yok: giriş yapılmadı ve save_id tutulmaz. E-posta kutusuna bir adres yazıp Giriş yap\'a bas; prototipte girişin olmadığını göreceksin.',
        gorev: 'E-posta yazıp Giriş yap düğmesine bas',
        ipucu: { kim: 'duman', metin: 'Örnek: ornek@eposta.com yaz. Kayıt kimliği satırı da bu karttadır.' },
        hazirla: function () { hesapIsaret.giris = false; sarHesap(); ayarAc('hesap')(); },
        bitti: function () {
          try {
            var m = document.querySelector('[data-tur="hesap-eposta"]');
            var epostaOk = !!(m && String(m.value || '').indexOf('@') >= 0);
            return !!(epostaOk && (hesapIsaret.giris || toastVarMi('giriş yok')));
          } catch (e) { return false; }
        }
      },
      {
        id: 'premium-destek', bolum: 'Hesap ve yapay zekâ', kim: 'duman', poz: 'goster', hedef: 'destekci-hakkinda', tur: 'eylem',
        metin: 'Destekçi ile Premium da ilk çıkışta yok; işlev kilidi olmayacak. Destekçi hakkında düğmesine basıp bildirimi oku.',
        gorev: '\'Destekçi hakkında\' düğmesine bas',
        hazirla: function () { hesapIsaret.premium = false; sarHesap(); ayarAc('hesap')(); },
        bitti: function () { return !!(hesapIsaret.premium || toastVarMi('Destekçi/Premium')); }
      },
      {
        id: 'bulut-eylem', bolum: 'Hesap ve yapay zekâ', kim: 'duman', poz: 'goster', hedef: 'css:[data-a="bhBulut"]', tur: 'eylem',
        metin: 'Bulut kayıt da hesapla gelecek. Prototipte isteğini kaydedebilirsin; kayıtların bu tarayıcıda yerel sürer.',
        gorev: '\'Bulut kaydını açmak istiyorum\' düğmesine bas',
        hazirla: ayarAc('hesap'),
        bitti: function () {
          try { var h = JSON.parse(localStorage.getItem('rowl-hesap-v1') || '{}'); return !!h.bulutIstek; } catch (e) { return false; }
        }
      },
      {
        id: 'yz-saglayici', bolum: 'Hesap ve yapay zekâ', kim: 'ayaz', poz: 'goster', hedef: 'yz-saglayici-ekle', tur: 'eylem',
        metin: 'Kendi yapay zekânı bağlamak için sağlayıcı satırı ekleyebilirsin. Satırlar bu cihazda tutulur; çağrı yapılmaz.',
        gorev: '\'Sağlayıcı ekle\' düğmesine bas',
        hazirla: ayarAc('yapay-zeka-ayar'),
        bitti: artisBitti(kapakSayiFn)
      },
      {
        id: 'yz-anahtar-mcp', bolum: 'Hesap ve yapay zekâ', kim: 'duman', poz: 'anlat', hedef: 'yz-anahtar', tur: 'bilgi',
        metin: 'API anahtarı alanı prototipte devre dışı; gerçek sürümde güvenli depoda tutulur. MCP sunucusu da kapalı, ayrı güncellemeyle gelecek.',
        ipucu: { kim: 'ayaz', metin: 'Aynı sekmenin altında MCP durumunu görebilirsin: kapalı yazar.' },
        hazirla: ayarAc('yapay-zeka-ayar')
      },
      {
        id: 'analitik-ac', bolum: 'Analitik, sorun ve oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        metin: 'Oyuncu analitiği paneli seçim oranlarını ve bölüm bırakmayı örnek veriyle gösterir. Pencereler menüsünden paneli açıp oranlara bak.',
        gorev: 'Pencereler menüsünden Oyuncu analitiği panelini aç',
        ipucu: { kim: 'duman', metin: 'Pencereler düğmesi üst çubuktadır; listede Oyuncu analitiği satırını bul.' },
        hedef: function () {
          try {
            if (panelGorunurMu('analitik')) return 'css:[data-tur="analitik-panel"]';
            var btns = document.querySelectorAll('.fl.menu .mi'), i;
            for (i = 0; i < btns.length; i++) {
              if ((btns[i].textContent || '').indexOf('Oyuncu analitiği') >= 0 && btns[i].getClientRects().length) return 'css:' + cssYol(btns[i]);
            }
          } catch (e) { }
          return 'pencereler';
        },
        hazirla: function () {
          ayarKapat();
          sorunKapat();
          goGuvenli('yaz');
          try { if (window.DOCK && typeof window.DOCK.closePanel === 'function') window.DOCK.closePanel('analitik'); } catch (e) { }
        },
        bitti: function () { return panelGorunurMu('analitik'); }
      },
      {
        id: 'sorun-ac', bolum: 'Analitik, sorun ve oyna', kim: 'duman', poz: 'goster', hedef: 'sorun-bildir-ac', tur: 'eylem',
        metin: 'Yardım panelinin altında Sorun bildir düğmesi var. Basınca açıklama ve sistem bilgisiyle küçük bir form açılır.',
        gorev: '\'Sorun bildir\' düğmesine bas',
        hazirla: function () { ayarKapat(); yardimPaneliHazirla(); },
        bitti: function () { try { return !!document.querySelector('[data-tur="sorun-aciklama"]'); } catch (e) { return false; } }
      },
      {
        id: 'sorun-gonder', bolum: 'Analitik, sorun ve oyna', kim: 'ayaz', poz: 'goster', hedef: 'sorun-aciklama', tur: 'eylem',
        metin: 'Sorunu kısaca yaz; sistem bilgisi kutusunu istersen kapatabilirsin. Gönder\'e basınca bildirim kodu görürsün.',
        gorev: 'Sorunu yazıp Gönder\'e bas',
        ipucu: { kim: 'duman', metin: 'Örnek: Yardımcı panelinde küçük bir sorun gördüm.' },
        gosterim: { eylem: 'yaz', metin: 'Yardımcı panelinde küçük bir sorun gördüm' },
        bitti: function () {
          try { var el = document.querySelector('#bh-sorun-sonuc'); return !!(el && String(el.textContent || '').indexOf('Bildirim kodu') >= 0); } catch (e) { return false; }
        }
      },
      {
        id: 'oyna-kapanis', bolum: 'Analitik, sorun ve oyna', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Formu kapatıp oyununu oynayalım. Yardımcının önerisiyle eklediğin seçim bloğu da ilk sahnende durur.',
        gorev: 'Oyna\'ya bas',
        ipucu: { kim: 'duman', metin: 'Seçim bloğunun hedeflerini Akış\'ta bağlarsın; Sorunlar hedefsizleri listeler.' },
        hazirla: function () { sorunKapat(); ayarKapat(); goGuvenli('yaz'); },
        bitti: function () {
          try {
            if (panelGorunurMu('oyna')) return true;
            return typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay));
          } catch (e) { return false; }
        }
      }
    ]
  };
})());
