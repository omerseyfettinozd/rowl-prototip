/* V4 Orta 1 (DERS-PLANI-V4.md O1): arka plan ve varlıklar. Ek pencere: Varlıklar. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var taban = {};
  var tabanAl = function (ad, deger) { if (!Object.prototype.hasOwnProperty.call(taban, ad)) taban[ad] = deger; return taban[ad]; };
  /* Çalışılan sahne: ilk sahnenin geçiş hedefi (T3'teki Kule); yoksa ilk sahne dışındaki ilk sahne; o da yoksa ilk sahne. */
  var ikinciSahne = function () {
    try {
      var s = S.scenes[S.start];
      var g = s && s.blocks ? s.blocks.filter(function (b) { return b.t === 'jump' && b.to && S.scenes[b.to]; })[0] : null;
      if (g) return g.to;
      var ids = Object.keys(S.scenes).filter(function (id) { return id !== S.start; });
      return ids[0] || S.start;
    } catch (e) { return null; }
  };
  var calisma = function () { if (!taban.sahne || !S.scenes[taban.sahne]) taban.sahne = ikinciSahne(); return taban.sahne; };
  var bgRef = function (id) { try { var s = S.scenes[id]; return s ? String(s.bg || '') + '|' + String(s.bgUrl || '') : ''; } catch (e) { return ''; } };
  var varlik = function () {
    try {
      var l = S.assets || [];
      for (var i = 0; i < l.length; i++) if (l[i].name === 'kasaba-aksam.png') return l[i];
      for (var j = 0; j < l.length; j++) if (l[j].kind === 'bg') return l[j];
    } catch (e) { }
    return null;
  };
  return {
    id: 'o01-varliklar',
    seviye: 2,
    sira: 1,
    baslik: 'Arka plan ve varlıklar',
    ozet: 'Varlıklar penceresinde bir görsel bul ve sahnene arka plan yap.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'varliklar',
    yardim: { varliklar: 'varliklar-ac' },
    kurulum: function () {
      taban = {}; git('yaz');
      try { U.ascope = 'proje'; U.afolder = null; U.akind = 'all'; U.aq = ''; U.asset = null; } catch (e) { }
      tabanAl('bg', bgRef(calisma()));
    },
    karsilama: {
      baslik: 'Arka plan ve varlıklar',
      metin: 'Hikâyenin ikinci sahnesine bir arka plan koyacağız. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Varlıklar penceresinde arama yaptın, bir görsel seçtin ve sahnene arka plan yaptın.',
      ipucu: 'Sıradaki ders: sahneye kendi nesneni koyacağız.'
    },
    ogrenilenler: ['Varlık: oyunda kullanılan resim, müzik ve ses', 'Varlıklar penceresinde aramak', 'Bir görseli sahnenin arka planı yapmak'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Başka bir sahneye de arka plan ver.',
      gorevler: [
        {
          metin: 'İlk sahne dışında bir sahnenin arka planını değiştir', bitti: function () {
            try {
              var ids = Object.keys(S.scenes).filter(function (id) { return id !== S.start && id !== calisma(); });
              return ids.some(function (id) { return bgRef(id) !== tabanAl('al-' + id, bgRef(id)); });
            } catch (e) { return false; }
          }
        }
      ],
      ipuclari: ['Soldan sahneyi seç, Varlıklar\'dan görseli seç ve sahnede kullan düğmesine bas.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Varlık', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Varlık, oyunda kullandığın resim, müzik ve sestir. Hepsi Varlıklar penceresinde durur.' },
      { id: 'sahne-sec', telefonMetin: 'Arka planı ikinci sahnene koyacağız. Sahneler listesinden o sahneye dokun.', bolum: 'Varlık', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: function () { git('yaz'); try { Y().panelAc && Y().panelAc('sahneler'); } catch (e) { } },
        hedef: function () { return 'css:#tree [data-s="' + calisma() + '"]'; },
        metin: 'Arka planı ikinci sahnene koyacağız. Soldan o sahneye tıkla.',
        gorev: 'İkinci sahneni aç',
        bitti: function () { try { return U.scene === calisma(); } catch (e) { return false; } } },
      { id: 'varliklar-ac', telefonMetin: '⋯ menüsünden Pencereler\'i aç ve Varlıklar\'ı seç.', telefonHedef: Tpen('varliklar'), bolum: 'Varlık', kim: 'ayaz', poz: 'goster', hedef: 'a:openAssets', tur: 'eylem',
        metin: 'Üstteki Varlıklar düğmesine bas. Pencere Yaz\'ın altında açılır.',
        gorev: 'Varlıklar penceresini aç',
        bitti: function () { return pg('varliklar'); } },
      { id: 'ara', bolum: 'Bul', kim: 'duman', poz: 'goster', hedef: 'css:[data-dk-panel="varliklar"] input[aria-label="Varlık ara"]', tur: 'eylem',
        metin: 'Arama kutusuna kasaba yaz. Ad ya da etiketi eşleşen varlıklar kalır.',
        gorev: 'kasaba diye ara', gosterim: { eylem: 'yaz', metin: 'kasaba' },
        bitti: function () { try { return typeof U.aq === 'string' && U.aq.toLocaleLowerCase('tr').indexOf('kasaba') >= 0; } catch (e) { return false; } } },
      { id: 'sec', telefonMetin: 'Arama tek görsel bıraktı ve onu seçti. Aşağıda boyutu, klasörü ve etiketleri görünür.', bolum: 'Bul', kim: 'duman', poz: 'anlat', tur: 'bilgi',
        hedef: 'css:[data-dk-panel="varliklar"] .pg-sag',
        hazirla: function () { var a = varlik(); try { if (a && U.asset !== a.id) { U.asset = a.id; renderle(); } } catch (e) { } },
        metin: 'Arama tek görsel bıraktı ve onu seçti. Sağda boyutu, klasörü ve etiketleri görünür.' },
      { id: 'kullan', telefonMetin: function () { var sc = S.scenes[calisma()]; return 'Aşağıdaki ' + (sc ? sc.title + ' sahnesinde kullan' : 'sahnesinde kullan') + ' düğmesine bas. Görsel o sahnenin arka planı olur.'; }, bolum: 'Kullan', kim: 'ayaz', poz: 'goster', hedef: 'a:useBg', tur: 'eylem',
        metin: function () { var sc = S.scenes[calisma()]; return 'Sağda ' + (sc ? sc.title + ' sahnesinde kullan' : 'sahnesinde kullan') + ' düğmesine bas. Görsel o sahnenin arka planı olur.'; },
        gorev: 'Görseli sahnede kullan',
        bitti: function () { return bgRef(calisma()) !== taban.bg; } },
      { id: 'gor', telefonMetin: 'Panel başlığından Önizleme\'yi açıp bak: sahnen artık kasabada geçiyor.', telefonHedef: 'css:[data-a="dkMobilePanelSecici"]', bolum: 'Kullan', kim: 'duman', poz: 'sevin', hedef: 'onizleme', tur: 'bilgi',
        metin: 'Önizleme\'ye bak: sahnen artık kasabada geçiyor.' },
      { id: 'kapanis', bolum: 'Kullan', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'Arka planın hazır. Varlıklar penceresini ders bitince kapatacağım.' }
    ]
  };
})());
