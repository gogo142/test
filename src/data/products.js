export const products = [
  { id: 1, name: 'Ajvar mild 2,4 kg', price: 3.2, category: 'Kolonial ', image: '/images/products/Ajvar_mild_2_4_kg.png' },
  { id: 2, name: 'Ajvar stark 2,4 kg', price: 1.5, category: 'Kolonial ', image: '/images/products/Ajvar_stark_2_4_kg.png' },
  { id: 3, name: 'Auberginepuré 4,2 kg', price: 1.8, category: 'vegetables', image: '/images/products/Auberginepuré_4_2_kg.png' },
  { id: 4, name: 'Extra Virgin olivolja Original 5lit', price: 1.2, category: 'fruits', image: '/images/products/Extra_Virgin_olivolja_Original_5lit.png' },
  { id: 5, name: 'Extra Virgin olivolja PDO Kalamata 5lit', price: 1.9, category: 'fruits', image: '/images/products/Extra_Virgin_olivolja_PDO_Kalamata_5lit.png' },
  { id: 6, name: 'Fetaost Thessalias 2 kg hel', price: 1.1, category: 'vegetables', image: '/images/products/Fetaost_Thessalias_2_kg_hel.png' },
  { id: 7, name: 'Fetaost Thessalias 2 kg skivad', price: 1.0, category: 'herbs', image: '/images/products/Fetaost_Thessalias_2_kg_skivad.png' },
  { id: 8, name: 'Fetaost Thessalias 2 kg tärnad', price: 2.6, category: 'fruits', image: '/images/products/Fetaost_Thessalias_2_kg_tärnad.png' },
  { id: 9, name: 'Halkidiki oliver med kärnor 8kg/5kg', price: 1.4, category: 'vegetables', image: '/images/products/Halkidiki_oliver_med_kärnor_8kg_5kg.png' },
  { id: 10, name: 'Halkidiki oliver urkärnande 8kg/4kg', price: 3.0, category: 'fruits', image: '/images/products/Halkidiki_oliver_urkärnande_8kg_4kg.png' },
  { id: 11, name: 'Halloumi_1kg', price: 4.2, category: 'vegetables', image: '/images/products/Halloumi_1kg.png' },
  { id: 12, name: 'Hojiblanca gröna oliver med pimento 3kg', price: 2.4, category: 'fruits', image: '/images/products/Hojiblanca_gröna_oliver_med_pimento3kg.png' },
  { id: 13, name: 'Hojiblanca gröna oliver urkärnande 3kg', price: 2.8, category: 'fruits', image: '/images/products/Hojiblanca_gröna_oliver_urkärnande_3kg.png' },
  { id: 14, name: 'Hojiblanca svarta oliver urkärnande 3kg', price: 5.5, category: 'fruits', image: '/images/products/Hojiblanca_svarta_oliver_urkärnande_3kg.png' },
  { id: 15, name: 'Kalamataoliver med kärnor 8kg/5kg', price: 2.9, category: 'vegetables', image: '/images/products/Kalamataoliver_med_kärnor_8kg_5kg.png' },
  { id: 16, name: 'Kalamataoliver urkärnande 8kg/4kg', price: 2.2, category: 'vegetables', image: '/images/products/Kalamataoliver_urkärnande_8kg_4kg.png' },
  { id: 17, name: 'Kidneybönor 2,5 kg', price: 1.3, category: 'vegetables', image: '/images/products/Kidneybönor_2_5_kg.png' },
  { id: 18, name: 'Kikärter 2,5 kg', price: 2.5, category: 'vegetables', image: '/images/products/Kikärter_2_5_kg.png' },
  { id: 19, name: 'Peperoni 12kg/7kg', price: 1.4, category: 'herbs', image: '/images/products/Peperoni_12kg_7kg.png' },
  { id: 20, name: 'Salladsost 1,8kg tärnad', price: 1.2, category: 'herbs', image: '/images/products/Salladsost_1_8kg_tärnad.png' },
  { id: 21, name: 'Smörbönor 2,5 kg', price: 4.8, category: 'fruits', image: '/images/products/Smörbönor_2_5_kg.png' },
  { id: 22, name: 'Soltorkade tomater 2,4 kg', price: 2.7, category: 'vegetables', image: '/images/products/Soltorkade_tomater_2_4_kg.png' },
  { id: 23, name: 'Soltorkade tomater strimlade 2,4 kg', price: 6.0, category: 'fruits', image: '/images/products/Soltorkade_tomater_strimlade_2_4_kg.png' },
  { id: 24, name: 'Svarta bönor 2,5 kg', price: 7.5, category: 'fruits', image: '/images/products/Svarta_bönor_2_5_kg.png' },
  { id: 25, name: 'Tomater krossade 2,5 kg', price: 7.5, category: 'fruits', image: '/images/products/Tomater_krossade_2_5kg.png' },
  { id: 26, name: 'Vinbladsdolmar 2 kg', price: 7.5, category: 'fruits', image: '/images/products/Vinbladsdolmar_2kg.png' },
  { id: 27, name: 'Yoghurt Dessert 5 kg', price: 7.5, category: 'fruits', image: '/images/products/Yoghurt_Dessert_5_kg.png' },
  { id: 28, name: 'Yoghurt Dessert 10 kg', price: 7.5, category: 'fruits', image: '/images/products/Yoghurt_Dessert_10_kg.png' },
];

export const PAGE_SIZE = 12;

export function getProductById(id) {
  return products.find((p) => p.id === id);
}

export function getProductsByCategory(slug) {
  return products.filter((p) => p.category === slug);
}

export function getRelatedProducts(product, count = 4) {
  return products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, count);
}

// Case-insensitive match on name or category.
export function searchProducts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  );
}