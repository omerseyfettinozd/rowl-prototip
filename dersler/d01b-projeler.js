(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = (window.TUR && window.TUR.yardim) || {};
  var bs = Y.bs, goGuvenli = Y.goGuvenli || Y.git, panelAc = Y.panelAc;
  var isTelefon = Y.isTelefon;
  /* C-Ders-02: telefonda motor hedefi görünür alana kaydırınca bu adımın görünürlük-temelli
     bitti koşulu kendiliğinden sağlanıyordu. Telefonda yalnız kullanıcı bir jest (dokunma,
     tekerlek, kaydırma dokunuşu, tuş) yaptıktan sonra tamamlanmış sayılır; motorun kendi
     kaydırması jest değildir. Masaüstü davranışı aynı. */
  var ornekEtkilesim = false;
  var ornekEtkilesimDinle = function () { ornekEtkilesim = true; };
  var ornekEtkilesimKur = function () {
    if (ornekEtkilesimKur.kuruldu) return; ornekEtkilesimKur.kuruldu = true;
    ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach(function (ad) { document.addEventListener(ad, ornekEtkilesimDinle, true); });
  };
  var ornekHazirla = function () {
    ornekEtkilesim = false; ornekEtkilesimKur(); projeleriAc();
    /* T5-6: telefonda Örnekler başlığını görünür alana getir (asıl kaydırma A.orneklerGit'te) */
    try {
      if (isTelefon && isTelefon()) {
        if (typeof A !== 'undefined' && A && typeof A.orneklerGit === 'function') A.orneklerGit();
        setTimeout(function () { try { var el = document.getElementById('z2-ornekler'); if (el) el.scrollIntoView({ block: 'start' }); } catch (e) { } }, 120);
      }
    } catch (e) { }
  };
  var sablon0 = null;
  var projeleriAc = function () { try { if (typeof go === 'function') go('projeler'); else goGuvenli('projeler'); } catch (e) { } };
  var sablonHazirla = function () {
    projeleriAc();
    try {
      var b = document.querySelector('button[data-a="openNewProj"]');
      if (b) b.click();
      var secili = document.querySelector('.p3-np-dlg [data-np-tpl].on');
      sablon0 = secili ? secili.getAttribute('data-np-tpl') : '';
    } catch (e) { }
  };
  var satiriSec = function () {
    /* d01'deki kipler adımının yerini alır: şablon diyalogu açıksa Vazgeç ile kapat, projeye dokunma. */
    try { var d = document.querySelector('.p3-np-dlg'); if (d) { var v = d.querySelector('[data-x="0"]'); if (v) v.click(); } } catch (e) { }
    try {
      var s = bs();
      if (s && typeof U !== 'undefined') {
        var l = null;
        (s.blocks || []).forEach(function (b) { if (!l && (b.t === 'line' || b.t === 'narr') && b.text && String(b.text).trim()) l = b; });
        if (l) { U.scene = S.start; U.sel = { k: 'block', id: l.id }; }
      }
    } catch (e) { }
    goGuvenli('yaz');
    try { if (panelAc) panelAc('denetci'); } catch (e) { }
    try { if (typeof render === 'function') render(); } catch (e) { }
  };
  return {
    id: 'd01b-projeler',
    seviye: 4,
    sira: 40,
    baslik: 'Projeler ve örnekler',
    ozet: 'Örnek projelere göz at, şablonları tanı ve satırları kendiliğinden ilerlet.',
    sure: 3,
    proje: 'hikaye',
    karsilama: {
      baslik: 'Projeler ve örnekler',
      metin: 'Örnek projeleri, şablonları ve satırların kendiliğinden ilerlemesini tanıyacağız. Yaklaşık 3 dakika sürer.'
    },
    bitis: {
      metin: 'Örnek projeleri gördün, şablonları tanıdın ve bir satırın kendiliğinden ilerlemesini ayarladın.',
      ipucu: 'Bir sonraki adım: karakterler oluşturup ifadeler eklemek.'
    },
    ogrenilenler: ['Örnek projeler', 'Proje şablonları', 'Satırların kendiliğinden ilerlemesi'],
    adimlar: [
      { id: 'projeler-karsilama', bolum: 'Proje', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi', metin: 'Önce hazır örneklere ve yeni proje şablonlarına bakacağız. Son adımda da bir satırın kendiliğinden ilerlemesini ayarlayacaksın.' },
      { id: 'ornekler-bak', bolum: 'Proje', kim: 'ayaz', poz: 'anlat', tur: 'eylem', metin: 'Projeler sayfasında hazır Örnekler de var: Fener Kulesi gibi çalışan hikâyeler tek tıkla açılır. Örnekler bölümüne bak; kendi projen açık kalacak.', gorev: 'Örnekler bölümünü görüntüle', hedef: function () { try { return (isTelefon && isTelefon()) ? 'ornekler-baslik' : 'ornekler-girisi'; } catch (e) { return 'ornekler-baslik'; } }, ipucu: { kim: 'duman', metin: 'Bir örneği açmak projeni değiştirir; o yüzden şimdi yalnız bakıyoruz.' }, hazirla: ornekHazirla, bitti: function () { try { if (isTelefon && isTelefon() && !ornekEtkilesim) return false; var h = document.querySelector('[data-tur="ornek-fener"]'); if (!h) return false; var r = h.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; } catch (e) { return false; } } },
      { id: 'yeni-proje-sablon', bolum: 'Proje', kim: 'duman', poz: 'goster', tur: 'eylem', metin: 'Yeni proje açarken bir şablon seçersin: Boş, Görsel roman, Sesli kitap ya da Seçimli hikâye. Bir şablon kartına dokun; sonra Vazgeç ile çıkacağız, projen aynı kalacak.', gorev: 'Bir şablon seç', hedef: 'css:[data-np-tpl="bos"]', ipucu: { kim: 'duman', metin: 'Vazgeç pencereyi kapatır, projen silinmez.' }, hazirla: sablonHazirla, bitti: function () { try { var d = document.querySelector('.p3-np-dlg'); if (!d) return false; var s = d.querySelector('[data-np-tpl].on'); return !!(s && sablon0 !== null && s.getAttribute('data-np-tpl') !== sablon0); } catch (e) { return false; } } },
      { id: 'satir-otomatik', bolum: 'Yaz', kim: 'ayaz', poz: 'anlat', hedef: 'satir-otomatik', yer: 'sag', tur: 'eylem', metin: "Satırların kendiliğinden ilerlemesini de ayarlayabilirsin. Denetçi'deki Oynatım bölümüne bu satır için bir saniye yaz; oyuncu tıklamadan sıradaki satıra geçilir.", telefonMetin: "Satırların kendiliğinden ilerlemesini de ayarlayabilirsin. Denetçi'deki Oynatım bölümüne bir saniye yaz.", gorev: 'Bu satıra otomatik ilerleme süresi yaz (ör. 1.2)', gosterim: { eylem: 'yaz', metin: '1.2' }, ipucu: { kim: 'duman', metin: 'Süre boş kalırsa satır tıklamayı bekler; seçim varsa oyun yine de durur. Sağdaki Önizleme kartı da satırını canlı gösterir.' }, hazirla: satiriSec, bitti: function () { var s = bs(); return !!(s && s.blocks && s.blocks.some(function (b) { return (b.t === 'line' || b.t === 'narr') && typeof b.auto === 'number' && b.auto > 0; })); } }
    ]
  };
})());
