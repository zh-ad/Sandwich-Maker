/* ==========================================================================
   js/cart.js - Cart Drawer, Notifications, Order History & Toast Alerts
   ========================================================================== */

window.MealMaker = window.MealMaker || {};

let toastTimer = null;

window.MealMaker.showToast = function showToast(message) {
  let toast = document.getElementById('meal-maker-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'meal-maker-toast';
    toast.className = 'toast-banner';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
};

window.MealMaker.updateHeaderBadges = function updateHeaderBadges() {
  const { state } = window.MealMaker;
  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const countEl = document.querySelector('.articles-count');
  if (countEl) countEl.textContent = totalCount;

  const notifEl = document.querySelector('.notifications-count');
  if (notifEl) notifEl.textContent = state.notifications.length;
};

window.MealMaker.addToCart = function addToCart(item) {
  const { state, saveState, updateHeaderBadges, showToast } = window.MealMaker;
  const existing = state.cart.find((c) => c.id === item.id && c.details === item.details);
  if (existing) {
    existing.qty += item.qty || 1;
  } else {
    state.cart.push({
      id: item.id,
      name: item.name,
      details: item.details || '',
      price: Number(item.price),
      qty: item.qty || 1
    });
  }
  saveState();
  updateHeaderBadges();
  showToast(`${item.name} added to cart!`);
};

window.MealMaker.updateCartQty = function updateCartQty(index, delta) {
  const { state, saveState, updateHeaderBadges, renderDrawerContent } = window.MealMaker;
  const item = state.cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart.splice(index, 1);
  }
  saveState();
  updateHeaderBadges();
  renderDrawerContent('cart');
};

window.MealMaker.toggleFavourite = function toggleFavourite(itemId) {
  const { state, saveState, showToast, renderCurrentView } = window.MealMaker;
  const idx = state.favourites.indexOf(itemId);
  if (idx > -1) {
    state.favourites.splice(idx, 1);
    showToast('Removed from My Favourites');
  } else {
    state.favourites.push(itemId);
    showToast('Added to My Favourites!');
  }
  saveState();
  if (typeof renderCurrentView === 'function') {
    renderCurrentView();
  }
};

function ensureDrawerContainer() {
  let backdrop = document.getElementById('app-drawer-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'app-drawer-backdrop';
    backdrop.className = 'drawer-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove('open');
      }
    });
    document.body.appendChild(backdrop);
  }
  return backdrop;
}

window.MealMaker.openDrawer = function openDrawer(mode) {
  const backdrop = ensureDrawerContainer();
  backdrop.classList.add('open');
  window.MealMaker.renderDrawerContent(mode);
};

window.MealMaker.renderDrawerContent = function renderDrawerContent(mode) {
  const { state, formatDHS, updateCartQty, saveState, updateHeaderBadges, showToast } = window.MealMaker;
  const backdrop = ensureDrawerContainer();

  if (mode === 'cart') {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const delivery = subtotal > 0 ? 10.00 : 0;
    const grandTotal = subtotal + delivery;

    const itemsHTML = state.cart.length > 0
      ? state.cart.map((item, idx) => `
          <div class="cart-row">
            <div class="cart-row-info">
              <span class="cart-row-title">${item.name}</span>
              <span class="cart-row-sub">${item.details}</span>
              <span class="cart-row-price">${formatDHS(item.price * item.qty)} DHS</span>
            </div>
            <div class="cart-row-controls">
              <button class="qty-btn" data-cart-minus="${idx}">-</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" data-cart-plus="${idx}">+</button>
            </div>
          </div>
        `).join('')
      : `<div class="cart-row"><span class="cart-row-title">Your cart is empty!</span></div>`;

    backdrop.innerHTML = `
      <div class="drawer-card">
        <div class="drawer-header">
          <span class="drawer-title">Your Meal Cart</span>
          <button class="drawer-close" id="drawer-close-btn">&times;</button>
        </div>
        <div class="drawer-body">
          ${itemsHTML}
        </div>
        <div class="drawer-footer">
          <div class="drawer-summary-line">
            <span>Subtotal</span>
            <span>${formatDHS(subtotal)} DHS</span>
          </div>
          <div class="drawer-summary-line">
            <span>Delivery</span>
            <span>${formatDHS(delivery)} DHS</span>
          </div>
          <div class="drawer-summary-total">
            <span>Total</span>
            <span>${formatDHS(grandTotal)} DHS</span>
          </div>
          ${state.cart.length > 0 ? `
            <button class="btn-primary-action" id="cart-checkout-btn">Confirm Order</button>
            <button class="btn-outline-action" id="cart-clear-btn">Empty Cart</button>
          ` : ''}
        </div>
      </div>
    `;

    backdrop.querySelectorAll('[data-cart-minus]').forEach((btn) => {
      btn.addEventListener('click', () => updateCartQty(Number(btn.dataset.cartMinus), -1));
    });
    backdrop.querySelectorAll('[data-cart-plus]').forEach((btn) => {
      btn.addEventListener('click', () => updateCartQty(Number(btn.dataset.cartPlus), 1));
    });

    document.getElementById('cart-clear-btn')?.addEventListener('click', () => {
      state.cart = [];
      saveState();
      updateHeaderBadges();
      renderDrawerContent('cart');
    });

    document.getElementById('cart-checkout-btn')?.addEventListener('click', () => {
      const orderNum = Math.floor(100 + Math.random() * 900);
      const orderRecord = {
        id: `#MM-${orderNum}`,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        total: grandTotal,
        items: state.cart.map((c) => `${c.qty}x ${c.name}`).join(', ')
      };
      state.orders.unshift(orderRecord);
      state.notifications.unshift({
        id: Date.now(),
        text: `Order ${orderRecord.id} confirmed (${formatDHS(grandTotal)} DHS) — preparing in kitchen!`
      });
      state.cart = [];
      saveState();
      updateHeaderBadges();
      showToast(`Order ${orderRecord.id} confirmed!`);
      renderDrawerContent('user');
    });
  } else if (mode === 'notifications') {
    const listHTML = state.notifications.length > 0
      ? state.notifications.map((n) => `
          <div class="cart-row">
            <div class="cart-row-info">
              <span class="cart-row-title" style="font-size:16px;">${n.text}</span>
            </div>
          </div>
        `).join('')
      : `<div class="cart-row"><span class="cart-row-title">No new notifications</span></div>`;

    backdrop.innerHTML = `
      <div class="drawer-card">
        <div class="drawer-header">
          <span class="drawer-title">Notifications</span>
          <button class="drawer-close" id="drawer-close-btn">&times;</button>
        </div>
        <div class="drawer-body">
          ${listHTML}
        </div>
        ${state.notifications.length > 0 ? `
          <div class="drawer-footer">
            <button class="btn-outline-action" id="notif-clear-btn">Clear All</button>
          </div>
        ` : ''}
      </div>
    `;

    document.getElementById('notif-clear-btn')?.addEventListener('click', () => {
      state.notifications = [];
      saveState();
      updateHeaderBadges();
      renderDrawerContent('notifications');
    });
  } else if (mode === 'user') {
    const ordersHTML = state.orders.length > 0
      ? state.orders.map((o) => `
          <div class="cart-row">
            <div class="cart-row-info">
              <span class="cart-row-title">${o.id} &bull; ${o.date}</span>
              <span class="cart-row-sub">${o.items}</span>
              <span class="cart-row-price">${formatDHS(o.total)} DHS</span>
            </div>
          </div>
        `).join('')
      : `<div class="cart-row"><span class="cart-row-title">No recent orders yet.</span></div>`;

    backdrop.innerHTML = `
      <div class="drawer-card">
        <div class="drawer-header">
          <span class="drawer-title">My Orders</span>
          <button class="drawer-close" id="drawer-close-btn">&times;</button>
        </div>
        <div class="drawer-body">
          ${ordersHTML}
        </div>
      </div>
    `;
  }

  document.getElementById('drawer-close-btn')?.addEventListener('click', () => {
    backdrop.classList.remove('open');
  });
};
