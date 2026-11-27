/* ==========================================================================
   js/sandwichBuilder.js - 3D Sandwich Stack Engine & Builder Controls
   ========================================================================== */

window.MealMaker = window.MealMaker || {};

// Static 3D Sandwich HTML used in Menu & Home cards
window.MealMaker.buildStaticSandwichHTML = function buildStaticSandwichHTML(layersList, sizePx = 200) {
  let inner = '<div class="layer shadow"></div><div class="layer bread-bottom"></div>';
  layersList.forEach((cls) => {
    if (cls === 'tomato') {
      inner += '<div class="layer tomato t1"></div><div class="layer tomato t2"></div>';
    } else if (cls === 'pickles') {
      inner += '<div class="layer pickles p1"></div><div class="layer pickles p2"></div>';
    } else {
      inner += `<div class="layer ${cls}"></div>`;
    }
  });
  inner += '<div class="layer bread-top"></div>';
  return `
    <div class="sandwich-container">
      <div class="sandwich" style="height: ${sizePx}px; width: ${sizePx}px;">
        ${inner}
      </div>
    </div>
  `;
};

// Rotation presets so the user can inspect the inside layers clearly
const ANGLE_TRANSFORMS = {
  open: 'rotateX(72deg) rotateZ(-35deg)',    // More vertical tilt & side rotation to see inside layers
  side: 'rotateX(78deg) rotateZ(-22deg)',    // Deep side profile inspection
  classic: 'rotateX(60deg) rotateZ(-45deg)'  // Classic isometric angle
};

// Dynamic 3D stack with calculated translateZ heights and auto-expanding stage box
window.MealMaker.buildDynamic3DSandwichData = function buildDynamic3DSandwichData() {
  const { state, INGREDIENTS_CATALOG } = window.MealMaker;

  const activeBread = INGREDIENTS_CATALOG.find(
    (ing) => ing.category === 'bread' && (state.builderCounts[ing.id] || 0) > 0
  ) || INGREDIENTS_CATALOG[0];

  const breadVariant = activeBread.cssClass === 'classic' ? '' : activeBread.cssClass;

  // Gather all non-bread selected ingredients sorted from bottom to top (lettuce first, then proteins, cheese, veggies, sauces)
  const expandedLayers = [];
  const sortedCatalog = [...INGREDIENTS_CATALOG]
    .filter((ing) => ing.category !== 'bread')
    .sort((a, b) => a.stackOrder - b.stackOrder);

  sortedCatalog.forEach((ing) => {
    const count = state.builderCounts[ing.id] || 0;
    for (let i = 0; i < count; i++) {
      expandedLayers.push(ing);
    }
  });

  // Generous vertical spacing in Z so every layer inside the sandwich is clearly visible
  let currentZ = 10;
  let layersMarkup = `
    <div class="layer shadow"></div>
    <div class="layer bread-bottom ${breadVariant}" style="transform: translateZ(0px);"></div>
  `;

  expandedLayers.forEach((ing) => {
    const z = currentZ;
    if (ing.isPair) {
      layersMarkup += `
        <div class="layer ${ing.cssClass} ${ing.isPair[0]}" style="transform: translateZ(${z}px);"></div>
        <div class="layer ${ing.cssClass} ${ing.isPair[1]}" style="transform: translateZ(${z}px);"></div>
      `;
    } else if (ing.cssClass.includes('cheese')) {
      layersMarkup += `
        <div class="layer ${ing.cssClass}" style="transform: translateZ(${z}px) rotateZ(45deg);"></div>
      `;
    } else {
      layersMarkup += `
        <div class="layer ${ing.cssClass}" style="transform: translateZ(${z}px);"></div>
      `;
    }
    currentZ += ing.zHeight;
  });

  const topBreadZ = Math.max(24, currentZ + 6);
  layersMarkup += `
    <div class="layer bread-top ${breadVariant}" style="transform: translateZ(${topBreadZ}px);"></div>
  `;

  // Dynamically grow the stage height and top offset as the sandwich gets taller
  const extraHeight = Math.max(0, topBreadZ - 45);
  const boxMinHeight = 310 + Math.round(extraHeight * 1.15);
  const topOffsetPadding = Math.round(extraHeight * 0.85);
  const transformStyle = ANGLE_TRANSFORMS[state.builderAngle] || ANGLE_TRANSFORMS.open;

  const html = `
    <div class="sandwich builder-sandwich" style="height: 240px; width: 240px; transform: ${transformStyle};">
      ${layersMarkup}
    </div>
  `;

  return { html, boxMinHeight, topOffsetPadding, topBreadZ };
};

window.MealMaker.loadPresetIntoBuilder = function loadPresetIntoBuilder(presetId) {
  const { state, MENU_SANDWICHES, saveState, showToast } = window.MealMaker;
  const preset = MENU_SANDWICHES.find((s) => s.id === presetId);
  if (!preset) return;
  state.builderCounts = { ...preset.recipe };
  state.builderCustomName = `${preset.name} (Custom)`;
  saveState();
  showToast(`Loaded ${preset.name} layers!`);
};

window.MealMaker.computeBuilderSummary = function computeBuilderSummary() {
  const { state, INGREDIENTS_CATALOG } = window.MealMaker;
  let total = 0;
  const lines = [];

  INGREDIENTS_CATALOG.forEach((ing) => {
    const qty = state.builderCounts[ing.id] || 0;
    if (qty > 0) {
      const sub = qty * ing.price;
      total += sub;
      lines.push({ ...ing, qty, sub });
    }
  });

  return { total, lines };
};

window.MealMaker.adjustIngredient = function adjustIngredient(ingId, delta) {
  const { state, INGREDIENTS_CATALOG, saveState, renderBuilderView } = window.MealMaker;
  const ing = INGREDIENTS_CATALOG.find((i) => i.id === ingId);
  if (!ing) return;

  if (ing.singleSelect) {
    INGREDIENTS_CATALOG.filter((i) => i.category === ing.category).forEach((b) => {
      state.builderCounts[b.id] = 0;
    });
    state.builderCounts[ing.id] = 1;
  } else {
    const current = state.builderCounts[ing.id] || 0;
    const next = Math.max(0, Math.min(4, current + delta));
    state.builderCounts[ing.id] = next;
  }

  saveState();
  renderBuilderView();
};

window.MealMaker.renderBuilderView = function renderBuilderView() {
  const {
    state,
    INGREDIENTS_CATALOG,
    MENU_SANDWICHES,
    formatDHS,
    computeBuilderSummary,
    buildDynamic3DSandwichData,
    loadPresetIntoBuilder,
    adjustIngredient,
    addToCart,
    showToast
  } = window.MealMaker;

  const main = document.querySelector('main');
  if (!main) return;

  const { total, lines } = computeBuilderSummary();
  const stageData = buildDynamic3DSandwichData();

  const categories = [
    { key: 'bread', label: '1. Bread' },
    { key: 'proteins', label: '2. Proteins' },
    { key: 'cheeses', label: '3. Cheeses' },
    { key: 'veggies', label: '4. Vegetables' },
    { key: 'extras', label: '5. Sauces & Extras' }
  ];

  const activeIngs = INGREDIENTS_CATALOG.filter((i) => i.category === state.builderCategory);

  const ingCardsHTML = activeIngs.map((ing) => {
    const qty = state.builderCounts[ing.id] || 0;
    const isSelected = qty > 0;
    return `
      <div class="ing-card ${isSelected ? 'selected' : ''}">
        <div class="ing-meta">
          <span class="ing-name">${ing.name}</span>
          <span class="ing-price">+${formatDHS(ing.price)} DHS</span>
        </div>
        <div class="ing-controls">
          ${ing.singleSelect
            ? `<button class="qty-btn" style="width:auto; border-radius:14px; padding:0 12px; font-size:15px;" data-ing-select="${ing.id}">
                 ${isSelected ? 'Selected' : 'Choose'}
               </button>`
            : `<button class="qty-btn" data-ing-minus="${ing.id}">-</button>
               <span class="qty-val">${qty}</span>
               <button class="qty-btn" data-ing-plus="${ing.id}">+</button>`
          }
        </div>
      </div>
    `;
  }).join('');

  const ticketLinesHTML = lines.map((line) => `
    <div class="ticket-line">
      <span>${line.qty}x ${line.name}</span>
      <div style="display:flex; align-items:center; gap:8px;">
        <span>${formatDHS(line.sub)} DHS</span>
        ${line.singleSelect ? '' : `<button class="ticket-line-remove" data-ing-clear="${line.id}" title="Remove layer">&times;</button>`}
      </div>
    </div>
  `).join('');

  const bottomTrayPills = lines.map((line) => `
    <div class="tray-pill" data-ing-clear="${line.id}" title="Click to remove ${line.name}">
      <span>${line.qty}x ${line.name}</span>
      ${line.singleSelect ? '' : '<span>&times;</span>'}
    </div>
  `).join('');

  main.innerHTML = `
    <div class="builder-wrapper">
      <!-- Column 1: Ingredient Picker -->
      <div class="builder-controls-panel">
        <div class="builder-header-row">
          <h2 class="builder-title">Make Your Sandwich</h2>
        </div>

        <div class="preset-strip">
          <span style="color: var(--accent-color); font-size: 16px; align-self: center;">Load Base:</span>
          ${MENU_SANDWICHES.map((p) => `
            <button class="preset-chip" data-load-preset="${p.id}">${p.name.replace('Sandwich ', '')}</button>
          `).join('')}
        </div>

        <div class="category-tabs">
          ${categories.map((cat) => `
            <button class="cat-tab ${state.builderCategory === cat.key ? 'active' : ''}" data-cat-tab="${cat.key}">
              ${cat.label}
            </button>
          `).join('')}
        </div>

        <div class="ingredients-grid">
          ${ingCardsHTML}
        </div>
      </div>

      <!-- Column 2: Auto-Flexing Live 3D Isometric Preview -->
      <div class="builder-stage-panel">
        <div class="stage-sandwich-box" style="min-height: ${stageData.boxMinHeight}px; padding-top: ${stageData.topOffsetPadding}px;">
          ${stageData.html}
        </div>
        <div>
          <div class="stage-angle-controls">
            <span style="color: var(--accent-color); font-size: 14px;">View Angle:</span>
            <button class="angle-chip ${state.builderAngle === 'open' ? 'active' : ''}" data-angle="open">Inside View</button>
            <button class="angle-chip ${state.builderAngle === 'side' ? 'active' : ''}" data-angle="side">Side Profile</button>
            <button class="angle-chip ${state.builderAngle === 'classic' ? 'active' : ''}" data-angle="classic">Top Isometric</button>
          </div>
          <div class="stage-caption" style="text-align: center;">
            3D Live Preview (${lines.reduce((acc, l) => acc + l.qty, 0)} layers stacked)
          </div>
        </div>
      </div>

      <!-- Column 3: Live Pricing & Summary Ticket -->
      <div class="ticket-panel">
        <h3 class="ticket-title">Your Recipe</h3>
        <input
          type="text"
          class="custom-name-input"
          id="custom-sandwich-name"
          placeholder="Name your sandwich (e.g. My Royal Gambo)"
          value="${state.builderCustomName}"
        >
        <div class="ticket-list">
          ${ticketLinesHTML}
        </div>
        <div class="ticket-total-row">
          <span class="ticket-total-label">Total</span>
          <span class="ticket-total-price">${formatDHS(total)} <span style="font-size:20px;">DHS</span></span>
        </div>
        <div class="ticket-actions">
          <button class="btn-primary-action" id="builder-add-cart-btn">
            Add to Cart &bull; ${formatDHS(total)} DHS
          </button>
          <div class="btn-secondary-row">
            <button class="btn-outline-action" id="builder-reset-btn">Reset Layers</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Ingredient Bar (.ingredients existing container) -->
    <div class="ingredients">
      <span class="tray-label">Active Layers:</span>
      ${bottomTrayPills}
    </div>
  `;

  // Category switch
  main.querySelectorAll('[data-cat-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.builderCategory = tab.dataset.catTab;
      renderBuilderView();
    });
  });

  // View angle switch
  main.querySelectorAll('[data-angle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.builderAngle = btn.dataset.angle;
      renderBuilderView();
    });
  });

  // Preset loaders
  main.querySelectorAll('[data-load-preset]').forEach((chip) => {
    chip.addEventListener('click', () => {
      loadPresetIntoBuilder(chip.dataset.loadPreset);
      renderBuilderView();
    });
  });

  // Ingredient buttons
  main.querySelectorAll('[data-ing-select]').forEach((btn) => {
    btn.addEventListener('click', () => adjustIngredient(btn.dataset.ingSelect, 1));
  });
  main.querySelectorAll('[data-ing-plus]').forEach((btn) => {
    btn.addEventListener('click', () => adjustIngredient(btn.dataset.ingPlus, 1));
  });
  main.querySelectorAll('[data-ing-minus]').forEach((btn) => {
    btn.addEventListener('click', () => adjustIngredient(btn.dataset.ingMinus, -1));
  });
  main.querySelectorAll('[data-ing-clear]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.ingClear;
      const ing = INGREDIENTS_CATALOG.find((i) => i.id === id);
      if (ing && !ing.singleSelect) {
        state.builderCounts[id] = 0;
        renderBuilderView();
      }
    });
  });

  // Custom sandwich name
  const nameInput = document.getElementById('custom-sandwich-name');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      state.builderCustomName = e.target.value;
    });
  }

  // Reset button
  document.getElementById('builder-reset-btn')?.addEventListener('click', () => {
    state.builderCounts = { 'bread-classic': 1, 'lettuce': 1 };
    state.builderCustomName = '';
    renderBuilderView();
    showToast('Sandwich reset to base bread & lettuce');
  });

  // Add custom sandwich to cart
  document.getElementById('builder-add-cart-btn')?.addEventListener('click', () => {
    const customTitle = (state.builderCustomName || '').trim() || 'Custom Built Sandwich';
    const summaryText = lines.map((l) => `${l.qty}x ${l.name}`).join(', ');
    addToCart({
      id: 'custom-' + Date.now(),
      name: customTitle,
      details: summaryText,
      price: total,
      qty: 1
    });
  });
};
