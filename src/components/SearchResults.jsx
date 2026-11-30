import ProductCard from './ProductCard';
import { searchProducts, PAGE_SIZE } from '../data/products';
import { useEffect, useState } from 'react';
import Pagination from './Pagination';

export default function SearchResults({ query, onBack, onOpen, onLogin }) {
  const results = searchProducts(query);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [query]);

  const totalPages = Math.ceil(results.length / PAGE_SIZE);
  const visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section className="search-results">
      <button className="link-btn" onClick={onBack}>
        ← Tillbaka till produkterna
      </button>

      <h2>Resultat för “{query}”</h2>

      {results.length === 0 ? (
        <p className="no-results">Ingen träff</p>
      ) : (
        <>
          <p className="result-count">
            {results.length} {results.length === 1 ? 'produkt' : 'produkter'} hittades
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
        </>
      )}
    </section>
  );
}