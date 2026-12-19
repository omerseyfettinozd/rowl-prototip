/* F2: telefon yardımcıları — Android geri tuşu açık menü/diyalog/sheet'i önce kapatır */
(function () {
  'use strict';
  const telMi = () => !!(window.matchMedia && matchMedia('(max-width:760px), (max-height:500px) and (orientation:landscape)').matches);
  const ustKatman = () => document.querySelector('#menu, .submenu, .scrim, .dk-msel-sheet');
  let itildi = false, geriBekle = false;
  function esitle() {
    if (geriBekle) return;
    const acik = !!ustKatman();
    if (acik && !itildi && telMi()) {
      try { history.pushState({ rowlKatman: 1 }, ''); itildi = true; } catch (e) { }
    } else if (!acik && itildi) {
      itildi = false;
      if (history.state && history.state.rowlKatman) { geriBekle = true; try { history.back(); } catch (e) { geriBekle = false; } }
    }
  }
  function ustuKapat() {
    if (typeof closeMenu === 'function' && document.querySelector('#menu, .submenu')) { closeMenu(); return true; }
    const sc = [...document.querySelectorAll('.scrim')].pop();
    if (sc) {
      sc.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      if (document.body.contains(sc)) {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        if (document.body.contains(sc)) sc.remove();
      }
      return true;
    }
    const bg = document.querySelector('.dk-msel-bg');
    if (bg) { bg.click(); return true; }
    return false;
  }
  addEventListener('popstate', () => {
    if (geriBekle) { geriBekle = false; esitle(); return; }
    if (itildi) { itildi = false; ustuKapat(); setTimeout(esitle, 0); }
  });
  new MutationObserver(esitle).observe(document.body, { childList: true, subtree: true });
})();
