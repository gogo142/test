import { useState } from 'react';

export const categories = [
  { slug: 'fruits', name: 'Frukt', emoji: '🍎' },
  { slug: 'vegetables', name: 'Grönsaker', emoji: '🥕' },
  { slug: 'herbs', name: 'Kolonial', emoji: '🌿' },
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
       {categories.map((c) => (
        <div key={c.slug} className="reveal">
          <button
            className="category-tile"
            onClick={() => onSelect(c.slug)}
          >
            <span className="emoji">{c.emoji}</span>
            <span>{c.name}</span>
          </button>
        </div>
      ))}
      </div>
    </section>
  );
}