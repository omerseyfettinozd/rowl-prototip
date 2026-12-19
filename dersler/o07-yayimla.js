/* V4 Orta 7 (DERS-PLANI-V4.md O7): yayımla. Sorunlar listesinden bir hatayı düzelt, Dışa aktar'da Web hedefi,
   sürüm adı, derle, bağlantıyı hazırla ve kopyala. Ek pencere: Sorunlar (dışa aktarmadan önce kapanır). */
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
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var taban = {};
  var SECENEK = 'Yardım çağır';
  var diyalog = function () { try { return document.querySelector('.p3-exp-dlg'); } catch (e) { return null; } };
  var yayin = function () { try { return (S.yayin && typeof S.yayin === 'object') ? S.yayin : {}; } catch (e) { return {}; } };
  var derlemeSayisi = function () { try { return Array.isArray(S.builds) ? S.builds.length : 0; } catch (e) { return 0; } };
  /* Kule'deki seçim bloğu (O1'den beri üç seçenekli); yoksa herhangi bir seçim. */
  var secimBul = function () {
    try {
      var ids = Object.keys(S.scenes);
      for (var i = 0; i < ids.length; i++) {
        var bl = S.scenes[ids[i]].blocks || [];
        for (var j = 0; j < bl.length; j++) if (bl[j].t === 'choice') return { sid: ids[i], b: bl[j] };
      }
    } catch (e) { }
    return null;
  };
  var bos = function () {
    var s = secimBul(); if (!s) return null;
    var i = (s.b.options || []).findIndex(function (o) { return o.text === SECENEK; });
    return i < 0 ? null : { sid: s.sid, b: s.b, i: i, o: s.b.options[i] };
  };
  var sorunSatiri = function () {
    try {
      var p = document.querySelector('[data-dk-panel="sorunlar"]'); if (!p) return null;
      var btns = p.querySelectorAll('[data-a="p2IssueGo"]');
      for (var i = 0; i < btns.length; i++) {
        var satir = btns[i].parentElement;
        if (satir && satir.textContent.indexOf(SECENEK) >= 0) return btns[i];
      }
    } catch (e) { }
    return null;
  };
  /* Sorunlar varsayılan düzende alttaki daraltılabilir grupta durur: kapatmak yerine grubu daralt
     (düzen bozulmasın). Yüzen/ek pencereyse kapat. */
  var sorunlariTopla = function () {
    try {
      var p = document.querySelector('[data-dk-panel="sorunlar"]'); if (!p) return;
      var g = p.closest('.dk-group');
      var d = g && g.querySelector('[data-a="dkToggleCollapse"]');
      if (d) d.click(); else DOCK.closePanel('sorunlar');
    } catch (e) { }
  };
  var sabahId = function () {
    try { var ids = Object.keys(S.scenes); for (var i = 0; i < ids.length; i++) if (S.scenes[ids[i]].title === 'Sabah') return ids[i]; } catch (e) { }
    return null;
  };
  return {
    id: 'o07-yayimla',
    seviye: 2,
    sira: 7,
    baslik: 'Yayımla',
    ozet: 'Sorunlar listesinden bir hatayı düzelt, oyunu web için derle ve paylaşma bağlantısını al.',
    sure: 7,
    proje: 'hikaye',
    yardim: { sorunlar: 'sorunlar-ac' },
    kurulum: function () {
      taban = { derleme: derlemeSayisi() };
      /* Düzeltilecek sorun: Kule'deki seçime hedefsiz bir seçenek. */
      try {
        var s = secimBul();
        if (s && !bos()) mut('Ders hazırlığı', function () { s.b.options.push({ text: SECENEK, to: null }); });
        else if (bos() && bos().o.to) mut('Ders hazırlığı', function () { bos().o.to = null; });
      } catch (e) { }
      if (!window.__o07KopyaDinle) {
        window.__o07KopyaDinle = true;
        document.addEventListener('click', function (e) {
          try { if (e.target && e.target.closest && e.target.closest('[data-a="yayimWebKopyala"]')) window.__o07Kopyalandi = true; } catch (_) { }
          try { if (e.target && e.target.closest && e.target.closest('[data-a="p2IssueGo"]')) window.__o07GitTikla = true; } catch (_) { }
        }, true);
      }
      window.__o07Kopyalandi = false; window.__o07GitTikla = false;
      git('yaz');
    },
    karsilama: {
      baslik: 'Yayımla',
      metin: 'Oyununu yayına hazırlayacaksın: bir sorunu düzeltip web için derleyecek ve paylaşma bağlantısını alacaksın. Yaklaşık 7 dakika sürer.'
    },
    bitis: {
      metin: 'Bir hatayı düzelttin, oyunu web için derledin ve bağlantını kopyaladın. Bu prototip gerçek dosya üretmez; masaüstü Rowl üretir.',
      ipucu: 'Windows, Linux ve Android de aynı Dışa aktar penceresinden seçilir.'
    },
    ogrenilenler: ['Sorunlar listesi ve Git düğmesi', 'Hata ile uyarının farkı', 'Web için derleme ve paylaşma bağlantısı'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Bir derleme daha yap, bu kez başka bir hedefle.',
      gorevler: [
        { metin: 'Linux ya da Windows için derle', bitti: function () { try { return (S.builds || []).slice(0, derlemeSayisi() - taban.derleme).some(function (b) { return b && b.targetId !== 'web'; }); } catch (e) { return false; } } }
      ],
      ipuclari: ['Dışa aktar\'ı aç, bir hedef kartı seç, Derle\'ye bas.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Sorunlar', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: function () { var r = secimBul(), ad = r && S.scenes[r.sid] ? S.scenes[r.sid].title : ''; return 'Yayımlamadan önce sorunlara bakılır. ' + (ad ? ad + ' sahnesindeki' : 'Bir') + ' seçime “' + SECENEK + '” ekledim ama nereye gideceğini boş bıraktım.'; } },
      { id: 'sorunlar-ac', telefonMetin: '⋯ menüsünden Pencereler\'i aç ve Sorunlar\'ı seç. Kırmızılar hatadır, sarılar uyarıdır.', telefonHedef: Tpen('sorunlar'), bolum: 'Sorunlar', kim: 'duman', poz: 'goster', hedef: 'sorunlar', tur: 'eylem',
        metin: 'Alttaki Sorunlar\'a bas. Kırmızılar hatadır, sarılar uyarıdır.',
        gorev: 'Sorunlar listesini aç',
        bitti: function () { return pg('sorunlar'); } },
      { id: 'sorun-git', bolum: 'Sorunlar', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { var b = sorunSatiri(); return b ? 'css:[data-dk-panel="sorunlar"] [data-a="p2IssueGo"][data-i="' + b.dataset.i + '"]' : 'css:[data-dk-panel="sorunlar"]'; },
        metin: 'Listede “' + SECENEK + '” seçeneğinin hedefi yok hatasını bul. Yanındaki Git seni o satıra götürür.',
        gorev: 'Hataya git',
        bitti: function () { var x = bos(); if (!x) return true; try { return !!window.__o07GitTikla && U.scene === x.sid && (Ttel() || !!document.querySelector('[data-a="pickTarget"][data-b="' + x.b.id + '"][data-i="' + x.i + '"]')); } catch (e) { return false; } } },
      { id: 'duzelt', telefonHedef: Tson(function () { var x = bos(); return x ? 'css:[data-a="pickTarget"][data-b="' + x.b.id + '"][data-i="' + x.i + '"]' : 'sorunlar'; },'yaz'), bolum: 'Sorunlar', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { var x = bos(); return x ? 'css:[data-a="pickTarget"][data-b="' + x.b.id + '"][data-i="' + x.i + '"]' : 'sorunlar'; },
        metin: function () { return '“' + SECENEK + '” satırındaki Bağlanmadı düğmesine bas ve ' + (sabahId() ? 'Sabah' : 'bir sahne') + ' seç. Sorun sayısı bir azalır.'; },
        gorev: 'Seçeneğe hedef ver', gosterim: { eylem: 'sec', get metin() { var id = sabahId(); if (!id) { try { var r = secimBul(); id = Object.keys(S.scenes).filter(function (k) { return !r || k !== r.sid; })[0]; } catch (e) { } } return id && S.scenes[id] ? S.scenes[id].title : ''; } },
        bitti: function () { var x = bos(); return !x || !!(x.o.to && S.scenes[x.o.to]); } },
      { id: 'disa-aktar', telefonMetin: 'Sorunlar listesini topladım. Şimdi ⋯ menüsünden Dışa aktar / Derle\'ye bas.', telefonHedef: Tdig('disa-aktar'), bolum: 'Derle', kim: 'ayaz', poz: 'goster', hedef: 'disa-aktar', tur: 'eylem',
        hazirla: sorunlariTopla,
        metin: 'Sorunlar listesini aşağı topladım. Şimdi üstteki Dışa aktar\'a bas.',
        gorev: 'Dışa aktar penceresini aç',
        bitti: function () { return !!diyalog(); } },
      { id: 'web', bolum: 'Derle', kim: 'duman', poz: 'goster', hedef: 'yayim-hedef-web', tur: 'bilgi',
        metin: 'Web kartı seçili. Web paketi tarayıcıda çalışır; paylaşması en kolay hedeftir.' },
      { id: 'surum', bolum: 'Derle', kim: 'ayaz', poz: 'goster', hedef: 'css:[data-exp-f="version"]', tur: 'eylem',
        metin: 'Sürüm adını 0.2.0 yap. Her derlemeye ayrı bir ad verirsin.',
        gorev: 'Sürüm adını değiştir', gosterim: { eylem: 'yaz', metin: '0.2.0' },
        bitti: function () { try { var i = document.querySelector('[data-exp-f="version"]'); var v = i ? String(i.value || '').trim() : ''; if (v && v !== '0.1.0') taban.surum = v; return !!taban.surum; } catch (e) { return false; } } },
      { id: 'derle', bolum: 'Derle', kim: 'duman', poz: 'goster', hedef: 'css:[data-exp-run]', tur: 'eylem',
        metin: function () {
          try { var b = document.querySelector('[data-exp-run]'); if (b && /Yine de/.test(b.textContent)) return 'Kalan sorunlar derlemeyi durdurmaz; sonra düzeltebilirsin. Yine de derle\'ye bas.'; } catch (e) { }
          return 'Derle\'ye bas. Uyarı çıkarsa okuyup Yine de derle dersin.';
        },
        gorev: 'Oyunu derle',
        bitti: function () { return derlemeSayisi() > taban.derleme; } },
      { id: 'paylas', bolum: 'Paylaş', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hedef: function () { return document.querySelector('[data-tur="yayim-web-kopyala"]') ? 'yayim-web-kopyala' : 'yayim-web-paylas'; },
        hazirla: function () { try { if (!diyalog()) { var b = document.querySelector('[data-a="openExport"]'); if (b) b.click(); } } catch (e) { } },
        metin: function () { return document.querySelector('[data-tur="yayim-web-kopyala"]') ? 'Bağlantın hazır. Bağlantıyı kopyala\'ya bas.' : 'Paylaş bölümünde Bağlantıyı hazırla\'ya bas.'; },
        gorev: 'Bağlantıyı kopyala',
        bitti: function () { return !!window.__o07Kopyalandi; } }
    ]
  };
})());
