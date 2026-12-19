/* V4 Temel 6 (DERS-PLANI-V4.md T6): pencereleri yönet. Ek pencere: Varlıklar. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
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
      { id: 'menu', bolum: 'Pencere', kim: 'ayaz', poz: 'goster', hedef: 'pencereler', tur: 'eylem',
        metin: 'Üstteki Pencereler düğmesine bas. Tüm pencereler burada listelenir.',
        gorev: 'Pencereler menüsünü aç',
        bitti: menuAcik },
      { id: 'varlik-ac', bolum: 'Pencere', kim: 'ayaz', poz: 'goster', hedef: menuSatiri('varliklar'), tur: 'eylem',
        metin: 'Listeden Varlıklar\'ı seç. Bir pencerenin kısayolu varsa satırın sağında yazar.',
        gorev: 'Varlıklar\'ı aç',
        bitti: function () { return pg('varliklar'); } },
      { id: 'varlik-bilgi', bolum: 'Pencere', kim: 'duman', poz: 'goster', hedef: 'css:[data-dk-panel="varliklar"]', tur: 'bilgi',
        metin: 'Varlıklar açıldı: oyunun resimleri ve sesleri burada. Yer yoksa yeni pencere sekme olarak eklenir.' },
      { id: 'varlik-kapat', bolum: 'Pencere', kim: 'ayaz', poz: 'goster', hedef: menuSatiri('varliklar'), tur: 'eylem',
        metin: 'Şimdi kapatalım: Pencereler menüsünü yeniden aç ve Varlıklar\'a bir kez daha bas.',
        gorev: 'Varlıklar penceresini kapat',
        bitti: function () { return !pg('varliklar'); } },
      { id: 'palet', bolum: 'Ara', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () {
          var p = document.querySelector('.pal');
          if (!p) return 'css:.top [data-a="palette"]';
          var rows = p.querySelectorAll('.mi[data-i]');
          for (var i = 0; i < rows.length; i++) if (/Varlıklar paneli/.test(rows[i].textContent)) return 'css:.pal .mi[data-i="' + rows[i].getAttribute('data-i') + '"]';
          return 'css:.pal input';
        },
        metin: 'Aradığını bulmanın en hızlı yolu Ctrl+K. Bas ve Varlıklar yaz, sonra listeden Varlıklar paneli satırını seç.',
        gorev: 'Ctrl+K ile Varlıklar\'ı aç',
        ipucu: { kim: 'duman', metin: 'Ctrl+K sahneleri, karakterleri ve satırlarını da bulur.' },
        bitti: function () { return pg('varliklar'); } },
      { id: 'sifirla-menu', bolum: 'Toparla', kim: 'ayaz', poz: 'goster', hedef: 'pencereler', tur: 'eylem',
        metin: 'Düzen karışırsa tek tıkla toparlarsın. Pencereler menüsünü aç.',
        gorev: 'Pencereler menüsünü aç',
        bitti: function () { return menuAcik() || duzenVarsayilan(); } },
      { id: 'sifirla', bolum: 'Toparla', kim: 'ayaz', poz: 'goster', hedef: function () { return menuAcik() ? 'css:#menu [data-dk-act="resetPreset"]' : 'pencereler'; }, tur: 'eylem',
        metin: 'Menünün altındaki Düzeni sıfırla\'ya bas. Ekran ilk açıldığı hâline döner.',
        gorev: 'Düzeni sıfırla',
        bitti: function () { return !pg('varliklar') && duzenVarsayilan(); } },
      { id: 'kapanis', bolum: 'Toparla', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'Temel bölümü bitirdin! Artık bir hikâyeyi yazıp dallandırabilir, oynayıp kaydedebilirsin.' }
    ]
  };
})());
