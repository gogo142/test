import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

function cartKey(user) {
  return user ? 'cart-' + user.id : null;
}

function lineKeyOf(productId, packId) {
  return productId + ':' + packId;
}

function loadCart(key) {
  if (!key) return [];
  try {
    const saved = localStorage.getItem(key);
    const items = saved ? JSON.parse(saved) : [];
    // Upgrade carts saved before packs existed
    return items.map((i) => ({
      packId: 'styck',
      packLabel: 'Styck',
      units: 1,
      ...i,
      lineKey: i.lineKey || lineKeyOf(i.id, i.packId || 'styck'),
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const key = cartKey(user);
  const [items, setItems] = useState(() => loadCart(key));
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems(loadCart(key));
    setIsOpen(false);
  }, [key]);

  useEffect(() => {
    if (key) localStorage.setItem(key, JSON.stringify(items));
  }, [items, key]);

  // pack = { id, label, units }, price = the price of that pack
  function addItem(product, pack, price, quantity = 1) {
    const lineKey = lineKeyOf(product.id, pack.id);
    setItems((current) => {
      const existing = current.find((i) => i.lineKey === lineKey);
      if (existing) {
        return current.map((i) =>
          i.lineKey === lineKey
            ? { ...i, price, quantity: i.quantity + quantity }
            : i
        );
      }
      return [
        ...current,
        {
          lineKey,
          id: product.id,
          name: product.name,
          image: product.image,
          packId: pack.id,
          packLabel: pack.label,
          units: pack.units,
          price,
          quantity,
        },
      ];
    });
    setIsOpen(true);
  }

  function removeItem(lineKey) {
    setItems((current) => current.filter((i) => i.lineKey !== lineKey));
  }

  function updateQuantity(lineKey, quantity) {
    setItems((current) =>
      current.map((i) => (i.lineKey === lineKey ? { ...i, quantity } : i))
    );
  }

  function clearCart() {
    setItems([]);
  }

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items, itemCount, subtotal, isOpen, setIsOpen,
        addItem, removeItem, updateQuantity, clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}