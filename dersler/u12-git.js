/* V4 Ustalık 12 (DERS-PLANI-V4.md U12, eski d25): takımla çalışma. Bir satır değiştir, mesaj yaz, Gönder;
   takım arkadaşının değişikliğini getir (benzetim), Al, gör. Alıştırma: notu sil ve yeniden gönder. Ek pencere: Git. */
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
  var renderle = function () { try { if (typeof render === 'function') render(); } catch (e) { } };
  var pg = function (id) { try { return !!(window.DOCK && DOCK.panelGorunur && DOCK.panelGorunur(id)); } catch (e) { return false; } };
  var GP = '[data-dk-panel="git"]';
  var taban = {};

  var kayit = function () {
    try { var g = JSON.parse(localStorage.getItem('rowl-git:' + S.project.name) || 'null'); return g && g.taban && g.uzak ? g : null; } catch (e) { return null; }
  };
  var gonderiSayisi = function () { var g = kayit(); return g && Array.isArray(g.commits) ? g.commits.length : 0; };
  var sahneler = function (x) { try { return JSON.stringify(x && x.scenes); } catch (e) { return ''; } };
  var satir = function () {
    try {
      var s = S.scenes[S.start]; if (!s) return null;
      if (taban.bid) { var b0 = s.blocks.filter(function (b) { return b.id === taban.bid; })[0]; if (b0) return b0; }
      var b = s.blocks.filter(function (x) { return (x.t === 'narr' || x.t === 'line') && x.text; })[0] || null;
      if (b) { taban.bid = b.id; taban.metin = String(b.text || ''); }
      return b;
    } catch (e) { return null; }
  };
  var satiriSec = function () {
    try {
      var b = satir(); if (!b) return;
      if (U.view !== 'yaz') git('yaz');
      if (U.scene !== S.start || !(U.sel && U.sel.id === b.id)) { U.scene = S.start; U.sel = { k: 'block', id: b.id }; renderle(); }
    } catch (e) { }
  };
  var gitPaneli = function () { try { if (U.view !== 'yaz') git('yaz'); if (!pg('git')) DOCK.openPanel('git'); } catch (e) { } };

  return {
    id: 'u12-git',
    seviye: 3,
    sira: 12,
    baslik: 'Takımla çalışma: gönder ve al',
    ozet: 'Değişikliğini gönder, takım arkadaşının değişikliğini al ve oyununda gör.',
    sure: 6,
    proje: 'hikaye',
    pencere: 'git',
    yardim: { git: 'gonder' },
    kurulum: function () {
      taban = {};
      satir();
      git('yaz');
      gitPaneli();
      taban.gonderi = gonderiSayisi();
    },
    karsilama: {
      baslik: 'Takımla çalışma',
      metin: 'Bir değişikliği gönderecek, takım arkadaşının değişikliğini alıp oyununda göreceksin. Yaklaşık 6 dakika sürer.'
    },
    bitis: {
      metin: 'Değişikliğini gönderdin, takım arkadaşının değişikliğini aldın.',
      ipucu: 'Aynı satırı iki kişi değiştirirse çakışma kutusu açılır; Çakışma senaryosu düğmesiyle deneyebilirsin.'
    },
    ogrenilenler: ['Gönder, değişikliğini ortak depoya yazar', 'Mesaj neyi neden değiştirdiğini anlatır', 'Al, takımın değişikliklerini oyununa getirir'],
    alistirma: {
      baslik: 'Kendin dene',
      metin: 'Takım arkadaşının notunu satırdan sil ve yeniden gönder.',
      gorevler: [
        { metin: 'Satırdaki [takım arkadaşı] notunu sil', bitti: function () { var b = satir(); return !!(taban.alindi && b && String(b.text || '').indexOf('[takım arkadaşı') < 0); } },
        { metin: 'Mesaj yazıp Gönder\'e bas', bitti: function () { return !!(taban.alGonderi && gonderiSayisi() > taban.alGonderi); } }
      ],
      ipuclari: ['Satırı yazı alanında düzenle, sonra Git penceresinde mesaj yazıp Gönder\'e bas.']
    },
    adimlar: [
      { id: 'neden', bolum: 'Gönder', kim: 'ayaz', poz: 'selam', hedef: null, tur: 'bilgi',
        metin: 'Bir oyunu birkaç kişi birlikte yazabilir. Herkes değişikliğini gönderir, diğerlerininkini alır.' },
      { id: 'degistir', telefonHedef: Tson2('u12-git','degistir','yaz'), bolum: 'Gönder', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: satiriSec,
        hedef: function () { var b = satir(); return 'css:.tx[data-keep="t' + (b ? b.id : '') + '"]'; },
        metin: 'Önce gönderecek bir şey olsun: bu satırın sonuna birkaç sözcük ekle.',
        gorev: 'Satırı değiştir',
        bitti: function () { var b = satir(); return !!(b && String(b.text || '') !== taban.metin); } },
      { id: 'mesaj', bolum: 'Gönder', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: gitPaneli,
        hedef: 'css:' + GP + ' [data-tur="git-mesaj"]',
        metin: 'Git penceresini açtım. Mesaj kutusundaki yazıyı sil, ne değiştirdiğini kısaca yaz.',
        gosterim: { eylem: 'yaz', metin: 'İlk satırı uzattım' },
        gorev: 'Mesaj yaz',
        bitti: function () {
          var el = document.querySelector(GP + ' [data-tur="git-mesaj"]'); if (!el) return false;
          var m = String(el.value || '').trim();
          if (taban.mesaj0 === undefined) { taban.mesaj0 = m; return false; } /* varsayılan ileti sayılmaz */
          return m.length >= 3 && m !== taban.mesaj0;
        } },
      { id: 'gonder', bolum: 'Gönder', kim: 'duman', poz: 'goster', tur: 'eylem', bekleme: 1800,
        hazirla: gitPaneli,
        hedef: 'css:' + GP + ' [data-tur="git-gonder"]',
        metin: 'Gönder\'e bas. Değişikliğin ortak depoya yazılır ve Son gönderiler listesine düşer.',
        gorev: 'Gönder\'e bas',
        bitti: function () { return gonderiSayisi() > (taban.gonderi || 0); } },
      { id: 'takim', bolum: 'Al', kim: 'ayaz', poz: 'goster', tur: 'eylem',
        hazirla: gitPaneli,
        hedef: 'css:' + GP + ' [data-tur="git-takim"]',
        metin: 'Şimdi takım arkadaşı rolüne geç: bu düğme onun ortak depoya yazdığı bir değişikliği getirir.',
        gorev: 'Takım arkadaşının değişikliğini getir',
        bitti: function () { var g = kayit(); return !!(g && gonderiSayisi() > (taban.gonderi || 0) && sahneler(g.uzak) !== sahneler(g.taban)); } },
      { id: 'al', bolum: 'Al', kim: 'duman', poz: 'goster', tur: 'eylem',
        hazirla: gitPaneli,
        hedef: 'css:' + GP + ' [data-tur="git-al"]',
        metin: 'Değişiklikleri al\'a bas. Takımın değişikliği senin oyununa gelir.',
        gorev: 'Değişiklikleri al',
        bitti: function () {
          if (taban.alindi) return true;
          var g = kayit(), b = satir();
          if (g && sahneler(g.uzak) === sahneler(g.taban) && b && String(b.text || '').indexOf('[takım arkadaşı') >= 0) { taban.alindi = true; taban.alGonderi = gonderiSayisi(); }
          return !!taban.alindi;
        } },
      { id: 'gor', telefonHedef: Tson2('u12-git','gor','yaz'), bolum: 'Al', kim: 'ayaz', poz: 'goster', tur: 'bilgi',
        hazirla: satiriSec,
        hedef: function () { var b = satir(); return 'css:.tx[data-keep="t' + (b ? b.id : '') + '"]'; },
        metin: 'Satırın sonuna arkadaşının notu geldi, Sahneler listesine Ortak Çalışma eklendi. Yanındaki uyarı: ona giden seçenek henüz yok.' }
    ]
  };
})());
