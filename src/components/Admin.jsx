import { useEffect, useState } from 'react';
import { api } from '../api';
import { usePrices } from '../context/PriceContext';

export default function Admin() {
  const { products, getPrice, reload } = usePrices();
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

  async function savePrice(productId, value) {
    try {
      await api('/prices/' + productId, 'PUT', { price: Number(value) });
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
                {l.name} x {l.quantity} = {(l.price * l.quantity).toFixed(2)} Kr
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
      {shown.map((p) => (
        <div key={p.id} style={{ display: 'flex', gap: 12, padding: '4px 0' }}>
          <span style={{ flex: 1 }}>{p.name}</span>
          <input
            type="number"
            step="0.01"
            style={{ width: 100 }}
            defaultValue={getPrice(p)}
            onBlur={(e) => savePrice(p.id, e.target.value)}
          />
        </div>
      ))}
    </section>
  );
}