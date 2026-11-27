/* ==========================================================================
   js/state.js - Application State & localStorage Persistence
   ========================================================================== */

window.MealMaker = window.MealMaker || {};

const STORAGE_KEYS = {
  CART: 'mealMaker_cart_v1',
  FAVS: 'mealMaker_favs_v1',
  ORDERS: 'mealMaker_orders_v1',
  NOTIFS: 'mealMaker_notifs_v1',
  BUILDER: 'mealMaker_builder_v1'
};

window.MealMaker.state = {
  currentView: 'home',
  menuSearch: '',
  menuFilter: 'all',
  builderCategory: 'proteins',
  builderCustomName: '',
  // Tilt presets for the 3D builder sandwich so you can see inside layers clearly
  builderAngle: 'open', // 'classic' | 'open' | 'side'
  builderCounts: {
    'bread-classic': 1,
    'lettuce': 1,
    'minced-meat': 1,
    'cheese': 1,
    'tomato': 1
  },
  cart: [],
  favourites: [],
  orders: [],
  notifications: []
};

window.MealMaker.loadState = function loadState() {
  const state = window.MealMaker.state;
  try {
    const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
    if (savedCart) {
      state.cart = JSON.parse(savedCart);
    } else {
      state.cart = [
        { id: 'sandwich-gambo', name: 'Sandwich Gambo', details: 'minced meat, cheese, lettuce, tomato', price: 54.99, qty: 1 }
      ];
    }

    const savedFavs = localStorage.getItem(STORAGE_KEYS.FAVS);
    state.favourites = savedFavs ? JSON.parse(savedFavs) : ['sandwich-gambo'];

    const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
    state.orders = savedOrders ? JSON.parse(savedOrders) : [];

    const savedNotifs = localStorage.getItem(STORAGE_KEYS.NOTIFS);
    state.notifications = savedNotifs ? JSON.parse(savedNotifs) : [
      { id: 1, text: 'PROMO: Sandwich GAMBO at 54,99 DHS instead of 69,99 DHS!' },
      { id: 2, text: 'Welcome to MEAL Maker — build your own 3D sandwich!' }
    ];

    const savedBuilder = localStorage.getItem(STORAGE_KEYS.BUILDER);
    if (savedBuilder) {
      const parsed = JSON.parse(savedBuilder);
      if (parsed.builderCounts) state.builderCounts = parsed.builderCounts;
      if (typeof parsed.builderCustomName === 'string') state.builderCustomName = parsed.builderCustomName;
      if (parsed.builderAngle) state.builderAngle = parsed.builderAngle;
    }
  } catch (e) {
    console.warn('Could not read localStorage:', e);
  }
};

window.MealMaker.saveState = function saveState() {
  const state = window.MealMaker.state;
  try {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(state.cart));
    localStorage.setItem(STORAGE_KEYS.FAVS, JSON.stringify(state.favourites));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders));
    localStorage.setItem(STORAGE_KEYS.NOTIFS, JSON.stringify(state.notifications));
    localStorage.setItem(STORAGE_KEYS.BUILDER, JSON.stringify({
      builderCounts: state.builderCounts,
      builderCustomName: state.builderCustomName,
      builderAngle: state.builderAngle
    }));
  } catch (e) {
    console.warn('Could not write localStorage:', e);
  }
};
