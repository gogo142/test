import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api'; // adjust the path if your api.js lives elsewhere

const AuthContext = createContext(null);

const SESSION_KEY = 'currentUser';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else localStorage.removeItem(SESSION_KEY);
  }, [user]);

  async function register({ name, email, phone, password }) {
    try {
      const data = await api('/auth/register', 'POST', { name, email, phone, password });
      localStorage.setItem('token', data.token);
      setUser(data.user);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async function login({ email, password }) {
    try {
      const data = await api('/auth/login', 'POST', { email, password });
      localStorage.setItem('token', data.token);
      setUser(data.user);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  async function deleteAccount(password) {
  try {
    await api('/auth/me', 'DELETE', { password });
    localStorage.removeItem('token');
    if (user) localStorage.removeItem('cart-' + user.id);
    setUser(null);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

  return (
    <AuthContext.Provider value={{ user, register, login, logout, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}