import ProductCard from './ProductCard';
import { categories } from './CategoryTiles';
import { getProductsByCategory, PAGE_SIZE } from '../data/products';
import { useEffect, useState } from 'react';
import Pagination from './Pagination';

export default function CategoryPage({ slug, onSelect, onBack, onOpen, onLogin }) {
  const category = categories.find((c) => c.slug === slug);
  const items = getProductsByCategory(slug);
  const [page, setPage] = useState(1);

  // Go back to page one when the category changes.
  useEffect(() => {
    setPage(1);
  }, [slug]);

  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const visible = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section className="category-page">
      <button className="link-btn" onClick={onBack}>
        ← Tillbaka till produkterna
      </button>

      <div className="category-tabs">
        {categories.map((c) => (
          <button
            key={c.slug}
            className={c.slug === slug ? 'chip active' : 'chip'}
            onClick={() => onSelect(c.slug)}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      <h2>{category ? category.name : 'Category'}</h2>
      <p className="result-count">
        {items.length} {items.length === 1 ? 'Produkt' : 'Produkter'}
      </p>

      <div className="product-grid">
        {visible.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onOpen={onOpen}
            onLogin={onLogin}
          />
        ))}
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </section>
  );
}