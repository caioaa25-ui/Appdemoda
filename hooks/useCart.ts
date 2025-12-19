
import { useState, useEffect } from 'react';
import { OrderItem } from '../types';

export const useCart = () => {
  const [cart, setCart] = useState<OrderItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item: OrderItem) => {
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.productId === item.productId && i.tamanho === item.tamanho && i.cor === item.cor
      );
      if (existing) {
        return prev.map((i) =>
          i.productId === item.productId && i.tamanho === item.tamanho && i.cor === item.cor
            ? { ...i, quantidade: i.quantidade + item.quantidade }
            : i
        );
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (productId: string, tamanho: string, cor: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.tamanho === tamanho && i.cor === cor)));
  };

  const updateQuantity = (productId: string, tamanho: string, cor: string, quantity: number) => {
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.tamanho === tamanho && i.cor === cor
          ? { ...i, quantidade: Math.max(1, quantity) }
          : i
      )
    );
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((acc, item) => acc + item.preco * item.quantidade, 0);

  return { cart, addToCart, removeFromCart, updateQuantity, clearCart, total };
};
