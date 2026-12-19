/* V4 Orta 4 (DERS-PLANI-V4.md O4): "güven" değişkeni, seçimde +1, koşulla iyi son, oyna.
   Ek pencere: Değişkenler (koşul adımında kapanır), sonra Oyna. Aynı anda en çok bir ek pencere. */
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
  var yeniId = function (on) { try { return nid(on); } catch (e) { return on + Date.now().toString(36); } };
  var taban = {};

  var secimBul = function () {
    try {
      var ids = [S.start].concat(Object.keys(S.scenes));
      for (var i = 0; i < ids.length; i++) {
        var s = S.scenes[ids[i]]; if (!s) continue;
        for (var j = 0; j < s.blocks.length; j++) if (s.blocks[j].t === 'choice') return { sid: ids[i], b: s.blocks[j] };
      }
    } catch (e) { }
    return null;
  };
  /* Alıştırma: ilk seçenek dışında bağlı bir seçenek (Hikâyem'de "Bekle"); proje ne olursa olsun doğru adı söyler. */
  var digerSecenek = function () {
    try { var o = secimBul().b.options.filter(function (x, i) { return i > 0 && x && x.to; }); return (o[o.length - 1] || {}).text || 'öteki seçenek'; } catch (e) { return 'öteki seçenek'; }
  };
  var sahneAd = function (ad) { try { for (var id in S.scenes) if (S.scenes[id].title === ad) return id; } catch (e) { } return null; };
  var guven = function () {
    try {
      if (taban.varId) { var f = (S.vars || []).filter(function (v) { return v.id === taban.varId; })[0]; if (f) return f; }
      var l = (S.vars || []).filter(function (v) { return (taban.vars || []).indexOf(v.id) < 0; });
      if (l[0]) { taban.varId = l[0].id; return l[0]; }
    } catch (e) { }
    return null;
  };
  var kosul = function () {
    try { var s = S.scenes[taban.sabah]; return s ? s.blocks.filter(function (b) { return b.t === 'cond'; })[0] || null : null; } catch (e) { return null; }
  };
  var opsVar = function () {
    var r = secimBul(); var v = guven(); if (!r || !v) return false;
    var o = r.b.options[0];
    return !!(o && Array.isArray(o.ops) && o.ops.some(function (op) { return op && op.var === v.id && op.op === 'add' && Number(op.value) >= 1; }));
  };
  /* Kurulum: seçimin üç yolunu tek bir "Sabah" sahnesinde birleştirir, "İyi son" sahnesini hazırlar. */
  var hazirlaHikaye = function () {
    var r = secimBul(); if (!r) return;
    var ust = S.scenes[r.sid] || {};
    var bx = (ust.x || 60) + 640, by = (ust.y || 120);
    var sabah = sahneAd('Sabah');
    if (!sabah) {
      sabah = yeniId('s');
      S.scenes[sabah] = { title: 'Sabah', bg: 'hills', x: bx, y: by + 180, blocks: [{ id: yeniId('b'), t: 'narr', text: 'Sabah oldu. Fırtına dindi.' }] };
      if (S.chapters && S.chapters[0]) S.chapters[0].scenes.push(sabah);
    }
    var iyi = sahneAd('İyi son');
    if (!iyi) {
      iyi = yeniId('s');
      S.scenes[iyi] = { title: 'İyi son', bg: 'town', x: bx + 320, y: by + 180, blocks: [{ id: yeniId('b'), t: 'narr', text: 'Fener bütün gece yandı. Gemiler limana sağ salim döndü.' }] };
      if (S.chapters && S.chapters[0]) S.chapters[0].scenes.push(iyi);
    }
    var metinler = ['Lambayı yaktın. Işık denize uzandı.', 'Merdivenleri koşarak indin.', 'Karanlıkta bekledin.'];
    r.b.options.forEach(function (o, i) {
      var s = o.to && S.scenes[o.to]; if (!s || o.to === sabah || o.to === iyi) return;
      s.blocks.forEach(function (b) { if (b.t === 'narr' && !String(b.text || '').trim()) b.text = metinler[i] || 'Gece uzun sürdü.'; });
      var son = s.blocks[s.blocks.length - 1];
      if (!son || (son.t !== 'jump' && son.t !== 'choice' && son.t !== 'cond')) s.blocks.push({ id: yeniId('b'), t: 'jump', to: sabah });
    });
    taban.sabah = sabah; taban.iyi = iyi;
  };
  var secimiSec = function () {
    try {
      var r = secimBul(); if (!r) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== r.sid || !(U.sel && U.sel.id === r.b.id)) { U.scene = r.sid; U.sel = { k: 'block', id: r.b.id }; U.optSel = null; renderle(); }
    } catch (e) { }
  };
  var sabahta = function () {
    try {
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== taban.sabah) { U.scene = taban.sabah; U.sel = { k: 'scene', id: taban.sabah }; renderle(); }
    } catch (e) { }
  };
  var kosulSecili = function () {
    sabahta();
    try { var k = kosul(); if (k && !(U.sel && U.sel.id === k.id)) { U.sel = { k: 'block', id: k.id }; renderle(); } } catch (e) { }
  };
  return {
    id: 'o04-degisken',
    seviye: 2,
    sira: 4,
    baslik: 'Değişkenler ve koşullar',
    ozet: 'Bir değişken aç, seçim onu artırsın, koşul da hikâyeyi iyi sona yönlendirsin.',
    sure: 8,
    proje: 'hikaye',
    pencere: 'degiskenler',
    yardim: { degiskenler: 'degisken', 'kosul-dogruysa': 'kosul-hedef' },
    kurulum: function () {
      taban = { vars: (S.vars || []).map(function (v) { return v.id; }) };
      try { if (typeof mut === 'function') mut('Ders hazırlığı', hazirlaHikaye); else hazirlaHikaye(); } catch (e) { }
      try { var r = secimBul(); taban.ops0 = r && r.b.options[0] && Array.isArray(r.b.options[0].ops) ? r.b.options[0].ops.length : 0; } catch (e) { }
      git('yaz');
      secimiSec();
    },
    karsilama: {
      baslik: 'Değişkenler ve koşullar',
      metin: 'Oyun, oyuncunun ne seçtiğini hatırlayacak ve buna göre iyi sona gidecek. Seçimin yollarını senin için tek bir Sabah sahnesinde birleştireceğim. Yaklaşık 8 dakika sürer.'
    },
    bitis: {
      metin: 'Bir değişken açtın, seçim onu artırdı, koşul da hikâyeyi iyi sona yönlendirdi.',
      ipucu: 'Değişkenler oyun boyunca kalır; istediğin kadar koşulda kullanabilirsin.'
    },
    ogrenilenler: ['Değişken: oyunun hafızası', 'Seçim bir değişkeni artırabilir', 'Koşul: değere göre başka sahneye gider'],
    alistirma: {
      baslik: 'Kendin dene',
      get metin() { return 'Oyunu yeniden oyna ve bu kez “' + digerSecenek() + '” de. İyi sona gitmediğini gör.'; },
      gorevler: [
        {
          get metin() { return '“' + digerSecenek() + '” yolundan Sabah sahnesine var'; }, bitti: function () {
            if (taban.bekleYolu) return true;
            try { var v = guven(); if (OY.st && OY.st.sid === taban.sabah && v && !(Number(OY.st.vars && OY.st.vars[v.id]) >= 1)) taban.bekleYolu = true; } catch (e) { }
            return !!taban.bekleYolu;
          }
        }
      ],
      ipuclari: ['Oyna penceresinde Baştan oyna\'ya bas; Seçime atla okumadığın satırda durur; seçim görünene kadar basmaya devam et.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Değişken', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Değişken oyunun hafızasıdır. Oyuncunun ne seçtiğini aklında tutar.' },
      { id: 'degisken-ac', telefonMetin: function () { var r = secimBul(), ad = r && S.scenes[r.sid] ? S.scenes[r.sid].title : ''; return (ad ? ad + ' sahnesindeki' : 'İlk') + ' seçimi seçtim. Denetçi\'de Değişkenler panelini aç\'a bas.'; }, telefonHedef: Tson('a:optOpenVars','denetci'), bolum: 'Değişken', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: secimiSec,
        hedef: function () { return document.querySelector('[data-a="optOpenVars"]') ? 'a:optOpenVars' : 'pencereler'; },
        metin: function () { var r = secimBul(), ad = r && S.scenes[r.sid] ? S.scenes[r.sid].title : ''; return (ad ? ad + ' sahnesindeki' : 'İlk') + ' seçimi seçtim. Sağda Değişkenler panelini aç\'a bas.'; },
        gorev: 'Değişkenler penceresini aç',
        bitti: function () { return pg('degiskenler'); } },
      { id: 'degisken', bolum: 'Değişken', kim: 'duman', poz: 'goster', tur: 'eylem',
        hedef: function () { var v = guven(); return v ? 'css:[data-p2-var-ctx="' + v.id + '"] input.p2-vin:not([type="number"])' : 'degisken-ekle'; },
        metin: function () { return guven() ? 'Adını güven yap ve alandan çık.' : 'Ekle\'ye bas. Sonra adını güven yap.'; },
        gorev: 'güven adında bir değişken aç', gosterim: { eylem: 'yaz', metin: 'güven' },
        ipucu: { kim: 'duman', metin: 'Yeni değişken 0 ile başlar.' },
        bitti: function () { var v = guven(); return !!(v && String(v.name || '').trim().toLocaleLowerCase('tr') === 'güven'); } },
      { id: 'etki', telefonMetin: function () { var r = secimBul(); var t = r && r.b.options[0] ? r.b.options[0].text : 'ilk'; return 'Denetçi\'de “' + t + '” seçeneğinin altındaki Etki ekle\'ye bas. Seçilince güven 1 artar.'; }, telefonHedef: Tson(function () { var r = secimBul(); return r ? 'css:[data-dk-panel="denetci"] [data-a="optOpAdd"][data-b="' + r.b.id + '"][data-i="0"]' : 'a:optOpAdd'; },'denetci'), bolum: 'Seçimde etki', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: secimiSec,
        hedef: function () { var r = secimBul(); return r ? 'css:[data-dk-panel="denetci"] [data-a="optOpAdd"][data-b="' + r.b.id + '"][data-i="0"]' : 'a:optOpAdd'; },
        metin: function () { var r = secimBul(); var t = r && r.b.options[0] ? r.b.options[0].text : 'ilk'; return 'Sağda “' + t + '” seçeneğinin altındaki Etki ekle\'ye bas. Seçilince güven 1 artar.'; },
        gorev: 'İlk seçeneğe etki ekle',
        bitti: function () { return opsVar(); } },
      { id: 'kosul-ekle', telefonMetin: 'Sabah sahnesini açtım. Yazma satırına dokun, / yaz ve listeden Koşul\'u seç.', telefonHedef: Tson('yeni-blok','yaz'), bolum: 'Koşul', kim: 'ayaz', poz: 'goster', hedef: 'css:#nl', tur: 'eylem',
        hazirla: function () { try { if (pg('degiskenler')) { DOCK.closePanel('degiskenler'); DOCK.openPanel('sahneler'); } } catch (e) { } sabahta(); },
        metin: 'Sabah sahnesini açtım. Yazma satırına / yaz ve listeden Koşul\'u seç.',
        gorev: 'Sabah sahnesine Koşul ekle', gosterim: { eylem: 'yaz', metin: '/' },
        ipucu: { kim: 'duman', metin: 'Değişkenler penceresini kapattım; işimiz bitti.' },
        bitti: function () { return !!kosul(); } },
      { id: 'kosul-ayar', telefonMetin: function () { var k = kosul(), v = guven(); if (k && v && k.var !== v.id) return 'Koşul şimdi başka bir değişkene bakıyor. Denetçi\'de Değişken\'i güven yap.'; return 'Denetçi\'de Karşılaştırma\'yı ≥ yap, Değer\'e 1 yaz.'; }, telefonHedef: Tson(function () { var k = kosul(), v = guven(); if (k && v && k.var !== v.id) return 'kosul-degisken'; return k && (k.op === '>=' || k.op === '≥') ? 'kosul-deger' : 'kosul-karsilastirma'; },'denetci'), bolum: 'Koşul', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: kosulSecili,
        hedef: function () {
          var k = kosul(), v = guven();
          if (k && v && k.var !== v.id) return 'kosul-degisken';
          return k && (k.op === '>=' || k.op === '≥') ? 'kosul-deger' : 'kosul-karsilastirma';
        },
        metin: function () {
          var k = kosul(), v = guven();
          if (k && v && k.var !== v.id) return 'Koşul şimdi başka bir değişkene bakıyor. Sağda Değişken\'i güven yap.';
          return 'Sağda Karşılaştırma\'yı ≥ yap, Değer\'e 1 yaz.';
        },
        gorev: 'Koşulu “güven ≥ 1” yap',
        bitti: function () { var k = kosul(), v = guven(); return !!(k && v && k.var === v.id && (k.op === '>=' || k.op === '≥') && Number(k.value) >= 1); } },
      { id: 'kosul-hedef', telefonHedef: Tson('kosul-dogruysa','denetci'), bolum: 'Koşul', kim: 'ayaz', poz: 'goster', hedef: 'kosul-dogruysa', tur: 'eylem',
        hazirla: kosulSecili,
        metin: 'Doğruysa git\'e bas ve İyi son\'u seç. Değilse hikâye Sabah\'ta biter.',
        gorev: 'Doğruysa İyi son\'a gitsin', gosterim: { eylem: 'sec', metin: 'İyi son' },
        bitti: function () { var k = kosul(); return !!(k && k.to && k.to === taban.iyi); } },
      { id: 'oyna', bolum: 'Oyna', kim: 'duman', poz: 'goster', hedef: 'oyna', tur: 'eylem',
        /* Oyna seçili sahneden başlar; deneme baştan olsun diye ilk sahneye dön. */
        hazirla: function () { try { if (U.scene !== S.start) { U.scene = S.start; U.sel = { k: 'scene', id: S.start }; renderle(); } } catch (e) { } },
        metin: 'Şimdi deneyelim. Oyna\'ya bas; oyun baştan başlar.',
        gorev: 'Oyunu oyna',
        bitti: function () { return pg('oyna'); } },
      { id: 'iyi-yol', telefonMetin: function () { var r = secimBul(); var t = r && r.b.options[0] ? r.b.options[0].text : 'ilk seçeneği'; return 'Ekrana dokunarak ilerle, seçimde “' + t + '” de. Sona kadar git.'; }, bolum: 'Oyna', kim: 'ayaz', poz: 'goster', tur: 'eylem', bekleme: 2000,
        hedef: function () { try { if (document.querySelector('.game .opt[data-a="oyPick"]:not([disabled])')) return 'css:.game .opt[data-a="oyPick"]:not([disabled])'; } catch (e) { } return 'css:.game'; },
        metin: function () { var r = secimBul(); var t = r && r.b.options[0] ? r.b.options[0].text : 'ilk seçeneği'; return 'Ekrana tıklayarak ilerle, seçimde “' + t + '” de. Sona kadar git.'; },
        gorev: 'İyi sona ulaş',
        ipucu: { kim: 'duman', metin: 'Alttaki Seçime atla okumadığın satırda durur; seçim görünene kadar bas.' },
        bitti: function () { try { return !!(OY.st && OY.st.sid === taban.iyi); } catch (e) { return false; } } }
    ]
  };
})());
