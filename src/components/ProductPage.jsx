import { useLayoutEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { usePrices } from '../context/PriceContext';
import PriceGate from './PriceGate';
import ProductCard from './ProductCard';
import { products, getProductById, PACKS, getPack } from '../data/products';

const fmt = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK' });

export default function ProductPage({ productId, onOpen, onBack, onLogin }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { getPrice } = usePrices();
  const product = getProductById(productId);

  const [quantity, setQuantity] = useState(1);
  const [packId, setPackId] = useState(PACKS[0].id);
  const [added, setAdded] = useState(false);

  const pickerRef = useRef(null);
  const [bead, setBead] = useState({ left: 0, width: 0 });

  // Move the bead under the active option
function moveBead(el) {
  if (el) setBead({ left: el.offsetLeft, width: el.offsetWidth });
}

useLayoutEffect(() => {
  moveBead(pickerRef.current?.querySelector('.pack-option.active'));
}, [product]);

  if (!product) {
    return (
      <section className="product-page">
        <button className="link-btn" onClick={onBack}>← Tillbaka till produkterna</button>
        <p>Tyvärr hittade vi inte produkten.</p>
      </section>
    );
  }

  const pack = getPack(packId);
  const price = getPrice(product, pack.id);
  const total = price * quantity;
  const related = products.filter((p) => p.id !== product.id).slice(0, 4);

  function decrease() {
    setQuantity((q) => Math.max(1, q - 1));
  }

  function increase() {
    setQuantity((q) => q + 1);
  }

  function handleAdd() {
    addItem(product, pack, price, quantity);
    setQuantity(1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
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
          <h1 className="product-detail-info-name">{product.name}</h1>

          <PriceGate onLogin={onLogin}>
            <p className="detail-price">{fmt.format(price)}</p>
          </PriceGate>

          <div className="pack-label" id="pack-label">VÄLJ FÖRPACKNING</div>
          <div
            className="pack-picker"
            role="radiogroup"
            aria-labelledby="pack-label"
            ref={pickerRef}
          >
            <span
              className="pack-bead"
              style={{ left: bead.left, width: bead.width }}
              aria-hidden="true"
            />
            {PACKS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={p.id === packId}
                className={'pack-option' + (p.id === packId ? ' active' : '')}
                onClick={(e) => {
                setPackId(p.id);
                moveBead(e.currentTarget);
                }}
              >
                <span className="pack-radio" aria-hidden="true" />
                <span className="pack-name">{p.label}</span>
                <span className="pack-units">{p.units} styck</span>
              </button>
            ))}
          </div>

          <div className="qty-row detail-qty">
            <button className='qty-btn' onClick={decrease} aria-label="Minska antal">−</button>
            <span className="qty">{quantity} {pack.unitLabel ?? 'st'}</span>
            <button className='qty-btn' onClick={increase} aria-label="Öka antal">+</button>
          </div>

          <button
            className="add-btn detail-add"
            onClick={user ? handleAdd : onLogin}
          >
            {!user
              ? 'Lägg order'
              : added
                ? 'Tillagd ✓'
                : `Lägg order · ${fmt.format(total)}`}
          </button>
        </div>
      </div>

      {related.length > 0 && (
        <div className="related">
          <h2 className="related_title">Våra utval</h2>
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