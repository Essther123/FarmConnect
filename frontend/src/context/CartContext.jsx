import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], total_amount: 0 });

  const fetchCart = async () => {
    if (!user) {
      setCart({ items: [], total_amount: 0 });
      return;
    }
    try {
      const { data } = await api.get("/orders/cart/");
      setCart(data);
    } catch {
      setCart({ items: [], total_amount: 0 });
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await api.post("/orders/cart/", { product_id: productId, quantity });
    setCart(data);
    return data;
  };

  const updateItem = async (itemId, quantity) => {
    const { data } = await api.patch("/orders/cart/", { item_id: itemId, quantity });
    setCart(data);
    return data;
  };

  const removeItem = async (itemId) => {
    const { data } = await api.delete(`/orders/cart/?item_id=${itemId}`);
    setCart(data);
    return data;
  };

  return (
    <CartContext.Provider value={{ cart, fetchCart, addToCart, updateItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
