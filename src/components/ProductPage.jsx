import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { usePrices } from '../context/PriceContext'; // NEW
import PriceGate from './PriceGate';
import ProductCard from './ProductCard';
import { products, getProductById } from '../data/products';

const fmt = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK' });

export default function ProductPage({ productId, onOpen, onBack, onLogin }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { getPrice } = usePrices(); // NEW
  const baseProduct = getProductById(productId); // CHANGED: was "product"
  const [quantity, setQuantity] = useState(1);

  if (!baseProduct) {
    return (
      <section className="product-page">
        <button className="link-btn" onClick={onBack}>← Tillbaka till produkterna</button>
        <p>Tyvärr hittade vi inte produkten.</p>
      </section>
    );
  }

  // NEW: a copy of the product with the admin's price, if there is one
  const product = { ...baseProduct, price: getPrice(baseProduct) };

  const total = product.price * quantity;
  const related = products.filter((p) => p.id !== product.id).slice(0, 4);

  function decrease() {
    setQuantity((q) => Math.max(1, q - 1));
  }
  function increase() {
    setQuantity((q) => q + 1);
  }
  function handleAdd() {
    addItem(product, quantity);
    setQuantity(1);
  }

  return (
    <section className="product-page">
      <button className="link-btn" onClick={onBack}>← Tillbaka till produkterna</button>

      <div className="product-detail">
        <div className="product-detail-image">
          <img
            src={product.image}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>

        <div className="product-detail-info">
          <h1>{product.name}</h1>
          <PriceGate onLogin={onLogin}>
            <p className="detail-price">{fmt.format(product.price)}</p>
          </PriceGate>

          <div className="qty-row detail-qty">
            <button onClick={decrease} aria-label="Minska antal">−</button>
            <span className="qty">{quantity} st</span>
            <button onClick={increase} aria-label="Öka antal">+</button>
          </div>

          <button
            className="add-btn detail-add"
            onClick={user ? handleAdd : onLogin}
          >
            {user ? `Lägg order · ${fmt.format(total)}` : 'Logga in för att beställa'}
          </button>
        </div>
      </div>

      {related.length > 0 && (
        <div className="related">
          <h2>Våra utval</h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} onOpen={onOpen} onLogin={onLogin} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}