import { useEffect, useState } from "react";
import useCart from "../../hooks/useCart";
import "./AddToCartButton.css";

function AddToCartButton({ product, variant }) {
  const { items, addItem } = useCart();
  const [added, setAdded] = useState(false);

  const variantStock = variant ? Number(variant.stock) : 0;
  const isOutOfStock = variant
    ? variantStock < 1
    : Number(product.stock) < 1;
  const needsSelection = !variant && !isOutOfStock;
  const inCart = variant
    ? (items.find((item) => item.variantId === variant.id)?.quantity ?? 0)
    : 0;
  const isMaxed = Boolean(variant) && !isOutOfStock && inCart >= variantStock;
  const isDisabled = isOutOfStock || needsSelection || isMaxed;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  function handleClick() {
    addItem(product, variant);
    setAdded(true);
  }

  let label = "افزودن به سبد خرید";
  if (isOutOfStock) {
    label = "ناموجود";
  } else if (added) {
    label = "به سبد اضافه شد";
  } else if (needsSelection) {
    label = "سایز و رنگ را انتخاب کنید";
  } else if (isMaxed) {
    label = "حداکثر موجودی در سبد شماست";
  }

  return (
    <button
      type="button"
      className="add-to-cart"
      onClick={handleClick}
      disabled={isDisabled}
      aria-live="polite"
    >
      {label}
    </button>
  );
}

export default AddToCartButton;