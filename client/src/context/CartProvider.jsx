import { useEffect, useState } from "react";
import { CartContext } from "./CartContext";

const STORAGE_KEY = "aryan-shop-cart";

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item) => item?.variantId)
      : [];
  } catch {
    return [];
  }
}

function getItemKey(variant) {
  return String(variant.id);
}

function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error(err);
    }
  }, [items]);

  function addItem(product, variant, quantity = 1) {
    const stock = Number(variant.stock);
    if (stock < 1) return;

    const key = getItemKey(variant);

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);

      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? {
                ...item,
                quantity: Math.min(item.quantity + quantity, item.stock),
              }
            : item,
        );
      }

      return [
        ...prev,
        {
          key,
          variantId: variant.id,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          size: variant.size,
          colorName: variant.color_name,
          colorHex: variant.color_hex,
          stock,
          quantity: Math.min(quantity, stock),
        },
      ];
    });
  }

  function updateQuantity(key, quantity) {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(quantity, item.stock) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeItem(key) {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }
  function syncStock(key, stock) {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, stock, quantity: Math.min(item.quantity, stock) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const value = {
    items,
    totalQuantity,
    totalPrice,
    addItem,
    updateQuantity,
    removeItem,
    syncStock,
    clearCart,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default CartProvider;
