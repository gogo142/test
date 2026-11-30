import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const STEPS = { kg: 0.5, bunch: 1, piece: 1 };
const LABELS = { kg: 'kg', bunch: 'bunch', piece: 'pcs' };

export default function CartPanel({ onCheckout }) {
  const { items, subtotal, isOpen, setIsOpen, removeItem, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();

  if (!isOpen) return null;

  if (!user) {
  return (
    <>
      <div className="cart-overlay" onClick={() => setIsOpen(false)} />
      <aside className="cart-panel">
        <div className="cart-header">
          <h2>Din order</h2>
          <button onClick={() => setIsOpen(false)} aria-label="Close basket">✕</button>
        </div>
        <p className="cart-empty">Logga in för att se din order</p>
      </aside>
    </>
  );
}

  function change(item, direction) {
    const step = STEPS[item.unit] || 1;
    const next = +(item.quantity + direction * step).toFixed(2);
    if (next < step) return removeItem(item.id);
    updateQuantity(item.id, Math.min(item.stock, next));
  }

  return (
    <>
      <div className="cart-overlay" onClick={() => setIsOpen(false)} />
      <aside className="cart-panel">
        <div className="cart-header">
          <h2>Din order</h2>
          <button onClick={() => setIsOpen(false)} aria-label="Close basket">✕</button>
        </div>

        {items.length === 0 ? (
          <p className="cart-empty">Din korg är tom</p>
        ) : (
          <>
            <ul className="cart-list">
              {items.map((item) => (
                <li key={item.id}>
                  <div className="cart-item-info">
                    <strong>{item.name}</strong>
                    <span>{(item.price * item.quantity).toFixed(2)} Kr</span>
                  </div>
                  <div className="cart-item-controls">
                    <button onClick={() => change(item, -1)}>−</button>
                    <span>{item.quantity} {LABELS[item.unit] || 'pcs'}</span>
                    <button onClick={() => change(item, 1)}>+</button>
                    <button className="remove" onClick={() => removeItem(item.id)}>Ta bort</button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <strong>{subtotal.toFixed(2)} Kr</strong>
              </div>
              <button
                className="checkout-btn"
                onClick={() => {
                    setIsOpen(false);
                    onCheckout();
                    window.scrollTo(0, 0);
                }}
                >
                Gå till kassan
              </button>
              <button className="clear-btn" onClick={clearCart}>Töm korgen</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}