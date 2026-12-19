/* V4 Temel 1 (DERS-PLANI-V4.md T1): editörü tanı, ilk satırın.
   Kimlik d01-ilk-oyun olarak kalır: Projeler kartı, ?tur=1 ve Hikâyem kaydı bu kimliğe bağlı. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var ilk = function () { try { return S.scenes[S.start] || null; } catch (e) { return null; } };
  var anlatimSayisi = function () {
    var s = ilk();
    return s && Array.isArray(s.blocks) ? s.blocks.filter(function (b) { return b.t === 'narr' && b.text && String(b.text).trim(); }).length : 0;
  };
  var taban = {};
  var tabanAl = function (ad, deger) { if (!Object.prototype.hasOwnProperty.call(taban, ad)) taban[ad] = deger; return taban[ad]; };
  var yazdaIlkSahne = function () {
    git('yaz');
    try { if (typeof U !== 'undefined' && S.start) { U.scene = S.start; if (typeof render === 'function') render(); } } catch (e) { }
  };
  return {
    id: 'd01-ilk-oyun',
    seviye: 1,
    sira: 1,
    baslik: 'Editörü tanı, ilk satırın',
    ozet: 'Ekranın dört bölümünü tanı, sahnene ad ver ve ilk satırlarını yaz.',
    sure: 5,
    proje: 'bos',
    projeAd: 'Fenerin Işığı',
    yardim: { sahneler: 'tanit-sahneler', denetci: 'tanit-denetci', onizleme: 'tanit-onizleme' },
    kurulum: function () { taban = {}; },
    karsilama: {
      baslik: 'İlk oyununa başlayalım',
      metin: 'Ben Ayaz, bu da Duman. Bu derste ekranı tanıyacak ve oyununun ilk satırlarını yazacaksın. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Ekranın dört bölümünü tanıdın ve ilk sahnenin ilk satırlarını yazdın.',
      ipucu: 'Sıradaki ders: hikâyene konuşan birini ekleyeceğiz.'
    },
    ogrenilenler: ['Ekranın dört bölümü: Sahneler, Yaz, Önizleme, Denetçi', 'Sahneye ad vermek', 'Anlatım satırı yazmak'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Sahnene bir satır daha ekle.',
      gorevler: [
        { metin: 'Üçüncü bir anlatım satırı yaz', bitti: function () { var n = anlatimSayisi(); return n > tabanAl('alistirma', n); } }
      ],
      ipuclari: ['Yaz penceresinin altındaki satıra tıkla, yaz ve Enter\'a bas.']
    },
    adimlar: [
      { id: 'hosgeldin', bolum: 'Ekran', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Burası Rowl\'un çalışma ekranı. Dört bölümü var; önce her birine kısaca bakalım.' },
      { id: 'tanit-sahneler', telefonMetin: 'Üstteki panel başlığında (Yaz ▾) Sahneler var. Oyunun her bölümü bir sahnedir; şimdilik tek sahnen var.', telefonHedef: 'css:[data-a="dkMobilePanelSecici"]', bolum: 'Ekran', kim: 'ayaz', poz: 'goster', hedef: 'sahneler', tur: 'bilgi', hazirla: yazdaIlkSahne,
        metin: 'Solda Sahneler var. Oyunun her bölümü bir sahnedir; şimdilik tek sahnen var.' },
      { id: 'tanit-yaz', telefonMetin: 'Burası Yaz penceresi, asıl çalışma yerin. Oyuncunun okuyacağı her şeyi buraya yazarsın.', bolum: 'Ekran', kim: 'ayaz', poz: 'goster', hedef: 'sahne-adi', tur: 'bilgi',
        metin: 'Ortadaki Yaz penceresi asıl çalışma yerin. Oyuncunun okuyacağı her şeyi buraya yazarsın.' },
      { id: 'tanit-onizleme', telefonMetin: 'Önizleme de aynı başlıktan açılır. Yazdığın satırı oyuncunun göreceği gibi gösterir.', telefonHedef: 'css:[data-a="dkMobilePanelSecici"]', bolum: 'Ekran', kim: 'ayaz', poz: 'goster', hedef: 'onizleme', tur: 'bilgi',
        metin: 'Sağ üstte Önizleme var. Yazdığın satırı oyuncunun göreceği gibi gösterir.' },
      { id: 'tanit-denetci', telefonMetin: 'Denetçi de aynı başlıktan açılır. Seçtiğin şeyin ayarlarını gösterir; şimdilik ona dokunmayacağız.', telefonHedef: 'css:[data-a="dkMobilePanelSecici"]', bolum: 'Ekran', kim: 'duman', poz: 'goster', hedef: 'denetci', tur: 'bilgi',
        metin: 'Altında Denetçi var. Seçtiğin şeyin ayarlarını gösterir; şimdilik ona dokunmayacağız.' },
      { id: 'sahne-adi', telefonMetin: 'Önce sahnene bir ad ver. Başlığa dokun, yeni adı yaz ve Enter\'a bas.', bolum: 'İlk sahne', kim: 'ayaz', poz: 'goster', hedef: 'sahne-adi', tur: 'eylem', hazirla: yazdaIlkSahne,
        metin: 'Önce sahnene bir ad ver. Başlığa tıkla, yeni adı yaz ve Enter\'a bas.',
        gorev: 'Sahnenin adını Fener yap', gosterim: { eylem: 'yaz', metin: 'Fener' },
        bitti: function () { var s = ilk(); var ad = s && s.title ? String(s.title).trim() : ''; return !!ad && ad !== 'Başlangıç'; } },
      { id: 'ilk-satir', bolum: 'İlk sahne', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Şimdi ilk satırını yaz. Bu bir anlatım satırı: oyuncunun okuyacağı betimleme.',
        gorev: 'Bir cümle yaz ve Enter\'a bas', gosterim: { eylem: 'yaz', metin: 'Fırtına yaklaşıyordu.' },
        bitti: function () { return anlatimSayisi() >= 1; } },
      { id: 'onizlemede-gor', telefonMetin: 'Panel başlığından Önizleme\'yi açarsan satırın orada belirir. Oyuncu da tam olarak bunu görecek.', telefonHedef: 'css:[data-a="dkMobilePanelSecici"]', bolum: 'İlk sahne', kim: 'duman', poz: 'goster', hedef: 'onizleme', tur: 'bilgi',
        metin: 'Bak, satırın Önizleme\'de belirdi. Oyuncu da tam olarak bunu görecek.' },
      { id: 'ikinci-satir', telefonMetin: 'Bir satır daha yaz. Oyuncu dokundukça satırlar sırayla görünür.', bolum: 'İlk sahne', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Bir satır daha yaz. Oyuncu tıkladıkça satırlar sırayla görünür.',
        gorev: 'İkinci bir satır yaz', gosterim: { eylem: 'yaz', metin: 'Fenerin ışığı titriyordu.' },
        bitti: function () { return anlatimSayisi() >= 2; } },
      { id: 'kapanis', bolum: 'İlk sahne', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'İlk sahnen hazır. Sıradaki derste hikâyene konuşan birini ekleyeceğiz.' }
    ]
  };
})());
