/* ==========================================================================
   js/catalog.js - Ingredients, Preset Sandwiches & Extra Menu Sections
   ========================================================================== */

window.MealMaker = window.MealMaker || {};

// Format number as Moroccan Dirham (e.g., 54,99)
window.MealMaker.formatDHS = function formatDHS(amount) {
  return Number(amount).toFixed(2).replace('.', ',');
};

window.MealMaker.getAssetPrefix = function getAssetPrefix() {
  return window.location.pathname.includes('/pages/') ? '../' : '';
};

// Catalog of ingredients for the 3D Sandwich Builder
// stackOrder controls the bottom-to-top Z position inside .sandwich
window.MealMaker.INGREDIENTS_CATALOG = [
  // Breads (stackOrder 0 = base & top)
  { id: 'bread-classic', name: 'Classic White Bread', category: 'bread', price: 6.00, cssClass: 'classic', stackOrder: 0, zHeight: 8, singleSelect: true },
  { id: 'bread-wheat', name: 'Whole Wheat Bread', category: 'bread', price: 7.50, cssClass: 'wheat', stackOrder: 0, zHeight: 8, singleSelect: true },
  { id: 'bread-brioche', name: 'Toasted Brioche Bun', category: 'bread', price: 9.00, cssClass: 'brioche', stackOrder: 0, zHeight: 8, singleSelect: true },

  // Greens (stackOrder 1 = directly above bottom bread, under principal layer)
  { id: 'lettuce', name: 'Crisp Lettuce', category: 'veggies', price: 3.00, cssClass: 'lettuce', stackOrder: 1, zHeight: 10 },

  // Principal Proteins (stackOrder 2)
  { id: 'minced-meat', name: 'Minced Beef Patty', category: 'proteins', price: 22.00, cssClass: 'minced-meat', stackOrder: 2, zHeight: 14 },
  { id: 'chicken', name: 'Grilled Chicken', category: 'proteins', price: 18.00, cssClass: 'chicken', stackOrder: 2, zHeight: 13 },
  { id: 'charcuterie', name: 'Smoked Deli Ham', category: 'proteins', price: 12.00, cssClass: 'charcuterie', stackOrder: 2, zHeight: 11 },
  { id: 'sausage', name: 'Grilled Sausage', category: 'proteins', price: 15.00, cssClass: 'sausage', stackOrder: 2, zHeight: 12 },
  { id: 'thon', name: 'Flaked Tuna', category: 'proteins', price: 10.00, cssClass: 'thon', stackOrder: 2, zHeight: 11 },

  // Cheeses (stackOrder 3)
  { id: 'cheese', name: 'Melted Cheddar', category: 'cheeses', price: 6.00, cssClass: 'cheese', stackOrder: 3, zHeight: 8 },
  { id: 'white-cheese', name: 'Mozzarella & Swiss', category: 'cheeses', price: 7.00, cssClass: 'cheese white-cheese', stackOrder: 3, zHeight: 8 },

  // Veggies & Toppings (stackOrder 4)
  { id: 'avocado', name: 'Fresh Avocado', category: 'veggies', price: 11.00, cssClass: 'avocado', stackOrder: 4, zHeight: 10 },
  { id: 'tomato', name: 'Sliced Tomatoes', category: 'veggies', price: 3.50, cssClass: 'tomato', isPair: ['t1', 't2'], stackOrder: 4, zHeight: 9 },
  { id: 'onion', name: 'Red Onion Rings', category: 'veggies', price: 2.50, cssClass: 'onion', stackOrder: 4, zHeight: 8 },
  { id: 'pickles', name: 'Crunchy Pickles', category: 'veggies', price: 3.00, cssClass: 'pickles', isPair: ['p1', 'p2'], stackOrder: 4, zHeight: 8 },

  // Sauces & Extras (stackOrder 5)
  { id: 'egg', name: 'Fried Sunny Egg', category: 'extras', price: 6.00, cssClass: 'egg', stackOrder: 5, zHeight: 9 },
  { id: 'sauce-algerienne', name: 'Spicy Herb Sauce', category: 'extras', price: 2.50, cssClass: 'sauce algerienne', stackOrder: 5, zHeight: 6 },
  { id: 'sauce-biggy', name: 'House Burger Sauce', category: 'extras', price: 2.50, cssClass: 'sauce biggy', stackOrder: 5, zHeight: 6 },
  { id: 'sauce-harissa', name: 'Hot Chili Sauce', category: 'extras', price: 2.00, cssClass: 'sauce harissa', stackOrder: 5, zHeight: 6 },
  { id: 'sauce-mayo', name: 'Classic Mayonnaise', category: 'extras', price: 2.00, cssClass: 'sauce mayo', stackOrder: 5, zHeight: 6 }
];

// Preset Sandwiches matching ourMenu.html
window.MealMaker.MENU_SANDWICHES = [
  {
    id: 'sandwich-gambo',
    name: 'Sandwich Gambo',
    oldPrice: 69.99,
    price: 54.99,
    tag: 'meat',
    description: 'minced meat, cheese, lettuce, tomato',
    layers: ['lettuce', 'minced-meat', 'cheese', 'tomato'],
    recipe: { 'bread-classic': 1, 'lettuce': 1, 'minced-meat': 2, 'cheese': 1, 'tomato': 1 }
  },
  {
    id: 'sandwich-chicken',
    name: 'Sandwich Chicken',
    price: 47.95,
    tag: 'chicken',
    description: 'chicken, cheese, lettuce, tomato',
    layers: ['lettuce', 'chicken', 'cheese', 'tomato'],
    recipe: { 'bread-classic': 1, 'lettuce': 1, 'chicken': 2, 'cheese': 1, 'tomato': 1 }
  },
  {
    id: 'sandwich-charcuterie',
    name: 'Sandwich Charcuterie',
    price: 34.99,
    tag: 'meat',
    description: 'deli ham, cheese, lettuce, tomato',
    layers: ['lettuce', 'charcuterie', 'cheese', 'tomato'],
    recipe: { 'bread-classic': 1, 'lettuce': 1, 'charcuterie': 2, 'cheese': 1, 'tomato': 1 }
  },
  {
    id: 'sandwich-thon',
    name: 'Sandwich Tuna',
    price: 24.99,
    tag: 'seafood',
    description: 'tuna, cheese, lettuce, tomato',
    layers: ['lettuce', 'thon', 'cheese', 'tomato'],
    recipe: { 'bread-classic': 1, 'lettuce': 1, 'thon': 1, 'cheese': 1, 'tomato': 1 }
  },
  {
    id: 'sandwich-avocado',
    name: 'Sandwich Avocado',
    price: 29.99,
    tag: 'veggie',
    description: 'avocado, lettuce, tomato',
    layers: ['lettuce', 'avocado', 'tomato'],
    recipe: { 'bread-wheat': 1, 'lettuce': 1, 'avocado': 2, 'tomato': 1 }
  }
];

// Additional Sidebar Menu Sections (Supplements, Drinks, Desserts)
window.MealMaker.EXTRA_SECTIONS = {
  supplement: {
    title: 'A Supplement?',
    items: [
      { id: 'sup-fries', name: 'Classic French Fries', description: 'Crispy golden hand-cut fries with sea salt', price: 14.99, image: 'images/products/fries.png' },
      { id: 'sup-cheesy-fries', name: 'Seasoned Herb Fries', description: 'Golden fries topped with herbs & parmesan', price: 21.99, image: 'images/products/cheesy-fries.png' },
      { id: 'sup-nuggets', name: 'Chicken Tenders (6 pcs)', description: 'Crunchy golden chicken tenders with dip', price: 24.99, image: 'images/products/nuggets.png' },
      { id: 'sup-wings', name: 'Roasted Chicken Wings (6 pcs)', description: 'Crispy seasoned chicken wings', price: 26.99, image: 'images/products/onion-rings.png' }
    ]
  },
  drink: {
    title: 'A Drink?',
    items: [
      { id: 'drk-cola', name: 'Coca-Cola Can (330ml)', description: 'Chilled classic soda can', price: 9.99, image: 'images/products/cola.png' },
      { id: 'drk-orange', name: 'Fresh Orange Juice', description: '100% freshly squeezed oranges', price: 16.99, image: 'images/products/orange-juice.png' },
      { id: 'drk-mojito', name: 'Mint & Lime Mojito', description: 'Fresh mint, lime & sparkling ice', price: 18.99, image: 'images/products/mojito.png' },
      { id: 'drk-water', name: 'Mineral Water (500ml)', description: 'Natural chilled spring water', price: 6.00, image: 'images/products/water.png' }
    ]
  },
  desserts: {
    title: 'A Dessert?',
    items: [
      { id: 'des-tiramisu', name: 'Black Forest Cream Cake', description: 'Creamy layered cake with dark chocolate curls', price: 22.99, image: 'images/products/tiramisu.png' },
      { id: 'des-fondant', name: 'Chocolate Fudge Cake', description: 'Rich dark chocolate ganache cake slice', price: 24.99, image: 'images/products/fondant.png' },
      { id: 'des-sundae', name: 'Strawberry Ice Cream Sundae', description: 'Artisanal strawberry ice cream sundae with wafer', price: 19.99, image: 'images/products/sundae.png' }
    ]
  }
};
