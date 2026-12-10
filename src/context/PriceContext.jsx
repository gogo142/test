import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';
import { products, PACKS } from '../data/products';

const PriceContext = createContext(null);

const keyOf = (productId, packId) => productId + ':' + packId;

export function PriceProvider({ children }) {
  const [overrides, setOverrides] = useState({});
  const [customPacks, setCustomPacks] = useState({});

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
    try {
      const list = await api('/packs');
      const map = {};
      list.forEach((o) => {
        map[o.productId] = o.packs;
      });
      setCustomPacks(map);
    } catch (err) {
      // No custom packs if the back end is down.
    }
  }

  useEffect(() => {
    reload();
  }, []);

  // True if this product has packs set by the admin
  function hasCustomPacks(product) {
    return Boolean(customPacks[product.id]);
  }

  // The packs for one product: custom ones, or the old defaults
  function getPacks(product) {
    const own = customPacks[product.id];
    if (own) return own;
    return PACKS.map((p) => ({
      id: p.id,
      label: p.label,
      units: p.units + ' st',
      unitLabel: 'st',
      multiplier: p.units,
    }));
  }

  function getPack(product, packId) {
    const list = getPacks(product);
    return list.find((p) => p.id === packId) || list[0];
  }

  // True if the admin has set this default price by hand
  function hasOverride(product, packId = 'styck') {
    return overrides[keyOf(product.id, packId)] !== undefined;
  }

  function getPrice(product, packId = 'styck') {
    const own = customPacks[product.id];
    if (own) {
      const pack = own.find((p) => p.id === packId) || own[0];
      return pack.price;
    }
    const specific = overrides[keyOf(product.id, packId)];
    if (specific !== undefined) return specific;

    // Default: the Styck price times the units in the pack
    const styck = overrides[keyOf(product.id, 'styck')] ?? product.price;
    const pack = PACKS.find((p) => p.id === packId) || PACKS[0];
    return Math.round(styck * pack.units * 100) / 100;
  }

  return (
    <PriceContext.Provider
      value={{
        getPrice,
        getPacks,
        getPack,
        hasCustomPacks,
        hasOverride,
        reload,
        products,
      }}
    >
      {children}
    </PriceContext.Provider>
  );
}

export function usePrices() {
  const ctx = useContext(PriceContext);
  if (!ctx) throw new Error('usePrices must be used inside PriceProvider');
  return ctx;
}