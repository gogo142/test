import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

function cartKey(user) {
  return user ? 'cart-' + user.id : null;
}

function loadCart(key) {
  if (!key) return [];
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const key = cartKey(user);

  const [items, setItems] = useState(() => loadCart(key));
  const [isOpen, setIsOpen] = useState(false);

  // When the user changes (login or logout), load that user's cart
  useEffect(() => {
    setItems(loadCart(key));
    setIsOpen(false);
  }, [key]);

  // Save the cart under the user's own key
  useEffect(() => {
    if (key) localStorage.setItem(key, JSON.stringify(items));
  }, [items, key]);

  function addItem(product, quantity = 1) {
    setItems((current) => {
      const existing = current.find((i) => i.id === product.id);
      if (existing) {
        return current.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...current,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity,
        },
      ];
    });
    setIsOpen(true);
  }

  function removeItem(id) {
    setItems((current) => current.filter((i) => i.id !== id));
  }

  function updateQuantity(id, quantity) {
    setItems((current) =>
      current.map((i) => (i.id === id ? { ...i, quantity } : i))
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
        items,
        itemCount,
        subtotal,
        isOpen,
        setIsOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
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