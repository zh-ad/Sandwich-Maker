/* ==========================================================================
   js/navigation.js - Multi-Page Navigation, Active Sidebar State & Bootstrap
   ========================================================================== */

window.MealMaker = window.MealMaker || {};

window.MealMaker.updateSidebarActiveState = function updateSidebarActiveState(targetFile) {
  const allNavItems = document.querySelectorAll('[data-file]');
  allNavItems.forEach((el) => {
    const isMatch = el.dataset.file === targetFile;
    el.className = isMatch ? 'dashboard-element-active' : 'dashboard-element';

    const container = el.querySelector('.element-container, .element-container-active');
    const icon = el.querySelector('img');
    const text = el.querySelector('p');

    if (container) {
      container.className = isMatch ? 'element-container-active' : 'element-container';
    }
    if (icon) {
      icon.className = isMatch ? 'element-icon-active' : 'element-icon';
    }
    if (text) {
      text.className = isMatch ? 'element-container-active-text' : 'element-container-text';
    }
  });
};

// Navigate to the real standalone HTML file for that page
window.MealMaker.navigateTo = function navigateTo(filePath) {
  const inPagesDir = window.location.pathname.includes('/pages/');
  const fileName = filePath.replace('pages/', '');
  const targetHref = inPagesDir ? fileName : `pages/${fileName}`;

  // If we are already on this page, just re-render in place
  if (window.location.pathname.endsWith(fileName)) {
    window.MealMaker.renderCurrentView();
    return;
  }

  window.location.href = targetHref;
};

window.MealMaker.renderCurrentView = function renderCurrentView() {
  const {
    state,
    renderHomeView,
    renderMenuView,
    renderBuilderView,
    renderFavouritesView,
    renderExtraSectionView
  } = window.MealMaker;

  switch (state.currentView) {
    case 'home':
      renderHomeView();
      break;
    case 'ourMenu':
      renderMenuView();
      break;
    case 'makeSandwich':
      renderBuilderView();
      break;
    case 'favourites':
      renderFavouritesView();
      break;
    case 'supplement':
      renderExtraSectionView('supplement');
      break;
    case 'drink':
      renderExtraSectionView('drink');
      break;
    case 'desserts':
      renderExtraSectionView('desserts');
      break;
    default:
      renderHomeView();
  }
};

function detectCurrentPage() {
  const path = window.location.pathname;
  if (path.includes('ourMenu.html')) return { view: 'ourMenu', file: 'pages/ourMenu.html' };
  if (path.includes('makeSandwich.html')) return { view: 'makeSandwich', file: 'pages/makeSandwich.html' };
  if (path.includes('favourites.html')) return { view: 'favourites', file: 'pages/favourites.html' };
  if (path.includes('supplement.html')) return { view: 'supplement', file: 'pages/supplement.html' };
  if (path.includes('drink.html')) return { view: 'drink', file: 'pages/drink.html' };
  if (path.includes('desserts.html')) return { view: 'desserts', file: 'pages/desserts.html' };
  return { view: 'home', file: 'pages/home.html' };
}

window.MealMaker.initApp = function initApp() {
  const { state, loadState, updateHeaderBadges, updateSidebarActiveState, renderCurrentView, navigateTo, openDrawer } = window.MealMaker;
  loadState();
  updateHeaderBadges();

  // Sidebar items navigate to their dedicated HTML page
  document.querySelectorAll('[data-file]').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const target = item.dataset.file;
      if (target) {
        navigateTo(target);
      }
    });
  });

  // Burger menu collapse/expand
  const burger = document.querySelector('.burger-icon');
  const nav = document.querySelector('nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      nav.classList.toggle('nav-collapsed');
      document.body.classList.toggle('sidebar-collapsed');
    });
  }

  // Header brand links
  document.querySelector('.hungry')?.addEventListener('click', () => navigateTo('pages/home.html'));
  document.querySelector('.middle-section-header-text')?.addEventListener('click', () => navigateTo('pages/home.html'));

  // Header drawers
  document.querySelector('.cart-section-container')?.addEventListener('click', () => openDrawer('cart'));
  document.querySelector('.notifications-section-container')?.addEventListener('click', () => openDrawer('notifications'));
  document.querySelector('.user-section-container')?.addEventListener('click', () => openDrawer('user'));

  // Detect active page and bind its interactive controls
  const current = detectCurrentPage();
  state.currentView = current.view;
  updateSidebarActiveState(current.file);
  renderCurrentView();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', window.MealMaker.initApp);
} else {
  window.MealMaker.initApp();
}
