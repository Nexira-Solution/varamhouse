'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'lb_wishlist_v1';

const toastStyle = {
  fontFamily: 'var(--font-body), Outfit, sans-serif',
  fontSize: '12.5px',
  fontWeight: 500,
  color: '#FFF8F1',
  background: '#211B1B',
  borderRadius: '2px',
  padding: '11px 16px',
  boxShadow: '0 10px 30px -10px rgba(33, 27, 27, 0.35)',
  borderLeft: '2px solid #EFC0AB',
};

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const wishlistRef = useRef([]);

  const commit = useCallback((next) => {
    wishlistRef.current = next;
    setWishlist(next);
  }, []);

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
    if (loaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));
      } catch {}
    }
  }, [wishlist, loaded]);

  const addToWishlist = useCallback(
    (productId) => {
      if (wishlistRef.current.includes(productId)) return;
      commit([...wishlistRef.current, productId]);
      toast.success('Saved to wishlist', {
        id: 'wishlist-toast',
        style: toastStyle,
        iconTheme: { primary: '#EFC0AB', secondary: '#211B1B' },
      });
    },
    [commit]
  );

  const removeFromWishlist = useCallback(
    (productId) => {
      if (!wishlistRef.current.includes(productId)) return;
      commit(wishlistRef.current.filter((id) => id !== productId));
      toast('Removed from wishlist', {
        id: 'wishlist-toast',
        style: { ...toastStyle, borderLeftColor: '#D9BBA8' },
      });
    },
    [commit]
  );

  const toggleWishlist = useCallback(
    (productId) => {
      const exists = wishlistRef.current.includes(productId);
      const next = exists
        ? wishlistRef.current.filter((id) => id !== productId)
        : [...wishlistRef.current, productId];
      commit(next);
      toast(exists ? 'Removed from wishlist' : 'Saved to wishlist', {
        id: 'wishlist-toast',
        style: exists ? { ...toastStyle, borderLeftColor: '#D9BBA8' } : toastStyle,
      });
    },
    [commit]
  );

  const isWishlisted = useCallback((productId) => wishlist.includes(productId), [wishlist]);

  return (
    <WishlistContext.Provider
      value={{ wishlist, addToWishlist, removeFromWishlist, toggleWishlist, isWishlisted }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
