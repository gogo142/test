import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isOpen, setIsOpen] = useState(false);

  // Save the cart whenever it changes.
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  function addItem(product, quantity) {
    setItems((current) => {
      const existing = current.find((i) => i.id === product.id);
      if (existing) {
        const newQty = Math.min(product.stock, +(existing.quantity + quantity).toFixed(2));
        return current.map((i) =>
          i.id === product.id ? { ...i, quantity: newQty } : i
        );
      }
      return [
        ...current,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          unit: product.unit,
          stock: product.stock,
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

  const itemCount = items.length;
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