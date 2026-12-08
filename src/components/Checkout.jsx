import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

// Fill these in from your EmailJS account.
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';

export default function Checkout({ onBack }) {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user ? user.name : '',
    phone: user ? user.phone : '',
    email: user ? user.email : '',
    address: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Ange ditt namn';
    if (!/^[+\d\s()-]{7,}$/.test(form.phone)) e.phone = 'Ange ett giltigt mobilnummer';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Ange en giltig e-postadress';
    if (!form.address.trim()) e.address = 'Ange din adress';
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // PACK: the email text shows the pack instead of the missing i.unit
    const orderLines = items
      .map(
        (i) =>
          `${i.name} (${i.packLabel}, ${i.units} styck) x ${i.quantity} = ${(i.price * i.quantity).toFixed(2)}`
      )
      .join('\n');

    const params = {
      customer_name: form.name,
      customer_phone: form.phone,
      customer_email: form.email,
      address: form.address,
      notes: form.notes || '-',
      order_lines: orderLines,
      order_amount: subtotal.toFixed(2),
    };

    setSending(true);
    setSendError('');
    try {
      // Save the order to MongoDB first
      await api('/orders', 'POST', {
        // PACK: the three new fields go with every line
        lines: items.map((i) => ({
          productId: i.id,
          name: i.name,
          packId: i.packId,
          packLabel: i.packLabel,
          units: i.units,
          quantity: i.quantity,
          price: i.price,
        })),
        total: subtotal,
      });

      // Then send the email
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params, {
        publicKey: EMAILJS_PUBLIC_KEY,
      });

      clearCart();
      setSent(true);
    } catch (err) {
      setSendError('Något gick fel. Försök igen.');
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <section className="checkout">
        <h2>Tack för din beställning!</h2>
        <p>Vi har tagit emot din beställning och hör av oss snart.</p>
        <button className="link-btn" onClick={onBack}>Tillbaka till produkterna</button>
      </section>
    );
  }

  // Guests cannot check out
  if (!user) {
    return (
      <section className="checkout">
        <h2>Beställning</h2>
        <p>Du måste logga in för att beställa.</p>
        <button className="link-btn" onClick={onBack}>Tillbaka till produkterna</button>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="checkout">
        <h2>Beställning</h2>
        <p>Din korg är tom.</p>
        <button className="link-btn" onClick={onBack}>Tillbaka till produkterna</button>
      </section>
    );
  }

  return (
    <section className="checkout">
      <button className="link-btn" onClick={onBack}>← Tillbaka till produkterna</button>
      <h2>Beställning</h2>

      <form onSubmit={handleSubmit} className="checkout-grid" noValidate>
        <div className="checkout-main">
          <fieldset>
            <legend>Din information</legend>

            <Field label="Namn" error={errors.name}>
              <input value={form.name} onChange={(e) => update('name', e.target.value)} />
            </Field>

            <Field label="Mobilnummer" error={errors.phone}>
              <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            </Field>

            <Field label="Email" error={errors.email}>
              <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
            </Field>

            <Field label="Adress" error={errors.address}>
              <input value={form.address} onChange={(e) => update('address', e.target.value)} />
            </Field>

            <Field label="Meddelande (frivilligt)">
              <textarea rows="2" value={form.notes} onChange={(e) => update('notes', e.target.value)} />
            </Field>
          </fieldset>
        </div>

        <aside className="checkout-summary">
          <h3>Order</h3>
          <ul>
            {/* PACK: key is the line key, and the pack shows after the name */}
            {items.map((i) => (
              <li key={i.lineKey}>
                <span>{i.name} ({i.packLabel}) × {i.quantity}</span>
                <span>{(i.price * i.quantity).toFixed(2)} Kr</span>
              </li>
            ))}
          </ul>
          <div className="summary-line total">
            <strong>Totalt</strong>
            <strong>{subtotal.toFixed(2)} Kr</strong>
          </div>
          {sendError && <p className="error">{sendError}</p>}
          <button type="submit" className="checkout-btn" disabled={sending}>
            {sending ? 'Skickar...' : 'Skicka beställning'}
          </button>
        </aside>
      </form>
    </section>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <span className="error">{error}</span>}
    </label>
  );
}