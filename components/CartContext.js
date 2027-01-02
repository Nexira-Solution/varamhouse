'use client';

import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { totalPiecesOf } from '@/lib/comboPieces';

const CartContext = createContext(null);
const STORAGE_KEY = 'lb_cart_v1';

// Varam House toast styling
const toastBase = {
  duration: 2800,
  style: {
    fontFamily: 'var(--font-body), DM Sans, sans-serif',
    fontSize: '12.5px',
    fontWeight: 500,
    color: '#FFF8F1',
    background: '#211B1B',
    borderRadius: '2px',
    padding: '11px 16px',
    boxShadow: '0 10px 30px -10px rgba(33, 27, 27, 0.35)',
    borderLeft: '2px solid #EFC0AB',
  },
};

function brandToast(message, opts = {}) {
  return toast(
    () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span>{message}</span>
        <span
          style={{
            fontSize: 9,
            color: '#EFC0AB',
            fontWeight: 500,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
          }}
        >
          Varam House
        </span>
      </div>
    ),
    { ...toastBase, ...opts }
  );
}

const warnStyle = { ...toastBase.style, borderLeftColor: '#D9BBA8' };
const errorStyle = { ...toastBase.style, borderLeftColor: '#E07B67' };

function selKey(i) {
  const sel = Array.isArray(i.customSelections) ? i.customSelections : [];
  if (!sel.length) return '';
  return sel.map((s) => `${s.group}:${s.choice}`).sort().join('|');
}

export function formatSelections(i) {
  const sel = Array.isArray(i.customSelections) ? i.customSelections : [];
  return sel
    .filter((s) => s && s.choice)
    .map((s) => (s.group ? `${s.group}: ${s.choice}` : String(s.choice)))
    .join(' · ');
}

const sourceOf = (i) => (i.priceSource === 'discount' ? 'discount' : 'regular');

function sameLine(a, b) {
  return (
    (a.productId || '') === (b.productId || '') &&
    (a.variantId || '') === (b.variantId || '') &&
    (a.size || '') === (b.size || '') &&
    (a.comboId || '') === (b.comboId || '') &&
    (a.packKey || '') === (b.packKey || '') &&
    (a.sleeveType || '') === (b.sleeveType || '') &&
    (a.zipType || '') === (b.zipType || '') &&
    (a.pantOption?.id || '') === (b.pantOption?.id || '') &&
    (a.shawlOption?.id || '') === (b.shawlOption?.id || '') &&
    sourceOf(a) === sourceOf(b) &&
    selKey(a) === selKey(b)
  );
}

function mergeLine(list, item) {
  const idx = list.findIndex((i) => sameLine(i, item));
  const stockLimit = typeof item.stock === 'number' ? item.stock : Infinity;

  if (idx > -1) {
    const currentQty = list[idx].qty;
    if (currentQty >= stockLimit) return { list, status: 'blocked' };

    const desiredQty = currentQty + item.qty;
    const finalQty = Math.min(desiredQty, stockLimit);
    const copy = [...list];
    copy[idx] = {
      ...copy[idx],
      qty: finalQty,
      stock: stockLimit,
      pieces: item.pieces ?? copy[idx].pieces,
    };
    return { list: copy, status: finalQty < desiredQty ? 'clamped' : 'added' };
  }

  if (stockLimit <= 0) return { list, status: 'blocked' };

  const finalQty = Math.min(item.qty, stockLimit);
  return {
    list: [...list, { ...item, qty: finalQty }],
    status: finalQty < item.qty ? 'clamped' : 'added',
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [taxBreakdown, setTaxBreakdown] = useState(null);
  const [taxLoading, setTaxLoading] = useState(false);
  const [taxError, setTaxError] = useState('');

  const itemsRef = useRef([]);

  const commit = useCallback((next) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) commit(parsed);
      }
    } catch {}
    setLoaded(true);
  }, [commit]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  useEffect(() => {
    if (!loaded) return undefined;
    if (items.length === 0) {
      setTaxBreakdown({ lines: [], baseAmount: 0, taxAmount: 0, inclusiveAmount: 0 });
      setTaxError('');
      setTaxLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setTaxLoading(true);
    setTaxError('');
    setTaxBreakdown(null);
    fetch('/api/tax/breakdown', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((item) => ({ key: cartKey(item), price: item.price, qty: item.qty })),
      }),
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not calculate tax breakdown');
        setTaxBreakdown(data);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setTaxError(error.message || 'Could not calculate tax breakdown');
          setTaxBreakdown(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setTaxLoading(false);
      });

    return () => controller.abort();
  }, [items, loaded]);

  const addItem = useCallback((item, opts = {}) => {
    const { list, status } = mergeLine(itemsRef.current, item);

    if (status === 'blocked') {
      brandToast('Sorry, this piece is currently out of stock', { style: errorStyle });
      return;
    }

    commit(list);

    if (status === 'clamped') {
      brandToast('Quantity adjusted to available stock', { style: warnStyle });
    } else {
      brandToast('Added to your shopping bag');
    }

    if (opts.openDrawer !== false) {
      setIsDrawerOpen(true);
    }
  }, [commit]);

  const addItems = useCallback((newItems, opts = {}) => {
    let next = itemsRef.current;
    let blockedCount = 0;
    let clampedCount = 0;
    let addedCount = 0;

    for (const item of newItems) {
      const { list, status } = mergeLine(next, item);
      next = list;
      if (status === 'blocked') blockedCount++;
      else {
        addedCount++;
        if (status === 'clamped') clampedCount++;
      }
    }

    if (next !== itemsRef.current) commit(next);

    if (addedCount === 0 && blockedCount > 0) {
      brandToast('Sorry, those pieces are out of stock', { style: errorStyle });
      return;
    }

    if (clampedCount > 0 || blockedCount > 0) {
      brandToast('Added to bag — some quantities limited by stock', { style: warnStyle });
    } else {
      brandToast('Added to your shopping bag');
    }

    if (opts.openDrawer !== false && addedCount > 0) {
      setIsDrawerOpen(true);
    }
  }, [commit]);

  const updateQty = useCallback((key, qty) => {
    let hitMax = null;

    const next = itemsRef.current.map((i) => {
      if (cartKey(i) !== key) return i;
      const max = typeof i.stock === 'number' ? i.stock : Infinity;
      if (qty > max) hitMax = max;
      return { ...i, qty: Math.max(1, Math.min(qty, max)) };
    });

    commit(next);

    if (hitMax !== null) {
      brandToast(`Only ${hitMax} left in stock`, { style: warnStyle });
    }
  }, [commit]);

  const removeItem = useCallback((key) => {
    commit(itemsRef.current.filter((i) => cartKey(i) !== key));
    brandToast('Removed from your bag', { style: warnStyle });
  }, [commit]);

  const setItemStock = useCallback((key, stock) => {
    commit(
      itemsRef.current.map((i) => {
        if (cartKey(i) !== key) return i;
        return { ...i, stock, qty: Math.max(1, Math.min(i.qty, stock)) };
      })
    );
  }, [commit]);

  const clearCart = useCallback(() => {
    commit([]);
  }, [commit]);

  const value = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const count = items.reduce((s, i) => s + i.qty, 0);
    const totalPieces = totalPiecesOf(items);

    return {
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      taxBreakdown,
      taxLoading,
      taxError,
      addItem,
      addItems,
      updateQty,
      removeItem,
      setItemStock,
      clearCart,
      subtotal,
      count,
      totalPieces,
    };
  }, [items, isDrawerOpen, openDrawer, closeDrawer, taxBreakdown, taxLoading, taxError, addItem, addItems, updateQty, removeItem, setItemStock, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function cartKey(i) {
  return [
    i.productId,
    i.variantId,
    i.size,
    i.comboId,
    i.packKey,
    i.sleeveType,
    i.zipType,
    i.pantOption?.id,
    i.shawlOption?.id,
    sourceOf(i) === 'discount' ? 'disc' : '',
    selKey(i),
  ].filter(Boolean).join('-');
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
