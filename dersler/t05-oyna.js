/* V4 Temel 5 (DERS-PLANI-V4.md T5): baştan oyna, geri al, kaydet. Ek pencere: Oyna. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var ilk = function () { try { return S.scenes[S.start] || null; } catch (e) { return null; } };
  var baslik = function () { var s = ilk(); return s ? String(s.title || '') : ''; };
  var oynaAcik = function () {
    try { return pg('oyna') || (typeof U !== 'undefined' && (U.view === 'onizleme' || (U.view === 'sahne' && !!U.stagePlay))); } catch (e) { return false; }
  };
  var taban = {};
  return {
    id: 't05-oyna',
    seviye: 1,
    sira: 5,
    baslik: 'Oyna, geri al, kaydet',
    ozet: 'Oyununu oyuncu gibi dene, bir değişikliği geri al ve projeni kaydet.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'oyna',
    yardim: { 'onizleme-oyun': 'oyna' },
    kurulum: function () { taban = {}; git('yaz'); },
    karsilama: {
      baslik: 'Oyna, geri al, kaydet',
      metin: 'Yazdığını oyuncu gibi deneyeceğiz; sonra yanlışı geri almayı ve kaydetmeyi göreceğiz. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Oyununu oynadın, bir değişikliği geri aldın ve projeni kaydettin.',
      ipucu: 'Sıradaki ders: pencereleri açıp kapatmayı ve düzeni toparlamayı öğreneceğiz.'
    },
    ogrenilenler: ['Oyna ile oyunu denemek', 'Ctrl+Z ile geri almak, Ctrl+Shift+Z ile yinelemek', 'Ctrl+S ile kaydetmek'],
    adimlar: [
      { id: 'neden', bolum: 'Oyna', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Yazdığını oyuncu gibi denemek, eksikleri erken görmenin en kolay yolu.' },
      { id: 'oyna', telefonMetin: 'Sağ üstteki Oyna düğmesine bas. Oyun tam ekran açılır ve baştan başlar.', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { Y().secimSifirla && Y().secimSifirla(); } catch (e) { } },
        metin: 'Sağ üstteki Oyna düğmesine bas. Oyunun ayrı bir pencerede baştan başlar.',
        gorev: 'Oyna\'ya bas',
        bitti: oynaAcik },
      { id: 'ilerle', telefonMetin: 'Oyun ekranına dokunarak satırları ilerlet. Seçime gelince birini seç.', bolum: 'Oyna', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 2500,
        hedef: function () { try { if (document.querySelector('.game .opt[data-a="oyPick"]:not([disabled])')) return 'css:.game .opt[data-a="oyPick"]:not([disabled])'; } catch (e) { } return 'css:.game'; },
        metin: 'Oyun ekranına tıklayarak satırları ilerlet. Seçime gelince birini seç.',
        gorev: 'Seçime kadar ilerle ve bir seçenek seç',
        ipucu: function () { return { kim: 'duman', metin: Ttel() ? 'Seçenekler ekranda düğme olarak görünür; birine dokun.' : 'Enter ya da boşluk da ilerletir; 1 ve 2 tuşları seçenek seçer.' }; },
        bitti: function () { return !!(Y().secimYapildiMi && Y().secimYapildiMi()); } },
      { id: 'degistir', telefonMetin: 'Şimdi bir değişiklik yapıp geri alalım. İlk sahnenin başlığına dokun, sonuna birkaç harf ekle ve Enter\'a bas.', bolum: 'Geri al', kim: 'ayaz', poz: 'goster', hedef: 'sahne-adi', tur: 'eylem',
        hazirla: function () {
          git('yaz');
          try { U.scene = S.start; U.sel = { k: 'scene', id: S.start }; if (typeof render === 'function') render(); } catch (e) { }
          taban.baslik = baslik();
        },
        metin: 'Şimdi bir değişiklik yapıp geri alalım. İlk sahnenin başlığına tıkla, sonuna birkaç harf ekle ve Enter\'a bas.',
        gorev: 'Başlığı değiştir',
        bitti: function () { return typeof taban.baslik === 'string' && baslik() !== taban.baslik; } },
      { id: 'geri-al', telefonMetin: 'Fikrini mi değiştirdin? Üstteki geri al okuna (sol ok) bas.', bolum: 'Geri al', kim: 'duman', poz: 'goster', hedef: 'css:.top [data-a="undo"]', tur: 'eylem',
        metin: 'Fikrini mi değiştirdin? Ctrl+Z\'ye bas ya da üstteki geri okuna tıkla.',
        gorev: 'Değişikliği geri al',
        ipucu: function () { return { kim: 'duman', metin: Ttel() ? 'Yanındaki ok geri aldığını yeniden yapar.' : 'Ctrl+Shift+Z geri aldığını yeniden yapar.' }; },
        bitti: function () { return typeof taban.baslik === 'string' && baslik() === taban.baslik; } },
      { id: 'kaydet', telefonMetin: 'Projeni kaydetmek için proje adının yanındaki ▾ menüsünü aç ve Kaydet\'e bas.', telefonGorev: 'Projeyi kaydet', telefonHedef: function () { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (/^Kaydet/.test(m[i].textContent.trim()) && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; return 'css:.top [data-a="projMenu"]'; }, bolum: 'Kaydet', kim: 'ayaz', poz: 'goster', hedef: 'css:#saved', tur: 'eylem',
        hazirla: function () { try { if (!U.unsaved) { U.unsaved = true; U.unsavedCount = (U.unsavedCount || 0) + 1; } } catch (e) { } },
        metin: 'Projeni kaydetmek için Ctrl+S\'ye bas. Altta Kaydedildi bildirimi çıkar.',
        gorev: 'Ctrl+S ile kaydet',
        bitti: function () { try { return U.unsaved === false && !U.unsavedCount; } catch (e) { return false; } } },
      { id: 'kapanis', bolum: 'Kaydet', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'Oynadın, geri aldın, kaydettin. Oyna penceresini ders bitince kapatacağım.' }
    ]
  };
})());
