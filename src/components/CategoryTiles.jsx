import { useState } from 'react';
import CategorySlider from './CategorySlider';

export const categories = [
  { slug: 'fruits', name: 'Frukt', emoji: '🍎' },
  { slug: 'vegetables', name: 'Grönsaker', emoji: '🥕' },
  { slug: 'herbs', name: 'Kolonial', emoji: '🌿' },
  { slug: 'fruits', name: 'Frukt', emoji: '🍎' },
  { slug: 'vegetables', name: 'Grönsaker', emoji: '🥕' },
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
        <span>Filter</span>
        <span className={`arrow ${open ? 'up' : ''}`}>▾</span>
      </button>

      <div className={`category-grid ${open ? 'is-open' : ''}`}>
        <CategorySlider categories={categories} onSelect={onSelect} />
      </div>
    </section>
  );
}