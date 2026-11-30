export const products = [
  { id: 1, name: 'Strawberries', price: 8.0, unit: 'kg', stock: 12, origin: 'Local farm', badge: 'In season', category: 'fruits' },
  { id: 2, name: 'Tomatoes', price: 3.2, unit: 'kg', stock: 4, origin: 'Greenhouse, 20 km away', category: 'vegetables' },
  { id: 3, name: 'Basil', price: 1.5, unit: 'bunch', stock: 20, origin: 'Local farm', badge: 'Fresh today', category: 'herbs' },
  { id: 4, name: 'Carrots', price: 1.8, unit: 'kg', stock: 0, origin: 'Local farm', category: 'vegetables' },
  { id: 5, name: 'Avocado', price: 1.2, unit: 'piece', stock: 30, origin: 'Imported', category: 'fruits' },
  { id: 6, name: 'Bananas', price: 1.9, unit: 'kg', stock: 25, origin: 'Imported', category: 'fruits' },
  { id: 7, name: 'Cucumbers', price: 1.1, unit: 'piece', stock: 18, origin: 'Greenhouse, 20 km away', category: 'vegetables' },
  { id: 8, name: 'Parsley', price: 1.0, unit: 'bunch', stock: 15, origin: 'Local farm', badge: 'Fresh today', category: 'herbs' },
  { id: 9, name: 'Apples', price: 2.6, unit: 'kg', stock: 40, origin: 'Local farm', badge: 'In season', category: 'fruits' },
  { id: 10, name: 'Potatoes', price: 1.4, unit: 'kg', stock: 3, origin: 'Local farm', category: 'vegetables' },
  { id: 11, name: 'Lemons', price: 3.0, unit: 'kg', stock: 22, origin: 'Imported', category: 'fruits' },
  { id: 12, name: 'Peppers', price: 4.2, unit: 'kg', stock: 9, origin: 'Greenhouse, 20 km away', category: 'vegetables' },
  { id: 13, name: 'Oranges', price: 2.4, unit: 'kg', stock: 35, origin: 'Imported', category: 'fruits' },
  { id: 14, name: 'Pears', price: 2.8, unit: 'kg', stock: 14, origin: 'Local farm', badge: 'In season', category: 'fruits' },
  { id: 15, name: 'Grapes', price: 5.5, unit: 'kg', stock: 8, origin: 'Imported', category: 'fruits' },
  { id: 16, name: 'Broccoli', price: 2.9, unit: 'piece', stock: 16, origin: 'Local farm', category: 'vegetables' },
  { id: 17, name: 'Spinach', price: 2.2, unit: 'bunch', stock: 11, origin: 'Local farm', badge: 'Fresh today', category: 'vegetables' },
  { id: 18, name: 'Onions', price: 1.3, unit: 'kg', stock: 50, origin: 'Local farm', category: 'vegetables' },
  { id: 19, name: 'Zucchini', price: 2.5, unit: 'kg', stock: 6, origin: 'Greenhouse, 20 km away', category: 'vegetables' },
  { id: 20, name: 'Mint', price: 1.4, unit: 'bunch', stock: 13, origin: 'Local farm', category: 'herbs' },
  { id: 21, name: 'Coriander', price: 1.2, unit: 'bunch', stock: 0, origin: 'Local farm', category: 'herbs' },
  { id: 22, name: 'Peaches', price: 4.8, unit: 'kg', stock: 10, origin: 'Imported', category: 'fruits' },
  { id: 23, name: 'Cauliflower', price: 2.7, unit: 'piece', stock: 9, origin: 'Local farm', category: 'vegetables' },
  { id: 24, name: 'Watermelon', price: 6.0, unit: 'piece', stock: 7, origin: 'Imported', category: 'fruits' },
];

export const PAGE_SIZE = 12;

const DESCRIPTIONS = {
  1: 'Sweet, juicy strawberries picked at peak ripeness. Perfect on their own, with cream, or in a summer salad.',
  2: 'Vine-ripened tomatoes with a rich, sweet flavour. Great for salads, sauces and sandwiches.',
  3: 'Fragrant fresh basil. Tear it over pasta, pizza or tomato salads just before serving.',
  4: 'Crunchy, naturally sweet carrots. Eat them raw, roast them or add them to soups.',
  5: 'Creamy avocados, ready to eat within a few days. Lovely on toast or in salads.',
  6: 'Sweet bananas, a handy snack and a favourite for smoothies and baking.',
  7: 'Crisp, refreshing cucumbers. Ideal for salads, sandwiches and tzatziki.',
  8: 'Fresh flat-leaf parsley with a bright, clean taste. Finish soups, stews and salads with it.',
  9: 'Crisp, juicy apples from nearby orchards. Great for snacking and baking.',
  10: 'Versatile potatoes for boiling, roasting, mashing or frying.',
  11: 'Zesty lemons full of juice. Squeeze them over fish, salads and drinks.',
  12: 'Colourful, sweet peppers. Delicious raw, grilled or stuffed.',
  13: 'Sweet, juicy oranges. Peel them for a snack or squeeze them for fresh juice.',
  14: 'Soft, fragrant pears. Delicious fresh, poached or baked into tarts.',
  15: 'Sweet seedless grapes, ideal for snacking and cheese boards.',
  16: 'Fresh green broccoli. Steam, roast or stir fry it for a healthy side.',
  17: 'Tender young spinach leaves. Wilt into pasta or toss into a salad.',
  18: 'Everyday onions that form the base of countless dishes.',
  19: 'Mild, tender zucchini. Grill it, spiralise it or bake it into bread.',
  20: 'Cool, fresh mint for teas, salads, sauces and desserts.',
  21: 'Aromatic coriander with a citrusy kick, perfect for curries and salsas.',
  22: 'Soft, fragrant peaches with a honeyed sweetness.',
  23: 'Firm, creamy white cauliflower. Roast it whole or break it into florets.',
  24: 'Cool, juicy watermelon, perfect for hot days.',
};

products.forEach((p) => {
  p.description = DESCRIPTIONS[p.id] || 'Fresh and delicious.';
});

export function getProductById(id) {
  return products.find((p) => p.id === id);
}

export function getRelatedProducts(product, count = 4) {
  return products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, count);
}

// Case-insensitive match on name, origin or category.
export function searchProducts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.origin.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  );
}
export function getProductsByCategory(slug) {
  return products.filter((p) => p.category === slug);
}

products.forEach((p) => {
  p.image = `/images/products/${p.name.toLowerCase()}.jpg`;
});