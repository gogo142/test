import { useState } from 'react';
import CategorySlider from './CategorySlider';

export const categories = [
  //{ slug: 'kolonial', name: 'Kolonial', image: '/images/products/torrvaror.jpg' },
  { slug: 'frukt', name: 'Frukt & grönt', image: '/images/products/frukt.jpg' },
  //{ slug: 'mejeri', name: 'Mejeri, ost och ägg', image: '/images/products/mejeri.jpg' },
];

export default function CategoryTiles({ onSelect }) {
  const [open, setOpen] = useState(false);

  return (
    <section className="categories">
      <button
        type="button"
        className="categories-toggle"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <div className='cat_title'>Filter</div>
        <span className={`arrow ${open ? 'up' : ''}`}>▾</span>
      </button>

      <div className={`category-grid ${open ? 'is-open' : ''}`}>
        <CategorySlider categories={categories} onSelect={onSelect} />
      </div>
    </section>
  );
}