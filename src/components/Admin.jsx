import { useEffect, useState } from 'react';
import { api } from '../api';
import { usePrices } from '../context/PriceContext';
import { PACKS } from '../data/products';

export default function Admin() {
  const { products, getPrice, hasOverride, reload } = usePrices();
  const [orders, setOrders] = useState([]);
  const [unseen, setUnseen] = useState(0);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');

  async function loadOrders() {
    try {
      setOrders(await api('/orders'));
      const { count } = await api('/orders/unseen-count');
      setUnseen(count);
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    loadOrders();
    const timer = setInterval(loadOrders, 5000);
    return () => clearInterval(timer);
  }, []);

  async function savePrice(product, pack, value) {
    const url = '/prices/' + product.id + '/' + pack.id;
    try {
      if (value === '') {
        // Empty field: remove the override so the default comes back
        if (hasOverride(product, pack.id)) await api(url, 'DELETE');
      } else {
        await api(url, 'PUT', { price: Number(value) });
      }
      await reload();
      setMessage('Priset sparades.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function markSeen() {
    await api('/orders/mark-seen', 'PUT');
    loadOrders();
  }

  const shown = products.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <section>
      <h2>
        Admin{' '}
        {unseen > 0 && (
          <span className="badge" style={{ position: 'static', background: '#b00020' }}>
            {unseen} nya
          </span>
        )}
      </h2>
      {message && <p className="hint">{message}</p>}

      <h3>Beställningar</h3>
      <button className="login-btn" onClick={markSeen}>Markera alla som sedda</button>
      {orders.length === 0 && <p>Inga beställningar än.</p>}
      {orders.map((o) => (
        <div
          key={o._id}
          style={{
            fontWeight: o.seenByAdmin ? 'normal' : 'bold',
            borderBottom: '1px solid #eee',
            padding: '8px 0',
          }}
        >
          {o.user?.email} ({new Date(o.createdAt).toLocaleString()})
          <ul>
            {o.lines.map((l, idx) => (
              <li key={idx}>
                {l.name} {l.packLabel ? '(' + l.packLabel + ') ' : ''}
                x {l.quantity} = {(l.price * l.quantity).toFixed(2)} Kr
              </li>
            ))}
          </ul>
          Totalt: {Number(o.total).toFixed(2)} Kr
        </div>
      ))}

      <h3>Priser</h3>
      <div className="field">
        <input
          placeholder="Sök produkter"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="admin-price-head">
        <span style={{ flex: 1 }}>Produkt</span>
        {PACKS.map((pack) => (
          <span key={pack.id} className="admin-price-col">
            {pack.label} ({pack.units} st)
          </span>
        ))}
      </div>

      {shown.map((p) => (
        <div key={p.id} className="admin-price-row">
          <span style={{ flex: 1 }}>{p.name}</span>
          {PACKS.map((pack) => (
            <input
              key={pack.id + ':' + getPrice(p, pack.id) + ':' + hasOverride(p, pack.id)}
              className="admin-price-col"
              type="number"
              step="0.01"
              min="0"
              // Styck always shows a value. Kolli shows its own price only
              // when set, otherwise the default as a placeholder.
              defaultValue={
                pack.id === 'styck' || hasOverride(p, pack.id)
                  ? getPrice(p, pack.id)
                  : ''
              }
              placeholder={String(getPrice(p, pack.id))}
              onBlur={(e) => {
                const was = hasOverride(p, pack.id) || pack.id === 'styck'
                  ? String(getPrice(p, pack.id))
                  : '';
                // Only save when the value actually changed
                if (e.target.value !== was) savePrice(p, pack, e.target.value);
              }}
            />
          ))}
        </div>
      ))}
    </section>
  );
}