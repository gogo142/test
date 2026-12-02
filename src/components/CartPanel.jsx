import { useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const fmt = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK' });

function Panel({ onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className="cart-overlay" onClick={onClose} />
      <aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Din order">
        <div className="cart-header">
          <h2>Din order</h2>
          <button onClick={onClose} aria-label="Stäng korgen">✕</button>
        </div>
        {children}
      </aside>
    </>
  );
}

export default function CartPanel({ onCheckout }) {
  const { items, subtotal, isOpen, setIsOpen, removeItem, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  if (!isOpen) return null;
  const close = () => setIsOpen(false);

  if (!user) {
    return (
      <Panel onClose={close}>
        <p className="cart-empty">Logga in för att se din order</p>
      </Panel>
    );
  }

  function change(item, direction) {
    const next = item.quantity + direction;
    if (next < 1) return removeItem(item.id);
    updateQuantity(item.id, next);
  }

  function handleClear() {
    if (window.confirm('Vill du tömma korgen?')) clearCart();
  }

  return (
    <Panel onClose={close}>
      {items.length === 0 ? (
        <p className="cart-empty">Din korg är tom</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id}>
                <div className="cart-item-info">
                  <strong>{item.name}</strong>
                  <span>{fmt.format(item.price * item.quantity)}</span>
                </div>
                <div className="cart-item-controls">
                  <button onClick={() => change(item, -1)} aria-label={`Minska ${item.name}`}>−</button>
                  <span>{item.quantity} st</span>
                  <button onClick={() => change(item, 1)} aria-label={`Öka ${item.name}`}>+</button>
                  <button className="remove" onClick={() => removeItem(item.id)}>Ta bort</button>
                </div>
              </li>
            ))}
          </ul>

          <div className="cart-footer">
            <div className="cart-total">
              <span>Total</span>
              <strong>{fmt.format(subtotal)}</strong>
            </div>
            <button
              className="checkout-btn"
              onClick={() => { close(); onCheckout(); }}
            >
              Gå till kassan
            </button>
            <button className="clear-btn" onClick={handleClear}>Töm korgen</button>
          </div>
        </>
      )}
    </Panel>
  );
}