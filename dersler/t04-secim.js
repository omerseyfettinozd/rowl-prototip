/* V4 Temel 4 (DERS-PLANI-V4.md T4): oyuncuya seçim sun. Ek pencere yok.
   Seçim, ilk sahnenin geçiş hedefinde (T3'teki ikinci sahne) kurulur; ilk sahnedeki geçiş bozulmaz. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var gorunum = function () { try { return U.view; } catch (e) { return ''; } };
  /* Çalışılacak sahne: ilk sahnenin geçiş hedefi; yoksa ilk sahne dışındaki ilk sahne; o da yoksa ilk sahne. */
  var hedefSahneId = function () {
    try {
      var s = S.scenes[S.start];
      var g = s && s.blocks ? s.blocks.filter(function (b) { return b.t === 'jump' && b.to && S.scenes[b.to]; })[0] : null;
      if (g) return g.to;
      var ids = Object.keys(S.scenes).filter(function (id) { return id !== S.start; });
      return ids[0] || S.start;
    } catch (e) { return null; }
  };
  var taban = {};
  var calisma = function () { if (!taban.sahne || !S.scenes[taban.sahne]) taban.sahne = hedefSahneId(); return taban.sahne; };
  var secim = function () { var s = S.scenes[calisma()]; if (!s || !s.blocks) return null; var l = s.blocks.filter(function (b) { return b.t === 'choice'; }); return l.length ? l[l.length - 1] : null; };
  var secenekHedefi = function (i) { var b = secim(); var o = b && b.options ? b.options[i] : null; return !!(o && o.to && S.scenes[o.to]); };
  return {
    id: 't04-secim',
    seviye: 1,
    sira: 4,
    baslik: 'Oyuncuya seçim sun',
    ozet: 'Bir seçim ekle, iki seçenek yaz, her birini kendi sahnesine bağla.',
    sure: 6,
    proje: 'hikaye',
    yardim: {},
    kurulum: function () { taban = {}; git('yaz'); },
    karsilama: {
      baslik: 'Oyuncuya seçim sun',
      metin: 'Seçim, oyuncuya söz hakkı verir: her seçenek hikâyeyi başka bir yere götürür. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Oyuncuya iki seçenek sundun ve her birini kendi sahnesine bağladın.',
      ipucu: 'Sıradaki ders: oyununu baştan sona oynayıp kaydedeceğiz.'
    },
    ogrenilenler: ['Seçim eklemek', 'Seçenekleri sahnelere bağlamak', 'Akış\'ta dallanmayı görmek'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Seçimine üçüncü bir yol ekle.',
      gorevler: [
        { metin: 'Üçüncü bir seçenek ekle ve bir sahneye bağla', bitti: secenekHedefi.bind(null, 2) }
      ],
      ipuclari: ['Seçimin altındaki Seçenek ekle\'ye bas, sonra hedefinden bir sahne seç.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Seçim', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Oyuncu seçim yaptığında hikâye dallanır. Seçimi ikinci sahnenin sonuna koyacağız.' },
      { id: 'sahneye-gec', telefonMetin: 'Üstteki panel başlığına (Yaz ▾) dokun, Sahneler\'i seç ve ikinci sahnene dokun.', telefonHedef: function () { try { var s = '#tree [data-s="' + calisma() + '"]'; return Tq(s) ? 'css:' + s : Tpan('sahneler')(); } catch (e) { return Tpan('sahneler')(); } }, bolum: 'Seçim', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: function () { git('yaz'); },
        hedef: function () { return 'css:#tree [data-s="' + calisma() + '"]'; },
        metin: 'Soldan ikinci sahnene tıkla.',
        gorev: 'İkinci sahneni aç',
        bitti: function () { try { return U.scene === calisma(); } catch (e) { return false; } } },
      { id: 'secim-ekle', telefonMetin: 'Sahnenin sonuna bir seçim ekle: alttaki Seçim ekle düğmesine bas.', telefonHedef: 'secim-ekle', bolum: 'Seçim', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Sahnenin sonuna bir seçim ekle: satıra / yaz ve Seçim\'i seç.',
        gorev: 'Seçim ekle', ipucu: function () { return { kim: 'duman', metin: Ttel() ? 'Düğme yerine / yazıp listeden Seçim\'i de seçebilirsin.' : '/ tuşuna bas, listeden Seçim\'i seç.' }; },
        bitti: function () { return !!secim(); } },
      { id: 'secenek-yaz', bolum: 'Seçim', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var b = secim(); if (!b) return 'secim-blok';
          for (var i = 0; i < b.options.length; i++) if (!String(b.options[i].text || '').trim()) return 'css:.tx[data-keep="o' + b.id + '_' + i + '"]';
          return 'secim-blok';
        },
        metin: 'İki seçeneğe de kısa bir metin yaz; oyuncu bunları düğme olarak görecek.',
        gorev: 'İki seçeneği yaz (ör. Lambayı yak, Aşağı kaç)', gosterim: { eylem: 'yaz', metin: 'Lambayı yak' },
        bitti: function () { var b = secim(); return !!(b && b.options && b.options.filter(function (o) { return String(o.text || '').trim(); }).length >= 2); } },
      { id: 'hedef-1', bolum: 'Bağla', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { var b = secim(); return b ? 'css:[data-a="pickTarget"][data-b="' + b.id + '"][data-i="0"]' : 'secenek-hedef'; },
        metin: 'Her seçenek bir sahneye gitmeli. Birinci seçeneğin Bağlanmadı düğmesine bas ve Yeni sahne oluştur\'u seç.',
        gorev: 'Birinci seçeneği yeni bir sahneye bağla',
        bitti: secenekHedefi.bind(null, 0) },
      { id: 'hedef-2', bolum: 'Bağla', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { var b = secim(); return b ? 'css:[data-a="pickTarget"][data-b="' + b.id + '"][data-i="1"]' : 'secim-blok'; },
        metin: 'İkinci seçenek için de aynısını yap.',
        gorev: 'İkinci seçeneği yeni bir sahneye bağla',
        bitti: secenekHedefi.bind(null, 1) },
      { id: 'akis', telefonMetin: 'Alttaki Akış\'a dokun ve yolların nasıl ayrıldığına bak.', bolum: 'Gör', kim: 'duman', poz: 'goster', hedef: 'kip-akis', tur: 'eylem',
        metin: 'Akış\'a geç ve yolların nasıl ayrıldığına bak.',
        gorev: 'Akış\'a geç',
        bitti: function () { return gorunum() === 'akis'; } },
      { id: 'akis-oku', bolum: 'Gör', kim: 'ayaz', poz: 'goster', hedef: 'akis-tuval', tur: 'bilgi',
        metin: 'İkinci sahnenden iki ok çıkıyor: oyuncu hangisini seçerse oraya gider.' },
      { id: 'yaza-don', telefonMetin: 'Alttaki Yaz\'a dokun.', bolum: 'Gör', kim: 'ayaz', poz: 'goster', hedef: 'kip-yaz', tur: 'eylem',
        metin: 'Yaz\'a dön.',
        gorev: 'Yaz\'a dön',
        bitti: function () { return gorunum() === 'yaz'; } },
      { id: 'kapanis', bolum: 'Gör', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'Hikâyen artık dallanıyor. Sıradaki derste oyununu baştan sona oynayacağız.' }
    ]
  };
})());
