import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';
import { products, getPack } from '../data/products';

const PriceContext = createContext(null);

const keyOf = (productId, packId) => productId + ':' + packId;

export function PriceProvider({ children }) {
  const [overrides, setOverrides] = useState({});

  async function reload() {
    try {
      const list = await api('/prices');
      const map = {};
      list.forEach((o) => {
        map[keyOf(o.productId, o.packId || 'styck')] = o.price;
      });
      setOverrides(map);
    } catch (err) {
      // If the back end is down, the default prices are used.
    }
  }

  useEffect(() => {
    reload();
  }, []);

  // True if the admin has set this price by hand
  function hasOverride(product, packId = 'styck') {
    return overrides[keyOf(product.id, packId)] !== undefined;
  }

  function getPrice(product, packId = 'styck') {
    const own = overrides[keyOf(product.id, packId)];
    if (own !== undefined) return own;
    // Default: the Styck price times the units in the pack
    const styck = overrides[keyOf(product.id, 'styck')] ?? product.price;
    return Math.round(styck * getPack(packId).units * 100) / 100;
  }

  return (
    <PriceContext.Provider value={{ getPrice, hasOverride, reload, products }}>
      {children}
    </PriceContext.Provider>
  );
}

export function usePrices() {
  const ctx = useContext(PriceContext);
  if (!ctx) throw new Error('usePrices must be used inside PriceProvider');
  return ctx;
}