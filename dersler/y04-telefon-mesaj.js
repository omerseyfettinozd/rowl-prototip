/* V4 Oyun türleri 4 (DERS-PLANI-V4.md Y4, eski d29): telefon mesajlaşma. Mesaj bloğu ekle, kişi, metin ve gecikme ver,
   Oyna'da balonu ve telefondaki cevapları gör. Alıştırma: giden mesaj. Ek pencere: Oyna (Denetçi varsayılan düzende). */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tgm = function (sel) { return function () { return Tq(sel) ? 'css:' + sel : 'css:.game [data-a="oyQmenu"]'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Tson2 = function (dersId, adimId, pid, et) { return function () { var d = (window.ROWL_DERSLER || []).filter(function (x) { return x.id === dersId; })[0]; var st = d ? d.adimlar.filter(function (a) { return a.id === adimId; })[0] : null; return Tson(st ? st.hedef : null, pid, et)(); }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var panelAc = function (ad) { try { Y().panelAc(ad); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var oy = function () { try { return window.OY || (typeof OY !== 'undefined' ? OY : null); } catch (e) { return null; } };
  var bas = { ids: {}, giden: 0 };

  var ilkId = function () { try { var s = Y().ilkSahne(); return s && s.id ? s.id : null; } catch (e) { return null; } };
  var ilkSahne = function () { try { var id = ilkId(); return id ? S.scenes[id] : null; } catch (e) { return null; } };
  var karakterAdi = function () {
    try { var k = Y().ilkKarakter(); if (k && k.name && String(k.name).trim()) return String(k.name).trim(); } catch (e) { }
    return 'Nuri';
  };
  var bloklar = function (tip) {
    var s = ilkSahne();
    return s && Array.isArray(s.blocks) ? s.blocks.filter(function (b) { return b && b.t === tip; }) : [];
  };
  var yeniTel = function () { return bloklar('telefon-mesaj').filter(function (b) { return !bas.ids[b.id]; }); };
  var tel0 = function () { return yeniTel()[0] || null; };
  var ilkSecim = function () { return bloklar('choice')[0] || null; };
  var yazaGit = function () {
    git('yaz');
    try { var id = ilkId(); if (id) { U.scene = id; U.sel = { k: 'scene', id: id }; } } catch (e) { }
    renderle();
  };
  var blokSec = function (b) {
    git('yaz');
    try { var id = ilkId(); if (id) { U.scene = id; U.sel = b ? { k: 'block', id: b.id } : { k: 'scene', id: id }; } } catch (e) { }
    renderle();
    panelAc('denetci');
    renderle();
  };
  var menuHedef = function (etiket) {
    return function () {
      try {
        var its = document.querySelectorAll('#menu .mi');
        for (var i = 0; i < its.length; i++) if (its[i].textContent.indexOf(etiket) >= 0) return 'css:#menu .mi[data-i="' + its[i].getAttribute('data-i') + '"]';
      } catch (e) { }
      return 'yeni-blok';
    };
  };

  return {
    id: 'y04-telefon-mesaj',
    seviye: 4,
    sira: 4,
    baslik: 'Telefon mesajlaşma oyunu',
    ozet: 'Hikâyene telefon mesajı ekle; oyuncu balonu görsün, cevabı telefondan seçsin.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'oyna',
    kapsam: ['EK-03', 'ED-07'],
    kapsamBilgi: [],
    yardim: { yaz: 'telefon-ekle', denetci: 'telefon-kisi', 'onizleme-oyun': 'oyna' },
    gerekli: function () {
      var eksik = [];
      try { if (!ilkSecim()) eksik.push('ilk sahnede seçim bloğu'); } catch (e) { eksik.push('hikâye bilgisi'); }
      return eksik;
    },
    kurulum: function () {
      var notlar = [];
      try {
        bas = { ids: {}, giden: 0 };
        bloklar('telefon-mesaj').forEach(function (b) { bas.ids[b.id] = true; if (b.yon === 'giden') bas.giden++; });
        if (!ilkSecim()) {
          var s = ilkSahne();
          if (s) {
            if (!Array.isArray(s.blocks)) s.blocks = [];
            var diger = null;
            Object.keys(S.scenes || {}).forEach(function (k) { if (!diger && k !== ilkId()) diger = k; });
            s.blocks.push({ id: 'ders-tel-secimi', t: 'choice', options: [{ text: 'Birinci cevap', to: diger }, { text: 'İkinci cevap', to: diger }] });
            notlar.push('Telefonda cevap göstermek için ilk sahnene bir seçim ekledim.');
          }
        }
        renderle();
      } catch (e) { }
      return notlar.join(' ');
    },
    karsilama: {
      baslik: 'Telefon mesajlaşma oyunu',
      metin: 'Hikâyene bir telefon mesajı ekleyeceksin. Oyunda balonun yazıyor göstergesiyle geldiğini ve cevabı telefondan seçtiğini göreceksin. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Mesaj telefonda göründü ve cevabı telefonun içinden seçtin. Mesajı Hikâyem\'in ilk sahnesine ekledin; istersen silebilirsin.',
      ipucu: 'Sıradaki tür dersi zamanlı seçim ve hızlı tepkidir. Telefonu kapat bloğu ekranı hikâyenin ortasında kapatır.'
    },
    ogrenilenler: ['Telefon mesajı bloğu bir balon ekler', 'Gecikme verince kişi önce yazıyor görünür', 'Telefon açıkken cevaplar telefonun içinde çıkar'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Oyna\'yı kapat, ikinci bir mesaj ekle ve bu kez oyuncudan giden bir balon yap.',
      gorevler: [
        { metin: 'Oyna\'yı kapat', bitti: function () { return !pg('oyna'); } },
        { metin: 'İkinci bir telefon mesajı ekle', bitti: function () { return yeniTel().length >= 2; } },
        { metin: 'Yönünü Giden (oyuncudan) yap', bitti: function () { return bloklar('telefon-mesaj').filter(function (b) { return b.yon === 'giden'; }).length > bas.giden; } }
      ],
      ipuclari: ['Oyna\'nın sağ üstündeki Kapat düğmesine bas.', 'Yeni satırda / yaz ve Telefon mesajı\'nı seç.', 'Mesajı seç, Denetçi\'de Yön alanını Giden yap.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Telefon', kim: 'ayaz', poz: 'anlat', hedef: null, tur: 'bilgi',
        metin: 'Telefon ekranı hikâyeyi mesaj balonlarıyla anlatır. Oyuncu cevabını da telefonun içinden seçer.',
        hazirla: yazaGit },
      { id: 'telefon-ekle', bolum: 'Mesaj kur', kim: 'duman', poz: 'goster', hedef: menuHedef('Telefon mesajı'), tur: 'eylem',
        metin: 'Yeni satıra / yaz, listeden Telefon mesajı\'nı seç.',
        gorev: 'Telefon mesajı ekle',
        ipucu: { kim: 'duman', metin: 'Telefon mesajı, Oyun türleri bölümündedir.' },
        gosterim: { eylem: 'yaz', metin: '/' },
        hazirla: yazaGit,
        bitti: function () { return !!tel0(); } },
      { id: 'telefon-kisi', telefonHedef: Tson2('y04-telefon-mesaj','telefon-kisi','denetci'), bolum: 'Mesaj kur', kim: 'ayaz', poz: 'goster', hedef: 'tel-kisi', tur: 'eylem',
        metin: function () { return 'Kişi alanına sohbetin adını yaz, örneğin ' + karakterAdi() + '. Ad balonun üstünde görünür.'; },
        gorev: 'Kişi adını yaz',
        ipucu: { kim: 'duman', metin: 'Yazdıktan sonra Tab ile alandan çık.' },
        gosterim: { eylem: 'yaz', metin: function () { return karakterAdi(); } },
        hazirla: function () { blokSec(tel0()); },
        bitti: function () { var b = tel0(); return !!(b && b.kisi && String(b.kisi).trim()); } },
      { id: 'telefon-metin', telefonHedef: Tson2('y04-telefon-mesaj','telefon-metin','denetci'), bolum: 'Mesaj kur', kim: 'ayaz', poz: 'goster', hedef: 'tel-metin', tur: 'eylem',
        metin: 'Mesaj alanına karşıdan gelecek metni yaz. Yön Gelen kalsın.',
        gorev: 'Mesaj metnini yaz',
        gosterim: { eylem: 'yaz', metin: 'Merdiven başında bekliyorum.' },
        hazirla: function () { blokSec(tel0()); },
        bitti: function () { var b = tel0(); return !!(b && b.metin && String(b.metin).trim()); } },
      { id: 'telefon-gecikme', telefonHedef: Tson2('y04-telefon-mesaj','telefon-gecikme','denetci'), bolum: 'Mesaj kur', kim: 'duman', poz: 'goster', hedef: 'tel-gecikme', tur: 'eylem',
        metin: 'Gecikme alanına 1 yaz. Mesaj hemen gelmez; kişi önce yazıyor görünür.',
        gorev: 'Gecikmeyi 1 saniye yap',
        ipucu: { kim: 'duman', metin: 'Gecikme 0 olsa mesaj beklemeden gelirdi.' },
        gosterim: { eylem: 'yaz', metin: '1' },
        hazirla: function () { blokSec(tel0()); },
        bitti: function () { var b = tel0(); return !!(b && Number(b.gecikme) >= 1); } },
      { id: 'oyna', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        metin: 'Oyna\'ya bas. Telefon sahnenin üstünde açılacak.',
        gorev: 'Oyna\'ya bas',
        hazirla: yazaGit,
        bitti: function () { return pg('oyna'); } },
      { id: 'izle', telefonMetin: 'Ekrana dokunarak ilerle. Telefona önce yazıyor göstergesi, sonra balon gelir.', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 1500,
        metin: 'Ekrana tıklayarak ilerle. Telefona önce yazıyor göstergesi, sonra balon gelir.',
        gorev: 'Balonun gelmesini bekle',
        ipucu: { kim: 'duman', metin: 'Satırlar bitince telefon açılır; balon bir saniye sonra düşer.' },
        bitti: function () {
          try {
            var o = oy();
            var n = o && o.st && o.st.telefon && Array.isArray(o.st.telefon.mesajlar) ? o.st.telefon.mesajlar.length : 0;
            return n >= 1 && document.querySelectorAll('.ot-balon').length >= 1;
          } catch (e) { return false; }
        } },
      { id: 'cevap', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 800,
        hedef: function () {
          try { if (document.querySelector('.ot-tel-cevaplar .opt')) return 'css:.ot-tel-cevaplar .opt'; } catch (e) { }
          return 'css:.game';
        },
        metin: 'Cevaplar artık telefonun içinde. Birine dokun.',
        gorev: 'Telefondan bir cevap seç',
        bitti: function () { try { return !!Y().secimYapildiMi(); } catch (e) { return false; } } }
    ]
  };
})());
