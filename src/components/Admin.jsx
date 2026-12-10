import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { usePrices } from '../context/PriceContext';
import { PACKS } from '../data/products';
import { IoIosArrowForward } from 'react-icons/io';
import { IoIosArrowBack } from 'react-icons/io';

const ADMIN_PAGE_SIZE = 30;

export default function Admin() {
  const { products, getPrice, hasOverride, reload } = usePrices();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [unseen, setUnseen] = useState(0);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [page, setPage] = useState(1);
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

  // Hide the message after a few seconds
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 3000);
    return () => clearTimeout(t);
  }, [message]);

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

  async function deleteOrder(id) {
    if (!window.confirm('Ta bort den här beställningen?')) return;
    try {
      await api('/orders/' + id, 'DELETE');
      setMessage('Beställningen togs bort.');
      loadOrders();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function deleteAllOrders() {
    if (!window.confirm('Ta bort ALLA beställningar? Det går inte att ångra.')) return;
    try {
      await api('/orders', 'DELETE');
      setMessage('Alla beställningar togs bort.');
      loadOrders();
    } catch (err) {
      setMessage(err.message);
    }
  }

  // Category list built from the products, with a count for each
  const categories = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.keys(counts)
      .sort()
      .map((slug) => ({ slug, count: counts[slug] }));
  }, [products]);

  const filtered = products.filter(
    (p) =>
      (cat === 'all' || p.category === cat) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const shown = filtered.slice(
    (currentPage - 1) * ADMIN_PAGE_SIZE,
    currentPage * ADMIN_PAGE_SIZE
  );

  return (
    <section className="admin">
      <h2 className="admin-title">Admin</h2>

      <div className="admin-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'orders'}
          className={'admin-tab' + (tab === 'orders' ? ' active' : '')}
          onClick={() => setTab('orders')}
        >
          Beställningar
          {unseen > 0 && <span className="admin-new-count">{unseen}</span>}
        </button>
        <button
          role="tab"
          aria-selected={tab === 'prices'}
          className={'admin-tab' + (tab === 'prices' ? ' active' : '')}
          onClick={() => setTab('prices')}
        >
          Priser
        </button>
      </div>

      {message && <p className="admin-toast">{message}</p>}

      {tab === 'orders' && (
        <div className="admin-panel">
          <div className="admin-toolbar">
            <span className="admin-muted">
              {orders.length === 0
                ? 'Inga beställningar än.'
                : orders.length + ' beställningar'}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {unseen > 0 && (
                <button className="login-btn" onClick={markSeen}>
                  Markera alla som sedda
                </button>
              )}
              {orders.length > 0 && (
                <button className="login-btn danger-btn" onClick={deleteAllOrders}>
                  Ta bort alla
                </button>
              )}
            </div>
          </div>

          {orders.map((o) => (
            <div
              key={o._id}
              className={'order-card' + (o.seenByAdmin ? '' : ' is-new')}
            >
              <div className="order-head">
                <div>
                  <strong>{o.user?.email}</strong>
                  {!o.seenByAdmin && <span className="order-new-tag">Ny</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="admin-muted">
                    {new Date(o.createdAt).toLocaleString('sv-SE')}
                  </span>
                  <button
                    className="order-delete"
                    onClick={() => deleteOrder(o._id)}
                    aria-label="Ta bort beställning"
                  >
                    Ta bort
                  </button>
                </div>
              </div>

              <ul className="order-lines">
                {o.lines.map((l, idx) => (
                  <li key={idx}>
                    <span>
                      {l.name}
                      {l.packLabel ? ' (' + l.packLabel + ')' : ''} × {l.quantity}
                    </span>
                    <span>{(l.price * l.quantity).toFixed(2)} Kr</span>
                  </li>
                ))}
              </ul>

              <div className="order-total">
                <span>Totalt</span>
                <strong>{Number(o.total).toFixed(2)} Kr</strong>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'prices' && (
        <div className="admin-panel">
          <div className="admin-filters">
            <input
              placeholder="Sök produkter"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
            <select
              className="option"
              value={cat}
              onChange={(e) => {
                setCat(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">Alla kategorier ({products.length})</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.slug} ({c.count})
                </option>
              ))}
            </select>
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
                  onKeyDown={(e) => {
                    // Enter saves too, by leaving the field
                    if (e.key === 'Enter') e.target.blur();
                  }}
                  onBlur={(e) => {
                    const was =
                      hasOverride(p, pack.id) || pack.id === 'styck'
                        ? String(getPrice(p, pack.id))
                        : '';
                    // Only save when the value actually changed
                    if (e.target.value !== was) savePrice(p, pack, e.target.value);
                  }}
                />
              ))}
            </div>
          ))}

          {shown.length === 0 && (
            <p className="admin-muted">Ingen produkt matchade sökningen.</p>
          )}

          {totalPages > 1 && (
            <div className="admin-pager">
              <button
                className="login-btn"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <IoIosArrowBack />
              </button>
              <span className="admin-muted">
                {currentPage} av {totalPages}
              </span>
              <button
                className="login-btn"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                <IoIosArrowForward />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}