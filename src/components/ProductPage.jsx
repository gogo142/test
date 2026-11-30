import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import PriceGate from './PriceGate';
import ProductCard from './ProductCard';
import { getProductById, getRelatedProducts } from '../data/products';

const UNIT_CONFIG = {
  kg: { step: 1, min: 1, label: 'kg', priceLabel: 'per kg' },
};

export default function ProductPage({ productId, onOpen, onBack, onLogin }) {

  const { user } = useAuth();
  const { addItem } = useCart();
  const product = getProductById(productId);
  const config = product ? UNIT_CONFIG[product.unit] || UNIT_CONFIG.piece : UNIT_CONFIG.piece;
  const [quantity, setQuantity] = useState(config.min);

  if (!product) {
    return (
      <section className="product-page">
        <button className="link-btn" onClick={onBack}>← Back to shop</button>
        <p>Sorry, we could not find that product.</p>
      </section>
    );
  }

  const outOfStock = product.stock <= 0;
  const total = product.price * quantity;
  const related = getRelatedProducts(product);

  function decrease() {
    setQuantity((q) => Math.max(config.min, +(q - config.step).toFixed(2)));
  }

  function increase() {
    setQuantity((q) => Math.min(product.stock, +(q + config.step).toFixed(2)));
  }

  function handleAdd() {
    addItem(product, quantity);
    setQuantity(config.min);
  }

  return (
    <section className="product-page">
      <button className="link-btn" onClick={onBack}>← Tillbaka till produkterna</button>

      <div className="product-detail">
        <div className="product-detail-image">
          <img
            src={product.image}
            alt={product.name}
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        </div>

        <div className="product-detail-info">
          <h1>{product.name}</h1>
          <PriceGate onLogin={onLogin}>
            <p className="detail-price">
                {product.price.toFixed(2)} Kr <span>{config.priceLabel}</span>
            </p>
          </PriceGate>
          <div className="qty-row detail-qty">
            <button onClick={decrease} disabled={outOfStock} aria-label="Decrease quantity">−</button>
            <span className="qty">{quantity} {config.label}</span>
            <button onClick={increase} disabled={outOfStock} aria-label="Increase quantity">+</button>
          </div>

          <button
            className="add-btn detail-add"
            onClick={user ? handleAdd : onLogin}
            disabled={outOfStock}
            >
            {outOfStock
                ? 'Unavailable'
                : user
                ? `Lägg order · ${total.toFixed(2)} Kr`
                : 'Logga in för att beställa'}
           </button>
        </div>
      </div>

      {related.length > 0 && (
        <div className="related">
          <h2>Våra utval</h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAdd={(item) => addItem(item, item.quantity)}
                onOpen={onOpen}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}