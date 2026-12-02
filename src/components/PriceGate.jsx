import { useAuth } from '../context/AuthContext';

export default function PriceGate({ children, onLogin, compact }) {
  const { user } = useAuth();

  if (user) return children;

  return (
    <button className={compact ? 'price-locked compact' : 'price-locked'} onClick={onLogin}>
      🔒 Logga in för att se pris
    </button>
  );
}
