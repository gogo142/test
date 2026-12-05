import { useState } from 'react';
import ProductCard from './ProductCard';
import Pagination from './Pagination';
import { useCart } from '../context/CartContext';
import { products, PAGE_SIZE } from '../data/products';
import useReveal from '../hooks/useReveal';

export default function FeaturedProducts({ onOpen, onLogin })  {
  const { addItem } = useCart();
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(products.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const visible = products.slice(start, start + PAGE_SIZE);

  useReveal(page);

  return (
    <section className="featured">
      <h2 className='product_title'>Våra utval</h2>
      <div className="product-grid">
       {visible.map((p) => (
        <div key={p.id} className="reveal">
          <ProductCard
            product={p}
            onAdd={(item) => addItem(item, item.quantity)}
            onOpen={onOpen}
          />
        </div>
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