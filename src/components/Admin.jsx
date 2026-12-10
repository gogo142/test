import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { usePrices } from '../context/PriceContext';
import { PACKS } from '../data/products';
import { IoIosArrowForward } from 'react-icons/io';
import { IoIosArrowBack } from 'react-icons/io';

const ADMIN_PAGE_SIZE = 30;

// Editor for one product's packs. Add, rename and remove rows, then save.
function PackEditor({ initial, onSave, onReset, canReset }) {
  const [rows, setRows] = useState(initial);

  function update(index, field, value) {
    setRows((r) => r.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  function addRow() {
    setRows((r) => [
      ...r,
      { id: 'pack' + Date.now(), label: '', units: '', unitLabel: 'st', price: '' },
    ]);
  }

  function removeRow(index) {
    setRows((r) => r.filter((_, i) => i !== index));
  }

  return (
    <div className="pack-editor">
      {rows.map((row, i) => (
        <div key={row.id} className="pack-editor-row">
          <input
            placeholder="Namn, till exempel Kilo"
            value={row.label}
            onChange={(e) => update(i, 'label', e.target.value)}
          />
          <input
            placeholder="Text under, till exempel 12 st"
            value={row.units}
            onChange={(e) => update(i, 'units', e.target.value)}
          />
          <input
            placeholder="Enhet, till exempel kg"
            value={row.unitLabel}
            onChange={(e) => update(i, 'unitLabel', e.target.value)}
          />
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Pris"
            value={row.price}
            onChange={(e) => update(i, 'price', e.target.value)}
          />
          <button type="button" className="order-delete" onClick={() => removeRow(i)}>
            Ta bort
          </button>
        </div>
      ))}

      <div className="pack-editor-actions">
        <button type="button" className="login-btn" onClick={addRow}>
          + Lägg till förpackning
        </button>
        <button type="button" className="login-btn" onClick={() => onSave(rows)}>
          Spara
        </button>
        {canReset && (
          <button type="button" className="login-btn danger-btn" onClick={onReset}>
            Återställ till standard
          </button>
        )}
      </div>
    </div>
  );
}

export default function Admin() {
  const { products, getPrice, getPacks, hasCustomPacks, hasOverride, reload } =
    usePrices();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [unseen, setUnseen] = useState(0);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);

  async function loadOrders(showError = false) {
    try {
      setOrders(await api('/orders'));
      const { count } = await api('/orders/unseen-count');
      setUnseen(count);
    } catch (err) {
      // Polling errors stay quiet, so the toast does not flicker every 5 seconds
      if (showError) setMessage(err.message);
    }
  }

  useEffect(() => {
    loadOrders(true);
    const timer = setInterval(() => {
      // Skip the request while the browser tab is hidden
      if (!document.hidden) loadOrders(false);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Hide the message after a few seconds
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 3000);
    return () => clearTimeout(t);
  }, [message]);

  async function savePrice(product, pack, input) {
    const value = input.value;
    const url = '/prices/' + product.id + '/' + pack.id;
    const was =
      hasOverride(product, pack.id) || pack.id === 'styck'
        ? String(getPrice(product, pack.id))
        : '';

    // Validate before sending, and put the old value back if it is wrong
    if (value !== '') {
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) {
        input.value = was;
        setMessage('Priset måste vara ett tal som är 0 eller mer.');
        return;
      }
    } else if (pack.id === 'styck' && !hasOverride(product, 'styck')) {
      input.value = was;
      setMessage('Styckpriset kan inte vara tomt.');
      return;
    }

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
      input.value = was;
      setMessage(err.message);
    }
  }

  async function savePacks(product, rows) {
    const cleaned = rows.map((r) => ({
      ...r,
      label: r.label.trim(),
      price: Number(r.price),
    }));
    if (cleaned.length === 0) {
      setMessage('Minst en förpackning behövs.');
      return;
    }
    if (cleaned.some((r) => !r.label || !Number.isFinite(r.price) || r.price < 0)) {
      setMessage('Varje förpackning behöver namn och ett giltigt pris.');
      return;
    }
    try {
      await api('/packs/' + product.id, 'PUT', { packs: cleaned });
      await reload();
      setEditingId(null);
      setMessage('Förpackningarna sparades.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function resetPacks(product) {
    try {
      await api('/packs/' + product.id, 'DELETE');
      await reload();
      setEditingId(null);
      setMessage('Standardförpackningar återställda.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function markSeen() {
    try {
      await api('/orders/mark-seen', 'PUT');
      loadOrders(true);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function deleteOrder(id) {
    if (!window.confirm('Ta bort den här beställningen?')) return;
    try {
      await api('/orders/' + id, 'DELETE');
      setMessage('Beställningen togs bort.');
      loadOrders(true);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function deleteAllOrders() {
    if (!window.confirm('Ta bort ALLA beställningar? Det går inte att ångra.')) return;
    try {
      await api('/orders', 'DELETE');
      setMessage('Alla beställningar togs bort.');
      loadOrders(true);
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
            <span className="admin-price-col" />
          </div>

          {shown.map((p) => (
            <div key={p.id}>
              <div className="admin-price-row">
                <span style={{ flex: 1 }}>{p.name}</span>

                {hasCustomPacks(p) ? (
                  // Custom packs: show them as text, edit them in the editor
                  <span className="admin-muted" style={{ flex: 1 }}>
                    {getPacks(p)
                      .map((k) => k.label + ' ' + getPrice(p, k.id) + ' Kr')
                      .join(' · ')}
                  </span>
                ) : (
                  PACKS.map((pack) => (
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
                        if (e.target.value !== was) savePrice(p, pack, e.target);
                      }}
                    />
                  ))
                )}

                <button
                  type="button"
                  className="login-btn"
                  onClick={() => setEditingId(editingId === p.id ? null : p.id)}
                >
                  Förpackningar
                </button>
              </div>

              {editingId === p.id && (
                <PackEditor
                  initial={getPacks(p).map((k) => ({
                    id: k.id,
                    label: k.label,
                    units: k.units,
                    unitLabel: k.unitLabel,
                    price: getPrice(p, k.id),
                  }))}
                  canReset={hasCustomPacks(p)}
                  onSave={(rows) => savePacks(p, rows)}
                  onReset={() => resetPacks(p)}
                />
              )}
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