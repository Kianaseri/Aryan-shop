import { Link } from "react-router-dom";
import CartItem from "../../components/cartItem/CartItem";
import useCart from "../../hooks/useCart";
import { formatPrice } from "../../utils/formatPrice";
import "./Cart.css";

function Cart() {
  const {
    items,
    totalQuantity,
    totalPrice,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="cart">
        <h1 className="cart__title">سبد خرید</h1>
        <div className="cart__empty">
          <p>سبد خرید شما خالی است.</p>
          <Link to="/products" className="cart__button cart__button--light">
            مشاهده‌ی محصولات
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1 className="cart__title">سبد خرید</h1>

      <div className="cart__layout">
        <ul className="cart__list">
          {items.map((item) => (
            <li key={item.key}>
              <CartItem
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            </li>
          ))}
        </ul>

        <aside className="cart-summary" aria-label="خلاصه‌ی سفارش">
          <h2 className="cart-summary__title">خلاصه‌ی سفارش</h2>

          <dl className="cart-summary__rows">
            <div className="cart-summary__row">
              <dt>تعداد کالا</dt>
              <dd>{totalQuantity.toLocaleString("fa-IR")}</dd>
            </div>
            <div className="cart-summary__row cart-summary__row--total">
              <dt>جمع کل</dt>
              <dd>{formatPrice(totalPrice)}</dd>
            </div>
          </dl>

          <p className="cart-summary__note">
            قیمت‌ها و موجودی هنگام ثبت سفارش دوباره بررسی می‌شوند.
          </p>

          <button type="button" className="cart__button" disabled>
            ادامه و ثبت سفارش (به‌زودی)
          </button>
          <button
            type="button"
            className="cart__button cart__button--secondary"
            onClick={clearCart}
          >
            خالی کردن سبد
          </button>
        </aside>
      </div>
    </div>
  );
}

export default Cart;