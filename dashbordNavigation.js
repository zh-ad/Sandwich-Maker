/* ==========================================================================
   dashbordNavigation.js - Compatibility Loader for Modular js/ Files
   (If a page loads js/catalog.js ... js/navigation.js directly, this is a no-op)
   ========================================================================== */
(function () {
  if (window.MealMaker && window.MealMaker.initApp) return;
  const prefix = window.location.pathname.includes('/pages/') ? '../' : '';
  const modules = ['js/catalog.js', 'js/state.js', 'js/cart.js', 'js/sandwichBuilder.js', 'js/menuViews.js', 'js/navigation.js'];

  function loadNext(idx) {
    if (idx >= modules.length) return;
    const s = document.createElement('script');
    s.src = prefix + modules[idx];
    s.onload = () => loadNext(idx + 1);
    document.body.appendChild(s);
  }
  loadNext(0);
})();
