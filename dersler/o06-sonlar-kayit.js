/* V4 Orta 6 (DERS-PLANI-V4.md O6): sonlar ve kayıt. İyi son sahnesini son olarak işaretle,
   oyunda seçimden önce kaydet, sona ulaş, kaydı yükleyip seçime dön.
   Galeri bu dersten çıkarıldı (tek amaç); Usta seviyesine kalır. Ek pencere: yalnız Oyna. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tgm = function (sel) { return function () { return Tq(sel) ? 'css:' + sel : 'css:.game [data-a="oyQmenu"]'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var taban = {};
  var sahneAdla = function (ad) {
    try { var ids = Object.keys(S.scenes || {}); for (var i = 0; i < ids.length; i++) if (S.scenes[ids[i]].title === ad) return ids[i]; } catch (e) { }
    return null;
  };
  /* Hedef son: O4'ün kurduğu "İyi son"; yoksa son sahne. */
  var sonId = function () {
    if (taban.son && S.scenes[taban.son]) return taban.son;
    var id = sahneAdla('İyi son');
    if (!id) { try { var ids = Object.keys(S.scenes); id = ids[ids.length - 1]; } catch (e) { } }
    taban.son = id; return id;
  };
  /* Sona varan ilk seçeneğin metni (Hikâyem'de "Lambayı yak"); başka projede de doğru seçeneği söyler. */
  var ulasir = function (bas, hedef) {
    var gorulen = {}, kuyruk = [bas];
    while (kuyruk.length) {
      var id = kuyruk.shift(); if (!id || gorulen[id]) continue; if (id === hedef) return true; gorulen[id] = true;
      var s = S.scenes[id]; if (!s || !Array.isArray(s.blocks)) continue;
      s.blocks.forEach(function (b) {
        if (b.t === 'jump') kuyruk.push(b.to);
        else if (b.t === 'cond') { kuyruk.push(b.to); kuyruk.push(b.elseTo); }
        else if (b.t === 'choice') (b.options || []).forEach(function (o) { kuyruk.push(o && o.to); });
      });
    }
    return false;
  };
  var sonaGiden = function () {
    try {
      var hedef = sonId(), ids = [S.start].concat(Object.keys(S.scenes));
      for (var i = 0; i < ids.length; i++) {
        var s = S.scenes[ids[i]]; if (!s || !Array.isArray(s.blocks)) continue;
        for (var j = 0; j < s.blocks.length; j++) {
          var b = s.blocks[j]; if (b.t !== 'choice') continue;
          for (var k = 0; k < (b.options || []).length; k++) if (b.options[k] && b.options[k].to && ulasir(b.options[k].to, hedef)) return b.options[k].text;
        }
      }
    } catch (e) { }
    return null;
  };
  var sonAd = function () { try { return S.scenes[sonId()].title || 'son'; } catch (e) { return 'son'; } };
  var sc = function () { try { return S.scenes[sonId()] || null; } catch (e) { return null; } };
  var kayitIzi = function () {
    var out = {};
    try { var k = OY._kayitlar(); Object.keys(k).forEach(function (s) { if (s !== 'oto' && s !== '0' && k[s]) out[s] = (k[s].tarih || '') + '|' + (k[s].sceneId || ''); }); } catch (e) { }
    return out;
  };
  /* Ders başladıktan sonra yazılan (ya da değişen) yuva. */
  var yeniKayit = function () {
    try {
      var simdi = kayitIzi(), k = OY._kayitlar();
      var ids = Object.keys(simdi);
      for (var i = 0; i < ids.length; i++) if (simdi[ids[i]] !== (taban.kayit || {})[ids[i]]) return { slot: ids[i], sid: k[ids[i]].sceneId };
    } catch (e) { }
    return null;
  };
  var kayitEkrani = function () { try { return !!document.querySelector('.game [data-tur="kayit-yuvasi"]'); } catch (e) { return false; } };
  var secimde = function () { try { return !!document.querySelector('.game .opts .opt'); } catch (e) { return false; } };
  return {
    id: 'o06-sonlar-kayit',
    seviye: 2,
    sira: 6,
    baslik: 'Sonlar ve kayıt',
    ozet: 'Bir sahneyi son olarak işaretle; oyunda kaydet, sona ulaş, kaydı yükleyip geri dön.',
    sure: 7,
    proje: 'hikaye',
    pencere: 'oyna',
    yardim: {},
    kurulum: function () {
      taban = { kayit: kayitIzi() };
      sonId();
      /* O4'te bu sahneye zaten gelindi; son, ancak sona yeniden ulaşınca açılsın diye bu sahnenin açılma izini sil
         (yalnız bu tarayıcıdaki oyuncu verisi). */
      try {
        var ad = (S.project && S.project.name) || 'proje', anahtar = 'rowl-acilan:' + ad;
        var veri = (window.B3 && B3.acilan && B3.acilanAd === ad) ? B3.acilan : JSON.parse(localStorage.getItem(anahtar) || 'null');
        if (veri && typeof veri === 'object') {
          ['son', 'sahne'].forEach(function (k) { if (veri[k]) delete veri[k][taban.son]; });
          localStorage.setItem(anahtar, JSON.stringify(veri));
        }
      } catch (e) { }
      git('yaz');
      try { if (window.DOCK && !pg('sahneler')) DOCK.openPanel('sahneler'); } catch (e) { }
    },
    karsilama: {
      baslik: 'Sonlar ve kayıt',
      metin: 'Hikâyene bir son koyacak, oyunda kaydedip sonu açacak ve kaydını yükleyip geri döneceksin. Yaklaşık 7 dakika sürer.'
    },
    bitis: {
      metin: 'Bir sahneyi son yaptın. Oyunda kaydettin, sonu açtın ve kaydı yükleyip seçime döndün.',
      ipucu: 'Oyuncu açtığı sonları başlık ekranındaki Açılan sonlar düğmesinden görür.'
    },
    ogrenilenler: ['Bir sahneyi son olarak işaretlemek', 'Oyunda kayıt yuvasına kaydetmek', 'Kaydı yükleyip kaldığın yerden sürmek'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'İkinci bir son ekle ve açılan sonları gör.',
      gorevler: [
        { metin: 'Başka bir sahneyi de son yap', bitti: function () { try { var ids = Object.keys(S.scenes); for (var i = 0; i < ids.length; i++) if (ids[i] !== sonId() && S.scenes[ids[i]].son) return true; } catch (e) { } return false; } },
        { metin: 'Oyunda Açılan sonlar ekranını aç', bitti: function () { if (taban.sonlarGoruldu) return true; try { if (pg('oyna') && OY.screen === 'sonlar') taban.sonlarGoruldu = true; } catch (e) { } return !!taban.sonlarGoruldu; } }
      ],
      ipuclari: ['Sahneyi seç; Denetçi\'de Bu bir son kutusunu işaretle.', 'Oyna\'da üstteki Başlık ekranı düğmesine bas, sonra Açılan sonlar\'a.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Son', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Bir hikâyenin birden çok sonu olabilir. Oyuncu hangilerini açtığını görür; kayıtla da kaldığı yere döner.' },
      { id: 'sahne-sec', telefonHedef: Tson(function () { return 'css:#tree [data-s="' + sonId() + '"]'; },'sahneler'), telefonMetin: function () { return 'Panel başlığından Sahneler\'i aç ve “' + sonAd() + '” sahnesine dokun.'; }, bolum: 'Son', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return 'css:#tree [data-s="' + sonId() + '"]'; },
        metin: function () { return 'Sahneler listesinde “' + sonAd() + '” sahnesini seç.'; },
        gorev: 'Son sahnesini seç',
        bitti: function () { try { return U.scene === sonId(); } catch (e) { return false; } } },
      { id: 'son-isaretle', telefonMetin: 'Denetçi\'de Bu bir son kutusunu işaretle.', telefonHedef: Tson('bu-bir-son','denetci'), bolum: 'Son', kim: 'duman', poz: 'goster', hedef: 'bu-bir-son', tur: 'eylem',
        hazirla: function () { try { if (U.scene === sonId() && !(U.sel && U.sel.k === 'scene')) { U.sel = { k: 'scene', id: sonId() }; renderle(); } } catch (e) { } },
        metin: 'Sağdaki Denetçi\'de Bu bir son kutusunu işaretle.',
        gorev: 'Sahneyi son yap',
        bitti: function () { var s = sc(); return !!(s && s.son); } },
      { id: 'son-adi', telefonHedef: Tson('sonun-adi','denetci'), bolum: 'Son', kim: 'ayaz', poz: 'goster', hedef: 'sonun-adi', tur: 'eylem',
        metin: 'Sonun adı alanına bir ad yaz. Oyuncu açılan sonlar listesinde bu adı görür.',
        gorev: 'Sona ad ver', gosterim: { eylem: 'yaz', metin: 'Işık yandı' },
        bitti: function () { var s = sc(); return !!(s && String(s.sonAd || '').trim()); } },
      { id: 'oyna', bolum: 'Kayıt', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        hazirla: function () { try { if (U.scene !== S.start) { U.scene = S.start; U.sel = { k: 'scene', id: S.start }; renderle(); } } catch (e) { } },
        metin: 'Şimdi oyunda deneyelim. Oyna\'ya bas.',
        gorev: 'Oyunu aç',
        bitti: function () { return pg('oyna'); } },
      { id: 'secime-git', bolum: 'Kayıt', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-dk-panel="oyna"] .transport [data-a="oySkip"]', tur: 'eylem',
        metin: 'Alttaki Seçime atla düğmesine bas. Okumadığın satırda durur; seçim görünene kadar bas.',
        gorev: 'Seçime gel',
        bitti: function () { return secimde() || !!yeniKayit(); } },
      { id: 'kaydet', telefonMetin: function () { return kayitEkrani() ? 'İkinci yuvaya bas. Oyun bu noktada saklanır.' : 'Seçmeden önce kaydedelim. Oyunun köşesindeki … düğmesine, sonra Kaydet\'e bas.'; }, telefonHedef: function () { return kayitEkrani() ? 'css:.game [data-tur="kayit-yuvasi"][data-slot="2"]' : Tgm('.game [data-a="oyOpenSub"][data-sub="save"]')(); }, bolum: 'Kayıt', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { return kayitEkrani() ? 'css:.game [data-tur="kayit-yuvasi"][data-slot="2"]' : 'css:.game [data-a="oyOpenSub"][data-sub="save"]'; },
        metin: function () { return kayitEkrani() ? 'İkinci yuvaya bas. Oyun bu noktada saklanır.' : 'Seçmeden önce kaydedelim. Oyunun üstündeki Kaydet düğmesine bas.'; },
        gorev: 'Seçimin önünde kaydet',
        bitti: function () { var k = yeniKayit(); if (k) taban.kayitSid = k.sid; return !!k; } },
      { id: 'son', bolum: 'Son', kim: 'ayaz', poz: 'goster', hedef: 'css:.game', tur: 'eylem', bekleme: 3500,
        metin: function () { var t = sonaGiden(); return 'Geri ile kayıt ekranından çık' + (t ? ', seçimde “' + t + '” de' : '') + ' ve sona kadar ilerle. “Son açıldı” bildirimini gör.'; },
        gorev: 'Sona ulaş',
        bitti: function () { if (taban.sonaVardi) return true; try { if (OY.st && OY.st.sid === sonId()) taban.sonaVardi = true; } catch (e) { } return !!taban.sonaVardi; } },
      { id: 'yukle', telefonMetin: function () { return kayitEkrani() ? 'Kaydettiğin ikinci yuvaya bas.' : 'Şimdi geri dönelim. Oyunun köşesindeki … düğmesine, sonra Yükle\'ye bas.'; }, telefonHedef: function () { return kayitEkrani() ? 'css:.game [data-tur="kayit-yuvasi"][data-slot="2"]' : Tgm('.game [data-a="oyOpenSub"][data-sub="load"]')(); }, bolum: 'Kayıt', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1500,
        hedef: function () { return kayitEkrani() ? 'css:.game [data-tur="kayit-yuvasi"][data-slot="2"]' : 'css:.game [data-a="oyOpenSub"][data-sub="load"]'; },
        metin: function () { return kayitEkrani() ? 'Kaydettiğin ikinci yuvaya bas.' : 'Şimdi geri dönelim. Yükle düğmesine bas.'; },
        gorev: 'Kaydı yükle',
        bitti: function () { try { return !!(taban.sonaVardi && OY.st && taban.kayitSid && OY.st.sid === taban.kayitSid && !kayitEkrani()); } catch (e) { return false; } } }
    ]
  };
})());
