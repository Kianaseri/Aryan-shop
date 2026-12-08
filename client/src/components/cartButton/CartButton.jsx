import { Link } from "react-router-dom";
import useCart from "../../hooks/useCart";
import "./CartButton.css";

function CartButton() {
  const { totalQuantity } = useCart();
  const count = totalQuantity.toLocaleString("fa-IR");

  return (
    <Link
      to="/cart"
      className="cart-button"
      aria-label={`سبد خرید، ${count} کالا`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="9" cy="20" r="1.5" />
        <circle cx="18" cy="20" r="1.5" />
        <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6" />
      </svg>
      {totalQuantity > 0 && (
        <span className="cart-button__badge" aria-hidden="true">
          {count}
        </span>
      )}
    </Link>
  );
}

export default CartButton;