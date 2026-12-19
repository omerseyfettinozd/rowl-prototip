/* V4 Temel 6 (DERS-PLANI-V4.md T6): pencereleri yönet. Ek pencere: Varlıklar. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var menuAcik = function () { return !!document.querySelector('#menu [data-dk-toggle]'); };
  var menuSatiri = function (pid) { return function () { return menuAcik() ? 'css:#menu [data-dk-toggle="' + pid + '"]' : 'pencereler'; }; };
    var duzenVarsayilan = function () {
    try { var a = DOCK.duzenAnlik(); var m = a && a.modes && a.modes[U.view]; return !!(m && m.preset === 'varsayilan'); } catch (e) { return false; }
  };
  var taban = {};
  return {
    id: 't06-pencereler',
    seviye: 1,
    sira: 6,
    baslik: 'Pencereleri yönet',
    ozet: 'Pencereler menüsünden pencere aç ve kapat, Ctrl+K ile ara, düzeni tek tıkla toparla.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'varliklar',
    yardim: { varliklar: 'varlik-ac' },
    kurulum: function () { taban = {}; git('yaz'); },
    karsilama: {
      baslik: 'Pencereleri yönet',
      metin: 'Sık kullandığın pencereler hep açık. Gerisini istediğin an açıp kapatmayı öğreneceğiz. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Pencere açıp kapattın, Ctrl+K ile aradın ve düzeni sıfırladın. Temel bölüm bitti!',
      ipucu: 'Artık bir oyunu baştan kurabilirsin. Hikâyeni güzelleştirmek için sıradaki bölüme geç.'
    },
    ogrenilenler: ['Pencereler menüsü ve kısayollar', 'Ctrl+K ile her şeyi bulmak', 'Düzeni sıfırla ile toparlamak'],
    adimlar: [
      { id: 'neden', bolum: 'Pencere', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Rowl\'da her iş bir pencerede yapılır. Ekran kalabalık olmasın diye yalnız sık kullanılanlar açık gelir.' },
      { id: 'menu', telefonMetin: 'Sağ üstteki ⋯ düğmesine bas, sonra Pencereler\'i seç. Tüm pencereler burada listelenir.', telefonGorev: 'Pencereler listesini aç', telefonHedef: Tpen(), bolum: 'Pencere', kim: 'ayaz', poz: 'goster', hedef: 'pencereler', tur: 'eylem',
        metin: 'Üstteki Pencereler düğmesine bas. Tüm pencereler burada listelenir.',
        gorev: 'Pencereler menüsünü aç',
        bitti: menuAcik },
      { id: 'varlik-ac', telefonMetin: 'Listeden Varlıklar\'ı seç. Pencere açılır.', telefonHedef: Tpen('varliklar'), bolum: 'Pencere', kim: 'ayaz', poz: 'goster', hedef: menuSatiri('varliklar'), tur: 'eylem',
        metin: 'Listeden Varlıklar\'ı seç. Bir pencerenin kısayolu varsa satırın sağında yazar.',
        gorev: 'Varlıklar\'ı aç',
        bitti: function () { return pg('varliklar'); } },
      { id: 'varlik-bilgi', telefonMetin: 'Varlıklar açıldı: oyunun resimleri ve sesleri burada. Telefonda pencereler tek tek açılır; başlıktaki seçiciyle geçiş yaparsın.', bolum: 'Pencere', kim: 'duman', poz: 'goster', hedef: 'css:[data-dk-panel="varliklar"]', tur: 'bilgi',
        metin: 'Varlıklar açıldı: oyunun resimleri ve sesleri burada. Yer yoksa yeni pencere sekme olarak eklenir.' },
      { id: 'varlik-kapat', telefonMetin: 'Şimdi kapatalım: ⋯ menüsünden Pencereler\'i yeniden aç ve Varlıklar\'a bir kez daha bas.', telefonHedef: Tpen('varliklar'), bolum: 'Pencere', kim: 'ayaz', poz: 'goster', hedef: menuSatiri('varliklar'), tur: 'eylem',
        metin: 'Şimdi kapatalım: Pencereler menüsünü yeniden aç ve Varlıklar\'a bir kez daha bas.',
        gorev: 'Varlıklar penceresini kapat',
        bitti: function () { return !pg('varliklar'); } },
      { id: 'palet', telefonMetin: 'Aradığını bulmanın en hızlı yolu Her şeyi bul. ⋯ menüsünden aç, Varlıklar yaz ve Varlıklar paneli satırını seç.', telefonGorev: 'Her şeyi bul ile Varlıklar\'ı aç', telefonHedef: function () { var p = document.querySelector('.pal'); if (!p) return Tdig('palet-ac')(); var rows = p.querySelectorAll('.mi[data-i]'); for (var i = 0; i < rows.length; i++) if (/Varlıklar paneli/.test(rows[i].textContent)) return 'css:.pal .mi[data-i="' + rows[i].getAttribute('data-i') + '"]'; return 'css:.pal input'; }, bolum: 'Ara', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var p = document.querySelector('.pal');
          if (!p) return 'css:.top [data-a="palette"]';
          var rows = p.querySelectorAll('.mi[data-i]');
          for (var i = 0; i < rows.length; i++) if (/Varlıklar paneli/.test(rows[i].textContent)) return 'css:.pal .mi[data-i="' + rows[i].getAttribute('data-i') + '"]';
          return 'css:.pal input';
        },
        metin: 'Aradığını bulmanın en hızlı yolu Ctrl+K. Bas ve Varlıklar yaz, sonra listeden Varlıklar paneli satırını seç.',
        gorev: 'Ctrl+K ile Varlıklar\'ı aç',
        ipucu: function () { return { kim: 'duman', metin: Ttel() ? 'Her şeyi bul sahneleri, karakterleri ve satırlarını da bulur.' : 'Ctrl+K sahneleri, karakterleri ve satırlarını da bulur.' }; },
        bitti: function () { return pg('varliklar'); } },
      { id: 'sifirla-menu', telefondaAtla: true, bolum: 'Toparla', kim: 'ayaz', poz: 'goster', hedef: 'pencereler', tur: 'eylem',
        metin: 'Düzen karışırsa tek tıkla toparlarsın. Pencereler menüsünü aç.',
        gorev: 'Pencereler menüsünü aç',
        bitti: function () { return menuAcik() || duzenVarsayilan(); } },
      { id: 'sifirla', telefondaAtla: true, bolum: 'Toparla', kim: 'ayaz', poz: 'goster', hedef: function () { return menuAcik() ? 'css:#menu [data-dk-act="resetPreset"]' : 'pencereler'; }, tur: 'eylem',
        metin: 'Menünün altındaki Düzeni sıfırla\'ya bas. Ekran ilk açıldığı hâline döner.',
        gorev: 'Düzeni sıfırla',
        bitti: function () { return !pg('varliklar') && duzenVarsayilan(); } },
      { id: 'kapanis', bolum: 'Toparla', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'Temel bölümü bitirdin! Artık bir hikâyeyi yazıp dallandırabilir, oynayıp kaydedebilirsin.' }
    ]
  };
})());
