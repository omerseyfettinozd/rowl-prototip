/* V4 Temel 2 (DERS-PLANI-V4.md T2): karakter konuşsun. Ek pencere: Karakter düzenleyici. */
(window.ROWL_DERSLER = window.ROWL_DERSLER || []).push((function () {
  var Tq = function (s) { try { var e = document.querySelector(s); return !!(e && e.getClientRects().length); } catch (x) { return false; } };
  var Ttel = function () { try { return !!(window.TUR && TUR.yardim && TUR.yardim.isTelefon && TUR.yardim.isTelefon()); } catch (x) { return false; } };
  var Tpen = function (pid, tumu) { return function () { if (pid && Tq('#menu [data-dk-toggle="' + pid + '"]')) return 'css:#menu [data-dk-toggle="' + pid + '"]'; if (tumu && Tq('#menu [data-dk-tumu]')) return 'css:#menu [data-dk-tumu]'; if (Tq('.mi[data-tur="pencereler"]')) return 'pencereler'; return 'diger-menu-ac'; }; };
  var Tdig = function (dt) { return function () { return Tq('.mi[data-tur="' + dt + '"]') ? 'css:.mi[data-tur="' + dt + '"]' : 'diger-menu-ac'; }; };
  var Tpan = function (pid, etiket) { return function () { if (Tq('[data-a="dkMobileTab"][data-p="' + pid + '"]')) return 'css:[data-a="dkMobileTab"][data-p="' + pid + '"]'; if (etiket) { var m = document.querySelectorAll('.mi[role="menuitem"]'); for (var i = 0; i < m.length; i++) if (m[i].textContent.trim() === etiket && m[i].getClientRects().length) return 'css:.mi[role="menuitem"][data-i="' + m[i].getAttribute('data-i') + '"]'; if (Tq('[data-a="dkMobileTab"]')) return 'css:[data-a="dkMobileAddTab"]'; } return 'css:[data-a="dkMobilePanelSecici"]'; }; };
  var Tson = function (h, pid, et) { return function () { var hh = typeof h === 'function' ? h() : h, x = null; try { if (hh) x = TUR.yardim.hedefBul(hh); } catch (e) { } return x ? hh : Tpan(pid, et)(); }; };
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
      { id: 'karakter-sekme', telefonMetin: 'Üstteki panel başlığına (Yaz ▾) dokun, Panel ekle\'ye bas ve Karakterler\'i seç.', telefonGorev: 'Karakterleri aç', telefonHedef: Tpan('karakterler','Karakterler'), bolum: 'Karakter', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-dk-tab="karakterler"]', tur: 'eylem',
        hazirla: function () { git('yaz'); },
        metin: 'Karakterlerin solda, Sahneler başlığının yanındaki kişi simgeli sekmede durur. O sekmeye tıkla.',
        gorev: 'Karakterler sekmesini aç',
        bitti: function () { return !!document.querySelector('[data-a="dockNewChar"]'); } },
      { id: 'yeni-karakter', telefonMetin: 'Yeni karakter düğmesine bas. Karakter düzenleyici açılır.', bolum: 'Karakter', kim: 'ayaz', poz: 'goster', hedef: 'a:dockNewChar', tur: 'eylem',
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
      { id: 'konustur', telefonMetin: 'Şimdi konuştur. Yaz\'daki alt satıra bir cümle yaz ve Enter\'a bas; satır karakterinin olur.', bolum: 'Konuş', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Şimdi konuştur. Yaz\'daki alt satıra bir cümle yaz ve Enter\'a bas; satır karakterinin olur.',
        gorev: 'Bir konuşma satırı yaz', gosterim: { eylem: 'yaz', metin: 'Lamba titriyor evlat.' },
        bitti: konusmaVar },
      { id: 'onizleme', telefonMetin: 'Panel başlığından Önizleme\'yi açıp bak: adı kendi renginde, sözü altında.', telefonHedef: 'css:[data-a="dkMobilePanelSecici"]', bolum: 'Konuş', kim: 'duman', poz: 'goster', hedef: 'onizleme', tur: 'bilgi',
        metin: 'Önizleme\'ye bak: adı kendi renginde, sözü altında.' },
      { id: 'anlatim', telefonMetin: 'Karakter varken yeni satır hep konuşma olur. Anlatım için satıra dokun, / yaz ve Anlatım\'ı seç.', bolum: 'Konuş', kim: 'ayaz', poz: 'anlat', hedef: 'yeni-blok', tur: 'eylem',
        metin: 'Karakter varken yeni satır hep konuşma olur. Anlatım için satıra / yaz ve Anlatım\'ı seç.',
        gorev: 'Bir anlatım satırı ekle ve yaz', ipucu: { kim: 'duman', metin: 'Boş satırda / tuşu, eklenebilecek her şeyi listeler.' },
        bitti: function () { var n = say('narr'); return n > tabanAl('narr', n); } },
      { id: 'kapanis', telefonMetin: 'Karakterin konuştu. Karakter düzenleyiciyi ders bitince kapatacağım; istediğinde panel başlığındaki Panel ekle\'den Karakterler\'i yeniden açarsın.', bolum: 'Konuş', kim: 'ayaz', poz: 'sevin', hedef: null, tur: 'bilgi',
        metin: 'Karakterin konuştu. Karakter düzenleyiciyi ders bitince kapatacağım; istediğinde Karakterler sekmesinden yeniden açarsın.' }
    ]
  };
})());
