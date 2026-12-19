/* V4 Tür 1 (DERS-PLANI-V4.md Y1, eski d01b): hazır şablonla yeni proje aç, oynat, örnekleri tanı, Hikâyem'e dön.
   Ek pencere: Oyna. Hikâyem'e dokunulmaz: şablon ayrı proje olarak açılır, ders sonunda Hikâyem yeniden açılır. */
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
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var taban = {};

  var projeler = function () { try { return U.view === 'projeler'; } catch (e) { return false; } };
  var hikayemMi = function () { try { return !!(S.project && S.project.hikayem === true); } catch (e) { return false; } };
  var sablonKutusu = function () { return !!document.querySelector('[data-b4-tpl-ad]'); };
  var oy = function () { try { return window.OY || (typeof OY !== 'undefined' ? OY : null); } catch (e) { return null; } };
  var gecmis = function () { var o = oy(); return o && Array.isArray(o.hist) ? o.hist.length : 0; };
  var sayi = function (n) { try { return Object.keys(S[n] || {}).length; } catch (e) { return 0; } };
  var adAl = function () { try { return S.project.name; } catch (e) { return ''; } };
  /* Sol menüdeki Örnekler düğmesine basıldığını yakala (sayfa zaten kısmen görünür olabilir). */
  var dinle = function () {
    if (window.__y01Dinle) return;
    window.__y01Dinle = function (e) {
      try { if (e.target && e.target.closest && e.target.closest('[data-a="orneklerGit"]')) taban.ornekBakildi = true; } catch (x) { }
    };
    document.addEventListener('click', window.__y01Dinle, true);
  };
  var ornekAdlari = { 'fener kulesi': 1, 'kilitli oda': 1, 'mesajlar': 1, 'hızlı karar': 1 };
  var digerOrnek = function () {
    try { return !hikayemMi() && !!taban.ad && adAl() !== taban.ad && !!ornekAdlari[String(adAl()).toLocaleLowerCase('tr')]; } catch (e) { return false; }
  };

  return {
    id: 'y01-sablon-ornek',
    seviye: 4,
    sira: 1,
    baslik: 'Hazır şablonla başla',
    ozet: 'Çalışan bir şablondan yeni proje aç, örnek projelere göz at ve Hikâyem\'e geri dön.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'oyna',
    kurulum: function () {
      taban = { ad: adAl() };
      dinle();
      git('yaz');
    },
    karsilama: {
      baslik: 'Hazır şablonla başla',
      metin: 'Çalışan bir şablondan yeni proje açacak, oynayacak ve Hikâyem\'e geri döneceksin. Hikâyen olduğu gibi kalır. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Şablondan yeni bir proje açtın, oynadın ve Hikâyem\'e sağ salim döndün.',
      ipucu: 'Beğendiğin bir örneği açıp Farklı kaydet ile kendi projene kopyalayabilirsin.'
    },
    ogrenilenler: ['Şablon: çalışan hazır bir başlangıç', 'Şablondan açılan proje Hikâyem\'den ayrıdır', 'Örnekler bölümünde tam örnek projeler var'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Bir örnek projeyi aç, sonra Hikâyem\'e geri dön.',
      gorevler: [
        { metin: 'Örnekler bölümünden Fener Kulesi örneğini aç', bitti: function () { if (digerOrnek()) taban.ornekAcildi = true; return !!taban.ornekAcildi; } },
        { metin: 'Hikâyem\'i yeniden aç', bitti: function () { return !!(taban.ornekAcildi && hikayemMi() && !projeler()); } }
      ],
      ipuclari: ['Proje adından Projeler\'e git; Örnekler\'de Fener Kulesi kartı var. Dönmek için Hikâyem kartındaki Aç\'a bas.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Şablon', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Her oyuna sıfırdan başlamak gerekmez. Şablon, çalışan hazır bir başlangıçtır.' },
      { id: 'projeler', bolum: 'Şablon', kim: 'duman', poz: 'goster', hedef: 'a:projMenu', tur: 'eylem',
        hazirla: function () { git('yaz'); },
        metin: 'Üstteki proje adına bas ve Projeler\'i seç. Hikâyen burada güvende kalır.',
        gorev: 'Projeler sayfasına git',
        ipucu: { kim: 'duman', metin: 'Kaydedilmemiş değişiklik sorarsa Kaydet\'e bas.' },
        bitti: function () { return projeler(); } },
      { id: 'sablon', bolum: 'Şablon', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-a="b4Sablon"][data-tpl="nokta"]', tur: 'eylem',
        hazirla: function () { try { if (!projeler()) git('projeler'); } catch (e) { } },
        metin: 'Çalışan şablonlar bölümünde Noktala-tıkla kartına bas. Küçük ama çalışan bir oyunla gelir.',
        gorev: 'Noktala-tıkla şablonunu seç',
        bitti: function () { return sablonKutusu(); } },
      { id: 'olustur', bolum: 'Şablon', kim: 'duman', poz: 'goster', hedef: 'css:[data-b4-tpl-olustur]', tur: 'eylem',
        metin: 'Proje oluştur\'a bas. Şablon, Hikâyem\'den ayrı yeni bir proje olarak açılır.',
        gorev: 'Proje oluştur',
        bitti: function () { return !sablonKutusu() && !projeler() && !hikayemMi(); } },
      { id: 'oyna', telefonMetin: 'Oyna\'ya bas, sonra ekrana dokunup bir satır ilerle. Şablon baştan çalışıyor.', bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 900,
        hedef: function () { return pg('oyna') ? 'css:.game' : 'oyna'; },
        hazirla: function () { git('yaz'); },
        metin: 'Oyna\'ya bas, sonra ekrana tıklayıp bir satır ilerle. Şablon baştan çalışıyor.',
        gorev: 'Oyna\'ya bas ve bir satır ilerle',
        bitti: function () {
          if (!pg('oyna')) return false;
          if (taban.h0 === undefined) taban.h0 = gecmis();
          return gecmis() >= taban.h0 + 1;
        } },
      { id: 'geri', bolum: 'Hikâyem', kim: 'duman', poz: 'goster', hedef: 'a:projMenu', tur: 'eylem',
        metin: 'Projeler sayfasına geri dön. Proje adına bas ve Projeler\'i seç.',
        gorev: 'Projeler sayfasına dön',
        bitti: function () { return projeler(); } },
      { id: 'ornekler', telefonMetin: 'Örnekler\'e bas. Fener Kulesi gibi tam örnekleri buradan tek dokunuşla açabilirsin.', bolum: 'Örnekler', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-tur="ornekler-girisi"]', tur: 'eylem',
        hazirla: function () { taban.ornekBakildi = false; },
        metin: 'Soldaki Örnekler\'e bas. Fener Kulesi gibi tam örnekleri buradan tek tıkla açabilirsin.',
        gorev: 'Örnekler bölümüne bak',
        bitti: function () { return !!taban.ornekBakildi && projeler(); } },
      { id: 'hikayem', bolum: 'Hikâyem', kim: 'duman', poz: 'goster', hedef: 'css:[data-tur="hikayem-kart"] .b.pri', tur: 'eylem',
        metin: 'Hikâyem kartındaki Aç\'a bas. Kendi oyuna geri dönersin.',
        gorev: 'Hikâyem\'i aç',
        bitti: function () { return hikayemMi() && !projeler(); } },
      { id: 'kapanis', bolum: 'Hikâyem', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: function () {
          return 'Hikâyem yerinde: ' + sayi('scenes') + ' sahne, ' + sayi('characters') + ' karakter. Şablonla açtığın proje de Projeler\'de duruyor.';
        } }
    ]
  };
})());
