import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'users';
const SESSION_KEY = 'currentUser';

function readUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else localStorage.removeItem(SESSION_KEY);
  }, [user]);

  // PROTOTYPE ONLY: replace with a real backend call later.
  function register({ name, email, phone, password }) {
    const users = readUsers();
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) return { ok: false, error: 'An account with this email already exists.' };

    const newUser = { id: Date.now(), name, email, phone, password };
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));

    const { password: _pw, ...safeUser } = newUser;
    setUser(safeUser);
    return { ok: true };
  }

  // PROTOTYPE ONLY: replace with a real backend call later.
  function login({ email, password }) {
    const found = readUsers().find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) return { ok: false, error: 'Wrong email or password.' };

    const { password: _pw, ...safeUser } = found;
    setUser(safeUser);
    return { ok: true };
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}