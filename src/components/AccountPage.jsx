import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AccountPage({ onBack, onDeleted }) {
  const { user, deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <section className="auth-page">
        <button className="link-btn" onClick={onBack}>← Tillbaka till produkterna</button>
        <p>Du måste logga in.</p>
      </section>
    );
  }

  async function handleDelete(e) {
    e.preventDefault();
    setError('');
    if (!confirmed) {
      setError('Bekräfta att du vill ta bort kontot.');
      return;
    }
    setBusy(true);
    const result = await deleteAccount(password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onDeleted();
  }

  return (
    <section className="auth-page">
      <button className="link-btn" onClick={onBack}>← Tillbaka till produkterna</button>
      <div className="auth-card">
        <h2 className='account_title'>Mitt konto</h2>
        <p><strong>Namn:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Mobilnummer:</strong> {user.phone}</p>

        <h3>Ta bort mitt konto</h3>
        <p>
          Kontot och dina uppgifter tas bort och kan inte återställas.
          Dina tidigare beställningar sparas hos oss.
        </p>

        <form onSubmit={handleDelete} noValidate>
          <label className="field">
            <span className='password'>Lösenord</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <label style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            <span>Ja, jag vill ta bort mitt konto</span>
          </label>

          {error && <p className="error server-error">{error}</p>}
          <div className='auth_btn_con'>
          <button
            type="submit"
            className="auth-btn"
            style={{ background: '#b00020' }}
            disabled={busy}
          >
            {busy ? 'Tar bort...' : 'Ta bort mitt konto'}
          </button>
          </div>
        </form>
      </div>
    </section>
  );
}