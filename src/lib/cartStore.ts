"use client";

import { useState, useEffect } from "react";
import { trackAddToCart } from "./gtm";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  size?: string;
  color?: string;
  quantity: number;
}

const CART_KEY = "rayyancart_items";
const CART_DRAWER_KEY = "rayyancart_drawer_open";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(CART_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    if (Array.isArray(parsed)) {
      return parsed.filter(item => item && typeof item === "object" && typeof item.id === "string");
    }
    return [];
  } catch (e) {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}

export function addToCart(item: Omit<CartItem, "quantity">, qty = 1) {
  const current = getCart();
  const existingIndex = current.findIndex(
    (i) => i.id === item.id && i.size === item.size && i.color === item.color
  );

  let updated: CartItem[];
  if (existingIndex > -1) {
    updated = [...current];
    updated[existingIndex].quantity += qty;
  } else {
    updated = [...current, { ...item, quantity: qty }];
  }

  saveCart(updated);
  trackAddToCart({ ...item, quantity: qty });
  openCartDrawer();
}

export function removeFromCart(id: string, size?: string, color?: string) {
  const current = getCart();
  const updated = current.filter((i) => !(i.id === id && i.size === size && i.color === color));
  saveCart(updated);
}

export function updateQty(id: string, qty: number, size?: string, color?: string) {
  const current = getCart();
  if (qty <= 0) {
    removeFromCart(id, size, color);
    return;
  }
  const updated = current.map((i) =>
    i.id === id && i.size === size && i.color === color ? { ...i, quantity: qty } : i
  );
  saveCart(updated);
}

export function openCartDrawer() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("open-cart-drawer"));
}

export function closeCartDrawer() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("close-cart-drawer"));
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems(getCart());

    const handleUpdate = () => setItems(getCart());
    const handleOpen = () => setIsOpen(true);
    const handleClose = () => setIsOpen(false);

    window.addEventListener("cart-updated", handleUpdate);
    window.addEventListener("open-cart-drawer", handleOpen);
    window.addEventListener("close-cart-drawer", handleClose);

    return () => {
      window.removeEventListener("cart-updated", handleUpdate);
      window.removeEventListener("open-cart-drawer", handleOpen);
      window.removeEventListener("close-cart-drawer", handleClose);
    };
  }, []);

  const safeItems = Array.isArray(items) ? items : [];
  const totalAmount = safeItems.reduce((acc, item) => acc + (Number(item?.price) || 0) * (Number(item?.quantity) || 1), 0);
  const totalCount = safeItems.reduce((acc, item) => acc + (Number(item?.quantity) || 1), 0);

  return {
    items,
    totalAmount,
    totalCount,
    isOpen,
    setIsOpen,
    addToCart,
    removeFromCart,
    updateQty,
    openCartDrawer,
    closeCartDrawer,
  };
}
