import { useEffect, useState } from "react";
import useCart from "../../hooks/useCart";
import "./AddToCartButton.css";

function AddToCartButton({ product }) {
  const { items, addItem } = useCart();
  const [added, setAdded] = useState(false);

  const stock = Number(product.stock);
  const inCart =
    items.find((item) => item.productId === product.id)?.quantity ?? 0;
  const isOutOfStock = stock < 1;
  const isMaxed = inCart >= stock;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  function handleClick() {
    addItem(product);
    setAdded(true);
  }

  let label = "افزودن به سبد خرید";
  if (isOutOfStock) {
    label = "ناموجود";
  } else if (added) {
    label = "به سبد اضافه شد";
  } else if (isMaxed) {
    label = "حداکثر موجودی در سبد شماست";
  }

  return (
    <button
      type="button"
      className="add-to-cart"
      onClick={handleClick}
      disabled={isOutOfStock || isMaxed}
      aria-live="polite"
    >
      {label}
    </button>
  );
}

export default AddToCartButton;