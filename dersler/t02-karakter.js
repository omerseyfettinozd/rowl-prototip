/* V4 Temel 2 (DERS-PLANI-V4.md T2): karakter konuşsun. Ek pencere: Karakter düzenleyici. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Y = function () { return (window.TUR && window.TUR.yardim) || {}; };
  var git = function (v) { try { var y = Y(); (y.goGuvenli || y.git)(v); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var sahne = function () { try { return S.scenes[U.scene] || S.scenes[S.start] || null; } catch (e) { return null; } };
  var say = function (t) { var s = sahne(); return s && Array.isArray(s.blocks) ? s.blocks.filter(function (b) { return b.t === t && b.text && String(b.text).trim(); }).length : 0; };
  var konusmaVar = function () { var s = sahne(); return !!(s && s.blocks && s.blocks.some(function (b) { return b.t === 'line' && b.who && S.characters[b.who] && b.text && String(b.text).trim(); })); };
  var karSayisi = function () { try { return Object.keys(S.characters || {}).length; } catch (e) { return 0; } };
  var yeniKar = function () { try { var ids = Object.keys(S.characters || {}); return ids.length ? S.characters[ids[ids.length - 1]] : null; } catch (e) { return null; } };
  var taban = {};
  var tabanAl = function (ad, deger) { if (!Object.prototype.hasOwnProperty.call(taban, ad)) taban[ad] = deger; return taban[ad]; };
  return {
    id: 't02-karakter',
    seviye: 1,
    sira: 2,
    baslik: 'Karakter konuşsun',
    ozet: 'Bir karakter oluştur, adını ve rengini seç, sonra onu konuştur.',
    sure: 5,
    proje: 'hikaye',
    pencere: 'karakter',
    yardim: { karakterler: 'karakter-sekme', karakter: 'karakter-ad' },
    kurulum: function () { taban = {}; git('yaz'); },
    karsilama: {
      baslik: 'Karakter konuşsun',
      metin: 'Hikâyene konuşan birini ekleyeceğiz: adı, rengi ve ilk sözleri. Yaklaşık 5 dakika sürer.'
    },
    bitis: {
      metin: 'Bir karakter oluşturdun, ona ad ve renk verdin, onu konuşturdun.',
      ipucu: 'Sıradaki ders: ikinci bir sahne açıp ilkine bağlayacağız.'
    },
    ogrenilenler: ['Karakter oluşturmak', 'Ad ve renk vermek', 'Konuşma ve anlatım satırı arasındaki fark'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Karakterine bir şey daha söylet.',
      gorevler: [
        { metin: 'Bir konuşma satırı daha yaz', bitti: function () { var n = say('line'); return n > tabanAl('al', n); } }
      ],
      ipuclari: ['Alttaki satıra yaz ve Enter\'a bas; karakterler varken yeni satır konuşma olur.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Karakter', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Hikâyelerde konuşan biri olur. Rowl\'da her konuşan kişi bir karakterdir; adı konuşma kutusunda görünür.' },
      { id: 'karakter-sekme', bolum: 'Karakter', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-dk-tab="karakterler"]', tur: 'eylem',
        hazirla: function () { git('yaz'); },
        metin: 'Karakterlerin solda, Sahneler başlığının yanındaki kişi simgeli sekmede durur. O sekmeye tıkla.',
        gorev: 'Karakterler sekmesini aç',
        bitti: function () { return !!document.querySelector('[data-a="dockNewChar"]'); } },
      { id: 'yeni-karakter', bolum: 'Karakter', kim: 'ayaz', poz: 'goster', hedef: 'a:dockNewChar', tur: 'eylem',
        metin: 'Yeni karakter düğmesine bas. Altta Karakter düzenleyici açılacak.',
        gorev: 'Yeni bir karakter oluştur',
        bitti: function () { var n = karSayisi(); return n > tabanAl('kar', n); } },
      { id: 'karakter-ad', bolum: 'Karakter', kim: 'duman', poz: 'goster', hedef: 'karakter-ad', tur: 'eylem',
        metin: 'Ona bir ad ver. Ad alanına yaz ve Enter\'a bas.',
        gorev: 'Karakterin adını Nuri yap', gosterim: { eylem: 'yaz', metin: 'Nuri' },
        bitti: function () { var k = yeniKar(); var ad = k && k.name ? String(k.name).trim() : ''; return !!ad && ad !== 'Yeni karakter'; } },
      { id: 'karakter-renk', bolum: 'Karakter', kim: 'duman', poz: 'goster', hedef: 'css:.ca-color-swatch:not(.on)', tur: 'eylem',
        metin: 'Bir renk seç. Konuşma kutusunda adı bu renkte görünür.',
        gorev: 'Bir renk seç',
        bitti: function () { var k = yeniKar(); var r = k ? k.color : ''; return r !== tabanAl('renk', r); } },
      { id: 'konustur', bolum: 'Konuş', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Şimdi konuştur. Yaz\'daki alt satıra bir cümle yaz ve Enter\'a bas; satır karakterinin olur.',
        gorev: 'Bir konuşma satırı yaz', gosterim: { eylem: 'yaz', metin: 'Lamba titriyor evlat.' },
        bitti: konusmaVar },
      { id: 'onizleme', bolum: 'Konuş', kim: 'duman', poz: 'goster', hedef: 'onizleme', tur: 'bilgi',
        metin: 'Önizleme\'ye bak: adı kendi renginde, sözü altında.' },
      { id: 'anlatim', bolum: 'Konuş', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Karakter varken yeni satır hep konuşma olur. Anlatım için satıra / yaz ve Anlatım\'ı seç.',
        gorev: 'Bir anlatım satırı ekle ve yaz', ipucu: { kim: 'duman', metin: 'Boş satırda / tuşu, eklenebilecek her şeyi listeler.' },
        bitti: function () { var n = say('narr'); return n > tabanAl('narr', n); } },
      { id: 'kapanis', bolum: 'Konuş', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'Karakterin konuştu. Karakter düzenleyiciyi ders bitince kapatacağım; istediğinde Karakterler sekmesinden yeniden açarsın.' }
    ]
  };
})());
