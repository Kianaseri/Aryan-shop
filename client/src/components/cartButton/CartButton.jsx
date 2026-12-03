import { Link } from "react-router-dom";
import "./CartButton.css";

function CartButton() {
  const cartCount = 0;
  return (
    <Link to="/cart" className="cart-button">
      <span className="cart-icon">🛒</span>
      <span className="cart-count">{cartCount}</span>
    </Link>
  );
}

export default CartButton;
