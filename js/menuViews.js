/* ==========================================================================
   js/menuViews.js - Home, Our Menu, My Favourites, Supplements, Drinks & Desserts
   ========================================================================== */

window.MealMaker = window.MealMaker || {};

function getMainElement() {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    main.id = 'content-area';
    document.body.appendChild(main);
  }
  return main;
}

window.MealMaker.renderHomeView = function renderHomeView() {
  const { MENU_SANDWICHES, addToCart, loadPresetIntoBuilder, navigateTo } = window.MealMaker;
  const main = getMainElement();
  main.innerHTML = `
    <div class="ad-container" style="cursor: pointer;" id="home-promo-banner" title="Click to customize or add Sandwich GAMBO!">
      <div class="advertising">
        Sandwich <strong>GAMBO</strong>! <br> New PROMOTION % <br> <strong>Check it NOW!</strong> 
        <div class="ad-price">
          <span style="text-decoration: line-through;">69,99</span> 54,99 <span style="font-size: 30px;">DHS</span>
        </div>
        <div class="ad-cta-row" style="margin-top: 14px; display: flex; gap: 14px; flex-wrap: wrap;">
          <button class="btn-primary-action" id="promo-order-btn" style="font-size: 20px; padding: 8px 26px;">
            + Add Gambo to Cart
          </button>
          <button class="btn-outline-action" id="promo-customize-btn" style="font-size: 18px; padding: 8px 22px; flex: 0 0 auto;">
            Customize in Builder
          </button>
        </div>
      </div>
      <div class="sandwich-container">
        <div class="sandwich" style="height: 260px; width: 260px;">
          <div class="layer shadow"></div>
          <div class="layer bread-bottom"></div>
          <div class="layer lettuce"></div>
          <div class="layer minced-meat"></div>
          <div class="layer cheese"></div>
          <div class="layer tomato t1"></div>
          <div class="layer tomato t2"></div>
          <div class="layer bread-top"></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('promo-order-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const gambo = MENU_SANDWICHES[0];
    addToCart({ id: gambo.id, name: gambo.name, details: gambo.description, price: gambo.price });
  });

  document.getElementById('promo-customize-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    loadPresetIntoBuilder('sandwich-gambo');
    navigateTo('pages/makeSandwich.html');
  });

  document.getElementById('home-promo-banner')?.addEventListener('click', () => {
    navigateTo('pages/ourMenu.html');
  });
};

window.MealMaker.buildSandwichCardHTML = function buildSandwichCardHTML(item) {
  const { state, getAssetPrefix, formatDHS, buildStaticSandwichHTML } = window.MealMaker;
  const prefix = getAssetPrefix();
  const isFav = state.favourites.includes(item.id);
  const favClass = isFav ? 'is-fav' : '';
  const priceHTML = item.oldPrice
    ? `<span style="text-decoration: line-through;">${formatDHS(item.oldPrice)}</span> ${formatDHS(item.price)} <span style="font-size: 20px;">DHS</span>`
    : `${formatDHS(item.price)} <span style="font-size: 20px;">DHS</span>`;

  return `
    <div class="product-container" data-product-id="${item.id}">
      <div class="product-top-section">
        <div class="product-picture">
          ${buildStaticSandwichHTML(item.layers, 200)}
        </div>
        <img src="${prefix}icons/add-to-favourites.svg" class="add-to-favourite-icon ${favClass}" data-fav-toggle="${item.id}" title="Toggle Favourite">
        <img src="${prefix}icons/add-to-favourite-active.svg" class="add-to-favourite-icon-active ${favClass}" data-fav-toggle="${item.id}" title="Toggle Favourite">
      </div>

      <div class="product-info">
        <div class="product-name">${item.name}</div>
        <div class="product-description">
          <strong>Ingredients:</strong> ${item.description}
        </div>
        <div class="product-price">
          ${priceHTML}
        </div>
      </div>

      <div class="product-Container-actions">
        <div class="add-to-cart" data-add-menu="${item.id}">
          Add to cart
        </div>
        <div class="customize-btn" data-customize-menu="${item.id}">
          Customize layers
        </div>
      </div>
    </div>
  `;
};

function bindMenuCardEvents(container) {
  const { MENU_SANDWICHES, addToCart, loadPresetIntoBuilder, navigateTo, toggleFavourite } = window.MealMaker;

  container.querySelectorAll('[data-add-menu]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = MENU_SANDWICHES.find((s) => s.id === btn.dataset.addMenu);
      if (item) {
        addToCart({ id: item.id, name: item.name, details: item.description, price: item.price });
      }
    });
  });

  container.querySelectorAll('[data-customize-menu]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      loadPresetIntoBuilder(btn.dataset.customizeMenu);
      navigateTo('pages/makeSandwich.html');
    });
  });

  container.querySelectorAll('[data-fav-toggle]').forEach((icon) => {
    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavourite(icon.dataset.favToggle);
    });
  });
}

window.MealMaker.renderMenuView = function renderMenuView() {
  const { state, MENU_SANDWICHES, buildSandwichCardHTML } = window.MealMaker;
  const main = getMainElement();

  const filtered = MENU_SANDWICHES.filter((item) => {
    const matchesFilter = state.menuFilter === 'all' || item.tag === state.menuFilter;
    const query = state.menuSearch.trim().toLowerCase();
    const matchesSearch = !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  main.innerHTML = `
    <div class="menu-page-wrap">
      <div class="menu-toolbar">
        <div class="menu-toolbar-title">Our Signature Sandwiches</div>
        <div class="menu-filter-group">
          <button class="menu-filter-btn ${state.menuFilter === 'all' ? 'active' : ''}" data-filter="all">All</button>
          <button class="menu-filter-btn ${state.menuFilter === 'meat' ? 'active' : ''}" data-filter="meat">Beef &amp; Deli</button>
          <button class="menu-filter-btn ${state.menuFilter === 'chicken' ? 'active' : ''}" data-filter="chicken">Chicken</button>
          <button class="menu-filter-btn ${state.menuFilter === 'seafood' ? 'active' : ''}" data-filter="seafood">Tuna</button>
          <button class="menu-filter-btn ${state.menuFilter === 'veggie' ? 'active' : ''}" data-filter="veggie">Veggie</button>
        </div>
        <input type="text" class="menu-search-input" id="menu-search-box" placeholder="Search ingredient or sandwich..." value="${state.menuSearch}">
      </div>

      <div class="menu">
        ${filtered.length > 0
          ? filtered.map(buildSandwichCardHTML).join('')
          : `<div class="product-container" style="grid-column: 1 / -1; padding: 40px;">
               <div class="product-name">No sandwich matches "${state.menuSearch}"</div>
             </div>`
        }
      </div>
    </div>
  `;

  bindMenuCardEvents(main);

  const searchInput = document.getElementById('menu-search-box');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.menuSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderMenuView();
      const restored = document.getElementById('menu-search-box');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    });
  }

  main.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.menuFilter = btn.dataset.filter;
      renderMenuView();
    });
  });
};

window.MealMaker.renderFavouritesView = function renderFavouritesView() {
  const { state, MENU_SANDWICHES, EXTRA_SECTIONS, getAssetPrefix, formatDHS, buildSandwichCardHTML, addToCart, navigateTo } = window.MealMaker;
  const main = getMainElement();
  const prefix = getAssetPrefix();

  const favSandwiches = MENU_SANDWICHES.filter((item) => state.favourites.includes(item.id));
  const allExtras = [
    ...EXTRA_SECTIONS.supplement.items,
    ...EXTRA_SECTIONS.drink.items,
    ...EXTRA_SECTIONS.desserts.items
  ];
  const favExtras = allExtras.filter((item) => state.favourites.includes(item.id));
  const totalFavs = favSandwiches.length + favExtras.length;

  const extraCardsHTML = favExtras.map((item) => `
    <div class="product-container">
      <div class="product-top-section">
        <div class="product-picture">
          <div class="extra-product-img-wrap">
            <img src="${prefix}${item.image}" alt="${item.name}" class="extra-product-img">
          </div>
        </div>
        <img src="${prefix}icons/add-to-favourites.svg" class="add-to-favourite-icon is-fav" data-fav-toggle="${item.id}" title="Toggle Favourite">
        <img src="${prefix}icons/add-to-favourite-active.svg" class="add-to-favourite-icon-active is-fav" data-fav-toggle="${item.id}" title="Toggle Favourite">
      </div>
      <div class="product-info">
        <div class="product-name">${item.name}</div>
        <div class="product-description">${item.description}</div>
        <div class="product-price">${formatDHS(item.price)} <span style="font-size: 20px;">DHS</span></div>
      </div>
      <div class="add-to-cart" data-add-extra="${item.id}">
        Add to cart
      </div>
    </div>
  `).join('');

  main.innerHTML = `
    <div class="menu-page-wrap">
      <div class="menu-toolbar">
        <div class="menu-toolbar-title">My Favourites (${totalFavs})</div>
        <button class="menu-filter-btn" id="fav-explore-btn">Browse Full Menu</button>
      </div>
      <div class="menu">
        ${totalFavs > 0
          ? favSandwiches.map(buildSandwichCardHTML).join('') + extraCardsHTML
          : `<div class="product-container" style="grid-column: 1 / -1; padding: 45px;">
               <div class="product-name">No favourites saved yet!</div>
               <div class="product-description">Click the heart icon on any product to save it here.</div>
               <div class="add-to-cart" id="fav-empty-cta">Go to Our Menu</div>
             </div>`
        }
      </div>
    </div>
  `;

  bindMenuCardEvents(main);
  main.querySelectorAll('[data-add-extra]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = allExtras.find((i) => i.id === btn.dataset.addExtra);
      if (found) {
        addToCart({ id: found.id, name: found.name, details: found.description, price: found.price });
      }
    });
  });
  document.getElementById('fav-explore-btn')?.addEventListener('click', () => navigateTo('pages/ourMenu.html'));
  document.getElementById('fav-empty-cta')?.addEventListener('click', () => navigateTo('pages/ourMenu.html'));
};

window.MealMaker.renderExtraSectionView = function renderExtraSectionView(sectionKey) {
  const { state, EXTRA_SECTIONS, getAssetPrefix, formatDHS, addToCart, toggleFavourite } = window.MealMaker;
  const main = getMainElement();
  const section = EXTRA_SECTIONS[sectionKey];
  if (!section) return;
  const prefix = getAssetPrefix();

  const cardsHTML = section.items.map((item) => {
    const isFav = state.favourites.includes(item.id);
    const favClass = isFav ? 'is-fav' : '';
    return `
    <div class="product-container">
      <div class="product-top-section">
        <div class="product-picture">
          <div class="extra-product-img-wrap">
            <img src="${prefix}${item.image}" alt="${item.name}" class="extra-product-img">
          </div>
        </div>
        <img src="${prefix}icons/add-to-favourites.svg" class="add-to-favourite-icon ${favClass}" data-fav-toggle="${item.id}" title="Toggle Favourite">
        <img src="${prefix}icons/add-to-favourite-active.svg" class="add-to-favourite-icon-active ${favClass}" data-fav-toggle="${item.id}" title="Toggle Favourite">
      </div>
      <div class="product-info">
        <div class="product-name">${item.name}</div>
        <div class="product-description">${item.description}</div>
        <div class="product-price">${formatDHS(item.price)} <span style="font-size: 20px;">DHS</span></div>
      </div>
      <div class="add-to-cart" data-add-extra="${item.id}">
        Add to cart
      </div>
    </div>
  `;
  }).join('');

  main.innerHTML = `
    <div class="menu-page-wrap">
      <div class="menu-toolbar">
        <div class="menu-toolbar-title">${section.title}</div>
      </div>
      <div class="menu">
        ${cardsHTML}
      </div>
    </div>
  `;

  main.querySelectorAll('[data-add-extra]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = section.items.find((i) => i.id === btn.dataset.addExtra);
      if (found) {
        addToCart({ id: found.id, name: found.name, details: found.description, price: found.price });
      }
    });
  });

  main.querySelectorAll('[data-fav-toggle]').forEach((icon) => {
    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavourite(icon.dataset.favToggle);
    });
  });
};
