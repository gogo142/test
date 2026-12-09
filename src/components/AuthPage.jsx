import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ onDone, onBack }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (mode === 'register' && !form.name.trim()) e.name = 'Vänligen ange ditt namn';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Ange en giltig email';
    if (mode === 'register' && !/^[+\d\s()-]{7,}$/.test(form.phone)) {
      e.phone = 'Ange ett giltigt mobilnummer ';
    }
    if (form.password.length < 6) e.password = 'Ange minst 6 tecken';
    if (mode === 'register' && form.confirm !== form.password) {
      e.confirm = 'Lösenord matchar inte';
    }
    return e;
  }

async function handleSubmit(ev) {
    ev.preventDefault();
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const result = await (mode === 'login'
    ? login({ email: form.email, password: form.password })
    : register(form));

    if (!result.ok) {
    setServerError(result.error);
    return;
    }
    onDone();
  }

  function switchMode(next) {
    setMode(next);
    setErrors({});
    setServerError('');
  }

  return (
    <section className="auth-page">
      <button className="link-btn" onClick={onBack}>← Tillbaka till produkterna</button>

      <div className="auth-card">
        <div className="auth-tabs">
          <button
            className={mode === 'login' ? 'tab active' : 'tab'}
            onClick={() => switchMode('login')}
          >
            Logga in
          </button>
          <button
            className={mode === 'register' ? 'tab active' : 'tab'}
            onClick={() => switchMode('register')}
          >
            Skapa konto
          </button>
        </div>

        <div className='login_title'>{mode === 'login' ? 'Välkommen' : 'Gå med PrimaFresh'}</div>

        <form onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <label className="field">
              <span>Namn</span>
              <input value={form.name} onChange={(e) => update('name', e.target.value)} />
              {errors.name && <span className="error">{errors.name}</span>}
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </label>

          {mode === 'register' && (
            <label className="field">
              <span>Mobilnummer</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
              {errors.phone && <span className="error">{errors.phone}</span>}
            </label>
          )}

          <label className="field">
            <span>Lösenord</span>
            <input
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
            />
            {errors.password && <span className="error">{errors.password}</span>}
          </label>

          {mode === 'register' && (
            <label className="field">
              <span>Bekräfta lösenord</span>
              <input
                type="password"
                autoComplete="new-password"
                value={form.confirm}
                onChange={(e) => update('confirm', e.target.value)}
              />
              {errors.confirm && <span className="error">{errors.confirm}</span>}
            </label>
          )}

          {serverError && <p className="error server-error">Fel email eller lösenord</p>}
          <div className='btn_con'>
            <button type="submit" className="login_btn">
              {mode === 'login' ? 'Logga in' : 'Skapa konto'}
            </button>
          </div>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? (
            <>Ny här? <button className="link-btn" onClick={() => switchMode('register')}>Skapa konto</button></>
          ) : (
            <>Har du redan ett konto? <button className="link-btn" onClick={() => switchMode('login')}>Logga in</button></>
          )}
        </p>
      </div>
    </section>
  );
}