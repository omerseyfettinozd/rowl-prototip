/* V4 Temel 3 (DERS-PLANI-V4.md T3): sahneler ve Akış. Ek pencere yok (Akış bir kip). */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var sahneSay = function () { try { return Object.keys(S.scenes || {}).length; } catch (e) { return 0; } };
  var ilk = function () { try { return S.scenes[S.start] || null; } catch (e) { return null; } };
  var taban = {};
  var tabanAl = function (ad, deger) { if (!Object.prototype.hasOwnProperty.call(taban, ad)) taban[ad] = deger; return taban[ad]; };
  /* Bu derste açılan sahne: ilk kez sahne sayısı arttığında U.scene'den alınır. */
  var yeniId = function () { try { if (taban.yeni && S.scenes[taban.yeni]) return taban.yeni; } catch (e) { } return null; };
  var gecis = function () { var s = ilk(); if (!s || !s.blocks) return null; for (var i = s.blocks.length - 1; i >= 0; i--) if (s.blocks[i].t === 'jump') return s.blocks[i]; return null; };
  var gorunum = function () { try { return U.view; } catch (e) { return ''; } };
  return {
    id: 't03-sahneler',
    seviye: 1,
    sira: 3,
    baslik: 'Sahneler ve Akış',
    ozet: 'İkinci bir sahne aç, ilk sahneni ona bağla ve Akış\'ta yolu gör.',
    sure: 6,
    proje: 'hikaye',
    yardim: { sahneler: 'yeni-sahne' },
    kurulum: function () {
      taban = {}; git('yaz');
      try { U.scene = S.start; U.sel = { k: 'scene', id: S.start }; if (typeof render === 'function') render(); } catch (e) { }
    },
    karsilama: {
      baslik: 'Sahneler ve Akış',
      metin: 'Oyunlar birden çok sahneden oluşur. İkinci sahneni açıp ilkine bağlayacağız. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Yeni bir sahne açtın, ilk sahneni ona bağladın ve yolu Akış\'ta gördün.',
      ipucu: 'Sıradaki ders: oyuncuya seçim sunacağız.'
    },
    ogrenilenler: ['Yeni sahne açmak', 'Sahneye git satırıyla iki sahneyi bağlamak', 'Akış: sahnelerin kuşbakışı görünümü'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Yeni sahnene bir satır daha yaz.',
      gorevler: [
        { metin: 'İkinci sahnede iki satır olsun', bitti: function () { var id = yeniId(); var s = id ? S.scenes[id] : null; return !!(s && s.blocks && s.blocks.filter(function (b) { return b.text && String(b.text).trim(); }).length >= 2); } }
      ],
      ipuclari: ['Soldan ikinci sahneyi seç ve alttaki satıra yaz.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Sahne', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Her sahne oyunda bir yer ya da bir andır. Oyuncu bir sahneyi bitirince sıradakine geçer.' },
      { id: 'yeni-sahne', telefonMetin: 'Sahneler listesinin altındaki Yeni sahne düğmesine bas.', bolum: 'Sahne', kim: 'ayaz', poz: 'goster', hedef: 'yeni-sahne', tur: 'eylem',
        metin: 'Solda, Sahneler\'in altındaki Yeni sahne düğmesine bas.',
        gorev: 'Yeni bir sahne aç',
        bitti: function () {
          var n = sahneSay();
          if (n > tabanAl('sahne', n)) { try { if (!taban.yeni && U.scene !== S.start) taban.yeni = U.scene; } catch (e) { } return true; }
          return false;
        } },
      { id: 'sahne-adi', telefonMetin: 'Yeni sahnen açıldı. Ona bir ad ver: başlığa dokun, yaz ve Enter\'a bas.', bolum: 'Sahne', kim: 'duman', poz: 'goster', hedef: 'sahne-adi', tur: 'eylem',
        hazirla: function () { git('yaz'); try { var id = yeniId(); if (id) { U.scene = id; if (typeof render === 'function') render(); } } catch (e) { } },
        metin: 'Yeni sahnen açıldı. Ona bir ad ver: başlığa tıkla, yaz ve Enter\'a bas.',
        gorev: 'Sahnenin adını Kule yap', gosterim: { eylem: 'yaz', metin: 'Kule' },
        bitti: function () { var id = yeniId(); var s = id ? S.scenes[id] : null; var ad = s ? String(s.title || '').trim() : ''; return !!ad && ad !== tabanAl('ad', ad); } },
      { id: 'sahne-satir', bolum: 'Sahne', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Bu sahneye bir satır yaz.',
        gorev: 'Kule sahnesine bir satır yaz', gosterim: { eylem: 'yaz', metin: 'Merdivenler bitmek bilmiyordu.' },
        bitti: function () { var id = yeniId(); var s = id ? S.scenes[id] : null; return !!(s && s.blocks && s.blocks.some(function (b) { return b.text && String(b.text).trim(); })); } },
      { id: 'ilk-sahneye-don', telefonMetin: 'Şimdi iki sahneyi bağlayalım. Üstteki panel başlığına (Yaz ▾) dokun, Sahneler\'i seç ve ilk sahnene dokun.', telefonHedef: function () { try { var s = '#tree [data-s="' + S.start + '"]'; return Tq(s) ? 'css:' + s : Tpan('sahneler')(); } catch (e) { return Tpan('sahneler')(); } }, bolum: 'Bağla', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { try { return 'css:#tree [data-s="' + S.start + '"]'; } catch (e) { return 'sahneler'; } },
        metin: 'Şimdi iki sahneyi bağlayalım. Soldan ilk sahnene tıkla.',
        gorev: 'İlk sahneni aç',
        bitti: function () { try { return U.scene === S.start; } catch (e) { return false; } } },
      { id: 'sahneye-git', telefonMetin: 'Sahnenin sonuna bir geçiş ekle: satıra dokun, / yaz ve Sahneye git\'i seç.', bolum: 'Bağla', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Sahnenin sonuna bir geçiş ekle: satıra / yaz ve Sahneye git\'i seç.',
        gorev: 'Sahneye git satırı ekle', ipucu: function () { return { kim: 'duman', metin: Ttel() ? 'Önce / yaz, sonra listeden Sahneye git\'i seç.' : '/ tuşuna bas, listeden Sahneye git\'i seç.' }; },
        bitti: function () { return !!gecis(); } },
      { id: 'gecis-hedef', bolum: 'Bağla', kim: 'duman', poz: 'goster', hedef: 'css:.blk [data-a="pickJump"]', tur: 'eylem',
        metin: 'Geçişin nereye gideceğini seç: Seç düğmesine bas ve ikinci sahneni seç.',
        gorev: 'Geçişi ikinci sahneye bağla',
        bitti: function () { var g = gecis(); try { return !!(g && g.to && g.to !== S.start && S.scenes[g.to]); } catch (e) { return false; } } },
      { id: 'akis', telefonMetin: 'Hikâyene kuşbakışı bakalım. Alttaki Akış\'a dokun.', bolum: 'Akış', kim: 'ayaz', poz: 'goster', hedef: 'kip-akis', tur: 'eylem',
        metin: 'Hikâyene kuşbakışı bakalım. Üstteki Akış\'a geç.',
        gorev: 'Akış\'a geç',
        bitti: function () { return gorunum() === 'akis'; } },
      { id: 'akis-oku', bolum: 'Akış', kim: 'duman', poz: 'goster', hedef: 'akis-tuval', tur: 'bilgi',
        metin: 'Her kutu bir sahne. Ok, oyuncunun bir sahneden ötekine geçtiği yolu gösterir.' },
      { id: 'yaza-don', telefonMetin: 'Yazmaya dönmek için alttaki Yaz\'a dokun.', bolum: 'Akış', kim: 'ayaz', poz: 'goster', hedef: 'kip-yaz', tur: 'eylem',
        metin: 'Yazmaya dönmek için üstteki Yaz\'a bas.',
        gorev: 'Yaz\'a dön',
        bitti: function () { return gorunum() === 'yaz'; } },
      { id: 'kapanis', bolum: 'Akış', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'Artık iki sahnen var ve oyuncu birinden ötekine geçiyor. Sıradaki derste oyuncuya seçim sunacağız.' }
    ]
  };
})());
