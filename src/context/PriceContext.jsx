import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';
import { products } from '../data/products';

const PriceContext = createContext(null);

export function PriceProvider({ children }) {
  const [overrides, setOverrides] = useState({});

  async function reload() {
    try {
      const list = await api('/prices');
      const map = {};
      list.forEach((o) => {
        map[o.productId] = o.price;
      });
      setOverrides(map);
    } catch (err) {
      // If the back end is down, the prices from the products file are used.
    }
  }

  useEffect(() => {
    reload();
  }, []);

  function getPrice(product) {
    return overrides[product.id] ?? product.price;
  }

  return (
    <PriceContext.Provider value={{ getPrice, reload, products }}>
      {children}
    </PriceContext.Provider>
  );
}

export function usePrices() {
  const ctx = useContext(PriceContext);
  if (!ctx) throw new Error('usePrices must be used inside PriceProvider');
  return ctx;
}