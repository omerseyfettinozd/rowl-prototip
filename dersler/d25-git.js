(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  'use strict';
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var goGuvenli = function (v) { var y = Y(); if (typeof y.goGuvenli === 'function') y.goGuvenli(v); else if (typeof y.git === 'function') y.git(v); else if (typeof go === 'function') go(v); };
  var panelHazirla = function (ad) { var y = Y(); if (typeof y.panelHazirla === 'function') return y.panelHazirla(ad); return function () { goGuvenli('yaz'); try { if (window.DOCK && window.DOCK.openPanel) window.DOCK.openPanel(ad); } catch (e) { } }; };
  var bs = function () { var y = Y(); try { return typeof y.bs === 'function' ? y.bs() : null; } catch (e) { return null; } };
  var isTelefon = function () { var y = Y(); try { return typeof y.isTelefon === 'function' && y.isTelefon(); } catch (e) { return false; } };
  var panelGorunurMu = function (ad) {
    try { if (window.DOCK && typeof window.DOCK.panelGorunur === 'function') return !!window.DOCK.panelGorunur(ad); } catch (e) { }
    try { if (typeof panelGorunur === 'function') return !!panelGorunur(ad); } catch (e) { }
    return false;
  };
  var gitKaydi = function () {
    try {
      if (typeof S === 'undefined' || !S.project || !S.project.name) return null;
      var g = JSON.parse(localStorage.getItem('rowl-git:' + S.project.name) || 'null');
      return g && typeof g === 'object' ? g : null;
    } catch (e) { return null; }
  };
  var commitVarMi = function (metin) {
    var g = gitKaydi();
    return !!(g && Array.isArray(g.commits) && g.commits.some(function (c) { return c && String(c.msg || '').indexOf(metin) >= 0; }));
  };
  var metinVarMi = function (parca) {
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
  var goProjeler = function () { goGuvenli('projeler'); };
  var yazHazirla = function (secBlok) {
    return function () {
      goGuvenli('yaz');
      try {
        if (isTelefon()) {
          if (typeof A !== 'undefined' && A && typeof A.dkCloseSheet === 'function') A.dkCloseSheet();
          else { var y = Y(); if (typeof y.telefonSayfasiniKapatGerekirse === 'function') y.telefonSayfasiniKapatGerekirse(); }
        }
      } catch (e) { }
      if (secBlok) {
        try {
          var s = bs();
          if (s && typeof U !== 'undefined') {
            U.scene = (typeof S !== 'undefined' && S.start) ? S.start : U.scene;
            var ilk = null;
            (s.blocks || []).forEach(function (b) { if (!ilk && b && (b.t === 'narr' || b.t === 'line')) ilk = b; });
            U.sel = ilk ? { k: 'block', id: ilk.id } : { k: 'scene', id: U.scene };
          }
          if (typeof render === 'function') render();
        } catch (e) { }
      }
    };
  };
  var farkVarMi = false;
  var kapakRev0 = null;
  return {
    id: 'd25-git',
    seviye: 4,
    sira: 25,
    baslik: 'Git ile birlikte çalışma',
    ozet: 'Değişiklik gönder, takım arkadaşının işini al, çakışma çöz ve eski projeyi dönüştür.',
    sure: 12,
    proje: 'hikaye',
    kapsam: ['EK-18', 'EK-13', 'ED-01'],
    kapsamBilgi: ['EK-17'],
    yardim: { git: 'git-paneli' },
    gerekli: function () {
      var eksik = [];
      try {
        var s = bs();
        if (!s) eksik.push('sahne');
        else if (!((s.blocks || []).some(function (b) { return b && (b.t === 'narr' || b.t === 'line') && String(b.text || '').trim(); }))) eksik.push('sahne satırı');
      } catch (e) { }
      return eksik;
    },
    kurulum: function () {
      farkVarMi = false;
      kapakRev0 = null;
      try {
        var s = bs();
        if (!s) return '';
        if (!Array.isArray(s.blocks)) s.blocks = [];
        var satirVar = s.blocks.some(function (b) { return b && (b.t === 'narr' || b.t === 'line') && String(b.text || '').trim(); });
        if (!satirVar) {
          s.blocks.push({ id: 'b-dy25-baslangic', t: 'narr', text: 'Git ile çalışmaya hazır bir başlangıç satırı.' });
          return 'Git alıştırması yapabilmen için ilk sahnene bir başlangıç satırı ekledim.';
        }
      } catch (e) { }
      return '';
    },
    karsilama: {
      baslik: 'Git ile birlikte çalışalım',
      metin: 'Oyunun başkalarıyla birlikte büyürken değişikliklerini göndermeyi, onların işini almayı ve çakışmaları çözmeyi öğreneceksin. Sonra eski bir proje dosyasını dönüştüreceğiz. Yaklaşık 12 dakika sürer.'
    },
    bitis: {
      metin: 'Gönderdin, takım değişikliğini aldın, çakışmayı çözdün ve eski projeyi güncel biçime çevirdin.',
      ipucu: 'Bir sonraki adım: yapay zekâ yardımcısıyla sahneni özetlet ve seçenek öner.'
    },
    ogrenilenler: ['Git iletisi yazıp gönderme', 'Takım değişikliğini alma', 'Çakışmada benimki, onunki ve birleştir', 'Eski proje dönüşümü ve raporu', 'Hikâyem kartından kendi oyununa dönme'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Git\'i yardımsız kullan: değişiklik yap, gönder ve takım değişikliğini al.',
      gorevler: [
        {
          metin: 'Bir satırını değiştir, Git panelinde yerel değişiklik göründüğünü gör',
          bitti: function () {
            try {
              if (!window.B4) return false;
              var g = window.B4.gitDurum();
              if (g && window.B4.degisiklikListesi(g.taban, window.B4.icerikKopya(S)).length > 0) farkVarMi = true;
            } catch (e) { return farkVarMi; }
            return farkVarMi;
          }
        },
        {
          metin: 'Değişikliğini \'Alıştırma gönderisi\' iletisiyle gönder',
          bitti: function () { return commitVarMi('Alıştırma gönderisi'); }
        },
        {
          metin: 'Takım arkadaşı değişikliğini getirip al; kapak görseli yeni sürümü gelsin',
          bitti: function () {
            try {
              var a = (typeof S !== 'undefined' && Array.isArray(S.assets)) ? S.assets.filter(function (x) { return x && x.id === 'b4kapak'; })[0] : null;
              var rev = a ? (Number(a.rev) || 0) : 0;
              if (kapakRev0 === null) kapakRev0 = rev;
              return rev > kapakRev0;
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: [
        'Önce Yaz\'da bir satırı değiştir, sonra Git paneline bak.',
        'Göndermeden önce ileti kutusuna \'Alıştırma gönderisi\' yaz.',
        'Takım düğmesi uzak depoyu hazırlar; almak için Değişiklikleri al\'a bas.'
      ]
    },
    adimlar: [
      {
        id: 'git-paneli', bolum: 'Gönder ve al', kim: 'ayaz', poz: 'anlat', hedef: 'git-govde', tur: 'bilgi',
        metin: 'Seninle aynı oyunu başkaları da düzenleyebilir. Git panelinde değişikliklerini gönderir, onlarınkini alırsın; sunucu yok, benzetim bu tarayıcıda durur.',
        ipucu: { kim: 'duman', metin: 'Panelin üst bölümünde Deneme başlat da var; onu Sürümler dersinde göreceksin.' },
        hazirla: panelHazirla('git')
      },
      {
        id: 'yeni-satir', bolum: 'Gönder ve al', kim: 'ayaz', poz: 'goster', hedef: 'yeni-blok', yer: 'sag', tur: 'eylem',
        metin: 'Önce gönderilecek bir değişiklik yapalım. İlk sahnene yeni bir anlatım satırı ekle.',
        gorev: 'Yeni anlatım satırına \'Git ile gönderdim\' yaz',
        ipucu: { kim: 'duman', metin: 'Yeni satırda metnini yazıp Enter\'a bas.' },
        hazirla: yazHazirla(true),
        gosterim: { eylem: 'yaz', metin: 'Git ile gönderdim' },
        bitti: function () { return metinVarMi('Git ile gönderdim'); }
      },
      {
        id: 'git-mesaj', bolum: 'Gönder ve al', kim: 'duman', poz: 'goster', hedef: 'git-mesaj', tur: 'eylem',
        metin: 'Değişikliğin Git panelinde Yerel değişiklikler altında göründü. Şimdi gönderine kısa bir ileti yaz.',
        gorev: 'İleti kutusuna \'Git dersi değişikliği\' yaz',
        hazirla: panelHazirla('git'),
        gosterim: { eylem: 'yaz', metin: 'Git dersi değişikliği' },
        bitti: function () {
          try {
            var el = document.querySelector('[data-tur="git-mesaj"]');
            return !!(el && String(el.value || '').indexOf('Git dersi') >= 0);
          } catch (e) { return false; }
        }
      },
      {
        id: 'git-gonder', bolum: 'Gönder ve al', kim: 'ayaz', poz: 'goster', hedef: 'git-gonder', tur: 'eylem',
        metin: 'Gönder\'e bas. İlerleme çubuğu dolar, değişiklik uzak depoya yazılır ve Son gönderiler\'de görünür.',
        gorev: 'Gönder düğmesine bas',
        hazirla: panelHazirla('git'),
        bitti: function () { return commitVarMi('Git dersi değişikliği'); }
      },
      {
        id: 'git-takim', bolum: 'Gönder ve al', kim: 'duman', poz: 'goster', hedef: 'git-takim', tur: 'eylem',
        metin: 'Sıra takım arkadaşında. Bu düğme, onun uzak depoya yazdığı Ortak Çalışma sahnesini getirir.',
        gorev: '\'Takım arkadaşı değişikliği getir\' düğmesine bas',
        hazirla: panelHazirla('git'),
        bitti: function () {
          var g = gitKaydi();
          return !!(g && g.uzak && g.uzak.scenes && g.uzak.scenes.ortak1);
        }
      },
      {
        id: 'git-al', bolum: 'Gönder ve al', kim: 'ayaz', poz: 'goster', hedef: 'git-al', tur: 'eylem',
        metin: 'Şimdi değişiklikleri al. Ortak Çalışma sahnenin yanına gelir, ilk satırına takım arkadaşının işareti eklenir.',
        gorev: '\'Değişiklikleri al\' düğmesine bas',
        hazirla: panelHazirla('git'),
        bitti: function () { try { return !!(typeof S !== 'undefined' && S.scenes && S.scenes.ortak1); } catch (e) { return false; } }
      },
      {
        id: 'git-senaryo', bolum: 'Çakışma çöz', kim: 'duman', poz: 'dusun', hedef: 'git-senaryo', tur: 'eylem',
        metin: 'Aynı satırı iki kişi değiştirince çakışma olur. Senaryo düğmesi uzak satırı bir kez daha değiştirir; çakışma hazır olur.',
        gorev: '\'Çakışma senaryosu\' düğmesine bas',
        hazirla: panelHazirla('git'),
        bitti: function () { var g = gitKaydi(); return !!(g && g.senaryo); }
      },
      {
        id: 'git-al-cakisma', bolum: 'Çakışma çöz', kim: 'ayaz', poz: 'goster', hedef: 'git-al', tur: 'eylem',
        metin: 'Al\'a bas. Bu kez çakışma kutusu açılır; her öğe için bir hâl seçmeden değişiklik uygulanmaz.',
        gorev: '\'Değişiklikleri al\' düğmesine bas',
        hazirla: panelHazirla('git'),
        bitti: function () { try { return !!document.querySelector('[data-tur="git-cakisma"]'); } catch (e) { return false; } }
      },
      {
        id: 'cakisma-birlestir', bolum: 'Çakışma çöz', kim: 'duman', poz: 'goster', hedef: 'css:input[name="b4c-0"][value="birlestir"]', tur: 'eylem',
        metin: 'İlk kutuda satır çakışması var: Benimki, Onunki ve İkisini birleştir seçeneklerinin üçü de seçilebilir. Birleştiri seç.',
        gorev: 'Satır çakışmasında \'İkisini birleştir\'i seç',
        ipucu: { kim: 'duman', metin: 'İkili dosyada birleştirme olmaz; onu bir sonraki adımda göreceksin.' },
        bitti: function () {
          try { var el = document.querySelector('input[name="b4c-0"][value="birlestir"]'); return !!(el && el.checked); } catch (e) { return false; }
        }
      },
      {
        id: 'cakisma-ikili', bolum: 'Çakışma çöz', kim: 'ayaz', poz: 'anlat', hedef: 'css:input[name="b4c-1"][value="onunki"]', tur: 'eylem',
        metin: 'İkinci kutu kapak görseli gibi ikili bir dosya: birleştir seçeneği yok, yalnız Benimki ya da Onunki. Onunki\'ni seç.',
        gorev: 'İkili dosyada \'Onunki\'yi seç',
        bitti: function () {
          try { var el = document.querySelector('input[name="b4c-1"][value="onunki"]'); return !!(el && el.checked); } catch (e) { return false; }
        }
      },
      {
        id: 'cakisma-coz', bolum: 'Çakışma çöz', kim: 'duman', poz: 'goster', hedef: 'css:[data-b4-coz]', tur: 'eylem',
        metin: 'Çözümü uygula\'ya bas. Satırın iki hâli birleşir, kapak görseli uzaktaki sürümüyle gelir ve kutu kapanır.',
        gorev: '\'Çözümü uygula\' düğmesine bas',
        bitti: function () {
          try {
            if (document.querySelector('[data-tur="git-cakisma"]')) return false;
            return commitVarMi('Çakışma çözüldü');
          } catch (e) { return false; }
        }
      },
      {
        id: 'v1-ornek', bolum: 'Eski proje', kim: 'ayaz', poz: 'anlat', hedef: 'v1-ornek-indir', tur: 'bilgi',
        metin: 'Sırada eski dosyalar var. Bu sayfada Örnek eski (v1) dosyası indir düğmesiyle eski biçimde bir örnek indirirsin.',
        telefonMetin: 'Bu sayfada eski dosya örneğini indirme düğmesi var; dosyayı indirmen yeter.',
        hazirla: goProjeler
      },
      {
        id: 'v1-ice-aktar', bolum: 'Eski proje', kim: 'duman', poz: 'goster', hedef: 'proje-ice-aktar', tur: 'eylem',
        metin: 'İçe aktar\'a basıp az önce indirdiğin eski dosyayı seç. Dosya eski biçimdeyse dönüşüm raporu açılır.',
        gorev: 'İçe aktar ile eski proje dosyasını seç',
        hazirla: goProjeler,
        bitti: function () { try { return !!document.querySelector('[data-b4-donustur]'); } catch (e) { return false; } }
      },
      {
        id: 'v1-donustur', bolum: 'Eski proje', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-b4-donustur]', tur: 'eylem',
        metin: 'Raporda kaç sahne, satır, karakter ve seçenek çevrildiğini görürsün. Dönüştür ve aç\'a bas; özgün dosya değişmez.',
        gorev: '\'Dönüştür ve aç\' düğmesine bas',
        bitti: function () {
          try { return !!(typeof S !== 'undefined' && S.project && String(S.project.name || '').indexOf('Eski Telefon') >= 0); } catch (e) { return false; }
        }
      },
      {
        id: 'hikayeme-don', bolum: 'Eski proje', kim: 'duman', poz: 'goster', hedef: 'hikayem-kart', tur: 'eylem',
        metin: 'Dönüşüm yeni bir proje açtı, senin oyunun yerinde durur. Hikâyem kartından kendi oyununa dön.',
        gorev: 'Hikâyem kartını aç',
        hazirla: goProjeler,
        bitti: function () { try { return !!(typeof S !== 'undefined' && S.project && S.project.hikayem); } catch (e) { return false; } }
      },
      {
        id: 'oyna-kapanis', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Kendi oyununa döndün. Oyna\'ya basıp ortak sahnenin de oyunda olduğunu gör.',
        gorev: 'Oyna\'ya bas',
        hazirla: yazHazirla(false),
        bitti: function () {
          try {
            if (panelGorunurMu('oyna')) return true;
            return typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay));
          } catch (e) { return false; }
        }
      },
      {
        id: 'kapanis', bolum: 'Oyna', kim: 'duman', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Gönderdin, aldın, çakışmayı çözdün ve eski projeyi dönüştürdün. Ortak sahnen artık oyununda.',
        ipucu: { kim: 'duman', metin: 'Git panelinde Son gönderiler, uzak deponun durumunu gösterir.' }
      }
    ]
  };
})());
