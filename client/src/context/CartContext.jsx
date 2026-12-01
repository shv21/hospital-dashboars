import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('nt_pharmacy_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('nt_pharmacy_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (medicine, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i._id === medicine._id);
      if (existing) {
        return prev.map((i) => (i._id === medicine._id ? { ...i, quantity: i.quantity + qty } : i));
      }
      return [...prev, { ...medicine, quantity: qty }];
    });
  };

  const updateQty = (id, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i._id !== id));
      return;
    }
    setItems((prev) => prev.map((i) => (i._id === id ? { ...i, quantity } : i)));
  };

  const removeItem = (id) => setItems((prev) => prev.filter((i) => i._id !== id));
  const clearCart = () => setItems([]);

  const subtotal = items.reduce((sum, i) => sum + (Number(i.price) || 0) * i.quantity, 0);
  const requiresPrescription = items.some((i) => i.requiresPrescription);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clearCart, subtotal, requiresPrescription, count }}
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

